# Desempenho e rapidez

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 49 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 12 · BAIXA: 37 · INFO: 0

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [DES-001](05-desempenho.md#des-001--média--pino-da-aprovação-automática-reescreve-todas-as-linhas-a-cada-captura-665-mil-updates-em-356-linhas) | MÉDIA | Pino da aprovação automática reescreve todas as linhas a cada captura (≈665 mil UPDATEs em 356 linhas) | [`migrations/student-portal/0022_shift_policy_v1.sql:38-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0022_shift_policy_v1.sql#L38-L61) |
| [DES-002](05-desempenho.md#des-002--média--retirada-de-pareamentos-abandonados-roda-como-consulta-extra-em-toda-requisição-do-coletor-com-justificativa-obsoleta-e-duplicando-o-pg_cron) | MÉDIA | Retirada de pareamentos abandonados roda como consulta extra em toda requisição do coletor, com justificativa obsoleta e duplicando o pg_cron | [`server/collector/runtime-v1.ts:71-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/runtime-v1.ts#L71-L116) |
| [DES-003](05-desempenho.md#des-003--média--rotas-anônimas-do-coletor-abrem-conexão-no-banco-e-executam-um-cte-de-escrita-a-cada-chamada-sem-cota-e-em-duplicidade-com-o-pg_cron) | MÉDIA | Rotas anônimas do Coletor abrem conexão no banco e executam um CTE de escrita a cada chamada, sem cota e em duplicidade com o pg_cron | [`server/collector/runtime-v1.ts:112-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/runtime-v1.ts#L112-L116) |
| [DES-004](05-desempenho.md#des-004--média--ao-concluir-a-gravação-de-foto-publica-tudo-de-novo-e-relê-payload-e-storage-o-que-cria-um-ponto-de-falha-extra) | MÉDIA | Ao concluir, a gravação de foto publica tudo de novo e relê payload e Storage, o que cria um ponto de falha extra | [`server/student-photos/runtime-service-v1.ts:94-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/runtime-service-v1.ts#L94-L111) |
| [DES-005](05-desempenho.md#des-005--média--a-leitura-da-foto-busca-os-bytes-no-supabase-storage-com-a-transação-do-postgres-aberta) | MÉDIA | A leitura da foto busca os bytes no Supabase Storage com a transação do Postgres aberta | [`server/student-portal/photos/read-v1.ts:89-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/photos/read-v1.ts#L89-L118) |
| [DES-006](05-desempenho.md#des-006--média--leitura-da-foto-do-aluno-busca-os-bytes-no-storage-com-a-transação-do-postgresql-aberta) | MÉDIA | Leitura da foto do aluno busca os bytes no Storage com a transação do PostgreSQL aberta | [`server/student-portal/photos/read-v1.ts:95-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/photos/read-v1.ts#L95-L118) |
| [DES-007](05-desempenho.md#des-007--média--get-apistudentme-relê-conta-elegibilidade-política-e-relógio-que-a-autenticação-acabou-de-ler-na-mesma-transação) | MÉDIA | GET /api/student/me relê conta, elegibilidade, política e relógio que a autenticação acabou de ler na mesma transação | [`server/student-portal/publication/self-projection-reader-v1.ts:30-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/self-projection-reader-v1.ts#L30-L58) |
| [DES-008](05-desempenho.md#des-008--média--conciliação-percorre-todas-as-páginas-da-lista-e-filtra-as-pendências-no-navegador-muitas-requisições-pesadas-por-carga-e-regra-de-pendente-duplicada-entre-cliente-e-sql) | MÉDIA | Conciliação percorre todas as páginas da lista e filtra as pendências no navegador: muitas requisições pesadas por carga e regra de 'pendente' duplicada entre cliente e SQL | [`src/features/student-portal-admin/accounts/reconciliation-list-read-v1.ts:20-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/reconciliation-list-read-v1.ts#L20-L37) |
| [DES-009](05-desempenho.md#des-009--média--estilos-da-visão-geral-área-inicial-do-painel-do-aluno-não-vêm-com-o-chunk-dela-tela-sem-estilo-até-o-pré-carregamento-ocioso) | MÉDIA | Estilos da Visão geral (área inicial do Painel do Aluno) não vêm com o chunk dela: tela sem estilo até o pré-carregamento ocioso | [`src/features/student-portal-admin/overview/student-overview-v1.tsx:1-14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/student-overview-v1.tsx#L1-L14) |
| [DES-010](05-desempenho.md#des-010--média--editores-de-calendário-e-horários-consultam-a-api-ao-abrir-políticas-mesmo-sem-visitar-a-aba-e-o-calendário-faz-duas-consultas-em-série) | MÉDIA | Editores de calendário e horários consultam a API ao abrir Políticas mesmo sem visitar a aba, e o calendário faz duas consultas em série | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:439-488`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L439-L488) |
| [DES-011](05-desempenho.md#des-011--média--horário-re-renderiza-a-semana-inteira-a-cada-segundo-e-a-cada-touchmove-recalculando-linhas-nomes-oficiais-e-estilos) | MÉDIA | Horário re-renderiza a semana inteira a cada segundo e a cada touchmove, recalculando linhas, nomes oficiais e estilos | [`src/features/student-portal/redesign/schedule-page-v3.tsx:1027-1108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L1027-L1108) |
| [DES-012](05-desempenho.md#des-012--média--página-saúde-abre-um-segundo-leitor-de-identidade-apime-além-do-que-o-centro-já-mantém) | MÉDIA | Página Saúde abre um segundo leitor de identidade (/api/me) além do que o Centro já mantém | [`src/platform/system-health-page-v1.tsx:478-505`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L478-L505) |
| [DES-013](05-desempenho.md#des-013--baixa--lifecycle_snapshotdata_version-nunca-é-lida-e-força-update-de-todas-as-contas-a-cada-sincronização-da-relação) | BAIXA | lifecycle_snapshot.data_version nunca é lida e força UPDATE de todas as contas a cada sincronização da Relação | [`migrations/student-portal/0019_remove_legacy_projection_v1.sql:114-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0019_remove_legacy_projection_v1.sql#L114-L118) |
| [DES-014](05-desempenho.md#des-014--baixa--server_time-é-calculado-e-descartado-enquanto-status-e-acquirelease-fazem-outra-consulta-para-obter-o-mesmo-relógio-e-o-live) | BAIXA | server_time é calculado e descartado, enquanto status() e acquireLease fazem outra consulta para obter o mesmo relógio e o 'live' | [`server/attendance/service-v2.ts:716-720`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L716-L720) |
| [DES-015](05-desempenho.md#des-015--baixa--heartbeat-lease-e-release-pegam-o-lock-exclusivo-do-ano-o-mesmo-das-importações-de-notas-sem-registrar-escrita-para-o-reset) | BAIXA | heartbeat, lease e release pegam o lock EXCLUSIVO do ano (o mesmo das importações de notas) sem registrar escrita para o reset | [`server/attendance/service-v2.ts:2317-2320`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2317-L2320) |
| [DES-016](05-desempenho.md#des-016--baixa--conexão-curta-ao-postgres-e-cache-em-voo-duplicados-em-três-módulos-grupos-abre-de-2-a-4-conexões-em-sequência-por-pedido) | BAIXA | Conexão curta ao Postgres e cache 'em voo' duplicados em três módulos; Grupos abre de 2 a 4 conexões em sequência por pedido | [`server/auth/access-grants-v1.ts:58-75`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/access-grants-v1.ts#L58-L75) |
| [DES-017](05-desempenho.md#des-017--baixa--fechar-ou-reabrir-o-conselho-registra-mudança-acadêmica-com-escopo-vazio-e-força-a-preparação-completa-do-portal-para-o-ano-inteiro) | BAIXA | Fechar ou reabrir o Conselho registra mudança acadêmica com escopo vazio e força a preparação completa do Portal para o ano inteiro | [`server/gradebook/application/council/relational-council-v3.ts:833-843`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L833-L843) |
| [DES-018](05-desempenho.md#des-018--baixa--importação-da-relação-faz-um-select-por-aluno-e-um-por-turma-embora-a-prévia-já-tenha-lido-todos-sob-o-mesmo-lock) | BAIXA | Importação da Relação faz um SELECT por aluno e um por turma, embora a prévia já tenha lido todos sob o mesmo lock | [`server/gradebook/application/import/relational-import-writer.ts:464-477`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L464-L477) |
| [DES-019](05-desempenho.md#des-019--baixa--curinga-em-procvcorresp-recompila-a-expressão-regular-a-cada-linha-e-usa-regex-com-retrocesso-risco-de-travar-o-worker) | BAIXA | Curinga em PROCV/CORRESP recompila a expressão regular a cada linha e usa regex com retrocesso (risco de travar o Worker) | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:158-171`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L158-L171) |
| [DES-020](05-desempenho.md#des-020--baixa--a-mesma-parte-do-zip-é-descompactada-e-passa-pelo-crc-várias-vezes-em-cada-atualização-de-vínculos-workbookbin-até-4-vezes-cada-sheet-2-vezes) | BAIXA | A mesma parte do ZIP é descompactada e passa pelo CRC várias vezes em cada atualização de vínculos (workbook.bin até 4 vezes, cada sheet 2 vezes) | [`server/gradebook/onedrive-sync/links/zip-package-v1.ts:118-127`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/zip-package-v1.ts#L118-L127) |
| [DES-021](05-desempenho.md#des-021--baixa--cópia-da-relação-numa-pasta-de-planilhas-ignored-é-baixada-e-lida-de-novo-a-cada-conferência-mesmo-sem-mudança) | BAIXA | Cópia da Relação numa pasta de planilhas ('ignored') é baixada e lida de novo a cada conferência, mesmo sem mudança | [`server/gradebook/onedrive-sync/sync-rules-v1.ts:305-315`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-rules-v1.ts#L305-L315) |
| [DES-022](05-desempenho.md#des-022--baixa--operação-list-de-grupos-consulta-candeletegroupsv1-graph-paginado-só-depois-de-montar-todos-os-grupos) | BAIXA | Operação 'list' de Grupos consulta `canDeleteGroupsV1` (Graph paginado) só depois de montar todos os grupos | [`server/platform/groups/groups-http-v1.ts:172-194`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L172-L194) |
| [DES-023](05-desempenho.md#des-023--baixa--decisões-individuais-da-conciliação-publicam-relation-para-todos-os-alunos-do-ano-captura-completa-e-evento-ao-vivo-para-todo-o-portal) | BAIXA | Decisões individuais da Conciliação publicam 'relation' para todos os alunos do ano: captura completa e evento ao vivo para todo o Portal | [`server/student-identity/reconciliation/storage-v1.ts:136-152`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/storage-v1.ts#L136-L152) |
| [DES-024](05-desempenho.md#des-024--baixa--state-do-catálogo-de-fotos-abre-2-ou-3-transações-e-open-chama-state-duas-vezes) | BAIXA | state() do catálogo de fotos abre 2 ou 3 transações e open() chama state() duas vezes | [`server/student-photos/catalog-repository-v1.ts:131-163`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/catalog-repository-v1.ts#L131-L163) |
| [DES-025](05-desempenho.md#des-025--baixa--timeouts-de-transação-aplicados-com-2-ou-3-round-trips-extras-nas-camadas-de-escrita-e-guarda-de-fotos) | BAIXA | Timeouts de transação aplicados com 2 ou 3 round trips extras nas camadas de escrita e guarda de fotos | [`server/student-photos/write-guard-v1.ts:34-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-guard-v1.ts#L34-L41) |
| [DES-026](05-desempenho.md#des-026--baixa--admin_account_fields_v2-consulta-a-view-account_birth_v1-3-vezes-por-conta-e-password_credential-2-vezes) | BAIXA | ADMIN_ACCOUNT_FIELDS_V2 consulta a view account_birth_v1 3 vezes por conta e password_credential 2 vezes | [`server/student-portal/admin/account-read-context-v2.ts:15-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/account-read-context-v2.ts#L15-L37) |
| [DES-027](05-desempenho.md#des-027--baixa--readauditv1-serializa-a-linha-inteira-to_jsonbe-para-ler-detail_json-compatibilidade-com-o-catálogo-anterior-à-0023-já-aplicada) | BAIXA | readAuditV1 serializa a linha inteira (to_jsonb(e)) para ler detail_json, compatibilidade com o catálogo anterior à 0023, já aplicada | [`server/student-portal/admin/queries-v1.ts:238-244`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L238-L244) |
| [DES-028](05-desempenho.md#des-028--baixa--revogação-de-sessões-por-turmaescola-faz-várias-consultas-por-conta-n1-sob-a-trava-exclusiva-do-ano) | BAIXA | Revogação de sessões por turma/escola faz várias consultas por conta (N+1) sob a trava exclusiva do ano | [`server/student-portal/auth/session-service-v1.ts:149-170`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L149-L170) |
| [DES-029](05-desempenho.md#des-029--baixa--me-e-status-recalculam-conta-elegibilidade-e-política-que-withsession-acabou-de-calcular-no-mesmo-snapshot) | BAIXA | /me e /status recalculam conta, elegibilidade e política que withSession acabou de calcular no mesmo snapshot | [`server/student-portal/composition/self-v1.ts:274-338`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/self-v1.ts#L274-L338) |
| [DES-030](05-desempenho.md#des-030--baixa--compareandsetaccount-faz-um-select-redundante-antes-do-update-condicional-e-lockaccounts-trava-uma-conta-por-round-trip) | BAIXA | compareAndSetAccount faz um SELECT redundante antes do UPDATE condicional, e lockAccounts trava uma conta por round-trip | [`server/student-portal/persistence/postgres-persistence-v1.ts:255-342`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L255-L342) |
| [DES-031](05-desempenho.md#des-031--baixa--self-recalcula-a-mesma-projeção-acadêmica-para-cada-período-e-reparsea-a-política-para-cada-disciplinaperíodo) | BAIXA | Self recalcula a mesma projeção acadêmica para cada período e reparsea a política para cada disciplina×período | [`server/student-portal/publication/scoped-self-v2.ts:96-150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/scoped-self-v2.ts#L96-L150) |
| [DES-032](05-desempenho.md#des-032--baixa--validador-do-transporte-v9-reserializa-o-pacote-inteiro-só-para-medir-bytes-já-conhecidos-o-cliente-valida-duas-vezes-e-serializa-três) | BAIXA | Validador do transporte V9 reserializa o pacote inteiro só para medir bytes já conhecidos; o cliente valida duas vezes e serializa três | [`shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:562-586`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-persistence-transport-v9.ts#L562-L586) |
| [DES-033](05-desempenho.md#des-033--baixa--formatador-pt-br-em-cache-sem-uso-em-produção-enquanto-cappedhealthcountv1-e-painéis-recriam-intl-a-cada-chamada-tipos-exportados-sem-consumidor) | BAIXA | Formatador pt-BR em cache sem uso em produção enquanto cappedHealthCountV1 e painéis recriam Intl a cada chamada; tipos exportados sem consumidor | [`shared/locale-format-v1.ts:26-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/locale-format-v1.ts#L26-L29) |
| [DES-034](05-desempenho.md#des-034--baixa--ordenação-da-auditoria-recalcula-where-a-cada-comparação-e-usa-localecompare-com-opções-cerca-de-18-mais-lento-contra-a-convenção-do-projeto) | BAIXA | Ordenação da Auditoria recalcula where() a cada comparação e usa localeCompare com opções (cerca de 18× mais lento), contra a convenção do projeto | [`src/features/gradebook/audit-workspace/relational-current-audit-page-v2.tsx:131-138`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/audit-workspace/relational-current-audit-page-v2.tsx#L131-L138) |
| [DES-035](05-desempenho.md#des-035--baixa--regras-de-auditoria-auditworkbookv1-executadas-duas-vezes-para-cada-planilha) | BAIXA | Regras de auditoria (auditWorkbookV1) executadas duas vezes para cada planilha | [`src/features/gradebook/import/import-diagnostics-v1.ts:653-654`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L653-L654) |
| [DES-036](05-desempenho.md#des-036--baixa--pedido-da-auditoria-envia-diagnósticos-técnicos-e-textos-que-o-servidor-descarta) | BAIXA | Pedido da Auditoria envia diagnósticos técnicos e textos que o servidor descarta | [`src/features/gradebook/import/import-diagnostics-v1.ts:730-757`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L730-L757) |
| [DES-037](05-desempenho.md#des-037--baixa--leitor-rápido-lê-a-planilha-duas-vezes-a-mais-quando-o-arquivo-não-é-xlsb-sondagem--leitura-parcial-descartada--leitura-completa) | BAIXA | Leitor rápido lê a planilha duas vezes a mais quando o arquivo não é .xlsb (sondagem + leitura parcial descartada + leitura completa) | [`src/features/gradebook/import/workbook-fast-read-v1.ts:232-252`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-fast-read-v1.ts#L232-L252) |
| [DES-038](05-desempenho.md#des-038--baixa--catálogo-de-turmas-da-conciliação-é-relido-a-cada-busca-e-a-cada-troca-de-turma) | BAIXA | Catálogo de turmas da Conciliação é relido a cada busca e a cada troca de turma | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:297-325`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L297-L325) |
| [DES-039](05-desempenho.md#des-039--baixa--consulta-shifts-read-duplicada-quando-um-turno-está-selecionado-nas-políticas) | BAIXA | Consulta 'shifts-read' duplicada quando um turno está selecionado nas Políticas | [`src/features/student-portal-admin/settings/policy-scope-tabs-v1.tsx:31-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/policy-scope-tabs-v1.tsx#L31-L48) |
| [DES-040](05-desempenho.md#des-040--baixa--retrycountdownv1-continua-re-renderizando-a-cada-segundo-depois-que-o-bloqueio-termina-na-etapa-do-qr) | BAIXA | RetryCountdownV1 continua re-renderizando a cada segundo depois que o bloqueio termina, na etapa do QR | [`src/features/student-portal/auth/student-auth-v1.tsx:246-254`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L246-L254) |
| [DES-041](05-desempenho.md#des-041--baixa--entrada-do-portal-faz-apistudentsession-e-apistudentme-em-série-uma-ida-e-volta-a-mais-até-mostrar-as-notas) | BAIXA | Entrada do Portal faz /api/student/session e /api/student/me em série: uma ida e volta a mais até mostrar as notas | [`src/features/student-portal/auth/student-session-v1.ts:115-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-session-v1.ts#L115-L131) |
| [DES-042](05-desempenho.md#des-042--baixa--css-de-frequência-horário-e-ocorrências-vai-no-pacote-inicial-embora-as-páginas-sejam-carregadas-sob-demanda) | BAIXA | CSS de Frequência, Horário e Ocorrências vai no pacote inicial, embora as páginas sejam carregadas sob demanda | [`src/features/student-portal/redesign/redesign-v3.css:653-1923`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L653-L1923) |
| [DES-043](05-desempenho.md#des-043--baixa--stylescss-do-portal-importa-css-de-6-componentes-heroui-que-o-portal-nunca-renderiza) | BAIXA | styles.css do Portal importa CSS de 6 componentes HeroUI que o Portal nunca renderiza | [`src/features/student-portal/shared/styles.css:8-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shared/styles.css#L8-L29) |
| [DES-044](05-desempenho.md#des-044--baixa--animações-infinitas-de-propriedades-não-compostas-background-position-color-filter-d-mantêm-a-página-repintando-no-celular) | BAIXA | Animações infinitas de propriedades não compostas (background-position, color, filter, d) mantêm a página repintando no celular | [`src/features/student-portal/workspace/student-workspace-v1.css:1175-1251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1175-L1251) |
| [DES-045](05-desempenho.md#des-045--baixa--saúde-do-sistema-cria-uma-segunda-leitura-de-apime-em-vez-de-usar-a-identidade-que-o-app-já-mantém) | BAIXA | Saúde do Sistema cria uma segunda leitura de /api/me em vez de usar a identidade que o App já mantém | [`src/platform/platform-identity-v1.ts:109-158`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/platform-identity-v1.ts#L109-L158) |
| [DES-046](05-desempenho.md#des-046--baixa--endereço-desconhecido-do-portal-página-404-lê-sessão-todas-as-notas-me-e-avisos-sem-necessidade) | BAIXA | Endereço desconhecido do Portal (página 404) lê sessão, todas as notas (/me) e avisos sem necessidade | [`src/student-portal/app.tsx:207-240`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/app.tsx#L207-L240) |
| [DES-047](05-desempenho.md#des-047--baixa--function-execute-1128-recria-pglite-e-a-cadeia-de-migrations-em-cada-um-dos-16-testes-clonar-uma-base-pronta-corta-a-maior-parte-do-custo) | BAIXA | function-execute-1128 recria PGlite e a cadeia de migrations em cada um dos 16 testes; clonar uma base pronta corta a maior parte do custo | [`tests/gradebook/relational-schema/function-execute-1128.test.ts:50-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/relational-schema/function-execute-1128.test.ts#L50-L98) |
| [DES-048](05-desempenho.md#des-048--baixa--testes-puramente-de-servidor-rodam-no-ambiente-jsdom-por-falta-de-vitest-environment-node) | BAIXA | Testes puramente de servidor rodam no ambiente jsdom por falta de @vitest-environment node | [`tests/routes.test.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/routes.test.ts#L1) |
| [DES-049](05-desempenho.md#des-049--baixa--ação-folders-lista-os-mesmos-filhos-da-pasta-duas-vezes-na-graph-e-resolve-o-driveid-a-cada-clique) | BAIXA | Ação 'folders' lista os mesmos filhos da pasta duas vezes na Graph e resolve o driveId a cada clique | [`workers/notas-onedrive-sync/index.ts:308-323`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L308-L323) |

## Achados

### DES-001 · MÉDIA · Pino da aprovação automática reescreve todas as linhas a cada captura (≈665 mil UPDATEs em 356 linhas)

| Campo | Valor |
|---|---|
| Local | [`migrations/student-portal/0022_shift_policy_v1.sql:38-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0022_shift_policy_v1.sql#L38-L61) |
| Categoria | performance |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C04 |
| Outros locais | [`migrations/student-portal/0008_atomic_publication_v2.sql:112-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0008_atomic_publication_v2.sql#L112-L133)<br>[`migrations/student-portal/0008_atomic_publication_v2.sql:172-182`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0008_atomic_publication_v2.sql#L172-L182)<br>[`migrations/student-portal/0010_incremental_publication_v3.sql:131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0010_incremental_publication_v3.sql#L131)<br>[`migrations/student-portal/0034_publication_work_mem_v1.sql:11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0034_publication_work_mem_v1.sql#L11)<br>[`server/student-portal/publication/scoped-source-v2.ts:50-66`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/scoped-source-v2.ts#L50-L66)<br>[`server/student-portal/admin/customizations-read-v1.ts:112-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/customizations-read-v1.ts#L112-L117)<br>[`server/student-portal/admin/customizations-read-v1.ts:185-186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/customizations-read-v1.ts#L185-L186)<br>[`docs/infra/supabase-current-baseline-v1/baseline.sql:1874-1897`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1/baseline.sql#L1874-L1897) |

**Evidência**

`````sql
0022_shift_policy_v1.sql:41-42: `INSERT INTO student_portal.publication_auto_approval_v2(academic_year,student_id,class_id,generation,revision)
  SELECT 2026,s.student_id,s.class_id,h.generation,h.revision`; :46-48: `CROSS JOIN LATERAL (SELECT DISTINCT ON(student_id) student_id,class_id,payload_json FROM student_portal.publication_source_v2 WHERE academic_year=2026 AND generation=h.generation AND revision<=h.revision ...)`; :58-59: `ON CONFLICT(academic_year,student_id) DO UPDATE SET class_id=EXCLUDED.class_id,
    generation=EXCLUDED.generation,revision=EXCLUDED.revision;` (sem WHERE). A função é chamada em toda captura (0010_incremental_publication_v3.sql:131 `PERFORM student_portal.pin_publication_auto_approval_v2();`), e a captura roda no trigger diferido de academic_revision a cada escrita acadêmica (0008:168-171). Snapshot de produção: publication_auto_approval_v2 tem 356 linhas e 665.610 UPDATEs (~1.870 por linha); publication_source_head_v2 tem 1.794 UPDATEs e publication_preparation_metrics_v3 tem 1.792, ou seja, cerca de 1.792 capturas × 356 ≈ 638 mil.
`````

**Problema**

O pino grava a revisão do HEAD (h.revision), que muda a cada captura. Por isso o ON CONFLICT reescreve todos os alunos com atualização automática ligada em cada escrita acadêmica, mesmo quando a edição do aluno não mudou. Do pino, a leitura só usa uma coisa: a escolha da edição, que é a última fonte com revision <= alvo (server/student-portal/publication/scoped-source-v2.ts:60-66, via GREATEST(..., automatic.revision, ...)). Um pino mais antigo, porém >= a última fonte do aluno, escolhe exatamente a mesma edição. Além disso, a cada execução a função varre todas as fontes da geração (13.198 linhas, 76 MB, a maior tabela do banco) e destosta o payload_json de cada aluno só para ler `bindings`. Resultado: WAL, tuplas mortas e CPU gastos em toda importação ou lançamento de notas.

**Correção necessária (passo a passo, linha a linha)**

1) Criar migrations/student-portal/0036_auto_approval_pin_changed_only_v1.sql com CREATE OR REPLACE FUNCTION student_portal.pin_publication_auto_approval_v2(), copiando o corpo da 0022:38-61 e alterando só o ON CONFLICT. ANTES (0022:58-59):
  ON CONFLICT(academic_year,student_id) DO UPDATE SET class_id=EXCLUDED.class_id,
    generation=EXCLUDED.generation,revision=EXCLUDED.revision;
DEPOIS:
  ON CONFLICT(academic_year,student_id) DO UPDATE SET class_id=EXCLUDED.class_id,
    generation=EXCLUDED.generation,revision=EXCLUDED.revision
  WHERE publication_auto_approval_v2.class_id IS DISTINCT FROM EXCLUDED.class_id
     OR publication_auto_approval_v2.generation IS DISTINCT FROM EXCLUDED.generation
     OR EXISTS (SELECT 1 FROM student_portal.publication_source_v2 p
          WHERE p.academic_year=2026 AND p.student_id=EXCLUDED.student_id
            AND p.generation=EXCLUDED.generation AND p.revision>publication_auto_approval_v2.revision);
O EXISTS usa a PK (academic_year,student_id,generation,revision). 2) IMPORTANTE: CREATE OR REPLACE sem cláusulas SET apaga o `work_mem` aplicado pela 0034_publication_work_mem_v1.sql:11, então é preciso declarar `SECURITY DEFINER SET search_path=pg_catalog SET work_mem='16MB'` no cabeçalho. 3) Opcional, na mesma migration: trocar o filtro sobre payload_json (0022:55-56, `jsonb_array_length(s.payload_json->'bindings')=1` e status) por um join em student_portal.academic_binding_v1, evitando destostar payloads; se fizer isso, conferir equivalência com o filtro atual, inclusive status 1, 2 e 7. 4) Conferir que prune_publication_source_v1 (0026) continua mantendo a edição alcançada pelo pino. Ele mantém, porque a edição alcançada é a mesma 'última fonte <= pino'. 5) Testes: rodar tests/student-portal/admin/import-auto-update.postgres.ts, atomic-publication-v2.postgres.ts e production-concurrency-v3.postgres.ts, e acrescentar uma regressão: com o autoUpdate ligado, duas capturas seguidas que mudam a nota de um único aluno só podem alterar (xmin) as linhas de pino dos alunos que ganharam fonte nova, e readScopedSourcesV2 deve devolver o mesmo edition_revision/payload_json de antes para todos os outros. 6) Em produção, comparar pg_stat_user_tables.n_tup_upd de publication_auto_approval_v2 antes e depois de uma importação.

**Ganho**

Elimina centenas de milhares de UPDATEs por mês e a reescrita de cerca de 356 linhas a cada escrita acadêmica: menos WAL, menos bloat/autovacuum e uma captura mais curta dentro do commit das importações. Com o passo opcional, também deixa de destostar centenas de payloads por captura.

**Risco / cuidados da correção**

Depois que o autoUpdate é desligado, a revisão-alvo (target_revision) passa a ser o HEAD de quando a fonte do aluno mudou pela última vez, e não o HEAD da última captura. A edição exibida é a mesma, mas o texto da revisão entra no digest publicationVersion (scoped-self-v2.ts:278) e na flag 'customized' (customizations-read-v1.ts:112-117). Pode haver uma troca única de ETag; validar a tela de personalizações com os testes existentes.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei no commit atual. A 0022:38-61 é o corpo vigente: é igual ao da baseline de produção (docs/infra/supabase-current-baseline-v1/baseline.sql:1874-1896), e a 0034:11 só acrescentou work_mem. O pino grava h.revision (0022:42), e o ON CONFLICT das linhas 58-59 não tem WHERE. A função roda em toda captura (0010:131), dentro do trigger diferido de academic_revision (0008:168-171), e em toda mudança de autoUpdate (0008:172-182). As leituras só usam o pino como piso de GREATEST, seguido de 'última fonte com revision <= alvo' (scoped-source-v2.ts:59-67; customizations-read-v1.ts:112-117 e 185-186). A poda (0026:35-45) usa o mesmo critério. Por isso, um pino igual à última fonte do aluno escolhe exatamente a mesma edição. As proporções do snapshot confirmam a reescrita total: 665.610 UPDATEs / 1.792 capturas ≈ 371 por captura, para 356 linhas. A correção está certa: a cláusula WHERE com EXISTS usa a PK, e a observação de que CREATE OR REPLACE sem SET apaga o proconfig (o work_mem da 0034) procede. O fix_risk também é real: o flag 'customized' compara textos de revisão, não edições (customizations-read-v1.ts:167-171), então itens podem passar a aparecer como personalizados mesmo com edição idêntica. Isso deve ser validado na tela. Os testes atuais de shift-policies-v1.test.ts:319-328 continuam passando, porque o aluno que muda de fonte recebe pino = head. Só não se deve acrescentar a nova migration à lista de shift-policies-v1.test.ts:52-58, cuja asserção da linha 155 espera proconfig=['search_path=pg_catalog']. A severidade média é justa: são centenas de UPDATEs dentro do commit de cada escrita acadêmica.

</details>

---

### DES-002 · MÉDIA · Retirada de pareamentos abandonados roda como consulta extra em toda requisição do coletor, com justificativa obsoleta e duplicando o pg_cron

| Campo | Valor |
|---|---|
| Local | [`server/collector/runtime-v1.ts:71-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/runtime-v1.ts#L71-L116) |
| Categoria | performance |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C09, X4, C03 |
| Outros locais | [`server/collector/pairing-store-v1.ts:189-239`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/pairing-store-v1.ts#L189-L239)<br>[`server/collector/routes-v1.ts:517-521`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L517-L521)<br>[`migrations/collector/0016_scheduled_retention_session_v2.sql:8-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0016_scheduled_retention_session_v2.sql#L8-L74) |

**Evidência**

`````ts
runtime-v1.ts:74-77 "Retiring abandoned pairings stays on every request (it revokes credentials). The retention cleanup runs only on the pairing pages: the database job collector-frequency-retention-v2 (pg_cron, every 15 min) does the same everywhere else."
runtime-v1.ts:112-116
    stage = 'pairing-cleanup';
    const pairings = new CollectorPairingStoreV1(db);
    // Security first: an abandoned pairing loses its credentials on the very next request.
    await pairings.retireExpiredUnclaimed();
    if (options.pairingRoute === true) await pairings.purgeFinished();

migrations/collector/0016_scheduled_retention_session_v2.sql:8-16: cron '*/15 * * * *' com o mesmo CTE `expired ... WHERE expires_at<=now() AND claimed_at IS NULL ... FOR UPDATE SKIP LOCKED`, mais challenge_cleanup, pairing_cleanup e budget_cleanup.
authorization-store-v1.ts:29 e :80: a autorização exige `p.state='completed' AND p.claimed_at IS NOT NULL`.
pairing-store-v1.ts:181: claim exige `p.expires_at>clock_timestamp()`.
db-snapshot: collector_auth.pairings com 5 linhas vivas e seq_scan de 12,9 milhões.
`````

**Problema**

createCollectorRuntimeV1 executa `await pairings.retireExpiredUnclaimed()` (runtime-v1.ts:115) em toda requisição do coletor: lease, heartbeat, collect, challenge, access, config, pareamento. O comentário das linhas 74 e 114 justifica a escolha porque a limpeza 'revoga credenciais' ('an abandoned pairing loses its credentials on the very next request'). Desde a autorização em um clique (migrations/collector/0015 e 0018, 17/11/2026) não existe mais credencial Microsoft guardada: 0018 removeu oauth_grants.encrypted_refresh. O dispositivo de um pareamento expirado e não reivindicado não consegue se autorizar. O snapshot fora da revogação exige `p.claimed_at IS NOT NULL` (authorization-store-v1.ts:29), consumeAndAuthorize também (:80), e claim exige `p.expires_at>clock_timestamp()` (pairing-store-v1.ts:181). O teste routes-v1.test.ts:513 confirma que 'an unclaimed device ... cannot access'. A mesma CTE roda no job pg_cron collector-frequency-retention-v2 a cada 15 min (migrations/collector/0016_scheduled_retention_session_v2.sql:12-37, job 1 no snapshot). No caso comum a CTE não seleciona nenhuma linha e não escreve nada (pairings tem só 45 updates acumulados). O desperdício é uma instrução e um round trip a mais por requisição (cerca de 31 mil por dia, pela estimativa do próprio comentário da linha 72), e parte dos 12,9 milhões de seq scans de collector_auth.pairings. Já purgeFinished (pairing-store-v1.ts:215-239), nas rotas de pareamento, repete challenge_cleanup, pairing_cleanup e budget_cleanup do mesmo job, faz uma consulta extra de has_table_privilege e engole erro com `.catch(() => undefined)` (230). Efeito colateral a considerar: hoje essa limpeza é a primeira consulta da requisição (o driver postgres.js só conecta na primeira consulta). Com o banco indisponível, createCollectorRuntimeV1 devolve null, e a rota responde 503 ACCESS_NOT_CONFIGURED com log 'collector_runtime_unavailable' (runtime-v1.ts:130-133). Ao remover a limpeza, a primeira consulta passa para os handlers, onde uma falha de banco hoje vira 400 INVALID_ACCESS_REQUEST ou 403 ACCESS_REQUIRED sem log (índice 2).

**Correção necessária (passo a passo, linha a linha)**

Pré-requisito: aplicar no mesmo PR, ou antes, a classificação de falhas de banco como 'unavailable' (índice 2). Sem ela, uma queda do banco deixa de responder 503 na criação do runtime e passa a responder 400 ou 403.
1) runtime-v1.ts:112-116. ANTES:
```ts
    stage = 'pairing-cleanup';
    const pairings = new CollectorPairingStoreV1(db);
    // Security first: an abandoned pairing loses its credentials on the very next request.
    await pairings.retireExpiredUnclaimed();
    if (options.pairingRoute === true) await pairings.purgeFinished();
```
DEPOIS:
```ts
    const pairings = new CollectorPairingStoreV1(db);
```
2) runtime-v1.ts:87-91: remover o parâmetro `options: { readonly pairingRoute?: boolean } = {}`. Em routes-v1.ts:517-521, apagar o comentário da linha 517 e o cálculo de `pairingRoute`. ANTES: `const runtime = await createCollectorRuntimeV1(env, dependencies, { pairingRoute });` DEPOIS: `const runtime = await createCollectorRuntimeV1(env, dependencies);`.
3) runtime-v1.ts:71-78: reescrever o comentário para 'Os privilégios são conferidos uma vez por isolate. Expiração de pareamentos abandonados e retenção ficam com o job pg_cron collector-frequency-retention-v2 (migrations/collector/0016). Um pareamento não reivindicado nunca autoriza: snapshot e consumeAndAuthorize exigem claimed_at.'
4) pairing-store-v1.ts:189-239: apagar retireExpiredUnclaimed e purgeFinished. Os únicos chamadores são runtime-v1.ts:115-116 (grep confirmado).
5) Testes: tests/collector/routes-v1.test.ts:607-621 ('expired unclaimed registrations retire credentials on the next configured request') passa a afirmar que, depois de expirar o pareamento, POST challenge com o deviceId responde 403 e pairings/claim responde 403, sem exigir grant 'revoked'. tests/collector/routes-v1.test.ts:785-813 passa a afirmar que três chamadas de createCollectorRuntimeV1 emitem has_schema_privilege uma vez e nenhum texto com 'WITH expired' ou 'DELETE FROM'; remover a chamada com `{ pairingRoute: true }` (linha 810). Remover o teste de purgeFinished em tests/collector/pairing-store-v1.test.ts:308-347.
6) Sem migration: o job 1 já existe em produção.
Validação: `npx vitest run tests/collector/routes-v1.test.ts tests/collector/pairing-store-v1.test.ts`. Depois do deploy, conferir em cron.job_run_details que collector-frequency-retention-v2 continua com status succeeded, e que o crescimento de seq_scan de collector_auth.pairings em pg_stat_user_tables cai (não vai a zero, porque snapshot e consumeAndAuthorize continuam lendo a tabela).

**Ganho**

Uma instrução SQL a menos por requisição do coletor (cerca de 31 mil por dia), menos latência em lease, heartbeat e collect, menos locks em pairings, e a mesma regra deixa de existir em dois lugares (app e cron).

**Risco / cuidados da correção**

Um dispositivo abandonado e não reivindicado continua com grant 'active' por até 15 min (hoje vai até a próxima requisição de qualquer computador) e aparece em collector_auth.device_public_v2, a lista do Banco, como ativo nessa janela. Mesmo assim não autentica: exige claimed, e a evidência de diretório vence em 5 min. Se o responsável quiser consistência visual imediata, a solução é filtrar claimed na listagem, não escrever a cada requisição.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X4** — Coletor repete a cada requisição a limpeza que o pg_cron já faz, sem ganho de segurança ([`server/collector/runtime-v1.ts:113-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/runtime-v1.ts#L113-L116))

  Correção proposta por esse lote:

  1) runtime-v1.ts:113-116 passa a ser apenas `const pairings = new CollectorPairingStoreV1(db);`. Remover o parâmetro `options` (90) e atualizar o comentário 71-78: 'A retenção e o retire de pareamentos expirados ficam na job pg_cron collector-frequency-retention-v2'.
  2) routes-v1.ts:517-521: apagar o cálculo de `pairingRoute` e chamar `createCollectorRuntimeV1(env, dependencies)`.
  3) pairing-store-v1.ts: remover `retireExpiredUnclaimed` (189-207) e `purgeFinished` (209-239). Referências (grep): runtime-v1.ts:115-116, tests/collector/routes-v1.test.ts:810, tests/collector/pairing-store-v1.test.ts:334 e os testes de retire nesse arquivo. Os testes de comportamento passam a cobrir a regra 'não reclamado não autoriza' (snapshot e consumeAndAuthorize), que é a garantia real.
  4) Opcional, para exatidão do status: authorization-store-v1.ts:147-149 (revocationStatus) pode ganhar `AND EXISTS(SELECT 1 FROM collector_auth.pairings p WHERE p.device_id=devices.id AND p.claimed_at IS NOT NULL)`, para que um dispositivo não reclamado apareça como revogado antes de a job rodar.
  5) Validação: npm run verify. Em produção, conferir que n_tup_upd e seq_scan de collector_auth.pairings caem e que a coleta segue normal. A job pg_cron continua fazendo o retire a cada 15 minutos (`SELECT * FROM cron.job_run_details WHERE jobid=1 ORDER BY start_time DESC LIMIT 5`).
- **C03** — Cada requisição do coletor repete a retirada de pareamentos expirados que o job pg_cron da 0016 já faz a cada 15 minutos ([`server/collector/runtime-v1.ts:112-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/runtime-v1.ts#L112-L116))

  Correção proposta por esse lote:

  Registrar na issue a mudança da decisão da #1426/#1450 (mantinha a retirada em toda requisição).
  1) server/collector/runtime-v1.ts:112-116. ANTES:
  ```
      stage = 'pairing-cleanup';
      const pairings = new CollectorPairingStoreV1(db);
      // Security first: an abandoned pairing loses its credentials on the very next request.
      await pairings.retireExpiredUnclaimed();
      if (options.pairingRoute === true) await pairings.purgeFinished();
  ```
  DEPOIS:
  ```
      stage = 'pairing-cleanup';
      const pairings = new CollectorPairingStoreV1(db);
      if (options.pairingRoute === true) await pairings.purgeFinished();
  ```
  No comentário das linhas 71-78, trocar 'Retiring abandoned pairings stays on every request (it revokes credentials)' por uma frase dizendo que o job pg_cron collector-frequency-retention-v2 retira os pareamentos expirados e que um pareamento não reivindicado não autentica (authorization-store-v1.ts:29, 80).
  2) server/collector/pairing-store-v1.ts:189-207: apagar retireExpiredUnclaimed(). O único chamador é runtime-v1.ts:115 (grep em server/ e tests/).
  3) tests/collector/routes-v1.test.ts:
  - :607-621 ('expired unclaimed registrations retire credentials on the next configured request'): reescrever para provar que, depois de expirar, o pareamento não pode ser reivindicado (`/pairings/claim` recusa) e o dispositivo não obtém acesso. O PGlite não tem pg_cron; se quiser cobrir a revogação, executar no PGlite o texto da CTE da 0016:12-37.
  - :806: ANTES `expect(count('WITH expired AS MATERIALIZED')).toBe(3);`, DEPOIS `.toBe(0);`.
  4) Opcional: se o responsável não aceitar a defasagem de até 15 minutos na lista do ADM, filtrar em service-v2.ts:697-701 os dispositivos sem pareamento reivindicado. O gradebook_app não lê collector_auth.pairings; isso exigiria acrescentar a condição em device_public_v2 por migration, então avaliar se compensa.
  Validação: `npx vitest run tests/collector/routes-v1.test.ts`. Em produção, conferir em cron.job_run_details que o job continua retirando os pareamentos expirados e acompanhar a latência das rotas /api/frequency-collector/*.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O problema existe, e o motivo registrado no código ficou obsoleto. O comentário de runtime-v1.ts:74 diz que a limpeza fica em toda requisição porque 'it revokes credentials', mas desde 0015/0018 não há credencial guardada (0018 removeu oauth_grants.encrypted_refresh). Um dispositivo não reivindicado não se autoriza: snapshot exige claimed (authorization-store-v1.ts:29), consumeAndAuthorize também (:80), e claim recusa pareamento expirado (pairing-store-v1.ts:181). O teste routes-v1.test.ts:513 confirma isso. O job 0016 repete a mesma CTE a cada 15 min. Três pontos precisam de ajuste. (a) No caso comum a CTE não escreve nada: pairings tem n_tup_upd=45 no total, e FOR UPDATE SKIP LOCKED sobre zero linhas não trava nada. O custo real é uma instrução e um round trip a mais por requisição, e não 'dois UPDATEs' ou 'locks'. Os 12,9 milhões de seq scans de pairings também vêm dos EXISTS de snapshot e de consumeAndAuthorize, então só parte deles cabe a essa limpeza. (b) Faltou um efeito colateral importante. Hoje essa é a primeira consulta de cada requisição: com o banco fora do ar, createCollectorRuntimeV1 devolve null e a rota responde 503 ACCESS_NOT_CONFIGURED com log. Sem ela, a primeira consulta passa para o handler, onde a falha vira 400 ou 403 sem log (índice 2). Os dois precisam entrar juntos, ou o índice 2 antes. (c) As linhas do teste de contagem são 785-813, não 790-830. A severidade média se mantém: é desperdício relevante numa rota de alta frequência, com a justificativa vencida.

</details>

---

### DES-003 · MÉDIA · Rotas anônimas do Coletor abrem conexão no banco e executam um CTE de escrita a cada chamada, sem cota e em duplicidade com o pg_cron

| Campo | Valor |
|---|---|
| Local | [`server/collector/runtime-v1.ts:112-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/runtime-v1.ts#L112-L116) |
| Categoria | performance |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
| Outros locais | [`server/collector/routes-v1.ts:482-485`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L482-L485)<br>[`server/collector/routes-v1.ts:521`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L521)<br>[`server/collector/pairing-store-v1.ts:189-207`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/pairing-store-v1.ts#L189-L207)<br>[`server/collector/authorization-store-v1.ts:29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/authorization-store-v1.ts#L29)<br>[`migrations/collector/0016_scheduled_retention_session_v2.sql:13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0016_scheduled_retention_session_v2.sql#L13) |

**Evidência**

`````ts
server/collector/runtime-v1.ts:112-116
    stage = 'pairing-cleanup';
    const pairings = new CollectorPairingStoreV1(db);
    // Security first: an abandoned pairing loses its credentials on the very next request.
    await pairings.retireExpiredUnclaimed();
server/collector/routes-v1.ts:521 cria o runtime para todo /api/frequency-collector/*; :482-485 GET /config anônimo devolve {ready:true, serverTime}; :191-192 device-status anônimo abre conexão (createCollectorWithdrawalStoreV1).
server/collector/pairing-store-v1.ts:189-207: WITH expired ... FOR UPDATE SKIP LOCKED ... UPDATE devices ... UPDATE oauth_grants ... UPDATE pairings.
server/collector/authorization-store-v1.ts:29: o acesso já exige EXISTS(... p.state='completed' AND p.claimed_at IS NOT NULL).
migrations/collector/0016_scheduled_retention_session_v2.sql:13-36: o job collector-frequency-retention-v2 (*/15) faz a mesma aposentadoria.
server/http/admin-rate-limit-v1.ts:33-74: nenhuma rota /api/frequency-collector/* na tabela de cota.
Snapshot: collector_auth.pairings seq_scan 12,9 M para 5 linhas; role collector_runtime connlimit 8.
`````

**Problema**

Qualquer cliente anônimo faz as Pages abrirem conexão no COLLECTOR_DB e rodarem um CTE de UPDATE (com FOR UPDATE) por pedido, sem limite de taxa. Uma rajada simples em GET /api/frequency-collector/config esgota as 8 conexões do papel collector_runtime e os coletores reais da escola passam a receber ACCESS_NOT_CONFIGURED/503. Mesmo sem ataque, a limpeza roda milhões de vezes (seq_scan 12,9 M) sem ganho de segurança: o snapshot de autorização já recusa dispositivo de pareamento não reivindicado (claimed_at IS NULL) e o pg_cron aposenta os expirados a cada 15 min.

**Correção necessária (passo a passo, linha a linha)**

1) server/collector/runtime-v1.ts:114-116:
ANTES:
    await pairings.retireExpiredUnclaimed();
    if (options.pairingRoute === true) await pairings.purgeFinished();
DEPOIS:
    if (options.pairingRoute === true) {
      await pairings.retireExpiredUnclaimed();
      await pairings.purgeFinished();
    }
(a limpeza fica só nas rotas de pareamento, como a retenção; o acesso continua protegido por authorization-store-v1.ts:29 e o cron cobre o resto). Atualizar o comentário das linhas 71-78.
2) server/collector/routes-v1.ts:482-485: responder /api/frequency-collector/config antes de createCollectorRuntimeV1 (mover o if para antes da linha 521) se o Coletor só precisa do relógio do servidor; se 'ready' precisa provar o banco, manter, mas sem a escrita do passo 1.
3) Cota: pedir ao responsável uma regra de rate limiting do Cloudflare para /api/frequency-collector/* e /frequency-collector/* (configuração Cloudflare exige autorização explícita pelo AGENTS.md); no código não há binding de rate limit nas Pages.
4) Testes: tests/collector/routes-v1.test.ts — ajustar expectativas de consultas por pedido (o runtime falso conta queries) e acrescentar caso: GET /config não executa retireExpiredUnclaimed.
5) Validação: após o deploy, pg_stat_user_tables de collector_auth.pairings deve parar de crescer seq_scan a cada pedido; coletores seguem autorizando normalmente.

**Ganho**

Remove escrita no banco disparável anonimamente, reduz drasticamente consultas por heartbeat do Coletor e diminui o risco de esgotar o pool do collector_runtime.

**Risco / cuidados da correção**

Baixo: a regra de segurança efetiva (claimed_at obrigatório) já está na consulta de autorização; um dispositivo abandonado pode ficar até 15 min sem revoked_at, mas já não autentica.

---

### DES-004 · MÉDIA · Ao concluir, a gravação de foto publica tudo de novo e relê payload e Storage, o que cria um ponto de falha extra

| Campo | Valor |
|---|---|
| Local | [`server/student-photos/runtime-service-v1.ts:94-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/runtime-service-v1.ts#L94-L111) |
| Categoria | performance |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`server/student-photos/write-coordinator-v1.ts:170-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-coordinator-v1.ts#L170-L172)<br>[`server/student-photos/write-coordinator-v1.ts:243-247`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-coordinator-v1.ts#L243-L247)<br>[`server/student-photos/runtime-service-v1.ts:65-92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/runtime-service-v1.ts#L65-L92)<br>[`server/student-photos/edit-service-v1.ts:230-239`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/edit-service-v1.ts#L230-L239)<br>[`tests/student-photos/runtime-publication-order-v1.test.ts:147-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/runtime-publication-order-v1.test.ts#L147-L160) |

**Evidência**

`````ts
runtime-service-v1.ts:94-111:
  async function publishBeforeComplete(context: PhotoWriteContextV1, requestId: string) {
    const { receipt, images } = await load(context, requestId);
    try {
      await publishCommitted(context, receipt, images);
      await authorize(context);
      return await journal.complete(context, requestId);
  ...
    complete: publishBeforeComplete,

write-coordinator-v1.ts:170-172:
      if (this.ports.publish && !(await this.published(context, receipt, finalImages, signal)))
        return resultOf(receipt.requestId, true);
      return await this.cleanup(context, receipt, signal);
write-coordinator-v1.ts:244: await this.repository.complete(context, receipt.requestId);

runtime-service-v1.ts:77-81 (publishCommitted): const asset = receipt.assets[variant], bytes = images[variant]; if (!asset || !bytes) throw ... (os bytes não são comparados com nada)

tests/student-photos/runtime-publication-order-v1.test.ts:153-160 confirma a sequência: ['publish-portrait','publish-avatar','remove','publish-portrait','publish-avatar','complete']
`````

**Problema**

Os dois coordenadores de produção recebem a porta `publish`. O save monta o coordenador em edit-service-v1.ts:230-239 com `publish: this.options.publish`, que é `publishCommitted` vindo de runtime-service-v1.ts:120. O recover monta em runtime-service-v1.ts:183-197 com `publish: publishCommitted`. Em PhotoWriteCoordinatorV1.execute (write-coordinator-v1.ts:170-172), cleanup() e complete() só rodam depois que `published()` publicou as variantes nessa mesma execução. Mesmo assim, `repository.complete` aponta para `publishBeforeComplete` (runtime-service-v1.ts:96-105 e 110), que publica tudo outra vez. Para isso: (1) chama `load()`, com 2 autorizações e um SELECT do payload em hex, que pode chegar a 262.144 caracteres do retrato mais 131.072 do avatar; (2) chama `publishCommitted` de novo, com 1 autorização por variante e um `new PhotoStorageV1(...)` sem cache (linhas 85-88), ou seja, um GET real no Supabase Storage por variante (cerca de 270 ms de mediana, segundo storage-v1.ts:120); (3) chama `catalogRepository.publish`, que executa publish_storage_asset_v1 com FOR UPDATE na família e não altera nada, porque os dois UPSERTs têm `WHERE ... IS DISTINCT FROM` (migrations/student-photos/0005_supabase_storage_v1.sql:84-105) e a revisão de asset_delivery_v1 não muda; (4) faz mais 1 autorização (linha 100). Cada autorização revalida a sessão e abre uma transação de resolve_student_v1. Os bytes de `images` servem só para checar presença (linhas 79-81) e não são comparados com nada. Além do custo, isso cria um ponto de falha sem utilidade: se a segunda leitura do Storage ou a função de publicação falhar, complete() lança exceção, o coordenador devolve cleanupPending=true (write-coordinator-v1.ts:243-247) e photo_family_v1.pending_request continua preenchido. Daí em diante, toda nova gravação desse aluno recebe 'busy' (write-repository-v1.ts:142) até alguém usar 'Recuperar'. O teste tests/student-photos/runtime-publication-order-v1.test.ts:147-160 registra a sequência duplicada ['publish-portrait','publish-avatar','remove','publish-portrait','publish-avatar','complete'].

**Correção necessária (passo a passo, linha a linha)**

1) server/student-photos/runtime-service-v1.ts:94-105: apagar a função publishBeforeComplete e o comentário dela. Na linha 110:
ANTES:
    complete: publishBeforeComplete,
DEPOIS:
    complete: async (context: PhotoWriteContextV1, requestId: string) => {
      await authorize(context);
      return journal.complete(context, requestId);
    },
Manter `load()` (linhas 35-62), que o recover ainda usa (linha 132), e manter `publishCommitted`, que continua sendo a porta `publish` (linhas 120 e 196).
2) (Recomendado, para que a invariante 'publica antes de limpar e concluir' não dependa de uma porta opcional.) write-coordinator-v1.ts:40: trocar `publish?(` por `publish(`. Linha 170: `if (!(await this.published(context, receipt, finalImages, signal)))`. Linha 214: `await this.ports.publish(context, receipt, images, signal);`, sem o `!`. edit-service-v1.ts:46: `publish: PhotoWritePortsV1['publish'];`, que deixa de ser opcional. Ajustar todos os pontos que montam essas classes sem publish, acrescentando `publish: async () => undefined`: tests/student-photos/write-contract-v1.test.ts:137 e 153 (objeto `adapters`), write-digest-lifetime-v1.test.ts:43-48 (`ports`), write-interruption-v1.test.ts:69, write-cleanup-authority-v1.test.ts:64, tests/student-portal/admin/photo-write-1119.postgres.ts:379, tests/student-photos/edit-service-v1.test.ts:140, tests/student-photos/codec-proof/edit-proof.ts:53 e tests/student-portal/admin/photo-edit-guard-1119.postgres.ts:316.
3) (Opcional) runtime-service-v1.ts:77-81: `images` só serve para checar presença. A condição pode ser só `if (!asset) throw new PhotoWriteErrorV1('conflict');`, ou o parâmetro pode ser mantido sem uso para não mudar a assinatura da porta.
4) tests/student-photos/runtime-publication-order-v1.test.ts:147-160: renomear o caso para 'completes after one publication, without republishing' e esperar ['publish-portrait','publish-avatar','remove','complete'].
Validação: rodar runtime-publication-order-v1.test.ts, write-interruption-v1.test.ts e write-cleanup-authority-v1.test.ts e, no CI, photo-runtime-catalog-1119.postgres.ts e photo-write-1119.postgres.ts, além de npm run verify. Em produção, salvar uma foto e conferir nos logs do Storage uma leitura a menos por variante e que a resposta volta com cleanupPending=false.

**Ganho**

Por gravação: 2 leituras a menos no Storage (cerca de 0,5 a 1 s), uma leitura de ~393 KB a menos no banco, 2 chamadas a menos de publish_storage_asset_v1 com FOR UPDATE e 5 autorizações a menos (cada uma com sessão e uma transação de resolve). Também deixa de existir o modo de falha que prendia o aluno em 'pendente' depois de uma gravação que já tinha dado certo.

**Risco / cuidados da correção**

Baixo. A publicação continua acontecendo antes da limpeza do arquivo antigo, e é isso que o teste 'publishes before a cleanup ETag conflict' protege. Só sai a republicação redundante.

<details><summary>Notas da verificação</summary>

Verificador: O problema existe. Os dois coordenadores de produção recebem a porta publish: o save pela edit-service-v1.ts:238, com publish = publishCommitted vindo de runtime-service-v1.ts:120, e o recover pela runtime-service-v1.ts:196. O coordenador só chega a cleanup()/complete() depois que published() deu certo (write-coordinator-v1.ts:170-172). Mesmo assim, repository.complete aponta para publishBeforeComplete (runtime-service-v1.ts:96-110), que repete load, leitura do Storage sem cache (runtime-service-v1.ts:85-88) e publish_storage_asset_v1. Essa função não muda nada, porque os UPSERTs têm WHERE ... IS DISTINCT FROM (0005_supabase_storage_v1.sql:84-105) e a revisão de asset_delivery_v1 é a mesma. Se essa repetição falhar, cleanup() devolve cleanupPending=true (write-coordinator-v1.ts:243-247) e pending_request continua preenchido, o que leva a 'busy' em write-repository-v1.ts:142. Duas correções no texto: (a) o novo complete proposto mantém uma autorização, então o ganho líquido é de 4 autorizações, não 5; (b) o passo que torna publish obrigatório não citava os testes que montam PhotoEditServiceV1 sem publish (edit-service-v1.test.ts:140, codec-proof/edit-proof.ts:53, photo-edit-guard-1119.postgres.ts:316). A severidade média se mantém: há desperdício por gravação e um modo de falha real, embora pouco frequente.

</details>

---

### DES-005 · MÉDIA · A leitura da foto busca os bytes no Supabase Storage com a transação do Postgres aberta

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/photos/read-v1.ts:89-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/photos/read-v1.ts#L89-L118) |
| Categoria | performance |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/photos/http-v1.ts:73-104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/photos/http-v1.ts#L73-L104)<br>[`server/student-photos/storage-v1.ts:115-157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/storage-v1.ts#L115-L157)<br>[`server/student-portal/auth/read-snapshot-v2.ts:12-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/read-snapshot-v2.ts#L12-L23)<br>[`server/student-portal/runtime/database-v1.ts:31-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/database-v1.ts#L31-L36) |

**Evidência**

`````ts
read-v1.ts:95-101: `const bytes = await storageRead({ path: row.storage_path, byteSize: Number(row.byte_size), sha256: row.portrait_sha256, ... });` executado dentro de `new SessionServiceV1(sql, cryptoPort, undefined, true, onVerifiedAccount).withAuthorized(token, (context, tx) => readPublishedPortraitV1(tx, context.account.id, revision, storageRead))` (linhas 114-117). Com snapshotReads=true, isso roda dentro de readPortalSnapshotV2, que é `sql.begin(...SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY...)`. Em photos/http-v1.ts:80-100 o storageRead cria `new PhotoStorageV1(...)` e chama `storage.read(..., request.signal)` dentro do callback de `portalDatabaseV1(env, 'self', ...)`. O próprio storage-v1.ts:119-120 registra: "Each Storage read takes ~270 ms (median; ~550 ms p90)". O fetch não tem timeout próprio, só request.signal (o cliente aborta em 6 s: portrait-client-v1.ts:110). O snapshot do banco registra student_portal_app com connlimit 10 e idle_in_transaction_session_timeout=10000 (runtime/database-v1.ts:35).
`````

**Problema**

O Hyperdrive faz pooling em modo transação, então a conexão de origem fica presa enquanto o Worker espera a rede do Storage. Isso acontece em todo cache miss (primeira visualização do dia por aluno ou colo, ou depois de expirar o max-age de 86400). Uma turma inteira abrindo o Portal ao mesmo tempo disputa as 10 conexões do papel com logins e /me. Uma lentidão ou incidente do Storage vira indisponibilidade de banco do Portal inteiro (até 6 a 10 s por requisição), acoplando duas dependências que deveriam falhar de forma independente.

**Correção necessária (passo a passo, linha a linha)**

1) read-v1.ts: tire o fetch de readPublishedPortraitV1 (57-103). Para conteúdo, devolva apenas a referência autorizada no snapshot: `return { state: 'content-ref', metadata, object: { path: row.storage_path, byteSize: Number(row.byte_size), sha256: row.portrait_sha256, width: metadata.width, height: metadata.height } };`. Remova o parâmetro storageRead de readPublishedPortraitV1 e de readOwnPortraitV1 (106-118).
2) photos/http-v1.ts:73-104, no leitor padrão: ANTES `portalDatabaseV1(env,'self',(sql)=>readOwnPortraitV1(sql, keys, token, revision, async (object)=>{ ...storage.read(...) }, onVerified))`. DEPOIS:
```ts
const ref = await portalDatabaseV1(env, 'self', (sql) => readOwnPortraitV1(sql, portalKeysV1(env).cryptoPort, token, revision, onVerified));
if (ref?.state !== 'content-ref') return ref;
const bytes = await new PhotoStorageV1(env.PHOTO_STORAGE_SERVICE_KEY, deny, fetch, caches.default)
  .read({ driveId: PHOTO_BUCKET_V1, itemId: ref.object.path, etag: ref.object.sha256, ...ref.object }, AbortSignal.any([request.signal, AbortSignal.timeout(3000)]));
return { state: 'content', metadata: ref.metadata, bytes: storedPortraitBytesV1(bytes, ref.object.sha256) };
```
Assim a conexão é devolvida antes da rede. A autorização continua decidida no snapshot, com a mesma garantia do comentário atual de read-snapshot-v2.ts ("bytes already in flight cannot be revoked").
3) Ajuste o tipo PortraitReadV1/OwnPortraitReaderV1 para que photoReadResponseV1 (56-67) continue recebendo 'content'.
4) Testes: tests/student-portal/photos/authorized-read-v1.test.ts, tests/student-portal/photos/http-v1.test.ts, tests/student-portal/admin/student-photo-1119.postgres.ts e tests/student-portal/security/limiter-http-1249.test.ts. Acrescente uma regressão que garanta que o leitor de Storage só é chamado depois de sql.begin resolver.

**Ganho**

A transação da foto cai de cerca de 270–550 ms (cache miss) para poucos ms. Uma falha ou lentidão do Storage deixa de consumir o pool de 10 conexões de que dependem login e /me.

**Risco / cuidados da correção**

Baixo a médio: muda a assinatura interna de readOwnPortraitV1, que só tem um chamador em produção. Preserve a verificação de integridade e o 404 para storage ausente.

---

### DES-006 · MÉDIA · Leitura da foto do aluno busca os bytes no Storage com a transação do PostgreSQL aberta

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/photos/read-v1.ts:95-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/photos/read-v1.ts#L95-L118) |
| Categoria | performance |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X4 |
| Outros locais | [`server/student-portal/photos/http-v1.ts:73-104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/photos/http-v1.ts#L73-L104)<br>[`server/student-photos/storage-v1.ts:115-157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/storage-v1.ts#L115-L157) |

**Evidência**

`````ts
read-v1.ts:106-118: readOwnPortraitV1 chama `new SessionServiceV1(...).withAuthorized(token, (context, tx) => readPublishedPortraitV1(tx, context.account.id, revision, storageRead))`. readPublishedPortraitV1 (57-103), ainda dentro do callback e da transação, faz `const bytes = await storageRead({...})` (95-101). Em photos/http-v1.ts:73-104, storageRead é `storage.read(...)`, um fetch HTTP ao Supabase Storage que, segundo o comentário em server/student-photos/storage-v1.ts:120-121, leva cerca de 270 ms na mediana e 550 ms no p90. Tudo isso dentro de `portalDatabaseV1(env, 'self', ...)`, com uma conexão PORTAL_DB por invocação (database-v1.ts) e o papel student_portal_app limitado a 10 conexões.
`````

**Problema**

Em cada foto que não está no cache, a conexão e a transação REPEATABLE READ ficam presas durante a ida ao Storage, centenas de milissegundos sem trabalho no banco. Na entrada simultânea de turmas inteiras, isso esgota as 10 conexões do papel e atrasa login, /me e frequência. Há também o risco de esbarrar em idle_in_transaction_session_timeout (10 s) se o Storage demorar. O objeto é imutável e endereçado por sha256: buscá-lo depois do commit não muda a autorização, pela mesma regra de read-snapshot-v2.ts:4-5, segundo a qual bytes já em trânsito não são revogáveis.

**Correção necessária (passo a passo, linha a linha)**

1) read-v1.ts: separar em duas fases. Em readPublishedPortraitV1 (57-103), remover o parâmetro storageRead e, quando `expected !== null`, devolver `{ state: 'located', metadata, object: { path: row.storage_path, byteSize: Number(row.byte_size), sha256: row.portrait_sha256, width: metadata.width, height: metadata.height } }` no lugar das linhas 216-229. Acrescentar esse estado ao tipo PortraitReadV1 (16-19).
2) readOwnPortraitV1 (106-118):
```ts
const located = await new SessionServiceV1(sql, cryptoPort, undefined, true, onVerifiedAccount)
  .withAuthorized(token, (context, tx) => readPublishedPortraitV1(tx, context.account.id, revision));
return located;
```
3) photos/http-v1.ts:73-104: o `read` padrão passa a fazer `const located = await portalDatabaseV1(env, 'self', (sql) => readOwnPortraitV1(...))`. Com a conexão já fechada: `if (located?.state === 'located') { const bytes = await storage.read({...located.object, driveId: PHOTO_BUCKET_V1, itemId: located.object.path, etag: located.object.sha256}, request.signal); return { state: 'content', metadata: located.metadata, bytes: storedPortraitBytesV1(bytes, located.object.sha256) }; }`.
4) Testes: em tests/student-portal/photos, ajustar o mock e acrescentar uma asserção de que storageRead é chamado depois de `sql.begin` resolver (por exemplo, um flag no mock de begin). Manter os testes de 401, absent e revision-mismatch.
5) Validação: npm run verify. Em produção, a métrica 'student-portal-operation-v1' da operação self deve mostrar elapsedMs/applicationMs menor nas leituras de conteúdo de foto.

**Ganho**

A conexão e a transação deixam de ficar presas por cerca de 270 a 550 ms em cada foto sem cache, o que libera capacidade do pool de 10 conexões nos horários de pico de entrada.

**Risco / cuidados da correção**

Baixo: a autorização continua no mesmo snapshot; só a busca dos bytes imutáveis sai da transação.

---

### DES-007 · MÉDIA · GET /api/student/me relê conta, elegibilidade, política e relógio que a autenticação acabou de ler na mesma transação

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/publication/self-projection-reader-v1.ts:30-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/self-projection-reader-v1.ts#L30-L58) |
| Categoria | performance |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/auth/transaction-v1.ts:52-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/transaction-v1.ts#L52-L79)<br>[`server/student-portal/auth/session-service-v1.ts:212`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L212)<br>[`server/student-portal/composition/self-v1.ts:324-337`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/self-v1.ts#L324-L337)<br>[`server/student-portal/publication/self-projection-reader-v1.ts:138-151`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/self-projection-reader-v1.ts#L138-L151) |

**Evidência**

`````ts
self-projection-reader-v1.ts:38-57: `if (lockAccount) await store.lockAccounts([accountId]); const account = await store.findAccount(accountId); ... const eligibility = await new AcademicEligibilityReaderPostgresV1(tx).readInTransaction(tx, account.link); ... const policy = await new PolicyServiceV1(sql).readSnapshotInTransaction(tx, accountScopeV1(accountId)); const now = await authNowV1(tx); if (requireAccess && sessionExpiryV1(policy.enforcedValue, now, false) === null) return null;`. É exatamente o que já foi feito em auth/transaction-v1.ts:59-78 (accessContextV1: findAccount, mesma elegibilidade, mesmo readSnapshotInTransaction, authNowV1, sessionExpiryV1). Em composition/self-v1.ts:326-336, serveMeV1 chama `new SessionServiceV1(...).withAuthorized(token, async (context, tx) => ... new SelfProjectionReaderV1(sql).readInTransaction(tx, context.account.id, crypto.randomUUID(), snapshotReads))`. withSession (session-service-v1.ts:212) já executou `accessContextV1(this.sql, tx, store, accountId, includeClosed)` e só chama a operação com acesso aberto (linha 238). O contexto pronto (`context`) é descartado e recalculado.
`````

**Problema**

Na rota mais usada pelos alunos, 4 das cerca de 12 consultas da transação se repetem: SELECT da conta, consulta de elegibilidade com jsonb_agg, CTE da política (jsonb_agg de setting, parse zod e SHA-256 da versão) e statement_timestamp. Em produção snapshotReads=true (self-v1.ts:373, PORTAL_PUBLICATION_MODE='scoped-v2'). Fora do modo snapshot, readInTransaction ainda repete lockAcademicYear('shared'), que são 3 consultas (linha 148), e lockAccounts. A transação fica mais longa num papel com connlimit 10 (student_portal_app, snapshot do banco) e gasta CPU do Worker sem nenhum ganho de segurança, porque o snapshot REPEATABLE READ é o mesmo. Há também duplicação de código (D1): publicationContextV1 repete accessContextV1 linha a linha.

**Correção necessária (passo a passo, linha a linha)**

1) self-projection-reader-v1.ts:59-72: extraia o SELECT de perfil para `export async function readPublicationProfileRowsV1(tx: StudentPortalPostgresQueryV1, accountId: string) { return tx.unsafe(`SELECT s.name,b.class_name, ...`, [accountId]); }`.
2) Reescreva publicationContextV1 (30-74) reaproveitando accessContextV1. ANTES: findAccount/eligibility/policy/now inline. DEPOIS:
```ts
if (lockAccount) await store.lockAccounts([accountId]);
const access = await accessContextV1(sql, tx, store, accountId, !requireAccess);
if (!access) return null;
return publicationContextFromRowsV1(access, await readPublicationProfileRowsV1(tx, accountId));
```
O includeClosed=!requireAccess preserva a semântica dos chamadores admin seals-read-v1.ts:174 e closing-preview-v2.ts:32, que passam requireAccess=false.
3) Adicione em SelfProjectionReaderV1 o método `async readForAccessContext(tx, context: AccessContextV1, requestId: string) { if (context.account.state !== 'active') return null; const pub = publicationContextFromRowsV1(context, await readPublicationProfileRowsV1(tx, context.account.id)); if (!pub) return null; return labelPublishedAssessmentsV1(await scopedSelfV2(tx, pub, requestId), pub.assessmentLabels); }`.
4) composition/self-v1.ts:331-336: troque `readInTransaction(tx, context.account.id, crypto.randomUUID(), snapshotReads)` por `readForAccessContext(tx, context, crypto.randomUUID())`. withSession já segurou o lock anual compartilhado e o da conta no modo não-snapshot.
5) Mantenha readInTransaction só se os testes ainda o usarem (production-concurrency-v3.postgres.ts:108, load/harness-worker.ts:95, runtime/migrations.postgres.ts:1826) ou migre-os para o novo método.
Validação: no teste de composição (tests/student-portal/smoke/composition.postgres.ts), confira que o campo `queries` da métrica student-portal-operation-v1 da operação 'self' cai em 4. Rode os testes de self/seals e `npm run verify`.

**Ganho**

Menos 4 round-trips e menos uma resolução de política (jsonb_agg, zod, SHA-256) em cada leitura de /me. Transações mais curtas no pool de 10 conexões e uma só implementação do contexto de acesso.

**Risco / cuidados da correção**

Baixo. O snapshot e as checagens são as mesmas. Confira que o `context` vindo de withSession tem accessOpen=true (garantido pela linha 238 de session-service-v1.ts) e que os testes de concorrência continuam verdes.

---

### DES-008 · MÉDIA · Conciliação percorre todas as páginas da lista e filtra as pendências no navegador: muitas requisições pesadas por carga e regra de 'pendente' duplicada entre cliente e SQL

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/reconciliation-list-read-v1.ts:20-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/reconciliation-list-read-v1.ts#L20-L37) |
| Categoria | performance |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C31 |
| Outros locais | [`server/student-identity/reconciliation/queries-v1.ts:146-157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L146-L157)<br>[`server/student-identity/reconciliation/queries-v1.ts:108-109`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L108-L109)<br>[`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:259-270`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L259-L270)<br>[`src/student-portal-admin-preview/preview-fetch-v1.tsx:889`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal-admin-preview/preview-fetch-v1.tsx#L889)<br>[`tests/student-identity/reconciliation-pending-list-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/reconciliation-pending-list-v1.test.ts) |

**Evidência**

`````ts
reconciliation-list-read-v1.ts:20-37
  while (true) {
    signal.throwIfAborted();
    if (visited.has(cursor)) throw new PortalClientErrorV1('invalid-response');
    visited.add(cursor);
    const response = await client.request({ ...request, cursor }, signal);
    ...
    const items = response.items.filter((item) =>
      item.kind === 'external'
        ? item.reason !== 'smecel_only'
        : item.reconciliation !== 'reconciled',
    );
    collected.push(...items);
    if (collected.length >= request.limit || response.nextCursor === null)
      return { ...response, items: collected };
    cursor = response.nextCursor;
  }

Servidor, a cada página (server/student-identity/reconciliation/queries-v1.ts:146-157): executa `${RECONCILIATION_ROWS_SQL_V1} SELECT key,item FROM (... people UNION ALL ... external) ... ORDER BY key LIMIT $5` e, em seguida, `SELECT a.student_uid::text,a.nome,t.etapa,t.id AS class_id FROM gradebook.aluno a JOIN gradebook.vinculo v ... WHERE a.ano=$1 AND v.situacao IS NULL` (todos os alunos do ano).

A MESMA regra já existe em SQL no contador (queries-v1.ts:108-109): `WHERE (all_rows.item->>'kind'='external' AND all_rows.item->>'reason'<>'smecel_only') OR all_rows.item->>'reconciliation'<>'reconciled'`.

Chamador (student-reconciliation-v1.tsx:259-270) usa `limit: 50` e recarrega a cada mudança de turma, a cada busca (debounce de 250 ms, linha 244) e após cada mutação (reload, linha 247-253).
`````

**Problema**

A tela de Conciliação tem um único consumidor da operação 'list': StudentReconciliationV1 (student-reconciliation-v1.tsx:259-271, limit 50). Ela chama readReconciliationListV1, que pede página após página da lista COMPLETA (pessoas conciliadas e externas) e descarta no cliente as linhas conciliadas e as externas 'smecel_only' (linhas 28-32). O laço só termina quando junta 50 pendências ou quando a lista acaba (linhas 34-35). No caso normal, com poucas pendências, ele percorre a lista inteira: o snapshot tem 781 linhas em gradebook.aluno, o que dá da ordem de 16 requisições SEQUENCIAIS por carga. Em cada uma, o servidor executa o CTE RECONCILIATION_ROWS_SQL_V1, com subconsultas EXISTS correlacionadas por aluno (queries-v1.ts:146-148), e ainda uma consulta que lê todos os alunos do ano para detectar homônimos (queries-v1.ts:152-157). Isso se repete a cada troca de turma, a cada busca (debounce de 250 ms, student-reconciliation-v1.tsx:243-246) e após cada ação (reload, 247-253). Cada página também conta no limitador de leituras do ADM (admin-rate-limit-v1.ts:141-145). A regra de 'pendente' existe duas vezes: no filtro TypeScript (reconciliation-list-read-v1.ts:28-32) e no predicado SQL de pendingCountV1 (queries-v1.ts:108-109). Se uma mudar sem a outra, a contagem lateral e a lista divergem. O commit bad5bc3 retirou da tela o 'modo de lista completa', então o servidor devolver linhas conciliadas é resto da versão anterior.

**Correção necessária (passo a passo, linha a linha)**

1) server/student-identity/reconciliation/queries-v1.ts: criar uma constante única para o predicado e usá-la nos dois pontos.
   - Perto da linha 68: `const PENDING_ROW_SQL_V1 = "((all_rows.item->>'kind'='external' AND all_rows.item->>'reason'<>'smecel_only') OR all_rows.item->>'reconciliation'<>'reconciled')";`
   - Linha 109. ANTES: `WHERE (all_rows.item->>'kind'='external' AND all_rows.item->>'reason'<>'smecel_only') OR all_rows.item->>'reconciliation'<>'reconciled' LIMIT $2) counted`. DEPOIS: `WHERE ${PENDING_ROW_SQL_V1} LIMIT $2) counted`.
   - Linha 148. ANTES: `WHERE key>$2 AND ($3::integer IS NULL OR class_id=$3) AND name ILIKE $4 ORDER BY key LIMIT $5`. DEPOIS: `WHERE key>$2 AND ($3::integer IS NULL OR class_id=$3) AND name ILIKE $4 AND ${PENDING_ROW_SQL_V1} ORDER BY key LIMIT $5`. O alias all_rows já existe na linha 147, e o cursor continua sendo a última chave da página, que segue monotônica.
   - Opcional no mesmo PR: restringir a consulta de homônimos (152-157) aos nomes e etapas da página.
2) Apagar src/features/student-portal-admin/accounts/reconciliation-list-read-v1.ts. Em student-reconciliation-v1.tsx, remover o import da linha 23 e trocar, na linha 259, `await readReconciliationListV1(client, {...}, signal)` por `await client.request({...}, signal)` com o mesmo objeto. O digest da consulta (digestV1 com cursor null) não muda.
3) Testes:
   - Apagar tests/student-identity/reconciliation-pending-list-v1.test.ts, que só testa o laço removido.
   - tests/student-portal/runtime/reconciliation-core.postgres.ts:264-276: hoje espera 2 pessoas na lista, uma delas 'reconciled'. Trocar para esperar que a pessoa conciliada NÃO volte na list (`expect(list.items.some(i => i.kind==='person' && i.studentUid===firstUid)).toBe(false)`) e manter a verificação da externa.
   - Mesmo arquivo, :387-401 (cursor com limit 1): confirmar que o fixture ainda tem pelo menos 2 linhas pendentes nesse ponto; senão, criar a segunda pendência sintética antes do teste.
   - tests/student-portal/runtime/reconciliation-pending.postgres.ts:372-378: hoje espera uma pessoa 'reconciled' na lista. Trocar para esperar a ausência dela, conferindo o estado conciliado por `detail` ou pelo contador.
   - Mesmo arquivo, :151-160 (expectPendingCount): o filtro vira redundante. Simplificar para `(await list(f)).items.length`. A igualdade com 'pending-count' passa a ser a regressão de que lista e contador seguem a mesma regra.
4) Preview: nenhuma mudança. preview-fetch-v1.tsx:870-889 só produz itens 'without-report', que já são pendentes.
5) Contrato: a forma de request e response de 'list' não muda (shared/student-identity/reconciliation-v1.ts), mas a semântica muda. Registrar a decisão no PR/issue. Se o responsável considerar mudança de contrato, abrir a issue [BN][CONTRATO] conforme AGENTS.md.
6) Validação: `npm run verify` e o gate PostgreSQL da CI. Em produção, abrir Importação > Conciliação em 'Todas as turmas' e conferir na aba Rede que cada carga ou busca faz 1 requisição 'list', e que o número de linhas bate com o contador da aba.

**Ganho**

Reduz cada carga da Conciliação de ~16+ requisições sequenciais (cada uma com CTE pesado + leitura de todos os alunos) para 1, deixa a tela muito mais rápida e elimina a duplicação da regra de pendência entre cliente e servidor.

**Risco / cuidados da correção**

Baixo: a única tela consumidora já descarta as linhas conciliadas. Cuidar para que o alias all_rows esteja disponível no WHERE do listV1 e para que o teste do servidor cubra os dois tipos de linha.

<details><summary>Notas da verificação</summary>

Verificador: O problema existe e as linhas estão corretas. O laço em reconciliation-list-read-v1.ts:20-37 pagina a lista inteira e descarta no cliente as linhas conciliadas. Cada página roda no servidor o CTE RECONCILIATION_ROWS_SQL_V1 (queries-v1.ts:146-148) e a leitura de todos os alunos do ano (152-157). O predicado de pendência aparece duas vezes: no cliente (28-32) e no SQL do contador (queries-v1.ts:108-109). O commit bad5bc3 confirma que a tela ficou 'só com a visão de pendências (sem o modo de lista completa...)', então devolver linhas conciliadas é resto da versão anterior. A correção proposta, porém, está incompleta e erra em um ponto. (a) Não cita os testes PostgreSQL que esperam linhas 'reconciled' na operação list e passariam a falhar: reconciliation-core.postgres.ts:264-276 e reconciliation-pending.postgres.ts:372-378. Cita também a paginação com limit 1 (reconciliation-core.postgres.ts:387-401), que exige pelo menos duas linhas pendentes. (b) O passo 3 é desnecessário: o preview (preview-fetch-v1.tsx:870-889) só gera itens 'without-report', que já são pendentes. O número '~16 requisições' é estimativa: 781 linhas em gradebook.aluno no snapshot, divididas em páginas de 50. A severidade média é justa.

</details>

---

### DES-009 · MÉDIA · Estilos da Visão geral (área inicial do Painel do Aluno) não vêm com o chunk dela: tela sem estilo até o pré-carregamento ocioso

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/overview/student-overview-v1.tsx:1-14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/student-overview-v1.tsx#L1-L14) |
| Categoria | performance |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C33 |
| Outros locais | [`src/features/student-portal-admin/overview/operations-scope-v1.tsx:6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/operations-scope-v1.tsx#L6)<br>[`src/features/student-portal-admin/overview/overview-dashboard-v1.tsx:56-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/overview-dashboard-v1.tsx#L56-L78)<br>[`src/features/student-portal-admin/overview/overview-classes-v1.tsx:76-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/overview-classes-v1.tsx#L76-L78)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:66-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L66-L74)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:97-105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L97-L105)<br>[`src/shared/ui/preloaded-section-v1.tsx:29-39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/preloaded-section-v1.tsx#L29-L39)<br>[`tests/student-portal/ui-quality/layout-819.test.ts:16-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui-quality/layout-819.test.ts#L16-L30) |

**Evidência**

`````tsx
student-overview-v1.tsx:1-14 importa overview-dashboard-v1, overview-classes-v1, info-v1, live-read-notice-v1, @heroui/react, operations-values-v1, accounts-presentation-v1 e transport-v1. Nenhum deles importa CSS.
O único importador de student-operations-v1.css (que contém .pa-overview, .pa-overview-skeleton, .pa-dashboard-stats, .pa-stat, .pa-rise, .pa-operations-dialog, .pa-operations-muted) é operations-scope-v1.tsx:6  import './student-operations-v1.css';
operations-scope-v1.tsx só é importado por student-audit-v1.tsx:18 e student-sessions-v1.tsx:10, que são chunks dinâmicos separados (student-portal-admin-page.tsx:66-71).
Build de produção do commit (vite build): o __vite__mapDeps do import de student-overview-v1-*.js lista index-*.css, student-avatar-v1-*.css e admin-page-v1-*.css, mas NÃO operations-scope-v1-DZA0fVkj.css. Os imports de student-sessions-v1, student-audit-v1 e audit-workspace-v1 incluem esse CSS.
A Visão geral é a área padrão (student-portal-admin-page.tsx:104 `else StudentOverviewV1.preload();`), e as demais áreas só são pré-carregadas em requestIdleCallback ou, no Safari/iPhone, após 2000 ms (preloaded-section-v1.tsx:29-39).
`````

**Problema**

Ao abrir o Painel na Visão geral, o chunk dela carrega e renderiza sem a folha de estilos própria. O esqueleto (6 <span> sem altura) fica invisível. Os cartões de indicadores aparecem como lista <ul> com marcadores, sem a grade de 3/6 colunas, sem o layout dos blocos 'Funcionamento' e 'Cadastro do Portal' e sem o estilo do diálogo de ativação. Os estilos só chegam quando o navegador baixa, em segundo plano, o chunk de Sessões ou de Auditoria. Isso gera um flash sem estilo e um deslocamento de layout (CLS) em toda primeira visita, mais visível no Safari do iPhone, onde a espera fixa é de 2 s. A dependência é acidental: se Sessões e Auditoria deixarem de usar OperationsScopeV1, a Visão geral fica sem estilo de vez.

**Correção necessária (passo a passo, linha a linha)**

1) student-overview-v1.tsx: depois da linha 14, acrescente `import './student-operations-v1.css';`. O Vite deduplica o CSS entre chunks, e o arquivo .css.d.ts já existe. Melhor ainda, com o mesmo efeito: mova as regras exclusivas da Visão geral (student-operations-v1.css:118-235 e 237-506, isto é .pa-dashboard*, .pa-stat*, .pa-cell-sub se for o caso, .pa-overview*, .pa-rise e os @keyframes) para um novo overview/student-overview-v1.css, importado por student-overview-v1.tsx. Mantenha em student-operations-v1.css só o que Sessões e Auditoria usam (.pa-operations-*, .pa-session-feed, .pa-flat, .pa-cell-sub). Atualize as expectativas de tests/student-portal/ui-quality/layout-819.test.ts:21-30 (procuram '@container (min-width: 1280px)' em student-operations-v1.css) para o novo arquivo.
2) Para evitar regressão, acrescente em layout-819.test.ts uma verificação estática: `expect(readFileSync('src/features/student-portal-admin/overview/student-overview-v1.tsx','utf8')).toMatch(/import '\.\/student-(operations|overview)-v1\.css'/)`.
3) Valide com vite build e confirme que o __vite__mapDeps do import de student-overview-v1 contém o CSS. Depois abra #overview numa sessão sem cache, com CPU reduzida no DevTools, e verifique que não há quadro sem estilo. Rode npm run verify no head final.

**Ganho**

A área inicial do Painel aparece estilizada desde o primeiro quadro, sem flash nem deslocamento de layout, e deixa de depender do pré-carregamento de outras áreas.

**Risco / cuidados da correção**

Muito baixo: só acrescenta um import de CSS que já é carregado mais tarde de qualquer forma.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O único importador de student-operations-v1.css é operations-scope-v1.tsx:6 (rg), e operations-scope-v1 só é importado por student-audit-v1.tsx:18 e student-sessions-v1.tsx:10. Nenhum import transitivo de student-overview-v1.tsx (overview-dashboard, overview-classes, operations-values, info-v1, accounts-presentation, live-read-notice) chega a esse CSS. As classes pa-overview*, pa-dashboard*, pa-stat*, pa-rise e pa-operations-dialog só existem nesse arquivo (rg em src/**/*.css). A Visão geral é a área pré-carregada por padrão (student-portal-admin-page.tsx:104), e as demais áreas só chegam no idle ou após 2 s no Safari (preloaded-section-v1.tsx:31-43). A vite.config.ts não desliga cssCodeSplit. A correção (um import do CSS no chunk da Visão geral) é correta e segura, e a severidade é justa: o flash afeta a área inicial, e o acoplamento acidental vira falha permanente se Sessões e Auditoria deixarem de usar OperationsScopeV1 (achado 8).

</details>

---

### DES-010 · MÉDIA · Editores de calendário e horários consultam a API ao abrir Políticas mesmo sem visitar a aba, e o calendário faz duas consultas em série

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:439-488`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L439-L488) |
| Categoria | performance |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C35 |
| Outros locais | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:546-555`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L546-L555)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:740-763`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L740-L763)<br>[`src/features/student-portal-admin/settings/policy-layout-v1.tsx:177-182`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/policy-layout-v1.tsx#L177-L182)<br>[`src/features/student-portal-admin/settings/policy-layout-v1.tsx:226-233`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/policy-layout-v1.tsx#L226-L233)<br>[`src/features/student-portal-admin/settings/school-bells-editor-v1.tsx:145-149`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-bells-editor-v1.tsx#L145-L149)<br>[`src/features/student-portal-admin/shared/settings-query-v1.ts:13-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/settings-query-v1.ts#L13-L35) |

**Evidência**

`````tsx
school-calendar-editor-v1.tsx:443-462
```ts
const result = await client.query({ contractVersion: 1, operation: 'school-calendar', ... }, signal);
if (result.state !== 'school-calendar') throw ...;
const settings = await client.query({ contractVersion: 1, operation: 'settings',
  scope: { kind: 'school', academicYear: 2026 }, page: { limit: 1 } }, signal);
```
student-settings-v1.tsx:740-741 sempre cria os editores na escola: `fixedScope.kind === 'school' ? schoolEditorsV1(client, canWrite, onRefresh) : undefined`; policy-layout-v1.tsx:177-182 usa `shouldForceMount` em todos os painéis e :226-233 renderiza `schoolCalendar?.(calendarEditing)` e `schoolBells?.(calendarEditing)` sem condição de visita (Notas usa `publicationVisited`, 234; personalizadas 'mounted on first visit', 108). school-bells-editor-v1.tsx:145-149 carrega no mount. O SettingsScopeV1 já leu 'settings' com `page: { limit: 50 }` (student-settings-v1.tsx:889), corpo diferente do `limit: 1` do editor, então createSettingsQueryV1 (settings-query-v1.ts:13-35, chave = corpo) não compartilha a requisição.
`````

**Problema**

Toda abertura de Políticas na escola (inclusive para quem só quer abrir/fechar o Portal, e para leitores sem permissão de escrita) dispara 3 requisições extras (school-calendar, settings, school-bells), duas delas em série, e monta escondidos ~400 botões de dia e dezenas de TimeField do React Aria dos horários. A segunda leitura de 'settings' repete dados que o pai já tem. Isso atrasa a abertura da página e gera carga desnecessária no Worker/Hyperdrive.

**Correção necessária (passo a passo, linha a linha)**

1) school-calendar-editor-v1.tsx:443-462 – paralelizar:
```ts
const [result, settings] = await Promise.all([
  client.query({ contractVersion: 1, operation: 'school-calendar', scope: { kind: 'school', academicYear: 2026 }, page: { limit: 1 } }, signal),
  client.query({ contractVersion: 1, operation: 'settings', scope: { kind: 'school', academicYear: 2026 }, page: { limit: 1 } }, signal),
]);
if (result.state !== 'school-calendar' || settings.state !== 'settings') throw new PortalClientErrorV1('invalid-response');
```
2) Montagem tardia (no arquivo policy-layout-v1.tsx, fora deste lote): `const [calendarVisited, setCalendarVisited] = useState(initialCategory === 'calendar');` em `choose` fazer `if (key === 'calendar') setCalendarVisited(true);` e na linha 226 usar `category.id === 'calendar' && calendarVisited`. Nada muda em student-settings-v1.tsx além de, opcionalmente, só chamar schoolEditorsV1 quando necessário.
3) Opcional: usar `page: { limit: 50 }` também no editor (mesmo corpo do pai) para aproveitar o compartilhamento em voo, ou receber `data.value.calendar`/`data.version` do pai.
Teste: em tests/student-portal/ui/settings/calendar-edit-mode-v1.test.tsx acrescentar caso garantindo que `schoolCalendar` não é chamado antes de clicar na aba Calendário. Validação: na aba Rede do navegador, abrir Políticas não deve gerar school-calendar/school-bells até clicar em Calendário.

**Ganho**

Abertura de Políticas mais rápida e três requisições a menos por visita; o calendário carrega em uma ida e volta em vez de duas.

**Risco / cuidados da correção**

Baixo: o calendário passa a carregar no primeiro clique na aba (spinner breve).

---

### DES-011 · MÉDIA · Horário re-renderiza a semana inteira a cada segundo e a cada touchmove, recalculando linhas, nomes oficiais e estilos

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/schedule-page-v3.tsx:1027-1108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L1027-L1108) |
| Categoria | performance |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C38 |
| Outros locais | [`src/features/student-portal/redesign/schedule-page-v3.tsx:158-163`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L158-L163)<br>[`src/features/student-portal/redesign/schedule-page-v3.tsx:296-299`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L296-L299)<br>[`src/features/student-portal/redesign/schedule-page-v3.tsx:631-652`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L631-L652)<br>[`src/features/student-portal/redesign/subject-style-v3.ts:43-55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/subject-style-v3.ts#L43-L55)<br>[`shared/student-portal-contracts/official-subjects-v1.ts:41-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/official-subjects-v1.ts#L41-L53) |

**Evidência**

`````tsx
schedule-page-v3.tsx:110 `const timer = window.setInterval(check, 1000);` (setNow cria objeto novo a cada segundo)
1028 `const clock = useSchoolClockV3(ticking && hasBells);`
1044 `const [drag, setDrag] = useState({ progress: 0, dragging: false });`
1106 `onDrag={(progress, dragging) => setDrag({ progress, dragging })}` — chamado por `move()` (296-299) a cada `onTouchMove` (319-330).
1107 `panel={dayPanelV3(item, offAt, isToday, liveSeconds)}` → 926 `rows={rowsOf(item, weekday)}` (3 painéis)
1133 `rows={rowsOf(item, day.weekday)}` (5 colunas, renderizadas mesmo ocultas por CSS no celular)
839 `const shown = schoolToday ? rowsOf(item, weekday) : [];` e 669 `const rows = rowsOf(item, weekday);` (via nextSchoolDayOf)
158-163 `subjectAt` → `officialSubjectV1(subject)` a cada linha (official-subjects-v1.ts:41-53 normaliza com NFD/regex o nome da Smecel e os 12 nomes oficiais a cada chamada)
539 `const look = row.subject ? subjectStyleV3(row.subject) : null;` (NFD + até 12 regex por linha)
637 `const off = new Set(daysOff.map((day) => day.date));` recriado a cada render
719-726: após o último dia letivo mostra 'O ano letivo terminou.' sem relógio, mas `ticking && hasBells` continua verdadeiro e o tique de 1 s segue.
Não há useMemo/memo no arquivo (imports da linha 3-13).
`````

**Problema**

Com a página do Horário ativa e uma turma com horários, o componente raiz ScheduleWeekV3 é re-renderizado a cada segundo (relógio) e a cada evento touchmove durante o arraste do dia (o estado `drag` fica no pai). Cada render executa rowsOf 9 vezes por turma (NowCard + 3 painéis + 5 colunas da versão de computador, que no celular estão em display:none mas são reconciliadas), ~54 chamadas a officialSubjectV1 (cada uma com ~13 normalizações Unicode), ~50 chamadas a subjectStyleV3 e a reconciliação de centenas de elementos SVG (dois ícones por linha). Dados de aulas e sinais não mudam entre segundos: o único dado que muda é o minuto atual para as classes is-now/is-done e o segundo do contador. Durante o gesto, isso compete com os 16 ms por quadro em celulares modestos (arraste menos fluido) e, no restante do tempo, gasta CPU/bateria continuamente — inclusive depois do fim do ano letivo, quando nenhum contador é exibido.

**Correção necessária (passo a passo, linha a linha)**

1. Memorizar as linhas por turma uma única vez por leitura — schedule-page-v3.tsx, dentro de ScheduleWeekV3 (após 1027):
   const weeks = useMemo(() => new Map((classes ?? []).map((item) => {
     const official = { ...item, lessons: item.lessons.map((l) => ({ ...l, subject: officialSubjectV1(l.subject) })) };
     return [item, { official, rows: DAYS.map((day) => rowsOf(official, day.weekday)) }] as const;
   })), [classes]);
   e em 162 trocar `return subject ? officialSubjectV1(subject) : null;` por `return subject ?? null;` (o nome já chega oficial). Atualizar `import { useMemo, memo }` na linha 3-13.
2. Substituir `rowsOf(item, weekday)` em 926 e 1133 por `weeks.get(item)!.rows[weekday - 1]`; passar `rows` a NowCardV3 (839) e a `dayStartOfV3` (669) em vez de recalcular; em nextSchoolDayOf (637) receber o Set `off` pronto (useMemo sobre `daysOff`).
3. Tirar o arraste do estado do pai — ANTES (1044-1046 e 1106):
   const [drag, setDrag] = useState({ progress: 0, dragging: false });
   const toward = wrapWeekdayV3(shown + (drag.progress > 0 ? 1 : -1));
   const pillAt = shown - 1 + (toward - shown) * Math.min(1, Math.abs(drag.progress));
   DEPOIS:
   const pill = useRef<HTMLSpanElement>(null);
   const onDrag = (progress: number, dragging: boolean) => {
     const toward = wrapWeekdayV3(shown + (progress > 0 ? 1 : -1));
     pill.current?.style.setProperty('--pa3-week-at', String(shown - 1 + (toward - shown) * Math.min(1, Math.abs(progress))));
     pill.current?.classList.toggle('is-dragging', dragging);
   };
   e em WeekChipsV3 (939-987) receber `pillRef` e renderizar `<span ref={pillRef} className="pa3-week-pill" style={{ '--pa3-week-at': shown - 1 } as CSSProperties} aria-hidden="true" />` (remover props `pillAt`/`dragging`). setProperty via CSSOM não é afetado pela CSP.
4. Envolver DayListV3 (571) em `memo` e passar `now` arredondado ao minuto (`Math.floor(liveSeconds / 60) * 60`) em 927 e 1134: as listas passam a re-renderizar uma vez por minuto; o contador (PortalTimerV1) continua por segundo só dentro do NowCardV3.
5. Parar o tique quando nada conta: em 1028 usar `useSchoolClockV3(ticking && hasBells && !(schoolYear && schoolClockAt(portalNowV1()).date > schoolYear.lastDay))`.
Testes: tests/student-portal/ui/redesign/schedule-page-v3.test.tsx deve continuar verde sem mudanças (comportamento visível igual); acrescentar um teste que, com fake timers, avança 1 s e verifica que o texto das linhas não muda. Validação: React Profiler no celular emulado — commits por segundo devem cair para o NowCardV3; arrastar o dia não deve gerar commits no ScheduleWeekV3.

**Ganho**

Reduz o trabalho por segundo e por quadro de arraste de dezenas de normalizações e centenas de elementos reconciliados para praticamente só o cartão 'Agora'; arraste mais fluido e menor consumo de bateria no celular dos alunos.

**Risco / cuidados da correção**

Médio-baixo: a lógica de cálculo não muda, apenas onde é feita; cuidado para manter `shown` atualizado no onDrag (closure recriada a cada render) e o estilo inicial da pílula.

---

### DES-012 · MÉDIA · Página Saúde abre um segundo leitor de identidade (/api/me) além do que o Centro já mantém

| Campo | Valor |
|---|---|
| Local | [`src/platform/system-health-page-v1.tsx:478-505`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L478-L505) |
| Categoria | performance |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C43 |
| Outros locais | [`src/App.tsx:653`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L653)<br>[`src/App.tsx:685-688`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L685-L688)<br>[`src/platform/platform-identity-v1.ts:96-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/platform-identity-v1.ts#L96-L100)<br>[`src/platform/capabilities-context-v1.ts:12-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/capabilities-context-v1.ts#L12-L13) |

**Evidência**

`````tsx
system-health-page-v1.tsx:479 `const { identity, accessError, retry, recheck } = usePlatformIdentityV1();` e 491-493 `{accessError || identity ? 'Acesso ao monitoramento não autorizado.' : 'Verificando acesso…'}`. O Centro já chama o mesmo hook em App.tsx:653 `const { identity, accessError, retry } = usePlatformIdentityV1();`, entrega as capabilities em App.tsx:685 `<PlatformCapabilitiesProviderV1 value={identity.capabilities}>` e remonta o shell quando a identidade muda (App.tsx:687 `key={`${identity.identityKey ?? 'current-session'}:${identity.capabilities.join(',')}`}`). O hook registra focus/online/visibilitychange/pageshow (platform-identity-v1.ts:118-123) e um timer de expiração (141-153).
`````

**Problema**

A cada abertura da Saúde, a leitura do monitoramento só começa depois de um GET /api/me extra e em série (a página fica em 'Verificando acesso…'). Enquanto a página está aberta, cada foco ou troca de visibilidade da janela dispara dois /api/me, um de cada instância do hook. Além disso, as duas fontes de autorização podem discordar. Se esse /api/me extra falhar por rede ou 503 ao abrir a página, o hook marca accessError, porque ainda não há identidade conhecida (platform-identity-v1.ts:96-100). A página então mostra 'Acesso ao monitoramento não autorizado.', embora a pessoa esteja autorizada e o shell continue mostrando a área. Para a mesma falha, o App usa 'Não foi possível verificar seu acesso.'. A proteção contra troca de identidade que justificava o hook próprio já existe no `key` do AdminShell.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/system-health-page-v1.tsx:25: trocar `import { usePlatformIdentityV1 } from './platform-identity-v1';` por `import { usePlatformCapabilitiesV1 } from './capabilities-context-v1';`.
2) Linhas 478-505, antes → depois. ANTES: `const { identity, accessError, retry, recheck } = usePlatformIdentityV1(); if (!identity?.authenticated || !identity.identityKey || !identity.capabilities?.includes('area.saude')) return (...'Verificando acesso…'... <Button onPress={retry}>Verificar acesso</Button>); return <Workspace key={identity.identityKey} onDenied={recheck} />;`. DEPOIS: `const NO_RECHECK_V1 = () => undefined; export function SystemHealthPageV1() { const capabilities = usePlatformCapabilitiesV1(); if (!capabilities?.includes('area.saude')) return (<section><PageHeader eyebrow="Operação" title="Saúde" description="Portal do Aluno" titleInBar /><Card><Card.Content><output className="block">Acesso ao monitoramento não autorizado.</output></Card.Content></Card></section>); return <Workspace onDenied={NO_RECHECK_V1} />; }`. O AdminShell já remonta tudo quando identityKey ou capabilities mudam. A sessão expirada é tratada pelo timer de expiração do App (platform-identity-v1.ts:141-153), e uma capability revogada aparece no próximo foco. Se for preciso reconferir na hora após um 401/403, passe o `retry` do App como prop pelo caminho pages.tsx:303, sem um segundo hook.
3) tests/observability/system-health-ui-v1.test.tsx: renderizar `<PlatformCapabilitiesProviderV1 value={identity().capabilities}><SystemHealthPageV1 /></PlatformCapabilitiesProviderV1>`; remover o mock '/api/me' (linha 86) e as asserções `readIdentity` (linha 259). Reescrever o caso 'discards the previous identity sample…' (264-289) como troca de `key` do provider/shell. Ajustar também tests/area-error-boundary-v1.test.tsx e tests/ui-hardening.test.ts, se renderizarem a página.
4) Validar: na aba Rede, abrir Saúde deve gerar só POST /api/platform/system-health, sem GET /api/me; alternar o foco da janela deve gerar um único /api/me.

**Ganho**

Corta um round-trip em série na abertura da Saúde, metade dos /api/me em cada foco e a mensagem falsa de 'não autorizado' quando /api/me falha por indisponibilidade. A autorização passa a ter uma única fonte no cliente.

**Risco / cuidados da correção**

Baixo e médio nos testes: as suítes de UI da Saúde precisam ser adaptadas ao provider. O comportamento real fica coberto pelo key do AdminShell.

---

### DES-013 · BAIXA · lifecycle_snapshot.data_version nunca é lida e força UPDATE de todas as contas a cada sincronização da Relação

| Campo | Valor |
|---|---|
| Local | [`migrations/student-portal/0019_remove_legacy_projection_v1.sql:114-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0019_remove_legacy_projection_v1.sql#L114-L118) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C04 |
| Outros locais | [`migrations/student-portal/0007_lifecycle_integration_v1.sql:11-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0007_lifecycle_integration_v1.sql#L11-L15)<br>[`migrations/student-portal/0007_lifecycle_integration_v1.sql:128-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0007_lifecycle_integration_v1.sql#L128-L132)<br>[`server/student-portal/admin/seal-source-batch-v1.ts:58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/seal-source-batch-v1.ts#L58)<br>[`server/student-portal/publication/self-projection-reader-v1.ts:64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/self-projection-reader-v1.ts#L64)<br>[`server/student-portal/integration/year-reset/writer-v1.ts:47-54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/integration/year-reset/writer-v1.ts#L47-L54) |

**Evidência**

`````sql
0019:114-118: `INSERT INTO student_portal.lifecycle_snapshot (account_id,class_id,data_version) VALUES (v_account.id,v_class,v_revision.academic_generation||':'||v_revision.academic_counter::text) ON CONFLICT (account_id) DO UPDATE SET class_id=EXCLUDED.class_id,data_version=EXCLUDED.data_version WHERE lifecycle_snapshot.class_id IS DISTINCT FROM EXCLUDED.class_id OR lifecycle_snapshot.data_version IS DISTINCT FROM EXCLUDED.data_version;`. A coluna foi criada em 0007:14. As leituras de lifecycle_snapshot pegam só class_id (server/student-portal/admin/seal-source-batch-v1.ts:58,65 `'observed_class',l.class_id`; server/student-portal/publication/self-projection-reader-v1.ts:64,73 `l.class_id AS observed_class`); nenhum código nem teste lê data_version. A sincronização roda a cada mudança de Relação (server/student-portal/integration/year-reset/writer-v1.ts:47-54), e essa mudança sempre incrementa academic_counter. Snapshot: lifecycle_snapshot tem 385 linhas e 2.302 UPDATEs.
`````

**Problema**

Em synchronize_profiles_v1, o upsert `INSERT INTO student_portal.lifecycle_snapshot (account_id,class_id,data_version) VALUES (v_account.id,v_class,v_revision.academic_generation||':'||v_revision.academic_counter::text) ON CONFLICT (account_id) DO UPDATE SET class_id=EXCLUDED.class_id,data_version=EXCLUDED.data_version WHERE lifecycle_snapshot.class_id IS DISTINCT FROM EXCLUDED.class_id OR lifecycle_snapshot.data_version IS DISTINCT FROM EXCLUDED.data_version;` (0019:114-118) grava a revisão acadêmica atual em toda conta. A coluna foi criada em 0007:11-15 e nenhum código a lê: as únicas leituras pegam class_id (server/student-portal/admin/seal-source-batch-v1.ts:58,65 e server/student-portal/publication/self-projection-reader-v1.ts:64,73; a própria função lê só class_id em 0019:95). A sincronização roda quando a Relação muda (server/student-portal/integration/year-reset/writer-v1.ts:47-54), logo depois de record_gradebook_change_v1 incrementar academic_counter. Por isso a condição `data_version IS DISTINCT FROM` é sempre verdadeira e as cerca de 385 linhas são reescritas, mesmo sem mudança de turma. São escritas dentro da transação de importação, que segura o lock (613,2026). O ganho é pequeno (snapshot: 2.302 UPDATEs, ≈6 sincronizações), mas a coluna é morta e o WHERE é ineficaz.

**Correção necessária (passo a passo, linha a linha)**

Fazer na MESMA migration que recriar synchronize_profiles_v1 para retirar o UPDATE de publication_job (achado 2, etapa 3), para recriar a função uma única vez: migrations/student-portal/00NN_..._v1.sql com `BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s';`.
1) Fonte do corpo: synchronize_profiles_v1 é um dos cinco corpos opacos (docs/infra/supabase-current-baseline-v1/README.md:11-17), cujo hash difere da 0019. O mesmo README registra que completar esses corpos exige fonte pública exata ou aprovação específica de uma exportação restrita e revisada. Pedir essa aprovação ao responsável antes de usar `pg_get_functiondef('student_portal.synchronize_profiles_v1(boolean)'::regprocedure)`, comparar o resultado com 0019:22-122 e só então redigir a migration. Não partir da 0019 às cegas.
2) Recriar a função (CREATE OR REPLACE com a mesma assinatura, SECURITY DEFINER e `SET search_path=pg_catalog,student_portal`) alterando só o upsert. ANTES: `INSERT INTO student_portal.lifecycle_snapshot (account_id,class_id,data_version) VALUES (v_account.id,v_class,v_revision.academic_generation||':'||v_revision.academic_counter::text) ON CONFLICT (account_id) DO UPDATE SET class_id=EXCLUDED.class_id,data_version=EXCLUDED.data_version WHERE lifecycle_snapshot.class_id IS DISTINCT FROM EXCLUDED.class_id OR lifecycle_snapshot.data_version IS DISTINCT FROM EXCLUDED.data_version;` → DEPOIS: `INSERT INTO student_portal.lifecycle_snapshot (account_id,class_id) VALUES (v_account.id,v_class) ON CONFLICT (account_id) DO UPDATE SET class_id=EXCLUDED.class_id WHERE lifecycle_snapshot.class_id IS DISTINCT FROM EXCLUDED.class_id;`. Se v_revision só for usada nesse ponto, remover também a sua leitura e declaração.
3) Na mesma transação, depois da função: `ALTER TABLE student_portal.lifecycle_snapshot DROP COLUMN data_version;` (a CHECK da coluna cai junto). O GRANT SELECT ao student_portal_app (0007:18) continua válido.
4) Testes: tests/student-portal/lifecycle/lifecycle-service-v1.test.ts:204 já lê só class_id. Acrescentar a asserção de que uma segunda sincronização sem mudança de turma não altera o xmin das linhas de lifecycle_snapshot. Rodar tests/student-portal/admin/atomic-publication-v2.postgres.ts (usa synchronize_profiles_v1 em 668-674) e o job postgres de deploy-student-portal.yml.
5) Em produção, comparar n_tup_upd de student_portal.lifecycle_snapshot antes e depois da próxima importação da Relação.

**Ganho**

Cerca de 385 UPDATEs a menos por importação da Relação, uma transação de importação mais curta sob o lock do ano e uma coluna morta a menos.

**Risco / cuidados da correção**

Baixo. O único risco é recriar a função a partir de uma fonte diferente da que está em produção; por isso o passo 1 é obrigatório.

<details><summary>Notas da verificação</summary>

Verificador: O problema é real: data_version só é escrita (0019:114-118) e nenhuma leitura em server ou testes a usa (seal-source-batch-v1.ts:58-65 e self-projection-reader-v1.ts:64-73 leem só class_id). Como o valor muda a cada revisão, o WHERE do upsert nunca evita a escrita. Ajustes necessários: (1) o ganho é pequeno, porque as sincronizações da Relação são raras (2.302 UPDATEs / 385 linhas ≈ 6 execuções); (2) synchronize_profiles_v1 está entre os corpos opacos da baseline, e o README da baseline exige aprovação específica para exportar uma definição privada. O passo 1 não pode ser um simples pg_get_functiondef. A recriação deve ser feita uma única vez, junto com a etapa de migration do achado 2, que altera a mesma função.

</details>

---

### DES-014 · BAIXA · server_time é calculado e descartado, enquanto status() e acquireLease fazem outra consulta para obter o mesmo relógio e o 'live'

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:716-720`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L716-L720) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C08 |
| Outros locais | [`server/attendance/service-v2.ts:178`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L178)<br>[`server/attendance/service-v2.ts:2233`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2233)<br>[`server/attendance/service-v2.ts:1506`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1506)<br>[`server/attendance/service-v2.ts:2211`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2211)<br>[`server/attendance/service-v2.ts:1192`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1192) |

**Evidência**

`````ts
service-v2.ts:178 (school): `'SELECT *,clock_timestamp()::text AS server_time FROM attendance.school_state_v2 WHERE academic_year=$1 FOR UPDATE'` e 2233 (statusRead): `'SELECT *,clock_timestamp()::text AS server_time FROM attendance.school_state_v2 WHERE academic_year=$1'`. Grep por server_time: não é lido em lugar nenhum. Mesmo assim, status() faz em 716-719 `SELECT clock_timestamp()::text AS now,lease_until>clock_timestamp() AS live FROM attendance.school_state_v2 WHERE academic_year=$1`, e acquireLease faz em 1506-1509 `SELECT lease_until>clock_timestamp() AS live FROM attendance.school_state_v2 WHERE academic_year=$1`, logo depois de school() ter lido a mesma linha. statusRead (2211-2224) ainda faz duas idas ao banco só para checar existência (`SELECT 1 AS known FROM device_status_v2` e `SELECT 1 AS present FROM school_state_v2`) antes de ler a linha de novo. Em collectionEvents (1192), `JOIN attendance.source_row_v2 s ON s.batch_id=p.batch_id AND s.record_key=p.record_key` não usa `s` em nada, e a FK origin_v2(batch_id,record_key) → source_row_v2 (migrations/attendance/0001_frequency_v2.sql:76) já garante a existência.
`````

**Problema**

status é a chamada mais frequente do sistema: cada computador a cada 30 s perto da agenda e cada painel do ADM aberto a cada 30 s. Ela gasta pelo menos uma ida extra ao banco (duas no caminho rápido) para dados que a consulta anterior já poderia trazer. acquireLease também gasta uma consulta extra com a linha já travada em FOR UPDATE, e a coluna server_time é computada sem uso. Somam-se joins inúteis em collectionEvents, que roda dentro do lock exclusivo do ano.

**Correção necessária (passo a passo, linha a linha)**

1. service-v2.ts:178 e 2233: trocar `clock_timestamp()::text AS server_time` por `clock_timestamp()::text AS server_time, lease_until>clock_timestamp() AS live`.
2. status() 716-721: apagar a consulta `clock` e usar `const live = truth(row.live);` e `serverTime: iso(row.server_time)` (730). A diferença de milissegundos é irrelevante para o diagnóstico de relógio do Coletor, que usa tolerância de 5 s.
3. acquireLease 1506-1514: apagar a consulta e usar `if (truth(row.live) && (row.lease_device !== actor.deviceId || row.lease_actor !== actor.actorId)) fail('lease-busy');`. A linha está em FOR UPDATE desde school(), então só o tempo pode mudar o resultado.
4. statusRead 2211-2224: unificar as duas checagens em uma consulta: `SELECT EXISTS(SELECT 1 FROM attendance.school_state_v2 WHERE academic_year=$1) AS present, ($2::uuid IS NULL OR EXISTS(SELECT 1 FROM attendance.device_status_v2 WHERE academic_year=$1 AND device_id=$2::uuid)) AS known` com `[year, actor.mode === 'device' ? device(actor) : null]`.
5. collectionEvents 1192: remover `JOIN attendance.source_row_v2 s ON s.batch_id=p.batch_id AND s.record_key=p.record_key`. O resultado é o mesmo por causa da FK.
Testes: os existentes em tests/attendance/postgres-v2.test.ts (status, lease e preferred) cobrem. Validação: npm run verify, e conferir com EXPLAIN que a consulta de collectionEvents perde o nó de join.

**Ganho**

Uma a duas idas ao banco a menos em cada status (a operação mais frequente), uma a menos em cada lease, menos trabalho de join na coleta com mudanças e menos tempo com a linha da escola e o lock do ano presos.

**Risco / cuidados da correção**

Baixo. Os valores vêm da mesma linha, lida milissegundos antes.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Um Grep por server_time só encontra as duas consultas que o calculam (178 e 2233), e nenhum leitor. status() refaz em 716-719 uma consulta só para obter `now` e `live`. acquireLease (1506-1509) relê lease_until da linha que school() já trouxe em FOR UPDATE. statusRead (2211-2224) faz duas idas ao banco só para checar existência. Em collectionEvents (1192), o JOIN com source_row_v2 não usa nenhuma coluna de `s`, e a FK origin_v2(batch_id,record_key) → source_row_v2 (migrations/attendance/0001:73) garante uma correspondência 1:1. O PostgreSQL não elimina INNER JOIN, então a remoção economiza trabalho de verdade. Usar row.live da mesma leitura é até mais coerente que o código atual: em statusRead sem FOR UPDATE, a releitura em READ COMMITTED pode ver um lease_until diferente do row.lease_device e do row.lease_until usados no objeto `lease`. A diferença de milissegundos no serverTime é irrelevante para a tolerância de 5 s. A severidade baixa é justa para o caminho mais frequente.

</details>

---

### DES-015 · BAIXA · heartbeat, lease e release pegam o lock EXCLUSIVO do ano (o mesmo das importações de notas) sem registrar escrita para o reset

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:2317-2320`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2317-L2320) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C08 |
| Outros locais | [`server/attendance/service-v2.ts:137`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L137)<br>[`server/attendance/service-v2.ts:2292`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2292)<br>[`server/attendance/service-v2.ts:2204`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2204)<br>[`server/student-portal/integration/year-reset/proof-v1.ts:29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/integration/year-reset/proof-v1.ts#L29)<br>[`server/gradebook/persistence/postgres/postgres-database-v1.ts:287`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/postgres-database-v1.ts#L287) |

**Evidência**

`````ts
service-v2.ts:2317-2319:
  if (input.operation === 'status') return statusRead(tx, input.academicYear, actor);
  await lockResetWriterV1(tx, input.academicYear);
  await lockDevice(tx, actor);
lockResetWriterV1 (server/student-portal/integration/year-reset/writer-v1.ts:12 → proof-v1.ts:29-34) executa `pg_advisory_xact_lock_shared(613,0)` e depois `pg_advisory_xact_lock(613,$year)`, que é exclusivo. Mas service-v2.ts:137 define `const UNLEASED = new Set(['heartbeat', 'lease', 'release']);`, e 2292 tem `if (!UNLEASED.has(input.operation)) await recordFrequencyResetWriteV2(...)`, ou seja, essas operações já não são tratadas como escrita que o reset precisa ver. O comentário em 2204-2206 reconhece que "the year's exclusive lock that grade imports, the Auditoria and the OneDrive reading hold for seconds". A conexão usa `lock_timeout: options.lockTimeoutMilliseconds ?? 5000` (server/gradebook/persistence/postgres/postgres-database-v1.ts:287).
`````

**Problema**

As operações de rotina do computador (heartbeat periódico durante a coleta, pedido e devolução da vez) entram na fila do lock exclusivo do ano atrás de importações de notas, da Auditoria e da leitura do OneDrive. Com lock_timeout de 5 s, uma importação mais longa faz essas operações falharem com 55P03, o que vira 503 'unavailable', grava falha no rastro e atrasa o início da coleta. Para excluir um reset, basta o lock compartilhado (613,0), que é o que statusRead já usa. Essas operações não registram escrita para o reset de qualquer forma.

**Correção necessária (passo a passo, linha a linha)**

service-v2.ts:2318: ANTES `await lockResetWriterV1(tx, input.academicYear);`; DEPOIS:
  if (UNLEASED.has(input.operation)) await lockYearResetSharedV1(tx);
  else await lockResetWriterV1(tx, input.academicYear);
lockYearResetSharedV1 já é importado (linha 38). A ordem de locks continua compatível: reset (613,0) exclusivo, depois dispositivo, depois linha da escola. Como as UNLEASED não pegam (613,ano), não surge ciclo com os escritores. Antes de aplicar, confirmar com o responsável pelo reset anual que os recibos de heartbeat/lease/release continuam fora da prova do reset, como já acontece hoje por não chamarem recordFrequencyResetWriteV2. Teste: em tests/attendance/postgres-v2.test.ts, abrir uma transação paralela que segure `pg_advisory_xact_lock(613,2026)` e verificar que heartbeat e lease concluem sem esperar, enquanto collect continua esperando. Validação: npm run verify. Em produção, a contagem de failure_v2 com detail 'sqlstate:55P03' em operation heartbeat/lease deve zerar.

**Ganho**

Heartbeat e lease deixam de disputar o lock com as importações de notas: menos 55P03, menos falhas no rastro e início de coleta sem esperas de segundos.

**Risco / cuidados da correção**

Médio-baixo. Muda a coordenação de locks e por isso precisa do aval de quem mantém o reset anual. A semântica de registro de escrita não muda.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. runOperation chama lockResetWriterV1 (2318) para toda operação que não seja status, e isso faz pg_advisory_xact_lock_shared(613,0) e em seguida pg_advisory_xact_lock(613,ano), que é exclusivo (proof-v1.ts:29-34). As operações UNLEASED (137) não registram escrita para o reset (2292). O próprio comentário de 2204-2206 reconhece que importações, Auditoria e leitura do OneDrive seguram esse lock por segundos, com lock_timeout de 5 s (postgres-database-v1.ts:287), que vale também para locks advisory. Verifiquei a ordem de locks proposta: shared(613,0), depois dispositivo, depois linha da escola. Nenhum caminho segura a linha da escola e depois pede (613,ano), porque collectStudentReportV2 roda a Conciliação fora dessa transação. Também não há ciclo com os escritores. O execute do reset (exclusivo em 613,0) continua bloqueando heartbeat, lease e release. A correção pede corretamente o aval de quem mantém o reset. A severidade baixa e a confiança média estão adequadas.

</details>

---

### DES-016 · BAIXA · Conexão curta ao Postgres e cache 'em voo' duplicados em três módulos; Grupos abre de 2 a 4 conexões em sequência por pedido

| Campo | Valor |
|---|---|
| Local | [`server/auth/access-grants-v1.ts:58-75`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/access-grants-v1.ts#L58-L75) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
| Outros locais | [`server/auth/session-revocation-v1.ts:31-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session-revocation-v1.ts#L31-L47)<br>[`server/auth/session-revocation-v1.ts:99-168`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session-revocation-v1.ts#L99-L168)<br>[`server/platform/groups/groups-store-v1.ts:43-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L43-L62)<br>[`server/platform/groups/groups-delete-v1.ts:163-200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-delete-v1.ts#L163-L200)<br>[`server/platform/access-http-v1.ts:138-151`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/access-http-v1.ts#L138-L151) |

**Evidência**

`````ts
server/auth/access-grants-v1.ts:58-75, server/auth/session-revocation-v1.ts:31-47, server/platform/groups/groups-store-v1.ts:43-62 — mesmo bloco:
  type HyperdriveBindingV1 = { readonly connectionString: string };
  const withDatabase = async (run) => {
    const db = await createGradebookPostgresDatabaseV1(connectionString, { maximumConnections: 1, connectTimeoutSeconds: 3, statementTimeoutMilliseconds: 3000 });
    try { return await run(db); } finally { await db.close().catch(() => undefined); }
  };
Cache com Promise em voo, 'settled', 'until', limite 1000 com clear(): access-grants-v1.ts:220-305 e session-revocation-v1.ts:99-168.
Grupos: create-group chama store.managedGroups() (groups-http-v1.ts:304), recordV1 (:340) e store.addManagedGroup (:348) — 3 conexões; o callback de exclusão (groups-delete-v1.ts:141, 163-165, 180, 189) abre managedGroups, a transação do lock e, dentro dela, removeManagedGroup e recordV1 em conexões novas enquanto a do lock segue aberta.
Acessos PUT: change + list + history (access-http-v1.ts:138, 151) — 3 conexões.
`````

**Problema**

Cada chamada ao repositório cria um cliente postgres.js e uma conexão nova (TLS/handshake ao Hyperdrive), mesmo quando o pedido faz várias leituras/escritas seguidas; no callback de exclusão, até 3 conexões do gradebook_app ficam simultâneas por causa do lock. A lógica de cache compartilhado foi copiada nos dois módulos de autenticação, com as mesmas constantes ajustadas à mão.

**Correção necessária (passo a passo, linha a linha)**

1) Criar em server/gradebook/persistence/postgres/postgres-database-v1.ts (já é o módulo compartilhado) export async function withShortDatabaseV1<T>(env: RuntimeEnv, run: (db) => Promise<T>): Promise<T | null> que lê env.PROD_DB.connectionString, aplica as opções curtas e fecha no finally; remover as três cópias de HyperdriveBindingV1/withDatabase.
2) Grupos: em groups-context-v1.ts:318-324 criar o store sobre um único lazyGradebookDatabaseV1 (já existe em lazy-gradebook-database-v1.ts) e fechá-lo no finally de handleGroupsRequestV1 (groups-http-v1.ts:435-473) e de handleGroupDeleteCallbackV1; recordV1/removeManagedGroup passam a usar a mesma conexão (ou a transação do lock quando estiverem dentro dela).
3) Extrair o cache de access-grants-v1.ts:220-305 e session-revocation-v1.ts:99-168 para um helper genérico em server/http/shared-flight-v1.ts (createFlightCacheV1<T>({ ttlMs, failureMs, pendingMs, limit })), mantendo os mesmos tempos e a semântica 'gravação local nunca é sobrescrita pela leitura em voo'.
4) Testes: tests/admin-session-revocation-v1.test.ts, tests de acessos e tests/admin-groups-v1.test.ts usam as portas injetadas (setXForTestsV1) e devem passar sem mudança; acrescentar teste do helper de cache.
5) Validação: em produção, criar grupo e excluir grupo; pg_stat_activity com application_name ecossistema-escola-gradebook não deve mostrar mais de uma conexão por pedido de Grupos.

**Ganho**

Menos handshakes por pedido administrativo, menos conexões simultâneas do gradebook_app e ~120 linhas duplicadas a menos.

**Risco / cuidados da correção**

Médio-baixo: o cache de revogação é sensível; manter exatamente os tempos e cobrir com os testes existentes.

---

### DES-017 · BAIXA · Fechar ou reabrir o Conselho registra mudança acadêmica com escopo vazio e força a preparação completa do Portal para o ano inteiro

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/council/relational-council-v3.ts:833-843`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L833-L843) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C10 |
| Outros locais | [`migrations/student-portal/0010_incremental_publication_v3.sql:94`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0010_incremental_publication_v3.sql#L94)<br>[`migrations/student-portal/0002_policy_publication_revision_v1.sql:214-218`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0002_policy_publication_revision_v1.sql#L214-L218)<br>[`tests/student-portal/revisions/council-revisions-v1.test.ts:117-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/revisions/council-revisions-v1.test.ts#L117-L118) |

**Evidência**

`````ts
relational-council-v3.ts:834-843
  const academicChange = request.operation === 'close' || request.operation === 'reopen' || (request.operation === 'decision' && (...));
  await recordResetWriteV1(db, request.year, 'council', { changed: academicChange, studentIds: request.operation === 'decision' ? [request.studentId] : [] });
migrations/student-portal/0010_incremental_publication_v3.sql:94: `COALESCE(bool_or(cardinality(student_ids)=0 OR cause NOT IN('marks','relation','council')),true)` → unknown_scope → preparação completa.
O Portal só lê a decisão (migrations/student-portal/0002_policy_publication_revision_v1.sql:214-218, view academic_council_decision_v1 sobre gradebook.conselho_decisao), nunca conselho_sessao ou conselho_fechamento. A decisão já é publicada no comando 'decision' com [studentId].
`````

**Problema**

Abrir e fechar a sessão não altera nenhum dado que o Portal mostra. Mesmo assim, close e reopen gravam affects_academic=true com student_ids vazio, o que a publicação incremental trata como escopo desconhecido e leva a reprocessar todos os alunos do ano (cerca de 800). No fim do ano isso se repete para cada turma (29) e a cada reabertura.

**Correção necessária (passo a passo, linha a linha)**

Opção A, que preserva a semântica 'acadêmica' testada: limitar o escopo à turma. Em execute, para close/reopen, ler `SELECT aluno_id FROM gradebook.vinculo WHERE ano=$1 AND turma_id=$2 AND situacao IS DISTINCT FROM 6` e passar esses ids em studentIds no lugar de [].
Opção B, se o responsável confirmar que fechar/reabrir não muda o Portal: ANTES `request.operation === 'close' || request.operation === 'reopen' || (request.operation === 'decision' && ...)` DEPOIS `request.operation === 'decision' && (previousDecision === null || integer(previousDecision.decisao) !== request.decision)`. recordResetWriteV1 continua sendo chamado (reset_counter e live updates seguem iguais).
Testes: tests/student-portal/revisions/council-revisions-v1.test.ts:117-118 hoje espera incremento acadêmico em close/reopen. Na opção A, ajustar o toEqual da linha 131-135 para incluir os ids da turma; na opção B, trocar `true` por `false` em 117-118.
Validar: após close, `SELECT student_ids FROM student_portal.revision_event WHERE cause='council' ORDER BY occurred_at DESC LIMIT 1` não pode estar vazio com affects_academic=true.

**Ganho**

Evita uma republicação completa do Portal por fechamento ou reabertura de turma.

**Risco / cuidados da correção**

Médio-baixo. O teste atual consagra o comportamento, e a opção B depende de confirmar que nenhum leitor futuro do Portal usa o estado da sessão.

---

### DES-018 · BAIXA · Importação da Relação faz um SELECT por aluno e um por turma, embora a prévia já tenha lido todos sob o mesmo lock

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/import/relational-import-writer.ts:464-477`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L464-L477) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C10 |
| Outros locais | [`server/gradebook/application/import/relational-import-writer.ts:209-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L209-L216)<br>[`server/gradebook/application/import/relational-import-writer.ts:572-583`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L572-L583)<br>[`server/gradebook/application/import/relational-import-writer.ts:1152`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L1152) |

**Evidência**

`````ts
relational-import-writer.ts:464-468 (por componente com aluno existente)
  const current = await first<Row>(database, 'SELECT nome FROM gradebook.aluno WHERE id = $1 AND ano = $2', [alunoId, request.ano]);
:209-216 (por turma do arquivo)
  for (const source of request.turmas) { const current = await first<Row>(database, `SELECT id, codigo, nome, etapa, turno FROM gradebook.turma WHERE ano = $1 AND upper(btrim(codigo)) = upper(btrim($2))`, ...
A prévia, no mesmo transaction e após o lock exclusivo (613, ano) da linha 1152, já leu tudo: 572-576 `SELECT id, codigo, nome, etapa, turno FROM gradebook.turma WHERE ano=$1` e 577-583 `SELECT v.turma_id, v.numero, v.aluno_id, ..., a.nome ... FROM gradebook.vinculo v JOIN gradebook.aluno a ...`. FK vinculo_aluno_ano_fk (0001_current_schema.sql:294) garante que o aluno é do mesmo ano.
`````

**Problema**

Com 781 alunos e 29 turmas em produção (db-snapshot), toda Relação alterada ou importada manualmente faz cerca de 810 round-trips sequenciais via Hyperdrive para dados que já estão em memória. Isso acontece dentro da transação que segura o lock exclusivo do ano, bloqueando importações de notas e comandos do Conselho enquanto dura. A checagem 'Aluno existente fora do ano' (469-471) é redundante pela FK.

**Correção necessária (passo a passo, linha a linha)**

1) previewRelationV9 (567-606): retornar `{ existing, classRows }` em vez de só `existing`.
2) persistRelation (608-645): `const { existing, classRows } = await previewRelationV9(...)`; `const studentNames = new Map(existing.map((b) => [b.alunoId, b.nome]));`.
3) resolveRelationComponentStudentV9 (447-479) recebe studentNames. ANTES (464-471): `const current = await first<Row>(database, 'SELECT nome FROM gradebook.aluno WHERE id = $1 AND ano = $2', ...); if (!current) throw new RelationalImportErrorV9('conflict', ...); if (String(current.nome) !== component.preferred.nome) {...}` DEPOIS: `const currentName = studentNames.get(alunoId); if (currentName === undefined) throw new Error('relation-seed-student-missing'); if (currentName !== component.preferred.nome) { await changedRun(... UPDATE ...); studentNames.set(alunoId, component.preferred.nome); }`.
4) resolveRelationClasses (203-269): receber um Map por classKey(codigo) montado de classRows e trocar o SELECT 210-216 por lookup (`const current = existingClasses.get(classKey(source.codigo))`).
5) Testes: tests/gradebook/import/relational-import-native-v9.test.ts, relational-import-idempotency-v11.test.ts e relational-import-performance-v11.test.ts (contagem de statements) devem continuar verdes; ajustar o esperado de statements se houver.

**Ganho**

Cerca de 800 consultas a menos por importação de Relação e menos tempo segurando o lock exclusivo do ano.

**Risco / cuidados da correção**

Baixo. Os dados vêm do mesmo transaction, sob o mesmo lock.

---

### DES-019 · BAIXA · Curinga em PROCV/CORRESP recompila a expressão regular a cada linha e usa regex com retrocesso (risco de travar o Worker)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:158-171`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L158-L171) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:203-210`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L203-L210)<br>[`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:301-307`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L301-L307)<br>[`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:320-324`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L320-L324) |

**Evidência**

`````ts
functions-v1.ts:301-307. A regex é recriada a cada comparação:
```ts
303    if (/[*?~]/u.test(a)) return wildcardV1(a).test(b);
```
chamada em 322 para cada linha: `values.findIndex((value) => value !== null && lookupEqualV1(lookup, value))`.
functions-v1.ts:166. Cada `*` vira um `[\s\S]*` numa regex com âncoras:
```ts
166    else if (char === '*') source += String.raw`[\s\S]*`;
170  return new RegExp(`^${source}$`, 'iu');
```
`````

**Problema**

Há dois problemas. (1) Um PROCV com curinga sobre N linhas compila N expressões regulares iguais. (2) Um critério com muitos `*`, como '*a*a*a*a*b', aplicado a um texto longo (até 32.767 caracteres por célula) faz o motor de regex do V8 retroceder em tempo polinomial ou exponencial. O processamento fica travado até o limite de CPU da invocação (30 s), com o desfecho LINKS-UNREACHABLE. O conteúdo vem das planilhas dos professores, que são editáveis.

**Correção necessária (passo a passo, linha a linha)**

1) functions-v1.ts:158-171. Trocar a regex por um comparador linear com retrocesso só até o último `*`:
```ts
type GlobV1 = ReadonlyArray<{ k: 'star' } | { k: 'one' } | { k: 'char'; c: string }>;
function globV1(pattern: string): GlobV1 {
  const out: { k: 'star' } | { k: 'one' } | { k: 'char'; c: string }[] = [];
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i]!;
    if (ch === '~' && i + 1 < pattern.length) out.push({ k: 'char', c: pattern[++i]!.toLocaleUpperCase('pt-BR') });
    else if (ch === '*') out.push({ k: 'star' });
    else if (ch === '?') out.push({ k: 'one' });
    else out.push({ k: 'char', c: ch.toLocaleUpperCase('pt-BR') });
  }
  return out;
}
function globMatchV1(glob: GlobV1, value: string): boolean {
  const t = value.toLocaleUpperCase('pt-BR');
  let p = 0, i = 0, star = -1, mark = 0;
  while (i < t.length) {
    const g = glob[p];
    if (g && (g.k === 'one' || (g.k === 'char' && g.c === t[i]))) { p++; i++; }
    else if (g?.k === 'star') { star = p++; mark = i; }
    else if (star >= 0) { p = star + 1; i = ++mark; }
    else return false;
  }
  while (glob[p]?.k === 'star') p++;
  return p === glob.length;
}
```
A declaração `out` deve levar parênteses no tipo: `({ k: 'star' } | …)[]`.
2) functions-v1.ts:206-208 (textCriteriaV1). Trocar `pattern.test(value)` por `globMatchV1(pattern, value)`, com `const pattern = /[*?~]/u.test(operand) ? globV1(operand) : null`.
3) functions-v1.ts:320-324 (findV1, busca exata). Montar o padrão uma vez antes do findIndex: `const glob = typeof lookup === 'string' && /[*?~]/u.test(lookup) ? globV1(lookup) : null;`. Usar `glob ? typeof value === 'string' && globMatchV1(glob, value) : lookupEqualV1(lookup, value)` e tirar o ramo de curinga de lookupEqualV1 (303).
4) Testes unitários: 'Ana*' casa com 'ANA MARIA', 'A?a' casa com 'Ana', '~*' casa só com '*', e '*a*a*a*a*b' contra 'a'.repeat(30000) termina em menos de 100 ms. Rodar de novo 'one formula per function' (COUNTIFS com "x"). Validar com vitest.

**Ganho**

Busca com curinga em tempo linear, sem recompilação por linha e sem risco de travar a invocação por retrocesso.

**Risco / cuidados da correção**

Baixo. É preciso manter a mesma regra de maiúsculas e minúsculas, ou seja, a de sameTextV1.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado, e o risco é maior do que o descrito. Medi no Node 22 do ambiente a expressão que wildcardV1 gera para '*a*a*a*a*b' contra 'a'.repeat(200): levou cerca de 24 s. Com três '*' e 2.000 caracteres, cerca de 1,7 s. Ou seja, um texto de 200 caracteres já basta para chegar perto dos 30 s de CPU da invocação, e não são necessários 32 mil. lookupEqualV1 (303) recompila a expressão a cada linha dentro de findV1 (322). O conteúdo vem de planilhas editáveis, mas o efeito fica preso à invocação: o desfecho é LINKS-UNREACHABLE e a tentativa seguinte roda sem recálculo. Por isso a severidade baixa é aceitável. O comparador linear proposto está correto, com os parênteses na anotação de tipo de `out`, como o próprio achado ressalva.

</details>

---

### DES-020 · BAIXA · A mesma parte do ZIP é descompactada e passa pelo CRC várias vezes em cada atualização de vínculos (workbook.bin até 4 vezes, cada sheet 2 vezes)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/zip-package-v1.ts:118-127`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/zip-package-v1.ts#L118-L127) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C14 |
| Outros locais | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:1014`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L1014)<br>[`server/gradebook/onedrive-sync/links/formula-references-v1.ts:288-294`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/formula-references-v1.ts#L288-L294)<br>[`server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts:347-354`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts#L347-L354)<br>[`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:679`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L679) |

**Evidência**

`````ts
readZipEntryV1 (zip-package-v1.ts:118-127) não guarda nada entre chamadas. Numa atualização .xlsb com recálculo:
- formula-references-v1.ts:288 lê xl/workbook.bin e :292-294 lê todas as worksheets;
- recalc-v1.ts:1014 `if (!(await readZipEntryV1(input.pkg, 'xl/workbook.bin')))` descompacta o workbook inteiro só para testar se ele existe;
- workbook-model-v1.ts:347 lê workbook.bin de novo e :354 relê todas as worksheets;
- refresh-links-v1.ts:679 (recalcOnOpenPartV1) lê workbook.bin pela quarta vez.
Cada leitura também roda o crc32V1 byte a byte em JS (linhas 135-147).
`````

**Problema**

CPU desperdiçada no Worker notas-onedrive-sync, que já tem comentários sobre limites de CPU e memória (source-values-v1.ts:87, run-link-refresh-v1.ts:193-196). As maiores partes (sheets) são infladas e verificadas duas vezes, e o workbook.bin quatro.

**Correção necessária (passo a passo, linha a linha)**

1) zip-package-v1.ts: acrescente `export function hasZipEntryV1(pkg: ZipPackageV1, name: string): boolean { return pkg.entries.some((entry) => entry.name === name); }` e use em recalc-v1.ts:1014. ANTES: `if (!(await readZipEntryV1(input.pkg, 'xl/workbook.bin')))` DEPOIS: `if (!hasZipEntryV1(input.pkg, 'xl/workbook.bin'))`.
2) Cache por pacote só para partes pequenas e repetidas (workbook.bin, .rels, sharedStrings), sem segurar todas as sheets na memória:
  const smallPartsV1 = new WeakMap<ZipPackageV1, Map<string, Promise<Uint8Array | null>>>();
  em readZipEntryV1: `if (!/^xl\/worksheets\//u.test(name)) { const cache = smallPartsV1.get(pkg) ?? new Map(); smallPartsV1.set(pkg, cache); const hit = cache.get(name); if (hit) return hit; const read = inflateEntryV1(pkg, name); cache.set(name, read); return read; }`, onde inflateEntryV1 é o corpo atual.
Confira antes que nenhum chamador altere os bytes devolvidos. forceXlsbRecalcOnOpenV1 (external-link-cache-v1.ts:842) já copia com slice().
3) Opcional: passe as sheets já lidas por formula-references para readWorkbookModelV1 quando o recálculo estiver ligado.
4) Validação: tests/gradebook/onedrive-sync/links-v1.test.ts e recalc-v1.test.ts; compare o tempo (campo `ms` do resultado) antes e depois.

**Ganho**

Menos descompressões e CRCs por atualização: o workbook.bin passa de 4 para 1 e as checagens de existência deixam de custar descompressão.

**Risco / cuidados da correção**

Baixo, se o cache valer só para partes que não são sheets.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no fluxo refreshDestinationLinksV1 (refresh-links-v1.ts:465-517). Ele chama readLinkUseV1 (formula-references-v1.ts:288-294: workbook.bin mais todas as sheets), depois recalculateCellsV1 → recalculateLinkedCellsV1 (recalc-v1.ts:1014, que infla workbook.bin só para testar a existência, e readWorkbookModelV1, em workbook-model-v1.ts:347-354, que lê workbook.bin e todas as sheets de novo) e depois recalcOnOpenPartV1 (refresh-links-v1.ts:679). readZipEntryV1 não guarda nada entre chamadas, e cada leitura roda crc32V1 byte a byte (zip-package-v1.ts:135-147). O recálculo depende da configuração (sync-coordinator-v1.ts:697), como o próprio achado diz. A correção é segura: hasZipEntryV1, e cache só para partes que não são sheets, o que evita aumentar o pico de memória durante a leitura das fontes pelo SheetJS. forceXlsbRecalcOnOpenV1 copia os dados com slice() (external-link-cache-v1.ts:842), então o cache não é alterado por quem chama. O ganho é modesto, porque workbook.bin costuma ser pequeno, e a severidade baixa é adequada.

</details>

---

### DES-021 · BAIXA · Cópia da Relação numa pasta de planilhas ('ignored') é baixada e lida de novo a cada conferência, mesmo sem mudança

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/sync-rules-v1.ts:305-315`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-rules-v1.ts#L305-L315) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C12 |
| Outros locais | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1104-1105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1104-L1105)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1158`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1158)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:854`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L854)<br>[`server/gradebook/onedrive-sync/process-workbook-v1.ts:164-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/process-workbook-v1.ts#L164-L165) |

**Evidência**

`````ts
sync-rules-v1.ts:311-312 `const yearChanged = file.year !== undefined && file.year !== source.year; const kept = yearChanged || file.lastOutcome === 'ignored' ? rereadFileV1(file, now) : file;`
process-workbook-v1.ts:164-165 o leitor atual ainda produz 'ignored': `if (workbook === 'relacao' && input.sourceKind === 'folder') return { ...result('ignored', RELATION_OUTSIDE_SOURCE_CODE_V1), workbook };`
sync-coordinator-v1.ts:1104-1105 `const placed = placeFileV1(file, source, now); if (next || placed !== file) this.saveFile(placed);` — chamado para todo item listado em resyncSources (:1158: conferência das 03:00, religar a leitura, cursor 410) e em cada delta que inclua o item.
Execução (node sobre o módulo): arquivo 'ignored' com hash igual → observeFileV1 → 'idle'; placeFileV1 → 'pending' com processedHash null.
`````

**Problema**

A regra foi escrita para reler arquivos que o leitor antigo pulava, mas o leitor atual continua devolvendo 'ignored' para uma Relação dentro de pasta de professores (comportamento documentado em NOTAS_ONEDRIVE_SYNC.md:14). Assim, a cada observação o arquivo volta a 'pending' com processedHash e memória apagados: é baixado da Graph, lido inteiro (a Relação é a planilha mais pesada) e termina 'ignored' outra vez — toda noite, a cada religar/relistagem e a cada salvamento. Gasto inútil de Graph, CPU do leitor e uma vaga do paralelismo, e a linha aparece 'Na fila/Lendo' no painel sem motivo.

**Correção necessária (passo a passo, linha a linha)**

sync-rules-v1.ts:312 — reler um 'ignored' só quando a fonte do arquivo mudou (caso legítimo: o administrador cadastra a própria Relação como fonte de arquivo único, e então sourceOfV1 devolve a fonte 'file').
ANTES: `const kept = yearChanged || file.lastOutcome === 'ignored' ? rereadFileV1(file, now) : file;`
DEPOIS: `const kept = yearChanged || (file.lastOutcome === 'ignored' && file.sourceId !== source.itemId) ? rereadFileV1(file, now) : file;`
Atualizar o comentário de :301-304. Único chamador: sync-coordinator-v1.ts:1104. A migração de sync-coordinator-v1.ts:854 usa o mesmo critério e sai com o achado de código legado.
Testes em tests/gradebook/onedrive-sync/sync-rules-v1.test.ts: (a) 'ignored' na mesma fonte e mesmo ano → placeFileV1 devolve o mesmo objeto; (b) 'ignored' recolocado numa fonte de arquivo único → 'pending'. Validar com vitest nesse arquivo.

**Ganho**

Evita um download e uma leitura completa por cópia da Relação a cada conferência/relistagem, libera o paralelismo e deixa o painel coerente.

**Risco / cuidados da correção**

Baixo: o caso de mudar a Relação para fonte própria continua relendo; nenhum outro resultado depende de reler 'ignored' sem mudança.

---

### DES-022 · BAIXA · Operação 'list' de Grupos consulta `canDeleteGroupsV1` (Graph paginado) só depois de montar todos os grupos

| Campo | Valor |
|---|---|
| Local | [`server/platform/groups/groups-http-v1.ts:172-194`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L172-L194) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`server/platform/groups/groups-delete-v1.ts:44-49`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-delete-v1.ts#L44-L49)<br>[`server/platform/groups/groups-graph-v1.ts:203-210`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-graph-v1.ts#L203-L210) |

**Evidência**

`````ts
groups-http-v1.ts:174-192:
```
const managed = await (store?.managedGroups() ?? Promise.resolve([])).catch(...);
const groups = await Promise.all([ ...roleGroupsV1(env).map(...viewV1...), ...managed.map(...) ]);
return { ..., groups, canDelete: await canDeleteGroupsV1(context) };
```
`canDeleteGroupsV1` (groups-delete-v1.ts:44-49) chama, para quem não é o dono institucional, `graph.holdsDirectoryRole`, que pagina `/users/{id}/transitiveMemberOf?$select=id&$top=999` até 50 páginas (groups-graph-v1.ts:203-210). Isso não depende de `managed` nem de `groups`.
`````

**Problema**

A cada abertura ou atualização da tela Grupos, uma ida ao Graph (ou mais, se houver paginação) roda em série depois de leitura do banco + 2×(5+N) chamadas ao Graph, o que soma latência sem necessidade. A operação 'list' é chamada após cada criação, adição ou remoção na tela.

**Correção necessária (passo a passo, linha a linha)**

1) groups-http-v1.ts:172-193: dispare a checagem em paralelo:
```
case 'list': {
  const canDelete = canDeleteGroupsV1(context); // já captura erros e devolve false
  const managed = await (...);
  const groups = await Promise.all([...]);
  return { contractVersion: 1, state: 'ok', operation: 'list', groups, canDelete: await canDelete };
}
```
(`canDeleteGroupsV1` já faz `.catch(() => false)`, então não gera rejeição não tratada.)
2) Opcional: em groups-graph-v1.ts:203-210, avalie trocar a paginação de `transitiveMemberOf` por `POST /users/{id}/checkMemberObjects` com `{ ids: [roleObjectId] }`, uma única chamada. Antes, confirme que a permissão de aplicação atual (GroupMember.ReadWrite.All, User.Read.All) é suficiente para IDs de directoryRole; se não for, mantenha a paginação.
3) Validação: `npm run verify` (tests/admin-groups-v1.test.ts cobre `canDelete` em 'list').

**Ganho**

Uma ida ao Graph a menos no caminho crítico de cada carga da tela Grupos (centenas de ms).

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Em `case 'list'` (groups-http-v1.ts:172-193), `await canDeleteGroupsV1(context)` só começa depois de `managedGroups()` e do `Promise.all` de `viewV1`, que fazem 2 chamadas ao Graph por grupo (group + memberCount, linhas 141-144). Para quem não é o dono institucional, `canDeleteGroupsV1` (groups-delete-v1.ts:44-49) pagina `transitiveMemberOf` (groups-graph-v1.ts:203-210), sem depender de `managed` nem de `groups`. A função é `async` e já captura erros do Graph com `.catch(() => false)`, de modo que iniciá-la antes e aguardá-la depois não gera rejeição não tratada: nada entre o início e o `await` lança, pois `managedGroups` tem `.catch` e `viewV1` captura internamente. O ganho, de uma ida ao Graph a menos no caminho crítico, é real, e a mudança é trivial. O passo 2 já vem marcado como opcional e condicionado à verificação de permissões.

</details>

---

### DES-023 · BAIXA · Decisões individuais da Conciliação publicam 'relation' para todos os alunos do ano: captura completa e evento ao vivo para todo o Portal

| Campo | Valor |
|---|---|
| Local | [`server/student-identity/reconciliation/storage-v1.ts:136-152`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/storage-v1.ts#L136-L152) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C16 |
| Outros locais | [`server/student-identity/reconciliation/decisions-v1.ts:386`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/decisions-v1.ts#L386)<br>[`server/student-identity/reconciliation/remove-v1.ts:196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L196)<br>[`server/student-identity/reconciliation/remove-v1.ts:234`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L234)<br>[`server/student-identity/reconciliation/apply-v1.ts:197`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/apply-v1.ts#L197)<br>[`migrations/student-portal/0010_incremental_publication_v3.sql:84-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0010_incremental_publication_v3.sql#L84-L117)<br>[`migrations/student-portal/0017_security_event_priority_v1.sql:21-25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0017_security_event_priority_v1.sql#L21-L25)<br>[`server/student-portal/live/live-updates-v1.ts:252-262`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L252-L262)<br>[`migrations/gradebook-simplified/0015_student_reconciliation_v1.sql:167-174`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0015_student_reconciliation_v1.sql#L167-L174)<br>[`server/student-portal/integration/year-reset/writer-v1.ts:18-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/integration/year-reset/writer-v1.ts#L18-L41) |

**Evidência**

`````ts
storage-v1.ts:143-146:
  await tx.query(
    `SELECT student_portal.record_gradebook_change_v1($1::uuid,$2::smallint,$3,$4::integer::boolean,
      CASE WHEN $4::integer=1 THEN ARRAY(SELECT id FROM gradebook.aluno WHERE ano=$2) ELSE ARRAY[]::integer[] END,statement_timestamp())`,
    [crypto.randomUUID(), year, publish ? 'relation' : 'audit-treatment', publish ? 1 : 0],

decisions-v1.ts:386 (todas as decisões imediatas: name-source, class-link, smecel-only, resolve reject/release/confirm/separate): `await advanceV1(tx, request.academicYear, true);`
remove-v1.ts:196 e :234: `await advanceV1(tx, request.academicYear, true);`
apply-v1.ts:197 (inclusive lotes 'decision' de um único aluno): `await advanceV1(tx, request.academicYear, true);`
migrations/student-portal/0010_incremental_publication_v3.sql:84-98: sem mudança em academic_counter a captura retorna cedo; com causa 'relation' e student_ids = todos, `changed_ids` = todos os alunos.
migrations/student-portal/0017_security_event_priority_v1.sql:21-25: causa 'relation' gera evento de público 'student' com `NEW.student_ids` e `security_relevant`.
`````

**Problema**

advanceV1(tx, year, true) (storage-v1.ts:143-147) registra `record_gradebook_change_v1(..., 'relation', true, ARRAY(SELECT id FROM gradebook.aluno WHERE ano=$2), ...)`. A causa é 'relation' e a lista traz todos os alunos do ano. Isso tem três consequências. (a) No COMMIT, o trigger adiado em academic_revision chama capture_publication_source_v2 (migrations/student-portal/0010:72-136). Com changed_ids = todos, a captura recalcula publication_source_rows_v3 para o ano inteiro e roda pin_publication_auto_approval_v2, que reescreve todas as linhas de publication_auto_approval_v2. Tudo isso acontece dentro da transação que segura o lock do ano (contextV1 → lockResetWriterV1), o mesmo que o Coletor, a leitura do OneDrive e as importações esperam. (b) O trigger de revision_event (0017:21-25) enfileira um evento 'student' com todos os ids e security_relevant=true. live-updates-v1.ts:252-262 manda 'change' para todo socket de aluno conectado e reautoriza os sockets de segurança. (c) academic_counter avança, o que invalida o cache de selos (seal-cache-v1.ts:100) e o data_version do leitor acadêmico. Esse publish=true vale para toda decisão imediata (decisions-v1.ts:386: reject, release, confirm, separate imediato, smecel-only, class-link, name-source), para as duas etapas da exclusão de aluno (remove-v1.ts:196 e :234) e para lotes de decisão de um único aluno (apply-v1.ts:197). Várias dessas ações não mudam nada do que o Portal publica. O nome publicado vem de gradebook.student_presentation_v1 (gradebook-simplified/0015:167-174), que depende só de name_source e da observação do perfil. reject, release e smecel-only só gravam a decisão ou a flag. confirm, class-link e separate afetam somente os alunos envolvidos, pela confirmação de nascimento de account_birth_v1 (student-portal/0025:125-141) ou pelo perfil. No snapshot de produção, as decisões individuais ainda são poucas: 392 decisões para 386 vínculos, quase todas associações automáticas de relatórios. O ganho aparece quando o uso da Conciliação crescer, por exemplo no início do ano letivo. A captura é cara (a 0034 foi criada porque ela transbordava para disco).

**Correção necessária (passo a passo, linha a linha)**

1) storage-v1.ts:136-147, deixe o chamador informar o escopo:
   ANTES: `export async function advanceV1(tx: TxV1, year: number, publish = false): Promise<void> {`
   DEPOIS: `export async function advanceV1(tx: TxV1, year: number, publish: false | 'all' | readonly number[] = false): Promise<void> {
     // An empty list would be read by the capture as an unknown scope (full preparation).
     const scope = Array.isArray(publish) && publish.length === 0 ? false : publish;`
   SQL (linhas 144-146):
   ANTES: `CASE WHEN $4::integer=1 THEN ARRAY(SELECT id FROM gradebook.aluno WHERE ano=$2) ELSE ARRAY[]::integer[] END`
   DEPOIS: `CASE WHEN $4::integer=1 THEN CASE WHEN $5::text IS NULL THEN ARRAY(SELECT id FROM gradebook.aluno WHERE ano=$2) ELSE ARRAY(SELECT value::integer FROM jsonb_array_elements_text($5::text::jsonb)) END ELSE ARRAY[]::integer[] END`
   Parâmetros: `[crypto.randomUUID(), year, scope ? 'relation' : 'audit-treatment', scope ? 1 : 0, scope === false || scope === 'all' ? null : JSON.stringify([...new Set(scope)])]`.
2) decisions-v1.ts:34-43, acrescente `readonly publish?: false | 'all' | readonly number[];` em DecisionRecordV1 e preencha o campo em cada operação:
   - nameSourceDecisionV1 (linhas 90-95): `publish: 'all'`;
   - smecelOnlyDecisionV1 (linhas 130-140): `publish: false`;
   - resolveDecisionV1 (linhas 325-330): reject/release → `publish: false`; confirm → `publish: await studentIdsV1(tx, year, [uid])`;
   - separateDecisionV1 imediato (linhas 269-276) → `publish: await studentIdsV1(tx, year, [uid])`, porque o perfil é apagado e o nome publicado pode mudar;
   - classLinkDecisionV1 (linhas 164-178): acrescente `RETURNING l.student_uid::text` ao UPDATE de vínculos (164-168) e `RETURNING p.student_uid::text` ao de perfis (174-178), junte os uids e use `publish: await studentIdsV1(tx, year, uids)`. Não use false aqui: a revisão muda account_birth_v1 desses alunos.
   Crie em decisions-v1.ts um auxiliar privado: `async function studentIdsV1(tx, year, uids) { if (!uids.length) return []; return (await tx.query(`SELECT id FROM gradebook.aluno WHERE ano=$1 AND student_uid IN (SELECT value::uuid FROM jsonb_array_elements_text($2::text::jsonb))`, [year, JSON.stringify(uids)])).map((r) => Number(r.id)); }`.
   Em decideV1 (linha 386): `await advanceV1(tx, request.academicYear, step.publish ?? 'all');`. O padrão 'all' mantém o comportamento atual para qualquer operação nova que não declare escopo.
3) remove-v1.ts:196 → `await advanceV1(tx, request.academicYear, [student.id]);`. remove-v1.ts:234 → `await advanceV1(tx, request.academicYear, [Number(locked.id)]);` (o id foi lido antes do DELETE da linha 233). A captura incremental inclui os colegas da turma anterior via publication_source_v2 (0010:96-106).
4) apply-v1.ts:197: `await advanceV1(tx, request.academicYear, batch.purpose === 'decision' ? await studentIdsV1(...) : 'all');` (exporte o auxiliar ou leia o uid de `batch.resolution.studentUid`). Relatórios continuam com 'all'.
5) prepare-v1.ts:357 e decisions-v1.ts:402 já usam publish=false e não mudam. Nenhum contrato compartilhado nem migration muda: o enum de causas de record_gradebook_change_v1 já aceita 'relation' e 'audit-treatment'.
6) Testes em tests/student-portal/runtime/reconciliation-core.postgres.ts, lendo a última linha de student_portal.revision_event depois de cada operação: 'reject' → `cause='audit-treatment'` e `affects_academic=false`; 'name-source' → `cause='relation'` com todos os ids; 'confirm' → `student_ids` com um único id; 'class-link' → só os ids dos alunos da turma. Conferir também que student_portal.live_event_outbox_v1 recebe o evento 'admin' em todos os casos. Rodar `npm run verify` e os testes postgres da Conciliação (core, pending, remove).

**Ganho**

Uma decisão comum deixa de recalcular e diferenciar a fonte de publicação de todos os alunos dentro do lock do ano, de disparar pin_publication_auto_approval_v2 e de mandar todos os Portais conectados recarregar e reautorizar. A resposta da Conciliação fica mais rápida, o Coletor, o OneDrive e as importações esperam menos pelo lock e há menos escrita nas tabelas de publicação e de eventos.

**Risco / cuidados da correção**

Médio-baixo: é preciso garantir que nenhuma lista vazia seja publicada (vira captura completa) e manter 'all' em name-source. O CAS de revisão continua funcionando, porque publish=false também incrementa reset_counter e a revisão do escopo.

<details><summary>Notas da verificação</summary>

Verificador: O mecanismo existe: advanceV1 com publish=true chama record_gradebook_change_v1 com causa 'relation' e todos os ids de aluno do ano. Na captura (0010:84-117), changed_ids passa a ser o ano inteiro, e o trigger 0017 enfileira um evento 'student' marcado como security_relevant. Há três pontos a corrigir. (1) A atribuição ao snapshot está exagerada. O log tem 392 decisões e 386 vínculos, então quase todas as decisões são associações automáticas dos relatórios aplicados, e esse caminho continua publicando para todos. student_reconciliation_scope_v1 tem só 315 updates, contra 1792 capturas. As decisões individuais respondem hoje por uma fração pequena das capturas, e por isso a severidade cai para baixa. (2) A correção oferecia 'class-link → false'. Só que class-link marca review_required em vínculo e perfil, e isso muda student_portal.account_birth_v1 (0025:125-141, confirmação de nascimento usada pelo Portal). O seguro é publicar os ids afetados, não false. (3) Faltava dizer que o ADM continua sendo invalidado com publish=false: o evento 'admin' é sempre enfileirado (0017) e src/shared/live-data/live-refresh-v1.ts:147 invalida em qualquer evento do domínio gradebook.

</details>

---

### DES-024 · BAIXA · state() do catálogo de fotos abre 2 ou 3 transações e open() chama state() duas vezes

| Campo | Valor |
|---|---|
| Local | [`server/student-photos/catalog-repository-v1.ts:131-163`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/catalog-repository-v1.ts#L131-L163) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`server/student-photos/catalog-service-v1.ts:24-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/catalog-service-v1.ts#L24-L48)<br>[`server/student-photos/http/runtime-v1.ts:326-329`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L326-L329) |

**Evidência**

`````ts
catalog-repository-v1.ts:131-149:
  async state(context) {
    const family = await this.family(context.studentUid);            // transação 1
    let pending = null;
    if (family?.pending)
      pending = await this.transaction(async (tx) => { ... write_operation_v1 ... }); // transação 2
    const rows = await this.transaction((tx) => tx.query(`SELECT EXISTS(... asset_delivery_v1 ...)` // transação 3

catalog-service-v1.ts:27, 34-35 e 46-47:
    let family = await this.repository.family(context.studentUid);
    if (family?.assets.portrait) {
      const current = await this.repository.state(context);
    ...
    return this.repository.state(context);
`````

**Problema**

PhotoCatalogRepositoryV1.state() abre uma transação por consulta: `this.family()` (linhas 97-110 e 132), a leitura do recibo pendente quando há pendência (134-141) e o EXISTS de `asset_delivery_v1` (142-149). Cada `this.transaction` custa BEGIN, set_config, a consulta e COMMIT, ou seja, cerca de 4 idas e voltas pelo Hyperdrive com postgres.js `sql.begin`. Por isso state() gasta 2 transações sem pendência e 3 com pendência para montar um objeto que sairia de uma só consulta. Como as leituras ficam em snapshots diferentes, o estado pode combinar a pendência lida num instante com a fase do recibo lida em outro. A rota /state é chamada toda vez que o painel abre um aluno (student-photo-panel-v1.tsx:160, catalog-client-v1.ts:56, runtime-v1.ts:326-329). Em PhotoCatalogServiceV1.open() (catalog-service-v1.ts:24-48), `family()` é lido na linha 27, depois `state()` é chamado só para obter `portalReady` (linhas 35-36) e no fim `state()` roda de novo (linha 47). No caso comum (com retrato publicado e sem pendência), são 5 transações (family + 2 + 2), e 7 quando há pendência, sem contar as transações de autorização.

**Correção necessária (passo a passo, linha a linha)**

1) server/student-photos/catalog-repository-v1.ts:131-163: trocar o corpo de state() por uma única transação e uma única consulta:
const rows = await this.transaction((tx) => tx.query(
  `SELECT f.revision::text,f.pending_request::text,f.assets,o.receipt,
     EXISTS(SELECT 1 FROM student_photos.asset_delivery_v1 d WHERE d.student_uid=f.student_uid AND d.variant='portrait'
       AND d.source_asset=f.assets->'portrait' AND d.storage_path IS NOT NULL) AS ready
   FROM student_photos.photo_family_v1 f
   LEFT JOIN student_photos.write_operation_v1 o ON o.request_id=f.pending_request AND o.student_uid=f.student_uid
   WHERE f.student_uid=$1::uuid`, [studentUidV1.parse(context.studentUid)]));
Sem linha: initialized=false, revision=null, hasPortrait=false, hasAvatar=false, pendingRequest=null e portalReady=false. Com linha: reaproveitar os parses de family() (linhas 105-107) e `o.receipt == null ? null : photoWriteReceiptV1.parse(o.receipt)`. Manter o mesmo `photoCatalogStateV1.parse` das linhas 150-162, com `portalReady: row.ready === true`.
2) server/student-photos/catalog-service-v1.ts:34-47: calcular `let current = await this.repository.state(context);` uma vez. Se `!current.portalReady` e houver retrato, publicar como hoje e recalcular `current` depois do publish. Se initialize() rodou (linha 31), state() também precisa vir depois dele. No fim, `await this.authorize(context); return current;`. Assim, state() só é refeito quando houve escrita.
3) Permissões: gradebook_app já tem SELECT em photo_family_v1, write_operation_v1 e asset_delivery_v1, porque são lidas hoje (migrations/student-photos/0002 e 0003). Não é preciso nova migration.
Testes: tests/student-photos/catalog-review-v1.test.ts e, no CI, tests/student-portal/admin/photo-runtime-catalog-1119.postgres.ts. Se algum fake responder por fragmento de SQL ('SELECT receipt FROM'), ajustar o fake. Validação: abrir o painel de um aluno com e sem pendência e conferir pendingKind, pendingStage, ownPending e portalReady.

**Ganho**

Cerca de 8 round trips a menos por leitura de estado, até 4 transações a menos em open() e um estado lido de um snapshot só.

**Risco / cuidados da correção**

Baixo. A consulta usa as mesmas tabelas e filtros. Conferir as permissões de SELECT do gradebook_app em asset_delivery_v1 e write_operation_v1, que já existem porque são lidas hoje.

<details><summary>Notas da verificação</summary>

Verificador: O problema é real: state() abre transações separadas, cada uma com BEGIN, set_config, consulta e COMMIT via postgres.js sql.begin, e open() lê family() e state() em duplicidade (catalog-service-v1.ts:27, 35 e 47). As contagens do texto, porém, estão erradas. state() abre 2 transações sem pendência e 3 com pendência. open() no caso comum (com retrato e sem pendência) abre 5 transações (family + 2 + 2), e não 'até 7'; são 7 só com pendência. Confirmei que o painel usa /state a cada abertura: student-photo-panel-v1.tsx:160 chama readPhotoCatalogV1 sem `open`, e catalog-client-v1.ts:56 escolhe 'state'. A correção (consulta única com LEFT JOIN e reuso do estado em open) está correta.

</details>

---

### DES-025 · BAIXA · Timeouts de transação aplicados com 2 ou 3 round trips extras nas camadas de escrita e guarda de fotos

| Campo | Valor |
|---|---|
| Local | [`server/student-photos/write-guard-v1.ts:34-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-guard-v1.ts#L34-L41) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`server/student-photos/write-repository-v1.ts:41-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-repository-v1.ts#L41-L47)<br>[`server/student-photos/runtime-service-v1.ts:38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/runtime-service-v1.ts#L38)<br>[`server/student-photos/runtime-service-v1.ts:153-154`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/runtime-service-v1.ts#L153-L154)<br>[`server/student-photos/catalog-repository-v1.ts:36-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/catalog-repository-v1.ts#L36-L44) |

**Evidência**

`````ts
write-guard-v1.ts:35-39:
    return this.database.transaction(async (tx) => {
      await tx.query('SET LOCAL transaction_read_only=on');
      await tx.query("SET LOCAL statement_timeout='1500ms'");
      await tx.query("SET LOCAL lock_timeout='250ms'");

write-repository-v1.ts:43-45:
      return await this.database.transaction(async (tx) => {
        await tx.query("SET LOCAL lock_timeout='3s'");
        await tx.query("SET LOCAL statement_timeout='10s'");

runtime-service-v1.ts:153-154: await tx.query("SET LOCAL lock_timeout='3s'"); await tx.query("SET LOCAL statement_timeout='10s'");

Padrão já adotado em catalog-repository-v1.ts:38-41:
      // Both transaction-local limits in one round trip.
      await tx.query("SELECT set_config('lock_timeout','3s',true),set_config('statement_timeout','10s',true)")
`````

**Problema**

Cada `await tx.query` é um round trip pelo Hyperdrive. PhotoWriteGuardV1.read() gasta 3 round trips só em configuração e é chamado a cada assertTransfer: 4 vezes por variante enviada e 2 por arquivo removido. Numa substituição com retrato, avatar e limpeza dos dois antigos, são cerca de 12 transações de guarda, ou seja, uns 24 round trips extras. PhotoWriteRepositoryV1.transaction() gasta 2 em cada claim, commit, acknowledgeCleanup e complete. O próprio módulo já tem o padrão de um único set_config (catalog-repository-v1.ts:38-41), mas ele foi aplicado em só uma das quatro classes.

**Correção necessária (passo a passo, linha a linha)**

1) write-guard-v1.ts:36-38:
ANTES: três `await tx.query('SET LOCAL ...')`
DEPOIS: await tx.query("SELECT set_config('statement_timeout','1500ms',true),set_config('lock_timeout','250ms',true),set_config('transaction_read_only','on',true)");
(Se preferir não pôr transaction_read_only no set_config, mantenha `SET LOCAL transaction_read_only=on` à parte e junte só os dois timeouts. Isso economiza 1 round trip em vez de 2.)
2) write-repository-v1.ts:44-45 e runtime-service-v1.ts:153-154: trocar pelo mesmo `SELECT set_config('lock_timeout','3s',true),set_config('statement_timeout','10s',true)` de catalog-repository-v1.ts:39-41.
3) Opcional, para não repetir: exportar de runtime-database-v1.ts uma constante `PHOTO_TX_LIMITS_SQL_V1` com esse SELECT e usá-la nos 4 arquivos (catalog-repository, write-repository, write-guard, runtime-service).
Testes: tests/student-portal/admin/photo-edit-guard-1119.postgres.ts, photo-write-1119.postgres.ts e tests/student-photos/write-*.test.ts. Os fakes que comparam o texto SQL podem precisar de ajuste (grep "SET LOCAL" em tests/student-photos e tests/student-portal/admin/photo-*).

**Ganho**

Cerca de 30 round trips a menos por gravação completa de foto, sem mudar regras.

**Risco / cuidados da correção**

Baixo. Os efeitos são equivalentes (set_config com is_local=true é igual a SET LOCAL). Validar em PostgreSQL real que transaction_read_only via set_config é aceito nesse ponto da transação.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. PhotoWriteGuardV1.read() faz 3 SET LOCAL separados (write-guard-v1.ts:36-38) e roda a cada assertTransfer, chamado pela transferGuard em cada authorize do PhotoStorageV1: 4 vezes por upload (storage-v1.ts:161, 181, 194 e 202) e 2 por remoção (211 e 221), além de assertInitialized. PhotoWriteRepositoryV1.transaction faz 2 SET LOCAL (write-repository-v1.ts:44-45) e runtime-service-v1.ts:153-154 faz outros 2. O mesmo módulo já usa um único set_config (catalog-repository-v1.ts:39-41). set_config(..., true) equivale a SET LOCAL, e mudar transaction_read_only para 'on' é aceito em qualquer ponto da transação (só a mudança para read-write exige vir antes da primeira consulta). Nenhum teste de foto compara o texto 'SET LOCAL' (grep). Correção segura e ganho real, ainda que pequeno.

</details>

---

### DES-026 · BAIXA · ADMIN_ACCOUNT_FIELDS_V2 consulta a view account_birth_v1 3 vezes por conta e password_credential 2 vezes

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/account-read-context-v2.ts:15-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/account-read-context-v2.ts#L15-L37) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`server/student-portal/admin/queries-v2.ts:89-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v2.ts#L89-L96)<br>[`server/student-portal/admin/sessions-read-v2.ts:83-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/sessions-read-v2.ts#L83-L87)<br>[`server/student-portal/admin/batches-v1.ts:133-138`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/batches-v1.ts#L133-L138) |

**Evidência**

`````ts
account-read-context-v2.ts:27-37:
        OR p.scope_key='shift:2026:'||(SELECT c.shift FROM student_portal.academic_class_v1 c WHERE c.academic_year=2026 AND c.class_id=b.class_id)
    (SELECT c.shift FROM student_portal.academic_class_v1 c WHERE c.academic_year=2026 AND c.class_id=b.class_id) AS shift,
    (SELECT d.birth_year FROM student_portal.account_birth_v1 d WHERE d.account_id=a.id) AS birth_year,
    (SELECT d.confirmation FROM student_portal.account_birth_v1 d WHERE d.account_id=a.id) AS birth_confirmation,
    (SELECT d.source FROM student_portal.account_birth_v1 d WHERE d.account_id=a.id) AS birth_source,
    EXISTS(SELECT 1 FROM student_portal.password_credential c WHERE c.account_id=a.id AND c.pin_verifier IS NOT NULL) AS pin_registered,
    EXISTS(SELECT 1 FROM student_portal.password_credential c WHERE c.account_id=a.id AND c.pin_verifier IS NOT NULL
      AND c.pin_version=a.pin_version) AS pin_current`;
`````

**Problema**

Em ADMIN_ACCOUNT_FIELDS_V2 (account-read-context-v2.ts:15-37), três subconsultas escalares correlacionadas leem a mesma linha de `student_portal.account_birth_v1` (linhas 31-33: birth_year, confirmation e source). Essa view é security_barrier e faz 4 LEFT JOINs (reconciliation_birth_v1, student_report_profile_v1, student_source_observation_v1, student_source_link_v1 e account_access_data; migrations/student-portal/0025_reconciliation_credentials_v1.sql:124-141), então a mesma cadeia de joins é avaliada 3 vezes por conta. `password_credential` (PK account_id, 0001_identity_credentials_acl_v1.sql:106-107) é lida duas vezes (linhas 35-37: pin_registered e pin_current), e a view `academic_class_v1` também duas vezes (linhas 27-28, dentro de settings_rows, e 30). A visão geral lê todas as contas matriculadas de uma vez (queries-v2.ts:84-95, com limite ADMIN_OVERVIEW_ACCOUNT_LIMIT_V2 = 5000; hoje há 385 contas), o que dá cerca de 1.155 avaliações da view de nascimento e cerca de 1.540 subconsultas extras por leitura. sessions-read-v2.ts:83-87 também usa os campos, sem LIMIT. Na lista paginada (LIMIT page.limit), o PostgreSQL adia as subconsultas escalares caras para depois de Sort+Limit, e o custo extra se limita às linhas da página. O ganho principal está na visão geral e na leitura de sessões.

**Correção necessária (passo a passo, linha a linha)**

Opção A (recomendada: reduz o custo em todos os caminhos e mantém as subconsultas adiadas na paginação):
1) account-read-context-v2.ts:31-33:
ANTES: três `(SELECT d.<campo> FROM student_portal.account_birth_v1 d WHERE d.account_id=a.id) AS ...`
DEPOIS: (SELECT jsonb_build_object('year',d.birth_year,'confirmation',d.confirmation,'source',d.source)
      FROM student_portal.account_birth_v1 d WHERE d.account_id=a.id) AS birth,
2) account-read-context-v2.ts:35-37:
ANTES: os dois EXISTS em password_credential
DEPOIS: (SELECT CASE WHEN c.pin_verifier IS NULL THEN 'none' WHEN c.pin_version=a.pin_version THEN 'current' ELSE 'outdated' END
      FROM student_portal.password_credential c WHERE c.account_id=a.id) AS pin_state`
3) firstAccessV2 (linhas 46-69): ler `const birth = (row.birth ?? null) as { year: number | null; confirmation: string | null; source: string | null } | null; const birthYear = birth?.year ?? null, confirmation = birth?.confirmation ?? null, source = birth?.source ?? null; const pinRegistered = row.pin_state === 'current' || row.pin_state === 'outdated'; const pinCurrent = row.pin_state === 'current';` e trocar `row.birth_year`, `row.birth_confirmation`, `row.birth_source`, `row.pin_registered` e `row.pin_current` por essas variáveis. Sem linha na view ou na credencial, o resultado continua nulo e falso, como hoje. Nenhum outro consumidor lê esses campos de ADMIN_ACCOUNT_FIELDS_V2 (grep: batches-v1.ts e queries-v1.ts usam consultas próprias).
4) (Opcional) Turno: em vez de repetir `(SELECT c.shift ...)` nas linhas 27-28 e 30, acrescentar em queries-v2.ts:95 e sessions-read-v2.ts:84 `LEFT JOIN student_portal.academic_class_v1 k ON k.academic_year=2026 AND k.class_id=b.class_id` e usar `k.shift` nos dois pontos. É uma busca por PK em gradebook.turma, barata mesmo antes da ordenação.
Opção B (a original: LEFT JOIN account_birth_v1 d e password_credential pc em ACCOUNT_JOIN): só adotar se o EXPLAIN mostrar ganho também na lista paginada, porque ali o join roda para todas as contas filtradas antes de Sort+Limit.
Validação: EXPLAIN (ANALYZE,BUFFERS) antes e depois para a visão geral (operation 'overview'), uma página da lista de contas e sessions-read, como em tests/student-portal/runtime/migrations.postgres.ts:1689; rodar tests/student-portal/admin/read-v2.test.ts e, no CI, read-v2.postgres.ts (os casos de firstAccess em read-cases-v2.ts devem dar o mesmo resultado).

**Ganho**

De ~11 subconsultas correlacionadas por conta para 3 JOINs, o que reduz o custo da visão geral e da lista de contas proporcionalmente ao número de alunos.

**Risco / cuidados da correção**

Baixo. Todos os JOINs são 1:1 (PK account_id em password_credential, uma linha por conta na view, uma turma por class_id).

<details><summary>Notas da verificação</summary>

Verificador: Real: ADMIN_ACCOUNT_FIELDS_V2 consulta account_birth_v1 (view security_barrier com 4 LEFT JOINs, migration 0025:124-141) três vezes por conta, academic_class_v1 duas vezes e password_credential (PK account_id, 0001:106-107) duas vezes. Correção necessária: trocar tudo por LEFT JOIN não melhora todos os caminhos. Na lista paginada (queries-v2.ts:84-95, com LIMIT page.limit), o PostgreSQL adia as subconsultas escalares caras para depois de Sort+Limit (make_sort_input_target), e elas rodam só para as linhas da página. Já um JOIN com a view rodaria para todas as contas filtradas antes da ordenação. O JOIN só ganha com certeza na visão geral (limite 5000, lê tudo) e em sessions-read-v2.ts:83-87 (sem LIMIT). A correção deve preferir juntar as subconsultas (3 para 1 e 2 para 1), o que preserva o adiamento, ou medir os dois caminhos. A frase 'de ~11 subconsultas para 3 JOINs' também exagerava: data_version, bindings, settings_rows, qr_issued e last_authentication continuam.

</details>

---

### DES-027 · BAIXA · readAuditV1 serializa a linha inteira (to_jsonb(e)) para ler detail_json, compatibilidade com o catálogo anterior à 0023, já aplicada

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/queries-v1.ts:238-244`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L238-L244) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C18 |

**Evidência**

`````ts
queries-v1.ts:240: `e.request_id,e.version::text,e.masked_ip,to_jsonb(e)->'detail_json' AS detail_json`. A coluna existe em produção (docs/infra/supabase-current-baseline-v1/baseline.sql:486; POSTFLIGHT_0023.md:16), e os testes .postgres aplicam todas as migrations antes (migrations.postgres.ts:221).
`````

**Problema**

`to_jsonb(e)` converte cada linha completa (inclusive raw_ip, scope_json e nomes) em JSONB, para até 101 linhas por página, só para extrair um campo. É um contorno para tolerar a ausência da coluna (pré-0023) que não ocorre mais (C3/F2).

**Correção necessária (passo a passo, linha a linha)**

queries-v1.ts:240 ANTES: `to_jsonb(e)->'detail_json' AS detail_json` → DEPOIS: `e.detail_json`. Nada muda em auditDetailOfV1 (175-178). Validar com tests/student-portal/runtime/migrations.postgres.ts:2076 (auditoria com IP e cursor) e npm run verify.

**Ganho**

Menos CPU e memória por página da Auditoria e remoção de uma compatibilidade obsoleta.

**Risco / cuidados da correção**

Muito baixo; só quebraria num banco sem a migration 0023, que não existe mais nos ambientes.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei: queries-v1.ts:240 usa `to_jsonb(e)->'detail_json'`, que serializa a linha inteira, inclusive raw_ip e scope_json, só para extrair uma coluna. A coluna existe na migration 0023 (0023_audit_detail_v1.sql:10) e na baseline de produção (baseline.sql:486). Os harnesses .postgres aplicam a 0023 (migrations.postgres.ts:221; year-reset/schema-fixture.ts:25), e nenhum teste de auditoria roda sobre um catálogo anterior a ela. Trocar por `e.detail_json` mantém o comportamento. O ganho é pequeno (até 101 linhas por página), o que condiz com a severidade baixa.

</details>

---

### DES-028 · BAIXA · Revogação de sessões por turma/escola faz várias consultas por conta (N+1) sob a trava exclusiva do ano

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/auth/session-service-v1.ts:149-170`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L149-L170) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`server/student-portal/persistence/postgres-persistence-v1.ts:255`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L255)<br>[`server/student-portal/admin/batches-v1.ts:126`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/batches-v1.ts#L126) |

**Evidência**

`````ts
session-service-v1.ts:152-169:
  await store.lockAccounts(snapshot.accounts.map((account) => account.id));   // 1 SELECT ... FOR UPDATE por conta (postgres-persistence-v1.ts:260-264)
  for (const item of snapshot.accounts) {
    const account = await store.findAccount(item.id);                          // +1 por conta
    const changed = await store.revokeSessions(accountScopeV1(item.id), ...);  // +1 por conta
    ... compareAndSetAccount (findAccount + UPDATE) + authAuditV1 (INSERT)    // +3 por conta alterada
  }
Tudo dentro de authTransactionV1 com yearMode 'exclusive' (transaction-v1.ts:24-31): pg_advisory_xact_lock(613,2026) + `SELECT ... academic_revision FOR UPDATE`.
`````

**Problema**

Uma turma com cerca de 30 contas gera de 90 a 180 round trips pelo Hyperdrive numa única transação. Durante esse tempo, a trava exclusiva do ano bloqueia toda entrada e verificação de sessão das famílias, que usam a trava compartilhada (F1). Pela API, o escopo escolar (385 contas, aceito pelo contrato embora a UI o bloqueie) gera mais de mil round trips. O próprio repositório já tem o padrão em lote: batches-v1.ts:126-131 ("one round trip for the whole bounded batch").

**Correção necessária (passo a passo, linha a linha)**

Reescrever o laço de 149-169 em operações por conjunto, mantendo a ordem de travas:
1) Travar as contas numa consulta: `SELECT id FROM student_portal.account WHERE id IN (SELECT value::uuid FROM jsonb_array_elements_text($1::text::jsonb)) ORDER BY id FOR UPDATE` (como em batches-v1.ts:127-131).
2) Revogar de uma vez com `UPDATE student_portal.session s SET revoked_at=$1 WHERE s.account_id IN (...) AND s.revoked_at IS NULL [AND s.id=$sessionId] RETURNING s.account_id`, e agrupar os account_id alterados em JS.
3) Atualizar as versões numa consulta, `UPDATE student_portal.account SET version=version+1,updated_at=now() WHERE id IN (...) AND version = <versão lida> RETURNING id`, com conflito se o número de linhas diferir.
4) Inserir as auditorias com um INSERT ... SELECT FROM jsonb_to_recordset, como batches-v1.ts:198-203, reaproveitando AUDIT_IP_MASK_V1/AUDIT_IP_SOURCE_V1.
Testes: os de revogação existentes (grep 'sessions-revoke' em tests/student-portal) devem continuar verdes; acrescentar uma asserção de número de consultas para uma turma com 30 contas. Validar com npm run verify.

**Ganho**

De O(N) para cerca de 5 round trips por revogação, reduzindo o tempo com a trava exclusiva do ano que bloqueia as entradas.

**Risco / cuidados da correção**

Médio: mexe num comando de segurança. Manter idênticos o CAS por versão, a auditoria por conta e o recibo idempotente.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei: session-service-v1.ts:152 chama lockAccounts, que faz um `SELECT ... FOR UPDATE` por conta (postgres-persistence-v1.ts:260-264). O laço 153-169 faz, por conta, findAccount e revokeSessions e, quando há sessão alterada, compareAndSetAccount (findAccount + UPDATE, linhas 318-330) e authAuditV1. Tudo isso roda dentro de authTransactionV1 com yearMode padrão 'exclusive' (transaction-v1.ts:21-31), que bloqueia as entradas das famílias, que usam a trava compartilhada. O padrão em lote já existe em batches-v1.ts:126-131. A revogação por turma é uma operação administrativa rara, e a severidade baixa é coerente. O risco médio da correção está declarado e é adequado, porque mexe num comando de segurança.

</details>

---

### DES-029 · BAIXA · /me e /status recalculam conta, elegibilidade e política que withSession acabou de calcular no mesmo snapshot

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/composition/self-v1.ts:274-338`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/self-v1.ts#L274-L338) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X4 |
| Outros locais | [`server/student-portal/publication/self-projection-reader-v1.ts:30-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/self-projection-reader-v1.ts#L30-L74)<br>[`server/student-portal/publication/self-projection-reader-v1.ts:138-175`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/self-projection-reader-v1.ts#L138-L175)<br>[`server/student-portal/auth/transaction-v1.ts:52-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/transaction-v1.ts#L52-L80) |

**Evidência**

`````ts
withSession monta o contexto com accessContextV1 (transaction-v1.ts:52-80: findAccount, eligibility em 67, policy em 72, now em 76). Em /status, self-v1.ts:281-286 repete `(await policies.readSnapshotInTransaction(tx, accountScopeV1(context.account.id))).enforcedValue, await authNowV1(tx)`, que dá o mesmo resultado de `context.policy.enforcedValue` e `context.now`. Em /me, self-v1.ts:331-336 chama `SelfProjectionReaderV1.readInTransaction`, que entra em publicationContextV1 (self-projection-reader-v1.ts:38-57) e refaz findAccount, eligibility, policy e authNow com `lockAccount=false` no mesmo snapshot REPEATABLE READ.
`````

**Problema**

São 4 consultas redundantes em cada /me (a rota mais lida do Portal) e 2 em cada /status. Como tudo roda no mesmo snapshot, os valores são idênticos: é só latência e carga no papel student_portal_app.

**Correção necessária (passo a passo, linha a linha)**

1) self-v1.ts:281-286, DEPOIS: `.withAuthorized(token, async (context) => portalNoticesForPolicyV1(context.policy.enforcedValue, context.now))`. Remover o import de authNowV1/accountScopeV1 se ficar sem uso. A variável `policies` continua sendo usada na leitura da escola (294).
2) self-projection-reader-v1.ts: extrair as linhas 58-73 para `export async function publicationProfileV1(tx, context: { account, eligibility, policy, now })`, que faz só o SELECT do perfil e chama publicationContextFromRowsV1. Criar `readWithContextV1(tx, context: AccessContextV1, requestId)`, que usa esse perfil e chama scopedSelfV2 e labelPublishedAssessmentsV1, como em `authorized` (162-175). Manter publicationContextV1 para os outros chamadores (admin), que continuam precisando do lock.
3) self-v1.ts:331-336: `return new SelfProjectionReaderV1(sql).readWithContextV1(tx, context, crypto.randomUUID());`. As checagens equivalentes já foram feitas em accessContextV1 e withSession (conta ativa, vínculo, elegibilidade, acesso aberto).
4) Testes: os testes de self e status continuam iguais. Acrescentar uma contagem de consultas no mock (como em tests/student-portal/security) com 4 a menos no /me.
5) Validação: a métrica 'student-portal-operation-v1' das operações profile e status mostra `queries` menor.

**Ganho**

Menos 4 viagens ao banco por /me e menos 2 por /status, com respostas idênticas.

**Risco / cuidados da correção**

Baixo.

---

### DES-030 · BAIXA · compareAndSetAccount faz um SELECT redundante antes do UPDATE condicional, e lockAccounts trava uma conta por round-trip

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/persistence/postgres-persistence-v1.ts:255-342`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L255-L342) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/auth/session-service-v1.ts:151-166`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L151-L166)<br>[`server/student-portal/auth/auth-service-v1.ts:614`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/auth-service-v1.ts#L614)<br>[`server/student-portal/auth/qr-service-v1.ts:263`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/qr-service-v1.ts#L263) |

**Evidência**

`````ts
Linhas 318-341: `const current = await this.findAccount(record.id); if (current?.version !== expectedVersion || !sameLink(current.link, record.link)) return false;` seguido de `UPDATE student_portal.account ... WHERE id=$7::uuid AND version=$8 AND gradebook_student_id IS NOT DISTINCT FROM $9 RETURNING id`. O UPDATE já garante versão e vínculo, e academic_year é fixo pela CHECK student_portal_account_year_v1 (0001) e por academicLinkV1 (academicYear literal). Linhas 260-264: `for (const accountId of sorted) { await rows(this.sql, 'SELECT id FROM student_portal.account WHERE id=$1::uuid FOR UPDATE', [accountId]); }`. Em session-service-v1.ts:151-166, a revogação de turma ou escola chama lockAccounts com todas as contas e, para cada conta, findAccount (153) + compareAndSetAccount (que faz outro findAccount + UPDATE), tudo sob o lock anual exclusivo (authTransactionV1 com yearMode padrão 'exclusive').
`````

**Problema**

Cada login (auth-service-v1.ts:614), operação de QR (qr-service-v1.ts:263) e revogação faz uma consulta a mais. Numa revogação de turma ou escola (até 385 contas), lockAccounts soma N round-trips sequenciais enquanto o lock anual exclusivo bloqueia logins (lock_timeout 1500 ms), aumentando a janela de 503 durante uma contenção de incidente.

**Correção necessária (passo a passo, linha a linha)**

1) compareAndSetAccount: apague as linhas 319-320 e mantenha só o UPDATE condicional (`return Boolean(result[0]);`). Remova sameLink (153-156), que fica sem uso.
2) lockAccounts (255-265): mantenha a validação de ordem e troque o laço por uma única instrução. Use JSON em vez de array JS, pelo motivo documentado nas linhas 188-189:
```ts
if (sorted.length === 0) return;
await rows(this.sql, `SELECT a.id FROM student_portal.account a
  JOIN jsonb_array_elements_text($1::text::jsonb) x(id) ON a.id=x.id::uuid
  ORDER BY a.id FOR UPDATE OF a`, [JSON.stringify(sorted)]);
```
No PostgreSQL o LockRows fica acima do Sort, então as linhas são travadas na ordem de `a.id`. A ordem de bytes do uuid é a mesma da string hex minúscula ordenada em JS, o que preserva a prevenção de deadlock com os outros chamadores, que travam uma conta só.
3) Opcional, fora do lote: em session-service-v1.ts:153, o findAccount antes do CAS também pode sair, comparando item.version direto no UPDATE.
Validação: tests/student-portal/persistence/postgres-persistence-v1.test.ts (erro 'student-portal-account-lock-order'), tests/student-portal/admin/production-concurrency-v3.postgres.ts e os testes de revogação de sessão.

**Ganho**

Uma consulta a menos por login, QR e conta revogada, e N round-trips a menos para travar contas numa revogação em lote, encurtando o tempo com o lock anual exclusivo.

**Risco / cuidados da correção**

Baixo para o item 1, cujo resultado é idêntico. Médio-baixo para o item 2: confirme a ordem de travamento nos testes de concorrência.

---

### DES-031 · BAIXA · Self recalcula a mesma projeção acadêmica para cada período e reparsea a política para cada disciplina×período

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/publication/scoped-self-v2.ts:96-150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/scoped-self-v2.ts#L96-L150) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/policies/calendar-v1.ts:361-381`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/calendar-v1.ts#L361-L381)<br>[`server/student-portal/policies/calendar-v1.ts:183`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/calendar-v1.ts#L183)<br>[`server/student-portal/academic/academic-reader-v1.ts:246-290`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L246-L290)<br>[`server/student-portal/admin/seals-read-v1.ts:87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/seals-read-v1.ts#L87) |

**Evidência**

`````ts
scoped-self-v2.ts:104: `available: academicToSelfV1(source.student, context.account.id).subjects,` é chamado em selectPeriodV2 para cada um dos 6 períodos, mesmo quando `decoded` já guarda a fonte da mesma revisão (preparedSourceV2 só faz cache de projectPreparedSourceV2, linhas 73-84). Nas linhas 148-150 a conversão é refeita para finalSource: `const finalSubjects = finalSource ? academicToSelfV1(finalSource.student, accountId).subjects : [];`. academicToSelfV1 (academic-reader-v1.ts:250, 260, 271) faz parse completo de academicStudentSchemaV1 e selfResponseV1. Em calendar-v1.ts:370, `.filter((period) => periodDisclosureV1(value, period.period, now) === 'allowed')` roda por disciplina×período, e cada chamada refaz `settingsValueV1.parse(input)` (linha 183). Medição local (Node 22, bundle esbuild, fixture tests/gradebook/performance/parallel-visibility-fixture-848 com 15 disciplinas e 3 períodos): academicToSelfV1 ≈ 450 µs por chamada e periodDisclosureV1 ≈ 7,7 µs por chamada.
`````

**Problema**

Com 5 ou 6 períodos publicados apontando para a mesma revisão, cada leitura de Self faz até 7 conversões completas, quando 1 basta: cerca de 2,7 ms de CPU desperdiçados por aluno, mais cerca de 0,5 ms em reparses de política. Na leitura de selos do ADM (seals-read-v1.ts:87 chama scopedSelfV2 por aluno da turma), isso se multiplica pelo número de alunos (cerca de 100 ms numa turma de 40).

**Correção necessária (passo a passo, linha a linha)**

1) scoped-self-v2.ts: troque `decoded: Map<string, SourceV2>` por `Map<string, { source: SourceV2; subjects: readonly SubjectV2[] }>`. Em preparedSourceV2 (66-85), calcule `academicToSelfV1(source.student, accountId).subjects` uma vez e guarde. Em selectPeriodV2 (104) use `cached.subjects`. Em orderedSubjectsV2 (141-150), receba as subjects já convertidas do finalSource em vez de chamar academicToSelfV1 de novo (readPeriodsV2 devolve também `finalSubjects`). Ajuste closingSourceV2 (348-354) para o novo formato do cache.
2) calendar-v1.ts:361-381: antes do `.map`, calcule uma vez `const shown = new Set(periodV1.options.filter((p) => periodDisclosureV1(value, p, now) === 'allowed'));` e troque a linha 370 por `.filter((period) => shown.has(period.period))`.
Validação: tests/student-portal/academic/*.test.ts (approved-recovery-848, annual-situation-shown-edition-a2, term-closing-v1, parallel-visibility-848), tests/student-portal/policies/*.test.ts e os testes de selos. A saída deve ser idêntica.

**Ganho**

Cerca de 3 ms de CPU a menos por leitura de Self e proporcionalmente menos nas leituras em lote de selos do ADM, sem mudar resultado.

**Risco / cuidados da correção**

Baixo. Refatoração pura e coberta pelos testes de projeção existentes.

---

### DES-032 · BAIXA · Validador do transporte V9 reserializa o pacote inteiro só para medir bytes já conhecidos; o cliente valida duas vezes e serializa três

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:562-586`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-persistence-transport-v9.ts#L562-L586) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C21 |
| Outros locais | [`functions/api/gradebook/import-persistence.ts:134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L134)<br>[`src/features/gradebook/import/import-persistence-client-v9.ts:79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-persistence-client-v9.ts#L79)<br>[`src/features/gradebook/import/canonical-import-v9.ts:592`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L592) |

**Evidência**

`````ts
568:    if (
569:      new TextEncoder().encode(JSON.stringify(value)).byteLength >
570:      GRADEBOOK_IMPORT_PERSISTENCE_BODY_BYTES_V9
571:    )
572:      return 'payload-too-large';

Servidor: functions/api/gradebook/import-persistence.ts:110-113 já lê com `readBoundedTextV1(request, GRADEBOOK_IMPORT_PERSISTENCE_BODY_BYTES_V9)` e obtém `bytes`; depois :134 chama `inspectGradebookImportPersistenceRequestV9(payload)`, que faz JSON.stringify e encode de até 2 MB de novo.
Cliente: src/features/gradebook/import/canonical-import-v9.ts:592 e :667 validam ao montar; src/features/gradebook/import/import-persistence-client-v9.ts:79 valida de novo o mesmo objeto imutável; :91-93 serializa outra vez e codifica para medir.
`````

**Problema**

No servidor (Pages Function, que tem orçamento de CPU), cada importação paga um JSON.stringify e um TextEncoder de até 2 MB só para obter um tamanho que o leitor limitado já mediu e garantiu. No navegador, cada arquivo do lote (até 50) é validado em profundidade duas vezes e serializado três vezes, porque `isGradebookImportPersistenceRequestV9` inclui a reserialização e é chamado no montador e de novo no cliente HTTP. O ganho é modesto por arquivo, mas soma em lotes grandes e na sincronização do OneDrive.

**Correção necessária (passo a passo, linha a linha)**

1) shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:562-572: aceite o tamanho conhecido. ANTES:
  export function inspectGradebookImportPersistenceRequestV9(value: unknown): ... {
    ...
    if (new TextEncoder().encode(JSON.stringify(value)).byteLength > GRADEBOOK_IMPORT_PERSISTENCE_BODY_BYTES_V9) return 'payload-too-large';
DEPOIS:
  export function inspectGradebookImportPersistenceRequestV9(value: unknown, knownBytes?: number): ... {
    ...
    const bytes = knownBytes ?? new TextEncoder().encode(JSON.stringify(value)).byteLength;
    if (bytes > GRADEBOOK_IMPORT_PERSISTENCE_BODY_BYTES_V9) return 'payload-too-large';
2) functions/api/gradebook/import-persistence.ts:134: `inspectGradebookImportPersistenceRequestV9(payload, bytes)`.
3) src/features/gradebook/import/import-persistence-client-v9.ts:79-93: serialize primeiro (`const body = JSON.stringify(request); payloadBytes = ...`) e chame `inspectGradebookImportPersistenceRequestV9(request, payloadBytes) === 'ready'`, ou remova a revalidação, já que canonical-import-v9.ts:592/667 valida o mesmo objeto `as const` imediatamente antes.
4) Validar: testes de transporte V9 (tests/gradebook/import/*v9*) e `npm run verify`. Mantenha o cálculo próprio quando `knownBytes` não for informado, para os demais chamadores.

**Ganho**

Remove uma serialização de até 2 MB por importação no servidor e duas validações e serializações redundantes por arquivo no navegador.

**Risco / cuidados da correção**

Baixo. Mesmo limite e mesma validação; só evita trabalho repetido.

---

### DES-033 · BAIXA · Formatador pt-BR em cache sem uso em produção enquanto cappedHealthCountV1 e painéis recriam Intl a cada chamada; tipos exportados sem consumidor

| Campo | Valor |
|---|---|
| Local | [`shared/locale-format-v1.ts:26-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/locale-format-v1.ts#L26-L29) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C21 |
| Outros locais | [`shared/system-health-v1.ts:198`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/system-health-v1.ts#L198)<br>[`src/platform/system-health-history-panel-v1.tsx:248`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-history-panel-v1.tsx#L248)<br>[`src/platform/system-health-page-v1.tsx:338`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L338)<br>[`shared/platform-groups-v1.ts:219`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/platform-groups-v1.ts#L219)<br>[`shared/attendance-contracts/frequency-v2.ts:73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L73) |

**Evidência**

`````ts
shared/locale-format-v1.ts:26-29
/** Same text as `n.toLocaleString('pt-BR', { maximumFractionDigits: 3 })`. */
export const PT_BR_UP_TO_3_DECIMALS_V1 = /* @__PURE__ */ new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
→ usado só em tests/shared/locale-format-v1.test.ts:10.

shared/system-health-v1.ts:198-199
export function cappedHealthCountV1(value: number, cap: 101 | 1001 = 1001): string {
  return value >= cap ? `${(cap - 1).toLocaleString('pt-BR')}+` : value.toLocaleString('pt-BR');
→ cap=101 só em tests/observability/system-health-core-v1.test.ts:129; chamado por linha do histórico (até 48 pontos) em src/platform/system-health-history-panel-v1.tsx:248, junto de :251 e :254 `toLocaleString('pt-BR')`.
Verificado: `n.toLocaleString('pt-BR') === PT_BR_UP_TO_3_DECIMALS_V1.format(n)` para 0, 1, 1000, 1234567, 1.23456, 1001 (o padrão é maximumFractionDigits 3).
Tipos sem nenhum import: GroupsFailureV1 (shared/platform-groups-v1.ts:219), StudentReportProfileV2 (shared/attendance-contracts/frequency-v2.ts:73).
`````

**Problema**

locale-format-v1.ts existe para evitar a criação de um objeto Intl por chamada (o próprio comentário cita cerca de 0,1 ms cada e até 64 vezes mais lento em tabelas). Mesmo assim, o formatador equivalente ao `toLocaleString('pt-BR')` padrão não é usado, e `cappedHealthCountV1` e os painéis de Saúde chamam `toLocaleString` por célula: cerca de 150 construções por render do histórico. O parâmetro `cap` com valor 101 só existe para um teste. Há ainda dois tipos exportados sem nenhum consumidor.

**Correção necessária (passo a passo, linha a linha)**

1) shared/locale-format-v1.ts:26-29: mantenha a constante, ou renomeie para `PT_BR_NUMBER_V1`, e documente que equivale a `n.toLocaleString('pt-BR')`.
2) shared/system-health-v1.ts:198-200. ANTES:
  export function cappedHealthCountV1(value: number, cap: 101 | 1001 = 1001): string {
    return value >= cap ? `${(cap - 1).toLocaleString('pt-BR')}+` : value.toLocaleString('pt-BR');
DEPOIS:
  export function cappedHealthCountV1(value: number): string {
    return value >= 1001 ? '1.000+' : PT_BR_UP_TO_3_DECIMALS_V1.format(value);
  }
(import de './locale-format-v1'). Ajuste tests/observability/system-health-core-v1.test.ts:129, removendo o caso cap 101.
3) src/platform/system-health-history-panel-v1.tsx:251 e 254, src/platform/system-health-page-v1.tsx:43, 338 e 370, src/platform/system-health-capacity-panel-v1.tsx:21, src/platform/system-health-review-panel-v1.tsx:27 e src/platform/groups-setting-v1.tsx:98: troque `x.toLocaleString('pt-BR')` por `PT_BR_UP_TO_3_DECIMALS_V1.format(x)`.
4) Remova `export type GroupsFailureV1` (shared/platform-groups-v1.ts:219) e `export type StudentReportProfileV2` (shared/attendance-contracts/frequency-v2.ts:73), ou passe a usá-los para tipar as respostas de falha em server/platform/groups/groups-http-v1.ts.
5) Validar: `npx vitest run tests/shared/locale-format-v1.test.ts tests/observability/system-health-core-v1.test.ts`.

**Ganho**

Elimina cerca de 150 construções de Intl por render do histórico de Saúde e reaproveita o helper que já existe para isso. Remove parâmetro e tipos mortos.

**Risco / cuidados da correção**

Muito baixo. A saída textual é idêntica (verificado).

---

### DES-034 · BAIXA · Ordenação da Auditoria recalcula where() a cada comparação e usa localeCompare com opções (cerca de 18× mais lento), contra a convenção do projeto

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/audit-workspace/relational-current-audit-page-v2.tsx:131-138`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/audit-workspace/relational-current-audit-page-v2.tsx#L131-L138) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C25 |
| Outros locais | [`shared/locale-format-v1.ts:3-16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/locale-format-v1.ts#L3-L16)<br>[`shared/gradebook-contracts/string-order-v1.ts:12-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/string-order-v1.ts#L12-L18) |

**Evidência**

`````tsx
// relational-current-audit-page-v2.tsx:134-138
const sorted = [...list].sort(
  (left, right) =>
    left.fileName.localeCompare(right.fileName, 'pt-BR') ||
    where(left).localeCompare(where(right), 'pt-BR', { numeric: true }),
);
// where() (92-101) monta array, filter, join e roda as regex de cellMeaningV1 a cada chamada
// shared/locale-format-v1.ts:3-8: "A call such as `localeCompare(x, 'pt-BR', { numeric: true })` ... builds a new Intl object every time (~0.1 ms each); in a sort or a table that is up to 64× slower."
// medição local (node, 5.000 itens): localeCompare(...,'pt-BR',{numeric:true}) 193 ms × Intl.Collator 11 ms
`````

**Problema**

A tela lê até 5.000 problemas (PAGE_SIZE 200 × MAX_PAGES 25) e reagrupa e reordena tudo a cada leitura, inclusive nos refresh automáticos do domínio gradebook (useLiveRefreshV1, linha 316). Cada comparação chama where() duas vezes e cria um collator numérico novo. Com milhares de itens, isso dá centenas de milissegundos de thread principal travada a cada refresh (mais no celular), sem necessidade. O projeto já tem collators prontos e documenta essa regra. Detalhe relacionado: o texto ' Mostrando os primeiros 5.000 problemas.' (linha 407) repete à mão PAGE_SIZE × MAX_PAGES.

**Correção necessária (passo a passo, linha a linha)**

1) Imports: `import { PT_BR_COLLATOR_V1 } from '../../../../shared/locale-format-v1';` e `import { comparePtBrNumericLabelsV1 } from '../../../../shared/gradebook-contracts/string-order-v1';`.
2) Linhas 134-138, ANTES: o sort acima. DEPOIS:
const sorted = list
  .map((item) => ({ item, place: where(item) }))
  .sort((left, right) =>
    PT_BR_COLLATOR_V1.compare(left.item.fileName, right.item.fileName) ||
    comparePtBrNumericLabelsV1(left.place, right.place))
  .map(({ item }) => item);
(Mesma ordem: os collators compartilhados têm exatamente as opções das chamadas substituídas.)
3) Linha 407: `{truncated && ` Mostrando os primeiros ${(PAGE_SIZE * MAX_PAGES).toLocaleString('pt-BR')} problemas.`}`.
4) Validar com `npx vitest run tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts` (a ordem não muda).

**Ganho**

Ordenação cerca de 10-20× mais rápida em listas grandes, e uma vez por item em vez de 2·log n vezes; o limite exibido acompanha as constantes.

**Risco / cuidados da correção**

Muito baixo: mesma ordem, menos trabalho.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. groupByProblem (relational-current-audit-page-v2.tsx:124-150, memoizado por `items` na linha 322) ordena com `localeCompare(..., 'pt-BR', { numeric: true })` e chama where() duas vezes por comparação. where() (92-101) monta array, filter, join e roda as regex de cellMeaningV1. A lista lê até PAGE_SIZE 200 × MAX_PAGES 25 = 5.000 itens e é recalculada a cada refresh ao vivo. O próprio projeto documenta o custo e oferece os collators prontos: shared/locale-format-v1.ts:3-16 (PT_BR_COLLATOR_V1) e shared/gradebook-contracts/string-order-v1.ts (comparePtBrNumericLabelsV1, com as mesmas opções). A substituição mantém a mesma ordem. O texto ' Mostrando os primeiros 5.000 problemas.' (linha 407) repete PAGE_SIZE × MAX_PAGES. Severidade baixa adequada.

</details>

---

### DES-035 · BAIXA · Regras de auditoria (auditWorkbookV1) executadas duas vezes para cada planilha

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-diagnostics-v1.ts:653-654`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L653-L654) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`src/features/gradebook/import/canonical-import-v9.ts:605`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L605)<br>[`src/features/gradebook/import/audit-rules-v1.ts:407-445`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/audit-rules-v1.ts#L407-L445)<br>[`server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts:82-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts#L82-L89) |

**Evidência**

`````ts
import-diagnostics-v1.ts:653-654 `function auditRuleDiagnosticsV1(summary: WorkbookSummary) { return auditWorkbookV1(summary).findings.map(...)` e src/features/gradebook/import/canonical-import-v9.ts:605 `const { holds } = auditWorkbookV1(summary);`. Ambas rodam em sequência sobre o mesmo `summary` em use-import-batch.ts:187-199 (collectGradebookImportDiagnosticsV1 e createGradebookCanonicalImportRequestV9) e em server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts:82-89. auditWorkbookV1 (audit-rules-v1.ts:407-445) percorre todas as guias/alunos; canonical-import-v9.ts só lê `holds` com `.get` (l.399-401, 504, 534).
`````

**Problema**

O mesmo cálculo puro sobre todas as guias, alunos e células é refeito por planilha, no navegador (até 50 por lote) e no worker do OneDrive, onde o tempo de CPU é limitado.

**Correção necessária (passo a passo, linha a linha)**

Memoizar por objeto em src/features/gradebook/import/audit-rules-v1.ts:407:
```ts
const auditCacheV1 = new WeakMap<WorkbookSummary, AuditOutcomeV1>();
export function auditWorkbookV1(summary: WorkbookSummary): AuditOutcomeV1 {
  const cached = auditCacheV1.get(summary);
  if (cached) return cached;
  const outcome = computeAuditWorkbookV1(summary); // corpo atual renomeado
  auditCacheV1.set(summary, outcome);
  return outcome;
}
```
O WeakMap libera a entrada junto com o resumo. Seguro porque nenhum chamador muta `findings`/`holds` (conferido em canonical-import-v9.ts). Alternativa sem cache: calcular uma vez em prepareLocalPersistenceV9 e passar `holds` via runtime ao builder. Validar com `npx vitest run tests/gradebook/import/audit-rules-v1.test.ts` e comparar `diagnosticLocalMs`/`canonicalBuildMs` no relatório de tempo antes/depois.

**Ganho**

Elimina uma passada completa das regras BN-DEC-046 por planilha no navegador e no worker do OneDrive.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: auditWorkbookV1 roda duas vezes sobre o mesmo `summary`: em auditRuleDiagnosticsV1 (import-diagnostics-v1.ts:653-654) e em readableOffersV9 (canonical-import-v9.ts:605). As duas chamadas acontecem em sequência em prepareLocalPersistenceV9 (use-import-batch.ts:187-199) e na preparação do OneDrive (teacher-workbook-preparation-v1.ts:82-89). Conferi que o builder canônico só lê `holds` com .get e .has (l.399-441, 504, 534-539) e não muta os conjuntos. Assim, a memoização com WeakMap ou a passagem de holds é segura. O ganho é pequeno, mas real e sem risco: baixa.

</details>

---

### DES-036 · BAIXA · Pedido da Auditoria envia diagnósticos técnicos e textos que o servidor descarta

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-diagnostics-v1.ts:730-757`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L730-L757) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:60-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L60-L84)<br>[`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:124-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L124-L125)<br>[`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:162-164`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L162-L164)<br>[`server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts:84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts#L84)<br>[`src/features/gradebook/import/use-import-batch.ts:190`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L190) |

**Evidência**

`````ts
import-diagnostics-v1.ts:742-755 `diagnostics: diagnostics.map(({ studentName: _studentName, ...value }) => ({ ...value, key: value.key.slice(0, 320), message: value.message.slice(0, 300), recommendedAction: value.recommendedAction.slice(0, 500), ...` — envia TODOS os diagnósticos, inclusive avisos técnicos ('source-unavailable', 'invalid-maximum' com severity 'warning'). O servidor descarta esses itens e também não grava message/recommendedAction: server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:60-65 `const rows = request.diagnostics.filter((item) => item.severity === 'blocking-error' || GRADEBOOK_IMPORT_ACTIONABLE_WARNING_CODES_V1.has(item.code))` e o `.map` de 66-84 só usa chave, nível, código e localização. Limites do contrato: shared/gradebook-contracts/imports/import-diagnostics-v1.ts:124-125 `GRADEBOOK_IMPORT_DIAGNOSTICS_MAX_ITEMS_V1 = 5000; GRADEBOOK_IMPORT_DIAGNOSTICS_BODY_BYTES_V1 = 1_500_000;` e :186 `studentNumber` só até 9999. O próprio comentário em 706-709 já diz que só bloqueios e avisos acionáveis interessam ao operador.
`````

**Problema**

gradebookImportDiagnosticsAuditRequestV1 (l.742-755) envia todos os diagnósticos locais, inclusive os avisos técnicos de nível 'warning'. Um deles é 'source-unavailable', gerado em inspectCell (l.188-204) para cada célula de fórmula sem resultado salvo. O servidor descarta esses itens antes de gravar (import-diagnostics-snapshot-v1.ts:60-65), e do que sobra também ignora message e recommendedAction, porque o .map de 66-84 grava só chave, nível, código e localização. Assim, cada importação manual, e cada leitura do OneDrive pela mesma função (teacher-workbook-preparation-v1.ts:84), serializa, transmite e valida itens que nunca são gravados. O corpo fica maior à toa e se aproxima dos limites do contrato (shared/gradebook-contracts/imports/import-diagnostics-v1.ts:124-125: 5000 itens e 1.500.000 bytes). Se uma planilha com muitas células sem resultado salvo os ultrapassasse, o arquivo inteiro ficaria fora da Auditoria. Há também um caso de borda: studentNumber() (l.124-127) aceita qualquer inteiro maior que 0, mas o contrato exige no máximo 9999 (shared/.../import-diagnostics-v1.ts:186). Um número digitado errado na coluna J, como 12345, faria o servidor recusar o snapshot inteiro. O comentário de 706-709 está desatualizado: cita só 'above-maximum', mas o conjunto real tem 3 códigos.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/gradebook/import/import-diagnostics-v1.ts:742. Aplicar no cliente o mesmo filtro do servidor, com a função que já existe na l.710, e proteger o número do aluno. ANTES: `diagnostics: diagnostics.map(({ studentName: _studentName, ...value }) => ({
      ...value,` DEPOIS: `diagnostics: actionableGradebookImportDiagnosticsV1(diagnostics).map(({ studentName: _studentName, studentNumber, ...value }) => ({
      ...value,
      ...(studentNumber !== undefined && studentNumber <= 9999 ? { studentNumber } : {}),`. Se a correção de chaves repetidas (achado 0) for aplicada junto, a remoção de repetições por `key` deve vir antes do filtro. Os demais campos (l.744-755) ficam iguais.
2) Mesmo arquivo, l.706-709: reescrever o comentário para dizer que só os bloqueantes e os avisos de GRADEBOOK_IMPORT_ACTIONABLE_WARNING_CODES_V1 vão para a Auditoria.
3) Chamadores: nenhum precisa mudar. São use-import-batch.ts:190 (o pedido local), :631/:701 (o acompanhamento) e server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts:84. Os contadores locais (blocking, unavailableCells em use-import-batch.ts:188-189) continuam lendo `diagnostics`, não o pedido. No OneDrive, a impressão comparada em write-prepared-v1.ts:216-224 muda uma única vez depois do deploy e regrava o snapshot uma vez, sem efeito prático.
4) Opcional, só com issue [BN][CONTRATO] própria (o AGENTS.md proíbe ampliar contrato dentro de outra tarefa): tornar message/recommendedAction opcionais em isDiagnosticItem (shared/gradebook-contracts/imports/import-diagnostics-v1.ts:162-164) e deixar de enviá-los.
Testes: tests/gradebook/import/import-diagnostics-v1.test.ts:288-297 continua válido, porque o item do aluno 17 é bloqueante. Acrescentar um caso garantindo que um 'source-unavailable' não entra em request.diagnostics e que studentNumber 12345 é omitido. tests/gradebook/import/workbook-fast-read-v1.test.ts:115-133 compara os dois leitores e continua válido. Validar com `npx vitest run tests/gradebook/import/import-diagnostics-v1.test.ts tests/gradebook/import/workbook-fast-read-v1.test.ts` e conferir no DevTools que o POST /api/gradebook/import-diagnostics de uma planilha só com avisos técnicos vai com `diagnostics: []`.

**Ganho**

Corpo do POST da Auditoria menor (sem itens que o servidor descarta), menos risco de 413/limite de 5000 itens deixar uma planilha problemática fora da Auditoria, e um número de aluno inválido deixa de derrubar o snapshot inteiro.

**Risco / cuidados da correção**

Baixo: o conjunto persistido não muda porque o servidor já aplica o mesmo filtro.

<details><summary>Notas da verificação</summary>

Verificador: O desperdício é real: o cliente envia todos os diagnósticos, mas o servidor só grava os bloqueantes e os avisos acionáveis (import-diagnostics-snapshot-v1.ts:60-65). Também não grava message nem recommendedAction (o mapeamento de 66-84 não os usa). Já o risco de passar de 1,5 MB ou de 5000 itens é especulativo: exigiria milhares de células com problema (por exemplo, AM sem resultado salvo em muitas turmas), sem evidência de que planilhas reais cheguem a isso. O número de aluno acima de 9999 também é um caso raro. Por isso rebaixo para baixa. A correção é segura: o cliente passa a aplicar o mesmo filtro do servidor e com o mesmo conjunto compartilhado GRADEBOOK_IMPORT_ACTIONABLE_WARNING_CODES_V1, então o snapshot gravado não muda. unavailableCells continua sendo calculado sobre `diagnostics` (use-import-batch.ts:189), não sobre o pedido.

</details>

---

### DES-037 · BAIXA · Leitor rápido lê a planilha duas vezes a mais quando o arquivo não é .xlsb (sondagem + leitura parcial descartada + leitura completa)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/workbook-fast-read-v1.ts:232-252`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-fast-read-v1.ts#L232-L252) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/workbook-fast-read-v1.ts:258`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-fast-read-v1.ts#L258)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L28) |

**Evidência**

`````ts
workbook-fast-read-v1.ts:237  const names = xlsx.read(data, { type: 'array', bookSheets: true }).SheetNames;
:242-247  const workbook = xlsx.read(data, { ...options, cellFormula: false, sheets: keep, bookFiles: true }) as FastWorkbookV1;
:248  if (workbook.bookType !== 'xlsb' || !markFormulaCellsV1(workbook, keep)) return null;
:263  return fastReadV1(xlsx, data, options) ?? xlsx.read(data, options);
node_modules/xlsx/xlsx.js:26577-26583: com bookSheets o parse_zip retorna só { SheetNames } antes de chegar em `out.bookType = xlsb ? "xlsb" : "xlsx";` (26684).
`````

**Problema**

O formato só é verificado depois da leitura completa das abas mantidas. Para .xlsx e .xls (aceitos em ACCEPTED_EXTENSIONS), o fluxo faz: sondagem de nomes (descompacta o arquivo), leitura completa das abas com bookFiles, descarta tudo porque bookType !== 'xlsb' e lê de novo por completo. É mais que o dobro do custo de leitura justamente no caminho sem otimização, no navegador e no Worker de sincronização.

**Correção necessária (passo a passo, linha a linha)**

Detectar .xlsb antes de qualquer xlsx.read, usando o nome da parte do workbook, que fica em texto puro nos cabeçalhos do ZIP:
```ts
const XLSB_WORKBOOK_PART_V1 = new TextEncoder().encode('xl/workbook.bin');
function mentionsXlsbWorkbookV1(data: ArrayBuffer): boolean {
  const bytes = new Uint8Array(data);
  const first = XLSB_WORKBOOK_PART_V1[0]!;
  outer: for (let i = bytes.indexOf(first); i !== -1; i = bytes.indexOf(first, i + 1)) {
    for (let j = 1; j < XLSB_WORKBOOK_PART_V1.length; j++) if (bytes[i + j] !== XLSB_WORKBOOK_PART_V1[j]) continue outer;
    return true;
  }
  return false;
}
```
Em fastReadV1 (antes da linha 237) acrescentar `if (!mentionsXlsbWorkbookV1(data)) return null;`. Falso positivo só mantém o comportamento atual (o teste de bookType em 248 continua); falso negativo é impossível em .xlsb gerado pelo Excel (a parte é sempre xl/workbook.bin) e, se ocorrer, cai na leitura completa correta.
Teste: em tests/gradebook/import/workbook-fast-read-v1.test.ts ('falls back to the full read for other formats'), envolver xlsx.read com um contador e esperar 1 chamada para o arquivo .xlsx (hoje 3). Validar com o teste 'produces the same import request' e npm run verify.

**Ganho**

Leitura de .xlsx/.xls volta a custar uma única passagem (redução de ~2 leituras redundantes por arquivo).

**Risco / cuidados da correção**

Baixo: só antecipa uma decisão de fallback que já existe.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado em node_modules/xlsx/xlsx.js (0.20.3). Com bookSheets, parse_zip retorna só { SheetNames } (26577-26583), antes de `out.bookType = xlsb ? "xlsb" : "xlsx"` (26684). Assim, fastReadV1 só descobre que o arquivo não é .xlsb depois da segunda leitura (242-248) e então createFastTeacherSheetJsV1 lê tudo de novo (263). Para .xlsx/.xls de professor isso dá sondagem + leitura parcial descartada + leitura completa. A Relação sai após a sondagem (239). A antecipação proposta é segura: o nome da parte 'xl/workbook.bin' aparece sem compressão nos cabeçalhos ZIP de um .xlsb; um falso positivo mantém o comportamento atual (a checagem de bookType continua) e um falso negativo cai na leitura completa, correta. O ganho vale só para formatos não .xlsb (o formato de referência é .xlsb), por isso a severidade baixa é adequada.

</details>

---

### DES-038 · BAIXA · Catálogo de turmas da Conciliação é relido a cada busca e a cada troca de turma

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:297-325`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L297-L325) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C32 |
| Outros locais | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:243-246`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L243-L246)<br>[`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:254-296`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L254-L296) |

**Evidência**

`````tsx
student-reconciliation-v1.tsx:297-325:
useEffect(() => {
  const controller = new AbortController();
  ...
  void load(null, controller.signal);
  void client
    .request({ contractVersion: 1, academicYear: 2026, operation: 'catalog' }, controller.signal)
    .then(...)
  ...
}, [client, load, refresh]);
`load` depende de `[client, classId, query]` (linha 295), e `query` muda a cada termo digitado (debounce de 250 ms, linhas 243-246).
`````

**Problema**

student-reconciliation-v1.tsx:297-325:
useEffect(() => {
  const controller = new AbortController();
  ...
  void load(null, controller.signal);
  void client
    .request({ contractVersion: 1, academicYear: 2026, operation: 'catalog' }, controller.signal)
    .then(...)
  ...
}, [client, load, refresh]);
`load` depende de `[client, classId, query]` (linha 295), e `query` muda 250 ms depois de cada termo digitado (linhas 243-246).
O catálogo (turmas do Banco e turmas do relatório) não depende da turma nem do termo de busca: a requisição só leva o ano. Mesmo assim, por estar no mesmo efeito da lista, é pedido de novo a cada termo digitado e a cada troca de aba de turma. Isso dobra as requisições à rota de Conciliação nesses momentos sem mudar o resultado. Ao separar os efeitos, é preciso tratar o `setCatalog(null)` do catch de load() (linha 287). Ele hoje é compensado pela releitura a cada busca e, sem ela, deixaria o catálogo vazio até 'Atualizar' depois de qualquer falha de leitura da lista.

**Correção necessária (passo a passo, linha a linha)**

1) student-reconciliation-v1.tsx: retirar as linhas 308-320 (o `void client.request({ ... operation: 'catalog' }, ...)` com seus then/catch) do efeito da lista. O efeito das linhas 297-325 continua com load(null, ...) e com o cleanup `controller.abort(); detailRead.current?.abort();`.
2) Criar um efeito próprio, logo depois, que dependa só de `[client, refresh]`:
useEffect(() => {
  const controller = new AbortController();
  void client
    .request({ contractVersion: 1, academicYear: 2026, operation: 'catalog' }, controller.signal)
    .then((result) => {
      if (!controller.signal.aborted && result.state === 'ready' && result.operation === 'catalog')
        setCatalog(result);
    })
    .catch(() => {
      if (!controller.signal.aborted) setCatalog(null);
    });
  return () => controller.abort();
}, [client, refresh]);
3) No catch de load() (linha 287), remover `setCatalog(null);`. A falha do catálogo já é tratada no próprio efeito. A perda de sessão é tratada pelo onUnauthorized do cliente (usePanelClientsV1(onLost) em reconciliation-surface-v1.tsx:48). Consequência visível: depois de uma falha da lista, ClassLinksV1 (576-583) continua visível com `catalog.context`. É aceitável, porque as mutações levam generation/expectedRevision e o servidor confere.
4) Teste em tests/student-identity/reconciliation-ui-v1.test.tsx: digitar dois termos na busca (avançando 250 ms) e trocar o scope de turma via rerender; contar as requisições com operation 'catalog' (deve continuar 1); clicar em 'Atualizar' e esperar 2. Caso adicional: a primeira leitura de 'list' falha, a busca seguinte funciona, e o ClassLinksV1 (ou a tela de lote pendente) continua disponível sem 'Atualizar'.
5) Nenhum contrato ou migration muda. Validar com `npx vitest run tests/student-identity/reconciliation-ui-v1.test.tsx tests/student-identity/reconciliation-pending-ui-v1.test.tsx` e `npm run verify` no head final.

**Ganho**

Menos requisições e consultas SQL repetidas durante a busca e a navegação por turma.

**Risco / cuidados da correção**

Muito baixo. O 'Atualizar' (refresh) continua relendo o catálogo.

<details><summary>Notas da verificação</summary>

Verificador: O desperdício é real: o pedido 'catalog' (308-320) só depende do ano, mas está no efeito que depende de `load` ([client, classId, query]), e por isso se repete a cada termo de busca (debounce de 250 ms) e a cada troca de turma. A correção proposta, porém, deixa um caso descoberto. O catch de load() faz `setCatalog(null)` (linha 287) quando a leitura da lista falha. Com o catálogo num efeito que só depende de [client, refresh], uma busca que falha uma vez deixaria o catálogo nulo até o operador clicar em 'Atualizar', mesmo que a busca seguinte dê certo. Ficariam ocultos ClassLinksV1 (576-583) e a tela de lote pendente (PendingBatchV1, 475-486, que exige catalog). Hoje a próxima busca relê o catálogo e esconde esse efeito. É preciso retirar esse setCatalog(null) do load.

</details>

---

### DES-039 · BAIXA · Consulta 'shifts-read' duplicada quando um turno está selecionado nas Políticas

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/policy-scope-tabs-v1.tsx:31-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/policy-scope-tabs-v1.tsx#L31-L48) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/settings/student-policies-v1.tsx:17-60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-policies-v1.tsx#L17-L60)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:472-518`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L472-L518) |

**Evidência**

`````tsx
policy-scope-tabs-v1.tsx:31-47
  const load = useCallback(async (signal) => { const result = await reader.query({ contractVersion: 2, operation: 'shifts-read', scope: { kind: 'school', academicYear: 2026 }, page: { limit: 100 } }, signal); ... }, [reader]);
  const read = useAccountsReadV1(load);
student-policies-v1.tsx:24-40 (ShiftNoticeV1) repete a mesma consulta `operation: 'shifts-read', scope: { kind: 'school', ... }, page: { limit: 100 }` com outro useAccountsReadV1.
Ambos montam juntos: student-portal-admin-page.tsx:472-518 — PortalScopeTabsV1 (policies) envolve o conteúdo da seção, que é StudentPoliciesV1 com ShiftNoticeV1 quando scope.kind === 'shift' (student-policies-v1.tsx:94-96).
`````

**Problema**

Com um turno selecionado, a mesma leitura completa de turnos é feita duas vezes na abertura e, como cada useAccountsReadV1 assina o live refresh (accounts-read-v1.ts:56-66), também a cada ciclo de atualização automática. São requisições e consultas SQL repetidas sem ganho, pois os dois componentes usam os mesmos itens (lista de turnos e suas turmas).

**Correção necessária (passo a passo, linha a linha)**

Fazer uma única leitura e repassar o resultado: 
1) Mover o load de policy-scope-tabs-v1.tsx:31-48 para a página (student-portal-admin-page.tsx, ao lado de classRead) e passar `shifts` (itens) e `shiftsRead` para PortalScopeTabsV1/PolicyScopeTabsV1 como prop em vez de ler internamente.
2) Passar o item do turno selecionado para StudentPoliciesV1 (nova prop opcional `shiftSummary`) e, em ShiftNoticeV1, usar esse dado em vez do useAccountsReadV1 próprio (remover l.24-45 de student-policies-v1.tsx); o `key={revision}` usado para refazer a leitura após salvar passa a chamar `shiftsRead.reload()` no onCommitted.
3) Validar: em tests/student-portal/ui/settings/shift-policies-v1.test.tsx contar chamadas a reader.query com operation 'shifts-read' (esperado 1 por ciclo) e conferir o aviso de regras suspensas.

**Ganho**

Metade das leituras de turnos (na abertura e em cada atualização automática) enquanto um turno está selecionado.

**Risco / cuidados da correção**

Baixo; envolve apenas troca de origem de dados entre componentes já montados juntos.

---

### DES-040 · BAIXA · RetryCountdownV1 continua re-renderizando a cada segundo depois que o bloqueio termina, na etapa do QR

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/student-auth-v1.tsx:246-254`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L246-L254) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C36 |
| Outros locais | [`src/features/student-portal/auth/student-auth-v1.tsx:677`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L677)<br>[`src/features/student-portal-admin/shared/use-retry-ready-v1.ts:3-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/use-retry-ready-v1.ts#L3-L19) |

**Evidência**

`````tsx
student-auth-v1.tsx:249-254:
  useEffect(() => {
    if (retryAt <= Date.now()) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [retryAt]);
  if (retryAt <= now) return null;

student-auth-v1.tsx:677: `{state.retryAt ? <RetryCountdownV1 retryAt={state.retryAt} /> : null}`, que continua montado enquanto state.retryAt existir.
`````

**Problema**

Na etapa 'scan', depois de um 429, o componente fica montado enquanto `state.retryAt` existir, mesmo após o prazo passar. O intervalo só depende de `retryAt` e nunca é interrompido ao chegar a zero. O componente segue chamando setNow com valor novo a cada segundo e re-renderizando para devolver null, enquanto o aluno procura o cartão. Isso contraria o padrão adotado em use-retry-ready-v1.ts ('nothing ticks while an error stays on screen') e gasta bateria no celular.

**Correção necessária (passo a passo, linha a linha)**

student-auth-v1.tsx:249-253. ANTES:
  const timer = setInterval(() => setNow(Date.now()), 1000);
DEPOIS:
  const timer = setInterval(() => {
    const current = Date.now();
    setNow(current);
    if (current >= retryAt) clearInterval(timer);
  }, 1000);
O cleanup existente continua cobrindo a desmontagem. Teste pontual em tests/student-portal/ui/auth/student-auth-v1.test.ts com timers falsos: depois de retryAt, avançar 5 s não deve gerar novos renders nem timers pendentes (vi.getTimerCount() === 0).

**Ganho**

Nenhum timer ativo depois do fim do bloqueio. Comportamento alinhado ao useRetryReadyV1.

**Risco / cuidados da correção**

Muito baixo.

---

### DES-041 · BAIXA · Entrada do Portal faz /api/student/session e /api/student/me em série: uma ida e volta a mais até mostrar as notas

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/student-session-v1.ts:115-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-session-v1.ts#L115-L131) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C37 |
| Outros locais | [`tests/student-portal/ui/auth/student-session-v1.test.ts:66-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-session-v1.test.ts#L66-L85)<br>[`tests/student-portal/ui/auth/student-refresh-v1.test.tsx:130-139`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-refresh-v1.test.tsx#L130-L139)<br>[`server/student-portal/composition/self-v1.ts:315-340`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/self-v1.ts#L315-L340) |

**Evidência**

`````ts
115     const request = latest.run(
116       async (signal) => {
117         const startedAt = now();
118         const session = await client.session(signal);
119         signal.throwIfAborted();
120         const data = await client.me(signal);
121         signal.throwIfAborted();

O servidor de /me autoriza a sessão sozinho: server/student-portal/composition/self-v1.ts:320-327 `const token = sessionCookieTokenV1(request); if (!token) return … 401; … new SessionServiceV1(...).withAuthorized(token, …)`.
`````

**Problema**

Cada abertura do Portal, cada entrada logo após o login (authenticated) e cada "Tentar de novo" esperam primeiro a resposta de /session (rate limit, transação no Postgres via Hyperdrive) e só então disparam /me (outra transação). As duas leituras são independentes, e /me já recusa sessão inválida no servidor, então a ordem não acrescenta proteção. Só soma uma ida e volta completa (celular → borda → Worker → Postgres), tipicamente 100-300 ms em 4G, no caminho crítico da primeira tela. Os testes atuais registram a ordem como requisito ('validates session before self', 'does not fetch self after an unauthorized session', student-session-v1.test.ts:66-85), por isso a confiança é média: é uma escolha a revisar, não um erro.

**Correção necessária (passo a passo, linha a linha)**

1) Em student-session-v1.ts:117-121, ANTES:
```ts
const session = await client.session(signal);
signal.throwIfAborted();
const data = await client.me(signal);
signal.throwIfAborted();
```
DEPOIS (mantém a prioridade do erro de sessão, inclusive 'access-closed', que só /session devolve):
```ts
const [sessionRead, selfRead] = await Promise.allSettled([client.session(signal), client.me(signal)]);
signal.throwIfAborted();
if (sessionRead.status === 'rejected') throw sessionRead.reason;
if (selfRead.status === 'rejected') throw selfRead.reason;
const session = sessionRead.value;
const data = selfRead.value;
```
O restante (122-129) fica igual.
2) Os cooldowns de transport-v1.ts são por caminho (cooldownKeyV1), então os dois pedidos não interferem entre si.
3) Testes: em tests/student-portal/ui/auth/student-session-v1.test.ts:66-85, trocar a asserção de ordem por "publica erro de sessão mesmo quando /me responde" e aceitar `me` chamado uma vez após 401. Revisar student-refresh-v1.test.tsx:138-139 (`expect(client.me).not.toHaveBeenCalled()`).
4) Alternativa com um único pedido: incluir `expiresAt` na resposta de /me (selfResponseV1). Isso é mudança de contrato e exige issue própria.
5) Validar com `npx vitest run tests/student-portal/ui/auth` e `npm run verify`, e medir no navegador (DevTools → Network) o tempo até a primeira resposta de /me antes e depois.

**Ganho**

Uma ida e volta a menos na abertura e no login do Portal, que é a tela mais usada pelas famílias.

**Risco / cuidados da correção**

Baixo. Para visitante sem cookie, /me responde 401 antes de qualquer consulta (self-v1.ts:320-321). Com cookie vencido, /me gasta uma transação a mais.

<details><summary>Notas da verificação</summary>

Verificador: Verificado. refresh (117-121) aguarda client.session e só depois chama client.me. serveMeV1 (self-v1.ts:315-340) autoriza a sessão sozinho via withAuthorized e não depende de nenhum efeito de /session. SessionServiceV1.read (session-service-v1.ts:264-292) não gira o cookie nem grava estado de que /me precise. Os cooldowns do transporte são por caminho (transport-v1.ts:75-79), e onUnauthorized não é usado no cliente do Portal. Assim, a ordem só acrescenta uma ida e volta ao caminho crítico. A proposta com Promise.allSettled preserva a prioridade do erro de /session, inclusive 'access-closed', já que /me responde 401 nesse caso porque withSession devolve access-closed e withAuthorized vira null. O custo, uma transação extra de /me quando o cookie está vencido, está declarado. A confiança média e a severidade baixa são justas, porque os testes registram a ordem como escolha de projeto. A lista de testes a revisar (student-session-v1.test.ts:66-85 e student-refresh-v1.test.tsx:138-139) está correta.

</details>

---

### DES-042 · BAIXA · CSS de Frequência, Horário e Ocorrências vai no pacote inicial, embora as páginas sejam carregadas sob demanda

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/redesign-v3.css:653-1923`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L653-L1923) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C38 |
| Outros locais | [`src/features/student-portal/redesign/portal-pages-v3.tsx:17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/portal-pages-v3.tsx#L17)<br>[`src/features/student-portal/shell/student-shell-v1.tsx:27-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L27-L44) |

**Evidência**

`````css
portal-pages-v3.tsx:17 `import './redesign-v3.css';` (portal-pages-v3 é importado estaticamente por student-shell-v1.tsx:23).
student-shell-v1.tsx:27-29: "Frequência, Horário and Ocorrências arrive on demand: with the school's key off they are never downloaded" e 30-44 usam `lazy(() => import('../redesign/frequency-page-v3') ...)` etc.
Porém redesign-v3.css contém, no mesmo arquivo do pacote inicial: Horário (653-1144, 1342-1468 cores e animações dos ícones ao vivo, 1469-1643 keyframes, 1656-1729 chip 'agora' e slider), Ocorrências (1738-1923) e Frequência (132-299, 391-651, 1166-1340). Apenas ~200 linhas (app/menu/painéis 1-131, 143-156, 294-299, 301-389, 424-444, status 1146-1164, base do ícone 1383-1392, ponteiros 1645-1654) são compartilhadas; page-loading-v3.tsx usa só `pa3-card pa3-status`, `pa3-page-title`, `pa3-status-loading`.
`````

**Problema**

O comentário e o desenho (lazy) prometem que, com a chave da escola desligada, Horário/Ocorrências/Frequência não são baixados — mas ~85% das 1923 linhas de CSS dessas páginas entram no CSS de entrada (bloqueante de renderização) de todo aluno, inclusive quem só vê Notas.

**Correção necessária (passo a passo, linha a linha)**

1. Criar folhas por página e importá-las no topo dos módulos lazy (o Vite separa o CSS por chunk dinâmico e o carrega antes de executar o módulo, sem FOUC):
   - src/features/student-portal/redesign/schedule-page-v3.css ← mover redesign-v3.css:653-1144, 1342-1381 (`.pa3-subject--0..11`), 1393-1468 (bloco `@media (prefers-reduced-motion: no-preference)` dos ícones ao vivo), 1469-1643 (keyframes pa3-icon-*), 1656-1729 (chip 'agora' e slider); adicionar `import './schedule-page-v3.css';` em schedule-page-v3.tsx.
   - incidents-page-v3.css ← 1738-1923; `import './incidents-page-v3.css';` em incidents-page-v3.tsx.
   - frequency-page-v3.css ← 132-299 (exceto `.pa3-card`/`.pa3-footnote`, que ficam), 341-348, 351-364, 391-423, 446-651, 1166-1340 (exceto 1146-1164 `.pa3-status*`, compartilhado); `import './frequency-page-v3.css';` em frequency-page-v3.tsx.
   - Para cada novo .css criar o `.css.d.ts` com `export {};`, seguindo o padrão de portal-notices-v1.css.d.ts.
2. Manter em redesign-v3.css só o compartilhado (app, menu, painéis, `.pa3-card`, `.pa3-page-title`, `.pa3-footnote`, `.pa3-status*`, `.pa3-icon` e `.pa3-icon *` — necessários porque student-workspace-v1.tsx:347-357 usa os ícones com `live={false}` —, `.pa3-clock-hand`, `.pa3-frequency-mark--*`).
Validação: `npm run build` e verificar no manifesto/dist que surgem CSS separados para os chunks das três páginas e que o CSS de entrada encolhe; abrir as quatro páginas no preview e comparar visualmente.

**Ganho**

CSS de entrada do Portal significativamente menor para todos os alunos (dezenas de KB de fonte a menos), cumprindo a promessa do carregamento sob demanda.

**Risco / cuidados da correção**

Baixo-médio: é preciso não mover regras compartilhadas; a conferência visual das quatro páginas cobre o risco.

---

### DES-043 · BAIXA · styles.css do Portal importa CSS de 6 componentes HeroUI que o Portal nunca renderiza

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/shared/styles.css:8-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shared/styles.css#L8-L29) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C38 |
| Outros locais | [`node_modules/@heroui/react/dist/components/toggle-button/toggle-button.js:6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/node_modules/@heroui/react/dist/components/toggle-button/toggle-button.js#L6) |

**Evidência**

`````css
styles.css:1-2 "HeroUI's layers with only the components the Portal renders" e, no entanto:
8  @import '@heroui/styles/components/close-button.css' layer(components);
10 @import '@heroui/styles/components/field-error.css' layer(components);
11 @import '@heroui/styles/components/link.css' layer(components);
16 @import '@heroui/styles/components/toggle-button-group.css' layer(components);
28 @import '@heroui/styles/components/header.css' layer(components);
29 @import '@heroui/styles/components/separator.css' layer(components);
Imports reais de HeroUI em src/features/student-portal e src/student-portal (Grep): alert, button, card, checkbox, chip, description, input-otp, label, list-box, progress-bar, skeleton, spinner, surface, tabs, toggle-button. Dependências internas conferidas em node_modules/@heroui/react/dist/components: alert→icons,surface; tabs→icons,scroll-shadow; list-box→list-box-item,list-box-section; toggle-button só importa o *contexto* de toggle-button-group (sem renderizar `.toggle-button-group`). InputOTP.Separator usa a classe `input-otp__separator`, não `.separator`. Nenhum CloseButton, FieldError, Link, Header, Separator ou ToggleButtonGroup é usado, nem classes `.close-button/.field-error/.link/.header/.separator/.toggle-button-group`.
`````

**Problema**

Folhas de estilo de componentes em `layer(components)` são emitidas por inteiro, independentemente do uso (não passam pelo tree-shaking de utilitários do Tailwind). São ≈9,3 KB de CSS-fonte (close-button 1362 B, field-error 829 B, link 1765 B, toggle-button-group 4073 B, header 270 B, separator 1055 B) entregues e analisados em todo carregamento do Portal no celular dos alunos, contrariando o próprio comentário do arquivo.

**Correção necessária (passo a passo, linha a linha)**

1. src/features/student-portal/shared/styles.css: remover as linhas 8 (close-button), 10 (field-error), 11 (link), 16 (toggle-button-group), 28 (header) e 29 (separator). Manter description, label, tabs, button, toggle-button, list-box-item/section/list-box, chip, alert, skeleton, progress-bar, spinner, checkbox, input-otp, card, surface e scroll-shadow (usado pelo Tabs). Manter `tw-animate-css` (input-otp.css usa `animate-caret-blink`).
2. Se no futuro o Portal passar a usar um desses componentes, reimportar o CSS correspondente na mesma mudança.
Validação: `npm run build` e comparar o tamanho do CSS de entrada do Portal antes/depois; abrir login (InputOTP, Checkbox), Notas (Tabs/ListBox), Horário (ToggleButton nos chips) e Frequência (ProgressBar/Skeleton) no preview e conferir que nada mudou visualmente; `npx vitest run tests/student-portal/ui-quality/contrast.test.ts`.

**Ganho**

CSS inicial do Portal menor (~9 KB de fonte a menos, alguns KB minificados) em todas as visitas dos alunos e comentário do arquivo voltando a ser verdadeiro.

**Risco / cuidados da correção**

Baixo; risco apenas se algum componente passar a ser usado sem reimportar o CSS — detectável na conferência visual.

---

### DES-044 · BAIXA · Animações infinitas de propriedades não compostas (background-position, color, filter, d) mantêm a página repintando no celular

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:1175-1251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1175-L1251) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C40 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.css:1078-1080`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1078-L1080)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:1385-1401`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1385-L1401)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:2068-2087`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L2068-L2087)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:1092-1138`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1092-L1138)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:586-588`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L586-L588)<br>[`src/features/student-portal/redesign/redesign-v3.css:438-444`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L438-L444) |

**Evidência**

`````css
1175 .pa-workspace-list [role='option'] .pa-list-chevron {
1176   animation: pa-workspace-chevron-repeat 15s ease-in-out calc(var(--chevron-delay, 0ms) + 15s)
1177     infinite;
1238 @keyframes pa-workspace-chevron-repeat { ... color: var(--chevron-rest); ... filter: none; ...
1080     pa-gold-drift 14s ease-in-out infinite alternate;
1400   animation: pa-gold-drift 20s ease-in-out infinite alternate;
2086   animation: pa-gold-drift 20s ease-in-out infinite alternate;
1701 @keyframes pa-gold-drift { from { background-position: 0% 50%; } to { background-position: 100% 50%; } }
1093   animation: pa-workspace-flag-cloth 4.8s ease-in-out infinite;   (anima `d: path(...)`)
1100   animation: pa-workspace-twinkle 3s ease-in-out infinite;        (anima filter)
1686   animation: pa-brilliant-flare 10s ... infinite;                 (anima filter)
2421   animation: pa-seal-shine 12s ... infinite;                      (translate em elemento interno do SVG)
586 .pa-tab-motion {
587   will-change: transform, opacity;
`````

**Problema**

Só transform e opacity (e, em parte, filter em elementos HTML) são animados pelo compositor. color, background-position, a propriedade `d` e transformações de elementos internos de SVG rodam na thread principal, com recálculo de estilo e repintura a cada quadro, enquanto a animação estiver ativa, e aqui todas são `infinite`. No Boletim, cada linha (10–14 disciplinas) mantém uma animação infinita de color e filter na seta (1175–1183). O efeito visível dura só 430 ms a cada 15 s (2,9% do ciclo), mas o motor continua amostrando a animação o tempo todo. Com nota Brilhante, o cabeçalho (2086), o cartão do trimestre (1400) e cada chip Brilhante (1080) fazem pan de background-position sem parar, repintando toda a área a cada quadro. Somam-se a bandeira (`d`), o brilho e o star (filter) e o selo (SVG interno). O projeto já se preocupa com esse custo: redesign-v3.css:438–444 pausa as animações infinitas de páginas fora de vista, mas a página visível continua ativa indefinidamente, gastando bateria em celulares de entrada. Além disso, `.pa-tab-motion { will-change: transform, opacity }` (586–588) fica permanente no invólucro de todo o Boletim enquanto areaSlide é null (TSX 2036), mantendo uma camada composta grande sem animação em curso.

**Correção necessária (passo a passo, linha a linha)**

Mudança mínima, preservando o visual aprovado:
1) Setas: nos keyframes 1238–1251, usar só `translate`, `scale` e `filter` (sem `color`), como no achado de hover. Opcionalmente, limitar as repetições: `15s ... infinite` → `15s ... 4` (uma onda por 15 s durante o primeiro minuto).
2) pa-gold-drift: trocar `infinite alternate` por `2 alternate` em 1080, 1400 e 2086 (ida e volta e depois para, com o gradiente estático). Alternativa sem perder o movimento contínuo: mover o gradiente para um pseudo-elemento com largura de 400% e animar `transform: translateX(-75%)`. Isso exige um pseudo livre: o cabeçalho já usa ::after (glint) e o chip usa ::before e ::after, então a primeira opção é a mais simples.
3) Bandeira (1093), brilho (1100), star (1686) e selo (2421): limitar a 2 ou 3 iterações, ou restringir a transform e opacity.
4) Apagar 586–588 (`will-change`). As animações de 220 ms (644–650) são promovidas pelo navegador durante a execução.
Validação: Chrome DevTools > Performance, gravar 10 s parado no Boletim de um aluno com Brilhante (dados de demonstração, nunca reais). Antes há "Recalculate Style"/"Paint" em todo quadro; depois, a thread principal deve ficar ociosa após as animações finitas. Conferir prefers-reduced-motion. Não há testes nem contratos afetados.

**Ganho**

Menos uso de CPU e GPU e menos bateria nos celulares enquanto o Boletim fica aberto, com rolagem mais suave em aparelhos fracos.

**Risco / cuidados da correção**

Visual: animações que hoje são eternas passam a terminar. Por ser apresentação aprovada, confirmar com o responsável (issue/PR) antes de limitar as iterações.

---

### DES-045 · BAIXA · Saúde do Sistema cria uma segunda leitura de /api/me em vez de usar a identidade que o App já mantém

| Campo | Valor |
|---|---|
| Local | [`src/platform/platform-identity-v1.ts:109-158`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/platform-identity-v1.ts#L109-L158) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C42 |
| Outros locais | [`src/platform/system-health-page-v1.tsx:478-505`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L478-L505)<br>[`src/App.tsx:653-692`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L653-L692)<br>[`src/platform/capabilities-context-v1.ts:8-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/capabilities-context-v1.ts#L8-L13)<br>[`src/features/student-portal-admin/shared/admin-identity-v1.ts:53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/admin-identity-v1.ts#L53) |

**Evidência**

`````ts
platform-identity-v1.ts:
125:     window.addEventListener('focus', focus);
126:     window.addEventListener('online', focus);
127:     window.addEventListener('pagehide', hide);
128:     window.addEventListener('pageshow', show);
129:     document.addEventListener('visibilitychange', focus);
130:     void refresh(true);
...
158:   return { identity, accessError, retry: recheck, recheck };

src/App.tsx:653:  const { identity, accessError, retry } = usePlatformIdentityV1();
src/App.tsx:685:        <PlatformCapabilitiesProviderV1 value={identity.capabilities}>
src/platform/system-health-page-v1.tsx:479:  const { identity, accessError, retry, recheck } = usePlatformIdentityV1();
`````

**Problema**

O hook é uma fonte de identidade com estado próprio: listeners de focus/online/pagehide/pageshow/visibilitychange, throttle de 10 s e timer de expiração. O App já o instancia (App.tsx:653) e já repassa as capacidades por contexto (capabilities-context-v1.ts). SystemHealthPageV1 instancia o hook de novo (system-health-page-v1.tsx:479). Por isso, cada abertura da Saúde faz um GET /api/me extra (refresh(true) no mount), e enquanto a Saúde está aberta cada retorno de foco gera duas leituras de /api/me, porque cada instância tem seu throttle. Também há dois conjuntos de listeners e dois timers de expiração.

As duas instâncias podem ainda divergir: uma pode marcar accessError enquanto a outra mantém a identidade. O retorno também expõe a mesma função com dois nomes (`retry: recheck, recheck`), uma redundância sem uso real.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/capabilities-context-v1.ts: acrescentar ao lado do contexto existente um contexto com o que a Saúde precisa:
  type PlatformSessionV1 = { identityKey?: string; capabilities: readonly PlatformCapability[]; recheck(): void };
  const PlatformSessionContextV1 = createContext<PlatformSessionV1 | null>(null);
  export const PlatformSessionProviderV1 = PlatformSessionContextV1.Provider;
  export const usePlatformSessionV1 = () => useContext(PlatformSessionContextV1);
2) src/App.tsx:653 → `const { identity, accessError, recheck } = usePlatformIdentityV1();`; trocar `onPress={retry}` (App.tsx:667) por `recheck`; em 685 envolver AdminShell com `<PlatformSessionProviderV1 value={useMemo(() => ({ identityKey: identity.identityKey, capabilities: identity.capabilities, recheck }), [...])}>`. O useMemo deve ficar num componente filho para não violar a ordem dos hooks antes dos returns condicionais.
3) src/platform/system-health-page-v1.tsx:478-505: trocar `usePlatformIdentityV1()` por `const session = usePlatformSessionV1();` e a condição por `!session?.identityKey || !session.capabilities.includes('area.saude')`; `onDenied={session.recheck}`. O texto 'Verificando acesso…' deixa de ser necessário, porque o App só monta o shell com identidade autenticada.
4) platform-identity-v1.ts:158: `return { identity, accessError, recheck };`.
5) Testes: tests/observability/system-health-ui-v1.test.tsx (hoje simula /api/me na linha 86) e tests/area-error-boundary-v1.test.tsx passam a renderizar com <PlatformSessionProviderV1 value={…}>.
Validação: no DevTools (Network), abrir #/operacao e alternar o foco da janela; deve haver uma única requisição /api/me por retorno de foco.

**Ganho**

Metade das leituras de /api/me enquanto a Saúde está aberta, uma requisição a menos por visita e uma única fonte de verdade para a sessão no Centro.

**Risco / cuidados da correção**

Baixo. A Saúde passa a depender do provedor do App; testes que montam a página isolada precisam do provedor.

---

### DES-046 · BAIXA · Endereço desconhecido do Portal (página 404) lê sessão, todas as notas (/me) e avisos sem necessidade

| Campo | Valor |
|---|---|
| Local | [`src/student-portal/app.tsx:207-240`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/app.tsx#L207-L240) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C44 |
| Outros locais | [`src/student-portal/main.tsx:28-34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/main.tsx#L28-L34)<br>[`src/features/student-portal/auth/student-session-v1.ts:204-222`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-session-v1.ts#L204-L222)<br>[`src/features/student-portal/shell/portal-notices-v1.tsx:37-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/portal-notices-v1.tsx#L37-L50)<br>[`workers/student-portal/edge/[[path]].ts:64-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/edge/%5B%5Bpath%5D%5D.ts#L64-L85) |

**Evidência**

`````tsx
app.tsx:207 `const session = useStudentSessionV1(client);` (student-session-v1.ts:204-222 chama `void current.refresh();` no mount, que faz client.session + client.me)
:228-229
  const { anonymous, accessClosed, signingIn, noticesAudience } = entryStateV1(session, access);
  const notices = usePortalNoticesV1(statusClient, noticesAudience)?.value;
:230-240
  if (entry.route === 'unknown')
    return (<StudentPortalShellV1> ... <Alert.Title>Página não encontrada</Alert.Title> ...
O edge serve o app com 404 para qualquer caminho de documento desconhecido (workers/student-portal/edge/[[path]].ts:64-85). portraitSubjectV1 (linha 59) já exclui 'unknown', mas sessão e avisos não.
`````

**Problema**

Como os hooks precisam rodar antes do retorno antecipado, o caminho 'unknown' (qualquer URL errada aberta no navegador) monta a sessão completa. Se o aluno estiver logado, isso inclui ler o perfil e as notas (/api/student/me), possivelmente ligar a verificação de segurança da sessão e ler os avisos, e tudo é descartado para mostrar só 'Página não encontrada'. São requisições ao Worker e ao PostgreSQL (com dados protegidos trafegando) sem nenhum uso.

**Correção necessária (passo a passo, linha a linha)**

Decida a rota antes de montar o app.
1) src/student-portal/app.tsx: extraia o bloco das linhas 231-239 para um componente exportado:
```tsx
export function PortalNotFoundV1() {
  return (
    <StudentPortalShellV1>
      <Alert status="warning"><Alert.Content><Alert.Title>Página não encontrada</Alert.Title>
        <Button onPress={() => window.location.assign('/')}>Abrir Portal do Aluno</Button>
      </Alert.Content></Alert>
    </StudentPortalShellV1>
  );
}
```
Remova o `if (entry.route === 'unknown')` (linhas 230-240) e o `route !== 'unknown' &&` de portraitSubjectV1 (linha 59), junto com o parâmetro `route` (linhas 55 e 208).
2) src/student-portal/main.tsx:28-34. ANTES: `<StudentPortalApp entry={entry} />`. DEPOIS: `{entry.route === 'unknown' ? <PortalNotFoundV1 /> : <StudentPortalApp entry={entry} />}`.
3) Teste: renderize PortalNotFoundV1 e garanta que nenhum fetch é chamado. tests/student-portal/runtime/edge-not-found-page-revisao.test.ts continua validando o 404 do edge.

**Ganho**

Evita leitura de notas e sessão (e a carga no Hyperdrive/PostgreSQL) em cada acesso a endereço errado.

**Risco / cuidados da correção**

Baixo. O tipo StudentEntryV1['route'] continua com 'unknown' para o main.tsx, e o comportamento visível não muda.

---

### DES-047 · BAIXA · function-execute-1128 recria PGlite e a cadeia de migrations em cada um dos 16 testes; clonar uma base pronta corta a maior parte do custo

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/relational-schema/function-execute-1128.test.ts:50-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/relational-schema/function-execute-1128.test.ts#L50-L98) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`tests/gradebook/relational-schema/function-execute-1128.test.ts:63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/relational-schema/function-execute-1128.test.ts#L63) |

**Evidência**

`````ts
Linhas 50-52: `beforeEach(async () => { pg = new PGlite(); await pg.exec(readFileSync(root + '0001_current_schema.sql', 'utf8'));`, depois 11 migrations (63-76), GRANT e inserts (80-93). O arquivo tem 16 testes (it + it.each).
Medição local, com execução só deste arquivo no commit f0b1f6c: `Tests 16 passed (16) Duration 29.17s`, com cada teste entre 1641 ms e 2269 ms, quase tudo no beforeEach.
node_modules/@electric-sql/pglite (0.5.8), d.ts linha 1113: `clone(): Promise<PGliteInterface>;`
`````

**Problema**

O `beforeEach` das linhas 50-94 cria um `new PGlite()` e, para cada um dos 16 casos (1+1+3+1+1+1+5+2+1, contando it e it.each), aplica 0001, os roles, application_role_grants.sql, 11 migrations (63-76), o GRANT a PUBLIC (80) e os inserts (81-93). Como a variação entre os casos só acontece depois do beforeEach, o esquema reconstruído é sempre idêntico. Medição de verificação, feita com um script fora da suíte que aplica a mesma cadeia: cerca de 4 s para montar o esquema a frio e cerca de 0,7 s para `pg.clone()`. O clone preservou os roles do cluster (anon, synthetic_function_caller) e os privilégios (`has_function_privilege` true após GRANT a PUBLIC). Na suíte, cada caso custa de 1,6 a 2,3 s, quase tudo nesse setup. O vitest roda os arquivos em paralelo, então o ganho em tempo de parede só aparece quando este arquivo é o mais lento do lote. Em CPU, porém, o desperdício é de cerca de 15 a 25 s por execução. Por isso a severidade adequada é baixa.

**Correção necessária (passo a passo, linha a linha)**

Montar o esquema uma vez e clonar por teste. node_modules/@electric-sql/pglite 0.5.8 expõe `clone(): Promise<PGliteInterface>`.
ANTES (linhas 4 e 50-98):
```
import { afterEach, beforeEach, expect, it } from 'vitest';
…
beforeEach(async () => { pg = new PGlite(); …migrations…; expect(…).toBe(true); await pg.exec(`GRANT EXECUTE …`); await pg.exec(`INSERT …`); }, 30_000);
afterEach(async () => { await pg?.close(); });
```
DEPOIS:
```
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from 'vitest';
let template: PGlite;
beforeAll(async () => {
  template = new PGlite();
  /* mesmo conteúdo do antigo beforeEach usando `template`, incluindo o expect da linha 79, o GRANT da 80 e os inserts 81-93 */
}, 60_000);
beforeEach(async () => { pg = (await template.clone()) as PGlite; });
afterEach(async () => { await pg?.close(); });
afterAll(async () => { await template?.close(); });
```
As funções `publicExecute` e `preservedCatalog` continuam usando `pg`. O timeout explícito de 60 s é necessário porque vitest.config.ts:12 define `hookTimeout: 20_000`.
Validação: `npx vitest run tests/gradebook/relational-schema/function-execute-1128.test.ts` deve manter os 16 casos verdes, com duração bem menor que os 29 s atuais. Se algum caso de ACL divergir, o teste falha de forma visível e basta voltar ao beforeEach.

**Ganho**

Economia estimada de 20 s ou mais por execução da suíte, local e em CI, sem perder nenhum caso.

**Risco / cuidados da correção**

Baixo. Se clone() não preservar algum detalhe de ACL, o teste falha de forma visível, e dá para voltar ao beforeEach.

<details><summary>Notas da verificação</summary>

Verificador: Real. A contagem de 16 casos, o setup repetido e a existência de clone() na versão instalada foram conferidos. Um script avulso confirmou que clone() preserva roles e ACL e custa uma fração da montagem. O ajuste é de severidade e de ganho: como o vitest executa os arquivos em paralelo, a economia de '20 s ou mais por execução da suíte' vale para CPU, não necessariamente para o tempo de parede. Por isso a severidade passa de media para baixa.

</details>

---

### DES-048 · BAIXA · Testes puramente de servidor rodam no ambiente jsdom por falta de @vitest-environment node

| Campo | Valor |
|---|---|
| Local | [`tests/routes.test.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/routes.test.ts#L1) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`tests/oidc.test.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/oidc.test.ts#L1)<br>[`tests/oidc-token-validation.test.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/oidc-token-validation.test.ts#L1)<br>[`tests/runtime-env-service-bindings-v1.test.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/runtime-env-service-bindings-v1.test.ts#L1)<br>[`tests/observability/health-review-v1.test.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/health-review-v1.test.ts#L1)<br>[`tests/platform-contract.test.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-contract.test.ts#L1)<br>[`tests/platform-search.test.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-search.test.ts#L1)<br>[`vitest.config.ts:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/vitest.config.ts#L5) |

**Evidência**

`````ts
vitest.config.ts:5 `environment: 'jsdom',` é o padrão de todos os tests/**/*.test.{ts,tsx}.
Arquivos sem diretiva que não usam DOM, com a primeira linha de cada um: tests/routes.test.ts:1 `import { describe, expect, it, vi } from 'vitest';` (testa functions/[[path]]); tests/oidc.test.ts:1 `import { readFileSync } from 'node:fs';`; tests/oidc-token-validation.test.ts:1 `import { webcrypto } from 'node:crypto';`; tests/runtime-env-service-bindings-v1.test.ts:1; tests/observability/health-review-v1.test.ts:1; tests/platform-contract.test.ts:1; tests/platform-search.test.ts:1. O Grep por window|document|react em src/platform/notes-module.ts e src/platform/search-model.ts não acha nada.
`````

**Problema**

Cada arquivo paga a criação de um ambiente jsdom sem precisar dele. Os handlers de Worker e Pages (routes.test.ts) ficam testados em um ambiente de navegador, diferente do runtime real e incoerente com os demais testes de servidor do repositório, que declaram `// @vitest-environment node`.

**Correção necessária (passo a passo, linha a linha)**

Acrescentar `// @vitest-environment node` como primeira linha de tests/routes.test.ts, tests/oidc.test.ts, tests/oidc-token-validation.test.ts, tests/runtime-env-service-bindings-v1.test.ts, tests/observability/health-review-v1.test.ts, tests/platform-contract.test.ts e tests/platform-search.test.ts.
Validação: `npx vitest run <esses 7 arquivos>` deve passar sem mudança, com tempo de ambiente menor no relatório.

**Ganho**

Execução um pouco mais rápida e testes de servidor rodando em um ambiente mais próximo do real.

**Risco / cuidados da correção**

Baixo. Se algum import tocar `window` sem necessidade, o teste falha de forma explícita.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. vitest.config.ts:5 define jsdom como padrão, e os sete arquivos citados começam sem diretiva de ambiente (conferido com head -1). Nenhum deles usa window, document, localStorage ou HTMLElement, segundo o grep. tests/oidc-token-validation.test.ts importa webcrypto de node:crypto. Os handlers de Pages/Worker testados em routes.test.ts rodam em jsdom, onde globais de navegador poderiam esconder um uso indevido de DOM no código de servidor, e 355 arquivos de teste já declaram `@vitest-environment node`. O ganho é pequeno, mas real (coerência com o runtime e menos custo de ambiente), e o risco de falha está bem descrito.

</details>

---

### DES-049 · BAIXA · Ação 'folders' lista os mesmos filhos da pasta duas vezes na Graph e resolve o driveId a cada clique

| Campo | Valor |
|---|---|
| Local | [`workers/notas-onedrive-sync/index.ts:308-323`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L308-L323) |
| Categoria | performance |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C45 |
| Outros locais | [`server/gradebook/onedrive-sync/graph-drive-v1.ts:101-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/graph-drive-v1.ts#L101-L133)<br>[`server/gradebook/onedrive-sync/graph-drive-v1.ts:182-208`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/graph-drive-v1.ts#L182-L208)<br>[`workers/notas-onedrive-sync/index.ts:244-245`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L244-L245) |

**Evidência**

`````ts
index.ts:309-313:
  const driveId = await graphDriveIdV1(env, env.NOTAS_SITE_ID);
  const [folders, workbooks] = await Promise.all([
    graphChildFoldersV1(env, driveId, request.parentId),
    graphFolderWorkbooksV1(env, driveId, request.parentId ?? 'root'),
  ]);
server/gradebook/onedrive-sync/graph-drive-v1.ts:110 (workbooks): `/drives/${driveId}/items/${folderId}/children?$select=${ITEM_FIELDS_V1}&$top=200`
graph-drive-v1.ts:191-192 (pastas): `/drives/${driveId}/${parent}/children?$select=id,name,folder&$top=200`
graph-drive-v1.ts:44: const ITEM_FIELDS_V1 = 'id,name,size,lastModifiedDateTime,eTag,file,folder,deleted,parentReference'; (a primeira listagem já traz o facet folder)
index.ts:244 (preview) também chama graphDriveIdV1 a cada execução.
`````

**Problema**

Cada passo de navegação no seletor de pastas do painel faz uma chamada /sites/{id}/drive para descobrir um driveId que nunca muda e mais duas paginações completas do mesmo endpoint children, com $select diferente. ITEM_FIELDS_V1 já inclui 'folder', então uma única listagem bastaria para separar pastas e planilhas. Em pastas grandes (até 20 ou 50 páginas de 200 itens), o custo e o risco de 429 dobram sem ganho. graphChildFoldersV1 só é usada aqui (index.ts:12 e 311).

**Correção necessária (passo a passo, linha a linha)**

1) server/gradebook/onedrive-sync/graph-drive-v1.ts — crie uma listagem única. Copie o laço de graphFolderWorkbooksV1 (linhas 101-133), com o mesmo limite de 50 páginas, e separe pastas e planilhas no mesmo laço:
   export async function graphFolderChildrenV1(env, driveId, parentId: string | null, dependencies = graphDefaultsV1) {
     const parent = parentId === null ? 'root' : `items/${encodeURIComponent(parentId)}`;
     let next = `/drives/${encodeURIComponent(driveId)}/${parent}/children?$select=${ITEM_FIELDS_V1}&$top=200`;
     ...mesmo laço...
       for (const item of data.value) {
         const folder = childFolderV1(item); if (folder) folders.push(folder);
         const workbook = driveWorkbookFromItemV1(item); if (workbook && !workbook.deleted) workbooks.push(workbook);
       }
     return { folders: folders.sort((a, b) => PT_BR_COLLATOR_V1.compare(a.name, b.name)), workbooks };
   }
   Se o tipo de parâmetro de childFolderV1 (linhas 156-164) não aceitar GraphDriveItemV1, ajuste-o.
2) Faça graphFolderWorkbooksV1 delegar: return (await graphFolderChildrenV1(env, driveId, folderId, dependencies)).workbooks. Os consumidores sync-coordinator-v1.ts:1187, index.ts:245 e tests/gradebook/onedrive-sync/graph-drive-v1.test.ts:98 continuam iguais.
3) Remova graphChildFoldersV1 (graph-drive-v1.ts:182-208). As únicas referências são o import em index.ts:12 e a chamada em index.ts:311.
4) index.ts:310-313:
   ANTES:  const [folders, workbooks] = await Promise.all([ graphChildFoldersV1(...), graphFolderWorkbooksV1(...) ]);
   DEPOIS: const { folders, workbooks } = await graphFolderChildrenV1(env, driveId, request.parentId);
5) Opcional: memorize o driveId por isolate em index.ts (let driveIdV1: Promise<string> | null = null; const driveIdOnceV1 = (env) => (driveIdV1 ??= graphDriveIdV1(env, env.NOTAS_SITE_ID).catch((e) => { driveIdV1 = null; throw e; }));) e use-o nas linhas 244 e 309.
6) Teste: em graph-drive-v1.test.ts, um caso com uma página mista (pasta + .xlsx + .docx) deve devolver uma pasta e uma planilha com uma única chamada fetch. Rode npx vitest run tests/gradebook/onedrive-sync/graph-drive-v1.test.ts. Depois do deploy, navegue no seletor do painel e confira que a lista continua igual.

**Ganho**

Metade das requisições à Graph por clique no seletor de pastas (e menos uma chamada de driveId), com menor exposição a 429, e uma função de listagem a menos para manter.

**Risco / cuidados da correção**

Baixo: a filtragem por item continua igual. O ponto de atenção é o limite de paginação, que passa de 20 para 50 páginas na listagem de pastas.

---
