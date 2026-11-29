# Código morto, desnecessário e simplificações

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 311 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 11 · BAIXA: 295 · INFO: 5

Parte 1 de 4.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [ENX-001](04-codigo-morto-e-enxugamento.md#enx-001--média--rota-apigradebookaudit-treatment-serviço-contrato-e-tabela-de-tratamento-humano-da-auditoria-sem-nenhuma-tela-desde-bn-dec-046-13112026) | MÉDIA | Rota /api/gradebook/audit-treatment, serviço, contrato e tabela de 'tratamento humano' da Auditoria sem nenhuma tela desde BN-DEC-046 (13/11/2026) | [`functions/api/gradebook/audit-treatment.ts:1-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/audit-treatment.ts#L1-L56) |
| [ENX-002](04-codigo-morto-e-enxugamento.md#enx-002--média--outbox-do-live-995-dos-eventos-não-têm-consumidor-audiência-admin-e-canal-acadêmico-do-aluno-estão-mortos) | MÉDIA | Outbox do live: 99,5% dos eventos não têm consumidor (audiência 'admin' e canal acadêmico do aluno estão mortos) | [`migrations/student-portal/0017_security_event_priority_v1.sql:10-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0017_security_event_priority_v1.sql#L10-L58) |
| [ENX-003](04-codigo-morto-e-enxugamento.md#enx-003--média--canal-live-do-centro-sem-consumidor-todo-evento-do-bancoportal-grava-e-entrega-uma-linha-admin-que-ninguém-recebe) | MÉDIA | Canal “live” do Centro sem consumidor: todo evento do Banco/Portal grava e entrega uma linha 'admin' que ninguém recebe | [`migrations/student-portal/0017_security_event_priority_v1.sql:16-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0017_security_event_priority_v1.sql#L16-L51) |
| [ENX-004](04-codigo-morto-e-enxugamento.md#enx-004--média--tratamento-de-diagnósticos-apigradebookaudit-treatment-segue-publicado-e-gravável-sem-nenhuma-tela-que-o-use) | MÉDIA | Tratamento de diagnósticos (/api/gradebook/audit-treatment) segue publicado e gravável sem nenhuma tela que o use | [`server/gradebook/application/audit/import-diagnostic-treatment-v1.ts:268-304`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/audit/import-diagnostic-treatment-v1.ts#L268-L304) |
| [ENX-005](04-codigo-morto-e-enxugamento.md#enx-005--média--operações-centercontext-e-buscas-por-alunoprofessorcomponente-do-workspace-v2-sem-consumidor-mantidas-só-pelos-testes) | MÉDIA | Operações 'center'/'context' e buscas por aluno/professor/componente do Workspace V2 sem consumidor, mantidas só pelos testes | [`server/gradebook/application/operational-workspace/relational-workspace-v2.ts:100-241`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/operational-workspace/relational-workspace-v2.ts#L100-L241) |
| [ENX-006](04-codigo-morto-e-enxugamento.md#enx-006--média--canal-ao-vivo-acadêmico-adm-e-aluno-sem-nenhum-consumidor-em-produção-a-outbox-grava-reivindica-e-publica-eventos-que-ninguém-recebe) | MÉDIA | Canal ao vivo 'acadêmico' (ADM e aluno) sem nenhum consumidor em produção: a outbox grava, reivindica e publica eventos que ninguém recebe | [`server/student-portal/live/live-updates-v1.ts:224-346`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L224-L346) |
| [ENX-007](04-codigo-morto-e-enxugamento.md#enx-007--média--fila-legada-student_portalpublication_job-não-recebe-linhas-desde-14092026-mas-ainda-alimenta-a-métrica-publicações-aguardando-da-saúde-sempre-0-e-várias-consultasupdates) | MÉDIA | Fila legada student_portal.publication_job não recebe linhas desde 14/09/2026, mas ainda alimenta a métrica 'Publicações aguardando' da Saúde (sempre 0) e várias consultas/UPDATEs | [`server/student-portal/observability/maintenance-health-v1.ts:74-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74-L85) |
| [ENX-008](04-codigo-morto-e-enxugamento.md#enx-008--média--tratamento-humano-da-auditoria-reconheceranotar-tem-contrato-rota-serviço-e-tabela-mas-nenhuma-tela-o-chama) | MÉDIA | Tratamento humano da Auditoria (reconhecer/anotar) tem contrato, rota, serviço e tabela, mas nenhuma tela o chama | [`shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts:1-197`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts#L1-L197) |
| [ENX-009](04-codigo-morto-e-enxugamento.md#enx-009--média--ramo-de-turma-de-studentcredentialsv1-e-todo-o-classqrv1-são-inalcançáveis-em-produção-e-os-testes-de-qr-em-lote-cobrem-esse-caminho-morto) | MÉDIA | Ramo de turma de StudentCredentialsV1 e todo o ClassQrV1 são inalcançáveis em produção, e os testes de QR em lote cobrem esse caminho morto | [`src/features/student-portal-admin/credentials/student-credentials-v1.tsx:7-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/student-credentials-v1.tsx#L7-L36) |
| [ENX-010](04-codigo-morto-e-enxugamento.md#enx-010--média--área-padrão-all-de-studentsettingsv1-só-existe-nos-testes-e-mantém-vivo-o-editor-legado-de-datasperíodos-calendareditorv1-periodseditorv1-calendar-draft-v1) | MÉDIA | Área padrão 'all' de StudentSettingsV1 só existe nos testes e mantém vivo o editor legado de datas/períodos (CalendarEditorV1, PeriodsEditorV1, calendar-draft-v1) | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:797-802`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L797-L802) |
| [ENX-011](04-codigo-morto-e-enxugamento.md#enx-011--média--transportes-http-v3-analysis-e-v4-term-comparison-sem-cliente-mantidos-só-pelos-testes) | MÉDIA | Transportes HTTP V3 ('analysis') e V4 ('term-comparison') sem cliente, mantidos só pelos testes | [`tests/gradebook/performance/relational-performance-v2.test.ts:512-796`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/relational-performance-v2.test.ts#L512-L796) |
| [ENX-012](04-codigo-morto-e-enxugamento.md#enx-012--baixa--três-workflows-de-ensaio-sintético-congelados-collector-auth-trial-supabase-reconciliation-trial-supabase-current-baseline-v1-não-testam-código-atual) | BAIXA | Três workflows de ensaio sintético congelados (collector-auth-trial, supabase-reconciliation-trial, supabase-current-baseline-v1) não testam código atual | [`.github/workflows/collector-auth-trial.yml:1-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/collector-auth-trial.yml#L1-L51) |
| [ENX-013](04-codigo-morto-e-enxugamento.md#enx-013--baixa--deploy-de-produção-verificações-e-cópias-duplicadas-que-podem-ser-enxugadas) | BAIXA | Deploy de produção: verificações e cópias duplicadas que podem ser enxugadas | [`.github/workflows/deploy-cloudflare-pages.yml:152-233`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L152-L233) |
| [ENX-014](04-codigo-morto-e-enxugamento.md#enx-014--baixa--jobs-validate-definition-redundantes-ou-frágeis-entra-e-cloudflare-incluindo-grep-que-depende-de-17-espaços) | BAIXA | Jobs 'validate-definition' redundantes ou frágeis (Entra e Cloudflare), incluindo grep que depende de 17 espaços | [`.github/workflows/entra-maintenance.yml:52-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L52-L85) |
| [ENX-015](04-codigo-morto-e-enxugamento.md#enx-015--baixa--eslintconfigjs-desliga-uma-regra-que-nunca-é-ligada) | BAIXA | eslint.config.js desliga uma regra que nunca é ligada | [`eslint.config.js:58-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/eslint.config.js#L58-L63) |
| [ENX-016](04-codigo-morto-e-enxugamento.md#enx-016--baixa--fluxo-oidc-com-formato-legado-de-cookie-morto-selagem-duplicada-condição-redundante-e-janela-v1-do-envelope-já-expirada) | BAIXA | Fluxo OIDC com formato legado de cookie morto, selagem duplicada, condição redundante e janela v1 do envelope já expirada | [`functions/[[path]].ts:117-274`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L117-L274) |
| [ENX-017](04-codigo-morto-e-enxugamento.md#enx-017--baixa--rota-de-escrita-apigradebookaudit-treatment-e-o-serviço-de-tratamento-de-diagnósticos-não-têm-mais-cliente-desde-que-a-auditoria-ficou-só-leitura) | BAIXA | Rota de escrita /api/gradebook/audit-treatment e o serviço de tratamento de diagnósticos não têm mais cliente desde que a Auditoria ficou só leitura | [`functions/api/gradebook/audit-treatment.ts:1-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/audit-treatment.ts#L1-L56) |
| [ENX-018](04-codigo-morto-e-enxugamento.md#enx-018--baixa--mapeamento-erro--statusestado-repetido-à-mão-em-cada-pages-function-e-em-vários-handlers) | BAIXA | Mapeamento erro → status/estado repetido à mão em cada Pages Function e em vários handlers | [`functions/api/gradebook/import-diagnostics.ts:203-227`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts#L203-L227) |
| [ENX-019](04-codigo-morto-e-enxugamento.md#enx-019--baixa--função-security-definer-attendanceread_portal_origins_v2-continua-em-produção-sem-nenhum-chamador) | BAIXA | Função SECURITY DEFINER attendance.read_portal_origins_v2 continua em produção sem nenhum chamador | [`migrations/attendance/0003_portal_frequency_read_v2.sql:23-59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0003_portal_frequency_read_v2.sql#L23-L59) |
| [ENX-020](04-codigo-morto-e-enxugamento.md#enx-020--baixa--a-regra-de-sessãoidentidade-do-portal-está-copiada-em-vários-leitores-sql-e-as-cópias-já-divergem) | BAIXA | A regra de sessão/identidade do Portal está copiada em vários leitores SQL, e as cópias já divergem | [`migrations/attendance/0030_portal_frequency_pending_v2.sql:21-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0030_portal_frequency_pending_v2.sql#L21-L72) |
| [ENX-021](04-codigo-morto-e-enxugamento.md#enx-021--baixa--estados-de-pareamento-confirmed-e-exchanging-morreram-com-o-login-delegado-mas-continuam-no-check-na-admissão-e-no-cron) | BAIXA | Estados de pareamento 'confirmed' e 'exchanging' morreram com o login delegado, mas continuam no CHECK, na admissão e no cron | [`migrations/collector/0002_pending_pairings.sql:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0002_pending_pairings.sql#L14) |
| [ENX-022](04-codigo-morto-e-enxugamento.md#enx-022--baixa--tratamento-humano-de-diagnósticos-tabela-da-0006-endpoint-serviço-e-contrato-sem-tela-consumidora) | BAIXA | Tratamento humano de diagnósticos (tabela da 0006, endpoint, serviço e contrato) sem tela consumidora | [`migrations/gradebook-simplified/0006_import_diagnostic_treatment_v1.sql:5-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0006_import_diagnostic_treatment_v1.sql#L5-L62) |
| [ENX-023](04-codigo-morto-e-enxugamento.md#enx-023--baixa--origem-legacy-dos-diagnósticos-0019-era-transitória-e-ainda-pesa-no-check-e-em-quatro-consultas-da-troca-de-foto) | BAIXA | Origem 'legacy' dos diagnósticos (0019) era transitória e ainda pesa no CHECK e em quatro consultas da troca de foto | [`migrations/gradebook-simplified/0019_import_diagnostics_origin_v1.sql:10-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0019_import_diagnostics_origin_v1.sql#L10-L13) |
| [ENX-024](04-codigo-morto-e-enxugamento.md#enx-024--baixa--fotos-colunas-image_webp-checks-e-initialize_family_v1-mortos-desde-a-migração-para-o-storage) | BAIXA | Fotos: colunas image_webp, CHECKs e initialize_family_v1 mortos desde a migração para o Storage | [`migrations/student-photos/0005_supabase_storage_v1.sql:13-59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0005_supabase_storage_v1.sql#L13-L59) |
| [ENX-025](04-codigo-morto-e-enxugamento.md#enx-025--baixa--restos-da-migração-de-fotos-para-o-storage-colunas-image_webp-sempre-nulas-e-parâmetros-p_legacyp_asset-de-initialize_family_v1-sempre-null) | BAIXA | Restos da migração de fotos para o Storage: colunas image_webp sempre nulas e parâmetros p_legacy/p_asset de initialize_family_v1 sempre NULL | [`migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql:15-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql#L15-L28) |
| [ENX-026](04-codigo-morto-e-enxugamento.md#enx-026--baixa--inspect_year_reset_guard_v1-função-security-definer-concedida-ao-gradebook_app-sem-nenhum-chamador-em-runtime) | BAIXA | inspect_year_reset_guard_v1: função SECURITY DEFINER concedida ao gradebook_app sem nenhum chamador em runtime | [`migrations/student-portal/0005_year_reset_protocol_v1.sql:65-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0005_year_reset_protocol_v1.sql#L65-L78) |
| [ENX-027](04-codigo-morto-e-enxugamento.md#enx-027--baixa--o-script-npm-testgradebook-readiness-aponta-para-um-diretório-que-não-existe) | BAIXA | O script npm test:gradebook-readiness aponta para um diretório que não existe | [`package.json:13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L13) |
| [ENX-028](04-codigo-morto-e-enxugamento.md#enx-028--baixa--npm-run-typecheck-verifica-duas-vezes-os-tipos-da-ui-do-portal-tsconfigstudent-portal-uijson-é-subconjunto-de-tsconfigappjson-com-as-mesmas-opções) | BAIXA | npm run typecheck verifica duas vezes os tipos da UI do Portal (tsconfig.student-portal-ui.json é subconjunto de tsconfig.app.json com as mesmas opções) | [`package.json:19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L19) |
| [ENX-029](04-codigo-morto-e-enxugamento.md#enx-029--baixa--os-ensaios-sintéticos-supabase-reconciliation-trial-e-supabase-current-baseline-v1-não-testam-nenhum-artefato-do-produto-e-mantêm-uma-base-de-catálogo-congelada-apresentada-como-atual) | BAIXA | Os ensaios sintéticos supabase-reconciliation-trial e supabase-current-baseline-v1 não testam nenhum artefato do produto e mantêm uma base de catálogo congelada apresentada como 'atual' | [`scripts/ci/supabase-reconciliation-trial/run.mjs:1-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/supabase-reconciliation-trial/run.mjs#L1-L20) |
| [ENX-030](04-codigo-morto-e-enxugamento.md#enx-030--baixa--cloudflare-operator-v1-envelope-repetido-5-vezes-writefile-3-vezes-guarda-inalcançável-e-dois-leitores-rest-com-estados-divergentes) | BAIXA | cloudflare-operator-v1: envelope repetido 5 vezes, writeFile 3 vezes, guarda inalcançável e dois leitores REST com estados divergentes | [`scripts/cloudflare-operator-v1.ts:438-504`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L438-L504) |
| [ENX-031](04-codigo-morto-e-enxugamento.md#enx-031--baixa--inventário-de-rate-limits-recria-constantes-e-helpers-que-o-operador-cloudflare-já-tem) | BAIXA | Inventário de rate limits recria constantes e helpers que o operador Cloudflare já tem | [`scripts/cloudflare-rate-limit-inventory-v1.ts:6-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-rate-limit-inventory-v1.ts#L6-L48) |
| [ENX-032](04-codigo-morto-e-enxugamento.md#enx-032--baixa--operations-audit-calcula-requiredresourceaccess-e-outros-detalhes-que-nenhum-consumidor-lê-o-campo-só-é-usado-em-teste) | BAIXA | operations-audit calcula requiredResourceAccess (e outros detalhes) que nenhum consumidor lê; o campo só é usado em teste | [`scripts/entra/operations-audit.ts:689-702`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/operations-audit.ts#L689-L702) |
| [ENX-033](04-codigo-morto-e-enxugamento.md#enx-033--baixa--validador-devolve-target-slot-e-credentialkeyid-só-como-eco-da-entrada-e-o-workflow-confere-esse-eco) | BAIXA | Validador devolve target, slot e credentialKeyId só como eco da entrada, e o workflow confere esse eco | [`scripts/entra/validate-runtime-credential.ts:155-222`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/validate-runtime-credential.ts#L155-L222) |
| [ENX-034](04-codigo-morto-e-enxugamento.md#enx-034--baixa--comparador-de-workers-w0w1w2-903-linhas-não-executa-na-main-depende-de-arquivos-e-apis-removidos) | BAIXA | Comparador de Workers W0/W1/W2 (903 linhas) não executa na main: depende de arquivos e APIs removidos | [`scripts/gradebook/benchmark-workbook-workers-v1.mjs:1-903`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/benchmark-workbook-workers-v1.mjs#L1-L903) |
| [ENX-035](04-codigo-morto-e-enxugamento.md#enx-035--baixa--laboratório-dos-candidatos-rejeitados-s1d1-e-escola-ref1-continua-na-main-e-o-teste-do-patch-rejeitado-roda-em-todo-npm-test) | BAIXA | Laboratório dos candidatos rejeitados S1/D1 e escola-ref1 continua na main, e o teste do patch rejeitado roda em todo npm test | [`scripts/gradebook/patch-sheetjs-reference-v1.mjs:1-67`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/patch-sheetjs-reference-v1.mjs#L1-L67) |
| [ENX-036](04-codigo-morto-e-enxugamento.md#enx-036--baixa--ferramentas-de-uso-único-da-limpeza-do-sonar-seguem-em-scriptssonar-com-defeitos-latentes-e-json-de-pares-desatualizado) | BAIXA | Ferramentas de uso único da limpeza do Sonar seguem em scripts/sonar com defeitos latentes e JSON de pares desatualizado | [`scripts/sonar/css-merge-duplicates.py:1-271`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/css-merge-duplicates.py#L1-L271) |
| [ENX-037](04-codigo-morto-e-enxugamento.md#enx-037--baixa--lançador-powershell-de-postgresql-local-da-1269-sem-referência-preso-a-codextmp-e-deixando-cluster-trust-persistente-em-porta-fixa) | BAIXA | Lançador PowerShell de PostgreSQL local da #1269 sem referência, preso a .codex/tmp e deixando cluster trust persistente em porta fixa | [`scripts/student-identity/run-local-postgres-v1.ps1:1-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/student-identity/run-local-postgres-v1.ps1#L1-L114) |
| [ENX-038](04-codigo-morto-e-enxugamento.md#enx-038--baixa--proveniência-do-codec-grava-productionapproved-false-fixo-embora-o-mesmo-artefato-seja-publicado-em-produção) | BAIXA | Proveniência do codec grava productionApproved: false fixo, embora o mesmo artefato seja publicado em produção | [`scripts/student-photos/codec-v1/build.sh:65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/student-photos/codec-v1/build.sh#L65) |
| [ENX-039](04-codigo-morto-e-enxugamento.md#enx-039--baixa--exports-sem-consumidor-reexport-não-usado-e-comentário-desatualizado-sobre-o-intervalo-do-coletor) | BAIXA | Exports sem consumidor, reexport não usado e comentário desatualizado sobre o intervalo do Coletor | [`server/attendance/agenda-quiet-v2.ts:11-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/agenda-quiet-v2.ts#L11-L17) |
| [ENX-040](04-codigo-morto-e-enxugamento.md#enx-040--baixa--limpeza-de-falhas-e-recibos-repetida-no-heartbeat-no-painel-e-a-cada-falha-embora-o-pg_cron-já-faça-a-mesma-limpeza-a-cada-15-minutos) | BAIXA | Limpeza de falhas e recibos repetida no heartbeat, no painel e a cada falha, embora o pg_cron já faça a mesma limpeza a cada 15 minutos | [`server/attendance/failure-log-v2.ts:92-123`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/failure-log-v2.ts#L92-L123) |
| [ENX-041](04-codigo-morto-e-enxugamento.md#enx-041--baixa--operação-monthly-summary-e-servicesummary-segundo-leitor-de-frequência-usado-só-por-testes-divergente-do-leitor-do-portal-e-tomando-lock-exclusivo-para-ler) | BAIXA | Operação 'monthly-summary' e service.summary(): segundo leitor de frequência usado só por testes, divergente do leitor do Portal e tomando lock exclusivo para ler | [`server/attendance/service-v2.ts:280-324`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L280-L324) |
| [ENX-042](04-codigo-morto-e-enxugamento.md#enx-042--baixa--operação-administrativa-monthly-summary-só-é-usada-por-testes-e-é-uma-segunda-implementação-divergente-da-leitura-mensal-da-frequência) | BAIXA | Operação administrativa 'monthly-summary' só é usada por testes e é uma segunda implementação, divergente, da leitura mensal da Frequência | [`server/attendance/service-v2.ts:280-326`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L280-L326) |
| [ENX-043](04-codigo-morto-e-enxugamento.md#enx-043--baixa--totais-de-frequência-absences-justified-denominator-percentage-coverage-year-são-calculados-transportados-e-validados-sem-nenhuma-tela-que-os-use-o-percentual-ainda-arredonda-errado-em-float) | BAIXA | Totais de frequência (absences, justified, denominator, percentage, coverage, year) são calculados, transportados e validados sem nenhuma tela que os use; o percentual ainda arredonda errado em float | [`server/attendance/service-v2.ts:383-393`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L383-L393) |
| [ENX-044](04-codigo-morto-e-enxugamento.md#enx-044--baixa--mesmas-verificações-de-observed-in-future-e-older-than-last-collection-copiadas-em-quatro-operações) | BAIXA | Mesmas verificações de 'observed-in-future' e 'older-than-last-collection' copiadas em quatro operações | [`server/attendance/service-v2.ts:1682-1698`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1682-L1698) |
| [ENX-045](04-codigo-morto-e-enxugamento.md#enx-045--baixa--envelope-selado-v1-sem-finalidade-expirou-em-23112026-e-o-ramo-de-compatibilidade-ficou-inalcançável) | BAIXA | Envelope selado v1 (sem finalidade) expirou em 23/11/2026 e o ramo de compatibilidade ficou inalcançável | [`server/auth/sealed.ts:20-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L20-L78) |
| [ENX-046](04-codigo-morto-e-enxugamento.md#enx-046--baixa--código-de-compatibilidade-expirado-e-código-morto-no-núcleo-de-autenticação-envelope-selado-v1-transação-oidc-única-idtokenlifetimeerror-sid-opcional-teto-por-papel) | BAIXA | Código de compatibilidade expirado e código morto no núcleo de autenticação (envelope selado v1, transação OIDC única, IdTokenLifetimeError, sid opcional, teto por papel) | [`server/auth/sealed.ts:20-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L20-L77) |
| [ENX-047](04-codigo-morto-e-enxugamento.md#enx-047--baixa--sessão-administrativa-ainda-aceita-cookie-sem-sidauthenticatedatdurationhours-formato-que-não-existe-mais-e-ficaria-fora-da-revogação-e-do-teto) | BAIXA | Sessão administrativa ainda aceita cookie sem sid/authenticatedAt/durationHours, formato que não existe mais e ficaria fora da revogação e do teto | [`server/auth/session.ts:21-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session.ts#L21-L172) |
| [ENX-048](04-codigo-morto-e-enxugamento.md#enx-048--baixa--collectoraccessservicev1-repete-três-vezes-a-montagem-e-verificação-do-desafio-e-refaz-à-mão-o-prefixo-do-nonce-que-nonceprefixv1-já-define) | BAIXA | CollectorAccessServiceV1 repete três vezes a montagem e verificação do desafio e refaz à mão o prefixo do nonce que noncePrefixV1 já define | [`server/collector/access-service-v1.ts:97-403`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/access-service-v1.ts#L97-L403) |
| [ENX-049](04-codigo-morto-e-enxugamento.md#enx-049--baixa--código-morto-ou-só-de-teste-no-coletor-owneddevice-parâmetro-refreshurl-collectorpairingstorev1create-ramos-nullrevoke-opcional-e-catch-inútil) | BAIXA | Código morto ou só de teste no coletor: ownedDevice, parâmetro refreshUrl, CollectorPairingStoreV1.create, ramos null/revoke opcional e .catch inútil | [`server/collector/authorization-store-v1.ts:131-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/authorization-store-v1.ts#L131-L133) |
| [ENX-050](04-codigo-morto-e-enxugamento.md#enx-050--baixa--http-v1-reimplementa-a-leitura-limitada-de-json-que-serverhttpsecurityts-já-oferece-readboundedjson) | BAIXA | http-v1 reimplementa a leitura limitada de JSON que server/http/security.ts já oferece (readBoundedJson) | [`server/collector/http-v1.ts:47-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/http-v1.ts#L47-L72) |
| [ENX-051](04-codigo-morto-e-enxugamento.md#enx-051--baixa--gerador-de-páginas-do-coletor-tem-parâmetro-refreshurl-nunca-usado-e-o-css-fixo-é-servido-como-no-store) | BAIXA | Gerador de páginas do Coletor tem parâmetro refreshUrl nunca usado e o CSS fixo é servido como no-store | [`server/collector/routes-v1.ts:61-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L61-L78) |
| [ENX-052](04-codigo-morto-e-enxugamento.md#enx-052--baixa--resquícios-do-d1-gradebook_d1-e-o-provedor-d1-ainda-declarados-e-repassados-pelo-env-sem-binding-nem-leitor) | BAIXA | Resquícios do D1: GRADEBOOK_D1 e o provedor 'd1' ainda declarados e repassados pelo env, sem binding nem leitor | [`server/env.ts:15-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L15-L73) |
| [ENX-053](04-codigo-morto-e-enxugamento.md#enx-053--baixa--comando-do-conselho-repete-a-consulta-de-idempotência-3-vezes-e-a-decisão-anterior-2-vezes-na-transação-serializable-com-lock-do-ano) | BAIXA | Comando do Conselho repete a consulta de idempotência 3 vezes e a decisão anterior 2 vezes na transação SERIALIZABLE com lock do ano | [`server/gradebook/application/council/relational-council-v3.ts:822-845`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L822-L845) |
| [ENX-054](04-codigo-morto-e-enxugamento.md#enx-054--baixa--dropunboundstudentsv1-duplica-a-detecção-e-remoção-de-aluno-fora-da-relação-que-holdnamemismatchesv1-já-implementa) | BAIXA | dropUnboundStudentsV1 duplica a detecção e remoção de aluno fora da Relação que holdNameMismatchesV1 já implementa | [`server/gradebook/application/import/unbound-students-v1.ts:16-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/unbound-students-v1.ts#L16-L47) |
| [ENX-055](04-codigo-morto-e-enxugamento.md#enx-055--baixa--leituras-context-e-center-fichas-das-antigas-centrais-e-buscas-de-alunoprofessordisciplina-do-workspace-v2-ficaram-sem-consumidor-após-a-retirada-das-centrais) | BAIXA | Leituras 'context' e 'center' (fichas das antigas Centrais) e buscas de aluno/professor/disciplina do workspace V2 ficaram sem consumidor após a retirada das Centrais | [`server/gradebook/application/operational-workspace/relational-workspace-v2.ts:68-217`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/operational-workspace/relational-workspace-v2.ts#L68-L217) |
| [ENX-056](04-codigo-morto-e-enxugamento.md#enx-056--baixa--regra-atinge-o-mínimo-reimplementada-fora-do-núcleo-em-5-lugares-e-máximo-anual-100-recalculado-em-5-arquivos-um-deles-fixo-em-100_000) | BAIXA | Regra 'atinge o mínimo' reimplementada fora do núcleo em 5 lugares e máximo anual (100) recalculado em 5 arquivos, um deles fixo em 100_000 | [`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:29-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L29-L133) |
| [ENX-057](04-codigo-morto-e-enxugamento.md#enx-057--baixa--os-opt-ins-includelearning-e-includestudentdimensions-do-analytics-v6-são-sempre-enviados-como-true-pelo-único-cliente-os-ramos-sem-eles-são-legado) | BAIXA | Os opt-ins includeLearning e includeStudentDimensions do Analytics V6 são sempre enviados como true pelo único cliente; os ramos sem eles são legado | [`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:548-553`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L548-L553) |
| [ENX-058](04-codigo-morto-e-enxugamento.md#enx-058--baixa--guarda-e-cast-de-transação-reescritos-em-cada-serviço-embora-já-existam-gradebookpostgrestransactionalportv1-e-requiretransactiondatabasev1) | BAIXA | Guarda e cast de transação reescritos em cada serviço, embora já existam GradebookPostgresTransactionalPortV1 e requireTransactionDatabaseV1 | [`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:561-567`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L561-L567) |
| [ENX-059](04-codigo-morto-e-enxugamento.md#enx-059--baixa--helpers-duplicados-entre-analytics-v6-e-aprendizagem-v1-mean-numeric-terms-trimestre-anterior-e-um-campo-calculado-sem-uso) | BAIXA | Helpers duplicados entre Analytics V6 e Aprendizagem V1 (mean, numeric, TERMS, trimestre anterior) e um campo calculado sem uso | [`server/gradebook/application/read-models/performance/performance-learning-v1.ts:13-239`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-learning-v1.ts#L13-L239) |
| [ENX-060](04-codigo-morto-e-enxugamento.md#enx-060--baixa--rótulos-de-situação-e-de-decisão-do-conselho-duplicados-entre-servidor-contrato-e-tela) | BAIXA | Rótulos de situação e de decisão do Conselho duplicados entre servidor, contrato e tela | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:73-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L73-L85) |
| [ENX-061](04-codigo-morto-e-enxugamento.md#enx-061--baixa--resto-de-compatibilidade-no-sql-to_jsonby-nomes_avaliacoes-e-coalesce-em-colunas-not-null) | BAIXA | Resto de compatibilidade no SQL: to_jsonb(y)->'nomes_avaliacoes' e COALESCE em colunas NOT NULL | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:402-411`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L402-L411) |
| [ENX-062](04-codigo-morto-e-enxugamento.md#enx-062--baixa--preferências-de-visão-caminho-de-gravação-sem-transação-que-só-o-fake-de-teste-usa-e-conversão-objectentriesfromentries-redundante) | BAIXA | Preferências de visão: caminho de gravação sem transação que só o fake de teste usa, e conversão Object.entries/fromEntries redundante | [`server/gradebook/application/settings/view-preferences-v1.ts:13-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/view-preferences-v1.ts#L13-L76) |
| [ENX-063](04-codigo-morto-e-enxugamento.md#enx-063--baixa--a-checagem-de-disponibilidade-do-armazenamento-está-copiada-em-7-rotas-do-lote-com-condições-sempre-verdadeiras-e-uma-flag-de-ativação-que-não-cobre-a-importação) | BAIXA | A checagem de disponibilidade do armazenamento está copiada em 7 rotas do lote, com condições sempre verdadeiras e uma flag de ativação que não cobre a importação | [`server/gradebook/http/assessment-names-routes-v1.ts:73-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/assessment-names-routes-v1.ts#L73-L81) |
| [ENX-064](04-codigo-morto-e-enxugamento.md#enx-064--baixa--rota-de-desempenho-capacidades-calculadas-e-descartadas-requisição-validada-duas-vezes-e-status-413415-convertido-em-400) | BAIXA | Rota de Desempenho: capacidades calculadas e descartadas, requisição validada duas vezes e status 413/415 convertido em 400 | [`server/gradebook/http/performance-routes-v1.ts:40-232`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L40-L232) |
| [ENX-065](04-codigo-morto-e-enxugamento.md#enx-065--baixa--os-transportes-http-v3-analysis-e-v4-term-comparison-de-apigradebookperformance-não-têm-consumidor) | BAIXA | Os transportes HTTP V3 (analysis) e V4 (term-comparison) de /api/gradebook/performance não têm consumidor | [`server/gradebook/http/performance-routes-v1.ts:154-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L154-L196) |

## Achados

### ENX-001 · MÉDIA · Rota /api/gradebook/audit-treatment, serviço, contrato e tabela de 'tratamento humano' da Auditoria sem nenhuma tela desde BN-DEC-046 (13/11/2026)

| Campo | Valor |
|---|---|
| Local | [`functions/api/gradebook/audit-treatment.ts:1-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/audit-treatment.ts#L1-L56) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X8 |
| Outros locais | [`server/gradebook/http/import-diagnostic-treatment-routes-v1.ts:1-106`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/import-diagnostic-treatment-routes-v1.ts#L1-L106)<br>[`server/gradebook/application/audit/import-diagnostic-treatment-v1.ts:1-304`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/audit/import-diagnostic-treatment-v1.ts#L1-L304)<br>[`shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts:1-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts#L1-L196)<br>[`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:182-203`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L182-L203)<br>[`server/http/admin-rate-limit-v1.ts:56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L56),154-158<br>[`server/gradebook/application/settings/year-reset-v1.ts:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L52),116,154,234<br>[`shared/gradebook-contracts/settings/year-reset-contract-v1.ts:31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/settings/year-reset-contract-v1.ts#L31)<br>[`src/features/gradebook/settings/gradebook-settings-page-v1.tsx:33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/gradebook-settings-page-v1.tsx#L33)<br>[`server/gradebook/recovery/current-gradebook-schema-v1.ts:44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/current-gradebook-schema-v1.ts#L44),64<br>[`migrations/gradebook-simplified/0006_import_diagnostic_treatment_v1.sql`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0006_import_diagnostic_treatment_v1.sql)<br>[`docs/gradebook/REPORTS_RETIREMENT_20261010.md:19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/REPORTS_RETIREMENT_20261010.md#L19) |

**Evidência**

`````ts
docs/gradebook/DECISIONS.md (BN-DEC-046, 13/11/2026): "Os botões Reconhecer e Adicionar anotação saem da tela; a rota e a tabela de tratamento (#674) ficam sem uso pela interface." grep por 'audit-treatment' e 'import-diagnostic-treatment' em src/ não retorna nenhum arquivo; a página atual (src/features/gradebook/audit-workspace/relational-current-audit-page-v2.tsx) só importa listGradebookImportDiagnosticsAuditV1. Mesmo assim continuam no runtime: functions/api/gradebook/audit-treatment.ts (56 linhas, export onRequest), server/gradebook/http/import-diagnostic-treatment-routes-v1.ts (106), server/gradebook/application/audit/import-diagnostic-treatment-v1.ts (304, INSERT em :227), shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts (196), entrada de cota em server/http/admin-rate-limit-v1.ts:56 e classificação em :154-158. Cada importação executa um DELETE nessa tabela: server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:185-203 (`DELETE FROM gradebook.importacao_diagnostico_tratamento a WHERE ... AND NOT EXISTS (...) AND NOT EXISTS (...)`). Banco: gradebook.importacao_diagnostico_tratamento 0 linhas vivas, 1 inserção na vida toda. A tela de reset anual ainda mostra a contagem 'Trilha de auditoria' (src/features/gradebook/settings/gradebook-settings-page-v1.tsx:33), sempre 0.
`````

**Problema**

Uma funcionalidade inteira (~660 linhas de produção + 2 suítes de teste + 1 tabela + 1 sequência) ficou sem consumidor por decisão do próprio responsável, mas o backend continua publicado: um endpoint de escrita com corpo de até 96 KB aceito por qualquer sessão com a capacidade administrativa, um DELETE extra (com duas subconsultas NOT EXISTS) dentro de toda transação de diagnósticos da importação, contagens no reset anual e entradas no rate limiter. É superfície de ataque e custo de manutenção sem valor de produto. A própria BN-DEC-046 registrou que a rota ficou sem uso, mas não a retirou.

**Correção necessária (passo a passo, linha a linha)**

Avaliar com o responsável e, confirmado, abrir issue [BN][CONTRATO] (AGENTS.md exige para contrato compartilhado: year-reset-contract-v1 muda) e remover:
1. Apagar functions/api/gradebook/audit-treatment.ts, server/gradebook/http/import-diagnostic-treatment-routes-v1.ts, server/gradebook/application/audit/import-diagnostic-treatment-v1.ts e shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts (o diretório shared/.../audit só tem esse arquivo; server/gradebook/application/audit idem — conferir com ls antes de apagar o diretório).
2. server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:182-203: remover o comentário 'Human treatment is current-context metadata too' e o `await transaction.executeNative(\`DELETE FROM gradebook.importacao_diagnostico_tratamento ...\`, [...])` inteiro.
3. server/http/admin-rate-limit-v1.ts:56 remover `'/api/gradebook/audit-treatment': {...}` e :154-158 remover o `if (path === '/api/gradebook/audit-treatment' && ['context','history'].includes(...)) return 'read';`.
4. server/gradebook/application/settings/year-reset-v1.ts: :52 tirar 'importacao_diagnostico_tratamento' da lista; :116 remover a coluna `(SELECT count(*)::integer FROM gradebook.importacao_diagnostico_tratamento t,y WHERE t.ano=y.ano) AS audit_trail,`; :154 remover `auditTrail: integer(row.audit_trail),`; :234 tirar a tabela do array de DELETE. shared/gradebook-contracts/settings/year-reset-contract-v1.ts:31 remover `auditTrail: count,`; src/features/gradebook/settings/gradebook-settings-page-v1.tsx:33 remover `['auditTrail', 'Trilha de auditoria'],`.
5. server/gradebook/recovery/current-gradebook-schema-v1.ts:44 e :64 retirar a tabela e a sequência das listas fixas e acrescentar a nova migration à lista de migrations aplicadas; ajustar GRADEBOOK_CURRENT_CATALOG_V1 (tables −1, sequences −1, colunas/constraints conforme inspect_current_schema.sql).
6. Nova migration migrations/gradebook-simplified/0023_drop_import_diagnostic_treatment_v1.sql no padrão da 0017: `BEGIN; SET LOCAL lock_timeout='5s'; DO $$ BEGIN IF EXISTS (SELECT 1 FROM gradebook.importacao_diagnostico_tratamento) THEN RAISE EXCEPTION 'treatment-not-empty'; END IF; END $$; DROP TABLE gradebook.importacao_diagnostico_tratamento; COMMIT;` (aplicar DEPOIS do deploy do código, porque o código atual faz DELETE nela a cada importação).
7. Testes: apagar tests/gradebook/audit-treatment/ (2 arquivos); ajustar tests/admin-rate-limit-v1.test.ts, tests/student-portal/persistence/live-coverage-839.test.ts:25 (`['audit-treatment', false, ['admin']]`), tests/gradebook/http/postcommit-secondary-writers-v1.test.ts:5,18,71-80, testes do reset anual que esperam auditTrail e o teste de cobertura do rate limit.
8. Docs: marcar RELATIONAL_AUDIT_TREATMENT_V1.md como histórico e corrigir REPORTS_RETIREMENT_20261010.md:19, que ainda lista 'tratamento humano' como consumidor vivo.
Validação: `npm run typecheck`, testes de import-diagnostics, year-reset e rate-limit; após deploy, uma importação manual e o preview do reset anual sem a linha 'Trilha de auditoria'.

**Ganho**

Remove ~660 linhas de produção, 1 endpoint de escrita, 1 tabela/sequência e um DELETE com duas subconsultas em cada transação de importação.

**Risco / cuidados da correção**

Baixo: não há tela nem dado vivo; exige issue de contrato (year-reset counts) e ordem código → migration.

---

### ENX-002 · MÉDIA · Outbox do live: 99,5% dos eventos não têm consumidor (audiência 'admin' e canal acadêmico do aluno estão mortos)

| Campo | Valor |
|---|---|
| Local | [`migrations/student-portal/0017_security_event_priority_v1.sql:10-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0017_security_event_priority_v1.sql#L10-L58) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X4 |
| Outros locais | [`workers/student-portal/index.ts:72-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/index.ts#L72-L118)<br>[`server/student-portal/live/live-updates-v1.ts:93-99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L93-L99)<br>[`server/student-portal/live/live-updates-v1.ts:224-266`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L224-L266)<br>[`server/student-portal/live/live-updates-v1.ts:308-346`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L308-L346)<br>[`server/student-portal/composition/self-v1.ts:204-236`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/self-v1.ts#L204-L236)<br>[`shared/student-portal-contracts/live-v1.ts:33-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/live-v1.ts#L33-L40)<br>[`server/student-portal/composition/admin-rate-limit-v1.ts:12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/admin-rate-limit-v1.ts#L12)<br>[`wrangler.student-portal.jsonc:70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal.jsonc#L70) |

**Evidência**

`````sql
A trigger grava dois eventos por mudança. 0017:17-20 grava sempre `'admin','gradebook'` e 22-25 grava `'student','gradebook'`; o mesmo vale para auditoria em 48-55 (`'admin','portal'` e `'student','portal'`). Não há consumidor 'admin': a única abertura do WebSocket admin é PortalAdminEntrypoint.fetch (workers/student-portal/index.ts:72-118, origem 'https://portal-admin.internal'), e `grep portal-admin.internal` só a encontra em testes (tests/student-portal/runtime/live-*.workerd.ts). O ADM usa polling (src/shared/live-data/live-refresh-v1.ts:3 `LIVE_REFRESH_INTERVAL_V1 = 30_000`, comentário 'no ... socket'). O aluno só abre o canal de segurança: student-session-v1.ts:235-240 `url.searchParams.set('purpose', 'security')` é o único `new WebSocket` em src. No Durable Object, sockets de segurança ignoram eventos não relevantes: live-updates-v1.ts:259-262 `if (identity.data.purpose === 'security') { if (event.securityRelevant) reauthorizeV1(socket, identity.data); continue; }`. Produção, 25/11/2026 (contagem agregada somente leitura): 2233 linhas na outbox, das quais 1188 são 'admin', 1033 são 'student' não relevantes e só 12 são 'student' com security_relevant.
`````

**Problema**

Cada evento custa INSERT, claim (UPDATE com lease), RPC ao Durable Object (que também grava live_head_v1 no SQLite do DO), settle (UPDATE) e DELETE 7 dias depois. Hoje 99,5% desse trabalho não chega a nenhum navegador. Ficam mortos também: o endpoint admin /live, o contrato liveAdminContextV1, o binding PORTAL_ADMIN_LIVE, a família 'live' do rate limit, o canal acadêmico do aluno (resume/resync/change e a tabela live_head_v1) e parte do custo do cron por minuto (dispatchPortalLiveEventsV1).

**Correção necessária (passo a passo, linha a linha)**

1) Migration nova `migrations/student-portal/0036_live_outbox_security_only_v1.sql`, com BEGIN, `SET LOCAL lock_timeout='5s'` e CREATE OR REPLACE das duas funções de 0017:
- enqueue_revision_live_event_v1 (0017:15-27), DEPOIS:
```sql
IF NEW.academic_year <> 2026 OR NEW.cause NOT IN ('relation','academic-policy','portal-link') THEN RETURN NEW; END IF;
INSERT INTO student_portal.live_event_outbox_v1(source_event_id,audience,domain,academic_year,version,student_ids,occurred_at,security_relevant)
VALUES (NEW.event_id,'student','gradebook',NEW.academic_year,NEW.data_version,NEW.student_ids,NEW.occurred_at,true)
ON CONFLICT (source_event_id,audience,domain) DO NOTHING;
RETURN NEW;
```
- enqueue_portal_live_event_v1 (0017:40-56): `IF NEW.result <> 'success' OR NEW.kind NOT IN ('activated','password-reset','account-reset','qr-regenerated','blocked','unblocked','session-revoked','settings-changed','links-closed') THEN RETURN NEW; END IF;` e um único INSERT com audience 'student' e security_relevant true. Sai o INSERT 'admin' das linhas 48-51.
- No fim da migration: `DELETE FROM student_portal.live_event_outbox_v1 WHERE delivered_at IS NULL AND (audience='admin' OR NOT security_relevant);`.
2) workers/student-portal/index.ts: remover o override `fetch` de PortalAdminEntrypoint (75-118) e os imports agora sem uso (linha 28 liveAdminContextV1, linha 30 connectPortalLiveV1, se não restar uso). Manter limitOperation, drainLive, monitoring*, query, command e prepareReconciliationCredentials.
3) Remover liveAdminContextV1 (shared/student-portal-contracts/live-v1.ts:33-40), 'live' de admin-rate-limit-v1.ts:12 e :18, PORTAL_ADMIN_LIVE de composition/config-v1.ts, de wrangler.student-portal.jsonc:70 e de workers/student-portal/env.d.ts:20,52, e 'admin-live' de observability/metrics-v1.ts:109. AdminOperationV1 em ports-v1 é contrato compartilhado: abrir issue [CONTRATO].
4) Canal acadêmico: em server/student-portal/composition/self-v1.ts:206, trocar `if (purpose !== null && purpose !== 'security')` por `if (purpose !== 'security')` e simplificar 231-236 (sempre 'security'). Em live-updates-v1.ts, remover a tabela live_head_v1 (93-99), head() (136-141), a mensagem change/resync de publish (224-251) e o fluxo resume de webSocketMessage (308-346), que passa a só fechar com 1003. Manter matches (268-274), renewSecurity e presence.
5) Como publish passará a rodar raramente, varrer sockets expirados em presence (277-306) e renewSecurity (189-222): `if (Date.parse(identity.expiresAt) <= now) { socket.close(4401, 'authorization-expired'); continue; }`.
6) Testes: adaptar tests/student-portal/runtime/live-updates.workerd.ts e live-ordering-839.workerd.ts (deixam de testar /live admin e o canal acadêmico). Manter os testes de reautorização e presença.
7) Validação: depois do deploy, `SELECT audience,security_relevant,count(*) FROM student_portal.live_event_outbox_v1 WHERE created_at>now()-interval '1 day' GROUP BY 1,2` deve listar só student/true. Executar 'Encerrar sessões' de uma conta de teste e conferir que a aba do aluno é desconectada. A presença no Painel continua contando.

**Ganho**

Cerca de 99% menos linhas, UPDATEs e DELETEs na outbox, uma RPC ao Durable Object a menos por evento, e cerca de 150 linhas de código e um binding de rate limit removidos.

**Risco / cuidados da correção**

Médio: mexe em trigger de produção e no Durable Object. A semântica entregue ao navegador (reautorizar em eventos de segurança) fica igual.

---

### ENX-003 · MÉDIA · Canal “live” do Centro sem consumidor: todo evento do Banco/Portal grava e entrega uma linha 'admin' que ninguém recebe

| Campo | Valor |
|---|---|
| Local | [`migrations/student-portal/0017_security_event_priority_v1.sql:16-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0017_security_event_priority_v1.sql#L16-L51) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
| Outros locais | [`src/App.tsx:51-54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L51-L54)<br>[`workers/student-portal/index.ts:75-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/index.ts#L75-L118)<br>[`shared/student-portal-contracts/live-v1.ts:33-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/live-v1.ts#L33-L40)<br>[`server/student-portal/live/live-outbox-v1.ts:84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-outbox-v1.ts#L84)<br>[`server/http/security.ts:38-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/security.ts#L38-L41) |

**Evidência**

`````sql
src/App.tsx:51-54
/** No automatic refresh ... with no clock and no live channel ... */
export const ADMIN_AUTOMATIC_READS_V1 = false;
0017_security_event_priority_v1.sql:16-20 (enqueue_revision_live_event_v1): INSERT ... VALUES (NEW.event_id,'admin','gradebook',...) — incondicional; a linha 'student' só sai quando affects_academic/cause.
0017:46-51 (enqueue_portal_live_event_v1): INSERT ... 'admin','portal' e depois 'student'.
server/student-portal/live/live-outbox-v1.ts:84: portalLiveStubV1(env, event.audience).publish(event) → Durable Object 'admin:2026' grava live_head_v1 e percorre zero sockets.
workers/student-portal/index.ts:75-118: PortalAdminEntrypoint.fetch só aceita https://portal-admin.internal/live; nenhum chamador em functions/ ou server/ (grep), só os testes live-ordering-839.workerd.ts e live-updates.workerd.ts.
server/http/security.ts:38-41: ramo status 101 'The authenticated upgrade route...' — withSecurityHeaders só é usado nas Pages, que não têm rota de upgrade.
Snapshot: student_portal.live_event_outbox_v1 ins 9714 / upd 117251.
`````

**Problema**

O Centro decidiu não usar canal live (flag constante false, comentário explícito). Mesmo assim, cada revision_event e cada audit_event elegível gera uma linha 'admin' no outbox (metade ou mais das linhas, com suas tentativas/atualizações), cada uma é despachada a um Durable Object que grava estado e não tem ouvintes, e o Worker mantém um entrypoint fetch que confia em cabeçalhos x-admin-* sem nenhum chamador real — superfície e custo sem função.

**Correção necessária (passo a passo, linha a linha)**

1) Nova migration migrations/student-portal/0036_live_admin_audience_off_v1.sql: CREATE OR REPLACE das duas funções copiando a versão da 0017 sem o INSERT 'admin' (mantendo os INSERT 'student' e security_relevant); em seguida DELETE FROM student_portal.live_event_outbox_v1 WHERE audience='admin' AND delivered_at IS NULL; atualizar migrations/student-portal/README.md. Manter o CHECK de audience até o deploy do código (pode ser restringido depois).
2) workers/student-portal/index.ts:75-118: remover o override fetch de PortalAdminEntrypoint (limitOperation, drainLive, monitoring*, query, command ficam). Remover o import da linha 28 e liveAdminContextV1 em shared/student-portal-contracts/live-v1.ts:33-40 (único uso é index.ts).
3) server/student-portal/live/live-connect-v1.ts:26,36 e live-outbox-v1.ts:15: estreitar audience para 'student' após a migration.
4) server/http/security.ts:38-41: remover o ramo 101 e seu comentário.
5) Manter ADMIN_AUTOMATIC_READS_V1 (é decisão do responsável), mas registrar no comentário de src/App.tsx:51-53 que religar o relógio não religa canal live.
6) Testes: adaptar tests/student-portal/runtime/live-ordering-839.workerd.ts e live-updates.workerd.ts para a audiência student (ou remover os casos admin); rodar os testes de outbox.
7) Validação: após a migration, SELECT audience, count(*) FROM student_portal.live_event_outbox_v1 GROUP BY 1 deve mostrar só student; Portal do aluno continua recebendo atualizações.

**Ganho**

Reduz pela metade (ou mais) as linhas/updates do outbox e as gravações no Durable Object; remove um entrypoint confiado por cabeçalhos sem uso.

**Risco / cuidados da correção**

Se no futuro o Centro voltar a usar live, será preciso recriar a audiência; a migration toca funções SECURITY DEFINER (copiar exatamente a 0017).

---

### ENX-004 · MÉDIA · Tratamento de diagnósticos (/api/gradebook/audit-treatment) segue publicado e gravável sem nenhuma tela que o use

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/audit/import-diagnostic-treatment-v1.ts:268-304`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/audit/import-diagnostic-treatment-v1.ts#L268-L304) |
| Categoria | codigo-morto |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C10 |
| Outros locais | [`functions/api/gradebook/audit-treatment.ts:15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/audit-treatment.ts#L15)<br>[`server/gradebook/http/import-diagnostic-treatment-routes-v1.ts:57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/import-diagnostic-treatment-routes-v1.ts#L57)<br>[`shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts:62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts#L62)<br>[`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:182-204`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L182-L204)<br>[`server/http/admin-rate-limit-v1.ts:56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L56)<br>[`server/http/admin-rate-limit-v1.ts:154-158`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L154-L158)<br>[`docs/gradebook/DECISIONS.md:374`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/DECISIONS.md#L374) |

**Evidência**

`````ts
docs/gradebook/DECISIONS.md:374: "Os botões Reconhecer e Adicionar anotação saem da tela; a rota e a tabela de tratamento (#674) ficam sem uso pela interface."
tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts:24: `expect(page).not.toContain('requestImportDiagnosticTreatmentV1');`
Nenhum arquivo em src/ chama a rota. Mesmo assim, functions/api/gradebook/audit-treatment.ts:15,33 publica o handler, e import-diagnostic-treatment-v1.ts:226-252 ainda grava:
  await database.executeNative(`INSERT INTO gradebook.importacao_diagnostico_tratamento ...`)
  await recordResetWriteV1(database, request.year, 'audit-treatment');
Cada substituição de diagnósticos também executa um DELETE nessa tabela (import-diagnostics-snapshot-v1.ts:185-204). db-snapshot: importacao_diagnostico_tratamento com 0 linhas (1 inserção e 1 remoção em toda a história).
`````

**Problema**

Funcionalidade retirada da interface por decisão (BN-DEC-046) continua ativa: Pages Function, handler (107 linhas), serviço (305), contrato zod (196), regra de rate limit e testes. Usuários com a área 'importacao' ainda podem gravar tratamentos diretamente pela API, e cada gravação incrementa reset_counter e cria revision_event no Portal (record_gradebook_change_v1). Toda importação ou leitura do OneDrive com diagnósticos alterados paga um DELETE com dois NOT EXISTS sobre uma tabela que ninguém lê. É superfície de ataque e manutenção sem uso.

**Correção necessária (passo a passo, linha a linha)**

Abrir uma issue [BN][CONTRATO] de retirada e, nela:
1) Apagar functions/api/gradebook/audit-treatment.ts, server/gradebook/http/import-diagnostic-treatment-routes-v1.ts, server/gradebook/application/audit/import-diagnostic-treatment-v1.ts e shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts.
2) server/http/admin-rate-limit-v1.ts:56: remover `'/api/gradebook/audit-treatment': { methods: ['POST'], operation: 'write', bodyBytes: 96000 },`; e :154-158: remover o bloco `if (path === '/api/gradebook/audit-treatment' && ['context','history'].includes(...)) return 'read';`.
3) Testes: apagar tests/gradebook/audit-treatment/import-diagnostic-treatment-service-v1.test.ts e import-diagnostic-treatment-contract-schema-v1.test.ts; em tests/gradebook/http/postcommit-secondary-writers-v1.test.ts remover o import (linha 5), o vi.mock (18-20) e o caso 'audit treatment...' (71-82); remover o caso de tests/admin-rate-limit-v1.test.ts:111 e a linha ['audit-treatment', false, ['admin']] de tests/student-portal/persistence/live-coverage-839.test.ts:25 se ela só cobrir a rota (a causa 'audit-treatment' continua usada por server/student-identity/reconciliation/storage-v1.ts:146, então writer-v1.ts:21 e as migrations do Portal ficam como estão).
4) Tabela: com autorização, migration aditiva `migrations/gradebook-simplified/0023_drop_import_diagnostic_treatment_v1.sql` (`DROP TABLE gradebook.importacao_diagnostico_tratamento;`). Só depois remover o DELETE de import-diagnostics-snapshot-v1.ts:182-204 e as referências em server/gradebook/application/settings/year-reset-v1.ts:52,116,234 e server/gradebook/recovery/current-gradebook-schema-v1.ts:44,64 (tabela e sequência). Sem a migration, manter o DELETE e o reset.
5) Registrar nova decisão em DECISIONS.md complementando a linha 374.
6) Validar: `grep -rn "audit-treatment\|ImportDiagnosticTreatment"` deve restar só a causa de revisão; npm run verify; POST /api/gradebook/audit-treatment retorna 404.

**Ganho**

Remove cerca de 600 linhas de produção e de teste, um endpoint de escrita sem uso e uma regra de rate limit, além de um DELETE por substituição de diagnósticos.

**Risco / cuidados da correção**

Baixo. Nenhum cliente chama a rota. A remoção da tabela depende de migration autorizada e da ordem: código antes da migration.

---

### ENX-005 · MÉDIA · Operações 'center'/'context' e buscas por aluno/professor/componente do Workspace V2 sem consumidor, mantidas só pelos testes

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/operational-workspace/relational-workspace-v2.ts:100-241`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/operational-workspace/relational-workspace-v2.ts#L100-L241) |
| Categoria | codigo-morto |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`tests/gradebook/operational-workspace/relational-council-flag-v2.test.ts:46-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/operational-workspace/relational-council-flag-v2.test.ts#L46-L61)<br>[`tests/gradebook/operational-workspace/relational-workspace-client-v2.test.ts:33-39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/operational-workspace/relational-workspace-client-v2.test.ts#L33-L39)<br>[`tests/gradebook/operational-workspace/relational-workspace-client-v2.test.ts:153-166`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/operational-workspace/relational-workspace-client-v2.test.ts#L153-L166)<br>[`server/gradebook/application/operational-workspace/relational-workspace-v2.ts:100-218`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/operational-workspace/relational-workspace-v2.ts#L100-L218)<br>[`shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2.ts:65-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2.ts#L65-L111) |

**Evidência**

`````ts
Teste: `const center = (kind: 'student' | 'class-group' | 'teacher' | 'subject', id: number, ...) => ({ contractVersion: 2, operation: 'center', ...})` (linhas 114-126) é usado nos testes das linhas 257-369, 387-421 e 451-462. Também há `operation: 'context'` (184-209). Em relational-workspace-client-v2.test.ts:153 o próprio nome do teste admite o abandono: `it('keeps center reads compatible without the retired UI'`. Produção: `src/platform/gradebook-year-provider.tsx:78` envia apenas `operation: 'bootstrap'`. `shared/student-portal-contracts/admin-read-v2.ts:39-43` envia apenas `operation: 'search'` com `kind: 'class-group'`. Um Grep por `'center'`/`operation: 'context'` em src/ não encontra nenhum consumidor. Mesmo assim o servidor mantém `loadCenter` (relational-workspace-v2.ts:115-165), ENTITY_SQL/OFFER_FILTER (100-113), o ramo de contagens `if (request.operation === 'context')` (188-212) e a busca UNION de 4 tipos (219-241).
`````

**Problema**

O serviço V2 ainda atende três caminhos sem consumidor:
- a operação 'context' (relational-workspace-v2.ts:188-212), com sete count(*) sobre aluno, turma, professor, disciplina, oferta e vínculo;
- a operação 'center' (213-218), com loadCenter, ENTITY_SQL e OFFER_FILTER (100-165), que devolve vínculos (turma, número, situação, turma relacionada) e ofertas de um aluno, turma, professor ou componente;
- a busca UNION de quatro tipos com kind 'all'/'student'/'teacher'/'subject' (219-241).

Os únicos consumidores de produção usam 'bootstrap' (src/platform/gradebook-year-provider.tsx:78-81) e 'search' com kind 'class-group' (shared/student-portal-contracts/admin-read-v2.ts:38-46, chamado por src/features/student-portal-admin/accounts/accounts-client-v2.ts:46-52). Um Grep em src/, workers/, functions/ e scripts/ não encontra 'center' nem 'context'.

Esses ramos só são exercitados por testes:
- relational-workspace-v2.test.ts: helper center (114-126), testes 183-211, 257-369 e 387-406, linha 375 e chamadas HTTP 410, 452 e 458;
- relational-council-flag-v2.test.ts: o arquivo inteiro (46-61);
- relational-workspace-client-v2.test.ts:153-166, cujo nome é 'keeps center reads compatible without the retired UI'.

A rota autoriza por área, não só ADMINISTRADOR: operational-workspace-routes-v1.ts:71 chama authorizeGradebookRuntimeV1(session, ['desempenho','importacao','painel-do-aluno']). Qualquer pessoa com uma dessas áreas pode pedir 'center' com kind 'student' para qualquer id/ano, ou buscar nomes de alunos e professores com kind 'all', sem que alguma tela precise disso.

A manutenção foi deliberada na retirada das Centrais (docs/gradebook/CENTERS_UI_RETIREMENT_20261009.md, 'Fronteira preservada'; docs/gradebook/CONSUMER_MAP.md:13). Hoje é um contrato de compatibilidade sem cliente: cerca de 150 linhas de SQL e validação no servidor e no contrato, e cerca de 300 linhas de teste.

**Correção necessária (passo a passo, linha a linha)**

0) Abrir issue [BN][CONTRATO] citando CENTERS_UI_RETIREMENT_20261009.md e CONSUMER_MAP.md:13, e obter a decisão do responsável. O AGENTS.md proíbe ampliar ou reduzir contrato compartilhado dentro de outra tarefa.

1) shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2.ts
- Remover as variantes 'context' (65) e 'center' (73-79) de OperationalWorkspaceRequestV2 e as respostas correspondentes (90-96 e 105-111).
- Remover WorkspaceBindingV2, WorkspaceOfferV2, WorkspaceCountsV2 e WorkspaceCenterV2 (20-42 e 47-58) e os validadores binding/offer/counts/center (157-213).
- Em isOperationalWorkspaceRequestV2, apagar a linha 222 (context). Nas linhas 237-242, ANTES `return ( value.operation === 'center' && keys(...) && kind(value.kind) && integer(value.id, 1) );` DEPOIS `return false;`.
- Na linha 231, ANTES `(kind(value.kind) || value.kind === 'all')` DEPOIS `value.kind === 'class-group'`. O tipo da busca passa a `kind: 'class-group'`.
- Em isOperationalWorkspaceResponseV2, apagar 260-261. Em workspaceResponseMatchesRequestV2, apagar 286-296.
- WORKSPACE_KINDS_V2/WorkspaceLinkV2 continuam, porque a busca devolve entity.

2) server/gradebook/application/operational-workspace/relational-workspace-v2.ts
- Apagar toBinding, toOffer, orderOffers, ENTITY_SQL, OFFER_FILTER e loadCenter (68-165), os imports que ficarem sem uso (linhas 8-10, 13-14 e 17) e os ramos 188-218.
- Reduzir a busca (219-241) a: `SELECT 'class-group' AS kind,t.id,t.codigo AS label,t.nome AS description FROM gradebook.turma t WHERE t.ano=$1 AND position(lower($2) in lower(t.codigo))>0 ORDER BY lower(t.codigo) COLLATE "C",t.id LIMIT $3 OFFSET $4`, com os parâmetros `[request.year, request.query.trim(), request.limit + 1, request.offset]`.

3) Testes
- Apagar tests/gradebook/operational-workspace/relational-council-flag-v2.test.ts.
- relational-workspace-v2.test.ts:
  - apagar o helper center (114-126) e os testes 183-211, 257-369 e 387-406;
  - na linha 375, trocar `{ ...center('student', 1), id: 'student:1' }` por `{ ...search({ kind: 'class-group' }), kind: 'student' }`;
  - reescrever 212-256 (homônimos, '%_' literal, entrada SQL ligada como parâmetro, paginação) sobre kind 'class-group', mantendo o caso de injeção;
  - trocar `http(center('student', 2))` (410), `http(center('student', 99))` (452) e `http(center('student', 1))` (458) por `http(search({ kind: 'class-group' }))`, ajustando as expectativas de 404 para uma busca vazia (200).
- relational-workspace-client-v2.test.ts:
  - apagar `detail` (33-39) e o teste 153-166;
  - trocar `kind: 'student'` por `'class-group'` em `entity` (24) e em `searchRequest` (44).

4) Documentação: atualizar docs/gradebook/RELATIONAL_CENTERS_V2.md:21 e 29 (operações e contagem de instruções), docs/gradebook/CONSUMER_MAP.md:13 e 83, docs/gradebook/CENTERS_UI_RETIREMENT_20261009.md ('Fronteira preservada') e docs/gradebook/CONTRACT_VERSION_MAP.md:67. tests/gradebook/integration/final-1-documentation.test.ts:219 só exige que RELATIONAL_CENTERS_V2.md exista.

5) Validar com `npx tsc --noEmit`, que deve acusar qualquer consumidor esquecido, e com `npx vitest run tests/gradebook/operational-workspace tests/student-portal/admin`, e confirmar o CI no head final. O seletor de ano (bootstrap) e o catálogo de turmas do Painel do Aluno têm de continuar funcionando sem mudança de UI.

**Ganho**

Cerca de 150 linhas de SQL e validação a menos no servidor e cerca de 300 linhas de teste a menos. Uma rota administrativa fica mais estreita (menor superfície de leitura de dados de alunos). Uma PGlite a menos por execução da suíte.

**Risco / cuidados da correção**

Médio: muda o contrato. Qualquer ferramenta interna que ainda chame 'center' passaria a receber invalid-request. O Grep não achou nenhuma em src/, workers/ nem scripts/.

<details><summary>Notas da verificação</summary>

Verificador: O código morto existe: nenhum arquivo em src/, workers/, functions/ ou scripts/ envia 'center' ou 'context'. A produção usa só 'bootstrap' (gradebook-year-provider.tsx:78-81) e 'search' com kind 'class-group' (admin-read-v2.ts:38-46). Três pontos do achado original precisavam de correção. (1) A rota não é restrita a ADMINISTRADOR: operational-workspace-routes-v1.ts:71 autoriza por área, com authorizeGradebookRuntimeV1(session, ['desempenho','importacao','painel-do-aluno']). Isso amplia o grupo de quem alcança as leituras sem uso. (2) A preservação foi uma decisão registrada, não um esquecimento: docs/gradebook/CENTERS_UI_RETIREMENT_20261009.md, tabela 'Fronteira preservada', e CONSUMER_MAP.md:13 ('operações context/center de compatibilidade ... permanecem'). Por isso a remoção precisa de issue [BN][CONTRATO] e de decisão do responsável. (3) A correção não listava os documentos nem os testes de busca por 'student'/'all' (212-256), que precisam de ajuste.

</details>

---

### ENX-006 · MÉDIA · Canal ao vivo 'acadêmico' (ADM e aluno) sem nenhum consumidor em produção: a outbox grava, reivindica e publica eventos que ninguém recebe

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/live/live-updates-v1.ts:224-346`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L224-L346) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`workers/student-portal/index.ts:75-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/index.ts#L75-L118)<br>[`server/student-portal/composition/self-v1.ts:197-245`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/self-v1.ts#L197-L245)<br>[`server/student-portal/live/live-connect-v1.ts:31-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-connect-v1.ts#L31-L62)<br>[`server/student-portal/live/live-outbox-v1.ts:139-201`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-outbox-v1.ts#L139-L201)<br>[`shared/student-portal-contracts/live-v1.ts:9-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/live-v1.ts#L9-L40)<br>[`shared/student-portal-contracts/ports-v1.ts:185`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/ports-v1.ts#L185)<br>[`migrations/student-portal/0017_security_event_priority_v1.sql`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0017_security_event_priority_v1.sql)<br>[`server/student-portal/composition/admin-rate-limit-v1.ts:12-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/admin-rate-limit-v1.ts#L12-L19)<br>[`wrangler.student-portal.jsonc:70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal.jsonc#L70)<br>[`tests/student-portal/runtime/live-updates.workerd.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/live-updates.workerd.ts)<br>[`tests/student-portal/runtime/live-ordering-839.workerd.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/live-ordering-839.workerd.ts) |

**Evidência**

`````ts
O único cliente WebSocket do repositório abre apenas o canal de segurança. Em src/features/student-portal/auth/student-session-v1.ts:235-240: `const url = new URL('/api/student/live', ...); url.searchParams.set('purpose', 'security');`. O cliente só trata as mensagens 'reauthorize' e 'security-connected' (student-security-v1.ts:275-279). Nenhum código de functions/, server/ ou src/ chama PortalAdminEntrypoint.fetch (workers/student-portal/index.ts:75-118, audiência 'admin'). Só os testes tests/student-portal/runtime/live-updates.workerd.ts:51 e live-ordering-839.workerd.ts:53 fazem isso (grep 'portal-admin.internal'). No DO, a entrega acadêmica só alcança sockets que não são de segurança: live-updates-v1.ts:259-263 `if (identity.data.purpose === 'security') { if (event.securityRelevant) reauthorizeV1(...); continue; } sendOrCloseV1(socket, message);`. A retomada (`liveResumeV1`, `head()`, tabela `live_head_v1`, mensagens 'change'/'resync', linhas 93-99, 136-141, 226-251 e 308-346) só atende sockets acadêmicos. Ainda assim, os triggers da migration 0017 inserem uma linha 'admin' para TODA revisão e para todo evento de auditoria listado, e uma linha 'student' para cada mudança acadêmica, inclusive as de notas, que não são relevantes para segurança. Snapshot de produção: student_portal.live_event_outbox_v1 com ins 9714 / upd 117251 / del 7481.
`````

**Problema**

Toda a infraestrutura do canal acadêmico funciona sem destinatário: a rota de upgrade do ADM, o caminho purpose=academic de /api/student/live, a retomada por cursor e a tabela de cabeça no DO. A maior parte das linhas da outbox é gravada no PostgreSQL, reivindicada (UPDATE), publicada por RPC num Durable Object, que ainda grava `live_head_v1` no SQLite, liquidada (outro UPDATE) e apagada depois de 7 dias, só para chegar a um DO sem sockets 'admin' ou a sockets de aluno que ignoram eventos que não são de segurança. Isso gera escrita contínua no banco, RPCs, logs de drenagem e código, além de um binding de rate limit (PORTAL_ADMIN_LIVE) mantido para uma funcionalidade inexistente. Também deixa aberta uma superfície sem uso: um aluno autenticado pode abrir um socket acadêmico (purpose ausente) e mandar 'resume' repetidamente para o DO único de toda a escola.

**Correção necessária (passo a passo, linha a linha)**

Faça em etapas, numa issue própria. 1) Banco (maior ganho), com uma migration nova em migrations/student-portal/ que recria `student_portal.enqueue_revision_live_event_v1()` e `student_portal.enqueue_portal_live_event_v1()` (definidas por último em 0017_security_event_priority_v1.sql). Remova os INSERT de audiência 'admin' e mantenha só o INSERT 'student' quando o evento for relevante para segurança. ANTES (0017, revisão): `INSERT ... VALUES (NEW.event_id,'admin','gradebook',...)` + `IF NEW.affects_academic OR NEW.cause IN (...) THEN INSERT ... 'student' ...`. DEPOIS: `IF NEW.cause IN ('relation','academic-policy','portal-link') THEN INSERT ... (... ,'student','gradebook', ..., true) ON CONFLICT DO NOTHING; END IF;`. No evento de portal, faça o mesmo: só 'student' com `NEW.result='success' AND NEW.kind IN ('activated',...,'links-closed')`. 2) Código: (a) workers/student-portal/index.ts:75-118, remova `PortalAdminEntrypoint.fetch` e o import de `liveAdminContextV1`/`connectPortalLiveV1` se não houver outro uso; (b) shared/student-portal-contracts/live-v1.ts:9-15 e 33-40, remova `liveResumeV1` e `liveAdminContextV1`; ports-v1.ts:185, tire 'live' de `AdminOperationV1`, e ports-v1.ts:207, tire `fetch?`. Isso altera contrato, então registre em issue de contrato conforme AGENTS.md; (c) composition/admin-rate-limit-v1.ts:12 e 18, tire 'live'; config-v1.ts:28, `PORTAL_ADMIN_LIVE`; metrics-v1.ts:109, 'admin-live'; workers/student-portal/env.d.ts:20 e 52; (d) composition/self-v1.ts:204-207 e 231, exija `purpose === 'security'` (sem ele, 400) e remova o ramo 'academic'; live/live-connect-v1.ts:31-62, tire o parâmetro `purpose`/audiência 'admin'; (e) live-updates-v1.ts: remova `live_head_v1` (93-99), `head()` (136-141), a montagem de 'change'/'resync' (226-251) e a lógica de resume de `webSocketMessage` (308-346), que passa a fechar qualquer mensagem com 1003. `publish` fica só com o laço de reautorização dos sockets de segurança e devolve 'delivered'. Mantenha `presence`, `renewSecurity` e o buffer de sinais do DO 'admin'. 3) Testes: remova ou ajuste tests/student-portal/runtime/live-updates.workerd.ts e live-ordering-839.workerd.ts (partes acadêmicas/admin) e acrescente uma regressão pontual: um evento de notas não gera linha na outbox, e um evento 'session-revoked' gera uma única linha 'student' com security_relevant=true. 4) Retirar o binding `PORTAL_ADMIN_LIVE` de wrangler.student-portal.jsonc:70 exige autorização explícita (recurso Cloudflare): faça isso numa etapa separada. Validação: `npm run verify`. Depois do deploy, compare `n_tup_ins` de live_event_outbox_v1 por dia (deve cair para a fração de eventos de segurança) e confirme no Portal que 'Sair em todos os aparelhos' continua derrubando a sessão aberta.

**Ganho**

Elimina a maior parte das escritas e RPCs da outbox ao vivo, cerca de 250 linhas de código e testes, uma superfície WebSocket sem uso e um binding de rate limit.

**Risco / cuidados da correção**

Médio: remove um contrato e uma rota privada. Se existir algum consumidor fora deste repositório para o canal admin, ele perde as notificações. O grep não encontrou nenhum.

---

### ENX-007 · MÉDIA · Fila legada student_portal.publication_job não recebe linhas desde 14/09/2026, mas ainda alimenta a métrica 'Publicações aguardando' da Saúde (sempre 0) e várias consultas/UPDATEs

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/observability/maintenance-health-v1.ts:74-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74-L85) |
| Categoria | codigo-morto |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X8 |
| Outros locais | [`shared/student-portal-contracts/ports-v1.ts:72-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/ports-v1.ts#L72-L80),144<br>[`server/student-portal/persistence/postgres-persistence-v1.ts:24`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L24),820-842<br>[`server/student-portal/admin/queries-v1.ts:295-316`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L295-L316)<br>[`server/student-portal/admin/population-v1.ts:97-99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/population-v1.ts#L97-L99)<br>[`server/student-portal/policies/policy-service-v1.ts:482-484`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L482-L484)<br>[`server/student-portal/maintenance/retention-v1.ts:28-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L28-L31)<br>[`server/student-portal/observability/health-history-v1.ts:55-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/health-history-v1.ts#L55-L62),87<br>[`server/student-portal/observability/health-review-v1.ts:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/health-review-v1.ts#L28)<br>[`shared/system-health-v1.ts:8-11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/system-health-v1.ts#L8-L11),75-78,92-96<br>[`shared/system-health-history-v1.ts:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/system-health-history-v1.ts#L14),59,79<br>[`src/platform/system-health-page-v1.tsx:298-316`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L298-L316),345-351,451<br>[`src/platform/system-health-history-panel-v1.tsx:226`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-history-panel-v1.tsx#L226),248<br>[`src/adm-preview/main.tsx:54-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/main.tsx#L54-L56)<br>[`migrations/student-portal/0009_publication_cutover_guard_v2.sql:18-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0009_publication_cutover_guard_v2.sql#L18-L20)<br>[`migrations/student-portal/0019_remove_legacy_projection_v1.sql:110-113`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0019_remove_legacy_projection_v1.sql#L110-L113)<br>[`migrations/student-portal/0008_atomic_publication_v2.sql:198-222`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0008_atomic_publication_v2.sql#L198-L222)<br>[`migrations/observability/0001_portal_health_history_v1.sql:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/observability/0001_portal_health_history_v1.sql#L14),40 |

**Evidência**

`````ts
maintenance-health-v1.ts:74-85:
  EXISTS(SELECT 1 FROM student_portal.publication_job WHERE state='failed' AND attempts>=5) AS exhausted,
  EXISTS(SELECT 1 FROM student_portal.publication_job WHERE state IN ('queued','running') ...) AS backlog,
  (SELECT count(*)::integer FROM (SELECT 1 FROM student_portal.publication_job WHERE state IN ('queued','running') ...) q) AS publication_due,
  ... AS oldest_publication_due_ms,
Único escritor: postgres-persistence-v1.ts:820-842 `async enqueuePublication(job)` (INSERT INTO student_portal.publication_job), declarado em shared/student-portal-contracts/ports-v1.ts:144 — nenhum chamador em server/, workers/ ou functions/ (grep 'enqueuePublication' só acha a declaração e a implementação). Além disso migrations/student-portal/0009_publication_cutover_guard_v2.sql:18-20 cria `student_portal_legacy_job_guard_v2 BEFORE INSERT ON student_portal.publication_job` que lança exceção quando a publicação V2 está ativa. Produção (SELECT agregado, 25/11/2026): 827 'done' + 292 'failed', todos com updated_at entre 13 e 14/09/2026, nenhum com attempts>=5; system_health.portal_sample_v1: 8589 amostras com max(publication_due)=0. A tela src/platform/system-health-page-v1.tsx:298-316 (PublicationMetric 'Publicações aguardando'), :345-351 (linha 'Publicações prontas para processamento' da QueueTable) e system-health-history-panel-v1.tsx:226/248 (coluna 'Publicações aguardando') exibem esse número.
`````

**Problema**

A publicação do Portal migrou para o modelo V2 (publication_source_v2/publication_release_v2) e a fila publication_job ficou congelada: nada a escreve, o próprio banco bloqueia INSERT e as 1.119 linhas são de 13–14/09/2026. Mesmo assim o código continua: (1) calculando 4 agregados sobre ela a cada leitura de saúde e a cada amostra de 5 minutos; (2) mostrando na tela Saúde uma métrica 'Publicações aguardando' e uma linha de fila que nunca sairão de 0/normal, dando a falsa impressão de que a publicação atual está monitorada ali; (3) gravando publication_due (sempre 0) em system_health.portal_sample_v1; (4) executando UPDATEs 'SET state=failed' inúteis em population-v1.ts:97-99, policy-service-v1.ts:482-484 e na função SQL synchronize_profiles_v1 (0019:110-113); (5) mantendo um JOIN em readAdminHealthV1 (queries-v1.ts:300-306) e uma família de retenção (retention-v1.ts:28-31). É código e dado sem função, com custo de manutenção e uma métrica enganosa. Observação: a tabela irmã student_portal.publication NÃO é candidata — 353 linhas ainda servem de 'piso legado' em scoped-source-v2.ts:48-49 na geração atual.

**Correção necessária (passo a passo, linha a linha)**

Roteiro em 3 passos (ordem obrigatória, como em student-portal/0019):

Passo A — migration antes do deploy (inofensiva ao código atual): criar migrations/observability/0003_publication_due_default_v1.sql com `ALTER TABLE system_health.portal_sample_v1 ALTER COLUMN publication_due SET DEFAULT 0;` para que o código novo possa omitir a coluna.

Passo B — código (um PR):
1. shared/student-portal-contracts/ports-v1.ts:72-80 remover `export interface PublicationJobV1 {...}` e :144 remover `enqueuePublication(job: PublicationJobV1): Promise<'created' | 'existing'>;`.
2. server/student-portal/persistence/postgres-persistence-v1.ts:24 remover `PublicationJobV1,` do import e :820-842 remover o método `enqueuePublication` inteiro.
3. server/student-portal/observability/maintenance-health-v1.ts: no schema (:9-12) remover `exhausted`, `backlog`, `publication_due`, `oldest_publication_due_ms`; em maintenanceStatusV1 (:24) ANTES `if (row.overdue_ip || row.exhausted)` → DEPOIS `if (row.overdue_ip)` e (:29) remover `row.backlog ||`; na consulta remover as linhas 74-85; no retorno (:97-100) remover `backlog`, `exhausted`, `publicationDue`, `oldestPublicationDueMs`.
4. shared/system-health-v1.ts:8-11 e :75-78 remover os 4 campos do tipo e de maintenanceKeys; :92-96 tirar 'backlog','exhausted' do every de booleanos, 'publicationDue' do every de inteiros e 'oldestPublicationDueMs' do every de números.
5. shared/system-health-history-v1.ts:14, :59 e :79 remover publicationDue; server/student-portal/observability/health-history-v1.ts:55 ANTES `(serving_enabled, credentials_configured, maintenance_state, publication_due,` → DEPOIS sem `publication_due,` e ajustar VALUES ($1..$6) removendo `maintenance.publicationDue` (:62); :87 e health-review-v1.ts:28 remover `'publicationDue', publication_due,` do jsonb_build_object.
6. src/platform/system-health-page-v1.tsx: remover o componente PublicationMetric (:298-316), seu uso (:451) e o item `id: 'publication'` da QueueTable (:345-351); system-health-history-panel-v1.tsx: remover a coluna 'Publicações aguardando' (:226) e a célula (:248). src/adm-preview/main.tsx:54-56 remover os 3 campos do mock.
7. server/student-portal/admin/queries-v1.ts:295-316 (readAdminHealthV1): eliminar o Promise.all e o SELECT com JOIN publication_job; DEPOIS: `const maintenance = await portalMaintenanceHealthV1(tx); return { status: maintenance.status === 'intervention' ? 'intervention' : maintenance.status === 'attention' ? 'attention' : 'normal' };` (ou simplesmente `{ status: maintenance.status }`).
8. server/student-portal/admin/population-v1.ts:97-99 e server/student-portal/policies/policy-service-v1.ts:482-484 remover o `await tx.unsafe("UPDATE student_portal.publication_job SET state='failed'...")`.
9. server/student-portal/maintenance/retention-v1.ts:28-31 remover a família `jobs` (o retorno deixa de ter a chave `jobs`; ajustar quem lê esse Record, se houver).
10. Testes que referenciam publication_job/enqueuePublication e precisam de ajuste: tests/student-portal/admin/rls-859.postgres.ts, import-auto-update.postgres.ts, admin-v1.test.ts, atomic-publication-v2.postgres.ts, persistence/migrations-v1.test.ts, policies/policy-service-v1.test.ts, smoke/monitoring-969.postgres.ts, recovery/quarantine-synthetic-v1.ts.

Passo C — migration depois do deploy: migrations/student-portal/0036_drop_publication_job_v1.sql:
```sql
BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s';
DO $$ BEGIN
  IF NOT EXISTS(SELECT 1 FROM student_portal.publication_control_v2 WHERE enabled)
    THEN RAISE EXCEPTION 'scoped-v2-required'; END IF;
  IF EXISTS(SELECT 1 FROM student_portal.publication_job WHERE state IN ('queued','running'))
    THEN RAISE EXCEPTION 'publication-job-pending'; END IF;
END $$;
-- corpo ATUAL de produção (obter com pg_get_functiondef: docs/infra/supabase-current-baseline-v1/README.md marca synchronize_profiles_v1 como 'opaca'), removendo só o bloco
--   IF v_scope_changed OR v_state<>'eligible' THEN UPDATE student_portal.publication_job ... END IF;  (0019:110-113)
CREATE OR REPLACE FUNCTION student_portal.synchronize_profiles_v1(...) ...;
-- activate_scoped_publication_v2 (0008:185-224) ainda é chamada pelos fixtures de teste após o replay: recriá-la sem o IF EXISTS(... publication_job ...), sem o INSERT ... FROM student_portal.publication_job e sem o UPDATE publication_job (a adoção de pendências já ocorreu no cutover).
CREATE OR REPLACE FUNCTION student_portal.activate_scoped_publication_v2() ...;
DROP TABLE student_portal.publication_job;   -- leva junto o trigger student_portal_legacy_job_guard_v2
ALTER TABLE system_health.portal_sample_v1 DROP COLUMN publication_due;
COMMIT;
```
PL/pgSQL não registra dependência de tabela: sem os CREATE OR REPLACE, o DROP passa mas synchronize_profiles_v1 quebraria em tempo de execução (população/ciclo de vida do Portal). Manter guard_legacy_publication_writer_v2 (ainda protege student_portal.publication).
Opcional no mesmo PR: hasLiveOutboxV1 (maintenance-health-v1.ts:36-41/47) só existe para catálogos pré-0011; em produção live_pending nunca foi nulo em 8589 amostras — avaliar removê-lo se os harnesses de teste puderem usar o catálogo atual.
Validação: `npm run typecheck`, testes direcionados de observability/admin do Portal, `npm run test:student-portal-postgres` (replay de migrations), e na Saúde conferir que o painel continua 'Normal' sem a métrica removida.

**Ganho**

Remove ~120 linhas de código de produção, 1 tabela congelada com 1.119 linhas, 1 coluna sempre 0 em ~8,6 mil amostras, 4 subconsultas por leitura de saúde e 3 UPDATEs inúteis por mudança de política/população; elimina uma métrica de tela enganosa.

**Risco / cuidados da correção**

Médio: exige a ordem A→B→C e a recriação cuidadosa de synchronize_profiles_v1 a partir do corpo de produção (função opaca). Contratos shared/system-health* mudam (cliente e servidor no mesmo deploy).

---

### ENX-008 · MÉDIA · Tratamento humano da Auditoria (reconhecer/anotar) tem contrato, rota, serviço e tabela, mas nenhuma tela o chama

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts:1-197`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts#L1-L197) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C21 |
| Outros locais | [`server/gradebook/http/import-diagnostic-treatment-routes-v1.ts:22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/import-diagnostic-treatment-routes-v1.ts#L22)<br>[`server/gradebook/application/audit/import-diagnostic-treatment-v1.ts:121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/audit/import-diagnostic-treatment-v1.ts#L121)<br>[`functions/api/gradebook/audit-treatment.ts:33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/audit-treatment.ts#L33)<br>[`server/http/admin-rate-limit-v1.ts:56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L56)<br>[`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L186)<br>[`server/gradebook/application/settings/year-reset-v1.ts:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L52)<br>[`tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts:24`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts#L24) |

**Evidência**

`````ts
62: export const importDiagnosticTreatmentRequestSchemaV1 = z
63:   .discriminatedUnion('operation', [ ... 'context' ... 'history' ... 'record' ...

Rota viva: server/gradebook/http/import-diagnostic-treatment-routes-v1.ts:22  const IMPORT_DIAGNOSTIC_TREATMENT_ROUTE_V1 = '/api/gradebook/audit-treatment';

Nenhum arquivo em src/ referencia 'audit-treatment' nem o contrato (grep vazio). O teste da tela afirma a ausência: tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts:24-25
    expect(page).not.toContain('requestImportDiagnosticTreatmentV1');
    expect(page).not.toContain('Reconhecer');

Produção: gradebook.importacao_diagnostico_tratamento: 0 linhas / ins 1 / del 1 (uso único, histórico).
Cada fotografia de diagnóstico executa um DELETE nessa tabela: import-diagnostics-snapshot-v1.ts:186.
`````

**Problema**

A funcionalidade de tratamento humano dos achados existe só no servidor: contrato compartilhado (197 linhas), serviço de aplicação (server/gradebook/application/audit/import-diagnostic-treatment-v1.ts, 304 linhas), rota (106 linhas), Pages Function functions/api/gradebook/audit-treatment.ts, entrada no limitador administrativo, migration 0006, tabela e 459 linhas de testes. A interface foi retirada de propósito, como mostra o teste de UI, e o banco mostra um único uso em toda a vida da tabela. O resultado é um endpoint de escrita exposto e mantido sem consumidor, um DELETE extra em toda gravação de diagnóstico, uma tabela incluída no reset anual e nos catálogos de recuperação e CI, e documentação que descreve um fluxo inexistente (CONSUMER_MAP.md:104 diz que 'o consumidor segue a PR #675').

**Correção necessária (passo a passo, linha a linha)**

Primeiro, o responsável decide: reativar a tela (outra issue) ou retirar o backend. Se retirar, abra uma issue [BN][CONTRATO] e:
1) Apague shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts, server/gradebook/application/audit/import-diagnostic-treatment-v1.ts, server/gradebook/http/import-diagnostic-treatment-routes-v1.ts e functions/api/gradebook/audit-treatment.ts.
2) server/http/admin-rate-limit-v1.ts:56: remova `'/api/gradebook/audit-treatment': { methods: ['POST'], operation: 'write', bodyBytes: 96000 },` e o ramo das linhas 154-157 (`if (path === '/api/gradebook/audit-treatment' && ['context','history'].includes(...)) return 'read';`).
3) server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:183-203: remova o `DELETE FROM gradebook.importacao_diagnostico_tratamento ...` e o comentário acima dele.
4) Migration nova migrations/gradebook-simplified/0023_drop_import_diagnostic_treatment_v1.sql com `DROP TABLE gradebook.importacao_diagnostico_tratamento;`. Ajuste as listas de tabelas em server/gradebook/application/settings/year-reset-v1.ts:52, 116 e 234, server/gradebook/recovery/current-gradebook-schema-v1.ts:44 e 64 e scripts/ci/gradebook-postgres-gate-v1.ts:73, além da contagem 'audit_trail' do preview de reset (year-reset-v1.ts:116).
5) NÃO remova o rótulo de causa 'audit-treatment' de server/student-portal/integration/year-reset/writer-v1.ts:21: ele é reutilizado por server/student-identity/reconciliation/storage-v1.ts:146 na chamada a student_portal.record_gradebook_change_v1. Mantenha-o, ou renomeie em conjunto com a função SQL.
6) Testes: apague tests/gradebook/audit-treatment/ (2 arquivos) e o caso de tests/gradebook/http/postcommit-secondary-writers-v1.test.ts:5, 18 e 71-80. Ajuste tests/admin-rate-limit-v1.test.ts:111. Revise tests/student-portal/persistence/live-coverage-839.test.ts:25, que só usa o rótulo e deve permanecer.
7) Docs: retire docs/gradebook/RELATIONAL_AUDIT_TREATMENT_V1.md e as menções em docs/gradebook/CONTRACTS.md e CONSUMER_MAP.md:63 e 104. Atualize PROJECT_STATE.yaml:34, 62 e 270 na entrega.
8) Validar: `npm run verify` e o gate PostgreSQL de CI (catálogo de tabelas).

**Ganho**

Remove cerca de 600 linhas de produção e 460 de testes, uma rota de escrita sem uso, uma tabela e um DELETE por gravação de diagnóstico.

**Risco / cuidados da correção**

Médio. Envolve migration, catálogos de reset e recuperação e decisão do responsável (BN-DEC-038/#674 contratou a trilha).

---

### ENX-009 · MÉDIA · Ramo de turma de StudentCredentialsV1 e todo o ClassQrV1 são inalcançáveis em produção, e os testes de QR em lote cobrem esse caminho morto

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/credentials/student-credentials-v1.tsx:7-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/student-credentials-v1.tsx#L7-L36) |
| Categoria | codigo-morto |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C33 |
| Outros locais | [`src/features/student-portal-admin/credentials/class-qr-v1.tsx:1-204`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/class-qr-v1.tsx#L1-L204)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:126-134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L126-L134)<br>[`src/features/student-portal-admin/accounts/account-detail-v1.tsx:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L52)<br>[`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:480-526`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L480-L526)<br>[`tests/student-portal/ui/credentials/student-credentials-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/student-credentials-v1.test.ts)<br>[`tests/student-portal/ui/credentials/fixtures-v1.ts:19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/fixtures-v1.ts#L19)<br>[`tests/live-data/credentials-live-v1.test.tsx:49-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/credentials-live-v1.test.tsx#L49-L79) |

**Evidência**

`````tsx
student-credentials-v1.tsx:32-36
  return props.scope.kind === 'account' ? (
    <IndividualQrV1 key={key} {...props} scope={props.scope} />
  ) : (
    <ClassQrV1 key={key} {...props} />
  );
O único render em produção é student-portal-admin-page.tsx:126-134 (credentials: (context) => <StudentCredentialsV1 ... scope={context.scope} .../>), e o tipo do contexto é account-detail-v1.tsx:52  scope: Extract<ScopeV1, { kind: 'account' }>;
Portanto ClassQrV1 (class-qr-v1.tsx, 204 linhas) nunca é renderizado. Mesmo assim, a build de produção inclui 'QR por turma' e 'Alunos para QR' em assets/student-credentials-v1-*.js.
Os testes que exercitam o PDF em lote usam QR_CLASS_V1 = { kind: 'class', ... } (tests/student-portal/ui/credentials/fixtures-v1.ts:19,184), isto é, passam por ClassQrV1: tests/student-portal/ui/credentials/student-credentials-v1.test.ts (379 linhas) e tests/live-data/credentials-live-v1.test.tsx:49,79.
`````

**Problema**

O PDF em lote é gerado na tela Alunos (AccountsQrSectionV1, student-accounts-v1.tsx:480-529). Mesmo assim, a implementação antiga por turma continua em StudentCredentialsV1 (student-credentials-v1.tsx:32-36 → ClassQrV1) e em class-qr-v1.tsx (204 linhas). O único render de StudentCredentialsV1 em produção é a aba de QR da ficha do aluno (student-portal-admin-page.tsx:126-134), cujo escopo é sempre de conta (account-detail-v1.tsx:52). ClassQrV1 nunca é montado, mas vai no chunk de credenciais. Pior: as suítes de PDF em lote (tests/student-portal/ui/credentials/student-credentials-v1.test.ts, com escopo QR_CLASS_V1 de fixtures-v1.ts:19,184, e tests/live-data/credentials-live-v1.test.tsx:49,79) testam esse caminho morto. O caminho real (QrBatchToolsV1 dentro de StudentAccountsV1) diverge sem que a CI perceba. Exemplo concreto: ClassQrV1 passa readScopeVersion e a tela Alunos não, o que gera o defeito do achado 0.

**Correção necessária (passo a passo, linha a linha)**

1) student-credentials-v1.tsx: apague a linha 7 (`import { ClassQrV1 } from './class-qr-v1';`) e troque as linhas 32-36 por `return <IndividualQrV1 key={key} {...props} scope={props.scope} />;`. Em StudentCredentialsPropsV1 (linha 13), estreite `scope: ScopeV1` para `scope: Extract<ScopeV1, { kind: 'account' }>`. IndividualQrV1 já espera esse tipo (individual-qr-v1.tsx:75). A key (24-31) continua válida.
2) Apague src/features/student-portal-admin/credentials/class-qr-v1.tsx. Os helpers que ele importa continuam usados em outros arquivos: accountCredentialPreparableV1 (qr-batch-tools-v1.tsx:6), accountPageMatchesV1 (individual-qr-v1.tsx:99), firstAccessLabelV1, StudentNameV1, ContinuousEndV1/useContinuousReadV1 e StudentAvatarV1. Confira cada um com rg antes de apagar.
3) Testes: migre os casos de PDF em lote de tests/student-portal/ui/credentials/student-credentials-v1.test.ts (casos com mock.props de escopo de turma, por exemplo as linhas 45-260) e de tests/live-data/credentials-live-v1.test.tsx (49 e 79) para o caminho real: StudentAccountsV1 com escopo de turma e qrMount, ou QrBatchToolsV1 direto com mock.client/mock.reader e renderArtifact: syntheticQrRendererV1. Em fixtures-v1.ts:184, o escopo padrão de props deixa de ser QR_CLASS_V1 para os testes que continuam em StudentCredentialsV1, porque o tipo estreitado não aceita escopo de turma. Mantenha em student-credentials-v1.test.ts apenas os casos de conta (linhas ~268-375). Preserve os cenários (#1101, releitura de versão, conflito no 1º lote, autorização perdida, StrictMode).
4) tests/student-portal/ui/credentials/README.md:11-15: retire a descrição de escopo escola/turma de StudentCredentialsV1.
5) Validação: `rg 'ClassQrV1|class-qr-v1'` deve retornar zero ocorrências; rode npx vitest run nos arquivos migrados e npm run verify no head final.

**Ganho**

Remove cerca de 200 linhas e cerca de 13 KB do chunk de produção. Os testes passam a cobrir o fluxo que os operadores usam, o que teria revelado o achado de readScopeVersion.

**Risco / cuidados da correção**

Médio-baixo: a remoção em si não afeta a produção, mas a migração dos testes precisa preservar os cenários (#1101, retry, autorização perdida, renderização sintética).

<details><summary>Notas da verificação</summary>

Verificador: O código morto é real. StudentCredentialsV1 só é renderizado em accountSlotsV1.credentials (student-portal-admin-page.tsx:126-134), com scope tipado como Extract<ScopeV1,{kind:'account'}> (account-detail-v1.tsx:52). Logo, o ramo ClassQrV1 (student-credentials-v1.tsx:34-36) e todo o class-qr-v1.tsx são inalcançáveis. Os testes de lote usam QR_CLASS_V1 (fixtures-v1.ts:19,184) e exercitam esse caminho: student-credentials-v1.test.ts e credentials-live-v1.test.tsx:49,79. Ajuste: o número 'cerca de 13 KB' não foi comprovado. O arquivo-fonte tem 8,4 KB (wc -c), e o ganho minificado é bem menor. O texto passa a falar só em 'alguns KB'. No mais, a correção está correta, e o README dos testes (linhas 11-15) descreve a área de turma e precisa ser revisto.

</details>

---

### ENX-010 · MÉDIA · Área padrão 'all' de StudentSettingsV1 só existe nos testes e mantém vivo o editor legado de datas/períodos (CalendarEditorV1, PeriodsEditorV1, calendar-draft-v1)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:797-802`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L797-L802) |
| Categoria | codigo-morto |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C35 |
| Outros locais | [`src/features/student-portal-admin/settings/settings-editors-v1.tsx:65-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L65-L102)<br>[`src/features/student-portal-admin/settings/settings-editors-v1.tsx:198-325`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L198-L325)<br>[`src/features/student-portal-admin/settings/settings-draft-v1.ts:14-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-draft-v1.ts#L14-L36)<br>[`src/features/student-portal-admin/settings/calendar-draft-v1.ts:1-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/calendar-draft-v1.ts#L1-L121)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:66`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L66)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:78-101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L78-L101)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:856`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L856)<br>[`src/features/student-portal-admin/settings/student-settings-v1.css:96-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.css#L96-L125)<br>[`src/features/student-portal-admin/settings/student-settings-v1.css:181-212`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.css#L181-L212)<br>[`src/features/student-portal-admin/settings/student-settings-v1.css:291`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.css#L291)<br>[`src/features/student-portal-admin/settings/policy-layout-v1.tsx:72-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/policy-layout-v1.tsx#L72-L80)<br>[`tests/student-portal/ui/settings/student-settings-v1.test.ts:85-245`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/student-settings-v1.test.ts#L85-L245)<br>[`tests/student-portal/ui/settings/settings-values-v1.test.ts:5-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/settings-values-v1.test.ts#L5-L43) |

**Evidência**

`````tsx
student-settings-v1.tsx:66 `readonly area?: 'all' | 'policies' | 'general';` e :856 `area = 'all',`
:797-802
```tsx
{area !== 'general' && area !== 'policies' ? (
  <div className="pa-settings-fields">
    {(Object.keys(SETTINGS_LABELS_V1) as SettingsFieldV1[]).map((name) => renderField(name))}
  </div>
) : null}
{area !== 'general' && area !== 'policies' ? customizations : null}
```
Produção só usa `area="policies"` (student-policies-v1.tsx:102) e `area="general"` (student-portal-admin-page.tsx:263). Em 'policies', policy-layout-v1.tsx:72-79 tem `fields: []` para Calendário e nenhuma categoria renderiza 'allowedPeriods', 'showFinalResult' ou 'calendar'. Logo só os testes (tests/student-portal/ui/settings/student-settings-v1.test.ts:110 'Revisar Datas', :190-192 'Notas disponíveis'/'Revisar Períodos permitidos') alcançam: settings-editors-v1.tsx:65-102 (PeriodsEditorV1), :198-294 (DATE_GROUPS, CalendarSectionV1, CalendarEditorV1), :308-325 (ramos 'calendar'/'allowedPeriods'); settings-draft-v1.ts:24,29-31,35-36; calendar-draft-v1.ts inteiro (121 linhas). fieldHelp de accessEnabled/accessSchedule (79-81) nunca é exibido nem nos testes (accessEnabled usa AccessPlanCardV1 e accessSchedule retorna null em renderField, 664-666).
`````

**Problema**

Há um segundo editor das datas do calendário (campos data+hora com minutos, por Accordion/fieldset) e um editor de períodos permitidos que nenhum usuário consegue abrir: as datas principais hoje são marcadas no SchoolCalendarEditorV1 (dias inteiros) e a divulgação usa as agendas da aba Notas. O caminho morto continua compilado no bundle de Configurações, exige CSS próprio e é a base de vários testes que validam um fluxo que a produção não usa (falsa sensação de cobertura) – e qualquer mudança no contrato de calendário obriga a manter as duas semânticas. Também deixa `compact` sempre true em produção, tornando mortos os ramos não compactos (InfoV1 "Sobre os horários" 258-266, cabeçalho 161 e 172-174, 'Usar padrão' 277, Switch com rótulo errado para termClosingConclusive 380).

**Correção necessária (passo a passo, linha a linha)**

1) student-settings-v1.tsx: linha 66 → `readonly area: 'policies' | 'general';` (sem padrão; remover `= 'all'` em 856); apagar 797-802; FieldCardV1/FieldHeadingV1/FieldActionsV1: remover a prop `compact` e tratar como sempre compacta (161 → `field !== 'risk'`; apagar a ternária 172-174; 277 → `!boolean`; 329-333 → `canWrite && boolean && (settings.scope.kind !== 'school' || field === 'termClosingConclusive')`; 685 remover `compact=`); fieldHelp (78-101) → `Partial<Record<SettingsFieldV1, string>>` sem accessEnabled, accessSchedule, showFinalResult, allowedPeriods e calendar.
2) settings-editors-v1.tsx: apagar PeriodsEditorV1 (65-102), DATE_GROUPS/CalendarSectionV1/CalendarEditorV1 (198-294) e os ramos 308-325; remover a prop `compact` de SettingsEditorV1; remover imports órfãos (`Accordion`, `ReactNode`, `CalendarDraftV1`). Manter DateInputV1 (usado em student-audit-v1.tsx:195-196 e schedule-editor-v1.tsx:146), SettingsCheckboxV1 (link-closure-v1.tsx:194) e SettingsValueSummaryV1 (customization-values-v1.tsx:74-75).
3) settings-draft-v1.ts: `SettingsDraftV1 = boolean | RiskDraftV1`; remover ramos calendar/allowedPeriods/accessSchedule (24, 29-31, 35-36) e o import de calendar-draft-v1.
4) calendar-draft-v1.ts: apagar; mover `CalendarDateKeyV1 = keyof typeof CALENDAR_LABELS_V1` e `CalendarPeriodV1 = (typeof PERIODS_V1)[number]` para settings-values-v1.ts (usados em settings-editors-v1.tsx:402,439,444).
5) student-settings-v1.css: remover `.pa-settings-periods` (110-125), `.pa-calendar-zone/.pa-calendar-sections/.pa-calendar-group` (181-212), o seletor `.pa-settings-grid` (96, 102, 306, 328) e `.pa-settings--policies .pa-settings-card--calendar > .card__header` (291). Manter `.pa-settings-calendar` (link-closure-v1.tsx:164) e `.pa-date-picker`.
6) Testes: em tests/student-portal/ui/settings/student-settings-v1.test.ts passar `area: 'policies'` no `setup` e apagar os casos que usam 'Revisar Datas'/'Notas disponíveis' (≈85-118, 188-245); em tests/student-portal/ui/settings/settings-values-v1.test.ts apagar os casos de calendarDraftV1/parseCalendarDraftV1 (5-43); tests/live-data/admin-background-read-v1.test.tsx:97 passar `area: 'policies'`.
Validação: `rg "CalendarEditorV1|PeriodsEditorV1|calendar-draft-v1|area = 'all'" src tests` sem resultados; `npm run verify` verde.

**Ganho**

Remove ~350 linhas de produção (mais CSS e testes) que nenhum usuário alcança, elimina a segunda semântica de edição das datas do calendário e deixa os testes cobrindo o fluxo real.

**Risco / cuidados da correção**

Médio: mexe em vários testes; confirmar antes com o responsável que o formulário legado de datas e o editor de períodos permitidos não serão reabertos (allowedPeriods só vale fora do modo agenda, grades-agenda-v1.ts:37-43).

---

### ENX-011 · MÉDIA · Transportes HTTP V3 ('analysis') e V4 ('term-comparison') sem cliente, mantidos só pelos testes

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/performance/relational-performance-v2.test.ts:512-796`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/relational-performance-v2.test.ts#L512-L796) |
| Categoria | codigo-morto |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`server/gradebook/http/performance-routes-v1.ts:61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L61)<br>[`server/gradebook/http/performance-routes-v1.ts:154-194`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L154-L194)<br>[`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:260-296`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L260-L296)<br>[`server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts:210-250`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts#L210-L250)<br>[`tests/gradebook/performance/parallel-recovery-844.test.ts:163-177`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/parallel-recovery-844.test.ts#L163-L177)<br>[`tests/gradebook/performance/parallel-visibility-848-sql.test.ts:138-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/parallel-visibility-848-sql.test.ts#L138-L172)<br>[`tests/gradebook/performance/performance-analysis-bounds-v3.test.ts:78-206`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-analysis-bounds-v3.test.ts#L78-L206)<br>[`tests/gradebook/performance/performance-learning-read-v1.test.ts:164-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-learning-read-v1.test.ts#L164-L180)<br>[`tests/gradebook/performance-http/performance-routes-v1.test.ts:53-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance-http/performance-routes-v1.test.ts#L53-L118)<br>[`tests/gradebook/performance/relational-performance-ui-v2.test.ts:185-186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/relational-performance-ui-v2.test.ts#L185-L186)<br>[`tests/gradebook/recovery/relational-recovery-contention-v2.integration.test.ts:174-186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/recovery/relational-recovery-contention-v2.integration.test.ts#L174-L186) |

**Evidência**

`````ts
Os testes usam `createPerformanceTermComparisonV4(database).execute(...)` (515, 545, 563, 579), `http(comparisonRequest())` (568), `createPerformanceAnalysisV3(database).execute(...)` (598, 750, 758) e `http(analysisRequest())` (771-791). retired-unmounted-frontends-666.test.ts:19-20 registra que `performance-analysis-client-v3.ts` e `performance-term-comparison-client-v4.ts` foram removidos. Um Grep por `transportVersion: 3|transportVersion: 4` e por `'analysis'|'term-comparison'` em src/ não encontra nada. Mesmo assim server/gradebook/http/performance-routes-v1.ts mantém `type CurrentPerformanceVersionV1 = 2 | 3 | 4 | 5 | 6;` (61), os handlers `handlePerformanceTermComparisonV4` (154-164) e `handlePerformanceAnalysisV3` (166-176) e a lista `CURRENT_PERFORMANCE_HANDLERS_V1` (190-194). As factories `createPerformanceAnalysisV3` (performance-analysis-v3.ts:260-296) e `createPerformanceTermComparisonV4` (performance-term-comparison-v4.ts:210-250) só são importadas pela rota e pelos testes. O Desempenho real usa V2, V5 (dashboard, que chama os builders buildPerformanceAnalysisV3/buildPerformanceTermComparisonV4 internamente) e V6.
`````

**Problema**

Dois endpoints de leitura acadêmica continuam ativos no servidor sem nenhum consumidor. Cada um abre a própria transação REPEATABLE READ de seis consultas. Os testes (relational-performance-v2, parallel-recovery-844, parallel-visibility-848-sql, performance-analysis-bounds-v3, performance-learning-read-v1, performance-routes-v1 e o recovery-contention do CI) validam esses caminhos mortos, em vez do caminho V5 que a tela usa. Assim criam uma falsa sensação de cobertura e travam a remoção.

**Correção necessária (passo a passo, linha a linha)**

Isto exige uma issue [BN][CONTRATO], porque o endpoint é compartilhado. Roteiro:
1) server/gradebook/http/performance-routes-v1.ts: remover os imports 3-4 e 7-8. Na linha 61, ANTES `2 | 3 | 4 | 5 | 6` DEPOIS `2 | 5 | 6`. Apagar 154-176 e as entradas 193-194. Um payload com transportVersion 3/4 passa a cair no ramo de aposentadoria (410), como já acontece com o V1.
2) Apagar createPerformanceAnalysisV3 (performance-analysis-v3.ts:260-296) e createPerformanceTermComparisonV4 (performance-term-comparison-v4.ts:210-250), mais os imports que só elas usam (readRelationalPerformanceV2, performanceAnalysisMatchesV3, performanceTermComparisonMatchesV4, GradebookPostgresTransactionV1). Manter os builders build*, que o V5 usa.
3) Testes: em relational-performance-v2.test.ts, reescrever os describes 512-587 e 602-796 sobre `createPerformanceDashboardV5(database).execute(dashboardRequest({ lens, referencePeriod }))` e ler `dashboardAnalysisV5(result)` ou `result.view`. Em parallel-recovery-844.test.ts:163-177, parallel-visibility-848-sql.test.ts:138-172, performance-analysis-bounds-v3.test.ts:78-121/148-206 e performance-learning-read-v1.test.ts:164-180, trocar por createPerformanceDashboardV5. Em relational-recovery-contention-v2.integration.test.ts:174-186, usar `createPerformanceDashboardV5(...).execute({transportVersion:5, operation:'dashboard', ..., referencePeriod: 1})`. Em performance-routes-v1.test.ts:58-91, remover os itens V3/V4; na linha 110, ANTES `[2, 3, 4, 5, 6]` DEPOIS `[2, 5, 6]`, e acrescentar um caso garantindo 410 para `{transportVersion: 3}`. Em relational-performance-ui-v2.test.ts:185-186, apagar os roteamentos mortos `term-comparison`/`analysis`; na linha 428, retirar 'analysis'.
4) Validar com `npx vitest run tests/gradebook/performance tests/gradebook/performance-http` e `npm run verify`. No CI, o job gradebook-postgres deve continuar verde.

**Ganho**

Cerca de 120 linhas de servidor e duas rotas de leitura acadêmica sem uso a menos. Os testes passam a exercitar o caminho V5, que a tela realmente usa.

**Risco / cuidados da correção**

Médio: um cliente aberto em versão muito antiga (antes da #666) receberia 410 e não dados. Não existe nenhum hoje.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. performance-routes-v1.ts:61 declara `2 | 3 | 4 | 5 | 6`, os handlers V4 e V3 estão em 154-176 e a lista em 190-196. Nenhum arquivo em src/ envia transportVersion 3 ou 4: os clientes são V2, V5 e V6 (use-relational-performance-v2.ts:114/195/222/287, use-performance-analytics-v6.ts:31). retired-unmounted-frontends-666.test.ts:19-20 registra a remoção dos clientes V3/V4. createPerformanceAnalysisV3/createPerformanceTermComparisonV4 só são importados pela rota e por testes, enquanto o V5 (performance-dashboard-v5.ts:18-20, 142-158) usa apenas os builders. Faltou na correção atualizar a documentação: CONSUMER_MAP.md:86 ('V2/V3/V4/V5'), TERM_COMPARISON_2026_V4.md:23 e LEGACY_FRONTEND_RETIREMENT_666.md:21. O restante do roteiro, incluindo a issue [BN][CONTRATO] e o 410 para transportVersion 3/4 pelo retiredGradebookRequestV1, está correto.

</details>

---

### ENX-012 · BAIXA · Três workflows de ensaio sintético congelados (collector-auth-trial, supabase-reconciliation-trial, supabase-current-baseline-v1) não testam código atual

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/collector-auth-trial.yml:1-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/collector-auth-trial.yml#L1-L51) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`.github/workflows/supabase-reconciliation-trial.yml:1-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/supabase-reconciliation-trial.yml#L1-L58)<br>[`.github/workflows/supabase-current-baseline-v1.yml:1-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/supabase-current-baseline-v1.yml#L1-L63)<br>[`scripts/ci/collector-auth-trial/run.mjs:9-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/collector-auth-trial/run.mjs#L9-L26)<br>[`docs/infra/supabase-current-baseline-v1/README.md:35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1/README.md#L35) |

**Evidência**

`````yaml
collector-auth-trial.yml:3-10 dispara em qualquer mudança de 'server/collector/**', 'tests/collector/**' e 'migrations/collector/**', mas o script que ele roda (scripts/ci/collector-auth-trial/run.mjs:9-26) só lê três migrations com hash fixo: `assert.equal(sha256, 'db339aec...')` para 0001, 0002 e 0003. Não importa nada de server/ nem aplica 0004-0018 (migrations/collector/ tem 18 arquivos). Entradas congeladas (SQL com hash, `postgres:17.6`, script fixo) produzem sempre o mesmo resultado. Pelo gh, foram 5 runs verdes entre 16 e 17/11 sem informação nova. supabase-reconciliation-trial.yml:6-8 só dispara pelos próprios arquivos; o candidato é `trial_private.cache_probe` com 54 pares de ledger "synthetic_" (run.mjs:18-21). supabase-current-baseline-v1.yml:6-9 idem; reconstrói uma fotografia de outubro/2026 (docs/infra/supabase-current-baseline-v1/README.md:3, "após PR #1273"), com 1,2 MB de docs (baseline.sql com 3540 linhas, snapshot.json com 28710). AGENTS.md: "Evite construir ambientes, versões paralelas, massas ou baterias sintéticas extensas…".
`````

**Problema**

collector-auth-trial.yml:3-10 dispara em qualquer mudança de 'server/collector/**', 'tests/collector/**' e 'migrations/collector/**'. O script que ele roda (scripts/ci/collector-auth-trial/run.mjs:9-26) só lê três migrations com hash fixo (`assert.equal(sha256, 'db339aec…')` para 0001, 0002 e 0003). Ele não importa nada de server/ nem aplica 0004-0018 (migrations/collector/ tem 18 arquivos). Com entradas congeladas (SQL com hash, `postgres:17.6` e script fixo), o resultado é sempre o mesmo. O schema completo do coletor já é exercitado em PostgreSQL real por tests/attendance/native-stack-v2.integration.test.ts:146-159 e tests/collector/pairing-admission-v2.integration.test.ts, ambos no frequency-postgres-v2.yml.

supabase-reconciliation-trial.yml:6-8 e supabase-current-baseline-v1.yml:6-9 só disparam pelos próprios arquivos. O segundo reconstrói uma fotografia "após PR #1273" (docs/infra/supabase-current-baseline-v1/README.md:3), com 1,2 MB em docs, que fica cada vez mais distante do schema real. O grep confirma que nenhum teste, gate de deploy ou documento fora desses próprios arquivos depende deles. As únicas outras referências são .gitattributes:4 (peer-fixture) e docs/infra/supabase-reconciliation/SYNTHETIC_TRIAL.md:3 e :9.

AGENTS.md: "Evite construir ambientes, versões paralelas, massas ou baterias sintéticas extensas…". São laboratórios permanentes sem consumidor. O primeiro gasta um job de PostgreSQL em cada PR do coletor e dá a falsa impressão de cobrir server/collector. Única função real dele: o hash fixo das migrations 0001-0003 é hoje a única proteção contra a edição de migrations do coletor já aplicadas.

**Correção necessária (passo a passo, linha a linha)**

Precisa de decisão do responsável: o ensaio da #1273 foi autorizado especificamente. Roteiro para retirar:

1) Apagar .github/workflows/collector-auth-trial.yml e scripts/ci/collector-auth-trial/run.mjs. MANTER scripts/ci/collector-auth-trial/peer-fixture-v1.ts, que é ferramenta de QA citada em docs/infra/COLLECTOR_AUTH_PREPARATION.md:111-112, e a linha correspondente de .gitattributes:4.

1b) Preservar a proteção de imutabilidade. Em tests/collector/access-service-v1.test.ts, que já lê 0001 e 0002 nas linhas 27-36, importe `createHash` de 'node:crypto' e acrescente asserções com os mesmos valores de run.mjs:14, :20 e :26:
```ts
const sha = (text: string) => createHash('sha256').update(text).digest('hex');
expect(sha(await readFile(new URL('../../migrations/collector/0001_device_authorization.sql', import.meta.url), 'utf8'))).toBe('db339aec4068487cbe8fafc84899fdd30d0918e7e631b93e5144855b042d3114');
// idem 0002_pending_pairings.sql → 'e6dd06affb78ae3f42d68995cea74aec9433b3cb86e73aa3afde34f7b3862db1'
// idem 0003_runtime_access.sql → 'fdcf306b473c81249b103510a43e780993fed7d453f97d9d305627ac310185db'
```

2) Apagar .github/workflows/supabase-reconciliation-trial.yml e scripts/ci/supabase-reconciliation-trial/{run.mjs,candidate.sql}. Em docs/infra/supabase-reconciliation/SYNTHETIC_TRIAL.md:3 e :9, troque a referência ao script/workflow por "Ensaio executado na PR #1273 e retirado em <data>; evidência nos artefatos da PR".

3) Apagar .github/workflows/supabase-current-baseline-v1.yml e scripts/ci/supabase-current-baseline-v1/{run.mjs,incremental.sql}. Mova docs/infra/supabase-current-baseline-v1/ para uma pasta de histórico (por exemplo docs/infra/history/supabase-current-baseline-v1/) ou apague-a. No README, remova o parágrafo da linha 33 ("Workflow dedicado usa postgres:17.6…").

4) Conferência final: `grep -rn "collector-auth-trial\|supabase-reconciliation-trial\|supabase-current-baseline-v1" --exclude-dir=node_modules --exclude-dir=.git .` deve mostrar só peer-fixture/.gitattributes e o histórico movido. deploy-cloudflare-pages.yml:113-114 só consulta validate-pull-request.yml e deploy-student-portal.yml, então o deploy não é afetado.

5) Validação: `bash infra/validation/run-actionlint.sh`, `npx vitest run tests/collector/access-service-v1.test.ts` e `npm run verify`/CI verdes no head final.

**Ganho**

Menos 3 workflows, cerca de 830 linhas de scripts e até cerca de 1,4 MB de snapshot obsoleto. Um job a menos em cada PR do coletor.

**Risco / cuidados da correção**

Baixo. Perde-se apenas a reexecução de um resultado já registrado; a evidência histórica continua nos PRs e artefatos.

<details><summary>Notas da verificação</summary>

Verificador: O diagnóstico procede. collector-auth-trial roda em todo PR do coletor, mas só lê e aplica migrations 0001-0003 com hash fixo (run.mjs:9-26) e nada de server/. Os outros dois workflows só disparam pelos próprios arquivos. O grep confirma que nenhum gate ou teste consome os três. A correção, porém, omitia um efeito: os `assert.equal(sha256, ...)` de run.mjs são a única fixação de hash das migrations do coletor já aplicadas (nenhum outro teste ou script faz hash de migrations/collector), e a remoção perderia essa proteção. Acrescentei o passo que a preserva num teste existente e corrigi o resumo de referências.

</details>

---

### ENX-013 · BAIXA · Deploy de produção: verificações e cópias duplicadas que podem ser enxugadas

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/deploy-cloudflare-pages.yml:152-233`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L152-L233) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`.github/workflows/deploy-cloudflare-pages.yml:95-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L95-L111) |

**Evidência**

`````yaml
Linhas 226-233, dois passos consecutivos fazem a mesma checagem:
```yaml
      - name: Recheck production head before publishing
        run: test "$(git ls-remote origin refs/heads/main | cut -f1)" = "$GITHUB_SHA"

      - name: Verify dedicated Hyperdrive cache and pool budgets
        ...
          test "$GITHUB_REF" = refs/heads/main
          test "$(git ls-remote origin refs/heads/main | cut -f1)" = "$GITHUB_SHA"
```
Linhas 156-163 repetem `mkdir -p node_modules/.cache` (158 e 160) e quatro `cp -a` idênticos, um por cache. Linhas 98-102 montam à mão `curl` com três headers para a API do GitHub, enquanto entra-maintenance.yml:503 usa `gh api` para o mesmo tipo de consulta.
`````

**Problema**

Há código redundante num workflow crítico: um passo inteiro (226-227) que repete a verificação feita logo em seguida (233), um mkdir duplicado e uma lista de cópias que precisa ser editada em dois lugares (rm na 156 e cp nas 159-163) a cada novo artefato. Isso aumenta a superfície de revisão e o risco de divergência, como já ocorre com a ordem diferente entre rm e cp.

**Correção necessária (passo a passo, linha a linha)**

1) Apague as linhas 226-228 (o passo "Recheck production head before publishing" e a linha em branco). A checagem idêntica da linha 233 roda imediatamente depois, ainda antes da primeira mutação, o `--apply` da 234.
2) Substitua o corpo das linhas 155-163 por:
```bash
          set -euo pipefail
          caches=(student-photo-codec-v1 student-portal-edge public-portal-demo public-demo-worker)
          rm -rf dist "${caches[@]/#/node_modules/.cache/}"
          cp -a validated-production-inputs/dist dist
          mkdir -p node_modules/.cache
          for cache in "${caches[@]}"; do
            cp -a "validated-production-inputs/node_modules/.cache/$cache" "node_modules/.cache/$cache"
          done
```
(mantenha os `test -f` das linhas 164-168).
3) Opcional: nas linhas 98-102 troque o curl por `response="$(gh api "repos/${GITHUB_REPOSITORY}/actions/workflows/${workflow}/runs?event=pull_request&head_sha=${pr_head_sha}&per_page=20")"`, mantendo o jq das linhas 103-105 (GH_TOKEN já está no env da linha 80).
4) Testes: tests/collector/production-bindings.test.ts:12-15 extrai o PRIMEIRO heredoc `node --input-type=module <<'NODE'`, que continua sendo o da linha 179. tests/cloudflare-paid-runtime.test.ts:30-70 não depende dos trechos alterados.
5) Validação: actionlint, `npx vitest run tests/collector/production-bindings.test.ts tests/cloudflare-paid-runtime.test.ts` e o próximo deploy verde.

**Ganho**

Cerca de 12 linhas e uma chamada de rede a menos, e a lista de artefatos restaurados passa a ter um só ponto de manutenção.

**Risco / cuidados da correção**

Baixo, desde que a ordem de restauração e os `test -f` sejam preservados.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O passo das linhas 226-227 repete exatamente o `test "$(git ls-remote …)" = "$GITHUB_SHA"` da linha 233, que roda logo em seguida, antes da primeira mutação (o `--apply` da 234). As linhas 158 e 160 repetem `mkdir -p node_modules/.cache`, e a lista de caches aparece no `rm` (156) e nos `cp` (159-163). Só dois testes leem este workflow: tests/collector/production-bindings.test.ts, que extrai o primeiro heredoc `node --input-type=module <<'NODE'` (o da linha 179, que continua sendo o primeiro), e tests/cloudflare-paid-runtime.test.ts, que não depende dos trechos alterados. O grep não encontra referência ao nome do passo removido. O `${caches[@]/#/node_modules/.cache/}` do bash é válido. Ganho pequeno e severidade baixa corretos.

</details>

---

### ENX-014 · BAIXA · Jobs 'validate-definition' redundantes ou frágeis (Entra e Cloudflare), incluindo grep que depende de 17 espaços

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/entra-maintenance.yml:52-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L52-L85) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`.github/workflows/entra-operations-audit.yml:28-49`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-operations-audit.yml#L28-L49)<br>[`.github/workflows/cloudflare-on-demand.yml:37-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/cloudflare-on-demand.yml#L37-L62)<br>[`.github/workflows/entra-maintenance.yml:441`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L441) |

**Evidência**

`````yaml
entra-maintenance.yml:77-83 faz grep do próprio arquivo atrás de strings que ele mesmo contém, por exemplo `grep -Fq 'repair-orphan' .github/workflows/entra-maintenance.yml`. A linha 81 exige o texto literal `'secret put "$SECRET_NAME"                 --config wrangler.notas-onedrive-sync.jsonc'` (17 espaços), que só existe porque as continuações `\` da linha 441 foram colapsadas. entra-operations-audit.yml:41-49 (`test -f` + greps de 'id-token: write' e 'api%3A%2F%2FAzureADTokenExchange') duplica tests/entra/operations-oidc-workflow.test.ts:9-14, que já roda no validate-pull-request (vitest.config.ts inclui 'tests/**/*.test.{ts,tsx}'). cloudflare-on-demand.yml:37-62 roda `npm ci` + `npm test -- tests/cloudflare-operator-v1.test.ts tests/cloudflare-rate-limit-inventory-v1.test.ts`, os mesmos arquivos já executados pelos 4 shards de unit-tests do validate-pull-request.yml:89-115.
`````

**Problema**

entra-maintenance.yml:77-83 faz grep do próprio arquivo atrás de strings que ele mesmo contém, por exemplo `grep -Fq 'repair-orphan' .github/workflows/entra-maintenance.yml`. A linha 81 exige o texto literal `'secret put "$SECRET_NAME"                 --config wrangler.notas-onedrive-sync.jsonc'`, com 17 espaços, que só existe porque as continuações `\` da linha 441 foram colapsadas. Basta reformatar a linha 441 para quebrar o PR.

entra-operations-audit.yml:41-49 (`test -f` mais os greps de 'id-token: write' e 'api%3A%2F%2FAzureADTokenExchange') duplica tests/entra/operations-oidc-workflow.test.ts:9-14, que já roda no validate-pull-request (vitest.config.ts inclui 'tests/**/*.test.{ts,tsx}'). cloudflare-on-demand.yml:37-62 faz `npm ci` e `npm test -- tests/cloudflare-operator-v1.test.ts tests/cloudflare-rate-limit-inventory-v1.test.ts`, os mesmos arquivos dos shards de validate-pull-request.yml:89-115.

Os invariantes úteis estão escondidos em shell: environment `maintenance`, `id-token: write`, plano sem POST/PATCH/DELETE e, principalmente, a linha 84, que carrega validate-runtime-credential.ts com `--experimental-strip-types`. Essa é a única prova de que os scripts de manutenção não usam sintaxe TypeScript que o Node strip-only rejeita. Os testes vitest de tests/entra não provam isso, porque o vitest transforma o TS por conta própria. Só operations-audit.ts tem prova equivalente (operations-oidc-workflow.test.ts:44-59).

**Correção necessária (passo a passo, linha a linha)**

1) Crie tests/entra/maintenance-workflow.test.ts no padrão de tests/entra/operations-oidc-workflow.test.ts:
```ts
// @vitest-environment node
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { expect, it } from 'vitest';
const workflow = readFileSync('.github/workflows/entra-maintenance.yml', 'utf8');
it('keeps the bounded Maintenance invariants', () => {
  expect(workflow).toContain('environment: maintenance');
  expect(workflow).toContain('id-token: write');
  expect(workflow).toContain('pages secret put');
  expect(workflow).toMatch(/secret put "\$SECRET_NAME"\s+--config wrangler\.notas-onedrive-sync\.jsonc/u);
  expect(workflow).toContain('deploy-cloudflare-pages.yml');
  expect(readFileSync('scripts/entra/maintenance-plan.ts', 'utf8')).not.toMatch(/method: ['"](POST|PATCH|DELETE)['"]/u);
  expect(readFileSync('docs/infra/ENTRA_MAINTENANCE_OIDC.md', 'utf8')).toContain('Application.ReadWrite.OwnedBy');
});
it.each(['validate-runtime-credential', 'maintenance-plan', 'maintenance-rotate', 'certificate-validity'])(
  'loads scripts/entra/%s.ts under Node strip-only TypeScript', (name) => {
    const result = spawnSync(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', `await import('./scripts/entra/${name}.ts')`], { encoding: 'utf8' });
    expect(result.stderr).not.toContain('ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX');
    expect(result.status).toBe(0);
  });
```
Os 4 scripts têm guarda `if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)` (linhas 238, 339, 535 e 61), então importar não executa nada.

2) entra-maintenance.yml: apague o job `validate-definition` (linhas 52-85) e o gatilho `pull_request` (linhas 4-15). Os jobs dry-run e write já são condicionados a `workflow_dispatch`.

3) entra-operations-audit.yml: apague o job `validate-definition` (28-49) e o gatilho `pull_request` (4-9). MANTENHA o `if:` da linha 53, porque operations-oidc-workflow.test.ts:29-41 procura essas strings.

4) cloudflare-on-demand.yml: apague o job `validate-definition` (37-62) e o gatilho `pull_request` (4-12). A expressão de concurrency (33) continua válida, e tests/cloudflare-rate-limit-inventory-v1.test.ts:329-339 não depende desse job.

5) Esses jobs têm filtro de caminhos, então não podem ser checks obrigatórios do ruleset: PRs fora dos caminhos nunca os reportariam. Mesmo assim, confira a lista de checks exigidos antes do merge, sem alterar rulesets (AGENTS.md).

6) Validação: `bash infra/validation/run-actionlint.sh` e `npx vitest run tests/entra tests/cloudflare-operator-v1.test.ts tests/cloudflare-rate-limit-inventory-v1.test.ts`.

**Ganho**

Três jobs e um `npm ci` a menos por PR nesses caminhos. Os invariantes ficam num teste legível que não depende de formatação.

**Risco / cuidados da correção**

Baixo. Os mesmos invariantes continuam cobertos pelo vitest no gate principal.

<details><summary>Notas da verificação</summary>

Verificador: A redundância é real. entra-operations-audit.yml:41-49 repete asserções de tests/entra/operations-oidc-workflow.test.ts:9-14. cloudflare-on-demand.yml:56-62 repete testes já executados pelos 4 shards de validate-pull-request.yml. A linha 81 de entra-maintenance.yml depende dos 17 espaços da linha 441. Porém a correção perdia a única verificação não redundante: a linha 84 (`node --experimental-strip-types -e "import('./scripts/entra/validate-runtime-credential.ts')"`) prova a compatibilidade strip-only. O vitest transforma o TypeScript por conta própria, e só operations-audit.ts tem prova equivalente em teste. O novo teste precisa levar essa checagem para os 4 scripts de manutenção (todos têm guarda de main nas linhas 238, 339, 535 e 61, então podem ser importados sem executar).

</details>

---

### ENX-015 · BAIXA · eslint.config.js desliga uma regra que nunca é ligada

| Campo | Valor |
|---|---|
| Local | [`eslint.config.js:58-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/eslint.config.js#L58-L63) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C05 |

**Evidência**

`````js
eslint.config.js:58-63:
  {
    files: ['server/gradebook/application/import/relational-import-writer.ts'],
    rules: {
      '@typescript-eslint/no-unnecessary-type-parameters': 'off',
    },
  },
As regras ativas vêm de tseslint.configs.recommended.rules (linha 40) mais no-floating-promises (linha 55). Conferido com node: Object.keys(require('@typescript-eslint/eslint-plugin').configs.recommended.rules).filter(k => k.includes('unnecessary-type-param')) → [] (a regra pertence só ao preset strict).
`````

**Problema**

O override não tem efeito: a regra não está ligada em nenhum lugar. É configuração morta (C5), e sugere que o arquivo tem uma exceção que não existe.

**Correção necessária (passo a passo, linha a linha)**

Remover o bloco inteiro de eslint.config.js:58-63, mantendo o fechamento '];' da linha 64. Validar com npm run lint, que deve continuar sem avisos.

**Ganho**

Configuração de lint mais curta e fiel ao que de fato vale.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Conferido no plugin instalado: '@typescript-eslint/no-unnecessary-type-parameters' só aparece nos presets all, strict-type-checked, strict-type-checked-only e disable-type-checked, não em recommended. eslint.config.js usa só tseslint.configs.recommended.rules (linha 40) mais no-floating-promises (linha 55), então o override das linhas 58-63 desliga uma regra que nunca está ligada. relational-import-writer.ts não tem diretiva eslint-disable dessa regra que possa depender do bloco. A remoção é segura.

</details>

---

### ENX-016 · BAIXA · Fluxo OIDC com formato legado de cookie morto, selagem duplicada, condição redundante e janela v1 do envelope já expirada

| Campo | Valor |
|---|---|
| Local | [`functions/[[path]].ts:117-274`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L117-L274) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C02 |
| Outros locais | [`functions/[[path]].ts:216-242`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L216-L242)<br>[`server/auth/sealed.ts:20-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L20-L23)<br>[`server/auth/sealed.ts:72-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L72-L77)<br>[`tests/routes.test.ts:88-205`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/routes.test.ts#L88-L205) |

**Evidência**

`````ts
[[path]].ts:125-129:
  const candidate = value as { transactions?: unknown };
  if (Array.isArray(candidate.transactions)) {
    return candidate.transactions.filter(isStoredAuthTransaction);
  }
  return isStoredAuthTransaction(value) ? [value] : [];
— o único escritor do cookie AUTH_COOKIE (grep: só [[path]].ts:140-145 e :220-239) sempre grava o envelope {transactions}, e o cookie dura 600 s (:145, :239); nenhum teste cobre o formato antigo (tests/routes.test.ts:88-160 usam só o envelope).
[[path]].ts:220-234 repete o que temporaryAuthCookie (:132-146) já faz: filtrar exp > agora, `.slice(-MAX_AUTH_TRANSACTIONS)` e selar com 'admin-auth'.
[[path]].ts:257 `const transaction = state ? transactions.find((item) => item.state === state) : undefined;` e :274 `if (!code || !state || !transaction || transaction.exp <= now || state !== transaction.state)` — `!state` e `state !== transaction.state` nunca mudam o resultado.
server/auth/sealed.ts:20-23/72/77: envelope v1 aceito só até 23/11/2026 (UNBOUND_SEAL_ACCEPTED_UNTIL_V1) — hoje (25/11/2026) esse ramo também é morto.
`````

**Problema**

(1) functions/[[path]].ts:125-129 ainda aceita um cookie de autenticação com uma única transação (`return isStoredAuthTransaction(value) ? [value] : [];`), formato que nenhum código grava e que não pode existir (o cookie dura 600 s, :145 e :239). (2) serveAuthLoginV1 (:218-241) refaz à mão o que temporaryAuthCookie (:132-146) já faz: filtrar exp > agora, manter as últimas MAX_AUTH_TRANSACTIONS e selar com 'admin-auth'. (3) Em :274, `!state` e `state !== transaction.state` nunca mudam o resultado, pois :257 só define transaction quando state existe e coincide. (4) server/auth/sealed.ts aceita o envelope v1 sem propósito até UNBOUND_SEAL_ACCEPTED_UNTIL_V1 = 23/11/2026 (:20-23, :72, :77); desde então esse ramo só rejeita, mantendo código morto no caminho de autenticação.

**Correção necessária (passo a passo, linha a linha)**

1. functions/[[path]].ts:125-129 → DEPOIS:
  const { transactions } = value as { transactions?: unknown };
  return Array.isArray(transactions) ? transactions.filter(isStoredAuthTransaction) : [];
2. functions/[[path]].ts:218-241 → DEPOIS:
  const transaction = await newAuthTransaction();
  const existing = await readAuthTransactions(request, env.SESSION_SECRET);
  const { state, nonce, verifier, exp } = transaction;
  return new Response(null, {
    status: 302,
    headers: {
      Location: authorizationUrl(env, transaction),
      'Set-Cookie': await temporaryAuthCookie([...existing, { state, nonce, verifier, exp }], env.SESSION_SECRET),
    },
  });
   (a transação nova está viva, então temporaryAuthCookie nunca devolve clearCookie aqui; AuthTransactionEnvelope continua usado em :141.)
3. functions/[[path]].ts:274 → `if (!code || !transaction || transaction.exp <= now) {`.
4. server/auth/sealed.ts: remover UNBOUND_SEAL_ACCEPTED_UNTIL_V1 e seu comentário (:20-23), a linha 72, trocar :26 por `v: z.literal(2),` e em :77 passar sempre `additionalData: purposeData(purpose)` (sem o spread condicional). Os `v: 1` de server/student-portal/admin/cursor-v1.ts:75 e bulk-v1.ts:165/:188 são versões internas dos próprios payloads, não do envelope: não mexer.
5. tests/session.test.ts: remover UNBOUND_SEAL_ACCEPTED_UNTIL_V1 do import da linha 5 e reescrever o caso 'still open during the transition and stop opening after it' (≈:43-84) para afirmar só que um token v1 (gerado por unboundToken) resolve null hoje, sem fake timers.
Testes: tests/routes.test.ts:88-205 (login, quatro transações, poda, callback incompleto) e tests/oidc.test.ts devem passar sem alteração; tests/session.test.ts com o ajuste do passo 5.
Validação: `npm run verify`; login real no Centro continua funcionando.

**Ganho**

~20 linhas a menos no caminho de autenticação e uma única implementação da selagem das transações.

**Risco / cuidados da correção**

Muito baixo: comportamento idêntico para todos os cookies que podem existir hoje.

<details><summary>Notas da verificação</summary>

Verificador: Os três pontos procedem: readAuthTransactions aceita o formato antigo de transação única (functions/[[path]].ts:129) embora o único escritor grave sempre o envelope {transactions} (:140-145 e :220-239) com vida de 600 s; serveAuthLoginV1 (:220-234) repete filtro, slice e selagem de temporaryAuthCookie (:136-145); em :274, `!state` e `state !== transaction.state` são redundantes porque :257 só encontra a transação quando item.state === state. O ramo v1 de server/auth/sealed.ts (:20-23, :72, :77) também está morto desde 23/11/2026 (Date.UTC(2026, 10, 23)). Porém a afirmação 'testes devem continuar verdes sem alteração' é falsa para o passo 4: tests/session.test.ts:5 importa UNBOUND_SEAL_ACCEPTED_UNTIL_V1 e o caso 'still open during the transition and stop opening after it' (≈:43-84) testa a janela v1; removê-la quebra esse teste. O roteiro foi completado.

</details>

---

### ENX-017 · BAIXA · Rota de escrita /api/gradebook/audit-treatment e o serviço de tratamento de diagnósticos não têm mais cliente desde que a Auditoria ficou só leitura

| Campo | Valor |
|---|---|
| Local | [`functions/api/gradebook/audit-treatment.ts:1-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/audit-treatment.ts#L1-L56) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C02 |
| Outros locais | [`server/gradebook/http/import-diagnostic-treatment-routes-v1.ts:1-106`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/import-diagnostic-treatment-routes-v1.ts#L1-L106)<br>[`server/gradebook/application/audit/import-diagnostic-treatment-v1.ts:1-304`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/audit/import-diagnostic-treatment-v1.ts#L1-L304)<br>[`shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts:1-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts#L1-L196)<br>[`server/http/admin-rate-limit-v1.ts:56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L56)<br>[`server/http/admin-rate-limit-v1.ts:154-158`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L154-L158)<br>[`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:183-195`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L183-L195)<br>[`server/gradebook/application/settings/year-reset-v1.ts:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L52)<br>[`server/gradebook/recovery/current-gradebook-schema-v1.ts:44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/current-gradebook-schema-v1.ts#L44)<br>[`docs/gradebook/DECISIONS.md:374`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/DECISIONS.md#L374) |

**Evidência**

`````ts
functions/api/gradebook/audit-treatment.ts:15 `const handler = createImportDiagnosticTreatmentRequestHandlerV1();` e :33-56 publica a rota POST.
docs/gradebook/DECISIONS.md:374: "A Auditoria vira só leitura ... Os botões Reconhecer e Adicionar anotação saem da tela; a rota e a tabela de tratamento (#674) ficam sem uso pela interface."
tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts:24 `expect(page).not.toContain('requestImportDiagnosticTreatmentV1');`
Grep em src/ e workers/ por 'audit-treatment', 'DiagnosticTreatment' e 'import-diagnostic-treatment': zero ocorrências. A rota continua aceitando POST que grava em gradebook.importacao_diagnostico_tratamento (server/gradebook/application/audit/import-diagnostic-treatment-v1.ts:227). Snapshot: a tabela tem 0 linhas (1 insert e 1 delete em toda a vida).
`````

**Problema**

Desde a decisão de DECISIONS.md:374 (Auditoria só leitura, botões Reconhecer/Adicionar anotação removidos), a Pages Function functions/api/gradebook/audit-treatment.ts (56 linhas), o handler server/gradebook/http/import-diagnostic-treatment-routes-v1.ts (106), o serviço server/gradebook/application/audit/import-diagnostic-treatment-v1.ts (304, com 3 leituras e o INSERT de :227) e o contrato shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts (196) continuam publicados sem nenhum consumidor. A rota ainda aceita POST de qualquer conta com a área 'importacao' e grava 'tratamentos' que nenhuma tela mostra; a tabela gradebook.importacao_diagnostico_tratamento segue tratada no reset anual, na substituição de diagnósticos e no catálogo de recuperação, e sua contagem aparece na tela de reset como 'Trilha de auditoria' (sempre 0; snapshot: 0 linhas). São ~660 linhas de manutenção e uma superfície de escrita desnecessária.

**Correção necessária (passo a passo, linha a linha)**

Abrir decisão/issue [BN][CONTRATO] (a BN-DEC da linha 374 manteve a rota) e executar em duas entregas.
Entrega A — código da rota (sem migration):
1. Apagar functions/api/gradebook/audit-treatment.ts. Sem o arquivo, o caminho cai em functions/[[path]].ts e nenhum roteador o atende (404).
2. Apagar server/gradebook/http/import-diagnostic-treatment-routes-v1.ts, server/gradebook/application/audit/import-diagnostic-treatment-v1.ts e shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts.
3. server/http/admin-rate-limit-v1.ts:56 remover `'/api/gradebook/audit-treatment': { methods: ['POST'], operation: 'write', bodyBytes: 96000 },` e :154-158 remover o bloco `if (path === '/api/gradebook/audit-treatment' && ['context', 'history'].includes(String(operation))) return 'read';`.
4. Testes: apagar tests/gradebook/audit-treatment/ (import-diagnostic-treatment-contract-schema-v1.test.ts e import-diagnostic-treatment-service-v1.test.ts); em tests/gradebook/http/postcommit-secondary-writers-v1.test.ts remover o import da linha 5, o vi.mock das linhas 18-20 e o caso 'audit treatment only notifies...' (linhas ~70-84); em tests/admin-rate-limit-v1.test.ts:110-116 remover o caso 'preserves the existing 96000-byte audit payload limit'. NÃO mexer na causa 'audit-treatment' de server/student-portal/integration/year-reset/writer-v1.ts:21 e tests/student-portal/persistence/live-coverage-839.test.ts:25: ela continua usada pela Conciliação em server/student-identity/reconciliation/storage-v1.ts:146.
5. Docs: docs/gradebook/CONTRACTS.md:97, docs/gradebook/CONSUMER_MAP.md:63, docs/gradebook/LIVE_COVERAGE_AND_OPERATIONS_839.md:12, docs/gradebook/RELATIONAL_AUDIT_TREATMENT_V1.md (marcar como retirado), docs/gradebook/PROJECT_STATE.yaml:62 (audit_treatment) e nova entrada em DECISIONS.md.
Entrega B — tabela (opcional, depois da A publicada): migration nova em migrations/gradebook-simplified/ com `DROP TABLE gradebook.importacao_diagnostico_tratamento;`, aplicada só depois do código que deixa de citá-la: remover o DELETE de server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:183-195; em server/gradebook/application/settings/year-reset-v1.ts remover :52, a contagem audit_trail de :116 e :154, e :234; em server/gradebook/recovery/current-gradebook-schema-v1.ts remover :44 e :64; scripts/ci/gradebook-postgres-gate-v1.ts:73; contrato shared/gradebook-contracts/settings/year-reset-contract-v1.ts:31 (auditTrail) e a linha ['auditTrail', 'Trilha de auditoria'] de src/features/gradebook/settings/gradebook-settings-page-v1.tsx:33; testes que inserem/leem a tabela: tests/gradebook/relational-schema/current-state-cleanup-863.test.ts:76/:149, tests/gradebook/settings/year-reset-service-v1.test.ts:45, tests/gradebook/settings/year-reset-contract-v1.test.ts:66, tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts:116 e :458-500; docs/gradebook/PROJECT_STATE.yaml:34 e docs/gradebook/CURRENT_SCHEMA_AND_DIAGNOSTICS.md:11. Manter as migrations antigas e tests/gradebook/relational-schema/multiyear-rr-migration-v1.test.ts:29 (histórico).
Validação: `grep -rn "audit-treatment\|DiagnosticTreatment" src server shared functions` retorna só a causa de reset; POST /api/gradebook/audit-treatment → 404; tests/admin-rate-limit-coverage-v1.test.ts verde; `npm run verify` verde.

**Ganho**

Remove ~660 linhas de produção e 2 arquivos de teste, uma rota de escrita exposta sem uso e (opcionalmente) uma tabela vazia com seus tratamentos no reset e na recuperação.

**Risco / cuidados da correção**

Baixo: nenhuma tela chama a rota (confirmado por grep e pelo teste de UI que proíbe a chamada).

<details><summary>Notas da verificação</summary>

Verificador: Confirmado que nenhuma tela chama a rota: grep em src/ e workers/ não encontra 'audit-treatment' nem 'DiagnosticTreatment', e tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts:24 proíbe a chamada; DECISIONS.md:374 registra que 'a rota e a tabela de tratamento (#674) ficam sem uso pela interface'. Os 4 arquivos somam 662 linhas. Ajustes: (a) severidade rebaixada para baixa — a rota exige sessão, área 'importacao', origem oficial, limite de corpo e rate limit, e a tabela é apagada junto com o diagnóstico que some (import-diagnostics-snapshot-v1.ts:183-195), então o risco de segurança é mínimo; o ganho é limpeza; (b) a correção estava incompleta para o passo da tabela: o reset anual expõe a contagem 'auditTrail' no contrato compartilhado shared/gradebook-contracts/settings/year-reset-contract-v1.ts:31 e na tela src/features/gradebook/settings/gradebook-settings-page-v1.tsx:33 ('Trilha de auditoria'), e há referências em scripts/ci/gradebook-postgres-gate-v1.ts:73 e em vários testes que o roteiro original não listava; (c) a própria decisão manteve a rota, então a retirada precisa de decisão/issue [BN][CONTRATO] nova.

</details>

---

### ENX-018 · BAIXA · Mapeamento erro → status/estado repetido à mão em cada Pages Function e em vários handlers

| Campo | Valor |
|---|---|
| Local | [`functions/api/gradebook/import-diagnostics.ts:203-227`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts#L203-L227) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C02 |
| Outros locais | [`functions/api/gradebook/audit-treatment.ts:17-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/audit-treatment.ts#L17-L50)<br>[`functions/api/gradebook/import-persistence.ts:229-246`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L229-L246)<br>[`functions/api/platform/bootstrap.ts:26-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/platform/bootstrap.ts#L26-L31)<br>[`functions/[[path]].ts:544-549`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L544-L549)<br>[`functions/api/gradebook/import-diagnostics.ts:202`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts#L202)<br>[`functions/api/gradebook/import-persistence.ts:222`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L222) |

**Evidência**

`````ts
import-diagnostics.ts:204-223 (if/else de status e depois de state); audit-treatment.ts:17-20 `failureStateOf` e :45-50; import-persistence.ts:229-246; bootstrap.ts:26-31; [[path]].ts:544-549 — todos repetem:
  error instanceof HttpError || error instanceof AuthenticationError || error instanceof AuthorizationError ? error.status : <fallback>
Grep de `instanceof AuthorizationError` acha o mesmo padrão em 18 arquivos (ex.: server/collector/frequency-http-v2.ts:52, server/gradebook/http/*-routes-v1.ts).
Além disso, import-diagnostics.ts:202 `routed ?? response(...503)`, import-persistence.ts:222 e audit-treatment.ts:43 tratam um null que nunca ocorre: `handle` sempre devolve Response e withOfficialGradebookDatabaseV1 só devolve null quando a operação devolve null.
`````

**Problema**

A regra de quais erros carregam status HTTP (HttpError, AuthenticationError, AuthorizationError) está copiada em 18 arquivos (ex.: functions/api/gradebook/import-diagnostics.ts:207-215, functions/api/gradebook/import-persistence.ts:229-234, functions/api/platform/bootstrap.ts:26-31, functions/[[path]].ts:544-549, server/collector/frequency-http-v2.ts:52), e a conversão de status em estado ('not-authorized' para 401/403, 'invalid-request' abaixo de 500, 'unavailable' acima) está repetida em import-diagnostics.ts:216-223, audit-treatment.ts:17-20 e import-persistence.ts:236-246. Uma nova classe de erro com status, ou uma mudança na regra, exige editar todas as cópias, com risco de uma rota passar a devolver 500 para um erro de autorização.

**Correção necessária (passo a passo, linha a linha)**

1. Criar server/http/request-error-v1.ts (arquivo próprio para não fazer security.ts importar session.ts):
  import { AuthenticationError } from '../auth/session';
  import { AuthorizationError } from '../auth/roles';
  import { HttpError } from './security';
  export function requestErrorStatusV1(error: unknown, fallback: number): number {
    return error instanceof HttpError || error instanceof AuthenticationError || error instanceof AuthorizationError ? error.status : fallback;
  }
  export function failureStateOfV1(status: number): 'not-authorized' | 'invalid-request' | 'unavailable' {
    if (status === 401 || status === 403) return 'not-authorized';
    return status < 500 ? 'invalid-request' : 'unavailable';
  }
2. functions/api/gradebook/import-diagnostics.ts:204-223 → `const status = error instanceof InvalidImportDiagnosticsSnapshotV1 ? 400 : requestErrorStatusV1(error, 500); const state = failureStateOfV1(status);` e remover o tipo DiagnosticsErrorState (:40).
3. functions/api/gradebook/import-persistence.ts:229-234 → `const status = requestErrorStatusV1(error, 500);`; em :236-246 decidir o ramo por `failureStateOfV1(status)`.
4. functions/api/platform/bootstrap.ts:26-31 → `const status = requestErrorStatusV1(error, 503);`; functions/[[path]].ts:544-549 → `const status = requestErrorStatusV1(error, 500);`. Se a rota de audit-treatment continuar existindo, audit-treatment.ts:17-20 e :45-50 usam as mesmas funções.
5. Remover os imports de AuthenticationError/AuthorizationError que ficarem sem uso nesses arquivos. Manter os `routed ?? ...` (exigidos pelo tipo). Os handlers de server/gradebook/http/*-routes-v1.ts e server/collector/frequency-http-v2.ts podem migrar depois, sem mudança de comportamento.
Testes: tests/routes.test.ts, tests/admin-rate-limit-v1.test.ts e os testes de importação passam sem mudança; acrescentar teste unitário de requestErrorStatusV1/failureStateOfV1 (401, 403, 413, erro genérico com fallback 500 e 503).
Validação: `npm run verify`.

**Ganho**

Uma regra única de status para erros; menos ~40 linhas repetidas só no lote e base para enxugar os demais handlers.

**Risco / cuidados da correção**

Muito baixo (refatoração sem mudança de comportamento).

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe: o mesmo ternário 'HttpError | AuthenticationError | AuthorizationError ? error.status : fallback' aparece em import-diagnostics.ts:207-215, audit-treatment.ts:45-50, import-persistence.ts:229-234, bootstrap.ts:26-31, [[path]].ts:544-549 e, por grep, em 18 arquivos; o mapeamento status → 'not-authorized'/'invalid-request'/'unavailable' se repete em import-diagnostics.ts:216-223, audit-treatment.ts:17-20 e import-persistence.ts:236-246. Ajuste: a afirmação sobre o `??` está imprecisa — em audit-treatment.ts:43 o handler devolve null quando o pathname difere da rota (import-diagnostic-treatment-routes-v1.ts:63), e nos outros dois o `??` é exigido pelo tipo Response | null de withOfficialGradebookDatabaseV1; não é código a remover. A variação 500/503 é mantida pelo parâmetro fallback, então não é defeito. Se o achado 1 for aplicado, audit-treatment.ts sai do escopo.

</details>

---

### ENX-019 · BAIXA · Função SECURITY DEFINER attendance.read_portal_origins_v2 continua em produção sem nenhum chamador

| Campo | Valor |
|---|---|
| Local | [`migrations/attendance/0003_portal_frequency_read_v2.sql:23-59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0003_portal_frequency_read_v2.sql#L23-L59) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C02 |
| Outros locais | [`tests/attendance/native-stack-v2.integration.test.ts:240`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/native-stack-v2.integration.test.ts#L240)<br>[`tests/attendance/native-stack-v2.integration.test.ts:272-292`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/native-stack-v2.integration.test.ts#L272-L292)<br>[`docs/attendance/README.md:42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/attendance/README.md#L42) |

**Evidência**

`````sql
0003:23-24 `CREATE FUNCTION attendance.read_portal_origins_v2(p_account uuid,p_session uuid,p_month text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER ...`
0003:54 `GRANT EXECUTE ON FUNCTION attendance.read_portal_origins_v2(uuid,uuid,text) TO student_portal_app;`
O Portal usa apenas read_portal_frequency_v4, read_portal_schedule_v1, read_portal_incidents_v1 e acknowledge_portal_incident_v1 (server/student-portal/composition/frequency-v2.ts:127, :163; incidents-v1.ts:106, :117; schedule-v1.ts:115). Grep por read_portal_origins_v2 fora de migrations: só tests/attendance/native-stack-v2.integration.test.ts:240, :275, :285.
Snapshot: a função ainda existe ('read_portal_origins_v2 (sd)'). A 0026 já removeu a v3 pelo mesmo motivo (0026:1 "has no caller").
`````

**Problema**

A função attendance.read_portal_origins_v2(uuid,uuid,text), SECURITY DEFINER e executável por student_portal_app (0003:54), ficou sem uso desde que o Portal passou a ler o ano inteiro por read_portal_frequency_v4 (0012/0025/0030). Ela mantém a sua própria cópia da regra de sessão/identidade do Portal (0003:27-30 e :47-49) e as mesmas leituras privilegiadas da ponte frequency_portal_bridge_v2. É código morto com privilégio elevado e mais uma cópia da regra de acesso a manter igual às outras; a 0026 já retirou a v3 exatamente por isso.

**Correção necessária (passo a passo, linha a linha)**

1. Nova migration migrations/attendance/0031_drop_portal_origins_v2.sql (usar o próximo número livre, coordenando com outras migrations pendentes), no molde da 0026:
   BEGIN;
   SET LOCAL lock_timeout = '5s';
   SET LOCAL statement_timeout = '30s';
   DO $$ BEGIN
     IF NOT pg_has_role(current_user, 'frequency_portal_bridge_v2', 'MEMBER') THEN
       EXECUTE format('GRANT frequency_portal_bridge_v2 TO %I', current_user);
       PERFORM set_config('attendance.drop_origins_granted', 'yes', true);
     END IF;
   END $$;
   DROP FUNCTION attendance.read_portal_origins_v2(uuid, uuid, text);
   DO $$ BEGIN
     IF current_setting('attendance.drop_origins_granted', true) = 'yes' THEN
       EXECUTE format('REVOKE frequency_portal_bridge_v2 FROM %I', current_user);
     END IF;
   END $$;
   COMMIT;
   Os GRANTs/POLICYs de SELECT da ponte em 0003:4-22 continuam necessários para v4, horário e ocorrências; não revogar.
2. tests/attendance/native-stack-v2.integration.test.ts (aplica o diretório inteiro, nenhuma lista a alterar):
   - :240 remover a linha `has_function_privilege('anon','attendance.read_portal_origins_v2(uuid,uuid,text)','EXECUTE') AS public_rpc,` e a chave `public_rpc: false,` do toEqual de :244-251 (public_rpc_v4 continua cobrindo o RPC público);
   - :272-291 remover portalRead, `read` e `wrong`; a checagem de conta errada passa a usar `await lessonRead(crypto.randomUUID())` esperando `frequency` null;
   - :305 ANTES `expect(frequency.origins).toHaveLength(read!.origins ? (read!.origins as unknown[]).length : 0);` → DEPOIS `expect(summarizeFrequencyPublicOriginsV2(frequency.origins, '2026-01').marks).toHaveLength(1);` (a mesma marca que a leitura removida verificava em :280-283).
3. docs/attendance/README.md: nova linha da migration ('remove read_portal_origins_v2, sem chamador; não muda dados'), no padrão da linha 64 (0026).
Validação: `SELECT to_regprocedure('attendance.read_portal_origins_v2(uuid,uuid,text)')` retorna NULL; a página Frequência do Portal continua respondendo; teste nativo e `npm run verify` verdes.

**Ganho**

Remove uma função privilegiada sem uso e uma das cópias da regra de sessão do Portal.

**Risco / cuidados da correção**

Muito baixo: nenhum código de produção a chama.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: attendance.read_portal_origins_v2 (0003:23-51, SECURITY DEFINER, EXECUTE para student_portal_app em :54) não tem chamador fora de tests/attendance/native-stack-v2.integration.test.ts (:240, :275, :285); o Portal usa read_portal_frequency_v4, read_portal_schedule_v1, read_portal_incidents_v1 e acknowledge_portal_incident_v1; a 0026 removeu a v3 pelo mesmo motivo e o snapshot mostra a função ainda presente. O roteiro precisava de dois ajustes: (a) tests/attendance/native-stack-v2.integration.test.ts:305 usa `read!.origins` (resultado da leitura removida) para comparar com a v4, e não foi citado; (b) não é preciso incluir a migration em lista alguma: o teste nativo aplica todo o diretório migrations/attendance por readdirSync (:160-163) e o fixture sintético (tests/attendance/synthetic-fixture-v2.ts:30-50) não carrega a 0003. Número 0031 deve ser coordenado com outras migrations pendentes.

</details>

---

### ENX-020 · BAIXA · A regra de sessão/identidade do Portal está copiada em vários leitores SQL, e as cópias já divergem

| Campo | Valor |
|---|---|
| Local | [`migrations/attendance/0030_portal_frequency_pending_v2.sql:21-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0030_portal_frequency_pending_v2.sql#L21-L72) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C02 |
| Outros locais | [`migrations/attendance/0020_portal_schedule_valid_from_v2.sql:24-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0020_portal_schedule_valid_from_v2.sql#L24-L41)<br>[`migrations/attendance/0016_portal_incidents_v2.sql:33-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0016_portal_incidents_v2.sql#L33-L38)<br>[`migrations/attendance/0018_portal_incidents_link_v2.sql:16-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0018_portal_incidents_link_v2.sql#L16-L27)<br>[`migrations/attendance/0003_portal_frequency_read_v2.sql:27-49`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0003_portal_frequency_read_v2.sql#L27-L49) |

**Evidência**

`````sql
0030:21-24 (início da v4):
  SELECT a.student_uid INTO v_uid FROM student_portal.account a JOIN student_portal.session s ON s.account_id=a.id
   WHERE a.id=p_account AND s.id=p_session AND a.academic_year=2026 AND a.gradebook_student_id IS NOT NULL
    AND a.closed_at IS NULL AND NOT a.blocked AND a.eligibility='eligible'
    AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp() AND s.security_version=a.security_version;
0030:70-72 (recheque): mesma regra SEM `a.academic_year=2026 AND a.gradebook_student_id IS NOT NULL`.
0020:24-27 e :39-41 (read_portal_schedule_v1): as mesmas duas cópias.
0016:33-38 já criou a função única `attendance.portal_session_student_v1(p_account,p_session)` com exatamente a regra de 0030:21-24, e 0018:16-17/:27 a usa: `v_uid:=attendance.portal_session_student_v1(p_account,p_session);` ... `IF attendance.portal_session_student_v1(p_account,p_session) IS DISTINCT FROM v_uid THEN RETURN NULL; END IF;`
`````

**Problema**

A mesma regra de acesso (conta aberta, não bloqueada, elegível, sessão válida, security_version) existe em 5 lugares (v4 duas vezes, horário duas vezes e a função única) mais as cópias da read_portal_origins_v2. Os recheques já divergem da leitura inicial. Qualquer ajuste futuro (ex.: um novo estado de conta) precisa ser repetido em todas, com risco de um leitor ficar mais permissivo que os outros.

**Correção necessária (passo a passo, linha a linha)**

Nova migration (ex.: migrations/attendance/0032_portal_readers_session_v2.sql), no molde de 0030 (GRANT CREATE / SET LOCAL ROLE frequency_portal_bridge_v2 / volta ao papel / REVOKE), com CREATE OR REPLACE das duas funções:
1. read_portal_frequency_v4: corpo igual a 0030:15-74, trocando
   ANTES (0030:21-25): o SELECT ... INTO v_uid de 4 linhas + `IF v_uid IS NULL THEN RETURN NULL; END IF;`
   DEPOIS: `v_uid:=attendance.portal_session_student_v1(p_account,p_session);` + `IF v_uid IS NULL THEN RETURN NULL; END IF;`
   ANTES (0030:70-72): `IF NOT EXISTS(SELECT 1 FROM student_portal.session s JOIN student_portal.account a ... ) THEN RETURN NULL; END IF;`
   DEPOIS: `IF attendance.portal_session_student_v1(p_account,p_session) IS DISTINCT FROM v_uid THEN RETURN NULL; END IF;`
2. read_portal_schedule_v1: corpo igual a 0020:21-43 com as mesmas duas trocas (0020:24-28 e :39-41).
Assinaturas, dono e grants inalterados (CREATE OR REPLACE como dono, como em 0013/0025/0030). Os literais de ano permanecem dentro de portal_session_student_v1 (sem mudança na trava do ano).
Testes: tests/attendance/native-stack-v2.integration.test.ts já cobre conta errada, sessão expirada e papéis (linhas 294-450); rodar esse arquivo e o fixture com a migration nova.

**Ganho**

Uma única definição da regra de acesso do Portal no SQL; ~16 linhas a menos por leitor e fim da divergência entre leitura e recheque.

**Risco / cuidados da correção**

Baixo: a função única já está em produção nos leitores de ocorrências; o recheque fica apenas mais estrito (inclui ano e gradebook_student_id, já garantidos na leitura).

<details><summary>Notas da verificação</summary>

Verificador: Verificado: a regra de acesso do Portal está escrita à mão em read_portal_frequency_v4 (0030:21-24 e recheque 0030:70-72) e em read_portal_schedule_v1 (0020:24-27 e recheque 0020:39-41), enquanto 0016:33-38 já criou attendance.portal_session_student_v1 com exatamente a regra inicial e 0018:16-17/:27 a usa na leitura e no recheque das ocorrências. Os recheques de 0030/0020 omitem `a.academic_year=2026 AND a.gradebook_student_id IS NOT NULL`, divergindo da leitura inicial (sem falha prática hoje, mas é a divergência descrita). Trocar pelas chamadas da função já em produção, com CREATE OR REPLACE como dono no molde de 0030:10-13/:76-78, mantém assinaturas e grants, não toca nos literais de ano (trava do ano atual intacta) e é coberto por tests/attendance/native-stack-v2.integration.test.ts. Achado e correção corretos; severidade baixa adequada.

</details>

---

### ENX-021 · BAIXA · Estados de pareamento 'confirmed' e 'exchanging' morreram com o login delegado, mas continuam no CHECK, na admissão e no cron

| Campo | Valor |
|---|---|
| Local | [`migrations/collector/0002_pending_pairings.sql:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0002_pending_pairings.sql#L14) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C03 |
| Outros locais | [`migrations/collector/0009_atomic_pairing_admission_v2.sql:40-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0009_atomic_pairing_admission_v2.sql#L40-L41)<br>[`migrations/collector/0016_scheduled_retention_session_v2.sql:15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0016_scheduled_retention_session_v2.sql#L15)<br>[`migrations/collector/0018_drop_delegated_sign_in_columns_v1.sql:19-21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0018_drop_delegated_sign_in_columns_v1.sql#L19-L21)<br>[`server/collector/pairing-store-v1.ts:193`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/pairing-store-v1.ts#L193) |

**Evidência**

`````sql
0002:14: `state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','confirmed','exchanging','completed','cancelled')),`. 0009:40-41: `SELECT count(*) FROM collector_auth.pairings WHERE expires_at>observed_at AND state IN ('pending','confirmed','exchanging')`. 0016:15: `AND state IN ('pending','confirmed','exchanging','completed')`. A 0018 prova que esses estados acabaram: 0018:9-10 `a pairing in the middle of it ('confirmed', 'exchanging': states only that sign-in produced)` e 0018:19-21 `IF EXISTS (SELECT 1 FROM collector_auth.pairings WHERE state IN ('confirmed', 'exchanging')) THEN RAISE EXCEPTION ...`. O servidor só grava 'pending' (INSERT), 'completed' (pairing-store-v1.ts:131) e 'cancelled' (pairing-store-v1.ts:172, :203). Os únicos usos de 'exchanging' fora de migrations estão em tests/collector/drop-delegated-sign-in-columns-v1.test.ts:65.
`````

**Problema**

O CHECK de collector_auth.pairings ainda aceita state IN ('pending','confirmed','exchanging','completed','cancelled') (0002:14). A admissão conta pareamentos ativos em ('pending','confirmed','exchanging') (0009:40-41), e o job de retenção procura expirados em ('pending','confirmed','exchanging','completed') (0016:15). Desde a autorização com um clique (0015 a 0018), esses dois estados não podem ocorrer. A 0018:9-10 os descreve como 'states only that sign-in produced', e a 0018:19-21 só derruba as colunas se não houver linha neles. O servidor grava apenas 'pending' (INSERT em pairing-store-v1.ts:42 via create_pairing_limited_v2), 'completed' (l.131) e 'cancelled' (l.172, 203). Fora das migrations, os estados só aparecem em tests/collector/drop-delegated-sign-in-columns-v1.test.ts:65. É compatibilidade com um protocolo removido: o banco aceita estados que o código não trata, e quem lê precisa entender um fluxo que não existe mais. O custo de execução é nulo, e o ganho é de clareza do schema.

**Correção necessária (passo a passo, linha a linha)**

Separar em duas migrations e combinar a numeração com as outras propostas do coletor.
A) migrations/collector/0019_pairing_states_v1.sql, aplicada em todos os ambientes:
```
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
DO $$ BEGIN IF EXISTS (SELECT 1 FROM collector_auth.pairings WHERE state IN ('confirmed','exchanging')) THEN RAISE EXCEPTION 'pairing-states-v1: delegated states remain'; END IF; END $$;
ALTER TABLE collector_auth.pairings DROP CONSTRAINT pairings_state_check;  -- nome padrão do CHECK de coluna; confirmar em pg_constraint
ALTER TABLE collector_auth.pairings ADD CONSTRAINT pairings_state_check CHECK (state IN ('pending','completed','cancelled'));
CREATE OR REPLACE FUNCTION collector_auth.create_pairing_limited_v2(p_scope text,p_id uuid,p_public_key text,p_key_thumbprint text,p_poll_hash text,p_display_code text,p_created_at timestamptz)
  ... -- corpo idêntico ao de 0009:8-66, trocando só a contagem da l.41
COMMIT;
```
Na l.41 da 0009, ANTES `WHERE expires_at>observed_at AND state IN ('pending','confirmed','exchanging')`, DEPOIS `WHERE expires_at>observed_at AND state='pending'`. O CREATE OR REPLACE preserva dono, REVOKE de PUBLIC e GRANT EXECUTE a collector_runtime (0009:68-77).
B) migrations/collector/0020_scheduled_retention_states_v2.sql, só Supabase: `SELECT cron.schedule('collector-frequency-retention-v2','*/15 * * * *', $task$ ... $task$);` com o texto da 0016:12-77, mudando a l.15. ANTES `AND state IN ('pending','confirmed','exchanging','completed')`, DEPOIS `AND state IN ('pending','completed')`, igual a pairing-store-v1.ts:193. Juntar aqui as outras mudanças propostas para o mesmo job (lote de desafios), se aprovadas.
Testes:
- tests/attendance/native-stack-v2.integration.test.ts:150-156: acrescentar o arquivo B à lista de exclusão (cron), não o A.
- Acrescentar o arquivo A, depois de 0018, às listas fixas de tests/collector/routes-v1.test.ts:56-63, tests/collector/pairing-store-v1.test.ts:15-22 e tests/collector/pairing-admission-v2.integration.test.ts:28-35.
- Novo caso: INSERT com state='exchanging' deve falhar com 23514.
- tests/collector/drop-delegated-sign-in-columns-v1.test.ts não aplica a nova migration e não muda.
Validação: `npx vitest run tests/collector/pairing-store-v1.test.ts` e o CI completo. Postflight read-only: `SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conname='pairings_state_check'`.

**Ganho**

O schema passa a descrever o protocolo real, com menos estados para entender e manter, e o banco recusa estados que o código não trata.

**Risco / cuidados da correção**

Baixo. O preflight aborta se houver linha nesses estados.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado que 'confirmed' e 'exchanging' são inalcançáveis: o servidor só grava pending/completed/cancelled (pairing-store-v1.ts:42, 131, 172, 203), e a 0018:9-10 e :19-21 declara esses estados extintos. A correção estava incompleta e quebraria testes: tests/attendance/native-stack-v2.integration.test.ts:146-159 aplica todas as migrations do coletor exceto as que usam pg_cron, então uma migration única com CHECK, função e cron.schedule falharia ali, e excluí-la deixaria o CHECK sem teste. É preciso separar em duas migrations e incluir a nova nas listas fixas de routes-v1, pairing-store-v1 e pairing-admission-v2.

</details>

---

### ENX-022 · BAIXA · Tratamento humano de diagnósticos (tabela da 0006, endpoint, serviço e contrato) sem tela consumidora

| Campo | Valor |
|---|---|
| Local | [`migrations/gradebook-simplified/0006_import_diagnostic_treatment_v1.sql:5-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0006_import_diagnostic_treatment_v1.sql#L5-L62) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C03 |
| Outros locais | [`functions/api/gradebook/audit-treatment.ts:33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/audit-treatment.ts#L33)<br>[`server/gradebook/http/import-diagnostic-treatment-routes-v1.ts:21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/import-diagnostic-treatment-routes-v1.ts#L21)<br>[`server/gradebook/application/audit/import-diagnostic-treatment-v1.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/audit/import-diagnostic-treatment-v1.ts#L1)<br>[`shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts#L1)<br>[`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:182-202`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L182-L202)<br>[`server/gradebook/application/settings/year-reset-v1.ts:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L52)<br>[`server/gradebook/application/settings/year-reset-v1.ts:116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L116)<br>[`server/gradebook/application/settings/year-reset-v1.ts:234`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L234)<br>[`scripts/ci/gradebook-postgres-gate-v1.ts:73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/gradebook-postgres-gate-v1.ts#L73)<br>[`docs/gradebook/PROJECT_STATE.yaml:270`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/PROJECT_STATE.yaml#L270) |

**Evidência**

`````sql
0006:5-24 cria `gradebook.importacao_diagnostico_tratamento (... acao SMALLINT NOT NULL, nota TEXT NULL, chave_idempotencia TEXT NOT NULL, registrado_por UUID NOT NULL ...)` e 0006:76 dá `GRANT SELECT, INSERT ... TO gradebook_app`. O endpoint existe em functions/api/gradebook/audit-treatment.ts (56 linhas), com server/gradebook/http/import-diagnostic-treatment-routes-v1.ts (106), server/gradebook/application/audit/import-diagnostic-treatment-v1.ts (304) e shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts (196). `grep -rn "audit-treatment\|DiagnosticTreatment" src/` não encontra nada, e a lista de chamadas `/api/gradebook/*` do front (relational-current-audit-page-v2.tsx usa apenas listGradebookImportDiagnosticsAuditV1) não inclui esse endpoint. Produção: `importacao_diagnostico_tratamento: 0 / ins 1 / del 1`. PROJECT_STATE.yaml:270: `relational_current_audit_human_treatment_history: pending-explicit-contract-and-durability`. Toda troca de foto de diagnóstico roda um DELETE nessa tabela (import-diagnostics-snapshot-v1.ts:185-202). A tabela não tem `origem`, que a 0019 acrescentou à chave dos diagnósticos (UNIQUE (origem, hash, chave)).
`````

**Problema**

A 0006 criou gradebook.importacao_diagnostico_tratamento, com sequência identity e índices, para reconhecimento e anotação de achados da Auditoria (#674, BN-DEC-027). O endpoint POST /api/gradebook/audit-treatment (functions/api/gradebook/audit-treatment.ts) continua ativo, apoiado em server/gradebook/http/import-diagnostic-treatment-routes-v1.ts, server/gradebook/application/audit/import-diagnostic-treatment-v1.ts e no contrato shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts, cerca de 660 linhas no total. A Auditoria V2 é deliberadamente só leitura: relational-current-audit-ui-v2.test.ts:22-28 proíbe requestImportDiagnosticTreatmentV1 e 'Reconhecer' na página, e o PROJECT_STATE.yaml:268-270 marca writes: none, com o histórico humano 'pending-explicit-contract-and-durability'. Nenhum arquivo em src/ chama o endpoint. Em produção a tabela teve uma única linha, já removida. Mesmo assim, cada troca de foto de diagnóstico com mudança roda um DELETE com jsonb_to_recordset e NOT EXISTS (import-diagnostics-snapshot-v1.ts:182-202). O reset anual bloqueia, conta e apaga a tabela (year-reset-v1.ts:52, 116, 154, 234), e a Configuração exibe uma contagem 'Trilha de auditoria' que nunca passa de zero. O desenho também já diverge da 0019: o tratamento não tem origem.

**Correção necessária (passo a passo, linha a linha)**

Remover a funcionalidade é decisão do responsável, porque envolve contrato compartilhado e substitui a BN-DEC-027. Abrir issue [BN][CONTRATO].
Opção A, remover. Código publicado antes da migration:
1) Apagar functions/api/gradebook/audit-treatment.ts, server/gradebook/http/import-diagnostic-treatment-routes-v1.ts, server/gradebook/application/audit/import-diagnostic-treatment-v1.ts e shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts.
2) server/http/admin-rate-limit-v1.ts:56 e :155: tirar a entrada '/api/gradebook/audit-treatment' e o caso especial; ajustar tests/admin-rate-limit-v1.test.ts:111.
3) server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:182-202: apagar o comentário e o `DELETE FROM gradebook.importacao_diagnostico_tratamento ...`.
4) server/gradebook/application/settings/year-reset-v1.ts: tirar 'importacao_diagnostico_tratamento' de RESET_TABLES_V1 (l.52, usado no LOCK TABLE da l.314) e do laço (l.234); apagar a subconsulta audit_trail (l.116) e `auditTrail: integer(row.audit_trail)` (l.154). No contrato shared/gradebook-contracts/settings/year-reset-contract-v1.ts:31, retirar auditTrail; em src/features/gradebook/settings/gradebook-settings-page-v1.tsx:33, retirar a linha ['auditTrail', 'Trilha de auditoria']. Ajustar tests/gradebook/settings/year-reset-contract-v1.test.ts e year-reset-service-v1.test.ts.
5) scripts/ci/gradebook-postgres-gate-v1.ts:73: tirar a tabela de APPEND_DELETE_ONLY_TABLES_V1. Em server/gradebook/recovery/current-gradebook-schema-v1.ts:44 e :64, tirar a tabela e a sequência e recalcular GRADEBOOK_CURRENT_CATALOG_V1 (tables 28→27, sequences 13→12, colunas, constraints, índices e FKs pelo replay). Ajustar tests/gradebook/recovery/current-gradebook-schema-v1.test.ts:30-33.
6) Testes: apagar tests/gradebook/audit-treatment/*; em tests/gradebook/http/postcommit-secondary-writers-v1.test.ts, retirar o import (l.5), o mock (l.18-19) e o caso das linhas 71-80; ajustar import-diagnostics-snapshot-v1.test.ts, multiyear-rr-migration-v1.test.ts e current-state-cleanup-863.test.ts.
7) MANTER a causa 'audit-treatment' em server/student-portal/integration/year-reset/writer-v1.ts:21 e no CHECK do Portal (0002:157, 0006:26). server/student-identity/reconciliation/storage-v1.ts:146 a usa, e tests/student-portal/persistence/live-coverage-839.test.ts:25 não muda.
8) Migration depois do deploy, colocada em GRADEBOOK_CURRENT_SCHEMA_PLAN_V1 antes de current_cross_schema_indexes_v1.sql (o teste de :39 exige esse arquivo por último, e o de :95 exige ordem crescente):
```
BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s';
DO $$ BEGIN IF EXISTS (SELECT 1 FROM gradebook.importacao_diagnostico_tratamento) THEN RAISE EXCEPTION 'treatment-not-empty'; END IF; END $$;
DROP TABLE gradebook.importacao_diagnostico_tratamento;
COMMIT;
```
A sequência identity cai junto.
9) Documentação: CONTRACTS.md:97 e :116, CONSUMER_MAP.md:63, RELATIONAL_AUDIT_TREATMENT_V1.md, CURRENT_SCHEMA_AND_DIAGNOSTICS.md e o README da pasta (seção nos moldes da 0017).
Opção B, manter: construir a ação na Auditoria, acrescentar origem à identidade do tratamento e registrar o contrato.
Validação (A): `grep -rn "importacao_diagnostico_tratamento\|audit-treatment" server functions shared src scripts` deve mostrar só a causa 'audit-treatment' do Portal; rodar `npm run verify`; o postflight `SELECT to_regclass('gradebook.importacao_diagnostico_tratamento')` deve voltar nulo.

**Ganho**

Cerca de 660 linhas, uma tabela, uma sequência, dois índices e um endpoint de escrita a menos, e um DELETE a menos em cada troca de foto de diagnóstico.

**Risco / cuidados da correção**

Médio: remove um contrato compartilhado e depende de decisão. Não há dado a perder (0 linhas).

<details><summary>Notas da verificação</summary>

Verificador: Confirmado que nenhuma tela usa o recurso. O teste tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts:24 até exige que a página NÃO contenha requestImportDiagnosticTreatmentV1 nem 'Reconhecer', e o PROJECT_STATE.yaml registra relational_current_audit_writes: none. Também confirmei a tabela com 1 inserção e 1 remoção e o DELETE em toda troca de foto alterada (só quando a foto muda: import-diagnostics-snapshot-v1.ts:169 retorna antes). A correção estava incompleta. Faltavam o limite de taxa da rota (server/http/admin-rate-limit-v1.ts:56 e 155, com teste em tests/admin-rate-limit-v1.test.ts:111), o campo auditTrail no contrato compartilhado do reset (shared/gradebook-contracts/settings/year-reset-contract-v1.ts:31) e na tela de Configurações (src/features/gradebook/settings/gradebook-settings-page-v1.tsx:33, 'Trilha de auditoria'), o teste postcommit-secondary-writers-v1.test.ts e a ressalva de manter a causa 'audit-treatment', que a Conciliação usa.

</details>

---

### ENX-023 · BAIXA · Origem 'legacy' dos diagnósticos (0019) era transitória e ainda pesa no CHECK e em quatro consultas da troca de foto

| Campo | Valor |
|---|---|
| Local | [`migrations/gradebook-simplified/0019_import_diagnostics_origin_v1.sql:10-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0019_import_diagnostics_origin_v1.sql#L10-L13) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C03 |
| Outros locais | [`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:48-49`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L48-L49)<br>[`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:109`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L109)<br>[`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L160)<br>[`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:198`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L198)<br>[`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:209`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L209)<br>[`migrations/gradebook-simplified/README.md:63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/README.md#L63)<br>[`tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts) |

**Evidência**

`````sql
0019:10-13: `ALTER TABLE gradebook.importacao_diagnostico ADD COLUMN origem text NOT NULL DEFAULT 'legacy';` / `ALTER COLUMN origem SET DEFAULT 'manual';` / `CHECK (origem IN ('manual', 'legacy') OR origem ~ '^onedrive:[!-~]{1,200}$')`. O cabeçalho diz que é transitório (0019:4-5): 'Rows written before this migration are 'legacy': the next snapshot of the same file, from any origin, replaces them.' O README.md:63 acrescenta: 'a conferência noturna do OneDrive regrava todas em até um dia' (aplicada em 15/11/2026). O código mantém o ramo: import-diagnostics-snapshot-v1.ts:109 `AND origem IN ($4, 'legacy', $5)`, :160 `AND origem IN ($5, 'legacy', $6)`, :198 `WHERE other.origem NOT IN ($5, 'legacy', $6)`, :209 `AND origem IN ($4, 'legacy', $5)`. Produção: `gradebook.importacao_diagnostico: 1 viva`.
`````

**Problema**

A 0019 (aplicada em 15/11/2026) deu origem 'legacy' às linhas antigas e declara que elas são substituídas pela próxima foto do mesmo arquivo, de qualquer origem (0019:4-5). O README.md:63 acrescenta que a conferência noturna do OneDrive regrava todas em até um dia. Mesmo assim, o CHECK continua aceitando 'legacy' (0019:12-13), e as quatro consultas da troca de foto o tratam como caso especial: `origem IN ($4, 'legacy', $5)` (l.109), `IN ($5, 'legacy', $6)` (l.160), `NOT IN ($5, 'legacy', $6)` (l.198) e `IN ($4, 'legacy', $5)` (l.209). O contrato já recusa 'legacy' como origem de entrada (teste das linhas 741-745). Se a regravação noturna confirmou que não restam linhas 'legacy', é compatibilidade com um formato que não existe mais. Só uma consulta read-only em produção comprova isso: o snapshot mostra 1 linha viva de diagnóstico, sem a origem.

**Correção necessária (passo a passo, linha a linha)**

1) Preflight read-only em produção: `SELECT count(*) FROM gradebook.importacao_diagnostico WHERE origem='legacy';` deve dar 0. Se não der, aguardar ou disparar a conferência do OneDrive, ou reimportar o arquivo, antes de continuar.
2) server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:
- l.109: ANTES `AND origem IN ($4, 'legacy', $5)`, DEPOIS `AND origem IN ($4, $5)`;
- l.160: `IN ($5, 'legacy', $6)` → `IN ($5, $6)`;
- l.198: `NOT IN ($5, 'legacy', $6)` → `NOT IN ($5, $6)`, ou nada, se o achado do tratamento humano for aceito e esse DELETE sair;
- l.209: `IN ($4, 'legacy', $5)` → `IN ($4, $5)`;
- l.48-49: tirar a frase sobre 'legacy' do comentário.
Os parâmetros não mudam.
3) Nova migration migrations/gradebook-simplified/0023_import_diagnostics_origin_final_v1.sql (combinar o número com as outras propostas 0023):
```
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
DO $$ BEGIN IF EXISTS (SELECT 1 FROM gradebook.importacao_diagnostico WHERE origem='legacy') THEN RAISE EXCEPTION 'import-diagnostics-legacy-rows-remain'; END IF; END $$;
ALTER TABLE gradebook.importacao_diagnostico DROP CONSTRAINT importacao_diagnostico_origem_ck;
ALTER TABLE gradebook.importacao_diagnostico ADD CONSTRAINT importacao_diagnostico_origem_ck CHECK (origem = 'manual' OR origem ~ '^onedrive:[!-~]{1,200}$');
COMMIT;
```
Colocar em GRADEBOOK_CURRENT_SCHEMA_PLAN_V1 (server/gradebook/recovery/current-gradebook-schema-v1.ts:73-93) depois de 0022 e ANTES de current_cross_schema_indexes_v1.sql (tests/gradebook/recovery/current-gradebook-schema-v1.test.ts:39 e :95). A contagem de constraints de GRADEBOOK_CURRENT_CATALOG_V1 não muda.
4) tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts:
- acrescentar a nova migration ao setup das linhas 78-85;
- no caso das linhas 730-739, retirar o INSERT com origem 'legacy' e a parte 'replaces rows written before the origin existed', mantendo a verificação dos mesmos bytes em duas origens;
- acrescentar um caso em que o INSERT direto com origem='legacy' falha com 23514;
- o caso das linhas 741-745 continua.
5) README da pasta: registrar a seção da nova migration.
Validação: `npx vitest run tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts`, depois `npm run verify`; postflight `SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conname='importacao_diagnostico_origem_ck'`.

**Ganho**

Quatro consultas mais simples, um CHECK que reflete os valores reais e o fim de um caso que ainda pode apagar achados de outra origem.

**Risco / cuidados da correção**

Baixo, com o preflight de contagem zero.

<details><summary>Notas da verificação</summary>

Verificador: O ramo 'legacy' existe nas quatro consultas (import-diagnostics-snapshot-v1.ts:109, 160, 198, 209) e no CHECK da 0019:12-13, e era transitório, conforme o README.md:63. Ajustes: (1) a frase de que linhas 'legacy' restantes 'contrariam o isolamento' está errada, porque substituí-las pela próxima foto de qualquer origem é o comportamento projetado (0019:4-5; README.md:63); (2) não há prova de contagem zero em produção, então o preflight é condição obrigatória; (3) faltavam na correção a posição no plano (antes de current_cross_schema_indexes_v1.sql), o setup do teste (linhas 78-85) e o caso exato a adaptar (linhas 730-739). O caso das linhas 741-745 continua válido.

</details>

---

### ENX-024 · BAIXA · Fotos: colunas image_webp, CHECKs e initialize_family_v1 mortos desde a migração para o Storage

| Campo | Valor |
|---|---|
| Local | [`migrations/student-photos/0005_supabase_storage_v1.sql:13-59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0005_supabase_storage_v1.sql#L13-L59) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C04 |
| Outros locais | [`migrations/student-photos/0001_private_delivery_v1.sql:17-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0001_private_delivery_v1.sql#L17-L19)<br>[`migrations/student-photos/0001_private_delivery_v1.sql:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0001_private_delivery_v1.sql#L30)<br>[`migrations/student-photos/0003_runtime_catalog_v1.sql:34-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0003_runtime_catalog_v1.sql#L34-L40)<br>[`migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql:16-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql#L16-L29)<br>[`server/student-photos/catalog-repository-v1.ts:111-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/catalog-repository-v1.ts#L111-L121)<br>[`server/student-photos/catalog-service-v1.ts:31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/catalog-service-v1.ts#L31)<br>[`server/student-photos/write-repository-v1.ts:131-134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-repository-v1.ts#L131-L134) |

**Evidência**

`````sql
Desde a 0005, todo escritor grava image_webp=NULL: publish_storage_asset_v1 (0005:84-87 `VALUES(p_uid,p_variant,gen_random_uuid(),p_asset,NULL,object_path)` / `image_webp=NULL`; 0005:95 e 0005:100 em portal_delivery_v1) e o trigger de revogação (0005:37 `SET image_webp=NULL,storage_path=NULL`). Mesmo assim, continuam no schema: a coluna bytea e os CHECKs de asset_delivery_v1 (0003:34 e 0003:37-40 `CHECK(encode(sha256(image_webp),'hex')=...)`, `CHECK(substring(image_webp FROM 1 FOR 4)=...)`) e de portal_delivery_v1 (0001:17-19 e 0001:30 `CHECK (revoked_at IS NULL OR image_webp IS NULL)`), além de `asset_delivery_one_location_v1` (0005:15-16), que equivale a `storage_path IS NOT NULL`. Nenhum código de runtime lê image_webp (só testes: photo-write-1119.postgres.ts:102,111, student-photo-1119.postgres.ts:172,177, photo-runtime-catalog-1119.postgres.ts:185-188). Além disso, a 0006:23-24 obriga `p_legacy IS NULL AND p_asset IS NULL` em initialize_family_v1. O único chamador passa sempre NULL (server/student-photos/catalog-service-v1.ts:31 `initialize(context, null)` → catalog-repository-v1.ts:114 `initialize_family_v1($1,$2,NULL,$3)`). O advisory lock 'student-photo:' (0006:25) não é mais usado por nenhuma outra função (adopt_storage_photo_v1 foi removida na 0006:32). O efeito da função é o mesmo do INSERT direto que já existe em server/student-photos/write-repository-v1.ts:131-134 (`INSERT INTO student_photos.photo_family_v1(student_uid) VALUES ($1::uuid) ON CONFLICT DO NOTHING`), e o gradebook_app já tem INSERT na tabela (0002:60).
`````

**Problema**

Desde a 0005, os bytes das fotos ficam só no Storage, mas o schema conserva os resíduos do modelo anterior. Todo escritor grava image_webp=NULL: publish_storage_asset_v1 (0005:84-88 em asset_delivery_v1; 0005:92-100 em portal_delivery_v1) e o trigger revoke_changed_portrait_v1 (0005:36-38). Mesmo assim, continuam no schema: a coluna bytea image_webp e os CHECKs de asset_delivery_v1 (0003:34 e 0003:37-40: sha256, tamanho e assinatura RIFF/WEBP), os CHECKs de portal_delivery_v1 (0001:17-19 e 0001:30 `CHECK (revoked_at IS NULL OR image_webp IS NULL)`) e asset_delivery_one_location_v1 (0005:15-16), que na prática equivale a `storage_path IS NOT NULL`. Nenhum código de runtime lê image_webp; só testes a usam (photo-write-1119.postgres.ts:102,111; student-photo-1119.postgres.ts:172,177; photo-runtime-catalog-1119.postgres.ts:185-188). initialize_family_v1 (0006:16-29) exige `p_legacy IS NULL AND p_asset IS NULL`. O único chamador sempre passa NULL (server/student-photos/catalog-service-v1.ts:31 `initialize(context, null)` → catalog-repository-v1.ts:111-121 `initialize_family_v1($1,$2,NULL,$3)`). O advisory lock 'student-photo:' (0006:25) só existia para as funções já removidas (adopt_storage_photo_v1, 0006:32). O efeito da função é o mesmo do INSERT direto que a aplicação já faz (server/student-photos/write-repository-v1.ts:131-134), e o gradebook_app tem INSERT em photo_family_v1 (0002:60). Quem lê o schema é levado a crer que os bytes ainda podem morar no banco, e os testes continuam montando dados com image_webp.

**Correção necessária (passo a passo, linha a linha)**

1) Código primeiro, publicado no Centro de Administração (Pages Functions), e não no Worker. Em server/student-photos/catalog-repository-v1.ts:111-121, trocar `async initialize(context: PhotoWriteContextV1, asset: PhotoAssetV1 | null)`, que chama `SELECT student_photos.initialize_family_v1($1::uuid,$2::uuid,NULL,$3::text::jsonb)`, por `async initialize(context: PhotoWriteContextV1)`, que executa `INSERT INTO student_photos.photo_family_v1(student_uid) VALUES ($1::uuid) ON CONFLICT DO NOTHING` com [context.studentUid] (o DEFAULT de assets em 0002:10 é o mesmo objeto da função). Ajustar server/student-photos/catalog-service-v1.ts:31 (`initialize(context)`) e tests/student-portal/admin/photo-runtime-catalog-1119.postgres.ts:152,193,238. Esse código funciona com o schema antigo. A rota que o executa é functions/api/student-photos/[[path]].ts, então publique o Centro pelo workflow oficial e verifique a abertura e a edição de uma foto no ADM antes da etapa 2. O Worker do Portal não precisa de deploy, porque não seleciona image_webp (tests/student-portal/photos/authorized-read-v1.test.ts:142).
2) Migration migrations/student-photos/0007_drop_inline_bytes_v1.sql, depois do deploy: `BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s';`. Abortar se houver legado: `DO $$ BEGIN IF EXISTS(SELECT 1 FROM student_photos.asset_delivery_v1 WHERE image_webp IS NOT NULL OR storage_path IS NULL) OR EXISTS(SELECT 1 FROM student_photos.portal_delivery_v1 WHERE image_webp IS NOT NULL) THEN RAISE EXCEPTION 'photo-inline-bytes-present'; END IF; END $$;`. Recriar ANTES do DROP COLUMN as funções plpgsql que citam a coluna (senão quebram em runtime): revoke_changed_portrait_v1 com `SET storage_path=NULL,revoked_at=statement_timestamp()`, e publish_storage_asset_v1 sem image_webp nas listas de colunas e nos SET. ANTES (0005:84): `(student_uid,variant,revision,source_asset,image_webp,storage_path) VALUES(p_uid,p_variant,gen_random_uuid(),p_asset,NULL,object_path)` → DEPOIS: `(student_uid,variant,revision,source_asset,storage_path) VALUES(p_uid,p_variant,gen_random_uuid(),p_asset,object_path)`; idem em 0005:87 e 0005:92-100. Preservar SECURITY DEFINER, search_path, owner e as ACLs (0005:128-130). Depois: `ALTER TABLE student_photos.asset_delivery_v1 DROP CONSTRAINT asset_delivery_one_location_v1, DROP COLUMN image_webp, ALTER COLUMN storage_path SET NOT NULL; ALTER TABLE student_photos.portal_delivery_v1 DROP COLUMN image_webp;` (as CHECKs que citam a coluna caem automaticamente). Por fim, `DROP FUNCTION student_photos.initialize_family_v1(uuid,uuid,jsonb,jsonb); COMMIT;`.
3) Testes que montam image_webp: trocar por storage_path em photo-write-1119.postgres.ts:102,111, student-photo-1119.postgres.ts:172,177 e photo-runtime-catalog-1119.postgres.ts:185-188. A checagem de photo-runtime-catalog-1119.postgres.ts:227 (publish_storage_asset_v1) continua válida.
4) Validar com o job postgres de deploy-student-portal.yml e, em produção, abrindo e editando uma foto no ADM e lendo o retrato no Portal.

**Ganho**

O schema passa a refletir a arquitetura real (bytes só no Storage), com quatro CHECKs, duas colunas bytea, uma função SECURITY DEFINER e um parâmetro morto a menos.

**Risco / cuidados da correção**

Baixo: as colunas são sempre NULL. A migration aborta se encontrar qualquer byte inline.

<details><summary>Notas da verificação</summary>

Verificador: O problema é real: desde a 0005 todos os escritores gravam image_webp=NULL (0005:84-87, 92-100 e 37), nenhum código de runtime lê a coluna, a 0006:23-24 obriga os parâmetros p_legacy/p_asset a ser NULL e o único chamador (catalog-service-v1.ts:31 → catalog-repository-v1.ts:111-121) passa NULL. O INSERT direto de write-repository-v1.ts:131-134 produz o mesmo efeito, porque assets tem DEFAULT '{"portrait":null,"avatar":null}' (0002:10). Ajuste necessário: a ordem de deploy estava errada. Quem chama initialize_family_v1 é o Centro de Administração (Pages Functions: functions/api/student-photos/[[path]].ts → server/student-photos/http/runtime-v1.ts → catalog-service-v1.ts), não o Worker do Portal. Publicar só o Worker e aplicar a migration quebraria a abertura de fotos no Centro.

</details>

---

### ENX-025 · BAIXA · Restos da migração de fotos para o Storage: colunas image_webp sempre nulas e parâmetros p_legacy/p_asset de initialize_family_v1 sempre NULL

| Campo | Valor |
|---|---|
| Local | [`migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql:15-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql#L15-L28) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X8 |
| Outros locais | [`migrations/student-photos/0005_supabase_storage_v1.sql:13-16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0005_supabase_storage_v1.sql#L13-L16),31-41,84-87,93,100<br>[`migrations/student-photos/0001_private_delivery_v1.sql:17-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0001_private_delivery_v1.sql#L17-L19),30<br>[`migrations/student-photos/0003_runtime_catalog_v1.sql:34-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0003_runtime_catalog_v1.sql#L34-L40)<br>[`server/student-photos/catalog-repository-v1.ts:111-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/catalog-repository-v1.ts#L111-L121)<br>[`server/student-photos/catalog-service-v1.ts:31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/catalog-service-v1.ts#L31) |

**Evidência**

`````sql
0006:15-28 `CREATE OR REPLACE FUNCTION student_photos.initialize_family_v1(p_uid uuid, p_actor uuid, p_legacy jsonb, p_asset jsonb) ... IF p_actor IS NULL OR p_uid IS NULL OR p_legacy IS NOT NULL OR p_asset IS NOT NULL THEN RAISE EXCEPTION 'photo-context-invalid'` — os dois últimos parâmetros só podem ser NULL. server/student-photos/catalog-repository-v1.ts:111-121 `async initialize(context, asset: PhotoAssetV1 | null)` monta `initialize_family_v1($1,$2,NULL,$3)` e o único chamador, catalog-service-v1.ts:31, passa `initialize(context, null)`. 0005_supabase_storage_v1.sql:13-16 deixou `image_webp` anulável com `CHECK ((image_webp IS NULL) <> (storage_path IS NULL))` e todas as escritas posteriores gravam `image_webp=NULL` (0005:37, :84-87, :93, :100). Produção: asset_delivery_v1 713 linhas, 0 com image_webp, 713 com storage_path; portal_delivery_v1 370 linhas, 0 com image_webp. Storage consistente (713 objetos = 713 entregas, sem órfãos).
`````

**Problema**

Depois do corte para o Supabase Storage (#1119) e da limpeza 0006, sobraram duas colunas bytea que nunca mais recebem bytes (com 4–5 CHECKs de formato WebP/sha256 herdados de 0001/0003), um CHECK 'exatamente um local' que hoje equivale a storage_path NOT NULL, e uma assinatura de função com dois parâmetros mortos que obriga o código TypeScript a carregar um argumento `asset` sempre nulo. É dívida de transição sem uso.

**Correção necessária (passo a passo, linha a linha)**

1. Código: server/student-photos/catalog-repository-v1.ts:111-121 ANTES `async initialize(context: PhotoWriteContextV1, asset: PhotoAssetV1 | null) { ... 'SELECT student_photos.initialize_family_v1($1::uuid,$2::uuid,NULL,$3::text::jsonb)', [context.studentUid, context.actorId, asset === null ? null : JSON.stringify(...)]` → DEPOIS `async initialize(context: PhotoWriteContextV1) { ... 'SELECT student_photos.initialize_family_v1($1::uuid,$2::uuid)', [context.studentUid, context.actorId]`; catalog-service-v1.ts:31 `initialize(context, null)` → `initialize(context)`. Remover imports que ficarem sem uso (photoAssetV1/PhotoAssetV1, se for o caso).
2. Migration migrations/student-photos/0007_drop_inline_image_v1.sql (aplicar junto com o deploy: criar a função nova de 2 parâmetros ANTES do deploy e só derrubar a de 4 DEPOIS, ou fazer o deploy e a migration na mesma janela):
```sql
BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s';
DO $$ BEGIN
  IF EXISTS(SELECT 1 FROM student_photos.asset_delivery_v1 WHERE image_webp IS NOT NULL OR storage_path IS NULL)
  OR EXISTS(SELECT 1 FROM student_photos.portal_delivery_v1 WHERE image_webp IS NOT NULL)
  THEN RAISE EXCEPTION 'photo-inline-bytes-present'; END IF;
END $$;
-- corpos atuais (0005) sem image_webp: revoke_changed_portrait_v1 → SET storage_path=NULL,revoked_at=...;
-- publish_storage_asset_v1 → INSERT/UPDATE sem a coluna image_webp
CREATE OR REPLACE FUNCTION student_photos.revoke_changed_portrait_v1() ...;
CREATE OR REPLACE FUNCTION student_photos.publish_storage_asset_v1(uuid,uuid,text,jsonb) ...;
ALTER TABLE student_photos.asset_delivery_v1 DROP CONSTRAINT asset_delivery_one_location_v1,
  DROP COLUMN image_webp, ALTER COLUMN storage_path SET NOT NULL;
ALTER TABLE student_photos.portal_delivery_v1 DROP COLUMN image_webp;  -- os CHECKs que citam a coluna caem junto
CREATE FUNCTION student_photos.initialize_family_v1(p_uid uuid,p_actor uuid) RETURNS void ... (corpo da 0006 sem a verificação de p_legacy/p_asset);
REVOKE ALL ON FUNCTION student_photos.initialize_family_v1(uuid,uuid) FROM PUBLIC,student_portal_app;
GRANT EXECUTE ON FUNCTION student_photos.initialize_family_v1(uuid,uuid) TO gradebook_app;
DROP FUNCTION student_photos.initialize_family_v1(uuid,uuid,jsonb,jsonb);
COMMIT;
```
Antes de aplicar, conferir com `SELECT * FROM pg_policies WHERE schemaname='student_photos'` que nenhuma policy cita image_webp (a de portal_delivery foi recriada na 0005 sem ela). Manter a aceitação do prefixo 'legacy/' em publish_storage_asset_v1: 358 objetos ainda usam esse caminho.
3. Testes do catálogo de fotos e do replay de migrations (tests/student-photos/*, tests/student-portal/runtime/migrations.postgres.ts) que chamem initialize_family_v1 com 4 argumentos ou leiam image_webp.
Validação: abrir a ficha de um aluno sem foto (cria a família), salvar/editar foto e conferir a leitura do retrato no Portal.

**Ganho**

Remove 2 colunas e ~8 CHECKs mortos, simplifica 3 funções SECURITY DEFINER e a assinatura TypeScript; o schema passa a declarar a regra real (storage_path obrigatório).

**Risco / cuidados da correção**

Baixo a médio: troca de assinatura de função exige coordenação com o deploy; guarda na migration aborta se existir byte inline.

---

### ENX-026 · BAIXA · inspect_year_reset_guard_v1: função SECURITY DEFINER concedida ao gradebook_app sem nenhum chamador em runtime

| Campo | Valor |
|---|---|
| Local | [`migrations/student-portal/0005_year_reset_protocol_v1.sql:65-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0005_year_reset_protocol_v1.sql#L65-L78) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C04 |
| Outros locais | [`migrations/student-portal/0004_gradebook_integration_usage_v1.sql:6-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0004_gradebook_integration_usage_v1.sql#L6-L31)<br>[`scripts/ci/gradebook-postgres-gate-v1.ts:270`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/gradebook-postgres-gate-v1.ts#L270)<br>[`migrations/student-portal/README.md:55-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/README.md#L55-L56)<br>[`tests/student-portal/persistence/integration-acl-v1.test.ts:53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/persistence/integration-acl-v1.test.ts#L53)<br>[`tests/student-portal/runtime/migrations.postgres.ts:534`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L534) |

**Evidência**

`````sql
0005:65-78 `CREATE OR REPLACE FUNCTION student_portal.inspect_year_reset_guard_v1(p_academic_year smallint) RETURNS TABLE(linked_count bigint, state text, portal_link_revision text) LANGUAGE sql STABLE SECURITY DEFINER ...`; 0004:31 `GRANT EXECUTE ON FUNCTION student_portal.inspect_year_reset_guard_v1(smallint) TO gradebook_app;`. `grep -rn inspect_year_reset_guard_v1 server workers functions shared src` não acha nada. As únicas referências são tests/student-portal/persistence/integration-acl-v1.test.ts:53,69, tests/student-portal/persistence/migrations-v1.test.ts:221, tests/student-portal/runtime/migrations.postgres.ts:534-542, tests/student-portal/admin/rls-859.postgres.ts:235, scripts/ci/gradebook-postgres-gate-v1.ts:270 (lista esperada de ACL) e documentação. O reset anual real usa prepare/consume/complete_year_reset_v1 (server/student-portal/integration/year-reset/proof-v1.ts), que já verificam as contas vinculadas por conta própria (0014:37-43, 87-93).
`````

**Problema**

É código de produção usado só por testes e pelo gate de CI. Ainda assim, ocupa uma permissão EXECUTE do papel do Banco num SECURITY DEFINER que lê student_portal.account. O README (migrations/student-portal/README.md:56) afirma que ela 'must run in the same reset transaction', mas nenhum fluxo a chama. Isso induz a erro quem revisa o protocolo de reset e amplia sem necessidade a superfície do gradebook_app.

**Correção necessária (passo a passo, linha a linha)**

1) Nova migration migrations/student-portal/0036_drop_inspect_year_reset_guard_v1.sql: `BEGIN; SET LOCAL lock_timeout='5s'; REVOKE ALL ON FUNCTION student_portal.inspect_year_reset_guard_v1(smallint) FROM gradebook_app; DROP FUNCTION student_portal.inspect_year_reset_guard_v1(smallint); COMMIT;`. 2) scripts/ci/gradebook-postgres-gate-v1.ts:270: tirar 'student_portal.inspect_year_reset_guard_v1(smallint)' de expectedPortalCoordinationFunctions. 3) Testes: remover as asserções em tests/student-portal/persistence/integration-acl-v1.test.ts:53,69, tests/student-portal/persistence/migrations-v1.test.ts:221, tests/student-portal/runtime/migrations.postgres.ts:534-542 e tests/student-portal/admin/rls-859.postgres.ts:235. 4) scripts/ci/supabase-current-baseline-v1/run.mjs:208 e docs/infra/supabase-current-baseline-v1/README.md:15: retirar a função da lista de opacas. 5) migrations/student-portal/README.md:55-56: atualizar a lista de EXECUTE do gradebook_app. 6) Validar com npm run verify, com o gate Postgres e com `SELECT has_function_privilege('gradebook_app', ...)` no banco descartável.

**Ganho**

Menos uma função privilegiada concedida ao Banco, menos testes e gates mantendo um caminho que ninguém usa, e documentação do protocolo de reset coerente com o código.

**Risco / cuidados da correção**

Baixo: nenhum código de runtime chama a função. Exige aplicar a migration com autorização do responsável.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei. A função está definida em 0004:6-25 e foi redefinida em 0005:65-78. A 0004:31 concede EXECUTE ao gradebook_app. O grep em server, workers, functions, shared e src não encontra nenhum chamador. Ela só aparece em testes, no gate (scripts/ci/gradebook-postgres-gate-v1.ts:270), no script da baseline (run.mjs:208) e na documentação. O reset real usa prepare/consume/complete_year_reset_v1, que já checam por conta própria as contas vinculadas (0014:37-43 e 87-93). O README (migrations/student-portal/README.md:56) afirma um uso que não existe. A correção lista todas as referências, inclusive a lista de funções opacas da baseline. A severidade baixa é justa.

</details>

---

### ENX-027 · BAIXA · O script npm test:gradebook-readiness aponta para um diretório que não existe

| Campo | Valor |
|---|---|
| Local | [`package.json:13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L13) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C05 |
| Outros locais | [`docs/gradebook/history/pre-final-1/PRODUCTION_READINESS.md:135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/history/pre-final-1/PRODUCTION_READINESS.md#L135) |

**Evidência**

`````json
package.json:13: "test:gradebook-readiness": "vitest run tests/gradebook/readiness",
find tests -path '*readiness*' não retorna nada. A única citação está em docs/gradebook/history/pre-final-1/PRODUCTION_READINESS.md:135 (memória histórica).
`````

**Problema**

Sem nenhum arquivo correspondente, o vitest encerra com 'No test files found' e código 1. Quem seguir a documentação histórica recebe uma falha sem sentido. É um script morto (C5).

**Correção necessária (passo a passo, linha a linha)**

package.json:13: remover a linha inteira. ANTES: "test:gradebook-readiness": "vitest run tests/gradebook/readiness", → DEPOIS: (linha removida). Nenhum workflow chama o script (Grep em .github sem resultados). O documento em docs/gradebook/history/ é memória e pode ficar como está. Validar: npm run (lista de scripts) e npm run verify.

**Ganho**

Um comando a menos, que só falhava.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Conferido: package.json:13 aponta para tests/gradebook/readiness, que não existe ('No such file or directory'; find tests -path '*readiness*' vazio). vitest.config.ts não define passWithNoTests, então o comando termina com 'No test files found' e código 1. A única citação está em docs/gradebook/history/pre-final-1/PRODUCTION_READINESS.md:135, memória histórica segundo o AGENTS.md. Nenhum workflow chama o script. A remoção da linha é segura e completa.

</details>

---

### ENX-028 · BAIXA · npm run typecheck verifica duas vezes os tipos da UI do Portal (tsconfig.student-portal-ui.json é subconjunto de tsconfig.app.json com as mesmas opções)

| Campo | Valor |
|---|---|
| Local | [`package.json:19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L19) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C05 |
| Outros locais | [`tsconfig.student-portal-ui.json:1-8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tsconfig.student-portal-ui.json#L1-L8)<br>[`tsconfig.app.json:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tsconfig.app.json#L28) |

**Evidência**

`````json
package.json:19: "typecheck": "tsc -b tsconfig.app.json tsconfig.server.json --pretty false && ... && tsc -b tsconfig.student-portal-ui.json --pretty false && ..."
tsconfig.app.json:28: "include": ["src", "shared"]
tsconfig.student-portal-ui.json:2-3: "extends": "./tsconfig.app.json", "include": ["src/student-portal", "src/features/student-portal", "shared/student-portal-contracts"] (só muda tsBuildInfoFile).
Medido: tsc -p tsconfig.student-portal-ui.json --noEmit --incremental false → Files 1087, Total time 6.96s. Não há .d.ts ambiente global em src/ (só *.css.d.ts junto de cada módulo), então o subconjunto não verifica nada que o projeto app já não verifique.
`````

**Problema**

package.json:19 executa tsc -b tsconfig.app.json (include ['src','shared'], tsconfig.app.json:28) e, em seguida, tsc -b tsconfig.student-portal-ui.json. Este último estende tsconfig.app.json, muda só include ['src/student-portal','src/features/student-portal','shared/student-portal-contracts'] e tsBuildInfoFile, e não altera nenhuma opção de compilação. Os mesmos arquivos são verificados duas vezes com as mesmas regras a cada npm run verify e no CI (validate-pull-request.yml:87). O include menor não isola o Portal, porque importações puxam qualquer arquivo; o isolamento é garantido pelo plugin browserBoundaryV1('student'). A única diferença é a extensão global de Window feita por src/features/gradebook/import/sheetjs-loader.ts:7-11, que no subconjunto não fica visível. Essa diferença continua coberta no deploy do Portal (deploy-student-portal.yml:85 → test:student-portal-postgres → build:student-portal, package.json:22 → tsc -b tsconfig.student-portal-ui.json). É uma validação redundante no PR (D5), de alguns segundos por execução fria.

**Correção necessária (passo a passo, linha a linha)**

package.json:19, ANTES: "typecheck": "tsc -b tsconfig.app.json tsconfig.server.json --pretty false && tsc -b tsconfig.student-portal.json --pretty false && tsc -b tsconfig.student-portal-ui.json --pretty false && tsc -b tsconfig.notas-onedrive-sync.json --pretty false && tsc -b tsconfig.public-demo.json --pretty false" → DEPOIS: "typecheck": "tsc -b tsconfig.app.json tsconfig.server.json --pretty false && tsc -b tsconfig.student-portal.json --pretty false && tsc -b tsconfig.notas-onedrive-sync.json --pretty false && tsc -b tsconfig.public-demo.json --pretty false". Manter tsconfig.student-portal-ui.json, que é usado por build:student-portal (package.json:22, executado no deploy do Portal) e por build:student-portal-ui (package.json:27). Validar: npm run typecheck e npm run verify. Um erro de tipo proposital em src/features/student-portal/ deve continuar falhando pelo projeto app, e o workflow deploy-student-portal deve continuar rodando o subconjunto.

**Ganho**

Cerca de 7 s a menos em cada verify/CI, sem perder cobertura de tipos.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: A redundância existe e a correção é segura, mas a afirmação de que o subconjunto 'não verifica nada' que o projeto app já não verifique está imprecisa. src/features/gradebook/import/sheetjs-loader.ts:7-11 tem `declare global { interface Window { XLSX?: ... } }`. No programa de tsconfig.app.json, essa extensão global fica visível para o código do Portal; no subconjunto student-portal-ui, não. Só o subconjunto pegaria código do Portal que dependesse de um global do ADM. Essa proteção, porém, continua no deploy: .github/workflows/deploy-student-portal.yml:85 roda npm run test:student-portal-postgres, que chama build:student-portal (package.json:22), que executa tsc -b tsconfig.student-portal-ui.json. Retirar o subconjunto do typecheck só move essa checagem rara do PR para o deploy. Os 7 s medidos não foram reproduzidos aqui, mas são plausíveis para ~1.087 arquivos em execução fria.

</details>

---

### ENX-029 · BAIXA · Os ensaios sintéticos supabase-reconciliation-trial e supabase-current-baseline-v1 não testam nenhum artefato do produto e mantêm uma base de catálogo congelada apresentada como 'atual'

| Campo | Valor |
|---|---|
| Local | [`scripts/ci/supabase-reconciliation-trial/run.mjs:1-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/supabase-reconciliation-trial/run.mjs#L1-L20) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C05 |
| Outros locais | [`scripts/ci/supabase-reconciliation-trial/candidate.sql:1-7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/supabase-reconciliation-trial/candidate.sql#L1-L7)<br>[`scripts/ci/supabase-current-baseline-v1/run.mjs:1-367`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/supabase-current-baseline-v1/run.mjs#L1-L367)<br>[`scripts/ci/supabase-current-baseline-v1/incremental.sql:1-2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/supabase-current-baseline-v1/incremental.sql#L1-L2)<br>[`.github/workflows/supabase-reconciliation-trial.yml`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/supabase-reconciliation-trial.yml)<br>[`.github/workflows/supabase-current-baseline-v1.yml`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/supabase-current-baseline-v1.yml)<br>[`docs/infra/supabase-current-baseline-v1/`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1)<br>[`docs/infra/supabase-reconciliation/SYNTHETIC_TRIAL.md:3`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/SYNTHETIC_TRIAL.md#L3) |

**Evidência**

`````js
scripts/ci/supabase-reconciliation-trial/candidate.sql:1-3: "-- Synthetic fixture only. Never a production migration. CREATE TABLE trial_private.cache_probe (...)"; run.mjs:13-16 monta um ledger de 54 pares inventados ('synthetic_' + n).
scripts/ci/supabase-current-baseline-v1/incremental.sql:1-2: "-- Synthetic incremental experiment; not approved for any live database. ALTER TABLE student_portal.seal_count_cache_v1 ADD COLUMN baseline_trial_marker ..."
Os dois workflows só disparam por mudança nos próprios arquivos (.github/workflows/supabase-reconciliation-trial.yml:4-8; supabase-current-baseline-v1.yml:4-9). A base docs/infra/supabase-current-baseline-v1 (1,2 MB; README: 'após PR #1273') não contém school_calendar_v1, reconciliation_birth_v1 nem prune_publication_source_v1 (grep -c = 0), objetos que existem em produção. Nenhum teste ou código consome esses diretórios (Grep só encontra os próprios workflows e docs).
`````

**Problema**

Os dois ensaios testam um mecanismo de aplicação de migrations (#1273/#1274) que não existe no produto. supabase-reconciliation-trial aplica um candidato fictício (candidate.sql:1-7: 'Synthetic fixture only. Never a production migration') sobre um ledger de 54 pares inventados (run.mjs:13-16). supabase-current-baseline-v1 reconstrói docs/infra/supabase-current-baseline-v1 (baseline.sql de 280 KB, snapshot.json de 840 KB) e aplica uma coluna sintética (incremental.sql:1-2). Os workflows só disparam quando os próprios arquivos mudam (.github/workflows/supabase-reconciliation-trial.yml:4-8; supabase-current-baseline-v1.yml:4-9), então não protegem nenhuma entrega. O README da base (docs/infra/supabase-current-baseline-v1/README.md:3) diz que ela é 'uma fotografia atual' do banco após o PR #1273, mas ela não contém objetos que existem hoje em produção (school_calendar_v1, reconciliation_birth_v1, prune_publication_source_v1: zero ocorrências). Quem a consultar pode tomá-la como retrato vigente. Nenhum teste, script de package.json ou código lê esses diretórios (Grep encontra só os próprios workflows e docs). É uma bateria sintética sem consumidor, contra AGENTS.md:34. O custo de CI hoje é nulo; o ganho é remover dois workflows, dois runners e um snapshot que engana.

**Correção necessária (passo a passo, linha a linha)**

1) Confirmar, sem alterar regras, que os jobs 'Synthetic reconciliation PostgreSQL 17.6' e 'Current baseline PostgreSQL 17.6 reconstruction' não são checks obrigatórios. Pelo filtro de paths, só rodam quando os próprios arquivos mudam.
2) Apagar .github/workflows/supabase-reconciliation-trial.yml, .github/workflows/supabase-current-baseline-v1.yml, scripts/ci/supabase-reconciliation-trial/ (run.mjs, candidate.sql) e scripts/ci/supabase-current-baseline-v1/ (run.mjs, incremental.sql).
3) docs/infra/supabase-current-baseline-v1/: mover para docs/infra/history/supabase-baseline-pr1273/, preferível por rastreabilidade, ou apagar. Em qualquer caso, trocar 'É uma fotografia atual' (README.md:3) por 'Fotografia de outubro/2026 (após PR #1273), sem uso operacional; não representa o banco atual'.
4) docs/infra/supabase-reconciliation/SYNTHETIC_TRIAL.md:3 e :9: registrar que o ensaio e o workflow foram retirados. REPORT.md, APPROVAL_PLAN.md, VALIDATION.md, migration-map.json e review-evidence.json continuam como registro de proveniência das 54 versões e 11 lacunas.
5) Validar: npm run lint (os .mjs saem do lint) e Grep por 'supabase-reconciliation-trial' e 'supabase-current-baseline-v1' fora de docs/history, sem resultados. Nenhum teste referencia esses workflows (os testes que leem .github/workflows citam só deploy-cloudflare-pages, deploy-student-portal, cloudflare-on-demand e validate-pull-request).

**Ganho**

Remove dois workflows e cerca de 1,4 MB de artefatos sintéticos sem consumidor. O repositório fica mais simples, e ninguém toma o snapshot congelado como retrato atual do banco.

**Risco / cuidados da correção**

Baixo: nenhum código de produto ou teste depende desses arquivos.

<details><summary>Notas da verificação</summary>

Verificador: O achado procede: os dois ensaios testam só SQL sintético (candidate.sql:1-7, incremental.sql:1-2, ledger inventado em run.mjs:13-16), os workflows só disparam pelos próprios arquivos, nenhum código ou teste usa esses diretórios (Grep), e a base congelada não tem objetos atuais (grep -c = 0 para school_calendar_v1, reconciliation_birth_v1 e prune_publication_source_v1). Três correções: a regra citada está em AGENTS.md:34, não :37. O custo de CI hoje é nulo, porque os workflows não rodam em PRs comuns, então o ganho é de clareza e manutenção. E apagar os arquivos não reduz o tamanho do clone, já que o histórico do Git mantém os 1,4 MB. Há ainda um ponto a mais a favor: o README da base se apresenta como 'fotografia atual', o que hoje engana.

</details>

---

### ENX-030 · BAIXA · cloudflare-operator-v1: envelope repetido 5 vezes, writeFile 3 vezes, guarda inalcançável e dois leitores REST com estados divergentes

| Campo | Valor |
|---|---|
| Local | [`scripts/cloudflare-operator-v1.ts:438-504`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L438-L504) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C06 |
| Outros locais | [`scripts/cloudflare-operator-v1.ts:84-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L84-L88)<br>[`scripts/cloudflare-operator-v1.ts:115-163`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L115-L163)<br>[`scripts/cloudflare-operator-v1.ts:196-228`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L196-L228)<br>[`scripts/cloudflare-operator-v1.ts:526-577`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L526-L577)<br>[`docs/infra/CLOUDFLARE_OPERATOR.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/CLOUDFLARE_OPERATOR.md) (seção 'Sanitized states') |

**Evidência**

`````ts
diagnoseCloudflarePortalHyperdriveV1 repete `contractVersion: 1, operation: 'portal-hyperdrive', checkedAt: now.toISOString(),` nas linhas 449-453, 464-469, 472-477, 486-490 e 493-503.
main repete `await writeFile(output, JSON.stringify(result, null, 2) + '\n', { encoding: 'utf8', mode: 0o600 });` em 535-538, 548-551 e 565-568.
:202 `if (!accountId || !token) return { state: 'credential-missing', body: null };` é inalcançável: os dois chamadores já validaram a conta (262 e 392, que lança se não houver 32 hex) e retornaram cedo sem token (264 e 394).
restProbeV1 (115-138) e readRestResourceV1 (140-163) são o mesmo fetch. Diferem em dois pontos: um 200 com JSON inválido vira 'accessible' no primeiro (`if (body?.success === false) return 'inconclusive'; return 'accessible';`) e 'inconclusive' no segundo; e stateForStatusV1 (84-88) mapeia 400 e 404 para 'unavailable', enquanto o doc define unavailable como 'transport, rate limit or provider availability'.
`````

**Problema**

Há repetição mecânica e divergência de semântica no operador.
(a) diagnoseCloudflarePortalHyperdriveV1 repete `contractVersion: 1, operation: 'portal-hyperdrive', checkedAt: now.toISOString(),` em 5 retornos (449-453, 464-469, 472-477, 486-490, 493-503). Mudar o contrato em um só lugar fica sujeito a esquecimentos.
(b) O main repete `await writeFile(output, JSON.stringify(result, null, 2) + '\n', { encoding: 'utf8', mode: 0o600 });` em 535-538, 548-551 e 565-568.
(c) graphqlV1:202 `if (!accountId || !token) return { state: 'credential-missing', body: null };` é inalcançável: os dois chamadores já executaram validateAccountV1 (262 e 392, que lança sem 32 hex) e retornaram cedo sem token (264 e 394).
(d) restProbeV1 (115-138) e readRestResourceV1 (140-163) fazem o mesmo GET com regras diferentes. Na sonda de capacidade, um 200 sem JSON válido vira 'accessible' (`if (body?.success === false) return 'inconclusive'; return 'accessible';`), e um 404 vira 'unavailable' via stateForStatusV1 (84-88), que também manda 400 e outros 4xx para 'unavailable'. docs/infra/CLOUDFLARE_OPERATOR.md ('Sanitized states') define 'unavailable' como 'transport, rate limit or provider availability' e 'inconclusive' como 'the provider responded but did not prove the expected structure'.
(e) Os três leitores chamam `await response.body?.cancel()` sem catch (129, 154, 217). Se o cancel falhar, a exceção cai no catch externo e troca um 401/403/404 já provado por 'unavailable'. O inventário evita isso explicitamente (cloudflare-rate-limit-inventory-v1.ts:95-96).

**Correção necessária (passo a passo, linha a linha)**

1) Linhas 438-504. Criar um construtor local de envelope.
ANTES (trecho): `if (!input.token) { return { contractVersion: 1, operation: 'portal-hyperdrive', checkedAt: now.toISOString(), hyperdrive: { state: 'credential-missing' } }; }` (mais 4 blocos iguais)
DEPOIS:
```ts
  const envelope = (
    hyperdrive: CloudflarePortalHyperdriveResultV1['hyperdrive'],
  ): CloudflarePortalHyperdriveResultV1 => ({
    contractVersion: 1,
    operation: 'portal-hyperdrive',
    checkedAt: now.toISOString(),
    hyperdrive,
  });
  if (!input.token) return envelope({ state: 'credential-missing' });
  ...
  if (read.state === 'not-found') return envelope({ state: 'not-found', present: false });
  if (read.state !== 'accessible' || !read.body) return envelope({ state: read.state });
  ...
  if (!config || typeof cacheDisabled !== 'boolean' || originConnections === null)
    return envelope({ state: 'inconclusive' });
  return envelope({ state: 'accessible', present: true, cacheDisabled, originConnections });
```
2) Linhas 526-577. Calcular `result` e `summary` em cada ramo do if/else e chamar `writeFile(output, JSON.stringify(result, null, 2) + '\n', { encoding: 'utf8', mode: 0o600 })` e `console.log(JSON.stringify(summary))` uma única vez ao final.
3) Linha 202: remover a guarda.
4) Linhas 115-138 e 140-163: manter um único leitor e escrever a sonda sobre ele.
```ts
async function restProbeV1(url: string, token: string, fetcher: Fetcher): Promise<CloudflareCapabilityStateV1> {
  const { state } = await readRestResourceV1(url, token, fetcher);
  return state === 'not-found' ? 'inconclusive' : state;
}
```
Em readRestResourceV1:154 (e em graphqlV1:217), trocar `await response.body?.cancel();` por `await response.body?.cancel().catch(() => undefined);`. Em stateForStatusV1:87, trocar `return status >= 200 && status < 300 ? 'accessible' : 'unavailable';` por `return status >= 200 && status < 300 ? 'accessible' : 'inconclusive';`, deixando 429 e 5xx como 'unavailable' na linha 86, conforme a documentação. Efeito: 200 sem JSON válido e 400/404 na sonda passam a 'inconclusive'. Se o achado 8 for aplicado, o inventário herda essa classificação pelo import de resourceStateForStatusV1 (sempre com complete=false).
5) tests/cloudflare-operator-v1.test.ts: os casos existentes (72-78: workers 200, pages 403, hyperdrive 500, zones success:false; GraphQL com errors; transporte; 404 do Hyperdrive na linha 272) mantêm as expectativas. Acrescentar: sonda com 404 → 'inconclusive'; sonda com 200 e corpo não-JSON → 'inconclusive'; resposta 403 cujo `body.cancel()` rejeita → continua 'permission-required'.
Validação: `npm test -- tests/cloudflare-operator-v1.test.ts tests/cloudflare-rate-limit-inventory-v1.test.ts`. O workflow (.github/workflows/cloudflare-on-demand.yml:186-291) não muda, porque os campos de saída são os mesmos.

**Ganho**

Cerca de 50 linhas a menos, um único leitor REST e estados coerentes com a documentação do operador.

**Risco / cuidados da correção**

Baixo: muda só a classificação de 400, 404 e 200 não-JSON na sonda, casos que hoje não têm teste nem consumidor automatizado.

<details><summary>Notas da verificação</summary>

Verificador: As afirmações técnicas procedem. O envelope `contractVersion/operation/checkedAt` aparece 5 vezes em diagnoseCloudflarePortalHyperdriveV1 (449-453, 464-469, 472-477, 486-490 e 493-503), não 4 como dizia o título. O writeFile se repete 3 vezes (535-538, 548-551, 565-568). A guarda da linha 202 é inalcançável: os dois chamadores validam a conta (262, 392) e retornam cedo sem token (264, 394). restProbeV1 e readRestResourceV1 são o mesmo fetch, com duas divergências: 200 sem JSON válido vira 'accessible' na sonda e 'inconclusive' no leitor, e 404 vira 'unavailable' na sonda, contra a definição do documento ('unavailable: transport, rate limit or provider availability'). Conferi tests/cloudflare-operator-v1.test.ts: os casos atuais (403, 500, success:false, erro GraphQL, transporte, 404 do Hyperdrive) continuam passando. Ajustes: corrigir a contagem no título e acrescentar `.catch(() => undefined)` ao cancel do leitor unificado. Hoje uma falha de cancel (129, 154, 217) cai no catch e troca um 401/403/404 já provado por 'unavailable', algo que o inventário já evita (linhas 95-96).

</details>

---

### ENX-031 · BAIXA · Inventário de rate limits recria constantes e helpers que o operador Cloudflare já tem

| Campo | Valor |
|---|---|
| Local | [`scripts/cloudflare-rate-limit-inventory-v1.ts:6-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-rate-limit-inventory-v1.ts#L6-L48) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C06 |
| Outros locais | [`scripts/cloudflare-operator-v1.ts:70-97`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L70-L97)<br>[`scripts/cloudflare-operator-v1.ts:249-251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L249-L251)<br>[`scripts/cloudflare-operator-v1.ts:303-316`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L303-L316)<br>[`scripts/cloudflare-operator-v1.ts:406-410`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L406-L410)<br>[`scripts/hyperdrive-production-v1.ts:4-12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/hyperdrive-production-v1.ts#L4-L12)<br>[`.github/workflows/cloudflare-on-demand.yml:6-12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/cloudflare-on-demand.yml#L6-L12) |

**Evidência**

`````ts
inventory:6-7 `const API = 'https://api.cloudflare.com/client/v4';\nconst PORTAL = 'student-portal-production';` e operator:70,72 `const API_BASE = 'https://api.cloudflare.com/client/v4';` e `const PORTAL_WORKER = 'student-portal-production';`
inventory:38-42 `function objectV1(...)` e operator:95-97 `function asObjectV1(...)` (idênticas)
inventory:44-48 `stateForStatusV1` (401/403→permission-required, 404→not-found, resto→unavailable), equivalente para status não-ok a operator:84-93 `resourceStateForStatusV1`
inventory:292-293 `if (!/^[a-f0-9]{32}$/u.test(input.accountId)) throw new Error('Invalid Cloudflare account selector');` e operator:71 e 249-251 `validateAccountV1`
Na mesma execução de /cloudflare portal, `/workers/scripts` é listado duas vezes: operator:406-410 e inventory:315. A presença do Portal é calculada duas vezes (operator:303-316 e inventory:334-341).
operator:74 `const PORTAL_HYPERDRIVE_ID = '46ac2fcb25ad4ad5b5662d536ccd968a';` repete scripts/hyperdrive-production-v1.ts:8, que já lê caching.disabled e origin_connection_limit da mesma config a cada deploy (hyperdrive-production-v1.ts:42-85).
`````

**Problema**

scripts/cloudflare-rate-limit-inventory-v1.ts já importa um tipo de cloudflare-operator-v1.ts (linha 4), mas recria localmente o que o operador já define:
- inventário:6-7 `const API = 'https://api.cloudflare.com/client/v4';` e `const PORTAL = 'student-portal-production';`, contra operador:70 e 72 (`API_BASE`, `PORTAL_WORKER`);
- inventário:38-42 `objectV1` contra operador:95-97 `asObjectV1` (mesmo resultado para qualquer entrada);
- inventário:44-48 `stateForStatusV1` (401/403 → permission-required, 404 → not-found, resto → unavailable), que equivale, para respostas não-ok, a operador:84-93 `resourceStateForStatusV1`;
- inventário:292-293 `if (!/^[a-f0-9]{32}$/u.test(input.accountId)) throw new Error('Invalid Cloudflare account selector');` contra operador:71 e 249-251 `validateAccountV1`, com a mesma mensagem.
Duas cópias tendem a divergir. Isso já aconteceu em parte: o operador lê corpos sem limite (readJsonV1, 107-113), enquanto o inventário limita a 2 MiB (12, 50-83). Uma mudança na base da API, no nome do Worker ou no mapeamento de estados precisa ser feita em dois lugares. Observação sem ação proposta: na operação 'portal', /workers/scripts é lido duas vezes, pelo operador (406-410) e pelo inventário (315), em processos separados. O ID do Hyperdrive repetido (operador:74, hyperdrive-production-v1.ts:8, wrangler.student-portal.jsonc:54 e documentação) não deve ser resolvido importando hyperdrive-production-v1.ts no operador, porque esse módulo contém um PATCH (applyHyperdrivePatchV1) e quebraria a fronteira somente leitura do operador.

**Correção necessária (passo a passo, linha a linha)**

1) scripts/cloudflare-operator-v1.ts: acrescentar `export` em `API_BASE` (70), `PORTAL_WORKER` (72), `resourceStateForStatusV1` (90), `asObjectV1` (95) e `validateAccountV1` (249). Não há efeito colateral ao importar, porque o main está guardado em 526 por `import.meta.url === pathToFileURL(process.argv[1]).href`.
2) scripts/cloudflare-rate-limit-inventory-v1.ts:4. Ampliar o import existente.
ANTES: `import type { CloudflareResourceStateV1 } from './cloudflare-operator-v1.ts';`
DEPOIS: `import { API_BASE, PORTAL_WORKER, asObjectV1, resourceStateForStatusV1, validateAccountV1, type CloudflareResourceStateV1 } from './cloudflare-operator-v1.ts';`
Apagar as linhas 6-7 (API, PORTAL), 38-42 (objectV1) e 44-48 (stateForStatusV1). Trocar 292-293 por `validateAccountV1(input.accountId);`. Substituir as referências encontradas por Grep: objectV1 em 78, 112, 115, 141, 191, 200, 203, 207, 232 e 236 → asObjectV1; PORTAL em 273, 276 e 334 → PORTAL_WORKER; API em 314 → API_BASE (a ocorrência da linha 202 é comentário); stateForStatusV1 em 97 → resourceStateForStatusV1. Se o achado 9 for aplicado antes (4xx restantes → 'inconclusive'), o inventário passa a classificar 400/405 como 'inconclusive' em vez de 'unavailable'. Nos dois casos o resultado continua complete=false via failV1, sem efeito no contrato.
3) Não mexer no ID do Hyperdrive nem importar scripts/hyperdrive-production-v1.ts no operador.
4) Testes: `npm test -- tests/cloudflare-operator-v1.test.ts tests/cloudflare-rate-limit-inventory-v1.test.ts`. As asserções não mudam, porque a mensagem 'Invalid Cloudflare account selector' é a mesma. Os dois arquivos já estão nos paths do PR em .github/workflows/cloudflare-on-demand.yml:6-12, sem mudança no workflow.

**Ganho**

Uma fonte para constantes e mapeamento de estado do operador Cloudflare, sem risco de os dois diagnósticos divergirem nem de o ID do Hyperdrive ficar desatualizado em um deles.

**Risco / cuidados da correção**

Baixo: só reorganiza imports. O contrato de saída é o mesmo.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação entre o inventário e o operador é real: API e PORTAL (inventário 6-7 contra operador 70, 72), objectV1 e asObjectV1 (equivalentes), stateForStatusV1 (equivalente a resourceStateForStatusV1 para status não-ok) e a validação de conta (292-293 contra 249-251). O inventário já importa um tipo do operador (linha 4), e o main do operador está guardado por import.meta.url. Dois pontos precisam de ajuste. (1) A lista de Grep está incompleta: objectV1 também aparece na linha 236, e a ocorrência de 'API' na linha 202 é comentário, não código. (2) A sugestão de importar `configurations` de scripts/hyperdrive-production-v1.ts no operador não deve ser seguida. Esse módulo contém applyHyperdrivePatchV1, que faz PATCH; trazê-lo para o executor somente leitura enfraquece a fronteira declarada em docs/infra/CLOUDFLARE_OPERATOR.md ('The operator performs no mutable Cloudflare request'). Além disso, não elimina a duplicação, porque o ID continua em wrangler.student-portal.jsonc:54, no README do Worker e na própria documentação do operador. A leitura dupla de /workers/scripts acontece em dois processos de passos diferentes do workflow, e a correção não trata disso. Fica como observação.

</details>

---

### ENX-032 · BAIXA · operations-audit calcula requiredResourceAccess (e outros detalhes) que nenhum consumidor lê; o campo só é usado em teste

| Campo | Valor |
|---|---|
| Local | [`scripts/entra/operations-audit.ts:689-702`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/operations-audit.ts#L689-L702) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C06 |
| Outros locais | [`scripts/entra/operations-audit.ts:26-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/operations-audit.ts#L26-L29)<br>[`scripts/entra/operations-audit.ts:41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/operations-audit.ts#L41)<br>[`scripts/entra/operations-audit.ts:101-104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/operations-audit.ts#L101-L104)<br>[`scripts/entra/operations-audit.ts:660`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/operations-audit.ts#L660)<br>[`scripts/entra/operations-audit.ts:738`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/operations-audit.ts#L738)<br>[`tests/entra/operations-audit.test.ts:106-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/entra/operations-audit.test.ts#L106-L111)<br>[`tests/entra/operations-audit.test.ts:227`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/entra/operations-audit.test.ts#L227)<br>[`docs/infra/ENTRA_OPERATIONS_OIDC.md:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/ENTRA_OPERATIONS_OIDC.md#L30)<br>[`.github/workflows/entra-operations-audit.yml:125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-operations-audit.yml#L125) |

**Evidência**

`````ts
operations-audit.ts:689-702 `requiredResourceAccess: (app.requiredResourceAccess ?? []).flatMap((entry) => entry.resourceAppId ? [{ resourceAppId: entry.resourceAppId, resourceAccess: ... }] : [], ),`
:738 `'requiredResourceAccess',` no $select. Tipos em :26-29, :41 e :101-104.
As funções de drift (279-436) não leem o campo. O workflow (.github/workflows/entra-operations-audit.yml:125) faz `trap 'rm -f ... entra-operations-audit.json' EXIT` e o resumo (145-162) lê só contagens.
Único leitor: tests/entra/operations-audit.test.ts:227 `expect(result.applications.web.requiredResourceAccess[0]?.resourceAccess[0]?.type).toBe('Role');`
:660 `delegatedGrants: EntraDelegatedGrants = [],`: o default nunca é usado, porque o único chamador (777-782) sempre passa o argumento.
`````

**Problema**

O auditor pede ao Graph, sanitiza e tipa requiredResourceAccess, mas o JSON é apagado ao fim do job e o drift compara só as atribuições concedidas (appRoleAssignments). O campo é código de produção usado só por teste (C2): aumenta a superfície do contrato e a manutenção sem produzir verificação. O parâmetro default em sanitizeApplication também é inalcançável.

**Correção necessária (passo a passo, linha a linha)**

Remoção, já que nenhum consumidor existe. Referências encontradas por Grep:
1) scripts/entra/operations-audit.ts: apagar `type RequiredResourceAccess` (26-29), `requiredResourceAccess?: RequiredResourceAccess[];` (41), o campo no tipo EntraApplicationAudit (101-104), o bloco de sanitização (689-702) e `'requiredResourceAccess',` no select (738). Na linha 660, trocar `delegatedGrants: EntraDelegatedGrants = [],` por `delegatedGrants: EntraDelegatedGrants,`.
2) tests/entra/operations-audit.test.ts: remover a fixture das linhas 106-111 e a asserção da linha 227.
3) docs/infra/ENTRA_OPERATIONS_OIDC.md:30: retirar o item '`requiredResourceAccess`;' da lista 'A saída sanitizada contém'.
Alternativa, se o responsável quiser detectar drift de manifesto: usar o campo numa nova regra em applicationDrift. Isso amplia o baseline e pede issue própria.
Validação: `npx vitest run tests/entra/operations-audit.test.ts` e `npm run typecheck` (ou o verify do CI). Depois, executar o workflow 'Entra Operations audit' na main e conferir que o resumo não muda.

**Ganho**

Menos código, uma consulta Graph menor e um contrato de saída sem campos que ninguém lê.

**Risco / cuidados da correção**

Muito baixo: o campo não é lido pelo workflow nem pelo drift.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado por Grep. requiredResourceAccess só aparece em operations-audit.ts:41, 101, 689 e 738, em tests/entra/operations-audit.test.ts:106 e 227 e em docs/infra/ENTRA_OPERATIONS_OIDC.md:30. As regras de drift não leem o campo. O workflow apaga o JSON no trap (entra-operations-audit.yml:125), não faz upload de artefato, e o jq e o resumo (127-162) não usam o campo. O default `delegatedGrants: EntraDelegatedGrants = []` (660) é inalcançável, porque o único chamador (777-782) sempre passa o argumento. A remoção é segura, as linhas citadas estão corretas e o ganho é pequeno, compatível com severidade baixa.

</details>

---

### ENX-033 · BAIXA · Validador devolve target, slot e credentialKeyId só como eco da entrada, e o workflow confere esse eco

| Campo | Valor |
|---|---|
| Local | [`scripts/entra/validate-runtime-credential.ts:155-222`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/validate-runtime-credential.ts#L155-L222) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C06 |
| Outros locais | [`.github/workflows/entra-maintenance.yml:395`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L395)<br>[`.github/workflows/entra-maintenance.yml:408`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L408)<br>[`.github/workflows/entra-maintenance.yml:432`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L432)<br>[`scripts/entra/maintenance-plan.ts:80-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-plan.ts#L80-L86)<br>[`scripts/entra/maintenance-plan.ts:315-326`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-plan.ts#L315-L326)<br>[`.github/workflows/entra-maintenance.yml:161-167`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L161-L167) |

**Evidência**

`````ts
scripts/entra/validate-runtime-credential.ts:162 `}): Promise<{ status: 'ok'; target: Target; slot: Slot; credentialKeyId: string }> {`
:217-222 `return { status: 'ok', target: input.target, slot: input.slot, credentialKeyId: credential.keyId };`
:229-230 `target: target(process.env.ROTATION_TARGET ?? ''),\n    slot: slot(process.env.ROTATION_SLOT ?? ''),`
.github/workflows/entra-maintenance.yml:395 `KEY_ID="$graph_key_id"` (grava o keyId no credential.json) e :432 `'.status == "ok" and .target == $target and .slot == $slot and .credentialKeyId == $key'`
`````

**Problema**

target e slot não participam da validação: só voltam na saída. credentialKeyId é lido do mesmo credential.json que o workflow acabou de gravar com KEY_ID=$graph_key_id. Assim, o jq da linha 432 compara o workflow com ele mesmo e nunca falha quando status é 'ok'. A prova real é a emissão do token pelo Entra com o x5t do certificado novo. O resto é cerimônia: duas funções (target e slot, linhas 40-48), dois tipos e duas variáveis de ambiente que não acrescentam garantia e dão a impressão de uma verificação 'exata' que não acontece. O mesmo padrão aparece em maintenance-plan.ts:80,85 e 316-323 (`status: 'ready'` e `applicationPermissions: ['Application.ReadWrite.OwnedBy']` são constantes), conferidos pelo jq do dry-run (workflow 161-167). Esse jq nunca falha quando o script sai com código 0.

**Correção necessária (passo a passo, linha a linha)**

1) scripts/entra/validate-runtime-credential.ts: remover `type Target`, `type Slot` (6-7) e as funções target e slot (40-48). Tirar `target` e `slot` da entrada (156-157). Trocar o retorno.
ANTES: `}): Promise<{ status: 'ok'; target: Target; slot: Slot; credentialKeyId: string }> {` … `return { status: 'ok', target: input.target, slot: input.slot, credentialKeyId: credential.keyId };`
DEPOIS: `}): Promise<{ status: 'ok' }> {` … `return { status: 'ok' };`
Em main (228-234), apagar as linhas de target e slot.
2) .github/workflows/entra-maintenance.yml:408: deixar de passar ROTATION_TARGET e ROTATION_SLOT ao validador. Linha 432: trocar por `jq -e '.status == "ok"' "$RUNNER_TEMP/validation.json" >/dev/null`.
3) tests/entra/validate-runtime-credential.test.ts:45-58 e 69-82: remover target e slot das chamadas e esperar `{ status: 'ok' }`. Referências de credentialKeyId encontradas por Grep: validate-runtime-credential.ts:162 e 221, workflow:432, testes:57 e 81.
4) Opcional: no dry-run (workflow 161-167), manter só as checagens não garantidas pelo script, ou nenhuma, já que o próprio script falha fechado.
Validação: `npx vitest run tests/entra/validate-runtime-credential.test.ts` e o job validate-definition.

**Ganho**

Menos código e menos variáveis de ambiente, sem verificação aparente que não verifica nada. Fica claro que a prova vem do token emitido pelo Entra.

**Risco / cuidados da correção**

Baixo: o comportamento de aprovação e reprovação não muda.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. target e slot só são validados e devolvidos como eco (40-48, 156-157, 217-222); não entram na prova. credentialKeyId sai do mesmo credential.json que o workflow acabou de gravar com KEY_ID="$graph_key_id" (entra-maintenance.yml:395-403 e 408). O jq da linha 432 compara o workflow consigo mesmo. Além disso, `validated=true` só ocorre com código de saída 0, que implica status 'ok', e validation.json é apagado logo depois (446). Grep de credentialKeyId: só validate-runtime-credential.ts:162/221, workflow:432 e testes:57/81; nenhuma documentação. O mesmo vale para o jq do dry-run sobre `status == "ready"` e `applicationPermissions`, constantes em maintenance-plan.ts:317-323 e garantidas por proveMinimalPermission. A correção é segura, mantém o comportamento de aprovação e reprovação e a severidade baixa é justa.

</details>

---

### ENX-034 · BAIXA · Comparador de Workers W0/W1/W2 (903 linhas) não executa na main: depende de arquivos e APIs removidos

| Campo | Valor |
|---|---|
| Local | [`scripts/gradebook/benchmark-workbook-workers-v1.mjs:1-903`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/benchmark-workbook-workers-v1.mjs#L1-L903) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C07 |
| Outros locais | [`scripts/gradebook/reader-comparison-v1.mjs:1-398`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/reader-comparison-v1.mjs#L1-L398)<br>[`docs/gradebook/IMPORT_PERFORMANCE_V11.md:727-742`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/IMPORT_PERFORMANCE_V11.md#L727-L742)<br>[`.sonarcloud.properties:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.sonarcloud.properties#L8) |

**Evidência**

`````js
Linhas 510-519: `// Rejected product candidate remains reproducible in its measured commit, not enabled on main.` seguido de `if (!(await stat(join(root, 'src/features/gradebook/import/workbook-worker-client-v1.ts')).catch(() => null))) { throw new Error('W1/W2 were rejected. Reproduce in an isolated checkout of feddac782ebf3ccf3e84ac4af7db0ebbf42f8547; ...'); }`. O arquivo `workbook-worker-client-v1.ts` não existe (ls confirmou). As linhas 522-529 leem `src/features/gradebook/import/sheetjs-source-v1.ts` e `public/vendor/sheetjs/0.20.3/xlsx.full.min.js.txt`, que também não existem. As linhas 335-347 usam as opções `localExecutor` e `onLocalTiming` de `importWorkbookBatch`; um Grep em src/ e shared/ não encontra nenhuma das duas. A linha 574 exporta `WorkbookWorkerClientV1` de um módulo inexistente.
`````

**Problema**

Todo o arquivo é inalcançável na main. Qualquer execução, inclusive com `--check-only` (linha 841), lança o erro da linha 516 antes de qualquer outro trabalho. Quando a reprodução é feita no checkout isolado do SHA candidato, como manda a própria mensagem e docs/gradebook/IMPORT_PERFORMANCE_V11.md:736-739, usa-se a cópia que já existe naquele commit. Por isso a cópia na main não serve para nada. Ainda assim, ela entra em `sonar.sources=...scripts...` (.sonarcloud.properties) e no ESLint/Prettier do repositório. Segundo IMPORT_PERFORMANCE_V11.md:727-733, esse arquivo já bloqueou um Quality Gate (S4036). É manutenção de um laboratório de candidato rejeitado, o que contraria a orientação do AGENTS.md de evitar 'versões paralelas, massas ou baterias sintéticas extensas'.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar scripts/gradebook/benchmark-workbook-workers-v1.mjs. Ele não tem importadores; um Grep pelo nome só acha a própria linha 565 (auto-hash) e docs/gradebook/IMPORT_PERFORMANCE_V11.md:738. 2) Atualizar IMPORT_PERFORMANCE_V11.md:736-742. ANTES: 'Node 22 `scripts/gradebook/benchmark-workbook-workers-v1.mjs`; abrir o endereço loopback'. DEPOIS: 'Node 22 `scripts/gradebook/benchmark-workbook-workers-v1.mjs` do próprio commit feddac78 (o arquivo não existe mais na main); abrir o endereço loopback'. A frase 'A árvore final informa a rejeição se esse comparador for chamado sem os arquivos candidatos' deve ser removida. 3) Esse arquivo é um dos dois importadores de scripts/gradebook/reader-comparison-v1.mjs (linhas 7-13 e 586). Remova-o junto com o achado do laboratório S0/S1/D1, ou confira que benchmark-workbook-reader-v1.mjs continua sendo o único importador. 4) Validar com `npm run lint` e `npm run format:check` (deixam de analisar o arquivo) e com o Grep `benchmark-workbook-workers` sem ocorrências fora dos docs.

**Ganho**

Remove 903 linhas sem execução possível na main e um ponto já conhecido de falha do Quality Gate do Sonar, sem afetar o produto nem a reprodutibilidade, que continua garantida pelo commit candidato.

**Risco / cuidados da correção**

Nenhum para o produto: o arquivo não é importado nem executado por CI, scripts npm ou workflows.

<details><summary>Notas da verificação</summary>

Verificador: Verificado em f0b1f6c. As linhas 510-519 lançam `W1/W2 were rejected...` no carregamento do módulo, porque `src/features/gradebook/import/workbook-worker-client-v1.ts` não existe (o diretório tem só os arquivos do importador S0). Essa verificação roda antes da leitura de `--check-only` (linha 841), então nenhuma execução passa dela. Também não existem `sheetjs-source-v1.ts` nem `public/vendor/` (linhas 522-529). As opções `localExecutor` e `onLocalTiming` (335-347) não aparecem em src/, shared/ nem server/. O arquivo não tem importadores: o Grep pelo nome acha só a linha 565 (auto-hash) e docs/gradebook/IMPORT_PERFORMANCE_V11.md:738. A própria documentação (736-742) manda reproduzir 'em checkout isolado do SHA candidato', onde a cópia daquele commit existe; a cópia da main só serve para lançar o erro. O histórico de S4036 está em IMPORT_PERFORMANCE_V11.md:727-732. O arquivo entra em `sonar.sources` (`scripts`, .sonarcloud.properties:8), no ESLint (regra para `**/*.mjs`) e no Prettier (`format:check`). A correção está completa: o arquivo é um dos dois importadores de reader-comparison-v1.mjs (linhas 7-13 e 586), o que foi tratado em conjunto com o achado 2. Nenhum teste, workflow ou script npm o referencia. Severidade baixa é justa.

</details>

---

### ENX-035 · BAIXA · Laboratório dos candidatos rejeitados S1/D1 e escola-ref1 continua na main, e o teste do patch rejeitado roda em todo npm test

| Campo | Valor |
|---|---|
| Local | [`scripts/gradebook/patch-sheetjs-reference-v1.mjs:1-67`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/patch-sheetjs-reference-v1.mjs#L1-L67) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C07 |
| Outros locais | [`scripts/gradebook/benchmark-workbook-reader-v1.mjs:1-188`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/benchmark-workbook-reader-v1.mjs#L1-L188)<br>[`scripts/gradebook/reader-comparison-v1.mjs:1-398`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/reader-comparison-v1.mjs#L1-L398)<br>[`scripts/gradebook/patch-sheetjs-reference-v1.d.mts:1-12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/patch-sheetjs-reference-v1.d.mts#L1-L12)<br>[`tests/gradebook/import/sheetjs-reference-copy-v1.test.ts:1-566`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/sheetjs-reference-copy-v1.test.ts#L1-L566)<br>[`tests/gradebook/fixtures/reader-candidate-v1.ts:24`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/fixtures/reader-candidate-v1.ts#L24)<br>[`tests/gradebook/import/workbook-reader-equivalence-v1.test.ts:17-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/workbook-reader-equivalence-v1.test.ts#L17-L20)<br>[`docs/gradebook/IMPORT_PERFORMANCE_V11.md:409-489`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/IMPORT_PERFORMANCE_V11.md#L409-L489)<br>[`docs/gradebook/IMPORT_PERFORMANCE_V11.md:918-919`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/IMPORT_PERFORMANCE_V11.md#L918-L919) |

**Evidência**

`````js
patch-sheetjs-reference-v1.mjs:8-9: `// Rejected candidate: reproduction only, never emitted into the site's public assets.` e `export const ARTIFACT_PATH = 'node_modules/.cache/gradebook-reader-v1/xlsx.escola-ref1.min.js';`. Linha 50: `const input = await readFile('node_modules/.cache/gradebook-reader-v1/sheetjs-0.20.3.js');`, arquivo que nenhum script do repositório cria mais; um Grep por `sheetjs-0.20.3.js` só acha esta linha, porque o download foi retirado em 79d365e. Linha 5: `export const UPSTREAM_URL = ...` não é usado em lugar nenhum. O único consumidor é tests/gradebook/import/sheetjs-reference-copy-v1.test.ts (566 linhas), que entra no `vitest run` por vitest.config.ts:6 `include: ['tests/**/*.test.{ts,tsx}']`. Esse teste avalia o SheetJS completo duas vezes em VMs e grava pastas de trabalho em 3 formatos. reader-comparison-v1.mjs:376 `compareWorkbookReadersV1` e benchmark-workbook-reader-v1.mjs só medem S0×S1×D1: a linha 7 importa `../../tests/gradebook/fixtures/reader-candidate-v1.ts` e as linhas 12-14 usam o baseline `9f95387a...`, ausente em clones rasos (`git cat-file` falha). A decisão está em docs/gradebook/IMPORT_PERFORMANCE_V11.md:482-483 ('**Decisão final: manter S0 produtivo; D1 e S1 rejeitados para promoção.**') e 905-907 ('Resultado B: candidato implementado, medido e rejeitado; nenhuma aceleração adicional incorporada ao produto').
`````

**Problema**

Cerca de 665 linhas de scripts (benchmark-workbook-reader-v1.mjs 188, reader-comparison-v1.mjs 398, patch-sheetjs-reference-v1.mjs 67 e .d.mts 12), mais 566 linhas de teste, existem só para reproduzir candidatos que a decisão final rejeitou. O modo CLI do patch nem funciona num checkout limpo, porque lê um arquivo de cache que ninguém produz. O teste sheetjs-reference-copy-v1 consome tempo de CI em todo PR para validar bytes de uma derivada da biblioteca que nunca é publicada. Os scripts entram em sonar.sources, ESLint e Prettier. Um script em scripts/ ainda depende de fixture de teste (benchmark-workbook-reader-v1.mjs:7). As evidências e amostras já estão preservadas por link para o commit 3ed7bd10 (IMPORT_PERFORMANCE_V11.md:417, 921, 939).

**Correção necessária (passo a passo, linha a linha)**

1) Apagar scripts/gradebook/patch-sheetjs-reference-v1.mjs, scripts/gradebook/patch-sheetjs-reference-v1.d.mts e tests/gradebook/import/sheetjs-reference-copy-v1.test.ts. Esse teste é o único importador do patch (Grep `patch-sheetjs-reference-v1` só acha o teste e os docs). 2) Apagar scripts/gradebook/benchmark-workbook-reader-v1.mjs e scripts/gradebook/reader-comparison-v1.mjs. Os importadores de reader-comparison-v1 são apenas benchmark-workbook-reader-v1.mjs:138,145 e benchmark-workbook-workers-v1.mjs:7-13,586, este último já coberto pelo achado do comparador de Workers. 3) Em tests/gradebook/fixtures/reader-candidate-v1.ts:24, `adaptWorksheetConsumersV1` deixa de ter consumidor externo e pode perder o `export`. Mais adiante, numa tarefa [BN] própria, vale avaliar se workbook-reader-equivalence-v1.test.ts:17-20 e workbook-reader-real-codecs-v1.test.ts:20-24 devem testar o `readWorkbookData` produtivo em vez do bundle S1 rejeitado (hoje o primeiro testa só o candidato). 4) Docs: em IMPORT_PERFORMANCE_V11.md:409-413, 481-489 e 918-919, trocar os caminhos por 'disponível no commit <SHA atual> (removido da main)'. Isso também corrige a frase desatualizada 'download só quando ausente' (linha 485), que o script atual já não faz. 5) Validar: `npx vitest run tests/gradebook/import` (os testes restantes não importam os arquivos removidos), `npm run lint`, `npm run typecheck` (o .d.mts sai do tsconfig.server pelo include `scripts`) e o Grep por `reader-comparison-v1|patch-sheetjs-reference|benchmark-workbook-reader` sem ocorrências em código.

**Ganho**

Remove cerca de 1.230 linhas, entre scripts e teste, ligadas a candidatos rejeitados. Elimina um teste pesado do CI que não protege nada publicado e reduz a superfície analisada por Sonar e ESLint, sem tocar no importador homologado.

**Risco / cuidados da correção**

Baixo. Nenhum código de produção importa esses arquivos. A reprodução histórica continua possível pelo commit citado na documentação.

<details><summary>Notas da verificação</summary>

Verificador: Verificado em f0b1f6c. patch-sheetjs-reference-v1.mjs:50 lê `node_modules/.cache/gradebook-reader-v1/sheetjs-0.20.3.js`, que nenhum arquivo do repositório cria (o Grep acha só essa linha), então o modo CLI não funciona num checkout limpo. `UPSTREAM_URL` (linha 5) aparece só na declaração e no .d.mts. O cabeçalho gerado (linha 39) cita 'PROVENANCE.md and LICENSE', mas docs/gradebook/benchmarks/ já não existe na main. O único importador é tests/gradebook/import/sheetjs-reference-copy-v1.test.ts, que entra no `vitest run` (vitest.config.ts:6). No beforeAll (85-91) ele avalia o SheetJS inteiro duas vezes em VM, e nas linhas 466-566 compara original × derivada nos 3 formatos. Todas as asserções protegem a derivada rejeitada, que nunca é publicada. O pin do pacote instalado já é conferido por sha384 em tests/gradebook/fixtures/sheetjs-real-v1.ts:16-21, então apagar o teste não tira cobertura do produto. benchmark-workbook-reader-v1.mjs importa `adaptWorksheetConsumersV1` da fixture de teste (linha 7), usa o baseline 9f95387a (12-14) via `git show`, que falha no clone raso, e só compara S0 × S1. A decisão de rejeitar D1 e S1 está em IMPORT_PERFORMANCE_V11.md:482 e 905-907. Os importadores de reader-comparison-v1.mjs são só os dois benchmarks. A correção está correta: `reader-candidate-v1.ts` continua usado por workbook-reader-equivalence-v1.test.ts:8 e workbook-reader-real-codecs-v1.test.ts:7, por isso é mantido, e só o `export` de `adaptWorksheetConsumersV1` fica sem uso externo (a linha 69 o usa internamente). A frase desatualizada 'download só quando ausente' (IMPORT_PERFORMANCE_V11.md:485) foi confirmada. Severidade baixa é justa.

</details>

---

### ENX-036 · BAIXA · Ferramentas de uso único da limpeza do Sonar seguem em scripts/sonar com defeitos latentes e JSON de pares desatualizado

| Campo | Valor |
|---|---|
| Local | [`scripts/sonar/css-merge-duplicates.py:1-271`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/css-merge-duplicates.py#L1-L271) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C07 |
| Outros locais | [`scripts/sonar/css-static-disjoint.py:1-135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/css-static-disjoint.py#L1-L135)<br>[`scripts/sonar/css-disjoint-adm-v1.json:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/css-disjoint-adm-v1.json#L1)<br>[`scripts/sonar/repo_files.py:1-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/repo_files.py#L1-L17)<br>[`scripts/sonar/native-roles.mjs:1-128`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/native-roles.mjs#L1-L128)<br>[`scripts/sonar/readonly-props.mjs:1-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/readonly-props.mjs#L1-L50)<br>[`scripts/sonar/ternary-to-if.mjs:1-159`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/ternary-to-if.mjs#L1-L159)<br>[`docs/sonar-limpeza.md:37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/sonar-limpeza.md#L37)<br>[`docs/sonar-limpeza.md:60-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/sonar-limpeza.md#L60-L71)<br>[`.sonarcloud.properties:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.sonarcloud.properties#L8) |

**Evidência**

`````
Nenhum workflow, script npm ou teste usa scripts/sonar; o Grep `scripts/sonar` só acha docs/sonar-limpeza.md. As etapas atendidas por essas ferramentas estão marcadas como concluídas em docs/sonar-limpeza.md: linha 29 '4. [x] typescript:S6759' (readonly-props.mjs), linha 37 '7. [x] typescript:S6819 ... com scripts/sonar/native-roles.mjs', linha 40 '10. [x] typescript:S3358' (ternary-to-if.mjs) e linha 71 '#1341, S4666 zerado em todos os CSS' (css-merge-duplicates.py, css-static-disjoint.py e css-disjoint-adm-v1.json). As etapas ainda abertas (9 e 11: S4624, S8786, S6478, S107, S3776) não usam essas ferramentas. Do css-disjoint-adm-v1.json (77 KB, 1.390 pares), 15 dos 262 seletores já não existem em nenhum CSS do repositório (ex.: `.performance-stack__part--above`, `.performance-ranking__position`, `.breadcrumbs__link`, `.pa-list-columns`). readonly-props.mjs:45 grava o arquivo sempre (`writeFileSync(path, text)`), sem a opção `--write` que as ferramentas irmãs exigem (native-roles.mjs:16,126 e ternary-to-if.mjs:8,157), e lê o JSON como latin1 (linha 7). css-merge-duplicates.py:66 divide declarações por `;` sem considerar strings ou `url(data:...;base64,...)`.
`````

**Problema**

scripts/sonar reúne 6 ferramentas de refatoração de uso único, com cerca de 755 linhas: css-merge-duplicates.py (270), css-static-disjoint.py (134), repo_files.py (16), native-roles.mjs (127), readonly-props.mjs (49) e ternary-to-if.mjs (158). Junto vem css-disjoint-adm-v1.json, com 77 KB e 1.390 pares. Nenhum workflow, script npm ou teste as executa; o Grep `scripts/sonar` acha só os próprios arquivos e docs/sonar-limpeza.md. O trabalho que elas faziam já foi integrado: S6759 (etapa 4, linha 33), S6819 (etapa 7, linha 37), S3358 (etapa 10, linha 42) e S4666 zerado na #1341 (linhas 34 e 71). As partes ainda abertas das etapas 3 e 5 (`[~]`: regras mecânicas, S9423, S9440 e S7924) e as etapas 9 e 11 (S4624, S8786, S6478, S107 e S3776) não usam essas ferramentas. Mesmo assim, os arquivos continuam em `sonar.sources` (.sonarcloud.properties:8 inclui `scripts`), no ESLint (`**/*.mjs`) e no Prettier. O JSON de entrada do `--disjoint` (css-merge-duplicates.py:19-21) já não corresponde ao CSS atual: cerca de 15 dos 262 seletores não existem mais, como `.performance-stack__part--above`, `.performance-ranking__position`, `.breadcrumbs__link` e `.pa-list-columns`, porque o CSS morto citado na linha 71 do doc foi apagado depois. Reaproveitar essas ferramentas sem revisão traz risco: readonly-props.mjs:45 grava os arquivos sempre (`writeFileSync(path, text)`), sem a opção `--write` que as ferramentas irmãs exigem, e lê o JSON como latin1 (linha 7); css-merge-duplicates.py:66 divide declarações com `body.split(';')` sem considerar aspas nem `url(data:...;base64,...)`. A permanência das ferramentas foi uma escolha registrada (docs/sonar-limpeza.md:60, 'Ferramentas guardadas em scripts/sonar/'), então a remoção é uma decisão de limpeza do responsável. O histórico do git preserva o código.

**Correção necessária (passo a passo, linha a linha)**

Opção A (recomendada). 1) Apague scripts/sonar/css-merge-duplicates.py, css-static-disjoint.py, repo_files.py, native-roles.mjs, readonly-props.mjs, ternary-to-if.mjs e css-disjoint-adm-v1.json. Referências cruzadas: repo_files.py só é importado por css-merge-duplicates.py:11 e css-static-disjoint.py:10, e css-static-disjoint.py:20 chama css-merge-duplicates.py. Não há outros consumidores. 2) Atualize docs/sonar-limpeza.md nas linhas 37, 60, 62, 66 e 71: troque cada caminho `scripts/sonar/...` por '`scripts/sonar/...` no commit f0b1f6c (removido da main)'. Na linha 60, troque 'Ferramentas guardadas em `scripts/sonar/`' por 'Ferramentas disponíveis no commit f0b1f6c, `scripts/sonar/`'. 3) Valide com `npm run lint`, `npm run format:check` e o Grep `scripts/sonar` sem ocorrências fora de docs/sonar-limpeza.md. Na análise seguinte do Sonar, os arquivos somem de `scripts`. Opção B, se o responsável quiser manter as ferramentas para uma eventual regressão de S4666: (a) readonly-props.mjs:45, ANTES `writeFileSync(path, text);`, DEPOIS `if (process.argv.includes('--write')) writeFileSync(path, text);`. Na linha 7, troque `'latin1'` por `'utf8'` e atualize o comentário de uso da linha 2. (b) css-merge-duplicates.py:62-75: antes de dividir, separe as declarações com um varredor que ignore `;` dentro de aspas e de parênteses, em vez de `body.split(';')`. (c) Regere css-disjoint-adm-v1.json com css-static-disjoint.py sobre o CSS atual, ou retire os pares cujos seletores não existem mais. Valide rodando cada ferramenta sem `--write` sobre um CSS do repositório e confirmando que não há diff.

**Ganho**

Remove cerca de 760 linhas e 77 KB de artefatos de tarefas encerradas, reduz a superfície analisada pelo Sonar e evita reaproveitar ferramentas com defeitos latentes e dados desatualizados.

**Risco / cuidados da correção**

Nenhum para o produto. A única perda é a conveniência de reutilizar as ferramentas, recuperáveis pelo histórico.

<details><summary>Notas da verificação</summary>

Verificador: Os fatos centrais conferem. Nenhum workflow, script npm ou teste usa scripts/sonar; o Grep `scripts/sonar` acha só os próprios arquivos e docs/sonar-limpeza.md. readonly-props.mjs:45 grava sem `--write`, ao contrário de native-roles.mjs:16,126 e ternary-to-if.mjs:8,157, e a linha 7 lê o JSON como latin1. css-merge-duplicates.py:66 faz `body.split(';')` sem considerar aspas ou parênteses; o defeito é latente, porque hoje nenhum CSS tem `url(data:`. O JSON tem 1.390 pares e 262 seletores, e uma conferência por expressão regular encontrou cerca de 15 a 17 seletores ausentes de todos os CSS, entre eles `.performance-stack__part--above`, `.performance-ranking__position`, `.breadcrumbs__link` e `.pa-list-columns`. Dois ajustes no texto. (1) Não são só as etapas 9 e 11 que estão abertas: as etapas 3 e 5 estão marcadas `[~]` (docs/sonar-limpeza.md:29 e 34). As pendências delas (regras mecânicas; S9423, S9440 e S7924 de contraste) também não usam essas ferramentas, então a conclusão se mantém. (2) docs/sonar-limpeza.md:60 registra a escolha deliberada de guardar as ferramentas ('Ferramentas guardadas em scripts/sonar/'). Removê-las reverte uma escolha registrada e cabe ao responsável; o ganho é pequeno, de manutenção e superfície do Sonar. Severidade baixa é mantida.

</details>

---

### ENX-037 · BAIXA · Lançador PowerShell de PostgreSQL local da #1269 sem referência, preso a .codex/tmp e deixando cluster trust persistente em porta fixa

| Campo | Valor |
|---|---|
| Local | [`scripts/student-identity/run-local-postgres-v1.ps1:1-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/student-identity/run-local-postgres-v1.ps1#L1-L114) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C07 |
| Outros locais | [`.github/workflows/deploy-student-portal.yml:64-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-student-portal.yml#L64-L84)<br>[`.github/workflows/deploy-student-portal.yml:136-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-student-portal.yml#L136-L140)<br>[`tests/student-portal/admin/read-v2.postgres.ts:14-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/read-v2.postgres.ts#L14-L22) |

**Evidência**

`````
Linha 7: `[string]$ClusterDirectory = (Join-Path $env:USERPROFILE '.codex/tmp/reconciliation1269-postgres')`. Linhas 13-17 restringem o cluster a `.codex/tmp` com o nome `reconciliation1269-postgres`. Linha 56: `& $initdb -D $dataDirectory -U portal_test_admin --auth-local=trust --auth-host=trust ...`. Linha 98: `CREATE ROLE gradebook_test_admin LOGIN SUPERUSER`. O Grep por `run-local-postgres`, `reconciliation1269` e `.codex/tmp` não acha nenhuma referência fora do próprio arquivo: nada em docs, package.json, workflows ou testes. O CI já provisiona os mesmos bancos (`portal705_test` e `gradebook_recovery_ci`) com containers de serviço em .github/workflows/deploy-student-portal.yml:64-84 e 136-140.
`````

**Problema**

O script é uma ferramenta local, só para Windows (usa `initdb.exe` e `WindowsIdentity`, linhas 20-27), criada para a reconciliação #1269. O diretório padrão e a validação ficam presos à pasta temporária de outro agente: linha 7, `Join-Path $env:USERPROFILE '.codex/tmp/reconciliation1269-postgres'`, e linhas 13-17, que exigem esse nome abaixo de `.codex/tmp`. Nenhum doc, script npm, workflow ou teste o cita pelo nome; o Grep por `run-local-postgres-v1`, `reconciliation1269` e `.codex/tmp` só acha o próprio arquivo. tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md:70, 142 e 151 usa a mesma URL `postgres://portal_test_admin@127.0.0.1:55439/portal705_test`, mas registra uma rodada em Linux x64 (linhas 63-64), em que o .ps1 não roda. O CI já provisiona os mesmos bancos `portal705_test` e `gradebook_recovery_ci` com containers de serviço (.github/workflows/deploy-student-portal.yml:59-84 e 109-140). Para cluster local descartável, o padrão documentado e mantido é scripts/attendance/run-local-postgres-v2.ps1 (docs/attendance/README.md:139). A autenticação `trust` não é o problema: CI e v2 também a usam, sempre com dados sintéticos em loopback. A diferença é o ciclo de vida. Este v1 usa porta fixa 55439 (linha 6), não encerra nem apaga o cluster ao final (`Stop` é uma ação separada e as linhas 64-67 preservam os arquivos), e cria um segundo superusuário (`CREATE ROLE gradebook_test_admin LOGIN SUPERUSER`, linha 98) além do bootstrap `portal_test_admin` (linha 56). Assim, um servidor trust com superusuário pode ficar escutando em 127.0.0.1:55439 indefinidamente. O v2 usa porta aleatória (linha 53) e remove o cluster ao terminar (linha 88).

**Correção necessária (passo a passo, linha a linha)**

1) Apague scripts/student-identity/run-local-postgres-v1.ps1. Ele é o único arquivo de scripts/student-identity/, então a pasta também sai. Não há referências pelo nome a ajustar: o Grep por `run-local-postgres-v1|reconciliation1269|\.codex/tmp` só acha o próprio arquivo. 2) tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md não precisa mudar: é o registro histórico de uma rodada em Linux, que cita só a URL e não o script. 3) Não adote a alternativa de scram com arquivo de senha: ela divergiria do CI (`POSTGRES_HOST_AUTH_METHOD: trust`) e do lançador documentado v2, sem ganho real para bancos sintéticos em loopback. Se o responsável quiser um lançador Windows para as suítes `*.postgres.ts` do Portal e do Banco, a base deve ser o padrão do v2 (porta aleatória, cluster removido ao final e documentado em docs/), numa tarefa própria. Não mantenha este v1. 4) Validação: o Grep `run-local-postgres-v1` não deve achar nada; `npm run lint` e `npm run format:check` não são afetados, porque .ps1 não é analisado por eles; e os jobs `Portal native PostgreSQL and role isolation` e `Gradebook native PostgreSQL and contention` de deploy-student-portal.yml continuam iguais.

**Ganho**

Remove um utilitário órfão de 114 linhas preso a uma ferramenta externa, ou, se for mantido, elimina o superusuário sem senha e o torna descobrível.

**Risco / cuidados da correção**

Nenhum para o produto ou o CI. Na opção A, quem usa Windows passa a subir o PostgreSQL de teste manualmente ou via container.

<details><summary>Notas da verificação</summary>

Verificador: O script é órfão: o Grep por `run-local-postgres-v1`, `reconciliation1269` e `.codex/tmp` só acha o próprio arquivo. O padrão `.codex/tmp/reconciliation1269-postgres` (linhas 7 e 13-17) o prende à pasta temporária de outra ferramenta. A análise de segurança, porém, estava errada. Autenticação `trust` em loopback é o padrão do projeto para bancos descartáveis com dados sintéticos: o CI usa `POSTGRES_HOST_AUTH_METHOD: trust` nos mesmos bancos (deploy-student-portal.yml:59-68 e 109-120), e o lançador documentado scripts/attendance/run-local-postgres-v2.ps1:55 usa `--auth=trust` (docs/attendance/README.md:139). O superusuário sem senha já vem do `initdb -U portal_test_admin` (linha 56), não só da linha 98. O risco que é próprio deste arquivo é outro: porta fixa 55439 e cluster que continua rodando e é preservado ('Files were preserved', linha 67). O v2 usa porta aleatória (linha 53) e apaga o cluster ao terminar (linha 88). Por isso a Opção B do achado (scram e arquivo de senha) diverge do CI e do v2 sem ganho real e foi descartada. Também havia uma ligação implícita omitida: tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md:70, 142 e 151 usa a mesma URL `:55439/portal705_test`, mas essa rodada foi em Linux x64 (linhas 63-64). Como o .ps1 depende de `initdb.exe` e WindowsIdentity, ele não foi usado ali, e o documento não o cita. Severidade baixa mantida.

</details>

---

### ENX-038 · BAIXA · Proveniência do codec grava productionApproved: false fixo, embora o mesmo artefato seja publicado em produção

| Campo | Valor |
|---|---|
| Local | [`scripts/student-photos/codec-v1/build.sh:65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/student-photos/codec-v1/build.sh#L65) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C08 |
| Outros locais | [`tests/student-photos/codec-proof/verify.mjs:300`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/codec-proof/verify.mjs#L300)<br>[`scripts/student-photos/verify-codec-artifact-v1.mjs:49`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/student-photos/verify-codec-artifact-v1.mjs#L49) |

**Evidência**

`````bash
build.sh:65: `linearMemoryBytes: 33554432, productionApproved: false,`. tests/student-photos/codec-proof/verify.mjs:300 grava o mesmo `productionApproved: false` no proof. verify-codec-artifact-v1.mjs:49-50 só compara proof[key] com provenance[key] para todas as chaves, e o comentário da linha 25 diz "Verify the concrete artifact ... not a mutable approval flag". O codec.wasm desse diretório é importado em produção (server/student-photos/runtime-codec-v1.ts:2) e restaurado e verificado no deploy (.github/workflows/deploy-cloudflare-pages.yml:159 e 174).
`````

**Problema**

A flag é constante e não decide nada: nenhuma etapa a lê para aprovar ou bloquear. E é enganosa, porque declara "não aprovado para produção" num artefato que vai para produção a cada deploy. Quem audita a proveniência pode concluir que a foto em produção roda um codec não aprovado.

**Correção necessária (passo a passo, linha a linha)**

1. scripts/student-photos/codec-v1/build.sh:65: ANTES `linearMemoryBytes: 33554432, productionApproved: false,`; DEPOIS `linearMemoryBytes: 33554432,`.
2. tests/student-photos/codec-proof/verify.mjs:300: remover `productionApproved: false,`.
3. Nenhuma alteração em verify-codec-artifact-v1.mjs: o laço de 49-50 deixa de comparar a chave automaticamente.
4. Como build.sh entra no buildScriptSha256 (build.sh:64, conferido em verify-codec-artifact-v1.mjs:45-48), o próximo CI do PR reconstrói e gera novo provenance/proof. Não há artefato salvo a migrar.
Validação: o workflow 'Student photo codec proof' e o passo 'Verify codec provenance before bundling' de validate-pull-request.yml devem passar.

**Ganho**

Remove metadado constante e enganoso da trilha de proveniência.

**Risco / cuidados da correção**

Baixo. O artefato é regenerado a cada PR.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. build.sh:65 e verify.mjs:300 gravam `productionApproved: false` fixo. verify-codec-artifact-v1.mjs:49-50 só compara proof[key] com provenance[key], e nada lê a flag para aprovar ou bloquear. O comentário de 25 diz explicitamente que a verificação não depende de 'a mutable approval flag'. O codec.wasm validado é restaurado e embutido em produção (deploy-cloudflare-pages.yml:159 e 170-174; runtime-codec-v1.ts:2), então o metadado contradiz o uso real. É um resquício da fase de prova isolada (docs/student-photos/WEBP_CODEC_PROOF_V1.md:7-11). Removê-lo da proveniência é neutro: não afirma aprovação, apenas deixa de afirmar uma não aprovação inexistente. Como build.sh entra no buildScriptSha256, o CI do PR (validate-pull-request.yml:49-52 e 138-148) reconstrói e verifica o artefato. O ganho é pequeno e a severidade baixa é adequada.

</details>

---

### ENX-039 · BAIXA · Exports sem consumidor, reexport não usado e comentário desatualizado sobre o intervalo do Coletor

| Campo | Valor |
|---|---|
| Local | [`server/attendance/agenda-quiet-v2.ts:11-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/agenda-quiet-v2.ts#L11-L17) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C08 |
| Outros locais | [`server/attendance/service-v2.ts:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L52)<br>[`server/attendance/service-v2.ts:696`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L696)<br>[`server/attendance/service-v2.ts:415`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L415) |

**Evidência**

`````ts
agenda-quiet-v2.ts:11 `export const AGENDA_LEAD_SECONDS_V2 = 600;`, 12 `export const AGENDA_TAIL_SECONDS_V2 = 300;`, 15 `export const QUIET_REFRESH_SECONDS_V2 = 540;`, 17 `export const ONLINE_NEAR_SECONDS_V2 = 120;`. Grep no repositório: nenhum arquivo importa essas constantes. Os testes importam só agendaNearV2, onlineSecondsV2 e ONLINE_QUIET_SECONDS_V2 (tests/attendance/agenda-quiet-v2.test.ts:4-6). service-v2.ts:52 `export type { FrequencyRequestV2 } from '../../shared/attendance-contracts/frequency-v2';`: ninguém importa FrequencyRequestV2 de service-v2, todos importam do shared. service-v2.ts:696 diz "Away from the agenda the Coletor asks only every 15 min", mas QUIET_REFRESH_SECONDS_V2 = 540 (9 min, agenda-quiet-v2.ts:7 e 15). service-v2.ts:415 é um JSDoc órfão ("The private reader supplies mapping_valid...") logo antes de outro JSDoc.
`````

**Problema**

Exportações sem uso ampliam a superfície pública dos módulos e aparecem como falso uso em buscas. O comentário de 696 contradiz a constante usada logo abaixo (onlineSecondsV2), o que pode levar a erro quem ajustar o limite de "online".

**Correção necessária (passo a passo, linha a linha)**

1. agenda-quiet-v2.ts:11, 12, 15 e 17: tirar `export` (as constantes continuam usadas no próprio arquivo). Manter exportados ONLINE_QUIET_SECONDS_V2, agendaNearV2 e onlineSecondsV2.
2. service-v2.ts:52: remover a linha do reexport.
3. service-v2.ts:696: corrigir para "Away from the agenda the Coletor asks every QUIET_REFRESH_SECONDS_V2 (9 min)" ou remover o comentário. 415: apagar o JSDoc órfão.
Validação: npm run typecheck/verify. O Grep confirma que nada importa os símbolos.

**Ganho**

API menor e comentários coerentes com o código, sem custo.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Nenhum arquivo importa AGENDA_LEAD_SECONDS_V2, AGENDA_TAIL_SECONDS_V2, QUIET_REFRESH_SECONDS_V2 nem ONLINE_NEAR_SECONDS_V2 (agenda-quiet-v2.ts:11-17). service-v2.ts importa só onlineSecondsV2 (41), e os testes importam agendaNearV2, onlineSecondsV2 e ONLINE_QUIET_SECONDS_V2. Ninguém importa FrequencyRequestV2 de service-v2: frequency-client-v2.ts e os demais importam do shared, e o tipo usado internamente vem do import de 13. O reexport de 52 é, portanto, inútil. O comentário de 696 fala em '15 min', mas QUIET_REFRESH_SECONDS_V2 vale 540 s (9 min), como diz o próprio cabeçalho de agenda-quiet-v2.ts:7, e o limite de online calculado logo abaixo é de 660 s. O JSDoc de 415 está órfão, imediatamente antes de outro JSDoc. A correção não tem risco.

</details>

---

### ENX-040 · BAIXA · Limpeza de falhas e recibos repetida no heartbeat, no painel e a cada falha, embora o pg_cron já faça a mesma limpeza a cada 15 minutos

| Campo | Valor |
|---|---|
| Local | [`server/attendance/failure-log-v2.ts:92-123`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/failure-log-v2.ts#L92-L123) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C08 |
| Outros locais | [`server/attendance/service-v2.ts:633`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L633)<br>[`server/attendance/service-v2.ts:2301`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2301)<br>[`migrations/collector/0016_scheduled_retention_session_v2.sql:51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0016_scheduled_retention_session_v2.sql#L51)<br>[`docs/attendance/README.md:68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/attendance/README.md#L68)<br>[`tests/attendance/postgres-v2.test.ts:614`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/postgres-v2.test.ts#L614) |

**Evidência**

`````ts
failure-log-v2.ts:92: `await purgeFrequencyFailuresV2(tx);` (dentro de insertFrequencyFailureV2, a cada falha).
failure-log-v2.ts:95-100: `DELETE FROM attendance.failure_v2 WHERE last_at<clock_timestamp()-make_interval(days=>$1)`.
failure-log-v2.ts:112-122: purgeFrequencyOperationalRowsV2 apaga as falhas e depois `DELETE FROM attendance.receipt_v2 WHERE ctid IN (SELECT r.ctid ... r.recorded_at<statement_timestamp()-make_interval(days=>$1) AND NOT EXISTS(SELECT 1 FROM attendance.batch_v2 b ...) LIMIT 500)`.
Chamadas: service-v2.ts:633 (adminDiagnostics, a cada status do painel do ADM, que faz polling de 30 s em use-frequency-read-v2.ts:79) e service-v2.ts:2301 (`if (input.operation === 'heartbeat') await purgeFrequencyOperationalRowsV2(tx);`).
migrations/collector/0016_scheduled_retention_session_v2.sql:8-10 e 51-63: o job 'collector-frequency-retention-v2' ('*/15 * * * *') já executa `receipt_cleanup AS (DELETE FROM attendance.receipt_v2 ... recorded_at<now()-interval '8 days' AND NOT EXISTS(... batch_v2 ...) LIMIT 500)` e `failure_cleanup AS (DELETE FROM attendance.failure_v2 ... last_at<now()-interval '7 days' ... LIMIT 500)`. A migration 0007 diz: "Periodic retention, independent from any Windows PC, browser visit or error". docs/attendance/README.md:59 registra que, desde a #1450, o servidor do Coletor só repete a limpeza nas rotas de pareamento.
`````

**Problema**

A mesma retenção roda em quatro lugares: pg_cron, cada heartbeat, cada status do painel do administrador e cada falha gravada. As execuções do app ocorrem dentro da transação que segura o lock exclusivo do ano e a linha da escola em FOR UPDATE (heartbeat), ou dentro de uma leitura que deveria ser só leitura (status do admin). São dois DELETEs com subconsulta a cada 30 s por painel aberto e por heartbeat, sem efeito porque o cron já mantém as tabelas dentro do prazo. A tela também não depende disso: a leitura das falhas já filtra os 7 dias (service-v2.ts:659-663).

**Correção necessária (passo a passo, linha a linha)**

1. server/attendance/failure-log-v2.ts:92: remover `await purgeFrequencyFailuresV2(tx);`.
2. failure-log-v2.ts:95-123: remover purgeFrequencyFailuresV2, a constante FREQUENCY_OPERATIONAL_RECEIPT_DAYS_V2 (103) e purgeFrequencyOperationalRowsV2 com seu comentário (102-111). Manter FREQUENCY_FAILURE_RETENTION_DAYS_V2, usada no SELECT de service-v2.ts:663.
3. server/attendance/service-v2.ts:45: tirar purgeFrequencyOperationalRowsV2 do import. Linha 633: apagar `await purgeFrequencyOperationalRowsV2(tx);`. Linha 2301: apagar `if (input.operation === 'heartbeat') await purgeFrequencyOperationalRowsV2(tx);`.
4. Testes: tests/attendance/postgres-v2.test.ts:614-640 ('heartbeat expires old failures and operational receipts but keeps batch receipts') testa exatamente o comportamento removido. Substituí-lo por um teste que executa o corpo SQL do job (receipt_cleanup/failure_cleanup da migration 0016) no PostgreSQL de teste, ou simplesmente removê-lo. O teste de 584-612 continua passando por causa do filtro de 7 dias no SELECT.
5. docs/attendance/README.md:68: atualizar o parágrafo que diz que "O heartbeat do computador ativo e a abertura do painel apagam falhas...".
Validação: npm run verify. Em produção, `SELECT status,count(*) FROM cron.job_run_details d JOIN cron.job j USING(jobid) WHERE j.jobname='collector-frequency-retention-v2' GROUP BY 1` deve ter execuções bem-sucedidas, e failure_v2/receipt_v2 devem permanecer limitadas (hoje são 3 e cerca de 9,5 mil linhas).

**Ganho**

Menos 2 DELETEs por heartbeat e por status do admin (a cada 30 s com o painel aberto), menos trabalho dentro do lock exclusivo do ano, cerca de 30 linhas a menos e uma única fonte para a regra de retenção.

**Risco / cuidados da correção**

Em ambientes sem pg_cron (testes locais) as tabelas deixam de ser limpas pelo app, o que não afeta a leitura, porque os SELECTs já filtram o prazo. Em produção o cron já cobre a limpeza.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no código e nas linhas citadas. insertFrequencyFailureV2 chama purgeFrequencyFailuresV2 em failure-log-v2.ts:92. purgeFrequencyOperationalRowsV2 (112-123) roda em adminDiagnostics (service-v2.ts:633), chamado por status() para o administrador (714), cujo painel faz polling de 30 s (use-frequency-read-v2.ts:79, usado por frequency-panel-v2.tsx), e no heartbeat (2301), dentro de runOperation, que já segura lockResetWriterV1 e a linha da escola FOR UPDATE. O job pg_cron 'collector-frequency-retention-v2' (migrations/collector/0016:51-63) aplica exatamente as mesmas regras (receipt_v2 com mais de 8 dias sem batch e failure_v2 com mais de 7 dias, lotes de 500), e o snapshot confirma que o job está ativo. A leitura das falhas já filtra pelos 7 dias (service-v2.ts:659-663). Por isso, remover a limpeza do app não altera nenhuma tela, e há precedente da própria #1450 de reduzir a limpeza duplicada no servidor do Coletor (README:59). A correção está completa: lista os pontos de import (45, 633 e 2301), o teste 614-640 e o README:68, e preserva FREQUENCY_FAILURE_RETENTION_DAYS_V2. A severidade baixa é justa.

</details>

---

### ENX-041 · BAIXA · Operação 'monthly-summary' e service.summary(): segundo leitor de frequência usado só por testes, divergente do leitor do Portal e tomando lock exclusivo para ler

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:280-324`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L280-L324) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C08 |
| Outros locais | [`server/attendance/service-v2.ts:395`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L395)<br>[`server/attendance/service-v2.ts:2321`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2321)<br>[`server/attendance/service-v2.ts:2383`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2383)<br>[`server/attendance/service-v2.ts:126`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L126)<br>[`shared/attendance-contracts/frequency-v2.ts:489`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L489)<br>[`tests/attendance/postgres-v2.test.ts:91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/postgres-v2.test.ts#L91)<br>[`tests/attendance/native-stack-v2.integration.test.ts:220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/native-stack-v2.integration.test.ts#L220) |

**Evidência**

`````ts
service-v2.ts:280-313 summaryInTx, 314-324 LESSON_DAYS_SQL_V2, 395-414 summarizeFrequencyOriginsV2, 2321-2322 `if (input.operation === 'monthly-summary') return summaryInTx(...)`, 2383-2403 método `summary(year, studentUid, month, authorize)`, 126 'monthly-summary' em ADMIN_ONLY e 88 no tipo Mutation. Grep: `.summary(` e 'monthly-summary' não aparecem em server/, src/, functions/ nem workers/ fora deste arquivo e do contrato (shared/attendance-contracts/frequency-v2.ts:489). O cliente do ADM (src/features/gradebook/import/frequency-client-v2.ts:160-171) só envia status e as mutações. Os únicos usos estão em tests/attendance/postgres-v2.test.ts (helper summary() na linha 91, chamado 34 vezes, além de 1628, 1756 e 1793-1802) e tests/attendance/native-stack-v2.integration.test.ts:220,530. O Portal lê por outro caminho: read_portal_frequency_v4, monthOfReadV2 e onSchoolDaysV2 (426-484). summaryInTx não aplica o filtro de dias letivos (onSchoolDaysV2) nem marca como incompleto o dia com conflito aberto (monthOfReadV2:428-434).
`````

**Problema**

summaryInTx (280-313), LESSON_DAYS_SQL_V2 (314-324) e summarizeFrequencyOriginsV2 (395-414) só são alcançados pelo ramo 'monthly-summary' de runOperation (2321-2322) e pelo método summary (2383-2403). Nenhum cliente de produção usa nenhum dos dois. O ADM (src/features/gradebook/import/frequency-client-v2.ts) envia apenas status e mutações, o Coletor não pode enviar a operação (ADMIN_ONLY:126) e o Portal usa portalFrequencySummaryV2/portalFrequencyYearV2 sobre read_portal_frequency_v4. Os únicos usos estão em tests/attendance/postgres-v2.test.ts (helper summary() em 90-92, chamado 33 vezes, além de 1628, 1754-1759 e 1790-1802) e em tests/attendance/native-stack-v2.integration.test.ts:220 e 530. Os dois leitores já divergem: summaryInTx não filtra pelos dias letivos (onSchoolDaysV2) nem marca como incompleto o dia com conflito aberto (monthOfReadV2:428-434). Assim, parte do que os testes validam não é o que o Portal mostra. A operação continua exposta ao ADMINISTRADOR em POST /api/gradebook/frequency/v2 e, para apenas ler, pega lockResetWriterV1 (lock exclusivo do ano) e a linha da escola FOR UPDATE (2318-2320). O método summary faz o mesmo em 2398.

**Correção necessária (passo a passo, linha a linha)**

1. server/attendance/service-v2.ts:2321-2322: remover `if (input.operation === 'monthly-summary')\n    return summaryInTx(tx, input.academicYear, input.studentUid, input.month);`.
2. service-v2.ts:2383-2403: remover o método `summary(year, studentUid, month, authorize)`.
3. service-v2.ts:126: retirar 'monthly-summary' de ADMIN_ONLY. Em 86-89: ANTES `{ operation: 'status' | 'receipt' | 'monthly-summary' }`, DEPOIS `{ operation: 'status' | 'receipt' }`. Em 2316 e 2354: ANTES `Promise<Row | FrequencyStatusV2 | FrequencySummaryV2>`, DEPOIS `Promise<Row | FrequencyStatusV2>`. O import de FrequencySummaryV2 continua necessário (withLessonDaysV2, monthOfReadV2, portalFrequencySummaryV2).
4. Remover summaryInTx (280-313), LESSON_DAYS_SQL_V2 (314-324), summarizeFrequencyOriginsV2 (395-414) e o JSDoc órfão de 415. Manter sourcesValid (usado por resolveConflict em 1610), withLessonDaysV2, summarizeFrequencyPublicOriginsV2 e o import de SCHOOL_TIME_ZONE_V1 (usado em 887-888).
5. shared/attendance-contracts/frequency-v2.ts:486-494: remover a variante 'monthly-summary' de frequencyRequestV2, depois de abrir a issue de contrato (contrato compartilhado). O Coletor e o ADM não a enviam.
6. Testes:
   a) Criar tests/attendance/frequency-summary-helper.ts com as duas consultas retiradas (origens e dias de aula). Fazer a checagem de evidência chamando diretamente `SELECT gradebook.reconciliation_evidence_valid_v2(...)` no próprio helper, sem exportar sourcesValid só para teste, e compor com summarizeFrequencyPublicOriginsV2 e withLessonDaysV2, que já são exportados. Trocar o helper summary() de postgres-v2.test.ts:90-92 e a chamada de 1628 por esse helper.
   b) Em native-stack-v2.integration.test.ts:220 e 530, onde existe conta e sessão do Portal, preferir o leitor real: read_portal_frequency_v4 + portalFrequencySummaryV2, como em 293-305.
   c) postgres-v2.test.ts:1754-1759 e 1799-1802: passar a esperar `code: 'invalid-request'` para a operação 'monthly-summary'. Remover o caso de dupla autorização do método (1790-1798).
7. docs/attendance/README.md:82 e 84: retirar 'monthly-summary' da lista de operações.
Validação: Grep por 'monthly-summary' e por `service.summary(` sem ocorrências em server/ e shared/; npm run verify.

**Ganho**

Cerca de 70 linhas a menos em produção, um leitor de frequência a menos para manter alinhado e uma operação administrativa a menos que pega lock exclusivo só para ler. Os testes passam a validar o leitor que o Portal usa de fato.

**Risco / cuidados da correção**

Médio no volume: são 34 chamadas a ajustar nos testes. Não há impacto funcional, porque nenhum cliente usa a operação.

<details><summary>Notas da verificação</summary>

Verificador: O achado é real: summary() (2383-2403) e a operação 'monthly-summary' (2321-2322, ADMIN_ONLY:126) não têm chamador fora dos testes. O cliente do ADM (frequency-client-v2.ts) não envia a operação, o Coletor não pode enviá-la (está fora de DEVICE_ONLY) e o Portal lê por portalFrequencySummaryV2/monthOfReadV2. A divergência também está correta: summaryInTx não aplica onSchoolDaysV2 nem marca como incompleto o dia com conflito aberto (monthOfReadV2:428-434). A correção proposta, porém, tem lacunas. (1) Mover summaryInTx/summarizeFrequencyOriginsV2 para um helper de teste exige sourcesValid (service-v2.ts:262), que é privada. Exportá-la só para testes recriaria o problema C2, então o helper precisa chamar gradebook.reconciliation_evidence_valid_v2 diretamente. (2) O caminho read_portal_frequency_v4 só é viável no native-stack, que tem conta e sessão do Portal; postgres-v2.test.ts não cria esse contexto. (3) Faltaram docs/attendance/README.md:82 e 84, que listam a operação, e os tipos de retorno em 2316/2354. (4) O teste de dupla autorização (1791-1798) deixa de existir junto com o método. Severidade e categoria mantidas.

</details>

---

### ENX-042 · BAIXA · Operação administrativa 'monthly-summary' só é usada por testes e é uma segunda implementação, divergente, da leitura mensal da Frequência

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:280-326`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L280-L326) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X9 |
| Outros locais | [`server/attendance/service-v2.ts:88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L88)<br>[`server/attendance/service-v2.ts:126`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L126)<br>[`server/attendance/service-v2.ts:395-414`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L395-L414)<br>[`server/attendance/service-v2.ts:2321-2322`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2321-L2322)<br>[`server/attendance/service-v2.ts:2383-2403`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2383-L2403)<br>[`shared/attendance-contracts/frequency-v2.ts:487-494`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L487-L494)<br>[`tests/attendance/postgres-v2.test.ts:92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/postgres-v2.test.ts#L92) |

**Evidência**

`````ts
280 async function summaryInTx(tx, year, uid, month): Promise<FrequencySummaryV2> {
286   const origins = await tx.query<Row>(`SELECT o.id::text AS occurrence_id, ... FROM attendance.occurrence_v2 o ...`
301   const coverage = await tx.query<Row>(LESSON_DAYS_SQL_V2, [year, uid, `${month}-01`]);
305     `SELECT (clock_timestamp() AT TIME ZONE COALESCE((SELECT schedule_json->>'timezone' ...
319 const LESSON_DAYS_SQL_V2 = `SELECT DISTINCT ON(b.class_id,c.record_key,c.date) ...
...
2321  if (input.operation === 'monthly-summary')
2322    return summaryInTx(tx, input.academicYear, input.studentUid, input.month);
...
2383    async summary(year, studentUid, month, authorize) {

shared/attendance-contracts/frequency-v2.ts:489  operation: z.literal('monthly-summary'),
`````

**Problema**

A Frequência do Portal é lida por attendance.read_portal_frequency_v4 (migration 0030) mais portalFrequencySummaryV2/portalFrequencyYearV2 (service-v2.ts:489-531). Em paralelo existe um caminho administrativo completo: a operação 'monthly-summary' (frequency-v2.ts:487-494; ADMIN_ONLY em service-v2.ts:126; exclusão no tipo Mutation na linha 88; ramo em 2321-2322), summaryInTx (280-317), LESSON_DAYS_SQL_V2 (319-326), summarizeFrequencyOriginsV2 (395-414) e o método summary() (2383-2403). Esse caminho repete em SQL/TS a montagem de marcas, dias de aula, validação de evidência e 'hoje'. Nenhum cliente de produção o chama: o cliente do ADM (src/features/gradebook/import/frequency-client-v2.ts:160-171) só envia status e mutações, o Coletor opera como dispositivo e ADMIN_ONLY o bloqueia, e o grep em src/, server/, functions/ e workers/ não encontra chamador. Só tests/attendance/postgres-v2.test.ts e native-stack-v2.integration.test.ts o usam. Além de duplicado, o caminho diverge: summaryInTx passa os dias sem marcar como incompletos os que têm conflito aberto, o que monthOfReadV2 faz (425-435). Os 33 testes que usam o helper `summary()` verificam, portanto, uma regra diferente da que o Portal aplica. A documentação (docs/attendance/README.md:82-84) ainda anuncia a operação.

**Correção necessária (passo a passo, linha a linha)**

1) server/attendance/service-v2.ts: remover summaryInTx (280-317), o comentário e LESSON_DAYS_SQL_V2 (318-326), summarizeFrequencyOriginsV2 (395-414, chamado só na linha 309), o ramo 2321-2322, o item 'monthly-summary' de ADMIN_ONLY (126), a exclusão 'monthly-summary' do tipo Mutation (88) e o método summary() (2383-2403). Ajustar o tipo de retorno de runOperation (2316) para `Promise<Row | FrequencyStatusV2>`. Manter sourcesValid (usado na linha 1610), withLessonDaysV2 e summarizeFrequencyPublicOriginsV2 (usados por monthOfReadV2).
2) shared/attendance-contracts/frequency-v2.ts:487-494: remover a variante 'monthly-summary' de frequencyRequestV2. Abrir a issue de contrato correspondente, por ser contrato compartilhado.
3) docs/attendance/README.md:82-84: retirar 'monthly-summary' das listas de operações e das que exigem sessão administrativa.
4) Testes: substituir o helper `summary()` de tests/attendance/postgres-v2.test.ts:91-93 por uma leitura pelo caminho real. Criar conta e sessão sintéticas em student_portal, como em native-stack-v2.integration.test.ts:296-319, chamar `SELECT attendance.read_portal_frequency_v4($1,$2,'2026-01','2026-01')` e passar o resultado por portalFrequencySummaryV2(read, '2026-01'). Rever os casos 1628, 1756, 1793-1802: os que testam só a autorização do monthly-summary são apagados, e os que testam evidência passam a usar o novo helper. Atualizar native-stack-v2.integration.test.ts:220 e 530 da mesma forma. Espera-se mudança de expectativa nos casos com conflito aberto, porque o caminho real os marca como leitura incompleta.
5) Antes do merge, confirmar com o responsável que o Coletor Windows (código fora do repositório) não envia 'monthly-summary' com sessão administrativa.
6) Validar: `grep -rn "monthly-summary\|summaryInTx\|LESSON_DAYS_SQL_V2\|summarizeFrequencyOriginsV2\|service.summary(" server shared src functions workers tests docs` sem resultados e `npx vitest run tests/attendance/postgres-v2.test.ts`.

**Ganho**

Remove ~90 linhas de servidor, uma operação de API administrativa que expõe frequência por aluno sem tela, e a segunda implementação da contagem mensal; testes passam a exercitar o caminho real.

**Risco / cuidados da correção**

Baixo; exige reescrever o helper de teste. Confirmar com o responsável que nenhuma ferramenta externa usa o endpoint POST /api/gradebook/frequency/v2 com essa operação.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado que não há chamador de produção. 'monthly-summary' e service.summary() só aparecem em service-v2.ts e em testes (postgres-v2.test.ts: helper da linha 92 com 33 usos, mais 1628, 1756, 1793-1802; native-stack-v2.integration.test.ts:220/530). O cliente do ADM (frequency-client-v2.ts:160-171) não inclui a operação. O caminho também diverge da produção: summaryInTx não marca como incompletos os dias com conflito aberto, ao contrário de monthOfReadV2 (service-v2.ts:425-435), então os testes exercitam uma regra diferente da do Portal. Ajustes: a correção não citava a documentação que anuncia a operação (docs/attendance/README.md:82-84) e subestimava a reescrita dos testes. read_portal_frequency_v4 exige conta e sessão válidas do Portal (0030:20-25 e 66-68); há precedente de montagem em native-stack-v2.integration.test.ts:296-319.

</details>

---

### ENX-043 · BAIXA · Totais de frequência (absences, justified, denominator, percentage, coverage, year) são calculados, transportados e validados sem nenhuma tela que os use; o percentual ainda arredonda errado em float

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:383-393`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L383-L393) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X9 |
| Outros locais | [`server/attendance/service-v2.ts:499`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L499)<br>[`server/attendance/service-v2.ts:526`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L526)<br>[`server/attendance/service-v2.ts:568-569`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L568-L569)<br>[`src/features/student-portal/frequency/client-v2.ts:92-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/frequency/client-v2.ts#L92-L96)<br>[`src/features/student-portal/frequency/client-v2.ts:130-150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/frequency/client-v2.ts#L130-L150)<br>[`src/features/student-portal/redesign/frequency-page-v3.tsx:849-871`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L849-L871)<br>[`src/student-portal/demo-data-v3.ts:200-207`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L200-L207)<br>[`shared/attendance-contracts/frequency-v2.ts:641-675`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L641-L675) |

**Evidência**

`````ts
383    days,
385    absences: count.reliable ? count.absences : null,
386    justified: count.reliable ? count.justified : null,
387    denominator: count.reliable ? count.lessons : null,
388    percentage:
389      count.reliable && count.lessons
390        ? Math.round(((count.lessons - count.absences) / count.lessons) * 1000) / 10
391        : null,
392    coverage: count.reliable ? 'reliable' : 'incomplete',

service-v2.ts:499 e 526   year: yearOfMonthsV2(months, read.today),
src/features/student-portal/frequency/client-v2.ts:92-96 valida absences/justified/denominator/percentage/coverage
frequency-page-v3.tsx:866-871 repassa `year: year.year` sem ler
`````

**Problema**

withLessonDaysV2 (service-v2.ts:375-393) calcula para cada mês absences, justified, denominator, percentage e coverage. portalFrequencySummaryV2 (499) e portalFrequencyYearV2 (526) acrescentam `year` com yearOfMonthsV2 (467-478), que chama frequencyCountV2 de novo para cada mês, que já tinha sido contado em withLessonDaysV2. O cliente valida tudo isso (src/features/student-portal/frequency/client-v2.ts:92-96 e 130-150). Nenhum componente lê esses campos: a página da Frequência desenha a partir de `marks` e `days` (ringTotalsOf, dayOf, calendário) e o texto vem de frequencyCommentV2. frequency-page-v3.tsx:849-871 só monta objetos vazios e repassa `year: year.year` sem ler, e a demo (src/student-portal/demo-data-v3.ts:200-207) repete a forma. Além de inútil, o percentual usa arredondamento em ponto flutuante: `Math.round(((400 - 197) / 400) * 1000) / 10` dá 50,7, porque 0,5075*1000 = 507,49999999999994, em vez de 50,8. O mesmo vale para 400/199, que dá 50,2 em vez de 50,3. É um número com sentido legal (limite de 75%) caso alguém passe a exibi-lo. Observação: o endpoint mensal (?month=), único consumidor de portalFrequencySummaryV2 (composition/frequency-v2.ts:148), não é chamado pelo cliente, que só usa ?year=2026 (client-v2.ts:231).

**Correção necessária (passo a passo, linha a linha)**

Opção recomendada (enxugar, em duas publicações para não quebrar abas abertas):
Publicação 1:
- shared/attendance-contracts/frequency-v2.ts:641-662 e 669-675: tornar opcionais `absences`, `justified`, `denominator`, `percentage`, `coverage` em FrequencySummaryV2 e `year` em FrequencySummaryV2/FrequencyYearSummaryV2.
- src/features/student-portal/frequency/client-v2.ts:92-96 e 130-150: tornar os campos `.optional()` no schema.
- src/features/student-portal/redesign/frequency-page-v3.tsx:849-863 e 866-871: retirar os campos de emptyMonthV3 e o `year` de monthDataV3. src/student-portal/demo-data-v3.ts:200-207: idem.
Publicação 2 (servidor):
- server/attendance/service-v2.ts:375-393: retornar só `{ ...summary, days }` e remover o cálculo de `count`. frequencyCountV2 continua usado por frequencyCommentV2.
- service-v2.ts:499 e 526: remover `year:`; remover yearOfMonthsV2 (467-478) se ficar sem uso. summarizeFrequencyPublicOriginsV2 (566-572) deixa de devolver os campos nulos.
- Depois, remover os campos do contrato e do schema do cliente.
Testes: os que conferem `percentage`/`denominator`/`year` (procurar em tests/attendance e tests/student-portal com grep) passam a conferir frequencyCountV2 diretamente.
Opção mínima (se o responsável quiser manter o número): service-v2.ts:390 ANTES `Math.round(((count.lessons - count.absences) / count.lessons) * 1000) / 10` DEPOIS `Math.floor((2000 * (count.lessons - count.absences) + count.lessons) / (2 * count.lessons)) / 10`. Com 400/197 dá 508/10 = 50,8. Acrescentar teste com 400/197 e 400/199.
Validar com `npx vitest run` do teste da Frequência da UI (tests/student-portal/ui/redesign/frequency-page-v3.test.tsx).

**Ganho**

Menos cálculo e payload por leitura da Frequência (o ano inteiro é enviado a cada login), menos validação no cliente e eliminação de um arredondamento float incorreto num número de valor legal.

**Risco / cuidados da correção**

Baixo; mudança de contrato do transporte da Frequência (fazer em duas publicações para não quebrar abas abertas).

<details><summary>Notas da verificação</summary>

Verificador: O núcleo procede: nenhum código de src/ lê absences, justified, denominator, percentage, coverage ou year da resposta. A página usa marks/days e o comentário vem do servidor, e o grep só encontra o schema do cliente (client-v2.ts:92-96, 130-150), os objetos de frequency-page-v3.tsx:849-871 e a demo. O arredondamento em float está errado, como verificado com node: 203/400 dá 50,7 em vez de 50,8, e 201/400 dá 50,2 em vez de 50,3. Ajuste de precisão: yearOfMonthsV2 não é 'chamado duas vezes por resposta em portalFrequencySummaryV2'; é chamado uma vez em cada função (499 e 526). A recomputação real é outra: frequencyCountV2 roda por mês em withLessonDaysV2 (375-378) e de novo em yearOfMonthsV2 (471). Além disso, o endpoint mensal (?month=, que usa portalFrequencySummaryV2) não é chamado pelo cliente, que só pede ?year=2026 (client-v2.ts:231).

</details>

---

### ENX-044 · BAIXA · Mesmas verificações de 'observed-in-future' e 'older-than-last-collection' copiadas em quatro operações

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:1682-1698`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1682-L1698) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C08 |
| Outros locais | [`server/attendance/service-v2.ts:899`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L899)<br>[`server/attendance/service-v2.ts:947`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L947)<br>[`server/attendance/service-v2.ts:1814`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1814)<br>[`server/attendance/service-v2.ts:1823`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1823)<br>[`server/attendance/service-v2.ts:2004`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2004)<br>[`server/attendance/service-v2.ts:2013`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2013) |

**Evidência**

`````ts
Teste de futuro (+5 s), idêntico em quatro lugares:
- 899-902 (checkCollectionClock): `rejectSource(new Date(input.observedAt).getTime() > new Date(text(clock!.now)).getTime() + 5000, 'observed-in-future')`
- 1682-1686 (collectSchedule): `const [clock] = await tx.query<Row>(`SELECT clock_timestamp()::text AS now`, []); rejectSource(new Date(input.observedAt).getTime() > new Date(text(clock!.now)).getTime() + 5000, 'observed-in-future');`
- 1814-1818 (collectIncidents): idêntico
- 2004-2008 (studentReportState): idêntico
Teste de leitura mais antiga, em quatro variações:
- 947-951: `if (classState!.last_observed_at && new Date(text(classState!.last_observed_at)) > new Date(input.observedAt)) fail('source-invalid', 409, 'older-than-last-collection');`
- 1697-1698, 1823-1824 e 2013-2014: `if (state && new Date(text(state.last_observed_at)) > new Date(input.observedAt)) fail('source-invalid', 409, 'older-than-last-collection');`
`````

**Problema**

Duas regras de proteção da coleta (tolerância de 5 s de relógio e a ordem das leituras) estão espalhadas em oito trechos. Mudar a tolerância ou o código de erro exige editar quatro lugares, com risco de esquecer um, e o número 5000 aparece solto em cada um.

**Correção necessária (passo a passo, linha a linha)**

Em server/attendance/service-v2.ts, perto de rejectSource (152), criar:
  const CLOCK_SKEW_MS_V2 = 5000;
  async function rejectFutureObservation(tx: Tx, observedAt: string, now?: unknown): Promise<void> {
    const current = now ?? (await tx.query<Row>('SELECT clock_timestamp()::text AS now', []))[0]!.now;
    rejectSource(Date.parse(observedAt) > Date.parse(text(current)) + CLOCK_SKEW_MS_V2, 'observed-in-future');
  }
  function rejectOlderObservation(last: unknown, observedAt: string): void {
    if (last !== null && last !== undefined && new Date(text(last)) > new Date(observedAt))
      fail('source-invalid', 409, 'older-than-last-collection');
  }
Substituições: 899-902 por `await rejectFutureObservation(tx, input.observedAt, clock!.now);`. 1682-1686, 1814-1818 e 2004-2008 por `await rejectFutureObservation(tx, input.observedAt);`. 947-951 por `rejectOlderObservation(classState!.last_observed_at, input.observedAt);`. 1697-1698 e 1823-1824 por `rejectOlderObservation(state?.last_observed_at, input.observedAt);`. 2013-2014 da mesma forma. Os testes existentes de 'observed-in-future' e 'older-than-last-collection' em tests/attendance/postgres-v2.test.ts e student-report-v2.test.ts cobrem a mudança sem alteração. Validação: npm run verify.

**Ganho**

Cerca de 25 linhas a menos e uma definição única para a tolerância de relógio e a ordem das leituras.

**Risco / cuidados da correção**

Muito baixo. A mudança é mecânica e não altera comportamento.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: a checagem de futuro com tolerância de 5000 ms aparece em 899-902, 1682-1686, 1814-1818 e 2004-2008, e as três últimas repetem a mesma consulta `SELECT clock_timestamp()::text AS now`. A checagem de ordem aparece em 947-951, 1697-1698, 1823-1824 e 2013-2014. Os helpers propostos preservam o comportamento. Com state presente e last_observed_at nulo, o código atual faz new Date('null'), uma data inválida, e a comparação dá false. O helper trata null/undefined como 'não rejeita', com o mesmo resultado. Date.parse equivale a new Date().getTime(). A cobertura existente de 'observed-in-future' e 'older-than-last-collection' é suficiente. É uma simplificação com ganho pequeno, mas concreto: uma definição única para a tolerância de relógio. A severidade baixa é adequada.

</details>

---

### ENX-045 · BAIXA · Envelope selado v1 (sem finalidade) expirou em 23/11/2026 e o ramo de compatibilidade ficou inalcançável

| Campo | Valor |
|---|---|
| Local | [`server/auth/sealed.ts:20-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L20-L78) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C09 |

**Evidência**

`````ts
sealed.ts:23 export const UNBOUND_SEAL_ACCEPTED_UNTIL_V1 = Date.UTC(2026, 10, 23);
sealed.ts:26   v: z.union([z.literal(1), z.literal(2)]),
sealed.ts:55   v: 2,   (seal só emite v2)
sealed.ts:72 if (envelope.v === 1 && Date.now() >= UNBOUND_SEAL_ACCEPTED_UNTIL_V1) return null;
sealed.ts:77 ...(envelope.v === 2 ? { additionalData: purposeData(purpose) } : {}),
tests/session.test.ts:76-81 vi.setSystemTime(UNBOUND_SEAL_ACCEPTED_UNTIL_V1 - 1) ...
`````

**Problema**

Date.UTC(2026, 10, 23) corresponde a 23/11/2026 00:00 UTC. Hoje, 25/11/2026, todo envelope v1 retorna null na linha 72, então o ramo `{}` da linha 77 nunca executa. A união de literais, a constante exportada (no deadcode, aparece como 'usada somente por testes') e o teste com relógio falso 'values sealed before the purpose binding' (tests/session.test.ts:49-83) mantêm viva uma transição que já terminou, e cada unseal em cada requisição ainda avalia esse ramo.

**Correção necessária (passo a passo, linha a linha)**

1) sealed.ts:20-23: apagar o comentário e a constante UNBOUND_SEAL_ACCEPTED_UNTIL_V1.
2) sealed.ts:25-29: ANTES `v: z.union([z.literal(1), z.literal(2)]),` → DEPOIS `v: z.literal(2),`.
3) sealed.ts:72: apagar a linha.
4) sealed.ts:73-78: ANTES `{ name: 'AES-GCM', iv: ..., ...(envelope.v === 2 ? { additionalData: purposeData(purpose) } : {}) }` → DEPOIS `{ name: 'AES-GCM', iv: Uint8Array.from(decodeBase64Url(envelope.iv)), additionalData: purposeData(purpose) }`.
5) tests/session.test.ts:5: remover o import. Nas linhas 49-83, trocar o describe por um único teste 'recusa envelope sem finalidade (v1)', que afirma `unseal(...)` → null, sem fake timers.
Referências (grep UNBOUND_SEAL_ACCEPTED_UNTIL_V1): só server/auth/sealed.ts e tests/session.test.ts. O comportamento de session-policy.ts (preferência antiga volta ao padrão) continua igual. Validar com `npx vitest run tests/session.test.ts`.

**Ganho**

Menos código e menos um ramo em todo unseal; some um teste preso a uma data.

**Risco / cuidados da correção**

Nenhum funcional: envelopes v1 já são recusados desde 23/11/2026.

<details><summary>Notas da verificação</summary>

Verificador: Date.UTC(2026, 10, 23) é 23/11/2026 00:00 UTC, e hoje é 25/11/2026. Todo envelope v1 retorna null na linha 72, então o ramo `{}` da linha 77 não executa mais. seal só emite v:2 (sealed.ts:55). Trocar o schema para `v: z.literal(2)` dá o mesmo resultado (envelope v1 falha no parse e o catch devolve null). O grep confirma que UNBOUND_SEAL_ACCEPTED_UNTIL_V1 só aparece em server/auth/sealed.ts e tests/session.test.ts (5, 49-83). Os outros `v: 1` do repositório (cursor-v1.ts:75, bulk-v1.ts:165/188) são versões do payload interno, não do envelope, e não são afetados. A correção está completa, e a severidade baixa é adequada.

</details>

---

### ENX-046 · BAIXA · Código de compatibilidade expirado e código morto no núcleo de autenticação (envelope selado v1, transação OIDC única, IdTokenLifetimeError, sid opcional, teto por papel)

| Campo | Valor |
|---|---|
| Local | [`server/auth/sealed.ts:20-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L20-L77) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
| Outros locais | [`functions/[[path]].ts:124-129`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L124-L129)<br>[`server/auth/oidc.ts:29-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/oidc.ts#L29-L38)<br>[`server/auth/oidc.ts:167-177`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/oidc.ts#L167-L177)<br>[`server/auth/session.ts:29-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session.ts#L29-L30)<br>[`server/auth/session.ts:137-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session.ts#L137-L143)<br>[`server/auth/session.ts:163-170`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session.ts#L163-L170)<br>[`tests/session.test.ts:66-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/session.test.ts#L66-L80) |

**Evidência**

`````ts
server/auth/sealed.ts:23  export const UNBOUND_SEAL_ACCEPTED_UNTIL_V1 = Date.UTC(2026, 10, 23);   // 23/11/2026, já passou (hoje 25/11/2026)
sealed.ts:26  v: z.union([z.literal(1), z.literal(2)]),
sealed.ts:72  if (envelope.v === 1 && Date.now() >= UNBOUND_SEAL_ACCEPTED_UNTIL_V1) return null;
sealed.ts:77  ...(envelope.v === 2 ? { additionalData: purposeData(purpose) } : {}),
functions/[[path]].ts:129  return isStoredAuthTransaction(value) ? [value] : [];   // formato antigo; o cookie dura 600 s e só é escrito como envelope
server/auth/oidc.ts:30-37, 38, 167-177: IdTokenLifetimeError/offsets/timeOffsetSchema — o único chamador (functions/[[path]].ts:304) faz catch {} e nunca lê offsets; grep sem outro uso.
server/auth/session.ts:29-30  sid: ... .optional(),   // 'older cookies have none' — toda sessão criada desde a #A25 tem sid e dura no máximo 12 h
session.ts:137-141 e 163-170: teto de 8 h por papel 'para cookies selados antes do teto' — createApplicationSession (61-68, 75) já aplica o teto a todo cookie novo.
`````

**Problema**

Esses ramos só existiam para cookies emitidos antes de mudanças cuja janela máxima (12 h ou 10 min) já terminou. Hoje são inalcançáveis: aumentam a superfície de parsing de dados selados, confundem a leitura e, no caso do sid opcional, mantêm aceito um formato de sessão que não pode ser revogado pelo “Sair”.

**Correção necessária (passo a passo, linha a linha)**

1) sealed.ts: remover UNBOUND_SEAL_ACCEPTED_UNTIL_V1 (20-23) e o comentário; envelopeSchema (25-29) com v: z.literal(2); apagar a linha 72; linha 77 passa a additionalData: purposeData(purpose) sempre.
2) functions/[[path]].ts:124-129:
ANTES: if (Array.isArray(candidate.transactions)) { return candidate.transactions.filter(isStoredAuthTransaction); }
  return isStoredAuthTransaction(value) ? [value] : [];
DEPOIS: return Array.isArray(candidate.transactions) ? candidate.transactions.filter(isStoredAuthTransaction) : [];
3) oidc.ts: apagar IdTokenLifetimeError (29-37), timeOffsetSchema (38) e offsets (167-174); linhas 175-177 viram throw new Error('Expired ID token') / throw new Error('ID token not yet valid').
4) session.ts:30 sid obrigatório (remover .optional() e o comentário 29); linha 143 vira if (await isSessionRevokedV1(env, session.sid, exp)) return null; tipo SessionIdentity (40-42) mantém sid opcional só na entrada de createApplicationSession.
5) session.ts:137-141: exp passa a ser session.exp; remover o bloco 163-170 (sem efeito para cookies atuais). Manter o teto por área (149-162), que continua necessário.
6) Testes: tests/session.test.ts:5, 66-80 (casos do envelope v1 e da data de corte) — remover; acrescentar caso 'cookie sem sid → não autenticado'. Rodar só os testes de sessão/rotas durante o trabalho e npm run verify no fim.
7) Validação: entrar/sair em produção; sessões existentes continuam (todas têm sid).

**Ganho**

Menos código no caminho crítico de autenticação, nenhuma sessão não revogável aceita, leitura mais simples.

**Risco / cuidados da correção**

Muito baixo: qualquer cookie afetado já expirou; um cookie sem sid (impossível de emitir pelo código atual) passa a ser recusado.

---

### ENX-047 · BAIXA · Sessão administrativa ainda aceita cookie sem sid/authenticatedAt/durationHours, formato que não existe mais e ficaria fora da revogação e do teto

| Campo | Valor |
|---|---|
| Local | [`server/auth/session.ts:21-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session.ts#L21-L172) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C09 |
| Outros locais | [`server/collector/routes-v1.ts:257`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L257)<br>[`server/collector/routes-v1.ts:348`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L348)<br>[`build/adm-preview-gradebook-v1.ts:205-217`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/build/adm-preview-gradebook-v1.ts#L205-L217)<br>[`functions/[[path]].ts:336-346`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L336-L346) |

**Evidência**

`````ts
session.ts:27 authenticatedAt: z.number().int().positive().optional(),
session.ts:28 durationHours: z.number().int().refine(isSessionDurationHours).optional(),
session.ts:29-30 /** Session id, recorded by "Sair" so a copy of the cookie stops working (older cookies have none). */ sid: z.string().regex(SESSION_ID_PATTERN_V1).optional(),
session.ts:139 session.authenticatedAt !== undefined && capabilitiesForRoles(session.roles).length > 0
session.ts:143 if (session.sid !== undefined && (await isSessionRevokedV1(env, session.sid, exp))) return null;
session.ts:151 if (areas.length > 0 && session.authenticatedAt !== undefined) {
session.ts:84-87 sid: sid ?? newSessionIdV1(), authenticatedAt, durationHours: hours, exp: ...
routes-v1.ts:257 e :348 session?.authenticatedAt === undefined
`````

**Problema**

sessionSchema declara authenticatedAt, durationHours e sid como opcionais (session.ts:27-30; o comentário fala em 'older cookies have none'). Por isso readSession mantém ramos para cookies sem esses campos: linha 139 (teto só se authenticatedAt existir), 143 (sem sid, não consulta a revogação do 'Sair') e 151 (teto por área só com authenticatedAt), além de dois cálculos repetidos de `session.authenticatedAt + WRITE_SESSION_MAX_HOURS * 60 * 60` e três objetos de retorno. Em produção, porém, toda sessão nasce de createApplicationSession (session.ts:70-89), chamada no login (functions/[[path]].ts:336-346) e na troca de duração via reconfigureApplicationSession (functions/[[path]].ts:412-415), e sempre recebe sid, authenticatedAt e durationHours. O cookie dura no máximo 12 h, o histórico do repositório (desde 16/11/2026) já tem esses campos, e desde 23/11/2026 só abre envelope v2 (sealed.ts:72). Nenhum cookie aceito hoje pode estar sem eles. Os ramos opcionais servem apenas a fixtures que selam a sessão à mão (28 arquivos em tests/ e build/adm-preview-gradebook-v1.ts:205-217) e a fallbacks espalhados: functions/[[path]].ts:91-93 (`durationHours ?? DEFAULT`, `configured: durationHours !== undefined`, lido por src/platform/pages.tsx:208, e `authenticatedAt ?? now`), 361 (`session?.sid`), 372 (`authenticatedAt ?? session.exp`), session.ts:96 (`?? now`) e server/collector/routes-v1.ts:257/348 (`session?.authenticatedAt === undefined`). O risco latente é que uma selagem futura sem sid crie uma sessão que o 'Sair' não revoga e que escapa do teto de 8 h. Observação: para cookies atuais, o teto por papel (139-140) já não altera exp, porque cappedDurationHours (61-68) limita a duração na criação; o teto que atua de fato é o das áreas (151-161), lidas do banco a cada requisição.

**Correção necessária (passo a passo, linha a linha)**

1) session.ts:27-30: remover `.optional()` de authenticatedAt, durationHours e sid, e trocar o comentário da linha 29 por '/** Session id, recorded by "Sair" so a copy of the cookie stops working. */'.
2) session.ts:137-172. DEPOIS:
```ts
const nowSeconds = Math.floor(Date.now() / 1000);
const cap = session.authenticatedAt + WRITE_SESSION_MAX_HOURS * 60 * 60;
const roleExp = capabilitiesForRoles(session.roles).length > 0 ? Math.min(session.exp, cap) : session.exp;
if (roleExp <= nowSeconds || (await isSessionRevokedV1(env, session.sid, roleExp))) return null;
const areas = session.roles.includes('ADMINISTRADOR') ? [] : await accessAreasForV1(env, session.oid);
const exp = areas.length > 0 ? Math.min(roleExp, cap) : roleExp;
if (exp <= nowSeconds) return null;
return { ...session, roles: [...session.roles], ...(areas.length > 0 ? { areas: [...areas] } : {}), ...(exp === session.exp ? {} : { exp, durationHours: WRITE_SESSION_MAX_HOURS }) };
```
(Equivale à lógica atual para sessões com os três campos.)
3) session.ts:96: `const authenticatedAt = session.authenticatedAt;`.
4) functions/[[path]].ts:91: `currentDurationHours: session.durationHours,`. Linha 92: manter o campo `configured` do contrato consumido por src/platform/pages.tsx:208 como `configured: true`, ou removê-lo do payload e da tela no mesmo PR. Linha 93: `new Date(session.authenticatedAt * 1000)`. Linha 361: `if (session) await revokeSessionV1(env, session.sid, session.exp);`. Linha 372: `session.oid + ':' + session.authenticatedAt`.
5) server/collector/routes-v1.ts:257 → `if (!session)`; routes-v1.ts:348 → `!session ||`.
6) Fixtures: criar em tests/fixtures um helper, por exemplo `sealAdminSessionForTestsV1(identity, overrides)`, que use createApplicationSession + seal, e substituir as selagens manuais nos arquivos de `grep -rln "'admin-session'" tests build` (28 de teste mais build/adm-preview-gradebook-v1.ts, onde é preciso incluir sid, authenticatedAt e durationHours nas linhas 205-217). Em tests/admin-session-cap-and-reconciliation-reads-revisao.test.ts:43 ('ends a 12 h administrator cookie sealed before the cap at 8 h'), o cenário de cookie de administrador com 12 h não existe mais: acrescentar sid ao fixture ou trocar por um teste do teto por área.
Validação: por afetar muitas suítes, rodar `npx tsc -p tsconfig.server.json --noEmit` e `npm run verify` no head final (AGENTS.md).

**Ganho**

Cerca de 15 linhas e três ramos a menos por requisição autenticada, e a garantia de que toda sessão aceita é revogável e respeita o teto.

**Risco / cuidados da correção**

Esforço médio nos fixtures. Um cookie sem esses campos passaria a ser recusado (obriga novo login), mas não há nenhum assim em produção.

<details><summary>Notas da verificação</summary>

Verificador: O problema é real. As duas únicas selagens de 'admin-session' em produção (functions/[[path]].ts:346 no login e 415 na troca de duração) passam por createApplicationSession, que sempre preenche sid, authenticatedAt e durationHours (session.ts:84-87). O histórico disponível começa em 16/11/2026 já com esses campos; o cookie dura no máximo 12 h; e, desde 23/11, só o envelope v2 abre. Ou seja, nenhum cookie sem esses campos pode ser aceito hoje. A correção proposta, porém, está incompleta: faltam fallbacks e um campo do contrato HTTP em functions/[[path]].ts. A linha 91 tem `session.durationHours ?? DEFAULT...`. A linha 92 tem `configured: session.durationHours !== undefined`, lido pela tela em src/platform/pages.tsx:208. A linha 93 tem `session.authenticatedAt ?? now`, a 361 tem `session?.sid` e a 372 tem `session.authenticatedAt ?? session.exp`. Falta também o teste tests/admin-session-cap-and-reconciliation-reads-revisao.test.ts:43, que sela um cookie de 12 h sem sid. Vale registrar ainda que o teto por papel (session.ts:139-140) já não tem efeito em cookies atuais, porque createApplicationSession limita a duração (cappedDurationHours, 61-68); só o teto por área (151-161) atua de fato. O esforço em fixtures é alto (28 arquivos de teste e build/adm-preview-gradebook-v1.ts) para um ganho pequeno, então a severidade fica baixa.

</details>

---

### ENX-048 · BAIXA · CollectorAccessServiceV1 repete três vezes a montagem e verificação do desafio e refaz à mão o prefixo do nonce que noncePrefixV1 já define

| Campo | Valor |
|---|---|
| Local | [`server/collector/access-service-v1.ts:97-403`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/access-service-v1.ts#L97-L403) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C09 |
| Outros locais | [`server/collector/pairing-proof-v1.ts:36-55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/pairing-proof-v1.ts#L36-L55)<br>[`server/collector/device-proof-v1.ts:166-186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/device-proof-v1.ts#L166-L186) |

**Evidência**

`````ts
access-service-v1.ts:97-104 function noncePrefixV1(...) — usada só em challenge(), linha 145
:163 hash = await collectorOpaqueHashV1('collector-revoke:' + nonceSchema.parse(input.nonce));
:274 hash = await collectorOpaqueHashV1(nonceSchema.parse(input.nonce));
:345 const hash = await collectorOpaqueHashV1('collector-frequency:' + requestHash + ':' + nonce);
:172-174, :283-285, :354-356 audience: 'https://admin.escolaieda.com', method: 'POST', path: '/api/frequency-collector/...'  (device-proof-v1.ts:12 já tem collectorProofPathV1(purpose))
:300-319 e :373-394 blocos idênticos: fresh(row) → evidence → comparação de geração/grant → collectorLeaseExpiryV1 → consumeAndAuthorize
pairing-proof-v1.ts:36-55 repete a verificação ECDSA de device-proof-v1.ts:166-186 (mesmo prefixo 'Ecossistema.Coletor.DeviceProof.v1\0', importKey e verify)
`````

**Problema**

A regra que diz com qual prefixo cada finalidade guarda o nonce está em dois lugares: na emissão (noncePrefixV1) e na consumação (texto montado em 163, 274 e 345). Se um dos lados mudar, por exemplo com uma nova finalidade ou outro formato, o desafio é gravado com um hash e procurado com outro, e todas as provas daquela finalidade passam a ser 'denied' sem nenhum erro de compilação. O mesmo vale para path e audience escritos à mão, ao lado de collectorProofPathV1. No total são cerca de 90 linhas duplicadas entre revoke, authorize, authorizeFrequency e pairing-proof.

**Correção necessária (passo a passo, linha a linha)**

1) device-proof-v1.ts: exportar `type CollectorProofPurposeV1` (linha 5) e `export const COLLECTOR_AUDIENCE_V1 = 'https://admin.escolaieda.com'`, usando a constante nas linhas 32 e 122.
2) access-service-v1.ts: criar o método privado
```ts
private async provenChallenge(input: { deviceId: string; nonce: string; signature: string }, purpose: CollectorProofPurposeV1, requestHash?: string) {
  const revoke = purpose === 'collector-revoke';
  const row = await this.active(input.deviceId, revoke);
  const nonce = nonceSchema.parse(input.nonce);
  const hash = await collectorOpaqueHashV1(noncePrefixV1(purpose, requestHash) + nonce);
  const saved = challengeRowSchema.safeParse(await this.store.challenge(input.deviceId, hash));
  if (!saved.success) throw new CollectorAccessErrorV1('denied');
  const challenge: CollectorChallengeV1 = { deviceId: row.device_id, generation: saved.data.generation, accountKey: await collectorAccountKeyV1(row.tenant_id, row.actor_id), keyThumbprint: saved.data.key_thumbprint, nonce, audience: COLLECTOR_AUDIENCE_V1, method: 'POST', path: collectorProofPathV1(purpose) as CollectorChallengeV1['path'], purpose, ...(requestHash === undefined ? {} : { requestHash }), issuedAt: saved.data.issued_at, expiresAt: saved.data.expires_at };
  try { await verifyCollectorDeviceProofV1({ record: revoke ? { ...record(row), revokedAt: null } : record(row), challenge, signature: input.signature, now: this.dependencies.now(), purpose }); }
  catch { throw new CollectorAccessErrorV1('denied'); }
  return { row, hash };
}
```
e um `private async consumeFresh(row, hash)` com o bloco 300-319. Com isso, revoke, authorize e authorizeFrequency ficam com cerca de 10 linhas cada. Para 'collector-access', noncePrefixV1 retorna '', o que equivale à linha 274.
3) device-proof-v1.ts: extrair `verifyDeviceSignatureV1(publicKey, body, signature)` a partir das linhas 166-186 e reutilizar em pairing-proof-v1.ts:36-55.
Validar com `npx vitest run tests/collector` (access-service-v1, device-proof-v1, pairing-store-v1, routes-v1).

**Ganho**

Cerca de 90 linhas a menos e uma fonte única para prefixo do nonce, path e audience, o que elimina o risco de divergência entre emissão e consumo.

**Risco / cuidados da correção**

Baixo. Os testes de assinatura cobrem os três propósitos.

<details><summary>Notas da verificação</summary>

Verificador: Conferido. noncePrefixV1 (access-service-v1.ts:97-104) só é usado na emissão (145), e a consumação remonta os prefixos à mão: 'collector-revoke:' em 163, '' em 274 e 'collector-frequency:' + requestHash + ':' em 345. audience, method e path estão escritos à mão em 172-174, 283-285 e 354-356, embora collectorProofPathV1 exista (device-proof-v1.ts:12). Os blocos de fresh → evidence → collectorLeaseExpiryV1 → consumeAndAuthorize são iguais em 300-319 e 373-394. A verificação ECDSA com o prefixo 'Ecossistema.Coletor.DeviceProof.v1\0' está duplicada em pairing-proof-v1.ts:36-55 e device-proof-v1.ts:166-186. O helper proposto é equivalente nos três propósitos: o prefixo '' para 'collector-access' reproduz a linha 274, e passar purpose explícito equivale ao padrão 'collector-access' de verifyCollectorDeviceProofV1. É uma simplificação legítima e de severidade baixa, coberta pelos testes de tests/collector.

</details>

---

### ENX-049 · BAIXA · Código morto ou só de teste no coletor: ownedDevice, parâmetro refreshUrl, CollectorPairingStoreV1.create, ramos null/revoke opcional e .catch inútil

| Campo | Valor |
|---|---|
| Local | [`server/collector/authorization-store-v1.ts:131-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/authorization-store-v1.ts#L131-L133) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C09 |
| Outros locais | [`server/collector/routes-v1.ts:61-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L61-L78)<br>[`server/collector/routes-v1.ts:230`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L230)<br>[`server/collector/pairing-store-v1.ts:32-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/pairing-store-v1.ts#L32-L56)<br>[`server/collector/http-v1.ts:5-9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/http-v1.ts#L5-L9)<br>[`server/collector/http-v1.ts:99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/http-v1.ts#L99)<br>[`server/collector/http-v1.ts:129-137`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/http-v1.ts#L129-L137)<br>[`server/collector/device-proof-v1.ts:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/device-proof-v1.ts#L52) |

**Evidência**

`````ts
authorization-store-v1.ts:131-133 async ownedDevice(...) { return (await this.ownedKey(...)) !== null; }  (grep: nenhum chamador no repositório, nem em testes)
routes-v1.ts:66 refreshUrl?: string, e :73 `<meta http-equiv="refresh" ...>` — nenhuma das 11 chamadas page( passa 5º argumento
pairing-store-v1.ts:32-56 async create(...) — produção usa só createAdmitted (routes-v1.ts:421); create aparece só em tests/collector/pairing-store-v1.test.ts:51 e tests/collector/pairing-admission-v2.integration.test.ts:83,146
http-v1.ts:5-6 Partial<Pick<CollectorAccessServiceV1, 'revoke'>>; :99 if (!service.revoke) throw new Error('unavailable'); :129 service: CollectorAccessPortV1 | null; :136-137 — único chamador (routes-v1.ts:488) passa runtime.access, que nunca é null e sempre tem revoke
routes-v1.ts:230 await unseal(...).catch(() => null) — unseal nunca rejeita (sealed.ts:68-85 retorna null no catch)
device-proof-v1.ts:52 const challengeSchema = collectorChallengeSchemaV1; e http-v1.ts:9 const challenge = collectorChallengeSchemaV1;
`````

**Problema**

São métodos, parâmetros e ramos sem uso em produção. O `create` é um método de produção usado apenas como fixture e que contorna o orçamento de pareamento (create_pairing_limited_v2). Os ramos `service null` e `revoke` opcional existem só para os testes de http-v1. O `.catch` é inalcançável, e os aliases só acrescentam nomes.

**Correção necessária (passo a passo, linha a linha)**

1) authorization-store-v1.ts:131-133: apagar ownedDevice.
2) routes-v1.ts:61-78: remover o parâmetro refreshUrl e a linha 73.
3) pairing-store-v1.ts:32-56: remover create. Nos testes, usar um helper local com o mesmo INSERT das linhas 42-43 via `sql.query`/`connection.unsafe`, ou `createAdmitted('client:' + 'a'.repeat(64), ...)` quando o orçamento não for o objeto do teste.
4) http-v1.ts: `export type CollectorAccessPortV1 = Pick<CollectorAccessServiceV1, 'challenge' | 'authorize' | 'revoke'>;`, apagar a linha 99, tipar `service: CollectorAccessPortV1` e apagar 136-137. Em tests/collector/http-v1.test.ts:17, acrescentar `revoke: vi.fn()`; o teste das linhas 19-26 (service null) pode ser removido, porque runtime nulo já gera 503 ACCESS_NOT_CONFIGURED em routes-v1.ts:522-523.
5) routes-v1.ts:230: `? await unseal(cookie, env.SESSION_SECRET, 'collector-return')`.
6) device-proof-v1.ts:52: remover o alias e usar collectorChallengeSchemaV1 nas linhas 53, 88, 116 e 144. Em http-v1.ts:9, o mesmo na linha 80.
Validar com `npx vitest run tests/collector` e `npx tsc -p tsconfig.server.json --noEmit`.

**Ganho**

Cerca de 45 linhas a menos e nenhum método de produção que contorne o limite de pareamentos.

**Risco / cuidados da correção**

Baixo, restrito a ajustes de testes.

<details><summary>Notas da verificação</summary>

Verificador: Todos os itens foram conferidos com grep. ownedDevice (authorization-store-v1.ts:131-133) não tem chamador, nem em testes. O parâmetro refreshUrl (routes-v1.ts:66 e 73) não é passado por nenhuma das 11 chamadas de page(). CollectorPairingStoreV1.create (pairing-store-v1.ts:32-56) só aparece em tests/collector/pairing-store-v1.test.ts:51 e pairing-admission-v2.integration.test.ts:83/146; a produção usa createAdmitted (routes-v1.ts:421). handleCollectorAccessRequestV1 tem um único chamador (routes-v1.ts:488), que passa runtime.access, nunca nulo e sempre com revoke, então http-v1.ts:5-6, 99 e 136-137 servem apenas ao teste de http-v1.test.ts:19-26. unseal nunca rejeita (sealed.ts:68-85, tudo no try com retorno null), o que torna inútil o `.catch` de routes-v1.ts:230. Os aliases ficam em device-proof-v1.ts:52 (usado em 53, 88, 116, 144) e http-v1.ts:9 (usado em 80). As linhas citadas estão corretas, os ajustes de teste estão listados, e a severidade baixa é adequada.

</details>

---

### ENX-050 · BAIXA · http-v1 reimplementa a leitura limitada de JSON que server/http/security.ts já oferece (readBoundedJson)

| Campo | Valor |
|---|---|
| Local | [`server/collector/http-v1.ts:47-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/http-v1.ts#L47-L72) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C09 |

**Evidência**

`````ts
http-v1.ts:47-72
async function body(request: Request): Promise<unknown> {
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))
    throw new Error('invalid-body');
  const reader = request.body?.getReader();
  ... if (count > 2048) throw new Error('invalid-body'); ...
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}
server/http/security.ts:117-129 export async function readBoundedJson(request, maxBytes = 16_384) { if (mediaType(request) !== 'application/json') throw new HttpError(415, ...); const bytes = await readBoundedBody(request, maxBytes); ... }
routes-v1.ts:409 const value = await readBoundedJson(request, 2048);  (mesmo coletor, mesmo limite)
`````

**Problema**

São duas implementações da mesma regra (Content-Type JSON, limite de 2048 bytes, parse) no mesmo módulo do coletor. A cópia não rejeita cedo pelo Content-Length e aceita qualquer tipo que comece com 'application/json' (por exemplo 'application/jsonx'), enquanto readBoundedJson compara o media type exato. São 26 linhas a manter em paralelo.

**Correção necessária (passo a passo, linha a linha)**

http-v1.ts:47-72: apagar `body`, importar `{ readBoundedJson } from '../http/security'` e trocar a linha 139: ANTES `const input = await body(request);` → DEPOIS `const input = await readBoundedJson(request, 2048);`. O accessFailure continua devolvendo 400 para qualquer erro que não seja CollectorAccessErrorV1 (incluindo HttpError 413/415), então os testes de tests/collector/http-v1.test.ts:36-47 ('rejects oversized, extra fields...') seguem com 400. Se o achado de classificação de falhas (503) for aplicado, tratar HttpError como 400. Validar com `npx vitest run tests/collector/http-v1.test.ts`.

**Ganho**

Menos 26 linhas e uma única regra de leitura de corpo em todo o servidor.

**Risco / cuidados da correção**

Baixo: Content-Type com sufixo inválido passa a 400 por 415, mas o status externo continua 400.

<details><summary>Notas da verificação</summary>

Verificador: Conferido. body() (http-v1.ts:47-72) reimplementa readBoundedJson (server/http/security.ts:117-129, com readBoundedBody em 66-98), que routes-v1.ts:409 já usa com o mesmo limite de 2048. As diferenças reais são três: startsWith aceita 'application/jsonx', enquanto mediaType exige o tipo exato e ignora parâmetros como charset; não há rejeição antecipada por Content-Length; e o TextDecoder é fatal, enquanto readBoundedJson substitui bytes inválidos, que depois os schemas zod de UUID e base64url recusam de qualquer forma. Externamente nada muda, porque accessFailure (110-113) transforma HttpError 413/415/400 em 400, como esperam os testes de http-v1.test.ts:36-47. A troca na linha 139 é segura, e a severidade baixa é adequada.

</details>

---

### ENX-051 · BAIXA · Gerador de páginas do Coletor tem parâmetro refreshUrl nunca usado e o CSS fixo é servido como no-store

| Campo | Valor |
|---|---|
| Local | [`server/collector/routes-v1.ts:61-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L61-L78) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
| Outros locais | [`server/collector/routes-v1.ts:506-511`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L506-L511) |

**Evidência**

`````ts
server/collector/routes-v1.ts:61-73
function page(title, body, status = 200, headers = {}, refreshUrl?: string): Response {
  ...
    ${refreshUrl ? `<meta http-equiv="refresh" content="0;url=${escaped(refreshUrl)}">` : ''}
grep: as 12 chamadas de page() (linhas 121, 132, 177, 197, 251, 275, 287, 303, 309, 314, 374) passam no máximo 4 argumentos.
routes-v1.ts:506-511: '/frequency-collector/style.css' com 'Cache-Control': 'no-store' para uma constante (linha 79).
`````

**Problema**

Um caminho de redirecionamento por meta refresh com URL interpolada existe sem uso (superfície e leitura desnecessárias). O CSS constante é baixado de novo a cada página do Coletor.

**Correção necessária (passo a passo, linha a linha)**

1) routes-v1.ts:66 remover o parâmetro refreshUrl e a linha 73.
2) routes-v1.ts:509: 'Cache-Control': 'public, max-age=3600' (o conteúdo só muda com deploy; ou acrescentar ?v=<hash> no link da linha 74 e usar immutable).
3) Testes: tests/collector/routes-v1.test.ts sem mudança de expectativa (nenhum teste usa refreshUrl); se algum teste fixa o Cache-Control do CSS, ajustar.
4) Validação: abrir /frequency-collector/connect em produção.

**Ganho**

Menos código no gerador de HTML e uma requisição a menos por página do Coletor.

**Risco / cuidados da correção**

Nenhum.

---

### ENX-052 · BAIXA · Resquícios do D1: GRADEBOOK_D1 e o provedor 'd1' ainda declarados e repassados pelo env, sem binding nem leitor

| Campo | Valor |
|---|---|
| Local | [`server/env.ts:15-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L15-L73) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C08 |
| Outros locais | [`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L59)<br>[`tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts:166`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts#L166)<br>[`tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts:41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts#L41)<br>[`.github/workflows/deploy-cloudflare-pages.yml:217`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L217) |

**Evidência**

`````ts
server/env.ts:17 (`| 'GRADEBOOK_D1'` no Omit), 31 (`GRADEBOOK_STORAGE_PROVIDER?: 'd1' | 'postgres';`), 32 (`GRADEBOOK_D1?: unknown;`), 72 (`GRADEBOOK_STORAGE_PROVIDER: z.enum(['d1', 'postgres']).optional()`) e 73 (`GRADEBOOK_D1: z.unknown().optional()`). Conforme AGENTS.md, verifiquei o uso físico: nenhum código de produção lê env.GRADEBOOK_D1. A única ocorrência fora dos testes é server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:59, que a sobrescreve com undefined. O wrangler.jsonc não tem d1_databases, e o deploy faz `d1_databases: []` e `delete config.d1_databases` (deploy-cloudflare-pages.yml:217-221), além de recusar provider diferente de 'postgres' (linha 184). Todas as rotas tratam 'd1' igual a ausente (por exemplo assessment-names-routes-v1.ts:75 `!== 'postgres'`). O Omit também cita chaves que não existem em Cloudflare.Env (worker-configuration.d.ts:3-18).
`````

**Problema**

server/env.ts declara GRADEBOOK_D1 no Omit (17), no tipo (32) e no schema (73: `GRADEBOOK_D1: z.unknown().optional()`), e aceita GRADEBOOK_STORAGE_PROVIDER 'd1' (31 e 72). Segundo official-gradebook-database-v1.ts:39, PostgreSQL é o único provedor suportado. O wrangler.jsonc não declara D1, e o deploy exige 'postgres' (deploy-cloudflare-pages.yml:184) e zera d1_databases (217-221). Nenhum código de produção lê env.GRADEBOOK_D1. A única ocorrência fora dos testes é a blindagem `GRADEBOOK_D1: { value: undefined ... }` (official-gradebook-database-v1.ts:59). Como o schema declara a chave, validateEnv hoje repassa um eventual binding D1 residual em vez de descartá-lo, e a blindagem só existe por causa disso. Essa compatibilidade com um formato retirado também mantém cerca de 15 pontos de teste dedicados a um binding inexistente.

**Correção necessária (passo a passo, linha a linha)**

1. server/env.ts:17: remover `| 'GRADEBOOK_D1'`. Linha 32: remover `GRADEBOOK_D1?: unknown;`. Linha 73: remover `GRADEBOOK_D1: z.unknown().optional(),`. Com isso, validateEnv (strip do zod) passa a descartar qualquer GRADEBOOK_D1 residual.
2. server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:59: remover `GRADEBOOK_D1: { value: undefined, enumerable: true, configurable: true },` e ajustar o comentário de 55. Todos os chamadores passam o env validado: functions/[[path]].ts:497/504 (env de validateEnv em 517), functions/api/gradebook/audit-treatment.ts:35, import-diagnostics.ts:194, import-persistence.ts:208 e server/collector/frequency-http-v2.ts:86, que recebe o env do roteador principal. Se o responsável preferir manter a defesa em profundidade sem custo, mantenha a linha e o teste f9 de 166.
3. Opcional: env.ts:31 e 72 passam a aceitar só 'postgres' (`GRADEBOOK_STORAGE_PROVIDER?: 'postgres'` e `z.literal('postgres').optional()`). Efeito: um valor 'd1' passa a derrubar validateEnv em todas as rotas, em vez de gerar 503 por rota. O deploy já recusa esse valor, e preview e local usam 'postgres' (build/adm-preview-gradebook-v1.ts:158). Se aplicar, trocar 'd1' por undefined em tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts:116 e 177, tests/gradebook/operational-workspace/relational-workspace-v2.test.ts:441 e tests/gradebook/student-experience/names-http-v1.test.ts:73.
4. Testes que usam GRADEBOOK_D1 como sentinela legada, a ajustar ou remover: tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts:166 (só se o passo 2 for aplicado); tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts:41, 50, 122, 124, 178, 191 e 209; tests/gradebook/http/legacy-retirement-1079.test.ts:81 e 150; tests/gradebook/performance-http/performance-routes-v1.test.ts:127; tests/gradebook/operational-workspace/teacher-assignment-maintenance-http-v1.test.ts:58 (`satisfies RuntimeEnv`, que quebra o typecheck), 85 e 104; tests/gradebook/operational-workspace/operational-workspace-http-v1.test.ts:21, 99 e 120. Manter tests/cloudflare-paid-runtime.test.ts:32-33 e tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts:115, que garantem a ausência.
Validação: Grep por GRADEBOOK_D1 deve encontrar só docs/history e os testes de ausência; npm run verify.

**Ganho**

Remove compatibilidade com um formato que não existe mais, simplifica o tipo RuntimeEnv e cerca de 15 pontos de teste dedicados a um binding inexistente.

**Risco / cuidados da correção**

Baixo. Nenhum caminho de produção lê a chave. É preciso atualizar os testes listados.

<details><summary>Notas da verificação</summary>

Verificador: Real: nenhum código de produção lê env.GRADEBOOK_D1. A única ocorrência é a blindagem em official-gradebook-database-v1.ts:59. O wrangler.jsonc não tem D1, e o deploy recusa provider diferente de 'postgres' (deploy-cloudflare-pages.yml:184) e zera d1_databases (217-221). A correção, porém, está incompleta e omite um efeito colateral. (1) Faltou na lista tests/gradebook/student-experience/names-http-v1.test.ts:73, que usa provider 'd1', e official-gradebook-database-v1.test.ts:116 (it.each([undefined,'d1'])). (2) teacher-assignment-maintenance-http-v1.test.ts:58 usa `satisfies RuntimeEnv` e quebra o typecheck assim que a chave sair do tipo. (3) Restringir o enum a 'postgres' troca o fail-closed por rota (503) por uma falha global de validateEnv em todas as rotas, inclusive o login, se o valor 'd1' aparecer. (4) Tirar GRADEBOOK_D1 do schema faz validateEnv descartar qualquer binding D1 residual, o que é mais seguro do que hoje, quando o schema o repassa. É isso que torna a blindagem da linha 59 redundante, já que todos os chamadores passam por validateEnv. Severidade baixa mantida.

</details>

---

### ENX-053 · BAIXA · Comando do Conselho repete a consulta de idempotência 3 vezes e a decisão anterior 2 vezes na transação SERIALIZABLE com lock do ano

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/council/relational-council-v3.ts:822-845`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L822-L845) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C10 |
| Outros locais | [`server/gradebook/application/council/relational-council-v3.ts:752`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L752)<br>[`server/gradebook/application/council/relational-council-v3.ts:567-571`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L567-L571) |

**Evidência**

`````ts
relational-council-v3.ts:822 `const duplicate = await idempotency(db, request);`
:823-830 `const previousDecision = request.operation === 'decision' ? await first(db, 'SELECT decisao FROM gradebook.conselho_decisao WHERE aluno_id=$1', [request.studentId]) : null;`
:831 `const result = await mutate(db, request, actorId);` → mutate:752 `const duplicate = await idempotency(db, request);` (mesma consulta)
:833 `if (duplicate === 'new' && (await idempotency(db, request)) === 'same') {` (terceira vez)
writeDecisionV3:567-571 `SELECT decisao,justificativa FROM gradebook.conselho_decisao WHERE aluno_id=$1` (de novo).
`````

**Problema**

O execute não sabe se mutate escreveu e por isso relê conselho_idempotencia antes e depois; também relê a decisão anterior que writeDecisionV3 consulta outra vez e que já está em workspace.students[].decision. São 3 a 4 round-trips extras por comando dentro de uma transação SERIALIZABLE que segura o lock exclusivo (613, ano), o que bloqueia importações do ano nesse intervalo.

**Correção necessária (passo a passo, linha a linha)**

1) Fazer mutate retornar `{ response: RelationalCouncilResponseV3; written: boolean; academicChange: boolean }`: 'same'/'conflict'/falhas → written false; openSessionV3/reopenSessionV3/closeSessionV3/recordStudentV3 → written true após recordIdempotency.
2) Em recordStudentV3 (654-671), calcular `academicChange = request.operation === 'decision' && student.decision?.code !== request.decision` e passar `student.decision` para writeDecisionV3, que deixa de fazer o SELECT 567-571 (usar `previous = student.decision ? { decisao: student.decision.code, justificativa: student.decision.justification } : null`).
3) execute 822-845 ANTES: duplicate + previousDecision + mutate + nova idempotency. DEPOIS:
  const { response, written, academicChange } = await mutate(db, request, actorId);
  if (written) await recordResetWriteV1(db, request.year, 'council', { changed: academicChange, studentIds: request.operation === 'decision' ? [request.studentId] : [] });
  return response;
4) Testes: tests/gradebook/council-v3/* e tests/student-portal/revisions/council-revisions-v1.test.ts (contadores acadêmico/reset por comando e repetição idempotente) devem continuar verdes.

**Ganho**

Remove 3 a 4 consultas por comando sob lock exclusivo do ano e deixa explícito quando houve escrita, sem reconsultar o banco para descobrir.

**Risco / cuidados da correção**

Baixo, desde que a decisão do workspace seja a mesma linha de conselho_decisao (o aluno está entre os vínculos correntes da turma, que é a condição para recordStudentV3 prosseguir).

---

### ENX-054 · BAIXA · dropUnboundStudentsV1 duplica a detecção e remoção de aluno fora da Relação que holdNameMismatchesV1 já implementa

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/import/unbound-students-v1.ts:16-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/unbound-students-v1.ts#L16-L47) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C10 |
| Outros locais | [`server/gradebook/onedrive-sync/server-audit-v1.ts:221-284`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/server-audit-v1.ts#L221-L284)<br>[`server/gradebook/application/import/import-service.ts:46-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-service.ts#L46-L78)<br>[`functions/api/gradebook/import-persistence.ts:163-169`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L163-L169) |

**Evidência**

`````ts
unbound-students-v1.ts:28-31
  const numbers = new Set([...offer.trimestres.flatMap((term) => term.alunos.map(([numero]) => numero)), ...(offer.recuperacao ?? []).map(([numero]) => numero)]);
:36-44
  const present = <T extends readonly [number, ...unknown[]]>(row: T) => !missing.has(row[0]);
  return { ...offer, trimestres: offer.trimestres.map((term) => ({ ...term, alunos: term.alunos.filter(present) })) as unknown as typeof offer.trimestres, recuperacao: offer.recuperacao === null ? null : offer.recuperacao.filter(present) };
server/gradebook/onedrive-sync/server-audit-v1.ts:227-230 (mesmo conjunto de números) e :265-283 withHeldAndMissingV1 (mesmo filtro `present` e o mesmo cast `as unknown as OfferV1['trimestres']`). holdNameMismatchesV1 (:168-173) já detecta e remove 'student-not-in-relation' quando relationNames não está vazio. Na rota manual (functions/api/gradebook/import-persistence.ts:166-167) dropUnboundStudentsV1 roda antes de holdManualNameMismatchesV1, que chama holdNameMismatchesV1 com o mesmo relationNames.
`````

**Problema**

A regra 14b (aluno da planilha fora da Relação sai do envio, com aviso) tem duas implementações: uma para a importação manual e outra para o OneDrive. Na importação manual com nomes, a segunda passa a não ter efeito porque a primeira já removeu os alunos. São dois lugares a manter coerentes (formato da chave, normalização da turma, tratamento de turma ausente) e dois casts inseguros iguais. import-service.ts:46-78 (filterOffer) é uma terceira variante do mesmo filtro por número.

**Correção necessária (passo a passo, linha a linha)**

Unificar no helper do OneDrive, que unbound-students-v1.ts já importa (linha 7):
1) Em holdManualNameMismatchesV1 (54-75), não retornar cedo quando `nomes` faltar: montar `sheetNames` vazio e chamar sempre `holdNameMismatchesV1(rest, sheetNames, relationNames)`; mapear para warnings os itens com `item.studentNumber` e code 'student-name-mismatch' ou 'student-not-in-relation' (`{ code: item.code, classCode: item.classCode!.trim().toUpperCase(), number: item.studentNumber! }`). Ignorar o item de turma inteira (classNotInRelationItemV1, sem studentNumber), mantendo a recusa da turma pelo writer como hoje.
2) Apagar dropUnboundStudentsV1 (16-47) e boundStudentsFromNamesV1 (77-87).
3) functions/api/gradebook/import-persistence.ts:166-169: ANTES `const dropped = dropUnboundStudentsV1(canonical, boundStudentsFromNamesV1(relation)); const held = holdManualNameMismatchesV1(dropped.request, relation); sent = held.request; unbound = [...dropped.warnings, ...held.warnings];` DEPOIS `const held = holdManualNameMismatchesV1(canonical, relation); sent = held.request; unbound = held.warnings;` e remover os imports (16-17).
4) Alternativa mínima: manter dropUnboundStudentsV1, mas trocar 28-44 por um `offerStudentNumbersV1(offer)` exportado de server-audit-v1 e `withHeldAndMissingV1(offer, new Set(), missing)` (exportá-lo).
5) Testes: os de importação manual com aluno fora da Relação (grep 'student-not-in-relation' em tests/gradebook) devem manter os mesmos avisos; a ordem pode variar.

**Ganho**

Uma única implementação da regra 14b para manual e OneDrive, cerca de 40 linhas a menos e um cast inseguro a menos.

**Risco / cuidados da correção**

Baixo. Os avisos continuam com o mesmo formato; só a ordem pode mudar.

---

### ENX-055 · BAIXA · Leituras 'context' e 'center' (fichas das antigas Centrais) e buscas de aluno/professor/disciplina do workspace V2 ficaram sem consumidor após a retirada das Centrais

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/operational-workspace/relational-workspace-v2.ts:68-217`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/operational-workspace/relational-workspace-v2.ts#L68-L217) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X8, C10 |
| Outros locais | [`shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2.ts:20-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2.ts#L20-L58),63-111,157-213,222,238-243,260-261,286-296<br>[`docs/gradebook/CENTERS_UI_RETIREMENT_20261009.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/CENTERS_UI_RETIREMENT_20261009.md) |

**Evidência**

`````ts
Únicos usos de requestOperationalWorkspaceV2 em src/: gradebook-year-provider.tsx:78-80 (operation 'bootstrap') e accounts-client-v2.ts:46-52 via adminClassCatalogRequestV2 (shared/student-portal-contracts/admin-read-v2.ts:27-47: operation 'search', kind 'class-group'). grep "operation: 'center'" / "operation: 'context'" em src/ não encontra nada. No servidor seguem vivos: relational-workspace-v2.ts:68-98 (toBinding/toOffer/orderOffers), :100-114 (ENTITY_SQL/OFFER_FILTER), :115-165 (loadCenter), :188-211 (contexto com 7 contagens) e :213-217 (center); a busca (:219-246) faz UNION de alunos (com LEFT JOIN em vinculo/turma), turmas, professores e disciplinas. docs/gradebook/CENTERS_UI_RETIREMENT_20261009.md (tabela 'Fronteira preservada') registra que context/center foram mantidos apenas por 'compatibilidade'.
`````

**Problema**

A tela Centrais foi retirada em 09/10/2026, mas o servidor e o contrato mantêm ~150 linhas de leitura de fichas (vínculos, ofertas, contagens) e validações de resposta correspondentes (~110 linhas em operational-workspace-transport-v2.ts) sem nenhum chamador. É código que precisa acompanhar mudanças de schema (vinculo/oferta) e de testes sem entregar valor. A decisão de preservar foi deliberada, por isso é 'avaliar com o responsável'.

**Correção necessária (passo a passo, linha a linha)**

Se o responsável confirmar que as Centrais não voltarão, abrir issue [BN][CONTRATO] (contrato compartilhado) e:
1. shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2.ts: remover WorkspaceBindingV2 (:20-27), WorkspaceOfferV2 (:28-33), WorkspaceCountsV2 (:34-42), WorkspaceCenterV2 (:47-58), os membros 'context' e 'center' das uniões OperationalWorkspaceRequestV2/ResponseV2 (:63-79, :82-111), os validadores binding/offer/counts/center (:157-213) e os ramos correspondentes em isOperationalWorkspaceRequestV2 (:222, :238-243), isOperationalWorkspaceResponseV2 (:260-261) e workspaceResponseMatchesRequestV2 (:286-296). Opcionalmente restringir WORKSPACE_KINDS_V2 a 'class-group' se a busca 'all'/'student'/'teacher'/'subject' também não tiver uso.
2. server/gradebook/application/operational-workspace/relational-workspace-v2.ts: apagar :68-165 e os ramos :188-217; manter bootstrap e search.
3. Testes: tests/gradebook/operational-workspace/relational-workspace-v2.test.ts (11 ocorrências), relational-workspace-client-v2.test.ts (4), relational-council-flag-v2.test.ts (1) e tests/gradebook/performance/relational-performance-ui-v2.test.ts.
4. src/adm-preview/main.tsx:98-104 continua válido (só usa a busca de turmas).
Validação: seletor de ano do Centro e catálogo de turmas do Painel do Aluno (inclusive turmas sem contas).

**Ganho**

≈260 linhas de produção e de contrato a menos e menor superfície de leitura do endpoint operational-workspace.

**Risco / cuidados da correção**

Baixo para o runtime; a retirada impede reativar a UI das Centrais sem reescrever o serviço (por isso depende de confirmação).

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C10** — Workspace operacional V2: operações 'center', 'context' e buscas por aluno/professor/disciplina sem consumidor e abertas à área 'painel-do-aluno' ([`server/gradebook/application/operational-workspace/relational-workspace-v2.ts:68-241`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/operational-workspace/relational-workspace-v2.ts#L68-L241))

  Correção proposta por esse lote:

  Issue [BN][CONTRATO]:
  1) shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2.ts:63-79: remover as variantes 'context' e 'center' de OperationalWorkspaceRequestV2 e restringir 'search' a `kind: 'class-group'`; :89-109: remover as respostas 'context' e 'center'; :224 e :235-240: remover os ramos correspondentes do validador; remover os tipos de center/counts e as checagens de resposta (~291-294).
  2) relational-workspace-v2.ts: apagar as linhas 68-165 e 188-218, e os imports de compareSourceSubjectPresentationV1 e PT_BR_COLLATOR_V1 (17-18). Substituir o CTE de busca (219-241) por:
    SELECT 'class-group' AS kind,t.id,t.codigo AS label,t.nome AS description FROM gradebook.turma t
    WHERE t.ano=$1 AND position(lower($2) in lower(t.codigo))>0
    ORDER BY lower(t.codigo) COLLATE "C",t.id LIMIT $3 OFFSET $4
    com parâmetros [request.year, request.query.trim(), request.limit + 1, request.offset].
  3) Testes: ajustar tests/gradebook/operational-workspace/relational-workspace-v2.test.ts, relational-workspace-client-v2.test.ts e relational-council-flag-v2.test.ts, removendo os casos de 'center'/'context'. O preview (src/student-portal-admin-preview/preview-fetch-v1.tsx:269-289) já só simula class-group.
  4) Validar com npm run verify e conferir o seletor de ano e o catálogo de turmas do Painel do Aluno.

</details>

---

### ENX-056 · BAIXA · Regra 'atinge o mínimo' reimplementada fora do núcleo em 5 lugares e máximo anual (100) recalculado em 5 arquivos, um deles fixo em 100_000

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:29-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L29-L133) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | X9 |
| Outros locais | [`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L32)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:371-378`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L371-L378)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:412`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L412)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:452-458`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L452-L458)<br>[`server/gradebook/application/results/relational-performance-facts-v2.ts:55-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/results/relational-performance-facts-v2.ts#L55-L56)<br>[`src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts:4-6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts#L4-L6)<br>[`server/student-portal/academic/term-closing-v1.ts:23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L23)<br>[`server/student-portal/academic/term-closing-v1.ts:83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L83)<br>[`server/student-portal/academic/term-closing-v1.ts:179`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L179)<br>[`server/gradebook/application/read-models/performance/performance-learning-v1.ts:71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-learning-v1.ts#L71) |

**Evidência**

`````ts
performance-analysis-v3.ts:30   const ANNUAL_MAXIMUM = TERMS.reduce((sum, term) => sum + SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[term], 0);
performance-analysis-v3.ts:130-133  } else if (
    BigInt(raw.valueMilli!) * BigInt(ANNUAL_MAXIMUM) >=
    BigInt(raw.maximumMilli!) * BigInt(minimum)
  ) {
performance-analytics-v6.ts:32  const ANNUAL_MAXIMUM = TERMS.reduce(...)
performance-analytics-v6.ts:376-377  BigInt(fact.valueMilli!) * BigInt(ANNUAL_MAXIMUM) < BigInt(effectiveMaximum) * BigInt(minimum),
relational-performance-facts-v2.ts:56  const ANNUAL_MAXIMUM = TERMS.reduce(...)
resolve-student-mark-presentation-v1.ts:4-6  const annualMaximum = BigInt(([1, 2, 3] as const).reduce(...))
term-closing-v1.ts:23  const ANNUAL_MAXIMUM_MILLI = 100_000;
term-closing-v1.ts:83  const minimumRatio = input.minimumApprovalMilli / ANNUAL_MAXIMUM_MILLI;
performance-learning-v1.ts:71  facts.filter((fact) => (fact.valueMilli! / fact.maximumMilli!) * 100 < minimumPercent)
`````

**Problema**

O núcleo já tem a regra em resolveStudentMarkPresentationV1 (`BigInt(value) * annualMaximum >= BigInt(maximum) * BigInt(minimum)`), mas ela é copiada à mão em performance-analysis-v3 (bucket), performance-analytics-v6 (instrumentos 'below' e gapMilli), performance-learning-v1 (em ponto flutuante) e term-closing-v1 (razões float), e a soma 30+30+40 é recalculada em cinco arquivos, um deles com o literal 100_000 desconectado de SIMPLIFIED_TERM_MAXIMUM_MILLI_V1. Hoje os resultados coincidem (testei: com inteiros até 100 000 a diferença mínima entre as razões, 1/(40 000·100 000), é muito maior que o erro do double), mas é exatamente o tipo de 'cálculo concorrente' que a regra do projeto proíbe: se um máximo de trimestre mudar no motor, term-closing-v1 continua usando 100 e passa a classificar diferente do BN.

**Correção necessária (passo a passo, linha a linha)**

1) src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts (após a linha 7): exportar
  export const SIMPLIFIED_ANNUAL_MAXIMUM_MILLI_V1 = SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[1] + SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[2] + SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[3];
  export function meetsMinimumMilliV1(valueMilli: number, maximumMilli: number, minimumApprovalMilli: number): boolean {
    return BigInt(valueMilli) * BigInt(SIMPLIFIED_ANNUAL_MAXIMUM_MILLI_V1) >= BigInt(maximumMilli) * BigInt(minimumApprovalMilli);
  }
2) resolve-student-mark-presentation-v1.ts:4-6 e 19: remover `annualMaximum` e retornar `meetsMinimumMilliV1(valueMilli, maximumMilli, minimumApprovalMilli)` depois do parse (o parse zod continua para entrada externa).
3) performance-analysis-v3.ts:30 remover ANNUAL_MAXIMUM; 130-133 DEPOIS `} else if (meetsMinimumMilliV1(raw.valueMilli!, raw.maximumMilli!, minimum)) {`.
4) performance-analytics-v6.ts:32 trocar por import da constante; 374-378 DEPOIS `recorded.filter(({ fact }) => !meetsMinimumMilliV1(fact.valueMilli!, effectiveMaximum, minimum)).length`; 412 e 452-458 passam a usar SIMPLIFIED_ANNUAL_MAXIMUM_MILLI_V1.
5) relational-performance-facts-v2.ts:55-56 e 198: usar a constante exportada.
6) performance-learning-v1.ts:71: DEPOIS `facts.filter((fact) => !meetsMinimumMilliV1(fact.valueMilli!, fact.maximumMilli!, projection.minimumApprovalMilli)).length >= 2` (remove o float; `minimumPercent` deixa de ser necessário em termRecurrenceV1 — conferir chamadores em cellLearningV1).
7) server/student-portal/academic/term-closing-v1.ts:23 remover ANNUAL_MAXIMUM_MILLI e usar SIMPLIFIED_ANNUAL_MAXIMUM_MILLI_V1 nas linhas 83 e 179.
8) Grep de verificação: `grep -rn "ANNUAL_MAXIMUM\|annualMaximum\|100_000" server src/gradebook-domain` deve sobrar só a constante do motor. Testes: suites de engine e performance (tests/gradebook/engine, tests/gradebook/performance) sem mudança de expectativa.

**Ganho**

Uma única regra de 'atinge o mínimo' e uma única fonte do máximo anual; elimina o único caminho em float (learning) e o literal desconectado (term-closing).

**Risco / cuidados da correção**

Muito baixo; resultados idênticos aos atuais.

<details><summary>Notas da verificação</summary>

Verificador: Conferido no código atual: a comparação 'valor × máximo anual ≥ máximo × mínimo' está em resolve-student-mark-presentation-v1.ts:7-9/19 (núcleo) e é copiada em performance-analysis-v3.ts:130-133, performance-analytics-v6.ts:374-377 (e a lacuna em 452-458). Aparece em ponto flutuante em performance-learning-v1.ts:71 e term-closing-v1.ts:83/179, este com o literal desconectado `const ANNUAL_MAXIMUM_MILLI = 100_000` (linha 23). A soma 30+30+40 se repete em performance-analysis-v3.ts:30, performance-analytics-v6.ts:32 e relational-performance-facts-v2.ts:56. Isso contraria a regra do AGENTS.md de uma regra acadêmica em um único núcleo. A correção é segura: PerformanceProjectionV2 já carrega minimumApprovalMilli (usado em performance-analytics-v6.ts:357), e minimumPercent continua necessário como campo de saída (analytics-v6.ts:504, learning-v1.ts:243), apenas deixa de ser usado na comparação de termRecurrenceV1. Os resultados ficam idênticos e a severidade baixa é justa.

</details>

---

### ENX-057 · BAIXA · Os opt-ins includeLearning e includeStudentDimensions do Analytics V6 são sempre enviados como true pelo único cliente; os ramos sem eles são legado

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:548-553`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L548-L553) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11 |
| Outros locais | [`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:386-391`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L386-L391)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:564`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L564)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:581`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L581)<br>[`server/gradebook/application/read-models/performance/performance-learning-v1.ts:229`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-learning-v1.ts#L229)<br>[`server/gradebook/application/read-models/performance/performance-learning-v1.ts:259-269`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-learning-v1.ts#L259-L269)<br>[`shared/gradebook-contracts/performance/performance-analytics-v6.ts:95-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-analytics-v6.ts#L95-L102)<br>[`src/features/gradebook/performance/use-performance-analytics-v6.ts:36-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/use-performance-analytics-v6.ts#L36-L37) |

**Evidência**

`````ts
performance-analytics-v6.ts:386-391: `export function buildPerformanceAnalyticsV6(matrix, projections, includeLearning = true, includeStudentDimensions = true)`.
Linhas 548-553: `return includeLearning ? { ...result, learning: buildPerformanceLearningV1(result, projections, includeStudentDimensions) } : result;`.
Linha 581: `includeInstrumentDescriptions: includeLearning === true,`; linhas 593-594: `includeLearning === true, includeStudentDimensions === true,`.
performance-learning-v1.ts:229 recebe `includeStudentDimensions = true`, e as linhas 260-269 tratam o ramo condicional.
O contrato, em shared/gradebook-contracts/performance/performance-analytics-v6.ts:95-97, diz: `// Opt-in preserves the strict response accepted by already-open older browser clients.`, seguido de `includeLearning: z.literal(true).optional()`.
O único chamador, src/features/gradebook/performance/use-performance-analytics-v6.ts:36-37, envia sempre `includeLearning: true, includeStudentDimensions: true,`. Um grep por `operation: 'analytics'` e `requestPerformanceAnalyticsV6` não acha outro emissor.
`````

**Problema**

Os ramos 'sem aprendizagem' e 'sem dimensões por aluno' só serviam para abas de navegador abertas antes da publicação da aprendizagem. Hoje nenhum cliente chega a eles, mas continuam exigindo parâmetros, condicionais no construtor, uma regra `refine` no contrato e caminhos de teste. A própria BN-DEC registrada em DECISIONS.md:300 aceita que abas antigas sejam recarregadas, em vez de manter retrocompatibilidade.

**Correção necessária (passo a passo, linha a linha)**

Abrir uma issue [BN][CONTRATO] antes de mexer no contrato. Sequência segura:
1) Servidor, sem mudar o contrato: em performance-analytics-v6.ts, remover os parâmetros das linhas 389-390. ANTES das linhas 548-553: `return includeLearning ? {...} : result;`. DEPOIS: `return { ...result, learning: buildPerformanceLearningV1(result, projections) };`. Na linha 564, `const { includeLearning, includeStudentDimensions, ...matrixRequest } = request;` passa a descartar os campos. Na linha 581, usar `includeInstrumentDescriptions: true`. Nas linhas 590-595, chamar `buildPerformanceAnalyticsV6(matrix, projections)`.
2) performance-learning-v1.ts: remover o parâmetro da linha 229 e o condicional das linhas 260-269, sempre incluindo `dimensions`.
3) Contrato, na issue própria: tornar `learning` obrigatório na resposta, retirar os dois campos opcionais e o `.refine` (performance-analytics-v6.ts do shared, linhas 95-102), e tirar os campos de use-performance-analytics-v6.ts:36-37.
4) Testes que constroem sem aprendizagem: procurar chamadas a `buildPerformanceAnalyticsV6(` com quatro argumentos e `includeLearning` em tests/gradebook/performance/*; validar com performance-learning-read-v1.test.ts e `npm run verify`.

**Ganho**

Menos parâmetros e condicionais no construtor e no contrato, e um único formato de resposta a validar.

**Risco / cuidados da correção**

Baixo: o único cliente já pede tudo. Uma aba muito antiga recusaria o campo `learning` extra, risco já aceito pelo responsável em BN-DEC anterior.

---

### ENX-058 · BAIXA · Guarda e cast de transação reescritos em cada serviço, embora já existam GradebookPostgresTransactionalPortV1 e requireTransactionDatabaseV1

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:561-567`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L561-L567) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11 |
| Outros locais | [`server/gradebook/application/read-models/performance/performance-dashboard-v5.ts:106-112`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-dashboard-v5.ts#L106-L112)<br>[`server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts:215-220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts#L215-L220)<br>[`server/gradebook/application/read-models/performance/relational-performance-v2.ts:50-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L50-L52)<br>[`server/gradebook/application/read-models/performance/relational-performance-v2.ts:560-562`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L560-L562)<br>[`server/gradebook/application/settings/assessment-names-v1.ts:19-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/assessment-names-v1.ts#L19-L36)<br>[`server/gradebook/application/settings/year-reset-v1.ts:26-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L26-L28)<br>[`server/gradebook/application/settings/year-reset-v1.ts:286-303`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L286-L303)<br>[`server/gradebook/persistence/postgres/postgres-database-v1.ts:64-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/postgres-database-v1.ts#L64-L78) |

**Evidência**

`````ts
performance-analytics-v6.ts:561-567:
```
if (!('transaction' in database) || typeof database.transaction !== 'function')
  return { transportVersion: 6, state: 'unavailable' };
...
const db = database as GradebookPostgresWritePortV1 & {
  transaction<T>(operation: (tx: GradebookPostgresTransactionV1) => Promise<T>): Promise<T>;
};
```
O mesmo padrão aparece em performance-dashboard-v5.ts:106-112, performance-term-comparison-v4.ts:215-220, relational-performance-v2.ts:50-52 e 560-562, assessment-names-v1.ts:19-21 e 32-36, year-reset-v1.ts:26-28 e 286-303, view-preferences-v1.ts:13-15, e fora do lote em performance-analysis-v3.ts:264-269.
O tipo e o helper já existem em server/gradebook/persistence/postgres/postgres-database-v1.ts:64-78: `export interface GradebookPostgresTransactionalPortV1 extends GradebookPostgresWritePortV1 { transaction<T>(...) }` e `export function requireTransactionDatabaseV1(...)`.
`````

**Problema**

Oito redefinições do mesmo tipo-interseção e da mesma verificação em tempo de execução, cada uma com um cast manual. Se a assinatura de `transaction` mudar, por exemplo para receber opções de isolamento, todas as cópias precisarão ser editadas, e os casts escondem erros de tipo.

**Correção necessária (passo a passo, linha a linha)**

1) postgres-database-v1.ts, ao lado de requireTransactionDatabaseV1 (linha 68), acrescentar a versão que não lança:
```
export function transactionalDatabaseV1(database: GradebookPostgresWritePortV1): GradebookPostgresTransactionalPortV1 | null {
  return 'transaction' in database && typeof (database as { transaction?: unknown }).transaction === 'function' ? (database as GradebookPostgresTransactionalPortV1) : null;
}
```
e fazer requireTransactionDatabaseV1 usá-la.
2) Em cada serviço, ANTES: o bloco `if (!('transaction' in database) ...)` seguido de `const db = database as ... & { transaction... }`. DEPOIS: `const db = transactionalDatabaseV1(database); if (!db) return { transportVersion: 6, state: 'unavailable' };`. Aplicar em analytics-v6:561-567, dashboard-v5:106-112, term-comparison-v4:215-220, relational-v2:560-562 (removendo o tipo TransactionDatabase das linhas 50-52), assessment-names-v1:19-21 e 32-36, e year-reset-v1:26-28, 286-288 e 303.
3) Remover os imports de `GradebookPostgresTransactionV1` que ficarem sem uso.
4) Validar com `npx tsc --noEmit` (via `npm run verify`) e com os testes dos serviços.

**Ganho**

O contrato de porta transacional passa a ter uma única definição, com cerca de 40 linhas a menos e sem casts manuais repetidos.

**Risco / cuidados da correção**

Muito baixo; é refatoração puramente de tipos, com o mesmo comportamento.

---

### ENX-059 · BAIXA · Helpers duplicados entre Analytics V6 e Aprendizagem V1 (mean, numeric, TERMS, trimestre anterior) e um campo calculado sem uso

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/performance-learning-v1.ts:13-239`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-learning-v1.ts#L13-L239) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11 |
| Outros locais | [`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:31-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L31-L41)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:86-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L86-L87)<br>[`server/gradebook/application/read-models/performance/performance-learning-v1.ts:34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-learning-v1.ts#L34) |

**Evidência**

`````ts
performance-learning-v1.ts:13-18 (`const TERMS = [1, 2, 3] as const; ... const mean = (values) => values.length ? values.reduce((sum, item) => sum + item / values.length, 0) : null; const numeric = ...`) repete performance-analytics-v6.ts:31-34 e 86-87.
performance-learning-v1.ts:232-239:
```
let reference: Term | null;
if (value.period === 2) {
  reference = 1;
} else if (value.period === 3) {
  reference = 2;
} else {
  reference = null;
}
```
O mesmo valor já está em `value.summary.movement.reference`, que analytics-v6.ts:306 preenche com `previousTermV6(period)` (linhas 38-41).
performance-learning-v1.ts:34 calcula `complete: facts.length > 0 && valid.length === facts.length,`, mas os chamadores (linhas 130-134 e 188-191) só leem `percent`, `recorded`, `expected` e `unscaled`.
`````

**Problema**

Funções idênticas mantidas em dois arquivos do mesmo read-model e uma derivação do trimestre de referência feita duas vezes sobre o mesmo objeto, que já traz o valor. O campo `complete` é calculado em cada célula e em cada trimestre de referência e depois descartado. O ganho de corrigir é pequeno, mas a mudança é segura.

**Correção necessária (passo a passo, linha a linha)**

1) performance-learning-v1.ts:232-239. DEPOIS: `const reference = value.summary.movement.reference;`. O tipo `1 | 2 | 3 | null` é compatível com `Term | null`.
2) performance-learning-v1.ts:34: remover `complete`.
3) Para mean e numeric: exportá-los de um módulo já importado pelos dois, sem criar arquivo novo, por exemplo `export const meanV1` e `numericV1` em performance-learning-v1.ts, importados por performance-analytics-v6.ts, que já importa buildPerformanceLearningV1 desse arquivo, assim não surge ciclo. Depois remover as cópias em analytics-v6.ts:33-34 e 86-87.
4) Validar com performance-learning-read-v1.test.ts e com os testes de analytics V6.

**Ganho**

Menos duplicação e menos trabalho por célula, sem mudar nenhuma saída.

**Risco / cuidados da correção**

Muito baixo.

---

### ENX-060 · BAIXA · Rótulos de situação e de decisão do Conselho duplicados entre servidor, contrato e tela

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:73-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L73-L85) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11 |
| Outros locais | [`shared/gradebook-contracts/council/relational-council-v3.ts:15-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/council/relational-council-v3.ts#L15-L19)<br>[`src/features/gradebook/performance/performance-grid-v2.tsx:34-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-grid-v2.tsx#L34-L61) |

**Evidência**

`````ts
relational-performance-v2.ts:81-85:
```
const DECISION_LABELS = {
  1: 'APROVADO PELO CONSELHO',
  2: 'REPROVADO PELO CONSELHO',
  3: 'REPROVADO POR FALTA',
} as const;
```
é idêntico a shared/gradebook-contracts/council/relational-council-v3.ts:15-19 (`export const RELATIONAL_COUNCIL_DECISIONS_V3 = Object.freeze({ 1: 'APROVADO PELO CONSELHO', ... })`).
relational-performance-v2.ts:73-80 (`STATUS_LABELS = { 1: 'Especial', 2: 'Assistido', 3: 'Desistente', 4: 'Transferido', 5: 'Falecido', 7: 'Estava no' }`) é repetido em src/features/gradebook/performance/performance-grid-v2.tsx:34-41 (STATUS_SHORT). Lá, `statusShort()` (linhas 58-61) devolve exatamente o que o servidor já envia em `student.statusLabel` (statusLabelV2, linhas 170-175): 'Em curso' para null, o rótulo de transferência para 7 e STATUS_LABELS nos demais.
`````

**Problema**

O mesmo texto de interface é mantido em três lugares. Uma mudança de redação, como a de um rótulo de decisão, pode ficar inconsistente entre a matriz de Desempenho e o Conselho, ou entre o chip de situação e o title da mesma linha (performance-grid-v2.tsx:109 já usa statusLabel no title).

**Correção necessária (passo a passo, linha a linha)**

1) relational-performance-v2.ts:81-85: remover DECISION_LABELS e importar `RELATIONAL_COUNCIL_DECISIONS_V3` de '../../../../../shared/gradebook-contracts/council/relational-council-v3'. Na linha 164, usar `{ code: decision, label: RELATIONAL_COUNCIL_DECISIONS_V3[decision] }`.
2) src/features/gradebook/performance/performance-grid-v2.tsx:34-41 e 58-61: remover STATUS_SHORT e statusShort e usar `student.statusLabel` direto. STATUS_TONE (linhas 42-49) continua para a cor.
3) Validar com tests/gradebook/performance/relational-performance-ui-v2.test.ts e relational-performance-v2.test.ts, conferindo que os textos exibidos não mudam.

**Ganho**

Cada rótulo passa a ter uma única fonte, sem risco de textos divergentes entre telas.

**Risco / cuidados da correção**

Muito baixo; os textos são idênticos.

---

### ENX-061 · BAIXA · Resto de compatibilidade no SQL: to_jsonb(y)->'nomes_avaliacoes' e COALESCE em colunas NOT NULL

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:402-411`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L402-L411) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11 |
| Outros locais | [`server/gradebook/application/settings/assessment-names-v1.ts:46-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/assessment-names-v1.ts#L46-L47)<br>[`server/gradebook/application/read-models/performance/relational-performance-v2.ts:319`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L319)<br>[`server/student-portal/academic/academic-reader-v1.ts:53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L53)<br>[`server/student-portal/admin/seal-source-batch-v1.ts:58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/seal-source-batch-v1.ts#L58)<br>[`server/student-portal/publication/self-projection-reader-v1.ts:61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/self-projection-reader-v1.ts#L61) |

**Evidência**

`````ts
relational-performance-v2.ts:404-407:
```
`SELECT ano, minimo_aprovacao, max_componentes_conselho,
COALESCE(to_jsonb(y)->'nomes_avaliacoes','{}'::jsonb) AS assessment_names,
```
Linha 411: `assessmentNamesSchemaV1.parse(year.assessment_names ?? {});`. Linha 319: `COALESCE(f.rec_rr_mask, 0) AS rec_rr_mask`; o JS já trata o null do LEFT JOIN em closing() (linha 122: `integer(row.rec_rr_mask ?? 0)`).
assessment-names-v1.ts:46-47: `COALESCE(to_jsonb(y)->'nomes_avaliacoes','{}'::jsonb) AS names, COALESCE(y.nomes_avaliacoes_versao,0)::text AS version`. O mesmo arquivo faz `UPDATE ... SET nomes_avaliacoes=$1::jsonb,nomes_avaliacoes_versao=...` (linhas 71-73), o que prova que as colunas existem.
A migration migrations/gradebook-simplified/0009_granular_observations_names_v1.sql:20-21 cria `ADD COLUMN nomes_avaliacoes jsonb NOT NULL DEFAULT '{}'::jsonb, ADD COLUMN nomes_avaliacoes_versao bigint NOT NULL DEFAULT 0`, e o baseline (docs/infra/supabase-current-baseline-v1/baseline.sql:209) traz `"rec_rr_mask" smallint DEFAULT 0 NOT NULL`.
`````

**Problema**

`to_jsonb(y)->'...'` só se justificava enquanto a coluna podia não existir num deploy misto anterior à migration 0009. Hoje ele serializa a linha inteira de ano_letivo em JSON a cada leitura de Desempenho e esconde do leitor que a coluna é obrigatória. Os COALESCE sobre colunas NOT NULL e o `?? {}` são verificações redundantes, sem caso real.

**Correção necessária (passo a passo, linha a linha)**

1) relational-performance-v2.ts:405. ANTES: `COALESCE(to_jsonb(y)->'nomes_avaliacoes','{}'::jsonb) AS assessment_names,`. DEPOIS: `y.nomes_avaliacoes AS assessment_names,`.
2) Linha 411: `assessmentNamesSchemaV1.parse(year.assessment_names)`. Antes, conferir se os fakes de teste devolvem `assessment_names`; tests/gradebook/performance/parallel-visibility-fixture-848.ts:160 já devolve, e os demais fakes de relational-performance-v2.test.ts devem ser ajustados se necessário.
3) Linha 319: `f.rec_rr_mask,` no lugar de `COALESCE(f.rec_rr_mask, 0) AS rec_rr_mask,`; o `?? 0` da linha 122 continua cobrindo o LEFT JOIN.
4) assessment-names-v1.ts:46-47. DEPOIS: `y.nomes_avaliacoes AS names, y.nomes_avaliacoes_versao::text AS version`.
5) Avaliar o mesmo padrão no Portal (`COALESCE(to_jsonb(y)->'assessment_names', ...)` em server/student-portal/academic/academic-reader-v1.ts:53, admin/seal-source-batch-v1.ts:58 e publication/self-projection-reader-v1.ts:61), onde a view já expõe `nomes_avaliacoes AS assessment_names` (migrations/student-portal/0012_granular_observations_names_v1.sql:9).
6) Validar com tests/gradebook/performance/parallel-visibility-848-sql.test.ts, tests/gradebook/student-experience/observations-names-v1.test.ts e `npm run verify`.

**Ganho**

SQL mais direto, que deixa de serializar a linha inteira em JSON a cada leitura, e menos verificações mortas.

**Risco / cuidados da correção**

Muito baixo, porque as colunas são NOT NULL com default em produção (baseline). Os fakes de teste podem precisar devolver o campo.

---

### ENX-062 · BAIXA · Preferências de visão: caminho de gravação sem transação que só o fake de teste usa, e conversão Object.entries/fromEntries redundante

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/settings/view-preferences-v1.ts:13-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/view-preferences-v1.ts#L13-L76) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11 |
| Outros locais | [`tests/gradebook/settings/view-preferences-v1.test.ts:10-46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/settings/view-preferences-v1.test.ts#L10-L46)<br>[`server/gradebook/persistence/postgres/lazy-gradebook-database-v1.ts:32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/lazy-gradebook-database-v1.ts#L32) |

**Evidência**

`````ts
view-preferences-v1.ts:13-15: `type Database = GradebookPostgresWritePortV1 & { transaction?<T>(run: ...) ... };`.
Linhas 72-76:
```
const views =
  typeof database.transaction === 'function'
    ? await database.transaction(write)
    : await write(database);
```
Em produção o banco é sempre o lazyGradebookDatabaseV1, que tem transação (lazy-gradebook-database-v1.ts:32: `transaction: async (operation) => (await open()).transaction(operation),`). O único banco sem `transaction` é o fake de tests/gradebook/settings/view-preferences-v1.test.ts:10-46.
Linha 53: `const entries = Object.entries(parsed.data.views);`, usada só na linha 61 como `JSON.stringify(Object.fromEntries(entries))`.
`````

**Problema**

O ramo `await write(database)` executa INSERT, DELETE de poda e SELECT fora de transação, e o fluxo existe apenas para acomodar o fake de teste. Isso esconde que a operação depende de atomicidade: a poda pelo OFFSET 64 deve ver o INSERT. Os demais serviços do lote devolvem 'unavailable' quando falta transação. A conversão Object.entries → Object.fromEntries recria o mesmo objeto sem necessidade.

**Correção necessária (passo a passo, linha a linha)**

1) view-preferences-v1.ts:13-15: tipar `database: GradebookPostgresTransactionalPortV1`, importando de '../../persistence/postgres/postgres-database-v1', ou tornar `transaction` obrigatório.
2) Linhas 72-76. DEPOIS: `const views = await database.transaction(write);`.
3) Linhas 53 e 61. DEPOIS: `[actorId, postgresJsonTextV1(JSON.stringify(parsed.data.views))]`, removendo `entries`.
4) tests/gradebook/settings/view-preferences-v1.test.ts:13: acrescentar ao fake `async transaction(run) { return run(port); }`.
5) view-preferences-routes-v1.ts:67-69 continua com o mesmo cast. Validar com tests/gradebook/settings/view-preferences-v1.test.ts e `npm run verify`.

**Ganho**

A atomicidade da gravação fica garantida pelo tipo, sai um ramo usado só por teste e o código fica mais curto.

**Risco / cuidados da correção**

Muito baixo.

---

### ENX-063 · BAIXA · A checagem de disponibilidade do armazenamento está copiada em 7 rotas do lote, com condições sempre verdadeiras e uma flag de ativação que não cobre a importação

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/http/assessment-names-routes-v1.ts:73-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/assessment-names-routes-v1.ts#L73-L81) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11 |
| Outros locais | [`server/gradebook/http/council-routes-v1.ts:75-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/council-routes-v1.ts#L75-L83)<br>[`server/gradebook/http/import-diagnostic-treatment-routes-v1.ts:85-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/import-diagnostic-treatment-routes-v1.ts#L85-L93)<br>[`server/gradebook/http/operational-workspace-routes-v1.ts:37-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/operational-workspace-routes-v1.ts#L37-L45)<br>[`server/gradebook/http/performance-routes-v1.ts:89-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L89-L96)<br>[`server/gradebook/http/view-preferences-routes-v1.ts:58-65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/view-preferences-routes-v1.ts#L58-L65)<br>[`server/gradebook/http/year-reset-routes-v1.ts:74-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/year-reset-routes-v1.ts#L74-L82)<br>[`server/student-identity/reconciliation/http-v1.ts:64-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L64-L71)<br>[`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:48-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L48-L71)<br>[`functions/api/gradebook/import-persistence.ts:128-150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L128-L150)<br>[`server/gradebook/http/onedrive-sync-routes-v1.ts:27-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/onedrive-sync-routes-v1.ts#L27-L29)<br>[`server/gradebook/http/operational-workspace-routes-v1.ts:24-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/operational-workspace-routes-v1.ts#L24-L35) |

**Evidência**

`````ts
assessment-names-routes-v1.ts:73-81:
```
const environment = env.RUNTIME_ENVIRONMENT ?? 'production';
if (
  env.GRADEBOOK_STORAGE_PROVIDER !== 'postgres' ||
  !['production', 'local', 'preview'].includes(environment) ||
  (environment === 'production' && env.GRADEBOOK_PRODUCTION_ENABLED !== 'true') ||
  !env.GRADEBOOK_DATABASE
) {
```
O mesmo bloco aparece em council-routes-v1.ts:75-83, import-diagnostic-treatment-routes-v1.ts:85-93, operational-workspace-routes-v1.ts:37-45, performance-routes-v1.ts:89-96, view-preferences-routes-v1.ts:58-65, year-reset-routes-v1.ts:74-82 e server/student-identity/reconciliation/http-v1.ts:64-71.
server/env.ts:3 e 55 restringem o valor com `RUNTIME_ENVIRONMENT: z.enum(RUNTIME_ENVIRONMENTS).default('production')`.
official-gradebook-database-v1.ts:55-59 sempre injeta `GRADEBOOK_DATABASE: { value: database, ... }` e, nas linhas 48-53 e 64-71, já recusa provider diferente de postgres. Esse wrapper envolve todas as rotas do lote (functions/[[path]].ts:503-511; functions/api/gradebook/audit-treatment.ts:35-41).
functions/api/gradebook/import-persistence.ts:128-150 (gravação de importação) e import-diagnostics.ts não consultam GRADEBOOK_PRODUCTION_ENABLED.
Por fim, cada rota redefine `function response(value, status) { return Response.json(value, { status, headers: NO_STORE_HEADERS_V1 }); }` (assessment-names:22-27, import-diagnostic-treatment:25-30, operational-workspace:24-29, view-preferences:19-24, year-reset:24-29), o que equivale ao `noStoreJsonV1` de server/http/security.ts:33-35.
`````

**Problema**

Das quatro condições, três nunca disparam dentro do wrapper oficial: o ambiente é um enum validado, o banco é sempre injetado e o provider já é checado pelo wrapper. A única condição efetiva é GRADEBOOK_PRODUCTION_ENABLED, herança das 'janelas autorizadas' da era D1 (docs/gradebook/D1_RUNTIME.md:23), e ela é aplicada de forma incoerente. Com a flag 'false', ficariam bloqueadas as leituras de Desempenho, as preferências de visão, o Conselho e os nomes de avaliação, enquanto a importação (import-persistence) e o Worker de sincronização do OneDrive continuariam gravando notas. Ou seja, a flag não serve como interruptor de segurança e ainda obriga a manter oito cópias da mesma checagem. Os helpers `response()` repetem o `noStoreJsonV1` existente, e o cabeçalho no-store já é aplicado a todo /api/ em functions/[[path]].ts:538-542. Há ainda duas inconsistências menores: onedrive-sync-routes-v1.ts:28 usa outro Cache-Control, e operational-workspace-routes-v1.ts:30-35 responde `contractVersion: 1` numa rota que só serve V2.

**Correção necessária (passo a passo, linha a linha)**

1) Confirmar em modo somente leitura (pelo operador /cloudflare) que GRADEBOOK_PRODUCTION_ENABLED='true' em produção. Alterar a variável no Cloudflare exige autorização e não faz parte desta correção.
2) Opção A, se a flag não for mais necessária: apagar o bloco em cada rota. ANTES (assessment-names-routes-v1.ts:73-81): o bloco acima. DEPOIS: nada, e a chamada do serviço segue direto. Repetir em council-routes-v1.ts:75-83, import-diagnostic-treatment-routes-v1.ts:85-93, view-preferences-routes-v1.ts:58-65 e year-reset-routes-v1.ts:74-82; em operational-workspace-routes-v1.ts, apagar relationalStorageReadyV2 (37-45) e o uso na 49; em performance-routes-v1.ts:89-96, `currentPerformanceDatabaseV1` vira `return (env.GRADEBOOK_DATABASE ?? null) as GradebookPostgresWritePortV1 | null;`; em student-identity/reconciliation/http-v1.ts, simplificar coreAvailableV1. Remover GRADEBOOK_PRODUCTION_ENABLED de server/env.ts:18, 30 e 71 e dos testes que o definem.
   Opção B, se a flag precisar continuar: centralizá-la num único ponto que cubra também a importação, em official-gradebook-database-v1.ts:48-49: `const configured = provider === 'postgres' && (env.RUNTIME_ENVIRONMENT !== 'production' || env.GRADEBOOK_PRODUCTION_ENABLED === 'true');`. O banco preguiçoso falha no primeiro uso, cada handler devolve o próprio DTO 'unavailable', e as oito cópias são apagadas como na opção A.
3) Trocar os helpers `response(value, status)` locais por `noStoreJsonV1(value, status)` (security.ts:33) em assessment-names, import-diagnostic-treatment, operational-workspace (noStoreJson), view-preferences, year-reset e onedrive-sync. Em operational-workspace-routes-v1.ts:31 e 34, usar `contractVersion: 2`.
4) Testes: rodar os testes HTTP de cada rota (tests/gradebook/http/*, tests/gradebook/performance-http/*, tests/gradebook/settings/*) e depois `npm run verify`.

**Ganho**

Remove cerca de 60 linhas duplicadas em oito arquivos e uma flag que dá falsa sensação de controle; se a flag ficar, ela passa a valer de fato para todas as gravações.

**Risco / cuidados da correção**

Baixo, desde que se confirme o valor em produção. Na opção B, uma requisição inválida com a flag desligada passa a devolver 400 em vez de 503.

---

### ENX-064 · BAIXA · Rota de Desempenho: capacidades calculadas e descartadas, requisição validada duas vezes e status 413/415 convertido em 400

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/http/performance-routes-v1.ts:40-232`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L40-L232) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11 |
| Outros locais | [`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:559-560`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L559-L560)<br>[`server/gradebook/application/read-models/performance/performance-dashboard-v5.ts:104-105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-dashboard-v5.ts#L104-L105)<br>[`server/gradebook/application/read-models/performance/relational-performance-v2.ts:558-559`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L558-L559)<br>[`tests/gradebook/performance-http/performance-routes-v1.test.ts:18-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance-http/performance-routes-v1.test.ts#L18-L23) |

**Evidência**

`````ts
performance-routes-v1.ts:50-59:
```
async authorizeRequest(request, env) {
  const session = await requireAuth(request, env);
  const capabilities = capabilitiesForSession(session);
  return {
    runtimeAuthorization: authorizeGradebookRuntimeV1(session, ['desempenho']),
    capabilities,
  };
},
```
O retorno é ignorado na linha 220: `await dependencies.authorizeRequest(request, env);`. Além disso, authorizeGradebookRuntimeV1 já chama capabilitiesForSession internamente (authorization-v1.ts:25).
Parse duplo, por exemplo nas linhas 135-138: `const parsed = performanceAnalyticsRequestSchemaV6.safeParse(payload); if (!parsed.success) return currentPerformanceFailureV1(6, 'invalid-request', 400); ... createPerformanceAnalyticsV6(database).execute(parsed.data)`. O serviço repete o parse em performance-analytics-v6.ts:559-560 (`performanceAnalyticsRequestSchemaV6.safeParse(input); if (!parsed.success) return { transportVersion: 6, state: 'invalid-request' }`); o mesmo ocorre em dashboard-v5.ts:104-105, term-comparison-v4.ts:213-214 e relational-performance-v2.ts:558-559. currentPerformanceStatusV1 (linhas 104-105) já converte 'invalid-request' em 400.
Linhas 228-232: `try { payload = await readBoundedJson(request, 32_768); } catch { return retiredGradebookRequestV1(null); }`, que devolve 400 até quando readBoundedJson lança HttpError 413 ou 415 (security.ts:121-122); as demais rotas do lote preservam `cause.status`.
`````

**Problema**

Há trabalho e código sem efeito. A interface de dependências declara dois campos (runtimeAuthorization e capabilities) que ninguém lê, e os testes precisam fabricá-los (performance-routes-v1.test.ts:20-21). Cada um dos cinco handlers repete o mesmo esqueleto (versão, safeParse, falha 400, execução) e valida o payload antes de o serviço validá-lo de novo. O erro de corpo grande ou de Content-Type errado perde o status correto, ao contrário das outras rotas do Banco.

**Correção necessária (passo a passo, linha a linha)**

1) Linhas 40-59. DEPOIS:
```
interface PerformanceRequestHandlerDependenciesV1 {
  authorizeRequest(request: Request, env: RuntimeEnv): Promise<void>;
}
const defaultDependencies: PerformanceRequestHandlerDependenciesV1 = {
  async authorizeRequest(request, env) {
    authorizeGradebookRuntimeV1(await requireAuth(request, env), ['desempenho']);
  },
};
```
Remover os imports das linhas 12-13 (PlatformCapability, capabilitiesForSession) e `type GradebookRuntimeAuthorizationV1` (26). Os fakes dos testes seguem compatíveis, porque uma função que retorna valor pode ser atribuída a uma que retorna void.
2) Linhas 130-207: substituir os cinco handlers e a lista por uma tabela, já sem V3 e V4 se o achado correspondente for aplicado:
```
const CURRENT_PERFORMANCE_SERVICES_V1 = { 2: createRelationalPerformanceV2, 5: createPerformanceDashboardV5, 6: createPerformanceAnalyticsV6 } as const;
async function handleCurrentPerformanceRequestV1(payload: unknown, env: RuntimeEnv) {
  const version = payload !== null && typeof payload === 'object' && 'transportVersion' in payload ? payload.transportVersion : null;
  if (version !== 2 && version !== 5 && version !== 6) return null;
  return executeCurrentPerformanceReadV1(version, env, (db) => CURRENT_PERFORMANCE_SERVICES_V1[version](db).execute(payload));
}
```
Remover os imports de schema das linhas 1, 3, 5, 7 e 9, além de hasCurrentPerformanceVersionV1 e currentPerformanceFailureV1 se ficarem sem uso. O serviço continua devolvendo `invalid-request`, convertido em 400 pela linha 105.
3) Linhas 228-232. DEPOIS: `} catch (cause) { return noStoreResponseV1(null, cause instanceof HttpError ? cause.status : 400); }`, importando noStoreResponseV1 de security.
4) Validar com tests/gradebook/performance-http/performance-routes-v1.test.ts e tests/gradebook/http/legacy-retirement-1079.test.ts; ajustar o teste que espera 400 para corpo grande, que passa a esperar 413.

**Ganho**

Cerca de 70 linhas a menos, um parse zod a menos por requisição de Desempenho, uma interface de teste mais simples e status HTTP coerente com as demais rotas.

**Risco / cuidados da correção**

Baixo. Com o banco indisponível, uma requisição inválida passa a devolver 503 em vez de 400, efeito irrelevante.

---

### ENX-065 · BAIXA · Os transportes HTTP V3 (analysis) e V4 (term-comparison) de /api/gradebook/performance não têm consumidor

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/http/performance-routes-v1.ts:154-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L154-L196) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11, X8 |
| Outros locais | [`server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts:210-250`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts#L210-L250)<br>[`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:260-296`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L260-L296)<br>[`shared/gradebook-contracts/performance/performance-term-comparison-v4.ts:220-232`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-term-comparison-v4.ts#L220-L232)<br>[`server/gradebook/http/performance-routes-v1.ts:61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L61) |

**Evidência**

`````ts
performance-routes-v1.ts:154-176 define `handlePerformanceTermComparisonV4` (`if (!hasCurrentPerformanceVersionV1(payload, 4)) return null; ... createPerformanceTermComparisonV4(database).execute(parsed.data)`) e `handlePerformanceAnalysisV3` (versão 3), registrados em CURRENT_PERFORMANCE_HANDLERS_V1 (linhas 190-196).
Os únicos clientes da rota são src/features/gradebook/performance/relational-performance-client-v2.ts (transportVersion 2), performance-dashboard-client-v5.ts (5) e performance-analytics-client-v6.ts (6). Um grep por `transportVersion: 3|4` em src, workers, scripts e build só encontra construções internas (performance-dashboard-v5.ts:149, performance-analytics-v6.ts:394 e os contratos), nunca um envio HTTP.
performance-term-comparison-v4.ts:210-250 (`createPerformanceTermComparisonV4`) e performance-analysis-v3.ts:260-296 (`createPerformanceAnalysisV3`) só são chamados por essa rota e por testes. O Dashboard V5 já embute os construtores `buildPerformanceTermComparisonV4` e `buildPerformanceAnalysisV3` (performance-dashboard-v5.ts:142-160).
`````

**Problema**

Duas versões antigas do transporte seguem expostas e mantidas ao lado da atual (V5 e V6), cada uma com seu próprio parse, transação REPEATABLE READ e verificação `*Matches*`. Isso é superfície HTTP autenticada sem uso, que lê a turma inteira no banco, mais código de serviço que só existe para os testes. Também mantém vivo `performanceTermComparisonMatchesV4` (shared/.../performance-term-comparison-v4.ts:220-232), usado apenas por createPerformanceTermComparisonV4.

**Correção necessária (passo a passo, linha a linha)**

Por envolver o serviço de versões de transporte, abrir antes uma issue [BN][CONTRATO], conforme o AGENTS.md. Depois:
1) performance-routes-v1.ts: remover os imports das linhas 3-4 e 7-8, as funções das linhas 154-176 e as entradas `handlePerformanceTermComparisonV4` e `handlePerformanceAnalysisV3` das linhas 193-194; mudar a linha 61 para `type CurrentPerformanceVersionV1 = 2 | 5 | 6;`. Um payload com transportVersion 3 ou 4 passa a cair em `retiredGradebookRequestV1(payload)` (linha 236), com resposta 410 'retired', como as demais versões aposentadas.
2) performance-term-comparison-v4.ts: remover as linhas 210-250 e os imports que ficarem sem uso (`performanceTermComparisonRequestSchemaV4` na linha 7, `performanceTermComparisonMatchesV4` na 9, os tipos de porta nas 25-28 e `readRelationalPerformanceV2` na 31). Manter `projectReferenceMatrix` e `buildPerformanceTermComparisonV4`, usados pelo Dashboard V5.
3) performance-analysis-v3.ts:260-296: remover `createPerformanceAnalysisV3` e os imports dela (`analysisMatrixRequestV2`, `performanceAnalysisMatchesV3`, `readRelationalPerformanceV2`, os tipos de porta), mantendo `buildPerformanceAnalysisV3`.
4) Contrato: `performanceTermComparisonMatchesV4` fica sem uso, a remover na mesma issue de contrato.
5) Testes que usam os serviços removidos e precisam migrar para createPerformanceDashboardV5 ou para os construtores puros: tests/gradebook/performance-http/performance-routes-v1.test.ts, tests/gradebook/performance/relational-performance-v2.test.ts, tests/gradebook/recovery/relational-recovery-contention-v2.integration.test.ts, parallel-visibility-848-sql.test.ts, parallel-recovery-844.test.ts, performance-analysis-bounds-v3.test.ts e performance-learning-read-v1.test.ts.
6) Validar com `grep -rn "createPerformanceTermComparisonV4\|createPerformanceAnalysisV3"`, que deve dar zero, e com `npm run verify`.

**Ganho**

Remove cerca de 90 linhas de serviço e roteamento e duas rotas de leitura pesada sem consumidor, deixando claro que só V2, V5 e V6 são servidos.

**Risco / cuidados da correção**

Baixo em produção, porque nenhum cliente usa V3 ou V4. O esforço está na migração dos testes.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X8** — Transportes v3 (análise) e v4 (comparação trimestral) de /api/gradebook/performance não têm cliente: o navegador só envia v2, v5 e v6 ([`server/gradebook/http/performance-routes-v1.ts:154-194`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L154-L194))

  Correção proposta por esse lote:

  1. server/gradebook/http/performance-routes-v1.ts: remover imports :3-4 (performanceAnalysisRequestSchemaV3, createPerformanceAnalysisV3) e :7-8 (performanceTermComparisonRequestSchemaV4, createPerformanceTermComparisonV4); :61 ANTES `2 | 3 | 4 | 5 | 6` → DEPOIS `2 | 5 | 6`; apagar :154-176 (as duas funções) e :193-194 do array.
  2. Migrar os testes que usam as fábricas para o caminho real (createPerformanceDashboardV5 com referencePeriod null para a análise e não nulo para a comparação) ou para os construtores puros buildPerformanceAnalysisV3/buildPerformanceTermComparisonV4: tests/gradebook/performance/parallel-visibility-848-sql.test.ts, relational-performance-v2.test.ts, parallel-recovery-844.test.ts, performance-analysis-bounds-v3.test.ts, performance-learning-read-v1.test.ts, tests/gradebook/recovery/relational-recovery-contention-v2.integration.test.ts; e remover os casos transportVersion 3/4 de tests/gradebook/performance-http/performance-routes-v1.test.ts (:55-75).
  3. Depois disso, apagar createPerformanceAnalysisV3 (performance-analysis-v3.ts:260-296) e createPerformanceTermComparisonV4 (performance-term-comparison-v4.ts:210-250) e os imports que ficarem órfãos nesses arquivos. Os esquemas/contratos v3/v4 em shared/ continuam (o v5 os reutiliza).
  4. Atualizar docs/gradebook/PERFORMANCE_LENSES_V3.md e TERM_COMPARISON_2026_V4.md indicando que as visões são servidas só pelo v5.
  Validação: `npm run typecheck`, testes de performance-http e de Desempenho; no site, trocar lente e trimestre de referência e conferir a matriz.

</details>

---
