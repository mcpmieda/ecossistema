# Código morto, desnecessário e simplificações

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 246 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 7 · BAIXA: 237 · INFO: 2

Parte 1 de 4.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [ENX-001](04-codigo-morto-e-enxugamento.md#enx-001--média--rota-apigradebookaudit-treatment-serviço-contrato-e-tabela-de-tratamento-humano-da-auditoria-sem-nenhuma-tela-desde-bn-dec-046-13112026) | MÉDIA | Rota /api/gradebook/audit-treatment, serviço, contrato e tabela de 'tratamento humano' da Auditoria sem nenhuma tela desde BN-DEC-046 (13/11/2026) | [`functions/api/gradebook/audit-treatment.ts:1-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/audit-treatment.ts#L1-L56) |
| [ENX-002](04-codigo-morto-e-enxugamento.md#enx-002--média--operações-centercontext-e-buscas-por-alunoprofessorcomponente-do-workspace-v2-sem-consumidor-mantidas-só-pelos-testes) | MÉDIA | Operações 'center'/'context' e buscas por aluno/professor/componente do Workspace V2 sem consumidor, mantidas só pelos testes | [`server/gradebook/application/operational-workspace/relational-workspace-v2.ts:100-241`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/operational-workspace/relational-workspace-v2.ts#L100-L241) |
| [ENX-003](04-codigo-morto-e-enxugamento.md#enx-003--média--canal-ao-vivo-acadêmico-adm-e-aluno-sem-consumidor-a-outbox-grava-reivindica-e-publica-eventos-que-ninguém-recebe) | MÉDIA | Canal ao vivo 'acadêmico' (ADM e aluno) sem consumidor: a outbox grava, reivindica e publica eventos que ninguém recebe | [`server/student-portal/live/live-updates-v1.ts:224-346`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L224-L346) |
| [ENX-004](04-codigo-morto-e-enxugamento.md#enx-004--média--fila-legada-student_portalpublication_job-sem-escritor-desde-o-corte-para-a-v2-ainda-alimenta-a-métrica-publicações-aguardando-da-saúde-sempre-0-updates-inúteis-e-uma-coluna-sempre-0-no-histórico) | MÉDIA | Fila legada student_portal.publication_job sem escritor desde o corte para a V2 ainda alimenta a métrica 'Publicações aguardando' da Saúde (sempre 0), UPDATEs inúteis e uma coluna sempre 0 no histórico | [`server/student-portal/observability/maintenance-health-v1.ts:74-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74-L85) |
| [ENX-005](04-codigo-morto-e-enxugamento.md#enx-005--média--ramo-de-turma-de-studentcredentialsv1-e-todo-o-classqrv1-são-inalcançáveis-em-produção-e-os-testes-de-qr-em-lote-cobrem-esse-caminho-morto) | MÉDIA | Ramo de turma de StudentCredentialsV1 e todo o ClassQrV1 são inalcançáveis em produção, e os testes de QR em lote cobrem esse caminho morto | [`src/features/student-portal-admin/credentials/student-credentials-v1.tsx:7-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/student-credentials-v1.tsx#L7-L36) |
| [ENX-006](04-codigo-morto-e-enxugamento.md#enx-006--média--área-padrão-all-de-studentsettingsv1-só-existe-nos-testes-e-mantém-vivo-o-editor-legado-de-datasperíodos-calendareditorv1-periodseditorv1-calendar-draft-v1) | MÉDIA | Área padrão 'all' de StudentSettingsV1 só existe nos testes e mantém vivo o editor legado de datas/períodos (CalendarEditorV1, PeriodsEditorV1, calendar-draft-v1) | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:797-802`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L797-L802) |
| [ENX-007](04-codigo-morto-e-enxugamento.md#enx-007--média--transportes-http-v3-analysis-e-v4-term-comparison-sem-cliente-mantidos-só-pelos-testes) | MÉDIA | Transportes HTTP V3 ('analysis') e V4 ('term-comparison') sem cliente, mantidos só pelos testes | [`tests/gradebook/performance/relational-performance-v2.test.ts:512-796`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/relational-performance-v2.test.ts#L512-L796) |
| [ENX-008](04-codigo-morto-e-enxugamento.md#enx-008--baixa--deploy-de-produção-verificações-e-cópias-duplicadas-que-podem-ser-enxugadas) | BAIXA | Deploy de produção: verificações e cópias duplicadas que podem ser enxugadas | [`.github/workflows/deploy-cloudflare-pages.yml:152-233`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L152-L233) |
| [ENX-009](04-codigo-morto-e-enxugamento.md#enx-009--baixa--passo-do-deploy-reescreve-envproduction-e-d1_databases-sem-efeito-resto-da-era-d1) | BAIXA | Passo do deploy reescreve env.production e d1_databases sem efeito (resto da era D1) | [`.github/workflows/deploy-cloudflare-pages.yml:214-223`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L214-L223) |
| [ENX-010](04-codigo-morto-e-enxugamento.md#enx-010--baixa--jobs-validate-definition-redundantes-ou-frágeis-entra-e-cloudflare-incluindo-grep-que-depende-de-17-espaços) | BAIXA | Jobs 'validate-definition' redundantes ou frágeis (Entra e Cloudflare), incluindo grep que depende de 17 espaços | [`.github/workflows/entra-maintenance.yml:52-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L52-L85) |
| [ENX-011](04-codigo-morto-e-enxugamento.md#enx-011--baixa--eslintconfigjs-desliga-uma-regra-que-nunca-é-ligada) | BAIXA | eslint.config.js desliga uma regra que nunca é ligada | [`eslint.config.js:58-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/eslint.config.js#L58-L63) |
| [ENX-012](04-codigo-morto-e-enxugamento.md#enx-012--baixa--fluxo-oidc-com-formato-legado-de-cookie-morto-selagem-duplicada-condição-redundante-e-janela-v1-do-envelope-já-expirada) | BAIXA | Fluxo OIDC com formato legado de cookie morto, selagem duplicada, condição redundante e janela v1 do envelope já expirada | [`functions/[[path]].ts:117-274`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L117-L274) |
| [ENX-013](04-codigo-morto-e-enxugamento.md#enx-013--baixa--mapeamento-erro--statusestado-repetido-à-mão-em-cada-pages-function-e-em-vários-handlers) | BAIXA | Mapeamento erro → status/estado repetido à mão em cada Pages Function e em vários handlers | [`functions/api/gradebook/import-diagnostics.ts:203-227`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts#L203-L227) |
| [ENX-014](04-codigo-morto-e-enxugamento.md#enx-014--baixa--função-security-definer-attendanceread_portal_origins_v2-continua-em-produção-sem-nenhum-chamador) | BAIXA | Função SECURITY DEFINER attendance.read_portal_origins_v2 continua em produção sem nenhum chamador | [`migrations/attendance/0003_portal_frequency_read_v2.sql:23-59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0003_portal_frequency_read_v2.sql#L23-L59) |
| [ENX-015](04-codigo-morto-e-enxugamento.md#enx-015--baixa--a-regra-de-sessãoidentidade-do-portal-está-copiada-em-vários-leitores-sql-e-as-cópias-já-divergem) | BAIXA | A regra de sessão/identidade do Portal está copiada em vários leitores SQL, e as cópias já divergem | [`migrations/attendance/0030_portal_frequency_pending_v2.sql:21-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0030_portal_frequency_pending_v2.sql#L21-L72) |
| [ENX-016](04-codigo-morto-e-enxugamento.md#enx-016--baixa--estados-de-pareamento-confirmed-e-exchanging-morreram-com-o-login-delegado-mas-continuam-no-check-na-admissão-e-no-cron) | BAIXA | Estados de pareamento 'confirmed' e 'exchanging' morreram com o login delegado, mas continuam no CHECK, na admissão e no cron | [`migrations/collector/0002_pending_pairings.sql:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0002_pending_pairings.sql#L14) |
| [ENX-017](04-codigo-morto-e-enxugamento.md#enx-017--baixa--origem-legacy-dos-diagnósticos-0019-era-transitória-e-ainda-pesa-no-check-e-em-quatro-consultas-da-troca-de-foto) | BAIXA | Origem 'legacy' dos diagnósticos (0019) era transitória e ainda pesa no CHECK e em quatro consultas da troca de foto | [`migrations/gradebook-simplified/0019_import_diagnostics_origin_v1.sql:10-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0019_import_diagnostics_origin_v1.sql#L10-L13) |
| [ENX-018](04-codigo-morto-e-enxugamento.md#enx-018--baixa--restos-da-migração-de-fotos-para-o-storage-colunas-image_webp-sempre-nulas-e-parâmetros-p_legacyp_asset-de-initialize_family_v1-sempre-null) | BAIXA | Restos da migração de fotos para o Storage: colunas image_webp sempre nulas e parâmetros p_legacy/p_asset de initialize_family_v1 sempre NULL | [`migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql:15-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql#L15-L28) |
| [ENX-019](04-codigo-morto-e-enxugamento.md#enx-019--baixa--inspect_year_reset_guard_v1-função-security-definer-concedida-ao-gradebook_app-sem-nenhum-chamador-em-runtime) | BAIXA | inspect_year_reset_guard_v1: função SECURITY DEFINER concedida ao gradebook_app sem nenhum chamador em runtime | [`migrations/student-portal/0005_year_reset_protocol_v1.sql:65-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0005_year_reset_protocol_v1.sql#L65-L78) |
| [ENX-020](04-codigo-morto-e-enxugamento.md#enx-020--baixa--script-npm-quebrado-testgradebook-readiness-e-configurações-sem-uso-build-coverage) | BAIXA | Script npm quebrado (test:gradebook-readiness) e configurações sem uso (build, coverage) | [`package.json:9-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L9-L13) |
| [ENX-021](04-codigo-morto-e-enxugamento.md#enx-021--baixa--npm-run-typecheck-verifica-duas-vezes-os-tipos-da-ui-do-portal-tsconfigstudent-portal-uijson-é-subconjunto-de-tsconfigappjson-com-as-mesmas-opções) | BAIXA | npm run typecheck verifica duas vezes os tipos da UI do Portal (tsconfig.student-portal-ui.json é subconjunto de tsconfig.app.json com as mesmas opções) | [`package.json:19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L19) |
| [ENX-022](04-codigo-morto-e-enxugamento.md#enx-022--baixa--cloudflare-operator-v1-envelope-repetido-5-vezes-writefile-3-vezes-guarda-inalcançável-e-dois-leitores-rest-com-estados-divergentes) | BAIXA | cloudflare-operator-v1: envelope repetido 5 vezes, writeFile 3 vezes, guarda inalcançável e dois leitores REST com estados divergentes | [`scripts/cloudflare-operator-v1.ts:438-504`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L438-L504) |
| [ENX-023](04-codigo-morto-e-enxugamento.md#enx-023--baixa--inventário-de-rate-limits-recria-constantes-e-helpers-que-o-operador-cloudflare-já-tem) | BAIXA | Inventário de rate limits recria constantes e helpers que o operador Cloudflare já tem | [`scripts/cloudflare-rate-limit-inventory-v1.ts:6-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-rate-limit-inventory-v1.ts#L6-L48) |
| [ENX-024](04-codigo-morto-e-enxugamento.md#enx-024--baixa--operations-audit-calcula-requiredresourceaccess-e-outros-detalhes-que-nenhum-consumidor-lê-o-campo-só-é-usado-em-teste) | BAIXA | operations-audit calcula requiredResourceAccess (e outros detalhes) que nenhum consumidor lê; o campo só é usado em teste | [`scripts/entra/operations-audit.ts:689-702`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/operations-audit.ts#L689-L702) |
| [ENX-025](04-codigo-morto-e-enxugamento.md#enx-025--baixa--validador-devolve-target-slot-e-credentialkeyid-só-como-eco-da-entrada-e-o-workflow-confere-esse-eco) | BAIXA | Validador devolve target, slot e credentialKeyId só como eco da entrada, e o workflow confere esse eco | [`scripts/entra/validate-runtime-credential.ts:155-222`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/validate-runtime-credential.ts#L155-L222) |
| [ENX-026](04-codigo-morto-e-enxugamento.md#enx-026--baixa--comparador-de-workers-w0w1w2-903-linhas-não-executa-na-main-depende-de-arquivos-e-apis-removidos) | BAIXA | Comparador de Workers W0/W1/W2 (903 linhas) não executa na main: depende de arquivos e APIs removidos | [`scripts/gradebook/benchmark-workbook-workers-v1.mjs:1-903`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/benchmark-workbook-workers-v1.mjs#L1-L903) |
| [ENX-027](04-codigo-morto-e-enxugamento.md#enx-027--baixa--ferramentas-de-uso-único-da-limpeza-do-sonar-seguem-em-scriptssonar-com-defeitos-latentes-e-json-de-pares-desatualizado) | BAIXA | Ferramentas de uso único da limpeza do Sonar seguem em scripts/sonar com defeitos latentes e JSON de pares desatualizado | [`scripts/sonar/css-merge-duplicates.py:1-271`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/css-merge-duplicates.py#L1-L271) |
| [ENX-028](04-codigo-morto-e-enxugamento.md#enx-028--baixa--lançador-powershell-de-postgresql-local-da-1269-sem-referência-preso-a-codextmp-e-deixando-cluster-trust-persistente-em-porta-fixa) | BAIXA | Lançador PowerShell de PostgreSQL local da #1269 sem referência, preso a .codex/tmp e deixando cluster trust persistente em porta fixa | [`scripts/student-identity/run-local-postgres-v1.ps1:1-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/student-identity/run-local-postgres-v1.ps1#L1-L114) |
| [ENX-029](04-codigo-morto-e-enxugamento.md#enx-029--baixa--proveniência-do-codec-grava-productionapproved-false-fixo-embora-o-mesmo-artefato-seja-publicado-em-produção) | BAIXA | Proveniência do codec grava productionApproved: false fixo, embora o mesmo artefato seja publicado em produção | [`scripts/student-photos/codec-v1/build.sh:65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/student-photos/codec-v1/build.sh#L65) |
| [ENX-030](04-codigo-morto-e-enxugamento.md#enx-030--baixa--exports-sem-consumidor-reexport-não-usado-e-comentário-desatualizado-sobre-o-intervalo-do-coletor) | BAIXA | Exports sem consumidor, reexport não usado e comentário desatualizado sobre o intervalo do Coletor | [`server/attendance/agenda-quiet-v2.ts:11-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/agenda-quiet-v2.ts#L11-L17) |
| [ENX-031](04-codigo-morto-e-enxugamento.md#enx-031--baixa--limpeza-de-falhas-e-recibos-repetida-no-heartbeat-no-painel-e-a-cada-falha-embora-o-pg_cron-já-faça-a-mesma-limpeza-a-cada-15-minutos) | BAIXA | Limpeza de falhas e recibos repetida no heartbeat, no painel e a cada falha, embora o pg_cron já faça a mesma limpeza a cada 15 minutos | [`server/attendance/failure-log-v2.ts:92-123`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/failure-log-v2.ts#L92-L123) |
| [ENX-032](04-codigo-morto-e-enxugamento.md#enx-032--baixa--operação-monthly-summary-e-servicesummary-segundo-leitor-de-frequência-usado-só-por-testes-divergente-do-leitor-do-portal-e-tomando-lock-exclusivo-para-ler) | BAIXA | Operação 'monthly-summary' e service.summary(): segundo leitor de frequência usado só por testes, divergente do leitor do Portal e tomando lock exclusivo para ler | [`server/attendance/service-v2.ts:280-324`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L280-L324) |
| [ENX-033](04-codigo-morto-e-enxugamento.md#enx-033--baixa--attendancedevice_status_v2last_lease_at-é-gravada-a-cada-concessão-de-lease-e-nunca-é-lida) | BAIXA | attendance.device_status_v2.last_lease_at é gravada a cada concessão de lease e nunca é lida | [`server/attendance/service-v2.ts:1523-1527`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1523-L1527) |
| [ENX-034](04-codigo-morto-e-enxugamento.md#enx-034--baixa--mesmas-verificações-de-observed-in-future-e-older-than-last-collection-copiadas-em-quatro-operações) | BAIXA | Mesmas verificações de 'observed-in-future' e 'older-than-last-collection' copiadas em quatro operações | [`server/attendance/service-v2.ts:1682-1698`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1682-L1698) |
| [ENX-035](04-codigo-morto-e-enxugamento.md#enx-035--baixa--compatibilidade-expirada-e-código-morto-no-núcleo-de-autenticação-envelope-selado-v1-transação-oidc-única-idtokenlifetimeerror-teto-por-papel-para-cookies-antigos-sid-opcional) | BAIXA | Compatibilidade expirada e código morto no núcleo de autenticação (envelope selado v1, transação OIDC única, IdTokenLifetimeError, teto por papel para cookies antigos, sid opcional) | [`server/auth/sealed.ts:20-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L20-L77) |
| [ENX-036](04-codigo-morto-e-enxugamento.md#enx-036--baixa--sessão-administrativa-ainda-aceita-cookie-sem-sidauthenticatedatdurationhours-formato-que-não-existe-mais-e-ficaria-fora-da-revogação-e-do-teto) | BAIXA | Sessão administrativa ainda aceita cookie sem sid/authenticatedAt/durationHours, formato que não existe mais e ficaria fora da revogação e do teto | [`server/auth/session.ts:21-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session.ts#L21-L172) |
| [ENX-037](04-codigo-morto-e-enxugamento.md#enx-037--baixa--collectoraccessservicev1-repete-três-vezes-a-montagem-e-verificação-do-desafio-e-refaz-à-mão-o-prefixo-do-nonce-que-nonceprefixv1-já-define) | BAIXA | CollectorAccessServiceV1 repete três vezes a montagem e verificação do desafio e refaz à mão o prefixo do nonce que noncePrefixV1 já define | [`server/collector/access-service-v1.ts:97-403`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/access-service-v1.ts#L97-L403) |
| [ENX-038](04-codigo-morto-e-enxugamento.md#enx-038--baixa--código-morto-ou-só-de-teste-no-coletor-owneddevice-parâmetro-refreshurl-collectorpairingstorev1create-ramos-nullrevoke-opcional-e-catch-inútil) | BAIXA | Código morto ou só de teste no coletor: ownedDevice, parâmetro refreshUrl, CollectorPairingStoreV1.create, ramos null/revoke opcional e .catch inútil | [`server/collector/authorization-store-v1.ts:131-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/authorization-store-v1.ts#L131-L133) |
| [ENX-039](04-codigo-morto-e-enxugamento.md#enx-039--baixa--http-v1-reimplementa-a-leitura-limitada-de-json-que-serverhttpsecurityts-já-oferece-readboundedjson) | BAIXA | http-v1 reimplementa a leitura limitada de JSON que server/http/security.ts já oferece (readBoundedJson) | [`server/collector/http-v1.ts:47-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/http-v1.ts#L47-L72) |
| [ENX-040](04-codigo-morto-e-enxugamento.md#enx-040--baixa--resquícios-do-d1-gradebook_d1-e-o-provedor-d1-ainda-declarados-e-repassados-pelo-env-sem-binding-nem-leitor) | BAIXA | Resquícios do D1: GRADEBOOK_D1 e o provedor 'd1' ainda declarados e repassados pelo env, sem binding nem leitor | [`server/env.ts:15-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L15-L73) |
| [ENX-041](04-codigo-morto-e-enxugamento.md#enx-041--baixa--comando-do-conselho-repete-a-consulta-de-idempotência-3-vezes-e-a-decisão-anterior-2-vezes-na-transação-serializable-com-lock-do-ano) | BAIXA | Comando do Conselho repete a consulta de idempotência 3 vezes e a decisão anterior 2 vezes na transação SERIALIZABLE com lock do ano | [`server/gradebook/application/council/relational-council-v3.ts:822-845`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L822-L845) |
| [ENX-042](04-codigo-morto-e-enxugamento.md#enx-042--baixa--dropunboundstudentsv1-duplica-a-detecção-e-remoção-de-aluno-fora-da-relação-que-holdnamemismatchesv1-já-implementa) | BAIXA | dropUnboundStudentsV1 duplica a detecção e remoção de aluno fora da Relação que holdNameMismatchesV1 já implementa | [`server/gradebook/application/import/unbound-students-v1.ts:16-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/unbound-students-v1.ts#L16-L47) |
| [ENX-043](04-codigo-morto-e-enxugamento.md#enx-043--baixa--guarda-e-cast-de-transação-reescritos-em-cada-serviço-embora-já-existam-gradebookpostgrestransactionalportv1-e-requiretransactiondatabasev1) | BAIXA | Guarda e cast de transação reescritos em cada serviço, embora já existam GradebookPostgresTransactionalPortV1 e requireTransactionDatabaseV1 | [`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:561-567`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L561-L567) |
| [ENX-044](04-codigo-morto-e-enxugamento.md#enx-044--baixa--helpers-duplicados-entre-analytics-v6-e-aprendizagem-v1-mean-numeric-terms-trimestre-anterior-e-um-campo-calculado-sem-uso) | BAIXA | Helpers duplicados entre Analytics V6 e Aprendizagem V1 (mean, numeric, TERMS, trimestre anterior) e um campo calculado sem uso | [`server/gradebook/application/read-models/performance/performance-learning-v1.ts:13-239`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-learning-v1.ts#L13-L239) |
| [ENX-045](04-codigo-morto-e-enxugamento.md#enx-045--baixa--rótulos-de-situação-e-de-decisão-do-conselho-duplicados-entre-servidor-contrato-e-tela) | BAIXA | Rótulos de situação e de decisão do Conselho duplicados entre servidor, contrato e tela | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:73-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L73-L85) |
| [ENX-046](04-codigo-morto-e-enxugamento.md#enx-046--baixa--resto-de-compatibilidade-no-sql-to_jsonby-nomes_avaliacoes-e-coalesce-redundantes) | BAIXA | Resto de compatibilidade no SQL: to_jsonb(y)->'nomes_avaliacoes' e COALESCE redundantes | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:402-411`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L402-L411) |
| [ENX-047](04-codigo-morto-e-enxugamento.md#enx-047--baixa--preferências-de-visão-caminho-de-gravação-sem-transação-que-só-o-fake-de-teste-usa-e-conversão-objectentriesfromentries-redundante) | BAIXA | Preferências de visão: caminho de gravação sem transação que só o fake de teste usa, e conversão Object.entries/fromEntries redundante | [`server/gradebook/application/settings/view-preferences-v1.ts:13-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/view-preferences-v1.ts#L13-L76) |
| [ENX-048](04-codigo-morto-e-enxugamento.md#enx-048--baixa--rota-de-desempenho-capacidades-calculadas-e-descartadas-requisição-validada-duas-vezes-e-status-413415-convertido-em-400) | BAIXA | Rota de Desempenho: capacidades calculadas e descartadas, requisição validada duas vezes e status 413/415 convertido em 400 | [`server/gradebook/http/performance-routes-v1.ts:40-232`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L40-L232) |

## Achados

### ENX-001 · MÉDIA · Rota /api/gradebook/audit-treatment, serviço, contrato e tabela de 'tratamento humano' da Auditoria sem nenhuma tela desde BN-DEC-046 (13/11/2026)

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 não toca a rota, o serviço, o contrato, admin-rate-limit-v1.ts nem import-diagnostics-snapshot-v1.ts. Ela reescreve listas em year-reset-v1.ts (referências :52/:116/:154/:234 viram :47/:110/:142/:212) e em current-gradebook-schema-v1.ts (:44/:64 viram :38/:54), onde o catálogo já cai para 22 tabelas e 9 sequências. Se a correção apagar a tabela, a migration deve ser a 0024 (a 0023 é da #1559), e as contagens do catálogo e do teste do reset partem dos valores da #1559.

| Campo | Valor |
|---|---|
| Local | [`functions/api/gradebook/audit-treatment.ts:1-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/audit-treatment.ts#L1-L56) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | X8, C21, V2, C03, C02, C10 |
| Outros locais | [`server/gradebook/http/import-diagnostic-treatment-routes-v1.ts:1-106`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/import-diagnostic-treatment-routes-v1.ts#L1-L106)<br>[`server/gradebook/application/audit/import-diagnostic-treatment-v1.ts:1-304`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/audit/import-diagnostic-treatment-v1.ts#L1-L304)<br>[`shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts:1-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts#L1-L196)<br>[`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:182-203`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L182-L203)<br>[`server/http/admin-rate-limit-v1.ts:56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L56),154-158<br>[`server/gradebook/application/settings/year-reset-v1.ts:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L52),116,154,234<br>[`shared/gradebook-contracts/settings/year-reset-contract-v1.ts:31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/settings/year-reset-contract-v1.ts#L31)<br>[`src/features/gradebook/settings/gradebook-settings-page-v1.tsx:33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/gradebook-settings-page-v1.tsx#L33)<br>[`server/gradebook/recovery/current-gradebook-schema-v1.ts:44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/current-gradebook-schema-v1.ts#L44),64<br>[`migrations/gradebook-simplified/0006_import_diagnostic_treatment_v1.sql`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0006_import_diagnostic_treatment_v1.sql)<br>[`docs/gradebook/REPORTS_RETIREMENT_20261010.md:19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/REPORTS_RETIREMENT_20261010.md#L19) |

**Evidência**

`````ts
docs/gradebook/DECISIONS.md (BN-DEC-046, 13/11/2026): "Os botões Reconhecer e Adicionar anotação saem da tela; a rota e a tabela de tratamento (#674) ficam sem uso pela interface." grep por 'audit-treatment' e 'import-diagnostic-treatment' em src/ não retorna nenhum arquivo; a página atual (src/features/gradebook/audit-workspace/relational-current-audit-page-v2.tsx) só importa listGradebookImportDiagnosticsAuditV1. Mesmo assim continuam no runtime: functions/api/gradebook/audit-treatment.ts (56 linhas, export onRequest), server/gradebook/http/import-diagnostic-treatment-routes-v1.ts (106), server/gradebook/application/audit/import-diagnostic-treatment-v1.ts (304, INSERT em :227), shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts (196), entrada de cota em server/http/admin-rate-limit-v1.ts:56 e classificação em :154-158. Cada importação executa um DELETE nessa tabela: server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:185-203 (`DELETE FROM gradebook.importacao_diagnostico_tratamento a WHERE ... AND NOT EXISTS (...) AND NOT EXISTS (...)`). Banco: gradebook.importacao_diagnostico_tratamento 0 linhas vivas, 1 inserção na vida toda. A tela de reset anual ainda mostra a contagem 'Trilha de auditoria' (src/features/gradebook/settings/gradebook-settings-page-v1.tsx:33), sempre 0.
`````

**Problema**

BN-DEC-046 retirou da tela os botões Reconhecer e Adicionar anotação e registrou que a rota e a tabela de tratamento ficaram sem uso pela interface (docs/gradebook/DECISIONS.md:374). Nenhum arquivo em src/ chama /api/gradebook/audit-treatment. Mesmo assim, continuam publicados: o endpoint de escrita (functions/api/gradebook/audit-treatment.ts, aceito por sessão com a capacidade administrativa e corpo de até 96 KB, segundo admin-rate-limit-v1.ts:56), as rotas (server/gradebook/http/import-diagnostic-treatment-routes-v1.ts, 106 linhas), o serviço (server/gradebook/application/audit/import-diagnostic-treatment-v1.ts, 304 linhas), o contrato (shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts, 196 linhas) e a tabela gradebook.importacao_diagnostico_tratamento, com 0 linhas vivas e 1 inserção na vida toda. Toda transação de diagnósticos da importação executa um DELETE nessa tabela com duas subconsultas NOT EXISTS (import-diagnostics-snapshot-v1.ts:182-203). O reset anual ainda mostra a contagem 'Trilha de auditoria', sempre 0 (year-reset-v1.ts:116/154, gradebook-settings-page-v1.tsx:33). São cerca de 660 linhas de produção, duas suítes de teste, uma tabela e uma sequência sem valor de produto.

**Correção necessária (passo a passo, linha a linha)**

Pré-requisito: confirmar com o responsável e abrir uma issue [BN][CONTRATO], porque o contrato compartilhado year-reset-contract-v1 muda.
1. Apagar functions/api/gradebook/audit-treatment.ts, server/gradebook/http/import-diagnostic-treatment-routes-v1.ts, server/gradebook/application/audit/import-diagnostic-treatment-v1.ts e shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts. Os diretórios server/gradebook/application/audit/ e shared/gradebook-contracts/audit/ só contêm esses arquivos e podem ser removidos.
2. server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:182-203: remover o comentário 'Human treatment is current-context metadata too...' e todo o `await transaction.executeNative(`DELETE FROM gradebook.importacao_diagnostico_tratamento ...`, [...])`.
3. server/http/admin-rate-limit-v1.ts: remover a entrada `'/api/gradebook/audit-treatment': { methods: ['POST'], operation: 'write', bodyBytes: 96000 },` (:56) e o bloco `if (path === '/api/gradebook/audit-treatment' && ['context', 'history'].includes(String(operation))) return 'read';` (:154-158).
4. server/gradebook/application/settings/year-reset-v1.ts: tirar 'importacao_diagnostico_tratamento' da lista (:52); remover `(SELECT count(*)::integer FROM gradebook.importacao_diagnostico_tratamento t,y WHERE t.ano=y.ano) AS audit_trail,` (:116) e `auditTrail: integer(row.audit_trail),` (:154); tirar a tabela do array de DELETE (:234). Também remover `auditTrail: count,` em shared/gradebook-contracts/settings/year-reset-contract-v1.ts:31 e `['auditTrail', 'Trilha de auditoria'],` em src/features/gradebook/settings/gradebook-settings-page-v1.tsx:33.
5. server/gradebook/recovery/current-gradebook-schema-v1.ts: retirar a tabela (:44) e a sequência importacao_diagnostico_tratamento_id_seq (:64), acrescentar a nova migration à lista (após '0022_drop_boletim_snapshot_v1.sql', :91) e recalcular GRADEBOOK_CURRENT_CATALOG_V1 (tables −1, sequences −1, colunas, constraints e índices conforme migrations/gradebook-simplified/inspect_current_schema.sql).
6. scripts/ci/gradebook-postgres-gate-v1.ts:73: remover 'importacao_diagnostico_tratamento' de APPEND_DELETE_ONLY_TABLES_V1.
7. Nova migration migrations/gradebook-simplified/00NN_drop_import_diagnostic_treatment_v1.sql, com o próximo número livre (coordenar com outras retiradas, como a de conselho_anterior), no padrão da 0017: `BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s'; DO $$ BEGIN IF EXISTS (SELECT 1 FROM gradebook.importacao_diagnostico_tratamento) THEN RAISE EXCEPTION 'treatment-not-empty'; END IF; END $$; DROP TABLE gradebook.importacao_diagnostico_tratamento; COMMIT;`. Aplicar DEPOIS do deploy do código, porque o código atual faz DELETE nessa tabela a cada importação.
8. Não mexer no valor 'audit-treatment' do enum de causa do Portal (server/student-portal/integration/year-reset/writer-v1.ts:21, usado por server/student-identity/reconciliation/storage-v1.ts:146) nem nas migrations históricas 0006/0011/0012.
9. Testes: apagar tests/gradebook/audit-treatment/ (2 arquivos). Ajustar tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts (:81 deixa de carregar a 0006 se a tabela não existir no replay; o TRUNCATE de :116; o caso de :443-501 é removido), tests/admin-rate-limit-v1.test.ts, tests/student-portal/persistence/live-coverage-839.test.ts:25 (`['audit-treatment', false, ['admin']]`), tests/gradebook/http/postcommit-secondary-writers-v1.test.ts (:5, :18, :71-80), tests/gradebook/settings/year-reset-service-v1.test.ts e year-reset-contract-v1.test.ts (auditTrail). Os testes de migration histórica (multiyear-rr-migration-v1, current-state-cleanup-863) continuam, porque o replay ainda cria a tabela antes do DROP.
10. Documentação: marcar RELATIONAL_AUDIT_TREATMENT_V1.md como histórico e corrigir REPORTS_RETIREMENT_20261010.md:19.
Validação: `npm run typecheck`, os testes de import-diagnostics, year-reset, rate-limit e o gate gradebook-postgres no CI; após o deploy, uma importação manual e a pré-visualização do reset anual sem a linha 'Trilha de auditoria'.

**Ganho**

Remove ~660 linhas de produção, 1 endpoint de escrita, 1 tabela/sequência e um DELETE com duas subconsultas em cada transação de importação.

**Risco / cuidados da correção**

Baixo: não há tela nem dado vivo; exige issue de contrato (year-reset counts) e ordem código → migration.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C21** — Tratamento humano da Auditoria (reconhecer/anotar) mantém contrato, rota, serviço, tabela e testes sem nenhuma tela que o use ([`shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts:1-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts#L1-L196))

  Correção proposta por esse lote:

  0) Antes de tudo, o responsável decide retirar o backend, revendo BN-DEC-046 e a #674. Se decidir retirar, abra uma issue [BN][CONTRATO] com autorização da migration e siga os passos abaixo.
  1) Apague estes arquivos:
  - shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts;
  - server/gradebook/application/audit/import-diagnostic-treatment-v1.ts;
  - server/gradebook/http/import-diagnostic-treatment-routes-v1.ts;
  - functions/api/gradebook/audit-treatment.ts.
  2) server/http/admin-rate-limit-v1.ts:56: remova a entrada `'/api/gradebook/audit-treatment': { methods: ['POST'], operation: 'write', bodyBytes: 96000 },`. Nas linhas 154-157, remova o ramo `if (path === '/api/gradebook/audit-treatment' && ['context','history'].includes(String(operation))) return 'read';`.
  3) server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:182-204: remova o comentário e o `DELETE FROM gradebook.importacao_diagnostico_tratamento ...`.
  4) Reset anual: em server/gradebook/application/settings/year-reset-v1.ts, retire 'importacao_diagnostico_tratamento' das listas (linhas 52 e 234), a subconsulta `audit_trail` (linha 116) e `auditTrail: integer(row.audit_trail)` (linha 154). Em shared/gradebook-contracts/settings/year-reset-contract-v1.ts:31, remova `auditTrail: count` (o schema é `.strict()`). Em src/features/gradebook/settings/gradebook-settings-page-v1.tsx:33, remova `['auditTrail', 'Trilha de auditoria']`. Ajuste tests/gradebook/settings/year-reset-service-v1.test.ts e tests/gradebook/settings/year-reset-contract-v1.test.ts.
  5) Migration nova migrations/gradebook-simplified/0023_drop_import_diagnostic_treatment_v1.sql com `DROP TABLE gradebook.importacao_diagnostico_tratamento;` (a sequência identity cai junto). Atualize server/gradebook/recovery/current-gradebook-schema-v1.ts:44 e 64, scripts/ci/gradebook-postgres-gate-v1.ts:73 e os testes de schema que citam a tabela (tests/gradebook/relational-schema/multiyear-rr-migration-v1.test.ts, current-state-cleanup-863.test.ts e tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts). Migrations antigas (0006, 0007, 0012) ficam como histórico.
  6) NÃO remova o rótulo de causa 'audit-treatment' de server/student-portal/integration/year-reset/writer-v1.ts:21. Ele é usado por server/student-identity/reconciliation/storage-v1.ts:146 em student_portal.record_gradebook_change_v1 e por tests/student-portal/persistence/live-coverage-839.test.ts:25.
  7) Testes: apague tests/gradebook/audit-treatment/ (2 arquivos). Em tests/gradebook/http/postcommit-secondary-writers-v1.test.ts, remova o import da linha 5, o mock das linhas 18-20 e o caso das linhas 71-83. Em tests/admin-rate-limit-v1.test.ts:111, remova o caso da rota.
  8) Docs: retire docs/gradebook/RELATIONAL_AUDIT_TREATMENT_V1.md e as menções em CONTRACTS.md:97 e 116 e em CONSUMER_MAP.md:63 e 104. Na entrega, atualize PROJECT_STATE.yaml:34, 62 e 270 e registre a nova decisão em DECISIONS.md.
  9) Validar com `npm run verify` e com o gate PostgreSQL de CI (catálogo de tabelas e sequências).
- **V2** — API de 'tratamento' da Auditoria (reconhecer/anotar) sem nenhuma tela que a use desde a BN-DEC-046 ([`server/gradebook/application/audit/import-diagnostic-treatment-v1.ts:1-304`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/audit/import-diagnostic-treatment-v1.ts#L1-L304))

  Correção proposta por esse lote:

  1) Apague os 4 arquivos de produção:
  - server/gradebook/application/audit/import-diagnostic-treatment-v1.ts
  - server/gradebook/http/import-diagnostic-treatment-routes-v1.ts
  - functions/api/gradebook/audit-treatment.ts
  - shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts (é contrato: abra antes uma issue [BN][CONTRATO], conforme o AGENTS.md)
  
  2) Em server/http/admin-rate-limit-v1.ts, remova a entrada da linha 56 e o ramo das linhas 154-158.
  
  3) Testes:
  - apague tests/gradebook/audit-treatment/ (2 arquivos);
  - em postcommit-secondary-writers-v1.test.ts, remova o import da linha 5, o vi.mock das linhas 18-20 e o caso das linhas 71-83;
  - em tests/admin-rate-limit-v1.test.ts, remova o caso das linhas 110-116.
  
  4) NÃO remova nada disto:
  - a tabela e as migrations 0006, 0007, 0008, 0011 e 0012;
  - o DELETE em import-diagnostics-snapshot-v1.ts:186;
  - as contagens em year-reset-v1.ts:52,116,234;
  - current-gradebook-schema-v1.ts:44,64 e scripts/ci/gradebook-postgres-gate-v1.ts:73;
  - a causa 'audit-treatment' usada no banco em server/student-identity/reconciliation/storage-v1.ts:146, server/student-portal/integration/year-reset/writer-v1.ts:21 e tests/student-portal/persistence/live-coverage-839.test.ts:25. Ela é um evento da função SQL, não a rota.
  
  5) Docs: marque RELATIONAL_AUDIT_TREATMENT_V1.md como retirado e ajuste CONSUMER_MAP.md:63, CONTRACTS.md, ARCHITECTURE.md, README.md:63 e LIVE_COVERAGE_AND_OPERATIONS_839.md.
  
  Validação:
  - `git grep -n "diagnostic-treatment\|ImportDiagnosticTreatment" -- src server functions shared tests` deve ficar vazio;
  - `git grep -n audit-treatment` deve listar só os pontos do item 4;
  - rode npm run verify;
  - depois do deploy, confira que a Auditoria continua abrindo e que uma importação limpa os achados.
- **C03** — Tratamento humano de diagnósticos (tabela da 0006, endpoint, serviço e contrato) sem tela consumidora ([`migrations/gradebook-simplified/0006_import_diagnostic_treatment_v1.sql:5-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0006_import_diagnostic_treatment_v1.sql#L5-L62))

  Correção proposta por esse lote:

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
- **C02** — Rota de escrita /api/gradebook/audit-treatment e o serviço de tratamento de diagnósticos não têm mais cliente desde que a Auditoria ficou só leitura ([`functions/api/gradebook/audit-treatment.ts:1-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/audit-treatment.ts#L1-L56))

  Correção proposta por esse lote:

  Abrir decisão/issue [BN][CONTRATO] (a BN-DEC da linha 374 manteve a rota) e executar em duas entregas.
  Entrega A — código da rota (sem migration):
  1. Apagar functions/api/gradebook/audit-treatment.ts. Sem o arquivo, o caminho cai em functions/[[path]].ts e nenhum roteador o atende (404).
  2. Apagar server/gradebook/http/import-diagnostic-treatment-routes-v1.ts, server/gradebook/application/audit/import-diagnostic-treatment-v1.ts e shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts.
  3. server/http/admin-rate-limit-v1.ts:56 remover `'/api/gradebook/audit-treatment': { methods: ['POST'], operation: 'write', bodyBytes: 96000 },` e :154-158 remover o bloco `if (path === '/api/gradebook/audit-treatment' && ['context', 'history'].includes(String(operation))) return 'read';`.
  4. Testes: apagar tests/gradebook/audit-treatment/ (import-diagnostic-treatment-contract-schema-v1.test.ts e import-diagnostic-treatment-service-v1.test.ts); em tests/gradebook/http/postcommit-secondary-writers-v1.test.ts remover o import da linha 5, o vi.mock das linhas 18-20 e o caso 'audit treatment only notifies...' (linhas ~70-84); em tests/admin-rate-limit-v1.test.ts:110-116 remover o caso 'preserves the existing 96000-byte audit payload limit'. NÃO mexer na causa 'audit-treatment' de server/student-portal/integration/year-reset/writer-v1.ts:21 e tests/student-portal/persistence/live-coverage-839.test.ts:25: ela continua usada pela Conciliação em server/student-identity/reconciliation/storage-v1.ts:146.
  5. Docs: docs/gradebook/CONTRACTS.md:97, docs/gradebook/CONSUMER_MAP.md:63, docs/gradebook/LIVE_COVERAGE_AND_OPERATIONS_839.md:12, docs/gradebook/RELATIONAL_AUDIT_TREATMENT_V1.md (marcar como retirado), docs/gradebook/PROJECT_STATE.yaml:62 (audit_treatment) e nova entrada em DECISIONS.md.
  Entrega B — tabela (opcional, depois da A publicada): migration nova em migrations/gradebook-simplified/ com `DROP TABLE gradebook.importacao_diagnostico_tratamento;`, aplicada só depois do código que deixa de citá-la: remover o DELETE de server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:183-195; em server/gradebook/application/settings/year-reset-v1.ts remover :52, a contagem audit_trail de :116 e :154, e :234; em server/gradebook/recovery/current-gradebook-schema-v1.ts remover :44 e :64; scripts/ci/gradebook-postgres-gate-v1.ts:73; contrato shared/gradebook-contracts/settings/year-reset-contract-v1.ts:31 (auditTrail) e a linha ['auditTrail', 'Trilha de auditoria'] de src/features/gradebook/settings/gradebook-settings-page-v1.tsx:33; testes que inserem/leem a tabela: tests/gradebook/relational-schema/current-state-cleanup-863.test.ts:76/:149, tests/gradebook/settings/year-reset-service-v1.test.ts:45, tests/gradebook/settings/year-reset-contract-v1.test.ts:66, tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts:116 e :458-500; docs/gradebook/PROJECT_STATE.yaml:34 e docs/gradebook/CURRENT_SCHEMA_AND_DIAGNOSTICS.md:11. Manter as migrations antigas e tests/gradebook/relational-schema/multiyear-rr-migration-v1.test.ts:29 (histórico).
  Validação: `grep -rn "audit-treatment\|DiagnosticTreatment" src server shared functions` retorna só a causa de reset; POST /api/gradebook/audit-treatment → 404; tests/admin-rate-limit-coverage-v1.test.ts verde; `npm run verify` verde.
- **C10** — Tratamento de diagnósticos (/api/gradebook/audit-treatment) segue publicado e gravável sem nenhuma tela que o use ([`server/gradebook/application/audit/import-diagnostic-treatment-v1.ts:268-304`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/audit/import-diagnostic-treatment-v1.ts#L268-L304))

  Correção proposta por esse lote:

  Fase 1, sem migration (issue [BN][CONTRATO] de retirada da rota):
  1) Apagar functions/api/gradebook/audit-treatment.ts, server/gradebook/http/import-diagnostic-treatment-routes-v1.ts, server/gradebook/application/audit/import-diagnostic-treatment-v1.ts e shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts.
  2) server/http/admin-rate-limit-v1.ts:56: remover `'/api/gradebook/audit-treatment': { methods: ['POST'], operation: 'write', bodyBytes: 96000 },`. Em :154-158, remover o bloco `if (path === '/api/gradebook/audit-treatment' && ['context', 'history'].includes(String(operation))) return 'read';`.
  3) Testes: apagar tests/gradebook/audit-treatment/import-diagnostic-treatment-service-v1.test.ts e import-diagnostic-treatment-contract-schema-v1.test.ts. Em tests/gradebook/http/postcommit-secondary-writers-v1.test.ts, remover o import (linha 5), o vi.mock (18-20) e o caso 'audit treatment only notifies...' (71-82). Em tests/admin-rate-limit-v1.test.ts, remover o caso 'preserves the existing 96000-byte audit payload limit' (110-116). Manter tests/student-portal/persistence/live-coverage-839.test.ts:25, server/student-portal/integration/year-reset/writer-v1.ts:21 e as migrations do Portal, porque a causa 'audit-treatment' segue usada por server/student-identity/reconciliation/storage-v1.ts:146. A asserção de relational-current-audit-ui-v2.test.ts:24 pode ficar.
  4) Nesta fase, manter a tabela, o DELETE de import-diagnostics-snapshot-v1.ts:182-204 e as referências do reset anual.
  Fase 2, opcional, com autorização e migration aditiva (ex.: migrations/gradebook-simplified/0023_drop_import_diagnostic_treatment_v1.sql com `DROP TABLE gradebook.importacao_diagnostico_tratamento;`), publicada depois do código da fase 1:
  5) Remover o DELETE de import-diagnostics-snapshot-v1.ts:182-204 e ajustar tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts:116 e 458-500 e tests/gradebook/relational-schema/current-state-cleanup-863.test.ts:76,149.
  6) Reset anual (mudança de contrato): server/gradebook/application/settings/year-reset-v1.ts:52, 116 (subconsulta audit_trail), 154 (auditTrail) e 234; shared/gradebook-contracts/settings/year-reset-contract-v1.ts:31 (auditTrail); src/features/gradebook/settings/gradebook-settings-page-v1.tsx:33 (linha 'Trilha de auditoria'); tests/gradebook/settings/year-reset-contract-v1.test.ts:66 e year-reset-service-v1.test.ts:45.
  7) server/gradebook/recovery/current-gradebook-schema-v1.ts:44,64 (tabela e sequência) e scripts/ci/gradebook-postgres-gate-v1.ts:73 (APPEND_DELETE_ONLY_TABLES_V1).
  8) Registrar nova decisão em DECISIONS.md complementando a linha 374.
  Validação: `grep -rn "audit-treatment\|ImportDiagnosticTreatment" server functions shared src tests` deve restar só a causa de revisão (writer-v1, storage-v1, live-coverage-839). Depois, npm run verify; um POST em /api/gradebook/audit-treatment deve retornar 404 no deploy.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O problema existe. BN-DEC-046 (DECISIONS.md:374) diz: 'a rota e a tabela de tratamento (#674) ficam sem uso pela interface'. Não há referência a audit-treatment nem a DiagnosticTreatment em src/. A rota (functions/api/gradebook/audit-treatment.ts:1-56), as rotas HTTP (106 linhas), o serviço (304) e o contrato (196) seguem publicados, e import-diagnostics-snapshot-v1.ts:182-203 faz um DELETE com dois NOT EXISTS em toda transação de diagnósticos. O snapshot mostra 0 linhas vivas e 1 inserção. A severidade média se mantém: é uma funcionalidade inteira com endpoint de escrita sem consumidor. O roteiro, porém, está incompleto: (a) scripts/ci/gradebook-postgres-gate-v1.ts:73 lista a tabela em APPEND_DELETE_ONLY_TABLES_V1, e o gate de CI falha se ela sumir; (b) tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts:81, :116 e :443-501 carrega a migration 0006 e testa o DELETE do tratamento; (c) o valor 'audit-treatment' do enum de causa de revisão do Portal (server/student-portal/integration/year-reset/writer-v1.ts:21, migrations 0002/0003/0006 do Portal) é outra coisa: server/student-identity/reconciliation/storage-v1.ts:146 o usa como rótulo de causa, e ele não deve ser removido junto; (d) os achados 1 e 2 propõem a mesma migration 0023, e a numeração precisa ser coordenada.

</details>

---

### ENX-002 · MÉDIA · Operações 'center'/'context' e buscas por aluno/professor/componente do Workspace V2 sem consumidor, mantidas só pelos testes

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/operational-workspace/relational-workspace-v2.ts:100-241`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/operational-workspace/relational-workspace-v2.ts#L100-L241) |
| Categoria | codigo-morto |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | T3, X8, C10 |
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

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X8** — Leituras 'context' e 'center' (fichas das antigas Centrais) e buscas de aluno/professor/disciplina do workspace V2 ficaram sem consumidor após a retirada das Centrais ([`server/gradebook/application/operational-workspace/relational-workspace-v2.ts:68-217`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/operational-workspace/relational-workspace-v2.ts#L68-L217))

  Correção proposta por esse lote:

  Se o responsável confirmar que as Centrais não voltarão, abrir issue [BN][CONTRATO] (contrato compartilhado) e:
  1. shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2.ts: remover WorkspaceBindingV2 (:20-27), WorkspaceOfferV2 (:28-33), WorkspaceCountsV2 (:34-42), WorkspaceCenterV2 (:47-58), os membros 'context' e 'center' das uniões OperationalWorkspaceRequestV2/ResponseV2 (:63-79, :82-111), os validadores binding/offer/counts/center (:157-213) e os ramos correspondentes em isOperationalWorkspaceRequestV2 (:222, :238-243), isOperationalWorkspaceResponseV2 (:260-261) e workspaceResponseMatchesRequestV2 (:286-296). Opcionalmente restringir WORKSPACE_KINDS_V2 a 'class-group' se a busca 'all'/'student'/'teacher'/'subject' também não tiver uso.
  2. server/gradebook/application/operational-workspace/relational-workspace-v2.ts: apagar :68-165 e os ramos :188-217; manter bootstrap e search.
  3. Testes: tests/gradebook/operational-workspace/relational-workspace-v2.test.ts (11 ocorrências), relational-workspace-client-v2.test.ts (4), relational-council-flag-v2.test.ts (1) e tests/gradebook/performance/relational-performance-ui-v2.test.ts.
  4. src/adm-preview/main.tsx:98-104 continua válido (só usa a busca de turmas).
  Validação: seletor de ano do Centro e catálogo de turmas do Painel do Aluno (inclusive turmas sem contas).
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

<details><summary>Notas da verificação</summary>

Verificador: O código morto existe: nenhum arquivo em src/, workers/, functions/ ou scripts/ envia 'center' ou 'context'. A produção usa só 'bootstrap' (gradebook-year-provider.tsx:78-81) e 'search' com kind 'class-group' (admin-read-v2.ts:38-46). Três pontos do achado original precisavam de correção. (1) A rota não é restrita a ADMINISTRADOR: operational-workspace-routes-v1.ts:71 autoriza por área, com authorizeGradebookRuntimeV1(session, ['desempenho','importacao','painel-do-aluno']). Isso amplia o grupo de quem alcança as leituras sem uso. (2) A preservação foi uma decisão registrada, não um esquecimento: docs/gradebook/CENTERS_UI_RETIREMENT_20261009.md, tabela 'Fronteira preservada', e CONSUMER_MAP.md:13 ('operações context/center de compatibilidade ... permanecem'). Por isso a remoção precisa de issue [BN][CONTRATO] e de decisão do responsável. (3) A correção não listava os documentos nem os testes de busca por 'student'/'all' (212-256), que precisam de ajuste.

</details>

---

### ENX-003 · MÉDIA · Canal ao vivo 'acadêmico' (ADM e aluno) sem consumidor: a outbox grava, reivindica e publica eventos que ninguém recebe

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/live/live-updates-v1.ts:224-346`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L224-L346) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C19, X4, X7, X3, C46 |
| Outros locais | [`workers/student-portal/index.ts:75-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/index.ts#L75-L118)<br>[`server/student-portal/composition/self-v1.ts:197-245`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/self-v1.ts#L197-L245)<br>[`server/student-portal/live/live-connect-v1.ts:31-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-connect-v1.ts#L31-L62)<br>[`server/student-portal/live/live-outbox-v1.ts:139-201`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-outbox-v1.ts#L139-L201)<br>[`shared/student-portal-contracts/live-v1.ts:9-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/live-v1.ts#L9-L40)<br>[`shared/student-portal-contracts/ports-v1.ts:185`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/ports-v1.ts#L185)<br>[`migrations/student-portal/0017_security_event_priority_v1.sql`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0017_security_event_priority_v1.sql)<br>[`server/student-portal/composition/admin-rate-limit-v1.ts:12-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/admin-rate-limit-v1.ts#L12-L19)<br>[`wrangler.student-portal.jsonc:70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal.jsonc#L70)<br>[`tests/student-portal/runtime/live-updates.workerd.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/live-updates.workerd.ts)<br>[`tests/student-portal/runtime/live-ordering-839.workerd.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/live-ordering-839.workerd.ts) |

**Evidência**

`````ts
O único cliente WebSocket do repositório abre apenas o canal de segurança. Em src/features/student-portal/auth/student-session-v1.ts:235-240: `const url = new URL('/api/student/live', ...); url.searchParams.set('purpose', 'security');`. O cliente só trata as mensagens 'reauthorize' e 'security-connected' (student-security-v1.ts:275-279). Nenhum código de functions/, server/ ou src/ chama PortalAdminEntrypoint.fetch (workers/student-portal/index.ts:75-118, audiência 'admin'). Só os testes tests/student-portal/runtime/live-updates.workerd.ts:51 e live-ordering-839.workerd.ts:53 fazem isso (grep 'portal-admin.internal'). No DO, a entrega acadêmica só alcança sockets que não são de segurança: live-updates-v1.ts:259-263 `if (identity.data.purpose === 'security') { if (event.securityRelevant) reauthorizeV1(...); continue; } sendOrCloseV1(socket, message);`. A retomada (`liveResumeV1`, `head()`, tabela `live_head_v1`, mensagens 'change'/'resync', linhas 93-99, 136-141, 226-251 e 308-346) só atende sockets acadêmicos. Ainda assim, os triggers da migration 0017 inserem uma linha 'admin' para TODA revisão e para todo evento de auditoria listado, e uma linha 'student' para cada mudança acadêmica, inclusive as de notas, que não são relevantes para segurança. Snapshot de produção: student_portal.live_event_outbox_v1 com ins 9714 / upd 117251 / del 7481.
`````

**Problema**

Toda a parte acadêmica do canal ao vivo roda sem destinatário. O único cliente (src/features/student-portal/auth/student-session-v1.ts:235-240) abre /api/student/live com purpose=security e só trata 'reauthorize' e 'security-connected' (student-security-v1.ts:275-279). Desde 03/11/2026 o ADM não abre WebSocket (docs/student-portal/LIVE_DATA_V1.md; src/App.tsx:51-54). PortalAdminEntrypoint.fetch (workers/student-portal/index.ts:72-118) só é chamado em tests/student-portal/runtime/live-updates.workerd.ts:51 e live-ordering-839.workerd.ts:53. Mesmo assim, os triggers de migrations/student-portal/0017_security_event_priority_v1.sql gravam uma linha 'admin' para toda revisão e todo evento de portal listado (linhas 17-20 e 48-51), e uma linha 'student' para cada mudança acadêmica, inclusive de notas e conselho, que não é relevante para segurança (21-26). Cada linha é reivindicada (UPDATE), publicada por RPC no DO, que ainda grava live_head_v1 no SQLite (93-99 e 226-237), liquidada (outro UPDATE) e apagada depois de 7 dias. No DO, sockets de segurança só reagem a eventos securityRelevant (259-262), e não existem sockets 'admin' nem acadêmicos. Snapshot: live_event_outbox_v1 com ins 9714, upd 117251 e del 7481. Também ficam sem uso a retomada por cursor (liveResumeV1, head(), mensagens 'change'/'resync', 308-346), o caminho purpose ausente de self-v1.ts:204-236, o contrato liveAdminContextV1, a operação 'live' do limitador e o binding PORTAL_ADMIN_LIVE.

**Correção necessária (passo a passo, linha a linha)**

Faça numa issue própria, com registro de contrato para as mudanças em shared/.
1) Banco: crie uma migration nova em migrations/student-portal/ (por exemplo 0036_live_outbox_security_only_v1.sql) com o mesmo cabeçalho de 0017 (BEGIN, lock_timeout, statement_timeout, SECURITY DEFINER, search_path). Ela recria student_portal.enqueue_revision_live_event_v1() e enqueue_portal_live_event_v1(), definidas por último em 0017:10-58.
- Revisão. ANTES (0017:17-26): INSERT 'admin','gradebook' incondicional, seguido de IF NEW.affects_academic OR NEW.cause IN ('relation','council','academic-policy','portal-link') THEN INSERT 'student'. DEPOIS: IF NEW.academic_year <> 2026 OR NEW.cause NOT IN ('relation','academic-policy','portal-link') THEN RETURN NEW; END IF; INSERT ... VALUES (NEW.event_id,'student','gradebook',NEW.academic_year,NEW.data_version,NEW.student_ids,NEW.occurred_at,true) ON CONFLICT (source_event_id,audience,domain) DO NOTHING;
- Portal (0017:48-55). Remova o INSERT 'admin'. Insira 'student' só quando NEW.result='success' AND NEW.kind IN ('activated','password-reset','account-reset','qr-regenerated','blocked','unblocked','session-revoked','settings-changed','links-closed'), com security_relevant=true.
- Na mesma migration, descarte as pendências inúteis: DELETE FROM student_portal.live_event_outbox_v1 WHERE delivered_at IS NULL AND (audience='admin' OR NOT security_relevant);
2) Worker, publicado depois da migration:
(a) workers/student-portal/index.ts:72-118: remova PortalAdminEntrypoint.fetch e os imports que ficam sem uso (linhas 4, 6, 28 e 30: ERROR_HTTP_V1, portalFailureV1/portalJsonV1, liveAdminContextV1 e connectPortalLiveV1). limitAdminOperationV1 continua em uso por limitOperation.
(b) shared/student-portal-contracts/live-v1.ts:9-15 e 33-40: remova liveResumeV1 e liveAdminContextV1. Mantenha liveAudienceV1 com 'admin', porque o DO 'admin:2026' continua guardando os sinais (signals-v1.ts:17-18). Em ports-v1.ts:185, tire 'live' de AdminOperationV1; em ports-v1.ts:207, tire fetch?.
(c) composition/admin-rate-limit-v1.ts:12 e 18 (tirar 'live'), config-v1.ts:28 (PORTAL_ADMIN_LIVE), metrics-v1.ts:109 ('admin-live') e workers/student-portal/env.d.ts:20 e 52.
(d) composition/self-v1.ts:204-207: exija purpose === 'security' (sem ele, 400) e simplifique 231-236 para o caso de segurança. Em live/live-connect-v1.ts:31-62, tire o ramo 'academic'.
(e) live/live-updates-v1.ts: remova live_head_v1 (93-99), head() (136-141), a montagem change/resync (226-251) e o resume de webSocketMessage (320-345). Esse método passa a fechar qualquer mensagem com 1003; o 'security-ping' é auto-resposta e não chega ali. publish mantém o laço que fecha sockets vencidos e chama reauthorizeV1 quando event.securityRelevant, e devolve 'delivered'. Em live-connect-v1.ts:13, tire 'duplicate' do retorno. Mantenha presence, renewSecurity e o buffer de sinais.
3) Testes (grep 'live_event_outbox_v1' e 'portal-admin.internal'):
- Ajuste: tests/student-portal/runtime/live-updates.workerd.ts e live-ordering-839.workerd.ts (partes admin e acadêmica); tests/student-portal/admin/security-outbox-1102.postgres.ts (43, 93 e 163 esperam duas linhas por ORDER BY audience); tests/student-portal/security/security-outbox-1102.test.ts; tests/student-portal/admin/birth-fast-ack-v1.postgres.ts; tests/student-portal/runtime/live-delivery-839.postgres.ts; tests/student-portal/persistence/live-outbox-v1.test.ts, live-coverage-839.test.ts e live-drain-budget-v1.test.ts; tests/live-data/live-consumer-inventory-970.test.ts; tests/student-portal/admin/rls-859.postgres.ts; tests/student-portal/frontend-integration/fixture-v1.ts.
- Nos harnesses que aplicam migrations por lista explícita, acrescente a nova quando o teste depender do comportamento novo.
- Regressão pontual: um evento 'marks' não gera linha, e um 'session-revoked' gera uma única linha 'student' com security_relevant=true.
4) Documentação: docs/student-portal/LIVE_DATA_V1.md (itens 'Push remoto' e 'Durabilidade, autorização e retomada') e migrations/student-portal/README.md.
5) Retirar o binding PORTAL_ADMIN_LIVE de wrangler.student-portal.jsonc:70 é mudança em recurso Cloudflare e exige autorização explícita, em etapa separada.
Validação: npm run verify. Depois do deploy, n_tup_ins e n_tup_upd de live_event_outbox_v1 devem cair para a fração de eventos de segurança, e live_retrying deve ficar em 0 no painel. Confirme no Portal que 'Sair em todos os aparelhos' continua derrubando a sessão aberta.

**Ganho**

Elimina a maior parte das escritas e RPCs da outbox ao vivo, cerca de 250 linhas de código e testes, uma superfície WebSocket sem uso e um binding de rate limit.

**Risco / cuidados da correção**

Médio: remove um contrato e uma rota privada. Se existir algum consumidor fora deste repositório para o canal admin, ele perde as notificações. O grep não encontrou nenhum.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X4** — Outbox do live: eventos 'admin' e eventos do canal acadêmico do aluno não têm consumidor em produção ([`migrations/student-portal/0017_security_event_priority_v1.sql:10-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0017_security_event_priority_v1.sql#L10-L58))

  Correção proposta por esse lote:

  1) Migration nova migrations/student-portal/0036_live_outbox_security_only_v1.sql (BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s'), com CREATE OR REPLACE das duas funções de 0017:
  - enqueue_revision_live_event_v1 (0017:10-29), DEPOIS:
  ```sql
  IF NEW.academic_year <> 2026 OR NEW.cause NOT IN ('relation','academic-policy','portal-link') THEN RETURN NEW; END IF;
  INSERT INTO student_portal.live_event_outbox_v1(source_event_id,audience,domain,academic_year,version,student_ids,occurred_at,security_relevant)
  VALUES (NEW.event_id,'student','gradebook',NEW.academic_year,NEW.data_version,NEW.student_ids,NEW.occurred_at,true)
  ON CONFLICT (source_event_id,audience,domain) DO NOTHING;
  RETURN NEW;
  ```
  - enqueue_portal_live_event_v1 (0017:31-58): `IF NEW.result <> 'success' OR NEW.kind NOT IN ('activated','password-reset','account-reset','qr-regenerated','blocked','unblocked','session-revoked','settings-changed','links-closed') THEN RETURN NEW; END IF;` e um único INSERT 'student','portal' com security_relevant true, mantendo o cálculo de event_account/event_class (45-47). Sai o INSERT 'admin' de 48-51.
  - No fim: `DELETE FROM student_portal.live_event_outbox_v1 WHERE delivered_at IS NULL AND (audience='admin' OR NOT security_relevant);`. Registrar em migrations/student-portal/README.md.
  2) workers/student-portal/index.ts: remover o override fetch de PortalAdminEntrypoint (75-118) e os imports que ficarem sem uso (28 liveAdminContextV1, 30 connectPortalLiveV1, 3 limitAdminOperationV1 só se não restar uso, mas limitOperation (119-121) ainda o usa, então ele fica). Manter limitOperation, drainLive, monitoring*, query, command e prepareReconciliationCredentials.
  3) Remover liveAdminContextV1 (shared/student-portal-contracts/live-v1.ts:33-40), a operação 'live' de server/student-portal/composition/admin-rate-limit-v1.ts (12 e 18), PORTAL_ADMIN_LIVE de composition/config-v1.ts:28, wrangler.student-portal.jsonc:70 e workers/student-portal/env.d.ts:20 e :52, e 'admin-live' de observability/metrics-v1.ts:109. live-v1 e AdminOperationV1 são contratos compartilhados: abrir issue [CONTRATO] antes.
  4) Canal acadêmico: em server/student-portal/composition/self-v1.ts:206, trocar `if (purpose !== null && purpose !== 'security')` por `if (purpose !== 'security')` e fixar 'security' em 231-236. Em live-updates-v1.ts, remover live_head_v1 (93-99), head() (136-141), a mensagem change/resync de publish (224-251; publish passa a só reautorizar sockets de segurança e fechar os expirados) e o fluxo resume de webSocketMessage (320-346; qualquer mensagem passa a fechar com 1003). Manter matches (268-274), renewSecurity (189-222) e presence (277-306). liveResumeV1 em live-v1.ts fica sem uso: remover na mesma issue [CONTRATO].
  5) Como publish ficará raro, fechar sockets expirados nos laços que já leem o attachment: em presence e renewSecurity, `if (Date.parse(identity.expiresAt) <= now) { socket.close(4401, 'authorization-expired'); continue; }`.
  6) Testes a adaptar: tests/student-portal/runtime/live-updates.workerd.ts e live-ordering-839.workerd.ts (deixam de testar /live admin e o canal acadêmico); tests/student-portal/persistence/live-outbox-v1.test.ts, live-coverage-839.test.ts, runtime/live-delivery-839.postgres.ts, smoke/composition.postgres.ts, smoke/monitoring-969.postgres.ts, admin/birth-fast-ack-v1.postgres.ts e tests/admin-rate-limit-v1.test.ts (asserções de linhas 'admin', de eventos não relevantes ou da operação 'live'). Manter tests/student-portal/security/security-outbox-1102.test.ts e admin/security-outbox-1102.postgres.ts, ajustando só a contagem de linhas. Atualizar docs/student-portal/LIVE_DATA_V1.md:17.
  7) Validação: npm run verify. Depois do deploy, `SELECT audience,security_relevant,count(*) FROM student_portal.live_event_outbox_v1 WHERE created_at>now()-interval '1 day' GROUP BY 1,2` deve listar só student/true. 'Encerrar sessões' de uma conta de teste deve desconectar a aba do aluno, e a presença no Painel deve continuar contando.
- **X7** — Outbox ao vivo grava, reivindica, publica e apaga eventos que nenhum socket recebe (audiência admin e avisos acadêmicos sem relevância de segurança) ([`migrations/student-portal/0017_security_event_priority_v1.sql:10-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0017_security_event_priority_v1.sql#L10-L56))

  Correção proposta por esse lote:

  1) Criar migrations/student-portal/0037_live_outbox_security_only_v1.sql (BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s'). Redefinir student_portal.enqueue_revision_live_event_v1() com o mesmo cabeçalho de 0017:10-14 e corpo: `IF NEW.academic_year<>2026 OR NEW.cause NOT IN ('relation','academic-policy','portal-link') THEN RETURN NEW; END IF; INSERT INTO student_portal.live_event_outbox_v1(source_event_id,audience,domain,academic_year,version,student_ids,occurred_at,security_relevant) VALUES (NEW.event_id,'student','gradebook',NEW.academic_year,NEW.data_version,NEW.student_ids,NEW.occurred_at,true) ON CONFLICT (source_event_id,audience,domain) DO NOTHING; RETURN NEW;`. Isso remove a inserção 'admin' (0017:17-20) e restringe a 'student' (0017:21-26). Redefinir student_portal.enqueue_portal_live_event_v1() com cabeçalho igual a 0017:31-38 e: `IF NEW.result IS DISTINCT FROM 'success' OR NEW.kind NOT IN ('activated','password-reset','account-reset','qr-regenerated','blocked','unblocked','session-revoked','settings-changed','links-closed') THEN RETURN NEW; END IF;`. Manter o cálculo de event_account/event_class (0017:44-46) e só o INSERT 'student' com security_relevant=true, apagando o INSERT 'admin' (0017:48-51). Ao final: `DELETE FROM student_portal.live_event_outbox_v1 WHERE delivered_at IS NULL AND (audience='admin' OR NOT security_relevant);`. CREATE OR REPLACE preserva dono e grants. 2) Opcional, como limpeza de código morto no mesmo PR ou num separado: remover o override fetch de PortalAdminEntrypoint (workers/student-portal/index.ts:75-118) e os imports liveAdminContextV1/connectPortalLiveV1 (linhas 28 e 30); remover liveAdminContextV1 (shared/student-portal-contracts/live-v1.ts:33) e a operação 'live' de server/student-portal/composition/admin-rate-limit-v1.ts:12 e shared/student-portal-contracts/ports-v1.ts:185, conferindo antes com grep se 'live' ainda é usado em metrics-v1.ts:18/96 e self-v1.ts:212-214 (esses são do aluno e ficam). 3) Testes: ajustar as contagens de tests/student-portal/runtime/live-delivery-839.postgres.ts (dispatch passa a contar só eventos de segurança) e, se o passo 2 for feito, tests/student-portal/runtime/live-ordering-839.workerd.ts e live-updates.workerd.ts (socket admin). Acrescentar um teste: importação de notas (cause 'marks') não cria linha no outbox; 'relation' cria uma linha 'student' com security_relevant=true. 4) Validar em produção: `SELECT audience,security_relevant,count(*) FROM student_portal.live_event_outbox_v1 WHERE occurred_at>now()-interval '1 day' GROUP BY 1,2` deve listar só student/true.
- **X3** — Canal live do Centro sem consumidor: todo evento do Banco/Portal grava e entrega uma linha 'admin' que ninguém recebe ([`migrations/student-portal/0017_security_event_priority_v1.sql:16-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0017_security_event_priority_v1.sql#L16-L51))

  Correção proposta por esse lote:

  1) Nova migration migrations/student-portal/0036_live_admin_audience_off_v1.sql (a última existente é a 0035), dentro de BEGIN/COMMIT com SET LOCAL lock_timeout/statement_timeout. Fazer CREATE OR REPLACE das duas funções copiando exatamente a versão da 0017 (LANGUAGE plpgsql, SECURITY DEFINER, SET search_path = pg_catalog, student_portal), sem os INSERT de 'admin': em enqueue_revision_live_event_v1 remover 0017:17-20 e manter o IF 21-26; em enqueue_portal_live_event_v1 remover 0017:48-51 e manter 52-55. A 0017 é a última redefinição: o grep mostra só 0011 e 0017. Em seguida, DELETE FROM student_portal.live_event_outbox_v1 WHERE audience='admin' AND delivered_at IS NULL. Manter o CHECK student_portal_live_event_audience_v1 (0011:21) até o código novo estar publicado. Atualizar migrations/student-portal/README.md.
  2) workers/student-portal/index.ts:75-118: remover o override fetch de PortalAdminEntrypoint e manter limitOperation, drainLive, monitoring* e os demais RPC. Remover o import da linha 28 e liveAdminContextV1 em shared/student-portal-contracts/live-v1.ts:33-40, cujo único uso é index.ts.
  3) Depois da migration: estreitar audience para 'student' em server/student-portal/live/live-connect-v1.ts:26 e 36, em live-outbox-v1.ts:15 (rowV1) e no ramo admin de consistentIdentityV1 (live-updates-v1.ts:68). Confirmar se livePublishEventV1 em shared/student-portal-contracts/live-v1.ts aceita 'admin' e estreitar.
  4) server/http/security.ts:38-41: remover o ramo status 101 e o comentário. Atualizar tests/security.test.ts:97, que verifica esse ramo.
  5) Manter ADMIN_AUTOMATIC_READS_V1 (decisão do responsável) e acrescentar no comentário de src/App.tsx:51-53 que religar o relógio não religa canal live.
  6) Testes: adaptar tests/student-portal/runtime/live-ordering-839.workerd.ts (53 e 113) e live-updates.workerd.ts (51 e 114) para a audiência student ou remover os casos admin. Ajustar tests/student-portal/persistence/live-outbox-v1.test.ts:37 e 97 (linhas 'admin'), tests/student-portal/admin/birth-fast-ack-v1.postgres.ts:113 (espera linha admin no outbox) e, se necessário, a lista de caminhos em tests/admin-rate-limit-v1.test.ts:146. Rodar os testes de outbox e npm run verify.
  7) Validação: depois da migration, SELECT audience, count(*) FROM student_portal.live_event_outbox_v1 WHERE delivered_at IS NULL GROUP BY 1 deve mostrar só 'student'. O Portal do Aluno continua recebendo atualizações (publicar uma nota e conferir no Portal).
- **C46** — O WebSocket administrativo PortalAdminEntrypoint.fetch não tem consumidor em produção e forja authenticatedAt para passar na checagem de frescor ([`workers/student-portal/index.ts:75-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/index.ts#L75-L118))

  Correção proposta por esse lote:

  1) workers/student-portal/index.ts:75-118: remover o método `override async fetch(request)` de PortalAdminEntrypoint. A classe continua com limitOperation, drainLive, monitoring*, query, prepareReconciliationCredentials e command.
  2) Remover os imports que ficam sem uso no arquivo: linha 4 (`ERROR_HTTP_V1`, usado só na 105), linha 6 (`portalFailureV1, portalJsonV1`, usados só nas 92 e 105), linha 28 (`liveAdminContextV1`) e linha 30 (`connectPortalLiveV1`, usado só na 111). Conferir com `npm run typecheck`.
  3) shared/student-portal-contracts/live-v1.ts:33-40: remover `liveAdminContextV1` (o único uso é index.ts:28). shared/student-portal-contracts/ports-v1.ts:207: remover `fetch?(request: Request): Promise<Response>;`. Como é contrato compartilhado, abrir issue de contrato própria, conforme o AGENTS.md.
  4) Num passo seguinte (outra entrega): tirar 'live' de server/student-portal/composition/admin-rate-limit-v1.ts:12 e :18, de AdminOperationV1 (ports-v1.ts:185), PORTAL_ADMIN_LIVE de composition/config-v1.ts:28 e de env.d.ts:20 e :52, e 'admin-live' de observability/metrics-v1.ts:109. Retirar o binding de wrangler.student-portal.jsonc exige autorização explícita (recurso Cloudflare).
  5) Testes: em tests/student-portal/runtime/live-updates.workerd.ts:43-54 e live-ordering-839.workerd.ts (abertura do socket admin via x-admin-*), remover os casos de socket admin ou trocá-los por asserções no Durable Object (publish/presence) sem a rota HTTP.
  Validação: `npm run typecheck` e `npm run test:student-portal-runtime`, depois `npm run verify`. Em produção, o Centro continua listando contas e publicação, porque não dependia dessa rota.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O problema existe. O único cliente WebSocket é student-session-v1.ts:235-240, que abre sempre com purpose=security. O ADM não abre socket desde 03/11/2026: docs/student-portal/LIVE_DATA_V1.md e src/App.tsx:51-54 (ADMIN_AUTOMATIC_READS_V1 = false). O grep de 'portal-admin.internal' só encontra os dois testes workerd. Os triggers de 0017:17-26 e 48-55, que nenhuma migration posterior redefine, gravam linhas 'admin' e 'student' que o DO ignora quando não são de segurança (live-updates-v1.ts:259-263). A severidade média é razoável. O roteiro, porém, estava incompleto em quatro pontos. (1) Deixava de lado mais de dez testes que esperam linhas 'admin'/'student', entre eles security-outbox-1102.postgres.ts:43/93/163, que ordena por audience. (2) Não tratava as pendências antigas de 'admin' e de eventos fora de segurança. (3) Não removia os imports que ficam sem uso em index.ts. (4) Não atualizava LIVE_DATA_V1.md. Também precisa manter 'admin' em liveAudienceV1, porque o DO 'admin' guarda os sinais operacionais (signals-v1.ts:17-18).

</details>

---

### ENX-004 · MÉDIA · Fila legada student_portal.publication_job sem escritor desde o corte para a V2 ainda alimenta a métrica 'Publicações aguardando' da Saúde (sempre 0), UPDATEs inúteis e uma coluna sempre 0 no histórico

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 não mexe na fila publication_job, na Saúde, nos contratos de system-health nem no student-portal. Ela só acrescenta dois imports no topo de src/adm-preview/main.tsx, o que desloca as chaves backlog/exhausted/publicationDue/oldestPublicationDueMs do mock de 53-56 para 55-58. A correção continua igual; só essas linhas mudam.

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/observability/maintenance-health-v1.ts:74-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74-L85) |
| Categoria | codigo-morto |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | X8, C04, C20, C19 |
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

A publicação do Portal migrou para a V2 (publication_source_v2/publication_release_v2), e a fila student_portal.publication_job ficou congelada. Nada a escreve: enqueuePublication (postgres-persistence-v1.ts:820-842, contrato ports-v1.ts:144) não tem chamador. O próprio banco recusa INSERT com a V2 ativa (gatilho student_portal_legacy_job_guard_v2, 0009:18-20), e as 1.119 linhas são do período do corte. Mesmo assim o código continua a: (1) calcular 4 agregados sobre ela (exhausted, backlog, publication_due e oldest_publication_due_ms, em maintenance-health-v1.ts:74-85) a cada leitura de saúde e a cada amostra de 5 minutos; (2) mostrar na Saúde a métrica 'Publicações aguardando' e a linha 'Publicações prontas para processamento' (system-health-page-v1.tsx:298-316, :345-351, :451), além da coluna do histórico (system-health-history-panel-v1.tsx:226/248), que nunca saem de 0/normal e dão a falsa impressão de que a publicação atual é monitorada ali; (3) gravar publication_due, sempre 0, em system_health.portal_sample_v1 (health-history-v1.ts:55-62); (4) executar UPDATEs `SET state='failed'` sem efeito em population-v1.ts:97-99, policy-service-v1.ts:482-484 e na função synchronize_profiles_v1 (0019:110-113); (5) manter um JOIN com publication_job em readAdminHealthV1 (queries-v1.ts:298-306, chamado por api-v1.ts:176 e queries-v2.ts:100). A retenção existente (retention-v1.ts:28-31, 12 meses) apagará as linhas antigas a partir de setembro de 2027, mas a estrutura, as consultas e a métrica seguem sem função. A tabela irmã student_portal.publication não é candidata, porque ainda serve de piso legado na V2.

**Correção necessária (passo a passo, linha a linha)**

Ordem obrigatória: A → B1 → B2 → C. Portal (deploy-student-portal.yml) e Pages (deploy-cloudflare-pages.yml) são publicados separadamente, e shared/system-health-v1.ts:87 e shared/system-health-history-v1.ts:59 validam chaves exatas. Por isso as chaves não podem sumir dos dois lados num só passo.

A — migration antes de tudo, inofensiva ao código atual: migrations/observability/0003_publication_due_default_v1.sql com `BEGIN; SET LOCAL lock_timeout='2s'; ALTER TABLE system_health.portal_sample_v1 ALTER COLUMN publication_due SET DEFAULT 0; COMMIT;`. Hoje a coluna é NOT NULL sem default (0001:14), e o INSERT concede só as colunas listadas (0001:40-42).

B1 — PR de transição (consumidores tolerantes, UI sem a métrica):
1. shared/system-health-v1.ts:8-11: tornar opcionais `backlog?`, `exhausted?`, `publicationDue?` e `oldestPublicationDueMs?`. Em :70-85, isPortalMaintenanceSampleV1 passa a aceitar dois formatos: `exact(value, maintenanceKeys) || exact(value, currentMaintenanceKeys)`, onde currentMaintenanceKeys é a lista sem as 4 chaves. As verificações de :89-97 só se aplicam às chaves legadas quando presentes.
2. shared/system-health-history-v1.ts:14, :59 e :79: tornar publicationDue opcional e aceitar o ponto com ou sem a chave.
3. src/platform/system-health-page-v1.tsx: remover PublicationMetric (:298-316), seu uso (:451) e o item `id: 'publication'` de QueueTable (:345-351). src/platform/system-health-history-panel-v1.tsx: remover a coluna (:226) e a célula (:248). src/adm-preview/main.tsx:54-56: remover os campos do mock.
4. Publicar Portal e Pages, nesta ordem ou na inversa: os dois formatos são aceitos.

B2 — PR que retira o produtor e o código morto:
5. server/student-portal/observability/maintenance-health-v1.ts: no schema (:9-12) remover exhausted, backlog, publication_due e oldest_publication_due_ms. Em maintenanceStatusV1, trocar `if (row.overdue_ip || row.exhausted)` (:24) por `if (row.overdue_ip)` e remover `row.backlog ||` (:28). Remover as linhas 74-85 da consulta e, no retorno (:97-100), backlog, exhausted, publicationDue e oldestPublicationDueMs.
6. server/student-portal/observability/health-history-v1.ts:55-57: trocar `(serving_enabled, credentials_configured, maintenance_state, publication_due, live_pending, waiting_connections, read_duration_ms) VALUES ($1,$2,$3,$4,$5,$6,$7)` pela lista sem publication_due e `VALUES ($1,$2,$3,$4,$5,$6)`, retirando `maintenance.publicationDue` (:62). Em :87 e em health-review-v1.ts:28, remover `'publicationDue', publication_due,` do jsonb_build_object.
7. server/student-portal/admin/queries-v1.ts:295-316: readAdminHealthV1 passa a ser `const maintenance = await portalMaintenanceHealthV1(tx); return { status: maintenance.status };`. O parâmetro `query` fica sem uso; mantê-lo com `_query`, ou ajustar os chamadores api-v1.ts:176 e queries-v2.ts:100.
8. Remover o `await tx.unsafe("UPDATE student_portal.publication_job SET state='failed'...")` em server/student-portal/admin/population-v1.ts:97-99 e em server/student-portal/policies/policy-service-v1.ts:482-484 (o comentário da :481 sai junto).
9. server/student-portal/maintenance/retention-v1.ts:28-31: remover a família `jobs`. Os chamadores (composition/scheduled-v1.ts:39 e os testes admin-v1.test.ts:847, runtime/migrations.postgres.ts:2255-2259 e security/audit-retention-v1.test.ts) só leem rawIp/audit ou a soma; conferir.
10. shared/student-portal-contracts/ports-v1.ts: remover PublicationJobV1 (:72-80) e enqueuePublication (:144). server/student-portal/persistence/postgres-persistence-v1.ts: remover o import (:24) e o método (:820-842).
11. Testes a ajustar: tests/student-portal/admin/rls-859.postgres.ts, import-auto-update.postgres.ts, admin-v1.test.ts, atomic-publication-v2.postgres.ts, persistence/migrations-v1.test.ts, policies/policy-service-v1.test.ts, smoke/monitoring-969.postgres.ts e recovery/quarantine-synthetic-v1.ts.
12. Publicar Portal e Pages. Num PR posterior opcional, tornar os validadores estritos ao formato novo, depois que os dois lados estiverem no B2.

C — migration depois do B2: migrations/student-portal/0036_drop_publication_job_v1.sql, com `BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s';` e um DO que aborta se `NOT EXISTS(SELECT 1 FROM student_portal.publication_control_v2 WHERE enabled)` ou se houver job em ('queued','running'). Recriar com CREATE OR REPLACE: student_portal.synchronize_profiles_v1, a partir do corpo atual de produção obtido por pg_get_functiondef (a função é 'opaca' segundo docs/infra/supabase-current-baseline-v1/README.md:17), removendo só o bloco `IF v_scope_changed OR v_state<>'eligible' THEN UPDATE student_portal.publication_job ... END IF;` (0019:110-113); e student_portal.activate_scoped_publication_v2, sem as referências a publication_job (0008:198-222). PL/pgSQL não registra dependência, então sem essas recriações o DROP passa mas a função quebra em execução. Depois, `DROP TABLE student_portal.publication_job;` (leva o gatilho da 0009:18-20) e `ALTER TABLE system_health.portal_sample_v1 DROP COLUMN publication_due; COMMIT;`. Manter guard_legacy_publication_writer_v2, que ainda protege student_portal.publication.

Validação: `npm run typecheck`, os testes de observability/admin do Portal, `npm run test:student-portal-postgres` (replay das migrations) e, após cada deploy, abrir a Saúde e conferir que o painel e o histórico carregam sem 'indisponível'.

**Ganho**

Remove ~120 linhas de código de produção, 1 tabela congelada com 1.119 linhas, 1 coluna sempre 0 em ~8,6 mil amostras, 4 subconsultas por leitura de saúde e 3 UPDATEs inúteis por mudança de política/população; elimina uma métrica de tela enganosa.

**Risco / cuidados da correção**

Médio: exige a ordem A→B→C e a recriação cuidadosa de synchronize_profiles_v1 a partir do corpo de produção (função opaca). Contratos shared/system-health* mudam (cliente e servidor no mesmo deploy).

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C04** — Fila legada publication_job está congelada desde o cutover, mas continua consultada pela Saúde do sistema, recebe UPDATEs sem efeito e aparece como métrica fixa ([`server/student-portal/observability/maintenance-health-v1.ts:74-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74-L84))

  Correção proposta por esse lote:

  Antes de tudo, confirmar em leitura: `SELECT state,count(*),max(attempts) FROM student_portal.publication_job GROUP BY state;` (espera-se nenhum queued/running).
  
  Etapa 1, só código e sem mudança de contrato (Worker e Centro continuam compatíveis):
  a) server/student-portal/observability/maintenance-health-v1.ts:74-84: trocar as quatro subconsultas por constantes. ANTES: `EXISTS(SELECT 1 FROM student_portal.publication_job WHERE state='failed' AND attempts>=5) AS exhausted, EXISTS(...) AS backlog, (SELECT count(*) ...) AS publication_due, COALESCE(...)::double precision AS oldest_publication_due_ms,` → DEPOIS: `false AS exhausted, false AS backlog, 0::integer AS publication_due, 0::double precision AS oldest_publication_due_ms,`. As chaves continuam existindo porque isPortalMaintenanceSampleV1 (shared/system-health-v1.ts:86-98) exige o conjunto exato, tanto no Worker (server/student-portal/composition/monitoring-v1.ts:66) quanto no Centro (server/platform/system-health-source-v1.ts:32).
  b) server/student-portal/admin/queries-v1.ts:295-313: remover a consulta com JOIN em publication_job (linhas 300-306) e o Promise.all, deixando `const maintenance = await portalMaintenanceHealthV1(tx); return { status: maintenance.status };`.
  c) Remover os UPDATEs sem efeito em server/student-portal/admin/population-v1.ts:97-99 e server/student-portal/policies/policy-service-v1.ts:481-484 (ajustar tests/student-portal/policies/policy-service-v1.test.ts:282, se verificar esse SQL).
  d) Remover enqueuePublication (postgres-persistence-v1.ts:820-841) e a assinatura em shared/student-portal-contracts/ports-v1.ts:144. Remover também o tipo PublicationJobV1, se o grep não encontrar outro uso. Por ser contrato compartilhado, abrir a issue de contrato correspondente.
  
  Etapa 2, contrato e UI (só depois da etapa 1 publicada nos dois lados): primeiro tornar o validador tolerante (aceitar as quatro chaves presentes ou ausentes) e publicar o Centro. Em seguida, remover as chaves backlog, exhausted, publicationDue e oldestPublicationDueMs de shared/system-health-v1.ts:8-11, 75-78 e 90-97, maintenance-health-v1.ts (schema nas linhas 9-12, maintenanceStatusV1 nas linhas 24 e 28, retorno nas linhas 97-100), shared/system-health-history-v1.ts:14,59,79, src/platform/system-health-page-v1.tsx:298-317 (componente PublicationMetric e seu uso) e 345-351 (linha 'publication' da QueueTable), src/platform/system-health-history-panel-v1.tsx:226 e 248 e src/adm-preview/main.tsx:55-56. Em health-history-v1.ts:54-62, gravar 0 em publication_due até a etapa 3. Pela regra #846, não pôr nenhum texto no lugar dos cards removidos.
  
  Etapa 3, migration (student-portal/00NN_drop_legacy_publication_job_v1.sql, depois do deploy das etapas anteriores): `BEGIN; SET LOCAL lock_timeout='5s';`, abortar com RAISE EXCEPTION se existir `state IN ('queued','running')`. Recriar synchronize_profiles_v1 sem 0019:110-113. O corpo dessa função é opaco em produção (docs/infra/supabase-current-baseline-v1/README.md:11-17): exportá-lo com pg_get_functiondef exige aprovação específica de uma exportação restrita e revisada. Fazer essa recriação uma única vez, na mesma migration da remoção de lifecycle_snapshot.data_version (achado 5). Depois: `DROP FUNCTION student_portal.activate_scoped_publication_v2();` (cutover único já executado, que lê publication_job em 0008:198-222) e `DROP TABLE student_portal.publication_job;` (o trigger cai junto). Retirar a família 'jobs' de server/student-portal/maintenance/retention-v1.ts:28-31. Opcional: observability/0003 com `ALTER TABLE system_health.portal_sample_v1 DROP COLUMN publication_due` e o ajuste correspondente em health-history-v1.ts:54-62 e 87.
  
  Testes: trocar `SELECT student_portal.activate_scoped_publication_v2()` por `UPDATE student_portal.publication_control_v2 SET enabled=true WHERE academic_year=2026` (executado como owner) em tests/student-portal/admin/production-concurrency-v3.postgres.ts:153, import-auto-update.postgres.ts:195, atomic-publication-v2.postgres.ts:260, 688 e 683 (asserção de negação) e runtime/migrations.postgres.ts:2445; ajustar a lista de tabelas em tests/student-portal/admin/rls-859.postgres.ts e as expectativas de chaves da retenção. Validar com npm run verify, com o job postgres de deploy-student-portal.yml e, em produção, com a Saúde do sistema exibindo o Portal como disponível depois de cada etapa.
- **C20** — Fila legada publication_job congelada desde o cutover V2 continua recebendo UPDATE em cada mudança de política e população e alimentando a Saúde do Portal ([`server/student-portal/policies/policy-service-v1.ts:474-485`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L474-L485))

  Correção proposta por esse lote:

  1) policy-service-v1.ts:481-484: remova o comentário e o UPDATE. ANTES: `// Preserve the last published payload; ...` seguido de `await tx.unsafe("UPDATE student_portal.publication_job SET state='failed',... WHERE state IN ('queued','running')");`. DEPOIS: advancePolicyEpochV1 termina na checagem `schoolFieldCountValidV1(advanced.length)`. Na linha 600, troque o docstring por algo como "Runs in the caller's transaction; policy, receipt and audit commit together.". Teste afetado: tests/student-portal/policies/policy-service-v1.test.ts:281-292 insere um job 'queued' e espera 'failed' depois de set(SCHOOL). Remova esse trecho e mantenha só o assert de policyVersion (linhas 286-289).
  2) admin/population-v1.ts:96-99: remova o UPDATE equivalente. O bloco `if (removed.length > 0)` fica só com o UPDATE de version e a checagem de contagem.
  3) Em issue própria, porque mexe no contrato de saúde: os campos exhausted, publicationDue e oldestPublicationDueMs estão em shared/system-health-v1.ts:9-11, 76-78, 90 e 94, em shared/system-health-history-v1.ts:14, 59 e 79, em observability/health-history-v1.ts:62 e 87 e em health-review-v1.ts:28. Como passo intermediário sem mudar contrato, troque em maintenance-health-v1.ts:74-84 as quatro subconsultas por `false AS exhausted, false AS backlog, 0::integer AS publication_due, 0::double precision AS oldest_publication_due_ms`, como já se faz em liveColumns quando o outbox não existe (linhas 61-65). Em admin/queries-v1.ts:298-305, remova a consulta a publication_job, deixe readAdminHealthV1 só com portalMaintenanceHealthV1 e apague a variável filter e accountFilter se ficarem sem uso. Ajuste tests/student-portal/admin/admin-v1.test.ts:849-858, que espera 'attention' e 'intervention' a partir de jobs sintéticos, e tests/student-portal/observability/maintenance-health-v1.test.ts.
  4) observability/OPERATIONS_V1.md: remova as linhas 51-52 ("Job sem lease válido" e "Job esgotado"), 57 ("Fila de publicação devida"), a menção a publicationDue/oldestPublicationDueMs na 59 e o item de claim/lease da 70.
  5) Só depois de não sobrar leitor, e com autorização explícita para schema, crie uma migration nova que: recrie student_portal.synchronize_profiles_v1 sem o UPDATE de publication_job (corpo vigente em 0019:22 em diante; confira também a 0025, que referencia a função); remova ou recrie activate_scoped_publication_v2 (0008:198-223), que lê e atualiza a tabela; remova o trigger student_portal_legacy_job_guard_v2; e então faça DROP TABLE student_portal.publication_job. Retire junto a família `jobs` de maintenance/retention-v1.ts:28-31 e as referências de fixture em tests (rls-859.postgres.ts, migrations-v1.test.ts, admin-v1.test.ts:137 e 682, policy-service-v1.test.ts:61).
  Validação: rode tests/student-portal/policies/policy-service-v1.test.ts, tests/student-portal/admin/admin-v1.test.ts, tests/student-portal/observability/maintenance-health-v1.test.ts e tests/observability/system-health-rpc-v1.test.ts, e depois `npm run verify` no head final.
- **C19** — Saúde de manutenção monitora a fila legada publication_job, congelada desde a publicação scoped-v2 ([`server/student-portal/observability/maintenance-health-v1.ts:74-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L74-L84))

  Correção proposta por esse lote:

  1) server/student-portal/observability/maintenance-health-v1.ts:74-84: remova as quatro subconsultas sobre publication_job. Em maintenanceStatusV1 (23-35), tire row.exhausted e row.backlog. No healthRowV1 (9-12) e no retorno (97-100), tire backlog, exhausted, publicationDue e oldestPublicationDueMs. Use um indicador V2 só se já existir um equivalente (por exemplo, publication_preparation_metrics_v3), sem tabela nova.
  2) O contrato ADM↔Portal muda em duas publicações, porque isPortalMaintenanceSampleV1 exige as chaves exatas (shared/system-health-v1.ts:70-97, `exact(value, maintenanceKeys)`) e o histórico do Portal usa o mesmo validador (health-history-v1.ts:8 e 71).
  (a) Primeira publicação: os quatro campos passam a ser opcionais/ignorados em shared/system-health-v1.ts:10-11 e 70-97, shared/system-health-history-v1.ts:14, 59 e 79, src/platform/system-health-page-v1.tsx:302-311 e 349, src/platform/system-health-history-panel-v1.tsx:248 e src/adm-preview/main.tsx:55.
  (b) Segunda publicação: o Portal deixa de emiti-los.
  3) Histórico: health-history-v1.ts:55-62 e 87 e observability/health-review-v1.ts:28 gravam e leem publication_due, coluna `integer NOT NULL` (migrations/observability/0001_portal_health_history_v1.sql:14, GRANT na 40). Antes de parar de gravá-la, crie uma migration em migrations/observability/ com `ALTER TABLE system_health.portal_sample_v1 ALTER COLUMN publication_due DROP NOT NULL` (ou remova a coluna e ajuste o GRANT).
  4) Trate na mesma entrega os outros usos da fila, senão a Saúde continua lendo publication_job:
  - server/student-portal/admin/queries-v1.ts:297-310 (readAdminHealthV1 deriva intervention/attention dela): passe a usar só portalMaintenanceHealthV1;
  - os UPDATEs sem efeito em server/student-portal/policies/policy-service-v1.ts:482-484 e server/student-portal/admin/population-v1.ts:97-99;
  - a família 'jobs' de retention-v1.ts:28-31 pode ficar enquanto existirem linhas legadas.
  5) Remova o método morto enqueuePublication (postgres-persistence-v1.ts:820-840), junto com a assinatura em shared/student-portal-contracts/ports-v1.ts:144, a interface PublicationJobV1 (ports-v1.ts:72) e o import em postgres-persistence-v1.ts:24. Sem isso, o `implements PortalTransactionV1` (postgres-persistence-v1.ts:226) não compila.
  6) Testes a ajustar: tests/student-portal/observability/maintenance-health-v1.test.ts; tests/student-portal/admin/admin-v1.test.ts:847-860 (insere publication_job e espera 'attention'/'intervention'); tests/observability/history-fixtures-v1.ts, system-health-*-v1.test.ts, health-review-v1.test.ts, health-consolidated-ui-v1.test.tsx e system-health-ui-v1.test.tsx; tests/student-portal/admin/history-1091.postgres.ts e review-1097.postgres.ts; tests/student-portal/smoke/monitoring-969.postgres.ts.
  7) Atualize server/student-portal/observability/OPERATIONS_V1.md e registre a mudança de contrato compartilhado em issue própria.
  Validação: npm run verify e o painel de Saúde no ADM depois de cada uma das duas publicações.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O problema existe: o único escritor de student_portal.publication_job é enqueuePublication (postgres-persistence-v1.ts:820-842), declarado em ports-v1.ts:144 e sem nenhum chamador em server/, workers/ ou functions/. O gatilho da 0009:18-20 bloqueia INSERT com a V2 ativa. Mesmo assim, maintenance-health-v1.ts:74-85 calcula 4 agregados sobre essa fila, e a Saúde mostra 'Publicações aguardando' (system-health-page-v1.tsx:298-316, :345-351, :451) e a coluna do histórico (system-health-history-panel-v1.tsx:226/248). O snapshot confirma 1.119 linhas e del 0. Dois pontos precisam de correção. (1) O fix_risk diz 'cliente e servidor no mesmo deploy', o que é falso. O produtor (Worker do Portal, deploy-student-portal.yml) e o consumidor (Pages, server/platform/system-health-source-v1.ts:32, deploy-cloudflare-pages.yml) são publicados por workflows separados. Os dois validam com chaves exatas: shared/system-health-v1.ts:87 usa `exact(value, maintenanceKeys)`, e o histórico usa a lista em system-health-history-v1.ts:59. Remover as chaves num só PR deixa a Saúde 'indisponível' enquanto um lado estiver na versão antiga. O roteiro precisa de uma etapa tolerante. (2) Faltou dizer que a família `jobs` de retention-v1.ts:28-31 (12 meses) já apagaria sozinha as linhas a partir de 14/09/2027. O DROP continua válido, mas o argumento do 'dado eterno' cai. Há ainda um chamador a mais de readAdminHealthV1: queries-v2.ts:100. A severidade média se mantém pela métrica de monitoramento enganosa.

</details>

---

### ENX-005 · MÉDIA · Ramo de turma de StudentCredentialsV1 e todo o ClassQrV1 são inalcançáveis em produção, e os testes de QR em lote cobrem esse caminho morto

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/credentials/student-credentials-v1.tsx:7-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/student-credentials-v1.tsx#L7-L36) |
| Categoria | codigo-morto |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C33, C32 |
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

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C32** — ClassQrV1 (class-qr-v1.tsx) é inalcançável em produção e concentra a cobertura de QR por turma ([`src/features/student-portal-admin/credentials/class-qr-v1.tsx:1-204`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/class-qr-v1.tsx#L1-L204))

  Correção proposta por esse lote:

  Fazer DEPOIS da correção que passa readScopeVersion em student-accounts-v1.tsx e de portar para lá os testes de turma.
  1) Apagar src/features/student-portal-admin/credentials/class-qr-v1.tsx.
  2) src/features/student-portal-admin/credentials/student-credentials-v1.tsx: remover `import { ClassQrV1 } from './class-qr-v1';` (linha 7). Na interface (linha 13), trocar `scope: ScopeV1;` por `scope: Extract<ScopeV1, { kind: 'account' }>;`. Linhas 32-36, ANTES o ternário → DEPOIS `return <IndividualQrV1 key={key} {...props} />;`.
  3) individual-qr-v1.tsx:74-76: a assinatura passa a ser `export function IndividualQrV1(props: StudentCredentialsPropsV1)`, porque o `& { scope: ... }` fica redundante.
  4) Referências (Grep): em src, só student-credentials-v1.tsx:7 e :35. Em testes:
  - tests/student-portal/ui/credentials/student-credentials-v1.test.ts: casos de turma nas linhas 42-263 e o caso StrictMode das linhas 373-378. Migrar para tests/student-portal/ui/accounts/student-accounts-v1.test.ts (StudentAccountsV1 com ACCOUNT_CLASS_V1, usando as opções `query`/`write` de accountsMockV1 para scopeVersion e qr-batch) os cenários que ainda valem (elegibilidade, blocos de no máximo 4, conflito no 1º bloco, nova leitura de versão no bloco seguinte, 'Baixar PDF pronto', repetição de renderização). Apagar o restante. Manter os casos de conta (265-372).
  - tests/live-data/credentials-live-v1.test.tsx: o arquivo inteiro usa a turma. Migrar o caso de atualização ao vivo da elegibilidade para a suíte de contas, ou apagar.
  - tests/student-portal/ui/credentials/fixtures-v1.ts: MANTER QR_CLASS_V1 (linha 19), porque as contas sintéticas têm classId 755001, o mock confere a turma no qr-batch (linha 147) e qr-operation-v1.test.ts:20 envia classId 755001. Trocar apenas o escopo padrão de props (linha 184) para `{ kind: 'account', academicYear: 2026, accountId: qrPrintIdV1(1) }`, compatível com a nova tipagem.
  - tests/student-portal/ui/credentials/README.md: atualizar a seção 'Composição para #757', que descreve a lista por turma.
  5) Validar com `npx tsc --noEmit -p .` (ou o typecheck do projeto), `npx vitest run tests/student-portal/ui/credentials tests/student-portal/ui/accounts tests/live-data` e `npm run verify` no head final.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O código morto é real. StudentCredentialsV1 só é renderizado em accountSlotsV1.credentials (student-portal-admin-page.tsx:126-134), com scope tipado como Extract<ScopeV1,{kind:'account'}> (account-detail-v1.tsx:52). Logo, o ramo ClassQrV1 (student-credentials-v1.tsx:34-36) e todo o class-qr-v1.tsx são inalcançáveis. Os testes de lote usam QR_CLASS_V1 (fixtures-v1.ts:19,184) e exercitam esse caminho: student-credentials-v1.test.ts e credentials-live-v1.test.tsx:49,79. Ajuste: o número 'cerca de 13 KB' não foi comprovado. O arquivo-fonte tem 8,4 KB (wc -c), e o ganho minificado é bem menor. O texto passa a falar só em 'alguns KB'. No mais, a correção está correta, e o README dos testes (linhas 11-15) descreve a área de turma e precisa ser revisto.

</details>

---

### ENX-006 · MÉDIA · Área padrão 'all' de StudentSettingsV1 só existe nos testes e mantém vivo o editor legado de datas/períodos (CalendarEditorV1, PeriodsEditorV1, calendar-draft-v1)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:797-802`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L797-L802) |
| Categoria | codigo-morto |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C35, C34 |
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

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C34** — Editor do campo 'calendar' (calendar-draft-v1.ts) só é alcançável pelo modo area='all', usado apenas em testes ([`src/features/student-portal-admin/settings/calendar-draft-v1.ts:1-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/calendar-draft-v1.ts#L1-L122))

  Correção proposta por esse lote:

  1) Confirmar por grep que StudentSettingsV1 não é renderizado com area omitida fora de tests/ (hoje: só page.tsx:258 e student-policies-v1.tsx:99).
  2) Remover o modo 'all': student-settings-v1.tsx l.66 e l.629 (tipos → 'policies' | 'general'), default l.856 (tornar area obrigatório), blocos l.797-802.
  3) Apagar calendar-draft-v1.ts; em settings-draft-v1.ts remover import l.2, ramo l.24 e l.35-36 e CalendarDraftV1 do union SettingsDraftV1 (l.18); em settings-editors-v1.tsx remover DATE_GROUPS (l.200-215), CalendarSectionV1 (l.216-243), CalendarEditorV1 (l.244-294), o ramo l.308-315 e o import de tipos l.27-31, redefinindo `type CalendarPeriodV1 = (typeof PERIODS_V1)[number]` localmente para PeriodsEditorV1/summary (verificar também se PeriodsEditorV1 e o FieldCard de allowedPeriods/showFinalResult ficam igualmente sem uso e removê-los juntos).
  4) Testes: tests/student-portal/ui/settings/settings-values-v1.test.ts (casos de calendarDraftV1/parseCalendarDraftV1) e tests/student-portal/ui/settings/student-settings-v1.test.ts (renders sem area) passam a usar area='policies' ou são removidos se só cobriam o editor legado.
  5) Validar com tsc, os testes de settings e npm run verify; conferir visualmente Políticas e Configurações gerais.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Na produção só existem area="policies" (student-policies-v1.tsx:102) e area="general" (student-portal-admin-page.tsx:263); 'all' só aparece como padrão nos testes. Em 'policies', o Calendário tem `fields: []` (policy-layout-v1.tsx:72-80), e renderField nunca recebe 'calendar' nem 'allowedPeriods'. Em 'general', renderField não é chamado. Por isso CalendarEditorV1, PeriodsEditorV1, DATE_GROUPS e calendar-draft-v1.ts só são alcançados pelos testes (student-settings-v1.test.ts:110, 190-192, 208, 234). `compact={area === 'policies'}` (685) fica sempre true em produção. O grep confirma que as classes CSS citadas só aparecem nesses componentes. As exceções a manter estão certas: DateInputV1 (auditoria e agendamentos), SettingsCheckboxV1 (link-closure-v1.tsx) e SettingsValueSummaryV1 (customization-values-v1.tsx), além de .pa-settings-calendar. A correção é completa e o risco foi descrito corretamente.

</details>

---

### ENX-007 · MÉDIA · Transportes HTTP V3 ('analysis') e V4 ('term-comparison') sem cliente, mantidos só pelos testes

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 não toca performance-routes-v1.ts nem os módulos V3/V4, e o Conselho reescrito não os usa. Em relational-recovery-contention-v2.integration.test.ts a #1559 apaga a limpeza das tabelas de histórico do Conselho, então a chamada a createPerformanceTermComparisonV4 passa das linhas 174-186 para 152-164. Ajuste essa referência no passo 3; o resto do roteiro segue igual.

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/performance/relational-performance-v2.test.ts:512-796`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/relational-performance-v2.test.ts#L512-L796) |
| Categoria | codigo-morto |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | T3, C22, C11, X8, X3 |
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

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C22** — Transportes HTTP V3 (analysis), V4 (term-comparison) e a operação V2 'matrix' seguem expostos sem cliente; o painel usa só V5/V6 ([`shared/gradebook-contracts/performance/performance-term-comparison-v4.ts:194-232`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-term-comparison-v4.ts#L194-L232))

  Correção proposta por esse lote:

  Abrir uma issue [BN][CONTRATO] antes de alterar.
  1) server/gradebook/http/performance-routes-v1.ts:
  - Remover os imports das linhas 3-4 (`performanceAnalysisRequestSchemaV3`, `createPerformanceAnalysisV3`) e 7-8 (`performanceTermComparisonRequestSchemaV4`, `createPerformanceTermComparisonV4`).
  - Apagar as funções `handlePerformanceTermComparisonV4` (154-164) e `handlePerformanceAnalysisV3` (166-176) e as entradas das linhas 193-194 em `CURRENT_PERFORMANCE_HANDLERS_V1`.
  - Linha 61: `type CurrentPerformanceVersionV1 = 2 | 3 | 4 | 5 | 6;` → `type CurrentPerformanceVersionV1 = 2 | 5 | 6;`. Pedidos V3/V4 passam a cair em `retiredGradebookRequestV1(payload)` (linha 236), que responde 410 `{state:'retired'}`, o padrão de retirada do projeto.
  - Em `handleRelationalPerformanceV2`, depois do safeParse (linhas 184-185), acrescentar `if (parsed.data.operation === 'matrix') return currentPerformanceFailureV1(2, 'invalid-request', 400);`. Só a borda HTTP muda: o uso interno de `readRelationalPerformanceV2(..., {operation:'matrix'})` pelo V5/V6 continua igual.
  2) server/http/admin-rate-limit-v1.ts:182: `[2, 3, 4, 5, 6].includes(version)` → `[2, 5, 6].includes(version)`.
  3) Serviços: em server/gradebook/application/read-models/performance/performance-analysis-v3.ts, apagar `createPerformanceAnalysisV3` (260-296) e os imports que ficarem sem uso (`analysisMatrixRequestV2`, `performanceAnalysisMatchesV3`, `performanceAnalysisResponseSchemaV3`, `readRelationalPerformanceV2` e os tipos de transação; tsc e lint apontam quais). Manter `buildPerformanceAnalysisV3`, que o V5 usa. Em server/.../performance-term-comparison-v4.ts, apagar `createPerformanceTermComparisonV4` (210-250) e o import de `performanceTermComparisonMatchesV4` (linha 9). Na linha 122, `performanceTermComparisonResponseSchemaV4.options[0].parse(` → `performanceTermComparisonSchemaV4.parse(`.
  4) Contratos:
  - shared/gradebook-contracts/performance/performance-analysis-v3.ts: acrescentar `export const performanceAnalysisSchemaV3 = ready;`, manter `export type PerformanceAnalysisV3 = z.infer<typeof ready>;` e remover 199-205/207 (`failure`, `performanceAnalysisResponseSchemaV3`, `PerformanceAnalysisResponseV3`), 208-218 (`analysisMatrixRequestV2`) e 219-231 (`performanceAnalysisMatchesV3`).
  - performance-term-comparison-v4.ts: remover os imports das linhas 8-9; na linha 94, `performanceAnalysisResponseSchemaV3.options[0]` → `performanceAnalysisSchemaV3`; acrescentar `export const performanceTermComparisonSchemaV4 = ready;`; remover 194-200/202-204 (failure, união e tipo de resposta) e 220-232 (`performanceTermComparisonMatchesV4`). Manter `termComparisonAnalysisRequestV3` (206-218), usado em server performance-term-comparison-v4.ts:85.
  - performance-dashboard-v5.ts:2-10 e 132-133: `performanceAnalysisResponseSchemaV3.options[0]` → `performanceAnalysisSchemaV3` e `performanceTermComparisonResponseSchemaV4.options[0]` → `performanceTermComparisonSchemaV4`.
  5) Testes: rodar Grep por `createPerformanceAnalysisV3|createPerformanceTermComparisonV4|performanceAnalysisResponseSchemaV3|performanceTermComparisonResponseSchemaV4|performanceAnalysisMatchesV3|performanceTermComparisonMatchesV4|analysisMatrixRequestV2` em tests/. Os pontos atuais são tests/gradebook/performance/relational-performance-v2.test.ts, parallel-visibility-848-sql.test.ts, parallel-recovery-844.test.ts, performance-analysis-bounds-v3.test.ts, performance-learning-read-v1.test.ts e tests/gradebook/recovery/relational-recovery-contention-v2.integration.test.ts. Migrá-los para `createPerformanceDashboardV5(db).execute({ transportVersion: 5, operation: 'dashboard', ..., referencePeriod: null|1|2 })` e ler `dashboardAnalysisV5`/`dashboardComparisonV5`. Em tests/gradebook/performance-http/performance-routes-v1.test.ts:58 e :69, os casos V3/V4 passam a esperar 410 `{state:'retired'}`.
  6) docs/gradebook/CONTRACT_VERSION_MAP.md:79-80: mudar V3/V4 para `COMPATIBILITY` ("composto pelo V5; transporte HTTP retirado em <data>").
  Validação: `npm run verify` no head final; no Centro, abrir Desempenho (V5, com e sem comparação trimestral) e Analytics (V6); um POST com `transportVersion: 3` deve responder 410.
- **C11** — Os transportes HTTP V3 (analysis) e V4 (term-comparison) de /api/gradebook/performance não têm consumidor ([`server/gradebook/http/performance-routes-v1.ts:154-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L154-L196))

  Correção proposta por esse lote:

  Abrir antes uma issue [BN][CONTRATO], porque a mudança remove exports de shared/ e versões de transporte aceitas, conforme o AGENTS.md. Depois:
  1) server/gradebook/http/performance-routes-v1.ts: remover os imports das linhas 3-4 e 7-8, as funções das linhas 154-176 e as entradas das linhas 193-194; trocar a linha 61 por `type CurrentPerformanceVersionV1 = 2 | 5 | 6;`. Um payload com transportVersion 3 ou 4 passa a cair em `retiredGradebookRequestV1(payload)` (linha 236), com resposta 410 `{state:'retired'}`, como as demais versões aposentadas.
  2) performance-term-comparison-v4.ts: remover createPerformanceTermComparisonV4 (linhas 210-250) e os imports que ficarem sem uso: `performanceTermComparisonRequestSchemaV4` e `performanceTermComparisonMatchesV4` (linhas 7 e 9), `type PerformanceTermComparisonResponseV4` se sobrar só no retorno do construtor (conferir), os tipos de porta das linhas 25-28 e `readRelationalPerformanceV2` (linha 31). Manter projectReferenceMatrix e buildPerformanceTermComparisonV4, que o Dashboard V5 usa.
  3) performance-analysis-v3.ts: remover createPerformanceAnalysisV3 (linhas 260-296) e os imports `analysisMatrixRequestV2`, `performanceAnalysisRequestSchemaV3`, `performanceAnalysisResponseSchemaV3`, `performanceAnalysisMatchesV3`, `type PerformanceAnalysisResponseV3`, os tipos de porta (linhas 18-21) e `readRelationalPerformanceV2` (linha 27). Manter buildPerformanceAnalysisV3.
  4) Contrato, na issue própria: remover `performanceTermComparisonMatchesV4` (shared/…/performance-term-comparison-v4.ts:220-232), `performanceAnalysisMatchesV3` (shared/…/performance-analysis-v3.ts:219-231) e `analysisMatrixRequestV2` (linha 208). Manter `termComparisonAnalysisRequestV3` e os schemas de request V3/V4, usados por buildPerformanceTermComparisonV4 e pelo Dashboard V5 (performance-dashboard-v5.ts:148; shared/…/performance-dashboard-v5.ts:260).
  5) Testes. tests/gradebook/performance-http/performance-routes-v1.test.ts:53-118: tirar os itens V3 e V4 de `validCurrentRequests`, trocar `[2, 3, 4, 5, 6]` por `[2, 5, 6]` e acrescentar uma asserção de que `{transportVersion: 3, …}` e `{transportVersion: 4, …}` recebem 410 sem tocar o banco. Os testes que chamam os serviços removidos precisam passar a usar createPerformanceDashboardV5 (com referencePeriod) ou os construtores puros: tests/gradebook/performance/relational-performance-v2.test.ts (por exemplo, linha 563), parallel-visibility-848-sql.test.ts, parallel-recovery-844.test.ts, performance-analysis-bounds-v3.test.ts, performance-learning-read-v1.test.ts e tests/gradebook/recovery/relational-recovery-contention-v2.integration.test.ts.
  6) Validar com `grep -rn "createPerformanceTermComparisonV4\|createPerformanceAnalysisV3\|performanceAnalysisMatchesV3\|performanceTermComparisonMatchesV4\|analysisMatrixRequestV2" server shared src tests`, que deve dar zero, e com `npm run verify`.
- **X8** — Transportes v3 (análise) e v4 (comparação trimestral) de /api/gradebook/performance não têm cliente: o navegador só envia v2, v5 e v6 ([`server/gradebook/http/performance-routes-v1.ts:154-194`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L154-L194))

  Correção proposta por esse lote:

  Pré-requisito: issue [BN][CONTRATO] registrando a retirada dos transportes 3/4 do POST /api/gradebook/performance. Os esquemas em shared/ não mudam, porque o v5 os reutiliza.
  1. server/gradebook/http/performance-routes-v1.ts: remover os imports de performanceAnalysisRequestSchemaV3 e createPerformanceAnalysisV3 (:3-4) e de performanceTermComparisonRequestSchemaV4 e createPerformanceTermComparisonV4 (:7-8); em :61, trocar `2 | 3 | 4 | 5 | 6` por `2 | 5 | 6`; apagar as funções de :154-176; remover `handlePerformanceTermComparisonV4,` e `handlePerformanceAnalysisV3,` (:193-194). Requisições v3/v4 passam a cair em `retiredGradebookRequestV1(payload)` (:236), com 410, como as demais versões retiradas (BN-DEC-041).
  2. server/http/admin-rate-limit-v1.ts:181-183: trocar `[2, 3, 4, 5, 6].includes(version)` por `[2, 5, 6].includes(version)` e o comentário da :180 para '(2, 5 ou 6)'.
  3. Testes: migrar para createPerformanceDashboardV5 (referencePeriod null para a análise, não nulo para a comparação) ou para os construtores puros os seguintes arquivos: tests/gradebook/performance/parallel-visibility-848-sql.test.ts (:10, :139), relational-performance-v2.test.ts (:29, :62, :515-598, :750-758), parallel-recovery-844.test.ts (:11, :164), performance-analysis-bounds-v3.test.ts (:11, :81-160), performance-learning-read-v1.test.ts (:11, :165) e tests/gradebook/recovery/relational-recovery-contention-v2.integration.test.ts (:7, :174). Em tests/gradebook/performance-http/performance-routes-v1.test.ts:53-75, remover os casos transportVersion 3/4 da lista 'V2 a V6' ou passar a esperar 410 para eles.
  4. Depois disso, apagar createPerformanceAnalysisV3 (performance-analysis-v3.ts:260-296) e createPerformanceTermComparisonV4 (performance-term-comparison-v4.ts:210-250), com os imports que ficarem órfãos (por exemplo, GradebookPostgresWritePortV1/TransactionV1, se não forem usados por outro código do arquivo).
  5. Atualizar docs/gradebook/PERFORMANCE_LENSES_V3.md:32-34 e TERM_COMPARISON_2026_V4.md, indicando que as visões são servidas só pelo v5.
  Validação: `npm run typecheck` e os testes de performance-http, performance e admin-rate-limit; no site, trocar a lente e o trimestre de referência no Desempenho e conferir a matriz e a comparação.
- **X3** — Transportes HTTP de Desempenho v3 e v4 continuam servidos, mas nenhum cliente os chama ([`server/gradebook/http/performance-routes-v1.ts:154-208`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L154-L208))

  Correção proposta por esse lote:

  1) performance-routes-v1.ts: remover handlePerformanceTermComparisonV4 e handlePerformanceAnalysisV3 (154-176), tirá-los de CURRENT_PERFORMANCE_HANDLERS_V1 (202-208) e remover os imports das linhas 3-4 e 7-8; versões 3/4 passam a cair em retiredGradebookRequestV1 (410).
  2) server/http/admin-rate-limit-v1.ts:182: [2, 5, 6].includes(version).
  3) Manter buildPerformanceAnalysisV3 e as funções de comparação usadas pelo dashboard v5/v6. createPerformanceAnalysisV3 (performance-analysis-v3.ts:260) e createPerformanceTermComparisonV4 (performance-term-comparison-v4.ts:210) passam a ser usados só por testes (tests/gradebook/performance/*.test.ts, tests/gradebook/recovery/relational-recovery-contention-v2.integration.test.ts): migrar esses testes para createPerformanceDashboardV5/createPerformanceAnalyticsV6 ou manter as fábricas marcadas como apoio de teste — decisão a registrar.
  4) Testes: tests/gradebook/performance-http/performance-routes-v1.test.ts — casos v3/v4 passam a esperar 410.
  5) Validação: abrir Desempenho (painel, comparação entre períodos e análise) em produção.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. performance-routes-v1.ts:61 declara `2 | 3 | 4 | 5 | 6`, os handlers V4 e V3 estão em 154-176 e a lista em 190-196. Nenhum arquivo em src/ envia transportVersion 3 ou 4: os clientes são V2, V5 e V6 (use-relational-performance-v2.ts:114/195/222/287, use-performance-analytics-v6.ts:31). retired-unmounted-frontends-666.test.ts:19-20 registra a remoção dos clientes V3/V4. createPerformanceAnalysisV3/createPerformanceTermComparisonV4 só são importados pela rota e por testes, enquanto o V5 (performance-dashboard-v5.ts:18-20, 142-158) usa apenas os builders. Faltou na correção atualizar a documentação: CONSUMER_MAP.md:86 ('V2/V3/V4/V5'), TERM_COMPARISON_2026_V4.md:23 e LEGACY_FRONTEND_RETIREMENT_666.md:21. O restante do roteiro, incluindo a issue [BN][CONTRATO] e o 410 para transportVersion 3/4 pelo retiredGradebookRequestV1, está correto.

</details>

---

### ENX-008 · BAIXA · Deploy de produção: verificações e cópias duplicadas que podem ser enxugadas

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

### ENX-009 · BAIXA · Passo do deploy reescreve env.production e d1_databases sem efeito (resto da era D1)

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/deploy-cloudflare-pages.yml:214-223`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L214-L223) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X6 |
| Outros locais | [`tests/cloudflare-paid-runtime.test.ts:31-39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/cloudflare-paid-runtime.test.ts#L31-L39)<br>[`scripts/hyperdrive-production-v1.ts:5-8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/hyperdrive-production-v1.ts#L5-L8) |

**Evidência**

`````yaml
          config.env ??= {};
          config.env.production = {
            ...(config.env.production ?? {}),
            vars: config.vars ?? {},
            d1_databases: [],
            hyperdrive,
            services,
          };
          delete config.d1_databases;
          await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
`````

**Problema**

O wrangler.jsonc (linhas 1-56) não tem bloco `env` nem `d1_databases`. No Pages, a configuração de topo vale para produção quando env.production não existe, e os testes já exigem que limits e placement não sejam sobrescritos em env.production (tests/cloudflare-paid-runtime.test.ts:18 e 26). O trecho das linhas 214-223 copia para env.production exatamente as vars, hyperdrive e services do topo, zera um `d1_databases` inexistente e regrava o arquivo. É compatibilidade com o formato D1 que já não existe; o próprio teste garante que não há `database_id` nem GRADEBOOK_D1 (cloudflare-paid-runtime.test.ts:31-32). As validações das linhas 183-212 continuam úteis como guarda; só a escrita é desnecessária. Dois testes mantêm o legado vivo: cloudflare-paid-runtime.test.ts:34 e 37, que exigem as strings, e tests/collector/production-bindings.test.ts:35-43, que executa o script e exige `result.config.env.production.*`.

**Correção necessária (passo a passo, linha a linha)**

1) deploy-cloudflare-pages.yml: remover as linhas 213-223 (de `config.env ??= {};` até o `await writeFile(...)`). Na linha 180, ANTES `import { readFile, writeFile } from 'node:fs/promises';`, DEPOIS `import { readFile } from 'node:fs/promises';`. Manter as validações das linhas 183-212. Opcionalmente, renomear o passo (linha 176) para 'Validate private production bindings'.
2) tests/cloudflare-paid-runtime.test.ts: remover a linha 34 (`expect(workflow).toContain('d1_databases: []');`) e a linha 37 (`expect(workflow).toContain('config.env.production = {');`); manter 31-33, 35, 36, 38 e 39.
3) tests/collector/production-bindings.test.ts:35-43 (caso 'preserves existing services and vars…'): trocar as quatro asserções `result.config.env.production.*` por `expect(result.config).toEqual(approved);`, mantendo `expect(result.status).toBe(0);`. Os casos de rejeição (45-58) continuam válidos sem mudança, porque já exigem config inalterado.
4) Validação: `npx vitest run tests/collector/production-bindings.test.ts tests/cloudflare-paid-runtime.test.ts` e `bash infra/validation/run-actionlint.sh`. Depois do primeiro deploy, conferir no painel do projeto Pages (ambiente Production) que existem exatamente PROD_DB, COLLECTOR_DB, PORTAL_SERVICE, PUBLIC_DEMO_CONTROL, NOTAS_SYNC_SERVICE e as vars de wrangler.jsonc:13-31, e fazer um login no Centro.

**Ganho**

Remove código de compatibilidade com um formato que não existe mais e deixa o deploy publicar o wrangler.jsonc versionado tal como está.

**Risco / cuidados da correção**

Médio-baixo. Mexe na forma como os bindings de produção chegam ao Pages; exige conferência no painel logo após o deploy.

<details><summary>Notas da verificação</summary>

Verificador: A escrita é de fato redundante com a configuração de topo e é resto da migração D1. A correção original, porém, estava incompleta: não citava tests/collector/production-bindings.test.ts, que executa exatamente esse script e exige `result.config.env.production.hyperdrive/services/vars/d1_databases` (linhas 40-43), e falharia com a remoção. Incluí o ajuste desse teste e corrigi o intervalo de linhas a remover.

</details>

---

### ENX-010 · BAIXA · Jobs 'validate-definition' redundantes ou frágeis (Entra e Cloudflare), incluindo grep que depende de 17 espaços

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/entra-maintenance.yml:52-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L52-L85) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C01, X6 |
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

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X6** — Jobs validate-definition repetem testes que já rodam no gate principal ([`.github/workflows/cloudflare-on-demand.yml:37-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/cloudflare-on-demand.yml#L37-L62))

  Correção proposta por esse lote:

  1) cloudflare-on-demand.yml: remover o bloco `pull_request:` (linhas 4-12) e o job `validate-definition` (linhas 37-62). Na concurrency (linha 33) nada muda.
  2) entra-operations-audit.yml: remover `pull_request:` (linhas 4-9) e o job `validate-definition` (linhas 28-49). O job `audit` (linha 53) já filtra por evento.
  3) Manter o validate-definition do entra-maintenance.yml, cujas checagens (linhas 79-85) não têm teste equivalente. Opcionalmente, migrá-las para tests/entra/ num teste estático no mesmo estilo de operations-oidc-workflow.test.ts e então remover aquele job também.
  4) Validação: `bash infra/validation/run-actionlint.sh`. Num PR que toque scripts/cloudflare-operator-v1.ts, confirmar que os testes rodam nos shards 'Unit tests'.

</details>

<details><summary>Notas da verificação</summary>

Verificador: A redundância é real. entra-operations-audit.yml:41-49 repete asserções de tests/entra/operations-oidc-workflow.test.ts:9-14. cloudflare-on-demand.yml:56-62 repete testes já executados pelos 4 shards de validate-pull-request.yml. A linha 81 de entra-maintenance.yml depende dos 17 espaços da linha 441. Porém a correção perdia a única verificação não redundante: a linha 84 (`node --experimental-strip-types -e "import('./scripts/entra/validate-runtime-credential.ts')"`) prova a compatibilidade strip-only. O vitest transforma o TypeScript por conta própria, e só operations-audit.ts tem prova equivalente em teste. O novo teste precisa levar essa checagem para os 4 scripts de manutenção (todos têm guarda de main nas linhas 238, 339, 535 e 61, então podem ser importados sem executar).

</details>

---

### ENX-011 · BAIXA · eslint.config.js desliga uma regra que nunca é ligada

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

### ENX-012 · BAIXA · Fluxo OIDC com formato legado de cookie morto, selagem duplicada, condição redundante e janela v1 do envelope já expirada

| Campo | Valor |
|---|---|
| Local | [`functions/[[path]].ts:117-274`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L117-L274) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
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

### ENX-013 · BAIXA · Mapeamento erro → status/estado repetido à mão em cada Pages Function e em vários handlers

| Campo | Valor |
|---|---|
| Local | [`functions/api/gradebook/import-diagnostics.ts:203-227`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts#L203-L227) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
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

### ENX-014 · BAIXA · Função SECURITY DEFINER attendance.read_portal_origins_v2 continua em produção sem nenhum chamador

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

### ENX-015 · BAIXA · A regra de sessão/identidade do Portal está copiada em vários leitores SQL, e as cópias já divergem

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

### ENX-016 · BAIXA · Estados de pareamento 'confirmed' e 'exchanging' morreram com o login delegado, mas continuam no CHECK, na admissão e no cron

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

### ENX-017 · BAIXA · Origem 'legacy' dos diagnósticos (0019) era transitória e ainda pesa no CHECK e em quatro consultas da troca de foto

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 não toca import-diagnostics-snapshot-v1.ts ('legacy' segue nas l.48, 109, 160, 198 e 209) nem migrations/gradebook-simplified/README.md:63. Ela ocupa o número 0023 e insere 0023_council_current_state_only_v1.sql em GRADEBOOK_CURRENT_SCHEMA_PLAN_V1, que passa para as l.63-84. A nova migration deve ser a 0024 (ou a próxima livre), entrar depois da 0023 e antes de current_cross_schema_indexes_v1.sql.

| Campo | Valor |
|---|---|
| Local | [`migrations/gradebook-simplified/0019_import_diagnostics_origin_v1.sql:10-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0019_import_diagnostics_origin_v1.sql#L10-L13) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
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

### ENX-018 · BAIXA · Restos da migração de fotos para o Storage: colunas image_webp sempre nulas e parâmetros p_legacy/p_asset de initialize_family_v1 sempre NULL

| Campo | Valor |
|---|---|
| Local | [`migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql:15-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql#L15-L28) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X8, C04 |
| Outros locais | [`migrations/student-photos/0005_supabase_storage_v1.sql:13-16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0005_supabase_storage_v1.sql#L13-L16),31-41,84-87,93,100<br>[`migrations/student-photos/0001_private_delivery_v1.sql:17-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0001_private_delivery_v1.sql#L17-L19),30<br>[`migrations/student-photos/0003_runtime_catalog_v1.sql:34-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0003_runtime_catalog_v1.sql#L34-L40)<br>[`server/student-photos/catalog-repository-v1.ts:111-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/catalog-repository-v1.ts#L111-L121)<br>[`server/student-photos/catalog-service-v1.ts:31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/catalog-service-v1.ts#L31) |

**Evidência**

`````sql
0006:15-28 `CREATE OR REPLACE FUNCTION student_photos.initialize_family_v1(p_uid uuid, p_actor uuid, p_legacy jsonb, p_asset jsonb) ... IF p_actor IS NULL OR p_uid IS NULL OR p_legacy IS NOT NULL OR p_asset IS NOT NULL THEN RAISE EXCEPTION 'photo-context-invalid'` — os dois últimos parâmetros só podem ser NULL. server/student-photos/catalog-repository-v1.ts:111-121 `async initialize(context, asset: PhotoAssetV1 | null)` monta `initialize_family_v1($1,$2,NULL,$3)` e o único chamador, catalog-service-v1.ts:31, passa `initialize(context, null)`. 0005_supabase_storage_v1.sql:13-16 deixou `image_webp` anulável com `CHECK ((image_webp IS NULL) <> (storage_path IS NULL))` e todas as escritas posteriores gravam `image_webp=NULL` (0005:37, :84-87, :93, :100). Produção: asset_delivery_v1 713 linhas, 0 com image_webp, 713 com storage_path; portal_delivery_v1 370 linhas, 0 com image_webp. Storage consistente (713 objetos = 713 entregas, sem órfãos).
`````

**Problema**

Depois do corte para o Supabase Storage (#1119) e da limpeza 0006, sobraram: (1) a coluna image_webp em student_photos.asset_delivery_v1 e em portal_delivery_v1, que nunca mais recebem bytes. Todas as escritas posteriores gravam NULL (0005:37, :84-87, :93, :100), e as colunas carregam os CHECKs de formato WebP/sha256/tamanho herdados de 0001:17-19, :30 e 0003:34-40, além do CHECK asset_delivery_one_location_v1 (0005:15-16), que hoje equivale a storage_path NOT NULL; (2) a assinatura initialize_family_v1(p_uid, p_actor, p_legacy, p_asset), cujos dois últimos parâmetros só podem ser NULL (0006:23-24). Isso obriga catalog-repository-v1.ts:111-121 a carregar um argumento `asset` que o único chamador sempre passa como null (catalog-service-v1.ts:31). É dívida de transição sem uso; o schema não declara a regra real (storage_path obrigatório).

**Correção necessária (passo a passo, linha a linha)**

Executar em duas migrations e um deploy entre elas, sem derrubar nada antes de o código novo estar publicado.

Fase 1 — migration aditiva ANTES do deploy: migrations/student-photos/00NN_initialize_family_two_args_v1.sql, com o próximo número livre (coordenar com outras retiradas em student-photos):
```sql
BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s';
CREATE FUNCTION student_photos.initialize_family_v1(p_uid uuid, p_actor uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'pg_catalog' AS $function$
BEGIN
  IF p_actor IS NULL OR p_uid IS NULL THEN RAISE EXCEPTION 'photo-context-invalid'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('student-photo:'||p_uid::text,1119));
  IF EXISTS(SELECT 1 FROM student_photos.photo_family_v1 WHERE student_uid=p_uid) THEN RETURN; END IF;
  INSERT INTO student_photos.photo_family_v1(student_uid,assets) VALUES(p_uid,jsonb_build_object('portrait',NULL,'avatar',NULL));
END $function$;
REVOKE ALL ON FUNCTION student_photos.initialize_family_v1(uuid,uuid) FROM PUBLIC, student_portal_app;
GRANT EXECUTE ON FUNCTION student_photos.initialize_family_v1(uuid,uuid) TO gradebook_app;
COMMIT;
```
Repetir também o REVOKE para anon, authenticated e service_role, como na 0003:171-176.

Deploy do código:
1. server/student-photos/catalog-repository-v1.ts:111-121: trocar `async initialize(context: PhotoWriteContextV1, asset: PhotoAssetV1 | null) { ... 'SELECT student_photos.initialize_family_v1($1::uuid,$2::uuid,NULL,$3::text::jsonb)', [context.studentUid, context.actorId, asset === null ? null : JSON.stringify(photoAssetV1.parse(asset))]` por `async initialize(context: PhotoWriteContextV1) { ... 'SELECT student_photos.initialize_family_v1($1::uuid,$2::uuid)', [context.studentUid, context.actorId]`. PhotoAssetV1/photoAssetV1 continuam usados por publish() (:122-129).
2. server/student-photos/catalog-service-v1.ts:31: `initialize(context, null)` → `initialize(context)`.
3. Ajustar dublês e testes que chamem initialize com 2 argumentos (tests/student-photos/catalog-review-v1.test.ts, tests/student-portal/admin/photo-runtime-catalog-1119.postgres.ts e photo-edit-guard-1119.postgres.ts).

Fase 2 — migration DEPOIS do deploy: migrations/student-photos/00NN_drop_inline_image_v1.sql:
```sql
BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s';
DO $$ BEGIN
  IF EXISTS(SELECT 1 FROM student_photos.asset_delivery_v1 WHERE image_webp IS NOT NULL OR storage_path IS NULL)
  OR EXISTS(SELECT 1 FROM student_photos.portal_delivery_v1 WHERE image_webp IS NOT NULL)
  THEN RAISE EXCEPTION 'photo-inline-bytes-present'; END IF;
END $$;
-- corpos atuais da 0005 sem image_webp (PL/pgSQL não registra dependência de coluna):
-- revoke_changed_portrait_v1 (0005:31-41): SET storage_path=NULL,revoked_at=statement_timestamp()
-- publish_storage_asset_v1 (0005:61-106): INSERT/ON CONFLICT sem a coluna image_webp nas duas tabelas
CREATE OR REPLACE FUNCTION student_photos.revoke_changed_portrait_v1() ...;
CREATE OR REPLACE FUNCTION student_photos.publish_storage_asset_v1(p_uid uuid,p_actor uuid,p_variant text,p_asset jsonb) ...;
ALTER TABLE student_photos.asset_delivery_v1 DROP CONSTRAINT asset_delivery_one_location_v1,
  DROP COLUMN image_webp, ALTER COLUMN storage_path SET NOT NULL;
ALTER TABLE student_photos.portal_delivery_v1 DROP COLUMN image_webp;
DROP FUNCTION student_photos.initialize_family_v1(uuid,uuid,jsonb,jsonb);
COMMIT;
```
Os CHECKs que citam image_webp caem com a coluna. Antes de aplicar, conferir com `SELECT policyname, qual FROM pg_policies WHERE schemaname='student_photos'` que nenhuma policy ainda cita image_webp (a de portal_delivery foi recriada na 0005:24-28 sem ela). Manter em publish_storage_asset_v1 a aceitação do prefixo 'legacy/', ainda usado por objetos existentes. Não editar as migrations 0001-0006.
4. Testes de replay que leiam image_webp ou chamem a assinatura de 4 argumentos: tests/student-portal/runtime/migrations.postgres.ts e os testes de photo-*-1119.
Validação: abrir a ficha de um aluno sem foto (cria a família pela assinatura nova), salvar e editar uma foto e conferir o retrato no Portal; `SELECT pg_get_function_identity_arguments(oid) FROM pg_proc WHERE proname='initialize_family_v1'` deve listar só (uuid, uuid).

**Ganho**

Remove 2 colunas e ~8 CHECKs mortos, simplifica 3 funções SECURITY DEFINER e a assinatura TypeScript; o schema passa a declarar a regra real (storage_path obrigatório).

**Risco / cuidados da correção**

Baixo a médio: troca de assinatura de função exige coordenação com o deploy; guarda na migration aborta se existir byte inline.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C04** — Fotos: colunas image_webp, CHECKs e initialize_family_v1 mortos desde a migração para o Storage ([`migrations/student-photos/0005_supabase_storage_v1.sql:13-59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0005_supabase_storage_v1.sql#L13-L59))

  Correção proposta por esse lote:

  1) Código primeiro, publicado no Centro de Administração (Pages Functions), e não no Worker. Em server/student-photos/catalog-repository-v1.ts:111-121, trocar `async initialize(context: PhotoWriteContextV1, asset: PhotoAssetV1 | null)`, que chama `SELECT student_photos.initialize_family_v1($1::uuid,$2::uuid,NULL,$3::text::jsonb)`, por `async initialize(context: PhotoWriteContextV1)`, que executa `INSERT INTO student_photos.photo_family_v1(student_uid) VALUES ($1::uuid) ON CONFLICT DO NOTHING` com [context.studentUid] (o DEFAULT de assets em 0002:10 é o mesmo objeto da função). Ajustar server/student-photos/catalog-service-v1.ts:31 (`initialize(context)`) e tests/student-portal/admin/photo-runtime-catalog-1119.postgres.ts:152,193,238. Esse código funciona com o schema antigo. A rota que o executa é functions/api/student-photos/[[path]].ts, então publique o Centro pelo workflow oficial e verifique a abertura e a edição de uma foto no ADM antes da etapa 2. O Worker do Portal não precisa de deploy, porque não seleciona image_webp (tests/student-portal/photos/authorized-read-v1.test.ts:142).
  2) Migration migrations/student-photos/0007_drop_inline_bytes_v1.sql, depois do deploy: `BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s';`. Abortar se houver legado: `DO $$ BEGIN IF EXISTS(SELECT 1 FROM student_photos.asset_delivery_v1 WHERE image_webp IS NOT NULL OR storage_path IS NULL) OR EXISTS(SELECT 1 FROM student_photos.portal_delivery_v1 WHERE image_webp IS NOT NULL) THEN RAISE EXCEPTION 'photo-inline-bytes-present'; END IF; END $$;`. Recriar ANTES do DROP COLUMN as funções plpgsql que citam a coluna (senão quebram em runtime): revoke_changed_portrait_v1 com `SET storage_path=NULL,revoked_at=statement_timestamp()`, e publish_storage_asset_v1 sem image_webp nas listas de colunas e nos SET. ANTES (0005:84): `(student_uid,variant,revision,source_asset,image_webp,storage_path) VALUES(p_uid,p_variant,gen_random_uuid(),p_asset,NULL,object_path)` → DEPOIS: `(student_uid,variant,revision,source_asset,storage_path) VALUES(p_uid,p_variant,gen_random_uuid(),p_asset,object_path)`; idem em 0005:87 e 0005:92-100. Preservar SECURITY DEFINER, search_path, owner e as ACLs (0005:128-130). Depois: `ALTER TABLE student_photos.asset_delivery_v1 DROP CONSTRAINT asset_delivery_one_location_v1, DROP COLUMN image_webp, ALTER COLUMN storage_path SET NOT NULL; ALTER TABLE student_photos.portal_delivery_v1 DROP COLUMN image_webp;` (as CHECKs que citam a coluna caem automaticamente). Por fim, `DROP FUNCTION student_photos.initialize_family_v1(uuid,uuid,jsonb,jsonb); COMMIT;`.
  3) Testes que montam image_webp: trocar por storage_path em photo-write-1119.postgres.ts:102,111, student-photo-1119.postgres.ts:172,177 e photo-runtime-catalog-1119.postgres.ts:185-188. A checagem de photo-runtime-catalog-1119.postgres.ts:227 (publish_storage_asset_v1) continua válida.
  4) Validar com o job postgres de deploy-student-portal.yml e, em produção, abrindo e editando uma foto no ADM e lendo o retrato no Portal.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Os fatos conferem. A 0006:15-28 recusa p_legacy/p_asset não nulos. catalog-repository-v1.ts:111-121 sempre passa NULL no 3º argumento, e o único chamador, catalog-service-v1.ts:31, passa `initialize(context, null)`. As escritas da 0005 (:37, :84-87, :93, :100) gravam image_webp=NULL, e nenhum código em server/shared/src/workers/functions lê image_webp. O roteiro de migration, no entanto, é inseguro como está: o SQL mostrado cria a função de 2 parâmetros E derruba a de 4 na mesma transação. Aplicado antes do deploy, quebra o código em produção, que chama a assinatura de 4 argumentos. Aplicado depois, quebra o código novo até rodar. O texto reconhece a necessidade de duas fases, mas o bloco SQL contradiz isso. É preciso separar em duas migrations. O número 0007 também colide com o proposto no achado 4. A severidade baixa é adequada: colunas bytea nulas não ocupam espaço, e o ganho é de clareza do schema.

</details>

---

### ENX-019 · BAIXA · inspect_year_reset_guard_v1: função SECURITY DEFINER concedida ao gradebook_app sem nenhum chamador em runtime

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. Só a numeração muda. A #1559 não toca a função, a migration 0005 do Portal, o README nem os testes citados. No gradebook-postgres-gate-v1.ts ela tira 5 linhas de APPEND_DELETE_ONLY_TABLES_V1, e assim a entrada 'student_portal.inspect_year_reset_guard_v1(smallint)' passa da l.270 para a l.265 (expectedPortalCoordinationFunctions, da l.266 para a l.261).

| Campo | Valor |
|---|---|
| Local | [`migrations/student-portal/0005_year_reset_protocol_v1.sql:65-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0005_year_reset_protocol_v1.sql#L65-L78) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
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

### ENX-020 · BAIXA · Script npm quebrado (test:gradebook-readiness) e configurações sem uso (build, coverage)

| Campo | Valor |
|---|---|
| Local | [`package.json:9-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L9-L13) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | X6, C05 |
| Outros locais | [`vitest.config.ts:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/vitest.config.ts#L14)<br>[`docs/gradebook/history/pre-final-1/PRODUCTION_READINESS.md:135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/history/pre-final-1/PRODUCTION_READINESS.md#L135) |

**Evidência**

`````json
    "build": "tsc -b tsconfig.app.json tsconfig.server.json && npm run build:admin",
...
    "test:gradebook-readiness": "vitest run tests/gradebook/readiness",

$ ls tests/gradebook/readiness → No such file or directory

vitest.config.ts:14:
    coverage: { reporter: ['text', 'json-summary'] },
`````

**Problema**

O script `test:gradebook-readiness` aponta para um diretório que não existe; o vitest sai com código 1 ('No test files found'). A única menção está em docs/gradebook/history/pre-final-1/PRODUCTION_READINESS.md:135, que é histórico. O `build` não é usado por CI, deploy ou documentação; o pipeline usa `build:admin` via `verify:build`. O bloco `coverage` do vitest.config.ts é configuração morta: @vitest/coverage-v8 não está instalado (node_modules/@vitest só tem expect/mocker/runner/…), nenhum script ou workflow passa --coverage, e o Sonar não importa cobertura.

**Correção necessária (passo a passo, linha a linha)**

1) package.json:13: remover a linha `"test:gradebook-readiness": …`.
2) package.json:9: remover `"build": …`, depois de confirmar com o responsável que o projeto Pages 'ecossistema-escola' não tem build por integração Git (o deploy oficial é `wrangler pages deploy dist`, deploy-cloudflare-pages.yml:279). Se houver dúvida, manter.
3) vitest.config.ts:14: remover `coverage: { reporter: ['text', 'json-summary'] },`.
4) Referências: `git grep -n "test:gradebook-readiness\|npm run build\b"` aponta só para o doc histórico, que não precisa mudar.
5) Validação: `npm test` e `npm run verify` continuam verdes.

**Ganho**

Remove comandos que falham ou enganam quem tenta usá-los.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C05** — O script npm test:gradebook-readiness aponta para um diretório que não existe ([`package.json:13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L13))

  Correção proposta por esse lote:

  package.json:13: remover a linha inteira. ANTES: "test:gradebook-readiness": "vitest run tests/gradebook/readiness", → DEPOIS: (linha removida). Nenhum workflow chama o script (Grep em .github sem resultados). O documento em docs/gradebook/history/ é memória e pode ficar como está. Validar: npm run (lista de scripts) e npm run verify.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Verificado. tests/gradebook/readiness não existe, e `vitest run tests/gradebook/readiness` sai com código 1 ('No test files found', passWithNoTests não está configurado). A única menção ao script está no histórico docs/gradebook/history/pre-final-1/PRODUCTION_READINESS.md:135. O script `build` (package.json:9) não aparece em nenhum workflow, script ou documento; o CI usa build:admin via verify:build. O bloco `coverage` do vitest.config.ts:14 é configuração morta: node_modules/@vitest contém só expect/mocker/pretty-format/runner/snapshot/spy/utils, sem coverage-v8, e nenhum script ou workflow passa --coverage. A ressalva sobre o build por integração Git do Pages é prudente. Remoção de baixo risco.

</details>

---

### ENX-021 · BAIXA · npm run typecheck verifica duas vezes os tipos da UI do Portal (tsconfig.student-portal-ui.json é subconjunto de tsconfig.app.json com as mesmas opções)

| Campo | Valor |
|---|---|
| Local | [`package.json:19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L19) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C05, X6 |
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

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X6** — Typecheck refaz o tsconfig.student-portal-ui.json, um subconjunto do tsconfig.app.json, e expõe vitest/globals ao código de produção ([`package.json:19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L19))

  Correção proposta por esse lote:

  1) package.json:19: ANTES (a linha acima) → DEPOIS `"typecheck": "tsc -b tsconfig.app.json tsconfig.server.json tsconfig.student-portal.json tsconfig.notas-onedrive-sync.json tsconfig.public-demo.json --pretty false"`.
  2) Manter tsconfig.student-portal-ui.json, que é usado pelos scripts build:student-portal e build:student-portal-ui (package.json:22,27). Opcionalmente, como o typecheck já cobre esses arquivos, tirar o `tsc -b tsconfig.student-portal-ui.json && tsc -b tsconfig.student-portal.json &&` de package.json:22. Esse script roda no job postgres (via test:student-portal-postgres, linha 25) e hoje repete o typecheck do job static.
  3) tsconfig.server.json:14: ANTES `"types": ["@cloudflare/workers-types", "vitest/globals"]` → DEPOIS `"types": ["@cloudflare/workers-types"]`.
  4) Validação: `npm run typecheck` verde, medindo o tempo antes e depois; `grep -L "from 'vitest'" $(find tests -name '*.test.ts*')` deve continuar vazio.

</details>

<details><summary>Notas da verificação</summary>

Verificador: A redundância existe e a correção é segura, mas a afirmação de que o subconjunto 'não verifica nada' que o projeto app já não verifique está imprecisa. src/features/gradebook/import/sheetjs-loader.ts:7-11 tem `declare global { interface Window { XLSX?: ... } }`. No programa de tsconfig.app.json, essa extensão global fica visível para o código do Portal; no subconjunto student-portal-ui, não. Só o subconjunto pegaria código do Portal que dependesse de um global do ADM. Essa proteção, porém, continua no deploy: .github/workflows/deploy-student-portal.yml:85 roda npm run test:student-portal-postgres, que chama build:student-portal (package.json:22), que executa tsc -b tsconfig.student-portal-ui.json. Retirar o subconjunto do typecheck só move essa checagem rara do PR para o deploy. Os 7 s medidos não foram reproduzidos aqui, mas são plausíveis para ~1.087 arquivos em execução fria.

</details>

---

### ENX-022 · BAIXA · cloudflare-operator-v1: envelope repetido 5 vezes, writeFile 3 vezes, guarda inalcançável e dois leitores REST com estados divergentes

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

### ENX-023 · BAIXA · Inventário de rate limits recria constantes e helpers que o operador Cloudflare já tem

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

### ENX-024 · BAIXA · operations-audit calcula requiredResourceAccess (e outros detalhes) que nenhum consumidor lê; o campo só é usado em teste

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

### ENX-025 · BAIXA · Validador devolve target, slot e credentialKeyId só como eco da entrada, e o workflow confere esse eco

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

### ENX-026 · BAIXA · Comparador de Workers W0/W1/W2 (903 linhas) não executa na main: depende de arquivos e APIs removidos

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

### ENX-027 · BAIXA · Ferramentas de uso único da limpeza do Sonar seguem em scripts/sonar com defeitos latentes e JSON de pares desatualizado

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 edita scripts/sonar/css-disjoint-adm-v1.json e remove 75 pares com seletores do Conselho que deixaram de existir (.council-timeline*, .council-filterbar, .council-textarea): passam de 1.390 para 1.315 pares e de 262 para 255 seletores. Os seletores obsoletos fora do Conselho citados (.performance-stack__part--above, .performance-ranking__position, .breadcrumbs__link, .pa-list-columns) continuam, assim como os 6 scripts. Atualize os números e faça a Opção A depois de integrar a #1559, para não conflitar com a edição do JSON.

| Campo | Valor |
|---|---|
| Local | [`scripts/sonar/css-merge-duplicates.py:1-271`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/css-merge-duplicates.py#L1-L271) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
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

### ENX-028 · BAIXA · Lançador PowerShell de PostgreSQL local da #1269 sem referência, preso a .codex/tmp e deixando cluster trust persistente em porta fixa

| Campo | Valor |
|---|---|
| Local | [`scripts/student-identity/run-local-postgres-v1.ps1:1-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/student-identity/run-local-postgres-v1.ps1#L1-L114) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C07, X6 |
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

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X6** — Script PowerShell órfão preso a diretório de outro agente e codemods do Sonar de uso único ([`scripts/student-identity/run-local-postgres-v1.ps1:1-113`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/student-identity/run-local-postgres-v1.ps1#L1-L113))

  Correção proposta por esse lote:

  1) Apagar scripts/student-identity/run-local-postgres-v1.ps1. Nenhuma referência precisa de ajuste.
  2) scripts/sonar/: apagar ternary-to-if.mjs, readonly-props.mjs e native-roles.mjs. Em docs/sonar-limpeza.md:37 e 66, trocar o caminho por 'removido; disponível no commit <SHA atual>'. Os .py de CSS e o css-disjoint-adm-v1.json ficam, salvo decisão contrária do responsável.
  3) Não mexer no .gitignore. As linhas 14-15 e 23 não custam nada, e `gha-creds-*.json` é uma proteção contra commit acidental de arquivo de credencial; removê-la não traz ganho.
  4) Validação: `npm run lint` e `npm run format:check`.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O script é órfão: o Grep por `run-local-postgres-v1`, `reconciliation1269` e `.codex/tmp` só acha o próprio arquivo. O padrão `.codex/tmp/reconciliation1269-postgres` (linhas 7 e 13-17) o prende à pasta temporária de outra ferramenta. A análise de segurança, porém, estava errada. Autenticação `trust` em loopback é o padrão do projeto para bancos descartáveis com dados sintéticos: o CI usa `POSTGRES_HOST_AUTH_METHOD: trust` nos mesmos bancos (deploy-student-portal.yml:59-68 e 109-120), e o lançador documentado scripts/attendance/run-local-postgres-v2.ps1:55 usa `--auth=trust` (docs/attendance/README.md:139). O superusuário sem senha já vem do `initdb -U portal_test_admin` (linha 56), não só da linha 98. O risco que é próprio deste arquivo é outro: porta fixa 55439 e cluster que continua rodando e é preservado ('Files were preserved', linha 67). O v2 usa porta aleatória (linha 53) e apaga o cluster ao terminar (linha 88). Por isso a Opção B do achado (scram e arquivo de senha) diverge do CI e do v2 sem ganho real e foi descartada. Também havia uma ligação implícita omitida: tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md:70, 142 e 151 usa a mesma URL `:55439/portal705_test`, mas essa rodada foi em Linux x64 (linhas 63-64). Como o .ps1 depende de `initdb.exe` e WindowsIdentity, ele não foi usado ali, e o documento não o cita. Severidade baixa mantida.

</details>

---

### ENX-029 · BAIXA · Proveniência do codec grava productionApproved: false fixo, embora o mesmo artefato seja publicado em produção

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

### ENX-030 · BAIXA · Exports sem consumidor, reexport não usado e comentário desatualizado sobre o intervalo do Coletor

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

### ENX-031 · BAIXA · Limpeza de falhas e recibos repetida no heartbeat, no painel e a cada falha, embora o pg_cron já faça a mesma limpeza a cada 15 minutos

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

### ENX-032 · BAIXA · Operação 'monthly-summary' e service.summary(): segundo leitor de frequência usado só por testes, divergente do leitor do Portal e tomando lock exclusivo para ler

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:280-324`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L280-L324) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C08, X9 |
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

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X9** — Operação administrativa 'monthly-summary' só é usada por testes e é uma segunda implementação, divergente, da leitura mensal da Frequência ([`server/attendance/service-v2.ts:280-326`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L280-L326))

  Correção proposta por esse lote:

  1) server/attendance/service-v2.ts: remover summaryInTx (280-317), o comentário e LESSON_DAYS_SQL_V2 (318-326), summarizeFrequencyOriginsV2 (395-414, chamado só na linha 309), o ramo 2321-2322, o item 'monthly-summary' de ADMIN_ONLY (126), a exclusão 'monthly-summary' do tipo Mutation (88) e o método summary() (2383-2403). Ajustar o tipo de retorno de runOperation (2316) para `Promise<Row | FrequencyStatusV2>`. Manter sourcesValid (usado na linha 1610), withLessonDaysV2 e summarizeFrequencyPublicOriginsV2 (usados por monthOfReadV2).
  2) shared/attendance-contracts/frequency-v2.ts:487-494: remover a variante 'monthly-summary' de frequencyRequestV2. Abrir a issue de contrato correspondente, por ser contrato compartilhado.
  3) docs/attendance/README.md:82-84: retirar 'monthly-summary' das listas de operações e das que exigem sessão administrativa.
  4) Testes: substituir o helper `summary()` de tests/attendance/postgres-v2.test.ts:91-93 por uma leitura pelo caminho real. Criar conta e sessão sintéticas em student_portal, como em native-stack-v2.integration.test.ts:296-319, chamar `SELECT attendance.read_portal_frequency_v4($1,$2,'2026-01','2026-01')` e passar o resultado por portalFrequencySummaryV2(read, '2026-01'). Rever os casos 1628, 1756, 1793-1802: os que testam só a autorização do monthly-summary são apagados, e os que testam evidência passam a usar o novo helper. Atualizar native-stack-v2.integration.test.ts:220 e 530 da mesma forma. Espera-se mudança de expectativa nos casos com conflito aberto, porque o caminho real os marca como leitura incompleta.
  5) Antes do merge, confirmar com o responsável que o Coletor Windows (código fora do repositório) não envia 'monthly-summary' com sessão administrativa.
  6) Validar: `grep -rn "monthly-summary\|summaryInTx\|LESSON_DAYS_SQL_V2\|summarizeFrequencyOriginsV2\|service.summary(" server shared src functions workers tests docs` sem resultados e `npx vitest run tests/attendance/postgres-v2.test.ts`.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O achado é real: summary() (2383-2403) e a operação 'monthly-summary' (2321-2322, ADMIN_ONLY:126) não têm chamador fora dos testes. O cliente do ADM (frequency-client-v2.ts) não envia a operação, o Coletor não pode enviá-la (está fora de DEVICE_ONLY) e o Portal lê por portalFrequencySummaryV2/monthOfReadV2. A divergência também está correta: summaryInTx não aplica onSchoolDaysV2 nem marca como incompleto o dia com conflito aberto (monthOfReadV2:428-434). A correção proposta, porém, tem lacunas. (1) Mover summaryInTx/summarizeFrequencyOriginsV2 para um helper de teste exige sourcesValid (service-v2.ts:262), que é privada. Exportá-la só para testes recriaria o problema C2, então o helper precisa chamar gradebook.reconciliation_evidence_valid_v2 diretamente. (2) O caminho read_portal_frequency_v4 só é viável no native-stack, que tem conta e sessão do Portal; postgres-v2.test.ts não cria esse contexto. (3) Faltaram docs/attendance/README.md:82 e 84, que listam a operação, e os tipos de retorno em 2316/2354. (4) O teste de dupla autorização (1791-1798) deixa de existir junto com o método. Severidade e categoria mantidas.

</details>

---

### ENX-033 · BAIXA · attendance.device_status_v2.last_lease_at é gravada a cada concessão de lease e nunca é lida

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:1523-1527`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1523-L1527) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X2 |
| Outros locais | [`migrations/attendance/0019_preferred_collector_v2.sql:10-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0019_preferred_collector_v2.sql#L10-L13) |

**Evidência**

`````ts
service-v2.ts:1523-1527 (acquireLease):
  `INSERT INTO attendance.device_status_v2(academic_year,device_id,last_seen_at,last_lease_at) VALUES($1,$2::uuid,clock_timestamp(),clock_timestamp())
    ON CONFLICT(academic_year,device_id) DO UPDATE SET last_seen_at=EXCLUDED.last_seen_at,last_lease_at=EXCLUDED.last_lease_at`
migrations/attendance/0019_preferred_collector_v2.sql:13: `ALTER TABLE attendance.device_status_v2 ADD COLUMN last_lease_at timestamptz;`
Grep de 'last_lease_at' no repositório inteiro (server, src, shared, workers, functions, tests e funções SQL nas migrations): só essas duas ocorrências. Os leitores de device_status_v2 escolhem colunas que não a incluem (service-v2.ts:698, :1445-1452, :1551, :2215). A regra do computador preferido usa só lease_waiting_since, zerado em :1528-1531.
`````

**Problema**

acquireLease grava last_lease_at (service-v2.ts:1523-1527):
  INSERT INTO attendance.device_status_v2(academic_year,device_id,last_seen_at,last_lease_at) VALUES($1,$2::uuid,clock_timestamp(),clock_timestamp())
  ON CONFLICT(academic_year,device_id) DO UPDATE SET last_seen_at=EXCLUDED.last_seen_at,last_lease_at=EXCLUDED.last_lease_at
A coluna foi criada em migrations/attendance/0019_preferred_collector_v2.sql:13 ('last_lease_at: the last lease a computer was granted'), mas nenhum código, teste, contrato ou função SQL a lê. A regra do computador preferido (comentário em service-v2.ts:129-132) usa só lease_waiting_since, lido em :1445-1452 e zerado a cada lease em :1528-1531. Quem lê o schema é levado a supor uma regra baseada em last_lease_at que não existe. A escrita em si não custa nada a mais, porque o UPDATE da linha acontece de qualquer forma por causa de last_seen_at. O problema é só a coluna morta e o desenho enganoso.

**Correção necessária (passo a passo, linha a linha)**

1) server/attendance/service-v2.ts:1523-1527:
   ANTES: `INSERT INTO attendance.device_status_v2(academic_year,device_id,last_seen_at,last_lease_at) VALUES($1,$2::uuid,clock_timestamp(),clock_timestamp())
    ON CONFLICT(academic_year,device_id) DO UPDATE SET last_seen_at=EXCLUDED.last_seen_at,last_lease_at=EXCLUDED.last_lease_at`
   DEPOIS: `INSERT INTO attendance.device_status_v2(academic_year,device_id,last_seen_at) VALUES($1,$2::uuid,clock_timestamp())
    ON CONFLICT(academic_year,device_id) DO UPDATE SET last_seen_at=EXCLUDED.last_seen_at`
2) Publicar o código primeiro. Só depois aplicar migrations/attendance/0031_drop_device_last_lease_v2.sql (ajustar o número à sequência): `BEGIN; SET LOCAL lock_timeout='5s'; ALTER TABLE attendance.device_status_v2 DROP COLUMN last_lease_at; COMMIT;`. Aplicar o DROP antes do deploy quebraria a lease do código antigo em produção.
3) Referências a limpar, confirmadas por Grep: só service-v2.ts:1524-1525. A 0019 é histórico e não se edita. Nenhum teste, fixture ou contrato cita a coluna.
4) tests/attendance/synthetic-fixture-v2.ts: acrescentar a nova migration depois da linha 46. native-stack-v2.integration.test.ts lê a pasta com readdirSync e não muda.
5) Validar com `npx vitest run tests/attendance/postgres-v2.test.ts` (casos de lease em :396 e do computador preferido) e, em produção, com leitura: `SELECT column_name FROM information_schema.columns WHERE table_schema='attendance' AND table_name='device_status_v2';`.

**Ganho**

Um campo a menos gravado em cada lease e uma coluna sem uso a menos no schema. O desenho do 'computador preferido' fica mais claro.

**Risco / cuidados da correção**

Muito baixo, desde que a ordem seja deploy primeiro e DROP depois.

<details><summary>Notas da verificação</summary>

Verificador: A coluna é escrita e nunca lida. Grep em todo o repositório, sem docs/auditoria: só 0019:11-13 e service-v2.ts:1524-1525. Os leitores de device_status_v2 (service-v2.ts:698-701, :1445-1452, :1551, :2215) escolhem colunas que não a incluem, e nenhuma função SQL nas migrations lê a coluna. Corrigi a justificativa. A menção a '274 mil UPDATEs' sugere economia de escrita que não existe: o UPDATE da linha acontece de qualquer jeito, por causa de last_seen_at, e a coluna sem índice não muda o caráter HOT da atualização. O ganho real é só a clareza do schema. Ajustei também o roteiro de testes, porque a fixture enumera as migrations explicitamente.

</details>

---

### ENX-034 · BAIXA · Mesmas verificações de 'observed-in-future' e 'older-than-last-collection' copiadas em quatro operações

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

### ENX-035 · BAIXA · Compatibilidade expirada e código morto no núcleo de autenticação (envelope selado v1, transação OIDC única, IdTokenLifetimeError, teto por papel para cookies antigos, sid opcional)

| Campo | Valor |
|---|---|
| Local | [`server/auth/sealed.ts:20-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L20-L77) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | X3, T4, C09 |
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

Vários ramos só existiam para valores emitidos antes de mudanças cuja validade máxima (12 h para sessões, 10 min para os demais cookies) já terminou. (1) sealed.ts:20-23, 26, 72 e 77: o envelope v1 é recusado desde 23/11/2026 (hoje é 29/11/2026), e seal() só emite v2 (linha 55). O ramo é inalcançável e a recusa já é o comportamento atual. (2) functions/[[path]].ts:129: o formato de transação única do cookie de login. O cookie dura 600 s e só é escrito como { transactions } (linhas 140-145 e 220-239). (3) server/auth/oidc.ts:29-38 e 167-177: IdTokenLifetimeError, timeOffsetSchema e offsets() calculam deslocamentos que ninguém lê, porque o único chamador (functions/[[path]].ts:301-314) faz catch {}. (4) server/auth/session.ts:137-141 e 163-170: o teto de 8 h por papel 'para cookies selados antes do teto'. createApplicationSession (61-68 e 75) já aplica esse teto a todo cookie novo, e qualquer cookie anterior expirou. (5) session.ts:29-30: sid opcional 'para cookies antigos'. Toda sessão emitida desde 16/11/2026 tem sid (linha 84). Esses ramos aumentam a superfície de parsing de valores selados e dificultam a leitura do caminho crítico de autenticação. Não há exploração: um cookie sem sid só pode ser criado com o SESSION_SECRET.

**Correção necessária (passo a passo, linha a linha)**

1) server/auth/sealed.ts: remover UNBOUND_SEAL_ACCEPTED_UNTIL_V1 e o comentário (20-23). No envelopeSchema (25-29), usar v: z.literal(2). Apagar a linha 72. Na linha 77, passar sempre additionalData: purposeData(purpose). O comportamento atual não muda, porque v1 já é recusado depois do corte; os cookies de preferência de duração v1 também já caem no padrão.
2) functions/[[path]].ts:126-129:
ANTES:
  if (Array.isArray(candidate.transactions)) {
    return candidate.transactions.filter(isStoredAuthTransaction);
  }
  return isStoredAuthTransaction(value) ? [value] : [];
DEPOIS:
  return Array.isArray(candidate.transactions)
    ? candidate.transactions.filter(isStoredAuthTransaction)
    : [];
3) server/auth/oidc.ts: apagar IdTokenLifetimeError (29-37), timeOffsetSchema (38) e offsets (167-174). As linhas 175-177 passam a: if (claims.exp <= now) throw new Error('Expired ID token'); if (claims.nbf !== undefined && claims.nbf > now + 60) throw new Error('ID token not yet valid');. O grep confirma que não há outro uso.
4) server/auth/session.ts:137-141: const exp = session.exp;. Remover o bloco 163-170, que fica inalcançável. Manter o teto por área (149-162), que continua necessário porque as áreas vêm do banco a cada pedido.
5) Opcional (sid obrigatório): em session.ts:29-30, remover .optional() e o comentário; na linha 143, usar if (await isSessionRevokedV1(env, session.sid, exp)) return null;. SessionIdentity (40-42) mantém sid opcional na entrada de createApplicationSession. Esse passo exige acrescentar sid aos testes que selam sessões à mão (grep "'admin-session'" em tests/: 28 arquivos, como tests/session.test.ts:94-100). Se o custo não compensar, manter sid opcional.
6) Testes: remover o bloco 'values sealed before the purpose binding' em tests/session.test.ts:49-83 e o import da linha 5. Remover o caso 'ends a 12 h administrator cookie sealed before the cap at 8 h' em tests/admin-session-cap-and-reconciliation-reads-revisao.test.ts:43-65. Os casos de createApplicationSession nas linhas 25-41 continuam. Com o passo 5, acrescentar o caso 'cookie sem sid → não autenticado'. Durante o trabalho, rodar só os testes de sessão e rotas; no head final, npm run verify.
7) Validação: Entrar, alterar a duração da sessão e Sair em produção. As sessões vivas continuam válidas (todas têm sid e envelope v2).

**Ganho**

Menos código no caminho crítico de autenticação, nenhuma sessão não revogável aceita, leitura mais simples.

**Risco / cuidados da correção**

Muito baixo: qualquer cookie afetado já expirou; um cookie sem sid (impossível de emitir pelo código atual) passa a ser recusado.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **T4** — Janela de compatibilidade de selo sem propósito (v1) expirou em 23/11/2026; o teste só exercita ramo morto ([`tests/session.test.ts:49-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/session.test.ts#L49-L83))

  Correção proposta por esse lote:

  server/auth/sealed.ts:
  - Remover as linhas 19-23 (comentário e constante).
  - Linhas 25-29: ANTES `v: z.union([z.literal(1), z.literal(2)]),` → DEPOIS `v: z.literal(2),`.
  - Remover a linha 72.
  - Linha 77: ANTES `...(envelope.v === 2 ? { additionalData: purposeData(purpose) } : {}),` → DEPOIS `additionalData: purposeData(purpose),`.
  tests/session.test.ts:
  - Linha 5: ANTES `import { seal, UNBOUND_SEAL_ACCEPTED_UNTIL_V1, unseal }` → DEPOIS `import { seal, unseal }`.
  - Substituir as linhas 49-83 por um caso curto: `it('rejects an envelope without purpose (v1)', async () => { const token = encodeBase64Url(new TextEncoder().encode(JSON.stringify({ v: 1, iv: 'AAAA', ct: 'AAAA' }))); await expect(unseal(token, testEnv.SESSION_SECRET, 'admin-session')).resolves.toBeNull(); });`
  O comportamento observável não muda: hoje v1 já devolve null, e a preferência de sessão antiga continua caindo no padrão, como diz o comentário removido. Grep: UNBOUND_SEAL_ACCEPTED_UNTIL_V1 só aparece em sealed.ts e session.test.ts.
  Validação: `npx vitest run tests/session.test.ts tests/session-policy.test.ts tests/routes.test.ts`.
- **C09** — Envelope selado v1 (sem finalidade) expirou em 23/11/2026 e o ramo de compatibilidade ficou inalcançável ([`server/auth/sealed.ts:20-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L20-L78))

  Correção proposta por esse lote:

  1) sealed.ts:20-23: apagar o comentário e a constante UNBOUND_SEAL_ACCEPTED_UNTIL_V1.
  2) sealed.ts:25-29: ANTES `v: z.union([z.literal(1), z.literal(2)]),` → DEPOIS `v: z.literal(2),`.
  3) sealed.ts:72: apagar a linha.
  4) sealed.ts:73-78: ANTES `{ name: 'AES-GCM', iv: ..., ...(envelope.v === 2 ? { additionalData: purposeData(purpose) } : {}) }` → DEPOIS `{ name: 'AES-GCM', iv: Uint8Array.from(decodeBase64Url(envelope.iv)), additionalData: purposeData(purpose) }`.
  5) tests/session.test.ts:5: remover o import. Nas linhas 49-83, trocar o describe por um único teste 'recusa envelope sem finalidade (v1)', que afirma `unseal(...)` → null, sem fake timers.
  Referências (grep UNBOUND_SEAL_ACCEPTED_UNTIL_V1): só server/auth/sealed.ts e tests/session.test.ts. O comportamento de session-policy.ts (preferência antiga volta ao padrão) continua igual. Validar com `npx vitest run tests/session.test.ts`.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O código de compatibilidade está de fato expirado. UNBOUND_SEAL_ACCEPTED_UNTIL_V1 = 23/11/2026 já passou. O sid entrou até 16/11/2026 (merge 1d9db9c), e as sessões duram no máximo 12 h (SESSION_DURATION_OPTIONS_HOURS = [4, 8, 12]). createApplicationSession já aplica o teto de 8 h para papéis com capacidade. IdTokenLifetimeError e offsets não têm leitor, porque o catch {} em functions/[[path]].ts:304 os descarta. A correção, porém, estava incompleta nos testes. tests/admin-session-cap-and-reconciliation-reads-revisao.test.ts:43-65 testa exatamente o teto aplicado em readSession a cookies antigos. Tornar sid obrigatório quebra os testes que selam sessões à mão sem sid (há 28 arquivos com 'admin-session' em tests/, por exemplo tests/session.test.ts:94-100). Os campos foram reescritos com esses pontos e com o sid obrigatório como passo opcional.

</details>

---

### ENX-036 · BAIXA · Sessão administrativa ainda aceita cookie sem sid/authenticatedAt/durationHours, formato que não existe mais e ficaria fora da revogação e do teto

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. server/auth/session.ts e as linhas citadas de functions/[[path]].ts não mudam. O cookie selado à mão no preview, sem sid/authenticatedAt/durationHours, continua na #1559, mas passa de build/adm-preview-gradebook-v1.ts:205-217 para 276-286 (o arquivo foi reorganizado). Ajuste essa referência ao corrigir as fixtures.

| Campo | Valor |
|---|---|
| Local | [`server/auth/session.ts:21-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session.ts#L21-L172) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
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

### ENX-037 · BAIXA · CollectorAccessServiceV1 repete três vezes a montagem e verificação do desafio e refaz à mão o prefixo do nonce que noncePrefixV1 já define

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

### ENX-038 · BAIXA · Código morto ou só de teste no coletor: ownedDevice, parâmetro refreshUrl, CollectorPairingStoreV1.create, ramos null/revoke opcional e .catch inútil

| Campo | Valor |
|---|---|
| Local | [`server/collector/authorization-store-v1.ts:131-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/authorization-store-v1.ts#L131-L133) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C09, X3 |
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

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X3** — Gerador de páginas do Coletor tem parâmetro refreshUrl (meta refresh com URL interpolada) nunca usado ([`server/collector/routes-v1.ts:61-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L61-L78))

  Correção proposta por esse lote:

  1) server/collector/routes-v1.ts:61-67: remover o parâmetro refreshUrl da assinatura de page().
  ANTES:
  function page(
    title: string,
    body: string,
    status = 200,
    headers: HeadersInit = {},
    refreshUrl?: string,
  ): Response {
  DEPOIS:
  function page(title: string, body: string, status = 200, headers: HeadersInit = {}): Response {
  2) routes-v1.ts:73: apagar a linha `${refreshUrl ? `<meta http-equiv="refresh" content="0;url=${escaped(refreshUrl)}">` : ''}`.
  3) Não mexer no Cache-Control do CSS (509): functions/[[path]].ts:538-542 aplica no-store a todo /frequency-collector/* e o ganho seria desprezível.
  4) Chamadores: nenhum precisa mudar (nenhum passa o quinto argumento). tests/collector/routes-v1.test.ts não usa refreshUrl e continua igual.
  5) Validação: rodar tests/collector/routes-v1.test.ts e, depois do deploy, abrir /frequency-collector/connect pelo Coletor e conferir a página.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Todos os itens foram conferidos com grep. ownedDevice (authorization-store-v1.ts:131-133) não tem chamador, nem em testes. O parâmetro refreshUrl (routes-v1.ts:66 e 73) não é passado por nenhuma das 11 chamadas de page(). CollectorPairingStoreV1.create (pairing-store-v1.ts:32-56) só aparece em tests/collector/pairing-store-v1.test.ts:51 e pairing-admission-v2.integration.test.ts:83/146; a produção usa createAdmitted (routes-v1.ts:421). handleCollectorAccessRequestV1 tem um único chamador (routes-v1.ts:488), que passa runtime.access, nunca nulo e sempre com revoke, então http-v1.ts:5-6, 99 e 136-137 servem apenas ao teste de http-v1.test.ts:19-26. unseal nunca rejeita (sealed.ts:68-85, tudo no try com retorno null), o que torna inútil o `.catch` de routes-v1.ts:230. Os aliases ficam em device-proof-v1.ts:52 (usado em 53, 88, 116, 144) e http-v1.ts:9 (usado em 80). As linhas citadas estão corretas, os ajustes de teste estão listados, e a severidade baixa é adequada.

</details>

---

### ENX-039 · BAIXA · http-v1 reimplementa a leitura limitada de JSON que server/http/security.ts já oferece (readBoundedJson)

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

### ENX-040 · BAIXA · Resquícios do D1: GRADEBOOK_D1 e o provedor 'd1' ainda declarados e repassados pelo env, sem binding nem leitor

| Campo | Valor |
|---|---|
| Local | [`server/env.ts:15-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L15-L73) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C08, C14, T3, X8 |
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

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C14** — Flag legada GRADEBOOK_STORAGE_PROVIDER ('d1'|'postgres'), anulação do binding GRADEBOOK_D1 e cabeçalho X-Gradebook-Storage-Provider continuam no código, mas o valor é sempre 'postgres' ([`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:9-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L9-L76))

  Correção proposta por esse lote:

  PR própria, curta e mecânica. Ela mexe em wrangler.jsonc e no workflow de deploy, o que deve ser registrado na PR.
  1) official-gradebook-database-v1.ts: remova o tipo da linha 9, as linhas 48-49, o `if (!configured) throw` da linha 51, a linha 59 (GRADEBOOK_D1), as linhas 64-71 e o cabeçalho da linha 29. withProviderHeader (linhas 23-37) deixa de existir e a linha 72 passa a `return response;`, com o log do índice 3 se ele for aplicado.
  2) server/env.ts: retire 'GRADEBOOK_D1' e 'GRADEBOOK_STORAGE_PROVIDER' do Omit (linhas 17 e 19), dos tipos (linhas 31-32) e do schema zod (linhas 72-73).
  3) Remova as condições `env.GRADEBOOK_STORAGE_PROVIDER !== 'postgres' ||` / `=== 'postgres' &&` em assessment-names-routes-v1.ts:75, council-routes-v1.ts:77, import-diagnostic-treatment-routes-v1.ts:87, operational-workspace-routes-v1.ts:40, performance-routes-v1.ts:91, view-preferences-routes-v1.ts:60, year-reset-routes-v1.ts:76, student-identity/reconciliation/http-v1.ts:67 e student-photos/runtime-database-v1.ts:10. As demais condições (ambiente, GRADEBOOK_PRODUCTION_ENABLED, binding presente) ficam como estão.
  4) Remova a variável de wrangler.jsonc:30, regenere worker-configuration.d.ts com `npx wrangler types`, tire a checagem de deploy-cloudflare-pages.yml:184-186 (mantendo a validação de Hyperdrive logo abaixo) e apague build/adm-preview-gradebook-v1.ts:158.
  5) Testes: rode `grep -rn GRADEBOOK_STORAGE_PROVIDER tests` (25 ocorrências em 15 arquivos). Ajuste tests/cloudflare-paid-runtime.test.ts:35 e 41-46 (que exigem a checagem e a variável) e tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts (casos 'd1'/undefined/'unconfigured' e a leitura de X-Gradebook-Storage-Provider). Retire a propriedade das fixtures.
  6) Documentação: marque como histórico ou atualize docs/gradebook/postgres-cutover-runbook-v1.md:19-27.
  7) Validação: `npm run verify`. Depois do deploy, faça um smoke autenticado em /api/gradebook/* e em /api/student-reconciliation/v1.
- **T3** — Binding GRADEBOOK_D1 e provider 'd1' mantidos no env só para os testes montarem mocks que nunca podem ser chamados ([`tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts:116-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts#L116-L216))

  Correção proposta por esse lote:

  1) server/env.ts: remover a linha 17 (`| 'GRADEBOOK_D1'`) e a 32. Na linha 31, ANTES `'d1' | 'postgres'` DEPOIS `'postgres'`. Na linha 72, ANTES `z.enum(['d1', 'postgres']).optional()` DEPOIS `z.literal('postgres').optional()`. Remover a linha 73.
  2) official-gradebook-database-v1.ts: remover a linha 59 e ajustar o comentário da linha 55.
  3) Testes: em official-gradebook-database-v1.test.ts, apagar o defineProperty 41-46 e a linha 50. Em 116-139, reduzir o it.each a `[undefined]` e remover `legacy`. Apagar 170-205 (o caso 'provider ausente' já está em 116-139). Na linha 209, remover `GRADEBOOK_D1: database()`. Em relational-workspace-v2.test.ts:440-444, ANTES `{ GRADEBOOK_STORAGE_PROVIDER: 'd1' }` DEPOIS `{ GRADEBOOK_STORAGE_PROVIDER: undefined }`. Em legacy-retirement-1079.test.ts:81 e 150, retirar 'GRADEBOOK_D1' da lista. Em f9-shell-security-hardening.test.ts:166, remover `expect(runtime).toContain('GRADEBOOK_D1: { value: undefined')`. Os arquivos operational-workspace-http-v1, teacher-assignment-maintenance e performance-routes:127 desaparecem com o achado de duplicação.
  4) Validar com `npx tsc --noEmit`, `npx vitest run tests/gradebook/postgres-cutover tests/gradebook/http tests/gradebook/f9-hardening tests/gradebook/operational-workspace` e com um deploy de preview (o workflow já exige 'postgres').
- **X8** — Restos do runtime D1 aposentado (#1079) em tipos e validação de ambiente, e documentação 'atual' que descreve rotas de persistência inexistentes ([`server/env.ts:17-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L17-L73))

  Correção proposta por esse lote:

  1. server/env.ts: remover `| 'GRADEBOOK_D1'` (:17); em :31, trocar `GRADEBOOK_STORAGE_PROVIDER?: 'd1' | 'postgres';` por `GRADEBOOK_STORAGE_PROVIDER?: 'postgres';`; remover `GRADEBOOK_D1?: unknown;` (:32); em :72, trocar `GRADEBOOK_STORAGE_PROVIDER: z.enum(['d1', 'postgres']).optional(),` por `GRADEBOOK_STORAGE_PROVIDER: z.literal('postgres').optional(),`; remover `GRADEBOOK_D1: z.unknown().optional(),` (:73). Efeito: um ambiente com 'd1' passa a falhar em validateEnv (server/env.ts:155-158) para todas as rotas, e não só no Banco. A produção não é afetada, porque o deploy já recusa esse valor, mas .dev.vars locais com 'd1' precisam ser corrigidos.
  2. server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:55-59: remover a linha `GRADEBOOK_D1: { value: undefined, enumerable: true, configurable: true },` e o comentário 'Copy descriptors rather than evaluating a potentially live legacy-binding getter.'. A cópia de descritores com GRADEBOOK_DATABASE continua.
  3. NÃO alterar .github/workflows/deploy-cloudflare-pages.yml:218/222: `d1_databases: []` e `delete config.d1_databases` são a trava explícita contra o binding do D1 histórico, exigida por tests/cloudflare-paid-runtime.test.ts:34 e tests/collector/production-bindings.test.ts:42.
  4. Testes que usam provider 'd1' ou GRADEBOOK_D1 para provar o fail-closed passam a usar provider ausente: tests/gradebook/http/legacy-retirement-1079.test.ts, tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts, tests/gradebook/postgres-cutover/storage-runtime-boundary-v1.test.ts, tests/gradebook/performance-http/performance-routes-v1.test.ts, tests/gradebook/operational-workspace/relational-workspace-v2.test.ts, operational-workspace-http-v1.test.ts e teacher-assignment-maintenance-http-v1.test.ts, tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts, tests/gradebook/student-experience/names-http-v1.test.ts, tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts e tests/hyperdrive-production-v1.test.ts (conferir cada ocorrência com grep `"'d1'\|GRADEBOOK_D1"`). Testes que só verificam a ausência de D1 no wrangler/workflow ficam como estão.
  5. docs/gradebook/STORAGE_RUNTIME_MAP.md: na linha 40, trocar 'provider ausente/inválido/`d1`' por 'provider ausente ou diferente de `postgres`'; nas linhas 45-52, substituir a seção 'Admin de persistência' por: 'As rotas /api/gradebook/admin/persistence/* foram retiradas e respondem 404; o runtime D1 está arquivado em Aprendizados/RUNTIME-D1-RETIRADO-1079.'
  Validação: `npm run typecheck` e os testes citados; `npm run verify` no head final.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Real: nenhum código de produção lê env.GRADEBOOK_D1. A única ocorrência é a blindagem em official-gradebook-database-v1.ts:59. O wrangler.jsonc não tem D1, e o deploy recusa provider diferente de 'postgres' (deploy-cloudflare-pages.yml:184) e zera d1_databases (217-221). A correção, porém, está incompleta e omite um efeito colateral. (1) Faltou na lista tests/gradebook/student-experience/names-http-v1.test.ts:73, que usa provider 'd1', e official-gradebook-database-v1.test.ts:116 (it.each([undefined,'d1'])). (2) teacher-assignment-maintenance-http-v1.test.ts:58 usa `satisfies RuntimeEnv` e quebra o typecheck assim que a chave sair do tipo. (3) Restringir o enum a 'postgres' troca o fail-closed por rota (503) por uma falha global de validateEnv em todas as rotas, inclusive o login, se o valor 'd1' aparecer. (4) Tirar GRADEBOOK_D1 do schema faz validateEnv descartar qualquer binding D1 residual, o que é mais seguro do que hoje, quando o schema o repassa. É isso que torna a blindagem da linha 59 redundante, já que todos os chamadores passam por validateEnv. Severidade baixa mantida.

</details>

---

### ENX-041 · BAIXA · Comando do Conselho repete a consulta de idempotência 3 vezes e a decisão anterior 2 vezes na transação SERIALIZABLE com lock do ano

> **PR #1559 (Conselho, rascunho):** esta PR já remove ou corrige este trecho. Não aplicar esta correção se a #1559 for integrada. Na #1559, execute (l.269-328) não consulta mais conselho_idempotencia nem a decisão anterior. A única escrita, openSessionV3, faz um SELECT FOR UPDATE da turma, lê o workspace e faz um INSERT ... ON CONFLICT DO NOTHING; as leituras rodam em REPEATABLE READ READ ONLY, sem o lock do ano.

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/council/relational-council-v3.ts:822-845`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L822-L845) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | resolvido/removido pela #1559 |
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

<details><summary>Notas da verificação</summary>

Verificador: As linhas conferem. execute chama idempotency em 822, lê a decisão anterior em 823-830, chama mutate em 831 (que repete idempotency em 752) e chama idempotency de novo em 833. writeDecisionV3 relê conselho_decisao em 567-571. Tudo isso acontece em SERIALIZABLE, depois de lockResetWriterV1, que toma pg_advisory_xact_lock(613, ano) exclusivo (proof-v1.ts:33). A refatoração proposta, com mutate devolvendo written e academicChange, é correta, mas precisa preservar a nuance do comentário da linha 832: written deve ficar true assim que recordIdempotency rodar, mesmo que o ready() posterior devolva falha. A decisão do workspace é a mesma linha de conselho_decisao, porque o filtro de vínculo (situação diferente de 6) é igual ao de performance.rows (ALL_STATUSES sem 6). Severidade baixa justa.

</details>

---

### ENX-042 · BAIXA · dropUnboundStudentsV1 duplica a detecção e remoção de aluno fora da Relação que holdNameMismatchesV1 já implementa

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/import/unbound-students-v1.ts:16-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/unbound-students-v1.ts#L16-L47) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C10, C12 |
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

A regra 14b da BN-DEC-046 diz que o aluno da planilha fora da Relação sai do envio, com aviso, e que a turma ausente fica para o banco recusar. Ela tem duas implementações. dropUnboundStudentsV1 (unbound-students-v1.ts:28-44) monta o conjunto de números de trimestres e recuperação, filtra com `present` e aplica `as unknown as typeof offer.trimestres`. server/gradebook/onedrive-sync/server-audit-v1.ts:227-230 (studentsNotInRelationV1) e 265-283 (withHeldAndMissingV1) fazem o mesmo, com o mesmo cast. holdNameMismatchesV1 (server-audit-v1.ts:164-173) já detecta e remove 'student-not-in-relation' quando relationNames não está vazio. Na importação manual (functions/api/gradebook/import-persistence.ts:166-167), dropUnboundStudentsV1 roda antes de holdManualNameMismatchesV1, que chama holdNameMismatchesV1 com o mesmo relationNames. A detecção do segundo nunca tem efeito, e sem `nomes` ele nem é chamado (unbound-students-v1.ts:62). São dois lugares a manter coerentes (formato da chave ':' versus '|', normalização da turma, turma ausente) e dois casts inseguros iguais. O filterOffer de import-service.ts:46-78 repete o mesmo padrão de filtro por número para vínculos históricos.

**Correção necessária (passo a passo, linha a linha)**

Unificar no helper do OneDrive, que unbound-students-v1.ts já importa (linha 7):
1) unbound-students-v1.ts:54-75 (holdManualNameMismatchesV1): não retornar cedo quando `nomes` faltar. ANTES `if (!nomes || nomes.length === 0) return { request: rest, warnings: [] };`. DEPOIS: montar `sheetNames` vazio quando não houver nomes e chamar sempre `holdNameMismatchesV1(rest, sheetNames, relationNames)`. Mapear para avisos os itens com `item.studentNumber` e code 'student-name-mismatch' ou 'student-not-in-relation': `{ code: item.code, classCode: item.classCode!.trim().toUpperCase(), number: item.studentNumber! }`. O item de turma inteira (classNotInRelationItemV1, sem studentNumber) é ignorado, e a recusa da turma continua com o writer, como hoje.
2) Apagar dropUnboundStudentsV1 (16-47), boundStudentsFromNamesV1 (77-87) e a constante keyV1 (9), que fica sem uso.
3) functions/api/gradebook/import-persistence.ts:166-169. ANTES: `const dropped = dropUnboundStudentsV1(canonical, boundStudentsFromNamesV1(relation)); const held = holdManualNameMismatchesV1(dropped.request, relation); sent = held.request; unbound = [...dropped.warnings, ...held.warnings];`. DEPOIS: `const held = holdManualNameMismatchesV1(canonical, relation); sent = held.request; unbound = held.warnings;`. Remover boundStudentsFromNamesV1 e dropUnboundStudentsV1 do import (linhas 16-17).
4) Testes que referenciam o código removido: tests/gradebook/import/relational-v10-current-class-filter.test.ts:5,71,83 importa dropUnboundStudentsV1. Reescrever os dois casos com `holdManualNameMismatchesV1(request(), new Map([[studentKeyV1('7C', 1), 'NOME SINTETICO']]))`, esperando o mesmo aviso `{ code: 'student-not-in-relation', classCode: '7C', number: 2 }` e a mesma remoção nos três trimestres e na recuperação. No caso de turma ausente da Relação, esperar warnings [] e o request sem alteração. Em tests/gradebook/import/manual-name-check-v1.test.ts:4,75, remover o import de boundStudentsFromNamesV1 e o caso 'derives the bound numbers from the same Relação read'. Os demais casos desse arquivo continuam válidos.
5) Alternativa mínima, se preferirem não mexer na rota: manter dropUnboundStudentsV1, mas trocar as linhas 28-44 por funções exportadas de server-audit-v1.ts (o conjunto de números da oferta e `withHeldAndMissingV1(offer, new Set(), missing)`), eliminando o cast duplicado.
6) Validar com npm run verify. Numa importação manual real de planilha com um aluno fora da Relação, o aviso deve continuar aparecendo e o restante do arquivo deve ser gravado. A ordem dos avisos pode mudar (por oferta, primeiro os ausentes e depois os nomes divergentes).

**Ganho**

Uma única implementação da regra 14b para manual e OneDrive, cerca de 40 linhas a menos e um cast inseguro a menos.

**Risco / cuidados da correção**

Baixo. Os avisos continuam com o mesmo formato; só a ordem pode mudar.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C12** — Regra 'aluno fora da Relação' implementada duas vezes (server-audit e unbound-students); a importação manual a executa em dobro ([`server/gradebook/onedrive-sync/server-audit-v1.ts:157-284`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/server-audit-v1.ts#L157-L284))

  Correção proposta por esse lote:

  Manter holdNameMismatchesV1 (server-audit-v1.ts) como núcleo único e derivar os avisos da importação manual dos itens que ele já produz:
  1) unbound-students-v1.ts: substituir dropUnboundStudentsV1 + holdManualNameMismatchesV1 por uma função `relationChecksV1(request, relationNames)` que: separa `nomes`; chama `holdNameMismatchesV1(rest, sheetNames /* new Map() quando não há nomes */, relationNames)`; converte os itens com studentNumber e code 'student-not-in-relation' ou 'student-name-mismatch' em GradebookRelationWarningV9 (classCode trim/upper), ordenando por número para manter a ordem atual. Remover keyV1 (:9), dropUnboundStudentsV1 (:16-46) e boundStudentsFromNamesV1 (:78-87).
  2) import-persistence.ts:165-168 — ANTES (duas chamadas) → DEPOIS `const checked = relationChecksV1(canonical, relation); sent = checked.request; unbound = checked.warnings;` e ajustar o import (:16-20).
  3) Testes: tests/gradebook/import/manual-name-check-v1.test.ts e tests/gradebook/import/relational-v10-current-class-filter.test.ts usam as funções removidas — portar os casos para relationChecksV1 (aluno fora da Relação sai e gera aviso; turma ausente permanece; nome diferente fica retido).
  Validar com vitest nesses arquivos e em tests/gradebook/onedrive-sync/server-audit-v1.test.ts.

</details>

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe. dropUnboundStudentsV1 (16-47) e holdNameMismatchesV1/studentsNotInRelationV1/withHeldAndMissingV1 (server-audit-v1.ts:144-284) implementam a mesma regra 14b: o mesmo conjunto de números, o mesmo filtro `present` e o mesmo cast `as unknown as`. Na rota manual (import-persistence.ts:166-167), o segundo nunca encontra alunos fora da Relação, porque o primeiro já os removeu. A equivalência se sustenta: uma turma ausente da Relação fica no envio nos dois caminhos, e com a Relação vazia nada é removido. Ajuste necessário: a correção remove dropUnboundStudentsV1 e boundStudentsFromNamesV1, mas não lista os testes que os importam: tests/gradebook/import/relational-v10-current-class-filter.test.ts:5,71,83 e tests/gradebook/import/manual-name-check-v1.test.ts:4,75. Confirmei que o caso 'changes nothing for a tab that sends no names' (manual-name-check-v1.test.ts:67-72) continua passando com a unificação. Severidade baixa mantida.

</details>

---

### ENX-043 · BAIXA · Guarda e cast de transação reescritos em cada serviço, embora já existam GradebookPostgresTransactionalPortV1 e requireTransactionDatabaseV1

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A guarda e o cast continuam. Em year-reset-v1.ts o tipo segue nas l.26-28, mas a checagem passa de 286-288 para 260-262 e o cast de 303 para 277; os outros arquivos citados não mudam. A #1559 também mantém a mesma cópia em relational-council-v3.ts (tipo nas l.30-33, checagem e cast nas l.272-276), que pode entrar na mesma correção.

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:561-567`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L561-L567) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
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

<details><summary>Notas da verificação</summary>

Verificador: Conferido. O mesmo guarda `!('transaction' in database) || typeof database.transaction !== 'function'` seguido de cast para uma interseção redefinida localmente aparece em performance-analytics-v6.ts:561-567, performance-dashboard-v5.ts:106-112, performance-term-comparison-v4.ts:215-220, relational-performance-v2.ts:50-52 e 560-562, assessment-names-v1.ts:19-21 e 32-36, year-reset-v1.ts:26-28 e 286-303, e performance-analysis-v3.ts:264-269 (há 12 ocorrências do guarda em server/). O tipo GradebookPostgresTransactionalPortV1 e requireTransactionDatabaseV1 já existem em postgres-database-v1.ts:64-78 e são usados pelo importador. Um helper que devolve null preserva o DTO 'unavailable' de cada serviço. É refatoração apenas de tipos, e a severidade baixa é adequada.

</details>

---

### ENX-044 · BAIXA · Helpers duplicados entre Analytics V6 e Aprendizagem V1 (mean, numeric, TERMS, trimestre anterior) e um campo calculado sem uso

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/performance-learning-v1.ts:13-239`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-learning-v1.ts#L13-L239) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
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

<details><summary>Notas da verificação</summary>

Verificador: Conferido. `TERMS`, `mean` e `numeric` são idênticos em performance-learning-v1.ts:13-18 e performance-analytics-v6.ts:31-34 e 86-87. O bloco das linhas 232-239 recalcula o trimestre de referência que já vem em `value.summary.movement.reference`, preenchido por previousTermV6 (analytics-v6.ts:306) e tipado no contrato como `term.nullable()`, compatível com `Term | null`. O campo `complete` de participationValue (linha 34) não é lido: os chamadores usam só percent, recorded, expected e unscaled; o `.complete` das linhas 111-112 pertence a cell.quantitative e cell.qualitative. Exportar os helpers a partir de performance-learning-v1.ts não cria ciclo, porque esse arquivo só importa contratos de shared/. O ganho é pequeno, compatível com a severidade baixa.

</details>

---

### ENX-045 · BAIXA · Rótulos de situação e de decisão do Conselho duplicados entre servidor, contrato e tela

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 remove RELATIONAL_COUNCIL_DECISIONS_V3 do contrato compartilhado, e a página passa a ter seus próprios rótulos SITUATION_V3 ('Aprovado pelo Conselho'... em caixa normal). Por isso o passo 1 da correção (importar a constante do contrato em relational-performance-v2.ts) não funciona mais. DECISION_LABELS (relational-performance-v2.ts:81-85) e STATUS_SHORT/statusShort (performance-grid-v2.tsx), que a PR não toca, continuam duplicados: o passo 2 vale como está, e o 1 precisa de outra fonte única.

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:73-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L73-L85) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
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

<details><summary>Notas da verificação</summary>

Verificador: Conferido. DECISION_LABELS (relational-performance-v2.ts:81-85) é idêntico a RELATIONAL_COUNCIL_DECISIONS_V3 (shared/…/relational-council-v3.ts:15-19), que o serviço e a tela do Conselho já usam. STATUS_SHORT e statusShort (performance-grid-v2.tsx:34-41 e 58-61) devolvem exatamente o que o servidor envia em `student.statusLabel` (statusLabelV2, relational-performance-v2.ts:170-175): 'Em curso' para null, o rótulo de transferência para 7 (inclusive 'Estava no' quando não há turma relacionada) e o mesmo texto de STATUS_LABELS nos demais casos. A mesma linha já usa statusLabel no title e no aria-label (linhas 109-110). Nenhum teste referencia STATUS_SHORT ou DECISION_LABELS. Os textos exibidos não mudam, e a severidade baixa é adequada.

</details>

---

### ENX-046 · BAIXA · Resto de compatibilidade no SQL: to_jsonb(y)->'nomes_avaliacoes' e COALESCE redundantes

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:402-411`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L402-L411) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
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

relational-performance-v2.ts:405 lê `COALESCE(to_jsonb(y)->'nomes_avaliacoes','{}'::jsonb) AS assessment_names`, e a linha 411 ainda aplica `year.assessment_names ?? {}`. assessment-names-v1.ts:46-47 repete o padrão (`COALESCE(to_jsonb(y)->'nomes_avaliacoes','{}'::jsonb) AS names, COALESCE(y.nomes_avaliacoes_versao,0)::text AS version`). Esse desvio por to_jsonb só se justificava enquanto a coluna podia não existir num deploy anterior à migration migrations/gradebook-simplified/0009_granular_observations_names_v1.sql. Ela criou `nomes_avaliacoes jsonb NOT NULL DEFAULT '{}'` e `nomes_avaliacoes_versao bigint NOT NULL DEFAULT 0` (linhas 20-21, também no baseline docs/infra/supabase-current-baseline-v1/baseline.sql:25-26), e o próprio assessment-names-v1.ts:71-73 já faz UPDATE direto nessas colunas. Hoje o padrão esconde do leitor que as colunas são obrigatórias, e os COALESCE e `?? {}` sobre elas nunca atuam. Em relational-performance-v2.ts:319, `COALESCE(f.rec_rr_mask, 0)` cobre o NULL do LEFT JOIN com fechamento, mas closing() já trata esse NULL com `row.rec_rr_mask ?? 0` (linha 122). Ou seja, é verificação duplicada, e inconsistente com rec_nc_mask, lido sem COALESCE na mesma linha. O custo de execução é irrelevante, porque to_jsonb atua sobre uma linha por requisição. O ganho é legibilidade e a remoção de verificações mortas.

**Correção necessária (passo a passo, linha a linha)**

1) relational-performance-v2.ts:405. ANTES: `COALESCE(to_jsonb(y)->'nomes_avaliacoes','{}'::jsonb) AS assessment_names,`. DEPOIS: `y.nomes_avaliacoes AS assessment_names,`.
2) Linha 411. ANTES: `assessmentNamesSchemaV1.parse(year.assessment_names ?? {})`. DEPOIS: `assessmentNamesSchemaV1.parse(year.assessment_names)`. Antes, conferir se os fakes de teste devolvem `assessment_names` na consulta do ano: tests/gradebook/performance/parallel-visibility-fixture-848.ts:160 já devolve, mas os fakes de tests/gradebook/performance/relational-performance-v2.test.ts e dos testes de V5/V6 que respondem a essa consulta precisam incluir `assessment_names: {}`, ou o parse falhará.
3) Linha 319. ANTES: `COALESCE(f.rec_rr_mask, 0) AS rec_rr_mask,`. DEPOIS: `f.rec_rr_mask,`. O `?? 0` da linha 122 continua cobrindo o LEFT JOIN, como já faz para rec_nc_mask.
4) server/gradebook/application/settings/assessment-names-v1.ts:46-47. DEPOIS: `y.nomes_avaliacoes AS names, y.nomes_avaliacoes_versao::text AS version`.
5) Opcional, no Portal: server/student-portal/academic/academic-reader-v1.ts:53, admin/seal-source-batch-v1.ts:58 e publication/self-projection-reader-v1.ts:61 usam `COALESCE(to_jsonb(y)->'assessment_names', …)` sobre a view student_portal.academic_year_policy_v1, que já expõe `nomes_avaliacoes AS assessment_names` (migrations/student-portal/0012_granular_observations_names_v1.sql:7-10). Dá para trocar por `y.assessment_names` sem tocar a definição da view, inclusive o filtro de ano dela, que é a trava do ano atual e fica fora de escopo.
6) Validar com tests/gradebook/performance/parallel-visibility-848-sql.test.ts, tests/gradebook/performance/relational-performance-v2.test.ts, tests/gradebook/student-experience/observations-names-v1.test.ts e `npm run verify`.

**Ganho**

SQL mais direto, que deixa de serializar a linha inteira em JSON a cada leitura, e menos verificações mortas.

**Risco / cuidados da correção**

Muito baixo, porque as colunas são NOT NULL com default em produção (baseline). Os fakes de teste podem precisar devolver o campo.

<details><summary>Notas da verificação</summary>

Verificador: O resto de compatibilidade existe: as colunas nomes_avaliacoes e nomes_avaliacoes_versao são NOT NULL com default (migration 0009:20-21 e baseline.sql:25-26), e assessment-names-v1.ts:71-73 já grava nelas diretamente. Duas afirmações, porém, estão imprecisas. (1) `COALESCE(f.rec_rr_mask, 0)` (relational-performance-v2.ts:319) não está sobre uma coluna efetivamente NOT NULL no resultado: `f` vem de LEFT JOIN, então o NULL ocorre de fato quando não há linha em fechamento. O COALESCE é apenas redundante com o `?? 0` do JS (linha 122), não 'sem caso real'; tanto que rec_nc_mask, ao lado, não tem COALESCE. (2) O custo de `to_jsonb(y)` é desprezível, porque serializa uma única linha de ano_letivo por requisição. O ganho é de clareza, não de desempenho. A severidade baixa se mantém.

</details>

---

### ENX-047 · BAIXA · Preferências de visão: caminho de gravação sem transação que só o fake de teste usa, e conversão Object.entries/fromEntries redundante

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/settings/view-preferences-v1.ts:13-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/view-preferences-v1.ts#L13-L76) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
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

view-preferences-v1.ts:13-15 declara `transaction` como opcional (`transaction?<T>(…)`), e as linhas 72-76 escolhem entre `database.transaction(write)` e `write(database)`. Em produção o serviço sempre recebe o lazyGradebookDatabaseV1 injetado por withOfficialGradebookDatabaseV1, que tem `transaction` (lazy-gradebook-database-v1.ts:32). O único banco sem transação é o fake de tests/gradebook/settings/view-preferences-v1.test.ts:10-46. O ramo `await write(database)` executa INSERT, DELETE de poda (OFFSET 64) e SELECT como instruções independentes. Se a poda ou a releitura falharem, o INSERT já terá sido gravado e o serviço responde 'unavailable' (linhas 78-80). O tipo opcional esconde que a operação foi pensada como atômica, e os demais serviços do lote (assessment-names-v1.ts:32-33, year-reset-v1.ts:286-288) devolvem 'unavailable' quando falta transação, em vez de seguir sem ela. Além disso, `const entries = Object.entries(parsed.data.views)` (linha 53) só é usado em `JSON.stringify(Object.fromEntries(entries))` (linha 61), o que recria o mesmo objeto.

**Correção necessária (passo a passo, linha a linha)**

1) view-preferences-v1.ts:7-15: importar `type GradebookPostgresTransactionalPortV1` de '../../persistence/postgres/postgres-database-v1' e remover o tipo local `Database`. Linha 38: `export function createViewPreferencesServiceV1(database: GradebookPostgresTransactionalPortV1)`.
2) Linhas 72-76. DEPOIS: `const views = await database.transaction(write);`.
3) Remover a linha 53. Linha 61. ANTES: `[actorId, postgresJsonTextV1(JSON.stringify(Object.fromEntries(entries)))]`. DEPOIS: `[actorId, postgresJsonTextV1(JSON.stringify(parsed.data.views))]`.
4) server/gradebook/http/view-preferences-routes-v1.ts:15 e 67-69: trocar o import e o cast por `GradebookPostgresTransactionalPortV1`. ANTES: `createViewPreferencesServiceV1(env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1)`. DEPOIS: `createViewPreferencesServiceV1(env.GRADEBOOK_DATABASE as GradebookPostgresTransactionalPortV1)`. Sem essa troca, o typecheck falha.
5) tests/gradebook/settings/view-preferences-v1.test.ts:13: acrescentar ao objeto `port` o método `async transaction<T>(run: (db: typeof port) => Promise<T>) { return run(port); }`, ajustando a tipagem do fake conforme o tsc exigir.
6) Validar com `npx vitest run tests/gradebook/settings/view-preferences-v1.test.ts`, `npm run typecheck` e, antes da entrega, `npm run verify`.

**Ganho**

A atomicidade da gravação fica garantida pelo tipo, sai um ramo usado só por teste e o código fica mais curto.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: O ramo sem transação só existe para o fake de tests/gradebook/settings/view-preferences-v1.test.ts:10-46. Em produção o banco é o lazyGradebookDatabaseV1, que tem `transaction` (lazy-gradebook-database-v1.ts:32). A conversão Object.entries/fromEntries é redundante. A correção, porém, quebraria o typecheck: se o parâmetro passar a ser GradebookPostgresTransactionalPortV1, a rota view-preferences-routes-v1.ts:67-69 não pode 'continuar com o mesmo cast' `as GradebookPostgresWritePortV1`, porque esse tipo não tem `transaction`. O cast e o import da linha 15 precisam mudar. A justificativa também estava imprecisa: em autocommit, o DELETE de poda veria o INSERT do mesmo jeito. O que se perde sem transação é a atomicidade: o INSERT pode ser gravado e a poda falhar, e o serviço devolve 'unavailable' com os dados já alterados.

</details>

---

### ENX-048 · BAIXA · Rota de Desempenho: capacidades calculadas e descartadas, requisição validada duas vezes e status 413/415 convertido em 400

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/http/performance-routes-v1.ts:40-232`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L40-L232) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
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

defaultDependencies.authorizeRequest (performance-routes-v1.ts:50-59) calcula `capabilitiesForSession(session)` e devolve `{runtimeAuthorization, capabilities}`, mas o retorno é descartado na linha 220 (`await dependencies.authorizeRequest(request, env);`). authorizeGradebookRuntimeV1 já chama capabilitiesForSession internamente (server/gradebook/authorization-v1.ts:25), e os testes precisam fabricar esses campos inúteis (tests/gradebook/performance-http/performance-routes-v1.test.ts:18-23). Os cinco handlers (linhas 130-188) repetem o mesmo esqueleto: versão, safeParse, falha 400, execução com parsed.data. Cada serviço valida o mesmo payload outra vez: performance-analytics-v6.ts:559-560, performance-dashboard-v5.ts:104-105, performance-term-comparison-v4.ts:213-214, performance-analysis-v3.ts:263-264 e relational-performance-v2.ts:558-559. Por fim, as linhas 228-232 (`catch { return retiredGradebookRequestV1(null); }`) devolvem 400 mesmo quando readBoundedJson lança HttpError 413 (corpo grande) ou 415 (Content-Type errado) (security.ts:121-122), enquanto as outras rotas do Banco preservam `cause.status` (por exemplo, year-reset-routes-v1.ts:71).

**Correção necessária (passo a passo, linha a linha)**

1) Linhas 40-59, mantendo a compatibilidade dos fakes de teste com tipo de retorno `unknown`:
```
interface PerformanceRequestHandlerDependenciesV1 {
  authorizeRequest(request: Request, env: RuntimeEnv): Promise<unknown>;
}
const defaultDependencies: PerformanceRequestHandlerDependenciesV1 = {
  async authorizeRequest(request, env) {
    authorizeGradebookRuntimeV1(await requireAuth(request, env), ['desempenho']);
  },
};
```
Remover os imports das linhas 12-13 (PlatformCapability e capabilitiesForSession) e `type GradebookRuntimeAuthorizationV1` (linha 26). Se preferir `Promise<void>`, ajustar o fake em tests/gradebook/performance-http/performance-routes-v1.test.ts:20-22 para `async authorizeRequest() {}`, porque com `void` ele não compila.
2) Opcional (menos código, com mudança de comportamento): substituir os handlers das linhas 130-207 por uma tabela, já sem V3 e V4 se o achado 1 for aplicado:
```
const CURRENT_PERFORMANCE_SERVICES_V1 = { 2: createRelationalPerformanceV2, 5: createPerformanceDashboardV5, 6: createPerformanceAnalyticsV6 } as const;
async function handleCurrentPerformanceRequestV1(payload: unknown, env: RuntimeEnv) {
  const version = payload !== null && typeof payload === 'object' && 'transportVersion' in payload ? payload.transportVersion : null;
  if (version !== 2 && version !== 5 && version !== 6) return null;
  return executeCurrentPerformanceReadV1(version, env, (db) => CURRENT_PERFORMANCE_SERVICES_V1[version](db).execute(payload));
}
```
Remover os imports de schema (linhas 1, 3, 5, 7 e 9) e currentPerformanceFailureV1/hasCurrentPerformanceVersionV1, se ficarem sem uso. O serviço continua devolvendo 'invalid-request', convertido em 400 pela linha 105. Consequência: com o banco indisponível, uma requisição inválida passa a devolver 503. Por isso, atualizar tests/gradebook/performance-http/performance-routes-v1.test.ts:110-117 para fornecer um GRADEBOOK_DATABASE fake com `transaction`, ou para esperar 503. Se não quiser essa mudança, aplicar só os passos 1 e 3: o parse duplo custa pouco.
3) Linhas 228-232. DEPOIS: `} catch (cause) { return noStoreResponseV1(null, cause instanceof HttpError ? cause.status : 400); }`, importando `noStoreResponseV1` de '../../http/security'. tests/gradebook/http/legacy-retirement-1079.test.ts:137 já aceita `[400, 413]` e não precisa mudar.
4) Validar com `npx vitest run tests/gradebook/performance-http/performance-routes-v1.test.ts`, tests/gradebook/http/legacy-retirement-1079.test.ts e `npm run typecheck` (os testes entram em tsconfig.server.json). Antes da entrega, `npm run verify`.

**Ganho**

Cerca de 70 linhas a menos, um parse zod a menos por requisição de Desempenho, uma interface de teste mais simples e status HTTP coerente com as demais rotas.

**Risco / cuidados da correção**

Baixo. Com o banco indisponível, uma requisição inválida passa a devolver 503 em vez de 400, efeito irrelevante.

<details><summary>Notas da verificação</summary>

Verificador: Os fatos se confirmam: o retorno de authorizeRequest é ignorado (linha 220), o payload é validado na rota e de novo em cada serviço, e as linhas 228-232 transformam 413/415 em 400. A correção, porém, tem dois erros. (1) Ela afirma que os fakes de teste continuam compatíveis com `Promise<void>`. Testei com tsc --strict: uma função que retorna `Promise<{…}>` não pode ser atribuída a `() => Promise<void>` (TS2322). Como tsconfig.server.json inclui `tests`, o fake de performance-routes-v1.test.ts:18-23 quebraria o typecheck. (2) Com o passo 2, uma requisição inválida sem banco passa a receber 503, e o teste performance-routes-v1.test.ts:110-117, que espera 400 'invalid-request' sem GRADEBOOK_DATABASE, quebraria; a correção não menciona isso. O passo 4 também erra ao dizer que existe um teste que espera 400 para corpo grande: legacy-retirement-1079.test.ts:137 já aceita `[400, 413]`.

</details>

---
