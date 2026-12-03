# Banco de dados e retenção de dados

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 26 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 1 · BAIXA: 18 · INFO: 7

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [BD-001](03-banco-de-dados.md#bd-001--média--ficha-de-matrícula-com-dados-sensíveis-cpf-rg-sus-saúde-deficiência-fica-guardada-para-matrículas-que-saíram-do-relatório-e-ainda-não-tem-leitor) | MÉDIA | Ficha de matrícula com dados sensíveis (CPF, RG, SUS, saúde, deficiência) fica guardada para matrículas que saíram do relatório e ainda não tem leitor | [`server/attendance/service-v2.ts:2033-2053`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2033-L2053) |
| [BD-002](03-banco-de-dados.md#bd-002--baixa--trilha-da-poda-índice-pruned_origin_v2_occurrence_idx-nunca-usado-e-checagem-redundante-de-pruned_origin_v2-na-exclusão-de-aluno) | BAIXA | Trilha da poda: índice pruned_origin_v2_occurrence_idx nunca usado e checagem redundante de pruned_origin_v2 na exclusão de aluno | [`migrations/attendance/0009_traceable_evidence_pruning_v2.sql:47-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0009_traceable_evidence_pruning_v2.sql#L47-L48) |
| [BD-003](03-banco-de-dados.md#bd-003--baixa--colunas-só-escritas-em-attendanceincident_v2-nome-do-aluno-do-smecel-e-last_seen_at-e-contadores-sem-leitor-em-incident_state_v2) | BAIXA | Colunas só escritas em attendance.incident_v2 (nome do aluno do Smecel e last_seen_at) e contadores sem leitor em incident_state_v2 | [`migrations/attendance/0014_incidents_v2.sql:20-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0014_incidents_v2.sql#L20-L76) |
| [BD-004](03-banco-de-dados.md#bd-004--baixa--colunas-alunoconselho_anterior_por_em-tabela-conselho_anterior_historico-e-gatilho-preparar_conselho_anterior-sem-nenhum-escritor-0-linhas-preservados-só-por-regra-documental) | BAIXA | Colunas aluno.conselho_anterior/_por/_em, tabela conselho_anterior_historico e gatilho preparar_conselho_anterior sem nenhum escritor (0 linhas), preservados só por regra documental | [`migrations/gradebook-simplified/0001_current_schema.sql:325-384`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L325-L384) |
| [BD-005](03-banco-de-dados.md#bd-005--baixa--tabelas-nota_historico-e-instrumento_historico-aposentadas-pela-bn-dec-039-seguem-no-schema-e-exigem-casos-especiais-no-código) | BAIXA | Tabelas nota_historico e instrumento_historico, aposentadas pela BN-DEC-039, seguem no schema e exigem casos especiais no código | [`migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql:143-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql#L143-L148) |
| [BD-006](03-banco-de-dados.md#bd-006--baixa--três-índices-da-conciliação-0015-com-idx_scan--0-e-nenhuma-consulta-que-possa-usá-los) | BAIXA | Três índices da conciliação (0015) com idx_scan = 0 e nenhuma consulta que possa usá-los | [`migrations/gradebook-simplified/0015_student_reconciliation_v1.sql:130-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0015_student_reconciliation_v1.sql#L130-L132) |
| [BD-007](03-banco-de-dados.md#bd-007--baixa--gatilho-de-preparação-da-publicação-dispara-em-toda-atualização-de-academic_revision-inclusive-nas-14-mil-que-só-mexem-em-reset_counterportal_link_counter) | BAIXA | Gatilho de preparação da publicação dispara em toda atualização de academic_revision, inclusive nas ~14 mil que só mexem em reset_counter/portal_link_counter | [`migrations/student-portal/0008_atomic_publication_v2.sql:166-171`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0008_atomic_publication_v2.sql#L166-L171) |
| [BD-008](03-banco-de-dados.md#bd-008--baixa--índices-nunca-usados-audit_eventsubject_class_id-e-link_closureclosed_at) | BAIXA | Índices nunca usados: audit_event(subject_class_id) e link_closure(closed_at) | [`migrations/student-portal/0016_audit_entities_v1.sql:49-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0016_audit_entities_v1.sql#L49-L50) |
| [BD-009](03-banco-de-dados.md#bd-009--baixa--computadores-revogados-do-coletor-ficam-para-sempre-em-collector_authdevicesoauth_grants-e-aparecem-como-revogado-no-painel-do-adm) | BAIXA | Computadores revogados do Coletor ficam para sempre em collector_auth.devices/oauth_grants e aparecem como 'Revogado' no painel do ADM | [`server/attendance/service-v2.ts:697-703`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L697-L703) |
| [BD-010](03-banco-de-dados.md#bd-010--baixa--ficha-de-matrícula-cpf-rg-sus-endereço-raça-saúde-bolsa-família-gravada-em-attendancestudent_report_profile_v2-sem-nenhum-leitor-no-código) | BAIXA | Ficha de matrícula (CPF, RG, SUS, endereço, raça, saúde, Bolsa Família) gravada em attendance.student_report_profile_v2 sem nenhum leitor no código | [`server/attendance/service-v2.ts:2033-2053`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2033-L2053) |
| [BD-011](03-banco-de-dados.md#bd-011--baixa--desafios-do-coletor-recebem-update-de-consumo-e-só-depois-são-apagados-123-milhão-de-updates-evitáveis) | BAIXA | Desafios do coletor recebem UPDATE de consumo e só depois são apagados: 1,23 milhão de UPDATEs evitáveis | [`server/collector/authorization-store-v1.ts:82-90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/authorization-store-v1.ts#L82-L90) |
| [BD-012](03-banco-de-dados.md#bd-012--baixa--decisão-do-conselho-gravada-em-dois-históricos-equivalentes-conselho_decisao_historico-não-tem-leitor) | BAIXA | Decisão do Conselho gravada em dois históricos equivalentes; conselho_decisao_historico não tem leitor | [`server/gradebook/application/council/relational-council-v3.ts:572-604`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L572-L604) |
| [BD-013](03-banco-de-dados.md#bd-013--baixa--registros-de-planilhas-removidas-das-fontes-ativas-fileslinks-nunca-são-apagados-do-sqlite-do-coordenador) | BAIXA | Registros de planilhas removidas das fontes ativas (files/links) nunca são apagados do SQLite do coordenador | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1161-1171`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1161-L1171) |
| [BD-014](03-banco-de-dados.md#bd-014--baixa--aplicação-do-relatório-regrava-todas-as-origens-duas-vezes-e-todas-as-turmas-sem-mudança) | BAIXA | Aplicação do relatório regrava todas as origens duas vezes e todas as turmas sem mudança | [`server/student-identity/reconciliation/apply-v1.ts:65-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/apply-v1.ts#L65-L96) |
| [BD-015](03-banco-de-dados.md#bd-015--baixa--student_photoswrite_audit_v1-é-gravada-a-cada-etapa-do-salvamento-de-foto-mas-nunca-é-lida-sem-tela-sem-api-e-não-tem-regra-de-exclusão) | BAIXA | student_photos.write_audit_v1 é gravada a cada etapa do salvamento de foto, mas nunca é lida (sem tela, sem API) e não tem regra de exclusão | [`server/student-photos/write-repository-v1.ts:87-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-repository-v1.ts#L87-L98) |
| [BD-016](03-banco-de-dados.md#bd-016--baixa--filtro-de-turma-da-auditoria-usa-or-com-scope_json-e-impede-o-índice-subject_class-idx_scan0-ramo-includeentitiesfalse-não-é-usado) | BAIXA | Filtro de turma da Auditoria usa OR com scope_json e impede o índice subject_class (idx_scan=0); ramo includeEntities=false não é usado | [`server/student-portal/admin/queries-v1.ts:193-201`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L193-L201) |
| [BD-017](03-banco-de-dados.md#bd-017--baixa--live_event_outbox_v1-eventos-não-entregues-nunca-são-apagados-e-são-retentados-sem-limite-117-mil-updates-para-97-mil-eventos) | BAIXA | live_event_outbox_v1: eventos não entregues nunca são apagados e são retentados sem limite (117 mil UPDATEs para 9,7 mil eventos) | [`server/student-portal/live/live-outbox-v1.ts:62-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-outbox-v1.ts#L62-L71) |
| [BD-018](03-banco-de-dados.md#bd-018--baixa--student_portalsession-sem-retenção-sessões-expiradas-nunca-são-apagadas) | BAIXA | student_portal.session sem retenção: sessões expiradas nunca são apagadas | [`server/student-portal/maintenance/retention-v1.ts:4-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L4-L32) |
| [BD-019](03-banco-de-dados.md#bd-019--baixa--firstobservedat-lastobservedat-e-observations-da-auditoria-são-sempre-constantes-deleteinsert-e-nenhuma-tela-os-lê) | BAIXA | firstObservedAt, lastObservedAt e observations da Auditoria são sempre constantes (DELETE+INSERT) e nenhuma tela os lê | [`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:89-97`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L89-L97) |
| [BD-020](03-banco-de-dados.md#bd-020--info--extensões-uuid-ossp-e-pgcrypto-sem-nenhum-uso-em-sql-ou-código-papel-cli_login_postgres-não-referenciado-no-repositório) | INFO | Extensões uuid-ossp e pgcrypto sem nenhum uso em SQL ou código; papel cli_login_postgres não referenciado no repositório | [`docs/infra/supabase-current-baseline-v1/snapshot.json:17687-17691`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1/snapshot.json#L17687-L17691) |
| [BD-021](03-banco-de-dados.md#bd-021--info--pg_cron-o-job-3-chama-prune_superseded_evidence_v2-corretamente-parâmetros-com-default-e-o-job-2-só-limpa-o-histórico-de-jobs-listados-por-nome) | INFO | pg_cron: o job 3 chama prune_superseded_evidence_v2() corretamente (parâmetros com DEFAULT) e o job 2 só limpa o histórico de jobs listados por nome | [`migrations/collector/0010_daily_evidence_pruning_v2.sql:8-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0010_daily_evidence_pruning_v2.sql#L8-L27) |
| [BD-022](03-banco-de-dados.md#bd-022--info--retenção-de-collector_authchallenges-limitada-a-500-linhas-a-cada-15-minutos-48-mil-por-dia-hoje-sem-acúmulo-mas-a-margem-depende-do-número-de-coletores) | INFO | Retenção de collector_auth.challenges limitada a 500 linhas a cada 15 minutos (48 mil por dia); hoje sem acúmulo, mas a margem depende do número de coletores | [`migrations/collector/0016_scheduled_retention_session_v2.sql:38-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0016_scheduled_retention_session_v2.sql#L38-L43) |
| [BD-023](03-banco-de-dados.md#bd-023--info--contadores-quentes-do-snapshot-incident_v2-collector_auth-são-em-grande-parte-históricos-ou-esperados-não-criar-índices-nem-reescrever-escritas-já-protegidas) | INFO | Contadores 'quentes' do snapshot (incident_v2, collector_auth) são em grande parte históricos ou esperados: não criar índices nem reescrever escritas já protegidas | [`server/attendance/service-v2.ts:1873-1923`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1873-L1923) |
| [BD-024](03-banco-de-dados.md#bd-024--info--retenção-já-existente-correction_v2-conflict_v2-incident_ack_v2-e-pruned_origin_v2-vão-embora-na-virada-de-ano-system_health-guarda-720-h-recovery_audit_v1-é-caminho-raro-mas-vivo) | INFO | Retenção já existente: correction_v2, conflict_v2, incident_ack_v2 e pruned_origin_v2 vão embora na virada de ano; system_health guarda 720 h; recovery_audit_v1 é caminho raro, mas vivo | [`server/attendance/service-v2.ts:2406-2431`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2406-L2431) |
| [BD-025](03-banco-de-dados.md#bd-025--info--histórico-admin_accessgroup_change_v1-guarda-e-mails-de-pessoas-sem-prazo-de-retenção-a-tela-lê-só-os-100-últimos) | INFO | Histórico `admin_access.group_change_v1` guarda e-mails de pessoas sem prazo de retenção; a tela lê só os 100 últimos | [`server/platform/groups/groups-store-v1.ts:97-164`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L97-L164) |
| [BD-026](03-banco-de-dados.md#bd-026--info--storage-student-photos-713-objetos-contra-714-entregas-é-diferença-de-estimativa-n_live_tup-não-há-rotina-de-conciliação-mas-o-fluxo-não-gera-órfãos-fora-de-operações-pendentes) | INFO | Storage 'student-photos': 713 objetos contra 714 entregas é diferença de estimativa (n_live_tup); não há rotina de conciliação, mas o fluxo não gera órfãos fora de operações pendentes | [`server/student-photos/write-coordinator-v1.ts:149-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-coordinator-v1.ts#L149-L172) |

## Achados

### BD-001 · MÉDIA · Ficha de matrícula com dados sensíveis (CPF, RG, SUS, saúde, deficiência) fica guardada para matrículas que saíram do relatório e ainda não tem leitor

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:2033-2053`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2033-L2053) |
| Categoria | retencao-dados |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C02 |
| Outros locais | [`server/attendance/service-v2.ts:2033-2053`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2033-L2053)<br>[`server/attendance/service-v2.ts:2077`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2077)<br>[`server/attendance/service-v2.ts:2133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2133)<br>[`server/attendance/service-v2.ts:2409`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2409)<br>[`shared/attendance-contracts/frequency-v2.ts:23-75`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L23-L75)<br>[`docs/attendance/README.md:65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/attendance/README.md#L65)<br>[`tests/attendance/postgres-v2.test.ts:1450`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/postgres-v2.test.ts#L1450)<br>[`tests/attendance/synthetic-fixture-v2.ts:41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/synthetic-fixture-v2.ts#L41) |

**Evidência**

`````ts
0027:3-5: "It is personal data: kept here only, one row per Smecel enrolment, replaced by the last report received. ... A row missing from a later report deletes nothing"
0027:12-22: CREATE TABLE attendance.student_report_profile_v2 ( academic_year ..., enrollment_hash text NOT NULL ..., profile_json jsonb NOT NULL CHECK(jsonb_typeof(profile_json)='object'), observed_at ..., received_at ..., PRIMARY KEY(academic_year,enrollment_hash))
shared/attendance-contracts/frequency-v2.ts:37 cpf, :41 rg, :44 sus, :45 race, :46-55 celular, CEP, endereço e telefones dos responsáveis, :59 guardianCpf, :61-70 allergy, allergyDetail, bolsaFamilia, disability, lowVision, blindness, hearingDisability, physicalDisability, intellectualDisability, autism.
server/attendance/service-v2.ts:2046-2050 é o ÚNICO acesso de runtime: `INSERT INTO attendance.student_report_profile_v2(...) ... ON CONFLICT(academic_year,enrollment_hash) DO UPDATE SET profile_json=EXCLUDED.profile_json,...` (chamado em :2077 e :2133). Grep em server/, src/, workers/ e functions/: nenhum SELECT da tabela; só a contagem/DELETE do reset anual (service-v2.ts:2409) e testes (tests/attendance/postgres-v2.test.ts:1450, :1534).
Snapshot de produção (25/11/2026): 391 linhas vivas.
`````

**Problema**

saveStudentReportProfiles (service-v2.ts:2039-2053) só faz UPSERT por enrollment_hash e, por desenho (comentário :2035-2036 e migrations/attendance/0027_student_report_profile_v2.sql:5), 'A row missing from a later report deletes nothing'. O relatório recebido é sempre a exportação inteira do Smecel (contrato shared/attendance-contracts/frequency-v2.ts:443-460: 'every row of the export'; o Coletor manda o relatório completo ao menos uma vez por dia, :462-466). Assim, quando um aluno sai da escola (transferência, matrícula cancelada), a sua ficha com dados sensíveis de criança/adolescente (frequency-v2.ts:37 cpf, :41 rg, :44 sus, :45 race, :46-59 telefones/endereço/CPF do responsável, :61-70 alergia, Bolsa Família e deficiências) continua no banco até o reset anual, sem servir à rematrícula (que só interessa a quem continua matriculado). Além disso, ainda não existe nenhum leitor da tabela (grep em server/, src/, workers/, functions/: nenhum SELECT), ou seja, a retenção hoje não tem uso e depende da entrega da tela de rematrícula prevista em coletor#91. Snapshot de produção: 391 linhas.

**Correção necessária (passo a passo, linha a linha)**

1. server/attendance/service-v2.ts:2039-2053 — depois do INSERT ... ON CONFLICT (linha 2052), ainda dentro da função e DEPOIS do `if (!Object.keys(profiles).length) return;` (para que uma importação do ADM sem fichas, ou um Coletor antigo, não apague nada), acrescentar:
  await tx.executeNative(
    `DELETE FROM attendance.student_report_profile_v2 WHERE academic_year=$1
      AND enrollment_hash NOT IN (SELECT jsonb_array_elements_text($2::text::jsonb))`,
    [input.academicYear, JSON.stringify(input.rows.map((row) => row.enrollmentHash.trim()).filter(Boolean))],
  );
   (usa todas as linhas do relatório, não só as que trouxeram ficha; segue o mesmo estilo jsonb de :2048; gradebook_app já tem DELETE pela 0027:27, sem migration nova).
2. Atualizar o comentário de service-v2.ts:2033-2037: ANTES 'A row missing from a later report deletes nothing, as in the Conciliação.' → DEPOIS 'An enrolment missing from a later report (the whole export) loses its form.'; e docs/attendance/README.md:65: trocar 'Linha ausente num relatório seguinte não apaga nada' por 'Matrícula ausente de um relatório seguinte tem a ficha apagada'. A migration 0027 já aplicada não é editada.
3. Testes: em tests/attendance/postgres-v2.test.ts (bloco das linhas ~1440-1460, que já lê profile_json) acrescentar: (a) segundo relatório sintético com fichas sem uma das matrículas → a linha dessa matrícula some; (b) relatório sem nenhuma ficha (caminho da importação do ADM) → nenhuma linha é apagada. Usar apenas os dados sintéticos de tests/attendance/synthetic-fixture-v2.ts:72.
4. Governança (sem código agora): registrar na coletor#91/issue da rematrícula que a tabela ainda não tem leitor; se o responsável desistir da rematrícula online, aí sim retirar a gravação (service-v2.ts:2077, :2133, a entrada 'student_report_profile_v2' de yearlyTables :2409), publicar, e só depois aplicar migration com `DROP TABLE attendance.student_report_profile_v2;` (ordem obrigatória: servidor que não grava antes do DROP).
Validação: após a próxima coleta do Relatório de alunos, `SELECT count(*) FROM attendance.student_report_profile_v2 WHERE academic_year=2026` não excede o número de matrículas do último relatório; coleta responde 200; `npm run verify` verde no head final.

**Ganho**

Elimina ~391 fichas com dados sensíveis de menores mantidas sem finalidade, reduz o impacto de um eventual vazamento, uma escrita por linha alterada a cada relatório e ~60 linhas de código/contrato.

**Risco / cuidados da correção**

Baixo. Respeitar a ordem: publicar o servidor que não grava antes do DROP. Se a rematrícula online for retomada, os dados voltam a ser coletados a partir do Smecel (fonte primária).

<details><summary>Notas da verificação</summary>

Verificador: O fato técnico procede: a única operação de runtime sobre attendance.student_report_profile_v2 é o INSERT/UPSERT de server/attendance/service-v2.ts:2046-2052 (chamado em :2077 e :2133); fora isso só há a contagem/DELETE do reset anual (:2409) e testes (tests/attendance/postgres-v2.test.ts:1450, :1534). O comentário de :2035-2036 e o de 0027:5 confirmam que uma matrícula ausente de um relatório seguinte nunca é apagada. Porém o achado exagera ao dizer que a coleta é 'sem finalidade': a tabela foi criada há 9 dias (16/11/2026, PR #1510, coletor#91) como primeira etapa de um escopo aprovado (rematrícula online), documentado em docs/attendance/README.md:65. Propor apagar a coleta (Opção A) desfaz entrega aprovada pelo responsável e contraria a diretriz do AGENTS.md de implementar o escopo completo; isso só cabe por decisão do responsável. O defeito acionável e independente da decisão é a retenção: CPF, RG, SUS, raça, Bolsa Família e deficiências de matrículas que já saíram do relatório ficam até o reset do ano. A alegação sobre remove-v1.ts foi retirada (a chave é a matrícula do Smecel, não o aluno do Centro; não há relação de causa). Severidade rebaixada para media: RLS forçada, acesso só de gradebook_app (0027:24-28), 391 linhas.

</details>

---

### BD-002 · BAIXA · Trilha da poda: índice pruned_origin_v2_occurrence_idx nunca usado e checagem redundante de pruned_origin_v2 na exclusão de aluno

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. Só a numeração muda. A #1559 não toca attendance/0009, docs/attendance/README.md nem service-v2.ts. Em remove-v1.ts ela tira 4 entradas do Conselho de BY_STUDENT_ID_V1, e a entrada ['attendance.pruned_origin_v2','student_uid'] passa da l.45 para a l.41.

| Campo | Valor |
|---|---|
| Local | [`migrations/attendance/0009_traceable_evidence_pruning_v2.sql:47-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0009_traceable_evidence_pruning_v2.sql#L47-L48) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | X2 |
| Outros locais | [`server/student-identity/reconciliation/remove-v1.ts:42-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L42-L45)<br>[`server/attendance/service-v2.ts:2418-2419`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2418-L2419)<br>[`migrations/attendance/0004_foreign_key_indexes_v2.sql:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0004_foreign_key_indexes_v2.sql#L8) |

**Evidência**

`````sql
0009:48: `CREATE INDEX pruned_origin_v2_occurrence_idx ON attendance.pruned_origin_v2(occurrence_id);`. O snapshot mostra idx_scan = 0 (272 KB).
0009:57-59: `-- The runtime reads the last run (the Banco's frequency panel) ...` e `GRANT SELECT ON attendance.prune_run_v2 TO gradebook_app;`. Grep de 'prune_run_v2' fora de migrations e docs: só tests/attendance/postgres-v2.test.ts:848; nenhum leitor em server, src ou functions.
Consultas reais a pruned_origin_v2: a virada de ano (service-v2.ts:2419 + yearPredicate 'academic_year=$1', atendida por pruned_origin_v2_student_idx) e remove-v1.ts:45 `['attendance.pruned_origin_v2', 'student_uid']`. Nenhuma filtra por occurrence_id.
remove-v1.ts:42 já verifica `['attendance.occurrence_v2', 'student_uid']` (índice frequency_occurrence_identity_v2, 0004:8). A poda nunca apaga occurrence_v2 (0009:23: 'The official marks (occurrence_v2) are never touched'), e nenhum código executa DELETE em occurrence_v2 ou pruned_origin_v2 fora da virada de ano, que apaga os dois juntos.
`````

**Problema**

(a) migrations/attendance/0009_traceable_evidence_pruning_v2.sql:48 cria `CREATE INDEX pruned_origin_v2_occurrence_idx ON attendance.pruned_origin_v2(occurrence_id);`. O snapshot de produção mostra idx_scan = 0 (272 KB). occurrence_id não é FK (0009:41 não tem REFERENCES), e as únicas consultas a pruned_origin_v2 são a contagem e o DELETE da virada de ano (service-v2.ts:2419 com yearPredicate 'academic_year=$1', atendidos por pruned_origin_v2_student_idx) e a checagem de exclusão de aluno. O índice é mantido a cada inserção noturna da poda (0028:85-88) sem nenhum leitor.
(b) server/student-identity/reconciliation/remove-v1.ts:45 (`['attendance.pruned_origin_v2', 'student_uid'],`) nunca muda o resultado de removableStudentV1. Cada linha de pruned_origin_v2 copia o student_uid de uma occurrence_v2 (0028:45-48). occurrence_v2 só é apagada na virada de ano, no mesmo comando que apaga pruned_origin_v2 (service-v2.ts:2459-2463). O student_uid de occurrence_v2 nunca é atualizado (os únicos UPDATEs, em service-v2.ts:868 e :1624, mexem só em mark/revision). Assim, a linha 42 (`['attendance.occurrence_v2', 'student_uid']`, com índice frequency_occurrence_identity_v2) já cobre o caso. A subconsulta extra, `EXISTS(SELECT 1 FROM attendance.pruned_origin_v2 WHERE student_uid=$2::uuid)`, filtra só por student_uid, que não é a primeira coluna de pruned_origin_v2_student_idx(academic_year,student_uid,date). No PG 17 isso vira varredura completa da tabela (cerca de 6,2 mil linhas, 2,6 MB) a cada avaliação de removableStudentV1, ou seja, em cada detalhe da Conciliação (queries-v1.ts:264-268) e nos dois passos da exclusão (remove-v1.ts:163 e :228).

**Correção necessária (passo a passo, linha a linha)**

1) Criar migrations/attendance/0031_drop_pruned_origin_occurrence_index_v2.sql (ajustar o número à sequência):
   BEGIN;
   SET LOCAL lock_timeout='5s';
   -- No query reads pruned_origin_v2 by occurrence_id (not a foreign key); only the year reset and the student removal read it, by year/student.
   DROP INDEX attendance.pruned_origin_v2_occurrence_idx;
   COMMIT;
   O DROP pega um lock curto numa tabela que só recebe escrita às 03:00 UTC. Não editar a 0009, que é histórico.
2) server/student-identity/reconciliation/remove-v1.ts:45: remover a linha.
   ANTES (:42-46):
     ['attendance.occurrence_v2', 'student_uid'],
     ['attendance.incident_v2', 'student_uid'],
     ['attendance.source_row_v2', 'student_uid'],
     ['attendance.pruned_origin_v2', 'student_uid'],
   DEPOIS:
     ['attendance.occurrence_v2', 'student_uid'],
     ['attendance.incident_v2', 'student_uid'],
     ['attendance.source_row_v2', 'student_uid'],
   Referências confirmadas por Grep. pruned_origin_v2 em server/ aparece só em remove-v1.ts:45 e em service-v2.ts:2419 (yearlyTables, que fica). pruned_origin_v2_occurrence_idx aparece só em 0009:48.
3) Não revogar SELECT em prune_run_v2: a tabela não tem dado pessoal e o ganho é nulo.
4) Testes: em tests/attendance/synthetic-fixture-v2.ts, acrescentar a nova migration depois da linha 46. native-stack-v2.integration.test.ts lê a pasta com readdirSync e não muda. Rodar `npx vitest run tests/attendance/postgres-v2.test.ts` (poda e reset, :740-887) e `npx vitest run tests/student-portal/runtime/reconciliation-remove.postgres.ts`.
5) Validar em produção, só com leitura: `SELECT indexrelname FROM pg_stat_user_indexes WHERE schemaname='attendance' AND relname='pruned_origin_v2';` deve listar só a PK e pruned_origin_v2_student_idx.

**Ganho**

Um índice morto a menos, sem custo de escrita na poda noturna, privilégio mínimo correto e uma subconsulta a menos por leitura de detalhe da Conciliação.

**Risco / cuidados da correção**

Baixo. O DROP INDEX pega um lock curto numa tabela que só é escrita às 03:00 UTC.

<details><summary>Notas da verificação</summary>

Verificador: (a) Confirmado: pruned_origin_v2_occurrence_idx (0009:48) tem idx_scan 0. occurrence_id não é FK (0009:41), e nenhuma consulta filtra por ele. Grep: o índice só aparece na 0009. (c) Confirmado e reforçado. Toda linha de pruned_origin_v2 copia o student_uid de occurrence_v2 (0028:45-48, CTE base). occurrence_v2 só é apagada na virada de ano, no mesmo comando que apaga pruned_origin_v2 (service-v2.ts:2459-2463), e o student_uid de occurrence_v2 nunca é alterado (os únicos UPDATEs estão em :868 e :1624 e mexem só em mark/revision). Além disso, o EXISTS só por student_uid não aproveita bem o índice (academic_year,student_uid,date) no PG 17, que não tem skip scan, e vira varredura completa. (b) Retirado: prune_run_v2 guarda só contagens, sem dado pessoal (0009:12). O SELECT concedido é inofensivo, e uma migration de REVOKE não traz ganho real. O comentário desatualizado da 0009:57 é histórico de migration.

</details>

---

### BD-003 · BAIXA · Colunas só escritas em attendance.incident_v2 (nome do aluno do Smecel e last_seen_at) e contadores sem leitor em incident_state_v2

| Campo | Valor |
|---|---|
| Local | [`migrations/attendance/0014_incidents_v2.sql:20-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0014_incidents_v2.sql#L20-L76) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C02 |
| Outros locais | [`server/attendance/service-v2.ts:1820-1897`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1820-L1897)<br>[`migrations/attendance/0018_portal_incidents_link_v2.sql:18-25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0018_portal_incidents_link_v2.sql#L18-L25) |

**Evidência**

`````sql
0014:25 `student_name text NOT NULL CHECK(length(student_name) BETWEEN 1 AND 300),`
0014:31 `last_seen_at timestamptz NOT NULL,`
0014:73-75 incident_state_v2: `-- What the last reading held, for the collector's history.` `incidents integer NOT NULL ...`, `unresolved_students integer NOT NULL ...`.
server/attendance/service-v2.ts:1873-1874: "Rewriting every incident (last_seen_at, read by nothing) cost ~400 row updates per report."
service-v2.ts:1885-1897 grava student_name e last_seen_at e os compara no WHERE ... IS DISTINCT FROM. Grep: nenhum SELECT de incident_v2.student_name, source_student_id ou last_seen_at; as leituras do Portal (0018:18-25) usam só current_version_id, student_uid, class_id, removed_at, first_seen_at e as evidências. De incident_state_v2 o código lê só evidence_hash e last_observed_at (service-v2.ts:1820); a resposta ao Coletor usa o resumo em memória (:1864).
`````

**Problema**

incident_v2 guarda o nome do aluno como escrito no Smecel (dado pessoal) e um last_seen_at que o próprio código declara não ter leitor; o nome já existe em gradebook.aluno para o aluno ligado e, para o não ligado, nenhuma tela mostra ocorrências. Mudar o nome no Smecel ainda reescreve a linha por causa da comparação. incident_state_v2.incidents/unresolved_students/last_received_at também são só escritos. É dado pessoal duplicado e escrita sem consumidor.

**Correção necessária (passo a passo, linha a linha)**

Em três passos para não quebrar a coluna NOT NULL:
1. Migration migrations/attendance/0031_incident_unused_columns_v2.sql (antes do código):
   BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s';
   ALTER TABLE attendance.incident_v2 ALTER COLUMN student_name DROP NOT NULL, ALTER COLUMN last_seen_at DROP NOT NULL;
   COMMIT;
2. server/attendance/service-v2.ts:1879-1897:
   ANTES (recordset :1879) `AS x(source_incident_id text,source_student_id text,student_name text, student_uid uuid,...` → DEPOIS sem `student_name text,`.
   ANTES (:1885-1886) `INSERT INTO attendance.incident_v2(id,academic_year,source_incident_id,source_student_id,student_name,student_uid,class_id, source_ids_json,observation_ids_json,current_version_id,last_seen_at)` → DEPOIS sem student_name e last_seen_at (e sem `x.student_name` e `$3::timestamptz` no SELECT da :1887-1888).
   ANTES (:1889-1892) `... student_name=EXCLUDED.student_name, ... last_seen_at=EXCLUDED.last_seen_at,removed_at=NULL` → DEPOIS sem essas duas atribuições.
   ANTES (:1894-1896) tupla `(incident_v2.source_student_id,incident_v2.student_name,incident_v2.student_uid,...)` → DEPOIS sem student_name dos dois lados.
   Manter `student_name` no objeto em memória (:1831) e no hash (:1856), para o hash de evidência não mudar.
3. Migration posterior, depois da publicação do passo 2: `ALTER TABLE attendance.incident_v2 DROP COLUMN student_name, DROP COLUMN last_seen_at;` e, se o responsável concordar, `ALTER TABLE attendance.incident_state_v2 DROP COLUMN incidents, DROP COLUMN unresolved_students, DROP COLUMN last_received_at;` removendo-os também do upsert de service-v2.ts:1867-1871.
Testes: tests/attendance/postgres-v2.test.ts (casos de incident-collect) e o fixture sintético com as novas migrations.
Validação: incident-collect responde 200; Portal lista e confirma ocorrências.

**Ganho**

Remove dado pessoal duplicado e colunas sem leitor; menos reescritas de linha quando só o nome muda no Smecel.

**Risco / cuidados da correção**

Baixo, desde que a ordem migration → código → DROP seja respeitada.

<details><summary>Notas da verificação</summary>

Verificador: Verificado: incident_v2.student_name (0014:25) e last_seen_at (0014:31) só são escritos em server/attendance/service-v2.ts:1885-1897; o próprio código declara 'last_seen_at, read by nothing' (:1873-1874). Nenhum SELECT dessas colunas em server/, src/, workers/, shared/ ou nas funções do Portal (0018:18-25 usa current_version_id, student_uid, class_id, removed_at, first_seen_at). De incident_state_v2 só evidence_hash e last_observed_at são lidos (:1820); incidents, unresolved_students e last_received_at só são gravados (:1867-1871) e a resposta ao Coletor usa o resumo em memória (:1864). Nenhum teste lê essas colunas. A ordem migration (DROP NOT NULL) → código → DROP COLUMN proposta é correta, e manter student_name no hash (:1856) evita mudar evidence_hash. Severidade baixa e ganho modesto (dado pessoal duplicado e reescrita quando só o nome muda) são justos.

</details>

---

### BD-004 · BAIXA · Colunas aluno.conselho_anterior/_por/_em, tabela conselho_anterior_historico e gatilho preparar_conselho_anterior sem nenhum escritor (0 linhas), preservados só por regra documental

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A 0023 da #1559 remove seis tabelas do Conselho, mas mantém aluno.conselho_anterior*, conselho_anterior_historico e o gatilho, e a regra de preservação continua em RELATIONAL_COUNCIL_V3.md:46-47 (antes 17-18). Ajustar a correção: a migration nova precisa ser 0024 ou posterior, porque a 0023 já está ocupada. Atualizar as linhas citadas: remove-v1.ts:29/67/73-74 (antes 30/71/77-78) e year-reset-v1.ts:56/115/231. Os totais de GRADEBOOK_CURRENT_CATALOG_V1 devem partir dos novos valores (22 tabelas, 167 colunas).

| Campo | Valor |
|---|---|
| Local | [`migrations/gradebook-simplified/0001_current_schema.sql:325-384`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L325-L384) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | X8, X1, C03 |
| Outros locais | [`migrations/gradebook-simplified/0001_current_schema.sql:12-14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L12-L14),30-36,180,205,213,270<br>[`server/student-identity/reconciliation/remove-v1.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L30),71,77-78<br>[`server/gradebook/application/settings/year-reset-v1.ts:61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L61),126,254<br>[`server/gradebook/recovery/current-gradebook-schema-v1.ts:14-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/current-gradebook-schema-v1.ts#L14-L23),28<br>[`server/gradebook/recovery/logical-backup-recovery-v2.ts:53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/logical-backup-recovery-v2.ts#L53),462,466<br>[`tests/gradebook/settings/year-reset-service-v1.test.ts:35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/settings/year-reset-service-v1.test.ts#L35)<br>[`tests/gradebook/relational-schema/function-execute-1128.test.ts:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/relational-schema/function-execute-1128.test.ts#L10)<br>[`tests/student-portal/runtime/migrations.postgres.ts:314`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L314) |

**Evidência**

`````sql
0001_current_schema.sql:12-14 `conselho_anterior boolean, conselho_anterior_por uuid, conselho_anterior_em timestamp with time zone` em gradebook.aluno; :30-36 `CREATE TABLE gradebook.conselho_anterior_historico (...)`; :325-357 função `gradebook.preparar_conselho_anterior()` (só ajusta NEW.conselho_anterior_por/_em — nem grava no histórico); :384 `CREATE TRIGGER aluno_preparar_conselho_anterior_trg BEFORE INSERT OR UPDATE OF conselho_anterior, ... ON gradebook.aluno FOR EACH ROW`. grep em server/src/shared/workers/functions: nenhum INSERT/UPDATE de conselho_anterior; só leitura em server/student-identity/reconciliation/remove-v1.ts:71/78 e listas de DELETE/contagem em year-reset-v1.ts:61,126,254. docs/gradebook/RELATIONAL_COUNCIL_V3.md:17: "`conselho_anterior` não participa da elegibilidade nem da interface ativa". Produção: 781 alunos, 0 com conselho_anterior preenchido; conselho_anterior_historico com 0 linhas e 0 inserções na vida toda (snapshot).
`````

**Problema**

gradebook.aluno tem três colunas (conselho_anterior, conselho_anterior_por e conselho_anterior_em, em 0001:12-14) com o CHECK aluno_conselho_anterior_auditoria_ck (:205). Existem ainda a tabela gradebook.conselho_anterior_historico, com PK, CHECK e FK (:30-36, :180, :213, :270), a função gradebook.preparar_conselho_anterior() (:325-357) e o gatilho BEFORE INSERT OR UPDATE por linha (:384), que dispara em todo INSERT de aluno, inclusive nas importações. Nenhum código de produção grava esses campos; a única leitura é remove-v1.ts:71/78, e as demais menções são listas fixas de reset, plano de schema e recuperação lógica. Em produção a tabela nunca recebeu linha. O caso é igual ao de gradebook.ano_letivo_historico, já removida pela 0017. A permanência se apoia apenas na regra de docs/gradebook/RELATIONAL_COUNCIL_V3.md:17-18 ('colunas históricas existentes são preservadas fisicamente') e num teste de contrato que exige a coluna. Isso obriga listas fixas, testes e a regra de exclusão de aluno (remove-v1.ts:77-78) a carregar uma coluna sempre nula.

**Correção necessária (passo a passo, linha a linha)**

Pré-requisito: decisão do responsável e uma issue [BN][CONTRATO] que substitua expressamente a regra de RELATIONAL_COUNCIL_V3.md:17-18 (AGENTS.md: a documentação canônica é a autoridade). Sem isso, não aplicar.
1. Nova migration migrations/gradebook-simplified/00NN_drop_conselho_anterior_v1.sql, com o próximo número livre (coordenar com outras retiradas), no padrão da 0017:
```sql
BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s';
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM gradebook.conselho_anterior_historico)
     OR EXISTS (SELECT 1 FROM gradebook.aluno WHERE conselho_anterior IS NOT NULL)
  THEN RAISE EXCEPTION 'conselho-anterior-not-empty'; END IF;
END $$;
DROP TRIGGER aluno_preparar_conselho_anterior_trg ON gradebook.aluno;
DROP FUNCTION gradebook.preparar_conselho_anterior();
DROP TABLE gradebook.conselho_anterior_historico;
ALTER TABLE gradebook.aluno DROP CONSTRAINT aluno_conselho_anterior_auditoria_ck,
  DROP COLUMN conselho_anterior, DROP COLUMN conselho_anterior_por, DROP COLUMN conselho_anterior_em;
COMMIT;
```
Aplicar DEPOIS do deploy do código abaixo, porque o código atual lê a coluna em remove-v1.ts:71.
2. server/student-identity/reconciliation/remove-v1.ts: remover `'gradebook.conselho_anterior_historico',` (:30); em :71, trocar `SELECT a.id,a.nome,a.conselho_anterior,t.codigo,v.numero` por `SELECT a.id,a.nome,t.codigo,v.numero`; em :77-78, trocar `// No student, or a previous year's council decision (a real student).\n  if (student?.conselho_anterior !== null) return null;` por `if (!student) return null;`. O comportamento é o mesmo, já que a coluna é sempre nula.
3. server/gradebook/application/settings/year-reset-v1.ts: remover `'conselho_anterior_historico',` (:61); em :126, remover a parcela `(SELECT count(*) FROM gradebook.conselho_anterior_historico h JOIN gradebook.aluno a ON a.id=h.aluno_id,y WHERE a.ano=y.ano)+`, mantendo o parêntese de abertura de `histories`; tirar a tabela do array de DELETE (:254).
4. server/gradebook/recovery/current-gradebook-schema-v1.ts: tirar a tabela da lista (:28), acrescentar a migration nova à lista (após :91) e recalcular GRADEBOOK_CURRENT_CATALOG_V1 (:14-23): tables −1, columns −8, foreignKeys −1, functions −1, triggers −1 e constraints conforme inspect_current_schema.sql. Em server/gradebook/recovery/logical-backup-recovery-v2.ts:53, :462 e :466, retirar a tabela e as instruções DISABLE/ENABLE TRIGGER do gatilho removido; é ajuste mecânico, sem mudança de comportamento.
5. Testes: tests/gradebook/council-v3/relational-council-contract-schema-v3.test.ts:86-92 (passa a esperar 0 colunas); tests/gradebook/settings/year-reset-service-v1.test.ts:35 (INSERT no histórico); tests/gradebook/relational-schema/function-execute-1128.test.ts:10 e :131-148; tests/student-portal/runtime/migrations.postgres.ts:314 e :392-416; tests/gradebook/relational-schema/current-schema-v1.test.ts:152; tests/gradebook/operational-workspace/relational-council-flag-v2.test.ts:18 e tests/gradebook/performance/relational-performance-v2.test.ts:125 (INSERT com as colunas, que passam a ser omitidas).
6. Não editar as migrations históricas 0001/0011/0014. Atualizar RELATIONAL_COUNCIL_V3.md:17-18 e marcar FUNCTION_EXECUTE_1128.md:36 como histórico.
Validação: replay das migrations no CI PostgreSQL, testes de year-reset, remove-v1 e council-v3; após aplicar, `SELECT tgname FROM pg_trigger WHERE tgrelid='gradebook.aluno'::regclass AND NOT tgisinternal` não deve listar o gatilho.

**Ganho**

Remove 1 tabela, 3 colunas, 1 função e 1 trigger por linha executado em toda inserção de aluno; simplifica a regra de exclusão de aluno e 3 listas fixas.

**Risco / cuidados da correção**

Baixo: guarda na migration aborta se existir qualquer valor; exige ordem código → migration.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X1** — aluno.conselho_anterior/_por/_em, a tabela conselho_anterior_historico e o gatilho preparar_conselho_anterior não têm escritor; a remoção depende de mudar o contrato do Conselho V3 ([`migrations/gradebook-simplified/0001_current_schema.sql:325-384`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L325-L384))

  Correção proposta por esse lote:

  0) Abrir uma issue [BN][CONTRATO] com aceite do responsável e atualizar docs/gradebook/RELATIONAL_COUNCIL_V3.md:17-18 (e DECISIONS.md, se for o caso) antes do código.
  1) Código, publicado antes da migration:
  - server/student-identity/reconciliation/remove-v1.ts:30: remover 'gradebook.conselho_anterior_historico'.
  - remove-v1.ts:71: ANTES `SELECT a.id,a.nome,a.conselho_anterior,t.codigo,v.numero` → DEPOIS `SELECT a.id,a.nome,t.codigo,v.numero`.
  - remove-v1.ts:77-78: ANTES `if (student?.conselho_anterior !== null) return null;` → DEPOIS `if (!student) return null;`.
  - server/gradebook/application/settings/year-reset-v1.ts: remover a entrada de :61; em :126, remover a parcela `(SELECT count(*) FROM gradebook.conselho_anterior_historico h JOIN gradebook.aluno a ON a.id=h.aluno_id,y WHERE a.ano=y.ano)+`, mantendo o parêntese de abertura; remover o item do array em :254.
  - NÃO alterar server/gradebook/recovery/logical-backup-recovery-v2.ts:53 nem :462-466. Essa restauração aplica o schema histórico RECOVERY_SCHEMA_PLAN_V2 (:94-100), em que o gatilho existe, e o DISABLE impede que ele reescreva conselho_anterior_em nas linhas históricas.
  2) Migration migrations/gradebook-simplified/0023_drop_conselho_anterior_v1.sql:
  BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s'; SELECT pg_advisory_xact_lock(613,0);
  DO $$ BEGIN IF EXISTS (SELECT 1 FROM gradebook.conselho_anterior_historico) OR EXISTS (SELECT 1 FROM gradebook.aluno WHERE conselho_anterior IS NOT NULL OR conselho_anterior_por IS NOT NULL) THEN RAISE EXCEPTION 'conselho-anterior-in-use'; END IF; END $$;
  DROP TRIGGER aluno_preparar_conselho_anterior_trg ON gradebook.aluno;
  DROP FUNCTION gradebook.preparar_conselho_anterior();
  DROP TABLE gradebook.conselho_anterior_historico;
  ALTER TABLE gradebook.aluno DROP CONSTRAINT aluno_conselho_anterior_auditoria_ck, DROP COLUMN conselho_anterior, DROP COLUMN conselho_anterior_por, DROP COLUMN conselho_anterior_em;
  COMMIT;
  3) Catálogo e registro: incluir a migration em GRADEBOOK_CURRENT_SCHEMA_PLAN_V1 (server/gradebook/recovery/current-gradebook-schema-v1.ts:73-93). Recontar GRADEBOOK_CURRENT_CATALOG_V1 (:14-23): tables 28→27, columns −8, functions 4→3, triggers 3→2, e constraints/foreignKeys conforme a tabela removida. Remover 'conselho_anterior_historico' de GRADEBOOK_CURRENT_TABLES_V1 (:28). Declarar a candidata no conjunto de exclusões do Banco em tests/gradebook/integration/current-project-state-v1.test.ts:88-97.
  4) Testes e documentos que fixam as colunas, a função ou o gatilho:
  - tests/gradebook/relational-schema/function-execute-1128.test.ts:10 e :131-148;
  - tests/gradebook/relational-schema/current-schema-v1.test.ts:152;
  - tests/student-portal/runtime/migrations.postgres.ts:314 e :392-416;
  - tests/gradebook/performance/relational-performance-v2.test.ts:125;
  - tests/gradebook/operational-workspace/relational-council-flag-v2.test.ts:18;
  - tests/gradebook/settings/year-reset-service-v1.test.ts:35;
  - tests/gradebook/council-v3/relational-council-contract-schema-v3.test.ts:86-92;
  - docs/gradebook/FUNCTION_EXECUTE_1128.md:36, :106 e :126.
  Validação: npm run verify; no postflight, `SELECT to_regclass('gradebook.conselho_anterior_historico')` deve voltar nulo.
- **C03** — Tabela conselho_anterior_historico nunca recebeu linha nem tem escritor, mas continua no reset, na remoção de aluno e no catálogo ([`migrations/gradebook-simplified/0001_current_schema.sql:30-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L30-L36))

  Correção proposta por esse lote:

  Passo 1, código (deploy antes da migration, por causa do LOCK TABLE da l.314):
  - server/gradebook/application/settings/year-reset-v1.ts: tirar 'conselho_anterior_historico' de RESET_TABLES_V1 (l.61). Na l.126, ANTES `((SELECT count(*) FROM gradebook.conselho_anterior_historico h JOIN gradebook.aluno a ON a.id=h.aluno_id,y WHERE a.ano=y.ano)` seguido de `+(SELECT count(*) FROM gradebook.conselho_decisao_historico ...`, DEPOIS `((SELECT count(*) FROM gradebook.conselho_decisao_historico ...`. Tirar a entrada do laço da l.254.
  - server/student-identity/reconciliation/remove-v1.ts:30: tirar 'gradebook.conselho_anterior_historico'. A leitura de aluno.conselho_anterior nas l.71-78 continua.
  - server/gradebook/recovery/current-gradebook-schema-v1.ts:28: tirar da lista e recalcular GRADEBOOK_CURRENT_CATALOG_V1 pelo replay (esperado: tables 28→27, columns −5, constraints −3, indexes −1, foreignKeys −1). Ajustar tests/gradebook/recovery/current-gradebook-schema-v1.test.ts:30-31.
  - tests/gradebook/settings/year-reset-service-v1.test.ts:35: apagar o INSERT na tabela.
  Passo 2, migration (pode ser a mesma do drop de importacao_diagnostico_tratamento, se aprovado), no padrão da 0017:
  ```
  BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s';
  DO $$ BEGIN IF EXISTS (SELECT 1 FROM gradebook.conselho_anterior_historico) THEN RAISE EXCEPTION 'conselho-anterior-historico-not-empty'; END IF; END $$;
  DROP TABLE gradebook.conselho_anterior_historico;
  COMMIT;
  ```
  Colocar em GRADEBOOK_CURRENT_SCHEMA_PLAN_V1 depois de 0022 e antes de current_cross_schema_indexes_v1.sql (testes de :39 e :95). Nenhuma migration do Portal referencia a tabela (grep), então ela pode ficar nesse plano. A RLS da 0011 e o resto da linhagem rodam antes.
  Passo 3: manter as colunas aluno.conselho_anterior*, a função e a trigger, usadas por function-execute-1128.test.ts e migrations.postgres.ts. Manter LOGICAL_BACKUP_TABLE_ORDER_V2 (logical-backup-recovery-v2.ts:53), como a 0017 fez com ano_letivo_historico. Registrar no README da pasta e na issue [BN].
  Validação: `npm run verify`; postflight read-only `SELECT to_regclass('gradebook.conselho_anterior_historico')` deve voltar nulo e o Advisor de segurança deve ficar limpo.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Os fatos estão corretos. As colunas estão em 0001:12-14, a tabela em :30-36, a função em :325-357 e o gatilho em :384, que dispara em todo INSERT de aluno. Não há escritor em server/src/shared/workers/functions, e o snapshot confirma que conselho_anterior_historico nunca recebeu linha. O achado, porém, omite que a preservação física dessas colunas é uma regra documentada e testada: docs/gradebook/RELATIONAL_COUNCIL_V3.md:17-18 diz 'conselho_anterior não participa da elegibilidade nem da interface ativa. As colunas históricas existentes são preservadas fisicamente, sem backfill', e tests/gradebook/council-v3/relational-council-contract-schema-v3.test.ts:86-92 exige que a coluna exista. Remover exige decisão do responsável e uma issue [BN][CONTRATO], não só uma migration. A lista de testes afetados também estava incompleta: faltavam os que inserem ou atualizam conselho_anterior. O ganho é pequeno (o gatilho é barato), então a severidade baixa se mantém.

</details>

---

### BD-005 · BAIXA · Tabelas nota_historico e instrumento_historico, aposentadas pela BN-DEC-039, seguem no schema e exigem casos especiais no código

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. O problema continua: a #1559 mantém nota_historico e instrumento_historico em todos os pontos. Ela edita as mesmas listas de year-reset-v1.ts para tirar as tabelas do Conselho, então os números mudam: RESET_TABLES_V1 vai para as l.48/52, a soma histories para as l.117-118, os DELETE para as l.216-217/224-225 e o LOCK TABLE para a l.288; no gate, o ramo da l.82 vai para a 77 (a l.64 fica); no recovery, as l.46/48 viram 40/42; remove-v1.ts:25 não muda. O número 0023 já é da 0023_council_current_state_only_v1.sql: use 0024 depois dela no plano e recalcule o catálogo a partir da base da #1559 (22 tabelas, 167 colunas, 152 constraints, 47 índices, 38 FKs, 9 sequências).

| Campo | Valor |
|---|---|
| Local | [`migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql:143-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql#L143-L148) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | C03, X1, C14 |
| Outros locais | [`migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql:39-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql#L39-L41)<br>[`migrations/gradebook-simplified/application_role_grants.sql:11-16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/application_role_grants.sql#L11-L16)<br>[`migrations/gradebook-simplified/current_cross_schema_indexes_v1.sql:10-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/current_cross_schema_indexes_v1.sql#L10-L13)<br>[`server/gradebook/application/settings/year-reset-v1.ts:53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L53)<br>[`server/gradebook/application/settings/year-reset-v1.ts:57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L57)<br>[`server/gradebook/application/settings/year-reset-v1.ts:129-130`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L129-L130)<br>[`server/gradebook/application/settings/year-reset-v1.ts:238-247`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L238-L247)<br>[`server/student-identity/reconciliation/remove-v1.ts:25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L25)<br>[`server/gradebook/persistence/postgres/import-performance-observer-v1.ts:147-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/import-performance-observer-v1.ts#L147-L148)<br>[`server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts:231-236`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts#L231-L236)<br>[`scripts/ci/gradebook-postgres-gate-v1.ts:64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/gradebook-postgres-gate-v1.ts#L64)<br>[`server/gradebook/recovery/current-gradebook-schema-v1.ts:46-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/current-gradebook-schema-v1.ts#L46-L48)<br>[`migrations/student-portal/0010_incremental_publication_v3.sql:144-145`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0010_incremental_publication_v3.sql#L144-L145) |

**Evidência**

`````sql
0012:39-41: `-- These two histories are intentionally retired. Current marks/definitions are authoritative.` / `DELETE FROM gradebook.nota_historico;` / `DELETE FROM gradebook.instrumento_historico;`. 0012:145-148: `REVOKE INSERT, UPDATE ON TABLE gradebook.nota_historico, gradebook.instrumento_historico FROM gradebook_app;`. application_role_grants.sql:11-16 repete o REVOKE com o comentário 'Keep read/delete for year-reset/recovery compatibility'. current_cross_schema_indexes_v1.sql:10-13 ainda cria `gradebook_nota_history_student_v3` e `gradebook_nota_history_instrument_v3` em gradebook.nota_historico. O importador recusa a escrita em relational-import-write-buffer-v11.ts:231-235 (`throw new Error('gradebook-import-granular-history-retired')`). Produção (snapshot de 25/11): `gradebook.nota_historico: 0 vivas`, `gradebook.instrumento_historico: 0`. DECISIONS.md:234 (BN-DEC-039): 'As duas relações físicas permanecem temporariamente vazias ... Uma futura remoção física das tabelas exige migration separada.' O reset anual ainda conta e apaga nelas: year-reset-v1.ts:129-130 (duas subconsultas com JOIN instrumento/oferta) e 238-239 e 246-247 (dois `DELETE ... USING`).
`````

**Problema**

Desde a #863, gradebook.nota_historico e gradebook.instrumento_historico estão sempre vazias (produção: 0 linhas), e nenhum código grava nelas. A 0012:145-148 e application_role_grants.sql:11-16 revogaram INSERT/UPDATE, e o buffer de importação lança 'gradebook-import-granular-history-retired' se alguém tentar (relational-import-write-buffer-v11.ts:231-235). A BN-DEC-039 (DECISIONS.md:234) diz que elas ficam 'temporariamente vazias' e que a remoção física exige migration própria, que nunca foi feita. Enquanto isso, continuam com PK, FKs e dois índices extras (gradebook_nota_history_*_v3) e aparecem em:
- RESET_TABLES_V1 e no LOCK TABLE do reset (year-reset-v1.ts:53, 57, 314);
- duas subconsultas de contagem (129-130) e dois DELETE ... USING (238-239, 246-247);
- BY_STUDENT_ID_V1 da exclusão de aluno (remove-v1.ts:25);
- o observador de importação (import-performance-observer-v1.ts:147-148);
- o gate de ACL do CI (gradebook-postgres-gate-v1.ts:64, 82);
- o catálogo de recovery (current-gradebook-schema-v1.ts:46, 48).
É compatibilidade com um formato que deixou de existir. O custo de execução é desprezível (reset anual, tabelas vazias), então o ganho é sobretudo de manutenção. A remoção exige cuidado com a ordem dos replays, porque a Portal 0010:144-145 cria índices nessa tabela depois do plano do Banco.

**Correção necessária (passo a passo, linha a linha)**

Passo 1, código (publicar ANTES da migration, porque o reset faz LOCK TABLE de RESET_TABLES_V1 na linha 314 e falharia com a relação ausente):
- server/gradebook/application/settings/year-reset-v1.ts: tirar 'nota_historico' (l.53) e 'instrumento_historico' (l.57) de RESET_TABLES_V1; apagar as duas parcelas das linhas 129-130 da soma `histories`; apagar os DELETE das linhas 238-239 e 246-247.
- server/student-identity/reconciliation/remove-v1.ts:25: tirar 'gradebook.nota_historico'.
- server/gradebook/persistence/postgres/import-performance-observer-v1.ts:147-148: tirar as duas entradas.
- server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts:231-236: o guard pode sair junto (depois do drop o INSERT falha no banco); ajustar tests/gradebook/import/relational-import-write-buffer-v11.test.ts:71-77 e os casos que esperam esse erro.
- scripts/ci/gradebook-postgres-gate-v1.ts:64 e :82: retirar READ_DELETE_ONLY_TABLES_V1 e o ramo que o usa.

Passo 2, migration, depois do deploy. Criar migrations/gradebook-simplified/0023_drop_granular_history_v1.sql (combinar o número com as outras propostas 0023):
```
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
SELECT pg_advisory_xact_lock(613,0);
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM gradebook.nota_historico) OR EXISTS (SELECT 1 FROM gradebook.instrumento_historico) THEN
    RAISE EXCEPTION 'granular-history-not-empty';
  END IF;
END $$;
DROP TABLE gradebook.nota_historico, gradebook.instrumento_historico;
COMMIT;
```
Os índices *_v3, as PKs e as FKs caem junto.
Posição: NÃO colocar em GRADEBOOK_CURRENT_SCHEMA_PLAN_V1, porque a Portal 0010:144-145 roda depois dele em todos os replays. Colocar no fim de GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1 (server/gradebook/recovery/current-gradebook-schema-v1.ts:96-102), que o gate aplica depois da linhagem do Portal, e ajustar:
- a lista exata em tests/gradebook/recovery/current-gradebook-schema-v1.test.ts:77-83;
- o conjunto esperado em assertReconciliationCandidateSchemaV1 (current-gradebook-schema-v1.ts:330-341), sem as duas tabelas;
- candidateTables em scripts/ci/gradebook-postgres-gate-v1.ts:690;
- tests/attendance/native-stack-v2.integration.test.ts, acrescentando a migration depois do laço do Portal (l.125-131).
Manter current_cross_schema_indexes_v1.sql e GRADEBOOK_CURRENT_TABLES_V1/CATALOG, que descrevem o estado anterior ao drop e são exigidos pelos testes de :30, :39 e :95-110.

Passo 3, testes:
- tests/gradebook/settings/year-reset-service-v1.test.ts:39-40: apagar os INSERT nas duas tabelas. Com o código novo eles não seriam apagados, e as FKs de 0001:281-287 bloqueariam o DELETE de instrumento/aluno.
- Os testes que só contam zero linhas (authoritative-snapshot-862-postgres.test.ts:186-211, relational-import-idempotency-v11.test.ts:216-222, relational-import-read-set-v11.test.ts:282-285, relational-workspace-v2.test.ts:365, import-auto-update.postgres.ts:149) continuam válidos enquanto não aplicarem o drop.
- Revisar o resultado de `grep -rn 'nota_historico\|instrumento_historico' tests`.

Passo 4: não alterar LOGICAL_BACKUP_TABLE_ORDER_V2 (logical-backup-recovery-v2.ts:57-58). A 0017 deixou ano_letivo_historico nessa lista porque ela descreve o artefato antigo. Registrar no README da pasta (seção nos moldes da 0017), em CURRENT_STATE_CLEANUP_863.md e na issue [BN], citando a BN-DEC-039.

Validação: rodar os testes acima e `npm run verify`. Postflight read-only: `SELECT to_regclass('gradebook.nota_historico'), to_regclass('gradebook.instrumento_historico')` deve voltar nulo, e o Advisor de segurança deve ficar limpo.

**Ganho**

Duas tabelas e quatro índices a menos (2 PKs e 2 secundários), quatro consultas a menos em cada reset anual e menos casos especiais em 7 arquivos. Conclui a remoção que a BN-DEC-039 já previa.

**Risco / cuidados da correção**

Baixo, se a ordem código antes de migration for respeitada. O reset anual falharia se a migration entrasse antes do deploy.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X1** — nota_historico e instrumento_historico, aposentadas pela BN-DEC-039, seguem no schema (vazias e sem escrita) com índices, LOCK e DELETEs no reset e casos especiais em código e testes ([`migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql:143-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql#L143-L148))

  Correção proposta por esse lote:

  1) Código, publicado ANTES da migration (o reset faz LOCK TABLE de RESET_TABLES_V1):
  - server/gradebook/application/settings/year-reset-v1.ts: remover 'nota_historico' (:53) e 'instrumento_historico' (:57), as parcelas de :129-130 e os DELETEs de :238-239 e :246-247.
  - server/student-identity/reconciliation/remove-v1.ts:25: remover 'gradebook.nota_historico'. É opcional quanto à ordem, porque relação ausente já é tratada em :80-88.
  - server/gradebook/persistence/postgres/import-performance-observer-v1.ts:147-148: remover as duas entradas.
  - server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts:231-236: remover a guarda e ajustar tests/gradebook/import/relational-import-write-buffer-v11.test.ts.
  - scripts/ci/gradebook-postgres-gate-v1.ts:64: remover READ_DELETE_ONLY_TABLES_V1 e o ramo que o usa.
  - NÃO alterar server/gradebook/recovery/logical-backup-recovery-v2.ts:57-58. Ali estão descritos artefatos históricos, restaurados no schema RECOVERY_SCHEMA_PLAN_V2 (:94-100); é o mesmo motivo pelo qual ano_letivo_historico continua lá depois da 0017.
  2) Migration migrations/gradebook-simplified/0024_drop_granular_history_v1.sql (combinar a numeração):
  BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s'; SELECT pg_advisory_xact_lock(613,0);
  DO $$ BEGIN IF EXISTS (SELECT 1 FROM gradebook.nota_historico) OR EXISTS (SELECT 1 FROM gradebook.instrumento_historico) THEN RAISE EXCEPTION 'granular-history-not-empty'; END IF; END $$;
  DROP TABLE gradebook.nota_historico, gradebook.instrumento_historico;
  COMMIT;
  Os índices *_v3 caem junto. A Portal 0010:144-145 recria esses índices com CREATE INDEX IF NOT EXISTS; por isso a migration não pode entrar no plano base GRADEBOOK_CURRENT_SCHEMA_PLAN_V1, sob pena de quebrar as pilhas de teste que reaplicam o Portal depois. Ela deve entrar depois da Portal 0010: no fim de GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1 (current-gradebook-schema-v1.ts:96-102, com a lista exata em tests/gradebook/recovery/current-gradebook-schema-v1.test.ts:77), em tests/student-portal/runtime/migrations.postgres.ts e em tests/attendance/native-stack-v2.integration.test.ts. Declarar a candidata no conjunto de exclusões do Banco em tests/gradebook/integration/current-project-state-v1.test.ts:88-97. O catálogo base (GRADEBOOK_CURRENT_CATALOG_V1, :14-23) não muda.
  3) Testes que criam ou leem as tabelas e precisam de ajuste:
  - tests/gradebook/settings/year-reset-service-v1.test.ts:39-40;
  - tests/gradebook/relational-schema/current-state-cleanup-863.test.ts;
  - tests/gradebook/relational-schema/current-schema-v1.test.ts;
  - tests/gradebook/operational-workspace/relational-workspace-v2.test.ts;
  - tests/gradebook/import/qualitative-corrections-855-migration.test.ts;
  - tests/gradebook/import/authoritative-snapshot-862-postgres.test.ts;
  - tests/gradebook/import/relational-import-idempotency-v11.test.ts;
  - tests/gradebook/import/relational-import-read-set-v11.test.ts;
  - tests/gradebook/student-experience/decimal-persistence-837.test.ts;
  - tests/gradebook/student-experience/observations-names-v1.test.ts;
  - tests/student-portal/admin/import-auto-update.postgres.ts.
  Só atualizar PROJECT_STATE.yaml ao publicar, como manda o AGENTS.md, e registrar a remoção na issue [BN], citando a BN-DEC-039.
  Validação: npm run verify; no postflight, to_regclass deve voltar nulo para as duas tabelas.
- **C14** — Tabelas aposentadas gradebook.nota_historico e instrumento_historico (vazias, sem INSERT/UPDATE) continuam no esquema, com guard, contagens, LOCK e DELETEs inúteis no código ([`server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts:231-236`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts#L231-L236))

  Correção proposta por esse lote:

  Uma PR com código, migration e catálogo juntos, porque o gate de CI recria o banco pelo plano e precisa do catálogo coerente. Ordem obrigatória: publicar o código primeiro e só depois aplicar a migration em produção, com autorização explícita, como foi feito com a 0017.
  1) Nova migration migrations/gradebook-simplified/0023_drop_retired_granular_history_v1.sql, no padrão da 0017:
    BEGIN;
    SET LOCAL lock_timeout = '5s';
    SET LOCAL statement_timeout = '30s';
    DO $$ BEGIN
      IF EXISTS (SELECT 1 FROM gradebook.nota_historico) OR EXISTS (SELECT 1 FROM gradebook.instrumento_historico) THEN
        RAISE EXCEPTION 'retired-granular-history-not-empty';
      END IF;
    END $$;
    DROP TABLE gradebook.nota_historico;
    DROP TABLE gradebook.instrumento_historico;
    COMMIT;
  2) Código, que deixa de depender das tabelas e funciona com ou sem elas:
  - relational-import-write-buffer-v11.ts:231-236: remova o guard. Sem grant de INSERT, uma escrita acidental continua falhando com 42501.
  - import-performance-observer-v1.ts:147-148: tire os dois nomes.
  - year-reset-v1.ts: tire 'nota_historico' (linha 53) e 'instrumento_historico' (linha 57) de RESET_TABLES_V1, as duas parcelas das linhas 129-130 e os DELETEs das linhas 238-239 e 246-247.
  - remove-v1.ts:25: tire 'gradebook.nota_historico' de BY_STUDENT_ID_V1.
  3) current-gradebook-schema-v1.ts: tire as linhas 46 e 48, acrescente '0023_drop_retired_granular_history_v1.sql' a GRADEBOOK_CURRENT_SCHEMA_PLAN_V1 (depois de '0022_drop_boletim_snapshot_v1.sql') e recalcule GRADEBOOK_CURRENT_CATALOG_V1 (tables 26 e as novas contagens de columns, constraints, indexes e foreignKeys, conferidas pelo gate). scripts/ci/gradebook-postgres-gate-v1.ts:64 e 82: remova READ_DELETE_ONLY_TABLES_V1 e o ramo que o usa.
  4) Não altere logical-backup-recovery-v2.ts. O plano dele (RECOVERY_SCHEMA_PLAN_V2) para na 0005 e recria a estrutura antiga no alvo descartável.
  5) Registre a 0023 em migrations/gradebook-simplified/README.md, com a mesma observação de ordem da 0017.
  6) Testes: ajuste os que citam as tabelas (`grep -rln nota_historico tests`), entre eles relational-import-write-buffer-v11.test.ts:71-76, authoritative-snapshot-862-postgres.test.ts (contagens nas tabelas aposentadas), year-reset-service-v1.test.ts e current-schema-v1.test.ts.
  7) Validação: gate PostgreSQL do CI e `npm run verify`. Depois do deploy, aplique a migration e confira se as tabelas sumiram e se o Advisor de segurança está limpo. Em seguida, faça um smoke de "Excluir aluno" num caso sintético e da tela de reset sem executá-lo.

</details>

<details><summary>Notas da verificação</summary>

Verificador: A existência das tabelas aposentadas e os pontos de código citados estão corretos. A correção, porém, quebraria todos os replays. A Portal 0010 (migrations/student-portal/0010_incremental_publication_v3.sql:144-145) cria índices em gradebook.nota_historico e é reaplicada depois do plano do Banco: no CI gate (completePortalBaseline, scripts/ci/gradebook-postgres-gate-v1.ts:526-541), em tests/attendance/native-stack-v2.integration.test.ts:121-131 e em cerca de dez testes postgres. Por isso o DROP não pode entrar em GRADEBOOK_CURRENT_SCHEMA_PLAN_V1. Além disso, current-gradebook-schema-v1.test.ts:39 exige current_cross_schema_indexes_v1.sql como último item, e o bloco de :95-110 exige que ele mantenha os índices de nota_historico. A correção também omitiu que year-reset-service-v1.test.ts:39-40 insere linhas com FK para instrumento/aluno, o que faria o reset falhar quando o código deixar de apagá-las. O ganho é menor do que o descrito: o reset é anual e as quatro consultas são sobre tabelas vazias.

</details>

---

### BD-006 · BAIXA · Três índices da conciliação (0015) com idx_scan = 0 e nenhuma consulta que possa usá-los

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. Os índices e as consultas citados não são tocados pela #1559, mas o número 0023 já é dela; use 0024 ou o próximo livre. GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1 passa para as l.87-93 de current-gradebook-schema-v1.ts. As l.77-83 de tests/gradebook/recovery/current-gradebook-schema-v1.test.ts continuam iguais: a #1559 só altera as l.21-33, sem deslocar linhas.

| Campo | Valor |
|---|---|
| Local | [`migrations/gradebook-simplified/0015_student_reconciliation_v1.sql:130-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0015_student_reconciliation_v1.sql#L130-L132) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | C03 |
| Outros locais | [`server/student-identity/reconciliation/resolve-source-batch-v2.ts:52-60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/resolve-source-batch-v2.ts#L52-L60)<br>[`server/student-identity/reconciliation/storage-v1.ts:197-204`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/storage-v1.ts#L197-L204)<br>[`server/gradebook/application/import/relational-import-writer.ts:345-353`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L345-L353)<br>[`server/gradebook/recovery/current-gradebook-schema-v1.ts:96-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/current-gradebook-schema-v1.ts#L96-L102) |

**Evidência**

`````sql
0015:130: `CREATE INDEX reconciliation_observation_inep_birth_v1 ON gradebook.student_source_observation_v1(academic_year,inep_key,birth_date) WHERE inep_key IS NOT NULL;`; 0015:131: `CREATE INDEX reconciliation_observation_person_v1 ON gradebook.student_source_observation_v1(academic_year,name_key,birth_date,filiation1_key) WHERE filiation1_key IS NOT NULL;`; 0015:132: `CREATE INDEX reconciliation_observation_hash_v1 ON gradebook.student_source_observation_v1(academic_year,enrollment_hash);`. Produção: na lista 'Índices com idx_scan = 0' aparece `gradebook.student_source_observation_v1: reconciliation_observation_hash_v1, reconciliation_observation_person_v1, reconciliation_observation_inep_birth_v1`. Nenhuma consulta filtra por enrollment_hash. A busca de identidade entra por name_key e só depois aplica inep, nascimento e filiação como filtro residual (resolve-source-batch-v2.ts:55 `JOIN gradebook.student_source_observation_v1 o ON o.academic_year=2026 AND o.name_key=w.name_key`, :59-60 `WHERE (w.inep_key IS NULL OR o.inep_key=w.inep_key) AND ...`). O leitor geral lê tudo do ano (storage-v1.ts:197-204 `WHERE o.academic_year=$1`; relational-import-writer.ts:345-353). Nenhum desses índices cobre FK, e eles não são citados em código, teste ou documento (grep vazio).
`````

**Problema**

reconciliation_observation_inep_birth_v1 (academic_year, inep_key, birth_date) WHERE inep_key IS NOT NULL, reconciliation_observation_person_v1 (academic_year, name_key, birth_date, filiation1_key) WHERE filiation1_key IS NOT NULL e reconciliation_observation_hash_v1 (academic_year, enrollment_hash) aparecem com idx_scan = 0 no snapshot de produção. O código confirma que nenhuma consulta pode usá-los. resolve-source-batch-v2.ts:55 junta por academic_year e name_key, atendido por reconciliation_observation_name_v1 (0015:129). Os filtros das linhas 59-60 são `(w.x IS NULL OR o.x=w.x)`, que não viram condição de índice, e nenhuma consulta implica filiation1_key IS NOT NULL. Os leitores gerais leem o ano inteiro (storage-v1.ts:197-204; relational-import-writer.ts:345-353). As consultas de attendance/service-v2.ts:229-233 e decisions-v1.ts vão por id, source_id ou report_class_id. Nenhum desses índices cobre FK (a FK por report_class_id usa class_name_v1), e nenhum é citado em código, teste ou documentação. A tabela é append-only, com 428 linhas, e cada observação gravada mantém os três índices sem benefício.

**Correção necessária (passo a passo, linha a linha)**

1) Nova migration migrations/gradebook-simplified/0023_reconciliation_unused_indexes_v1.sql (combinar o número com as outras propostas 0023):
```
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
DROP INDEX gradebook.reconciliation_observation_hash_v1,
           gradebook.reconciliation_observation_person_v1,
           gradebook.reconciliation_observation_inep_birth_v1;
COMMIT;
```
A tabela é do papel de migração (a 0025 só transfere views e funções para student_reconciliation_bridge_v1, l.507-517), então o DROP INDEX roda sem troca de papel, e numa tabela de 428 linhas é imediato.
2) Incluir a migration no fim de GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1 (server/gradebook/recovery/current-gradebook-schema-v1.ts:96-102), depois de 0020, e atualizar a lista exata em tests/gradebook/recovery/current-gradebook-schema-v1.test.ts:77-83. O teste de :47-75 exige que todo arquivo da pasta esteja em algum plano. assertReconciliationCandidateSchemaV1 não conta índices, então nada mais muda.
3) Manter reconciliation_observation_name_v1, class_name_v1 e batch_v1, e os índices de decisão e pendência que cobrem FKs usadas no reset e na exclusão.
Validação: o CI gate (scripts/ci/gradebook-postgres-gate-v1.ts) aplica o plano completo. Rodar `EXPLAIN` da consulta de resolve-source-batch-v2.ts:52-60 num banco sintético e conferir que continua usando reconciliation_observation_name_v1 ou class_name_v1 (ou seq scan). Rodar tests/student-portal/runtime/reconciliation-credentials.postgres.ts no ambiente postgres descartável.

**Ganho**

Três índices a menos para manter em cada observação gravada e um catálogo mais enxuto, sem mudança de plano nas consultas reais.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: nenhuma consulta em server/ ou migrations/ filtra por enrollment_hash ou começa por inep_key. A busca de identidade entra por name_key, e as condições de nascimento, filiação e INEP são OR com IS NULL, que não viram condição de índice (resolve-source-batch-v2.ts:55-60). O índice person_v1 é parcial (filiation1_key IS NOT NULL) e nenhuma consulta implica esse predicado. A correção, porém, colocava a migration em GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1 sem atualizar a lista exata exigida por tests/gradebook/recovery/current-gradebook-schema-v1.test.ts:77-83 e sem combinar a numeração 0023 com as outras propostas. O ganho é pequeno: são 428 linhas e uma escrita por relatório.

</details>

---

### BD-007 · BAIXA · Gatilho de preparação da publicação dispara em toda atualização de academic_revision, inclusive nas ~14 mil que só mexem em reset_counter/portal_link_counter

| Campo | Valor |
|---|---|
| Local | [`migrations/student-portal/0008_atomic_publication_v2.sql:166-171`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0008_atomic_publication_v2.sql#L166-L171) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X7 |
| Outros locais | [`migrations/attendance/0002_runtime_bridges_v2.sql:28-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0002_runtime_bridges_v2.sql#L28-L31)<br>[`server/attendance/service-v2.ts:2292`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2292)<br>[`server/student-portal/persistence/postgres-persistence-v1.ts:196-206`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L196-L206)<br>[`migrations/student-portal/0019_remove_legacy_projection_v1.sql:71-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0019_remove_legacy_projection_v1.sql#L71-L72)<br>[`migrations/student-portal/0010_incremental_publication_v3.sql:79-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0010_incremental_publication_v3.sql#L79-L84) |

**Evidência**

`````sql
0008:168-171: `CREATE CONSTRAINT TRIGGER student_portal_prepare_publication_v2 AFTER INSERT OR UPDATE ON student_portal.academic_revision DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION student_portal.prepare_publication_after_commit_v2();` (sem lista de colunas). Atualizações que não mudam o estado acadêmico: attendance.record_reset_write_v2 (migrations/attendance/0002_runtime_bridges_v2.sql:29, `UPDATE student_portal.academic_revision SET reset_counter=reset_counter+1,updated_at=clock_timestamp()`), chamada em toda mutação do Coletor fora de heartbeat/lease/release (server/attendance/service-v2.ts:2292, `if (!UNLEASED.has(input.operation)) await recordFrequencyResetWriteV2(...)`), incluindo collect-unchanged e student-report-unchanged; bumpPortalLinkRevision (server/student-portal/persistence/postgres-persistence-v1.ts:202-206); fechamento de vínculos (0019_remove_legacy_projection_v1.sql:71-72). A captura só depende de academic_generation/academic_counter e retorna logo quando nada mudou (0010_incremental_publication_v3.sql:79-84). Snapshot: academic_revision com 16.290 UPDATEs contra 1.794 UPDATEs em publication_source_head_v2 (capturas efetivas).
`````

**Problema**

0008:168-171: `CREATE CONSTRAINT TRIGGER student_portal_prepare_publication_v2 AFTER INSERT OR UPDATE ON student_portal.academic_revision DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION student_portal.prepare_publication_after_commit_v2();` não tem lista de colunas. Ele dispara no commit em cada UPDATE da linha, mesmo os que não tocam o estado acadêmico: (a) attendance.record_reset_write_v2 (migrations/attendance/0002_runtime_bridges_v2.sql:29, `UPDATE student_portal.academic_revision SET reset_counter=reset_counter+1,updated_at=clock_timestamp()`), chamada em toda mutação do Coletor fora de heartbeat/lease/release (server/attendance/service-v2.ts:137 e 2292) e no primeiro status de um dispositivo (service-v2.ts:2248); (b) bumpPortalLinkRevision (server/student-portal/persistence/postgres-persistence-v1.ts:202-206); (c) o fechamento de vínculos (0019_remove_legacy_projection_v1.sql:71-72). Em cada disparo, a função capture_publication_source_v2 (plpgsql SECURITY DEFINER) lê academic_revision e publication_source_head_v2 e retorna porque nada acadêmico mudou (0010_incremental_publication_v3.sql:79-84). Snapshot: academic_revision com 16.290 UPDATEs, contra 1.794 capturas efetivas (UPDATEs de publication_source_head_v2) e ~2,2 mil revision_event. A maior parte dos disparos (≈85-89%) vem dos escritores não acadêmicos. É trabalho inútil acoplado a cada escrita do Coletor e a cada mudança de vínculo do Portal, embora barato em valor absoluto.

**Correção necessária (passo a passo, linha a linha)**

1) Criar migrations/student-portal/0036_prepare_publication_on_academic_change_v1.sql (ou o próximo número livre): `BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s'; DROP TRIGGER student_portal_prepare_publication_v2 ON student_portal.academic_revision; CREATE CONSTRAINT TRIGGER student_portal_prepare_publication_v2 AFTER INSERT OR UPDATE OF academic_generation,academic_counter ON student_portal.academic_revision DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION student_portal.prepare_publication_after_commit_v2(); COMMIT;`. ANTES `AFTER INSERT OR UPDATE ON` → DEPOIS `AFTER INSERT OR UPDATE OF academic_generation,academic_counter ON`. A função não muda, então dono e grants ficam iguais. 2) Conferência dos escritores com as definições vigentes. record_gradebook_change_v1 (0006_gradebook_revision_year_range_v1.sql:41-45) sempre põe academic_counter no SET e continua disparando, inclusive com affects_academic=false, caso em que soma 0. complete_year_reset_v1 vigente (0014_year_reset_full_cleanup_v1.sql:112-171) apaga a linha (0014:154). A próxima ensure_year_coordination_v1 (0035_year_coordination_exists_first_v1.sql:19-23) faz INSERT, e o INSERT continua no evento. record_reset_write_v2, bumpPortalLinkRevision e o fechamento de vínculos (0019:71-72) deixam de disparar. Nenhum código TypeScript muda. 3) Testes: os que avançam academic_counter (por exemplo advanceSource em tests/student-portal/admin/shift-policies-v1.test.ts:104-115, atomic-publication-v2.postgres.ts, import-auto-update.postgres.ts) continuam capturando. Acrescentar um teste PGlite pequeno que, depois da migration, execute `UPDATE student_portal.academic_revision SET reset_counter=reset_counter+1 WHERE academic_year=2026` e confirme que publication_preparation_metrics_v3.prepared_at e publication_source_head_v2.prepared_at não mudam. Em seguida, `UPDATE ... SET academic_counter=academic_counter+1` deve avançar a cabeça. 4) Atualizar docs/infra/supabase-current-baseline-v1/baseline.sql (definição do gatilho), se a baseline for mantida. 5) Validação em produção: comparar, numa janela de agenda, o delta de n_tup_upd de student_portal.academic_revision com o delta de calls de capture_publication_source_v2 em pg_stat_user_functions (se track_functions estiver ativo) ou em pg_stat_statements.

**Ganho**

Evita ~89% das execuções do trigger, uma função plpgsql com 2 consultas no commit de cada mutação do Coletor e de cada mudança de vínculo. O ganho absoluto é pequeno, mas a mudança é de uma linha e sem risco semântico.

**Risco / cuidados da correção**

Baixo. Se no futuro outra coluna passar a influenciar a captura, ela precisa entrar na lista do UPDATE OF.

<details><summary>Notas da verificação</summary>

Verificador: O problema e a correção estão certos: CREATE CONSTRAINT TRIGGER aceita `UPDATE OF col` e a captura só lê academic_generation e academic_counter (0010:79-84). Mas a conferência dos escritores no achado cita uma definição superada. complete_year_reset_v1 vigente é a de 0014_year_reset_full_cleanup_v1.sql:112-171, que APAGA a linha de academic_revision (0014:154) em vez de atualizar academic_generation (0005:150-154). O gatilho volta a disparar no INSERT de ensure_year_coordination_v1 (0035:19-23). A proporção também é aproximada: dos 16.290 UPDATEs, os sem academic_counter no SET são os do Coletor (record_reset_write_v2), bumpPortalLinkRevision e fechamentos. Os UPDATEs via record_gradebook_change_v1 com affects_academic=false, e os vários no mesmo commit, continuam disparando (a coluna está no SET). Por isso a redução fica em torno de 85-89%, não exatamente 89%. Ganho absoluto pequeno e severidade baixa adequada.

</details>

---

### BD-008 · BAIXA · Índices nunca usados: audit_event(subject_class_id) e link_closure(closed_at)

| Campo | Valor |
|---|---|
| Local | [`migrations/student-portal/0016_audit_entities_v1.sql:49-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0016_audit_entities_v1.sql#L49-L50) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C04 |
| Outros locais | [`migrations/student-portal/0003_audit_receipts_closure_integration_v1.sql:74-75`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0003_audit_receipts_closure_integration_v1.sql#L74-L75)<br>[`server/student-portal/admin/queries-v1.ts:193-200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L193-L200) |

**Evidência**

`````sql
0016:49-50 `CREATE INDEX student_portal_audit_subject_class_idx_v1 ON student_portal.audit_event(subject_class_id,occurred_at DESC,event_id) WHERE subject_class_id IS NOT NULL;` e 0003:74-75 `CREATE INDEX student_portal_link_closure_time_idx_v1 ON student_portal.link_closure(closed_at DESC);`. O snapshot de produção lista os dois com idx_scan = 0 (o primeiro ocupa 368 KB). O único filtro por subject_class_id está combinado com OR sobre JSON: server/student-portal/admin/queries-v1.ts:197-200 `((e.scope_json->>'kind'='class' AND e.scope_json->>'classId'=$n::text) OR e.subject_class_id=$n::integer)`. Como um lado do OR não é indexável, o planejador não usa o índice. Nenhuma consulta ordena ou filtra link_closure por closed_at (as leituras estão em population-v1.ts:23, 0007:68 e 0019:55, todas por academic_year/gradebook_student_id, que já tem UNIQUE em 0003:72).
`````

**Problema**

`CREATE INDEX student_portal_audit_subject_class_idx_v1 ON student_portal.audit_event(subject_class_id,occurred_at DESC,event_id) WHERE subject_class_id IS NOT NULL;` (0016:49-50) e `CREATE INDEX student_portal_link_closure_time_idx_v1 ON student_portal.link_closure(closed_at DESC);` (0003:74-75) têm idx_scan = 0 no snapshot de produção (o primeiro ocupa 368 KB). O único filtro por subject_class_id é `((e.scope_json->>'kind'='class' AND e.scope_json->>'classId'=$n::text) OR e.subject_class_id=$n::integer)` (server/student-portal/admin/queries-v1.ts:197-200). Como não existe índice sobre scope_json (baseline.sql:1243-1247), o OR não vira BitmapOr e o índice nunca é escolhido. Nenhuma consulta filtra ou ordena link_closure por closed_at: as leituras (server/student-portal/admin/population-v1.ts:23; 0019:55) usam academic_year/gradebook_student_id, já cobertos pelo UNIQUE de 0003:72. O índice de auditoria é mantido a cada INSERT de evento com turma e cresce até a retenção de 12 meses. O de link_closure (2 linhas) não tem custo relevante e entra só como limpeza.

**Correção necessária (passo a passo, linha a linha)**

1) Criar migrations/student-portal/00NN_drop_unused_indexes_v1.sql seguindo a convenção do módulo (transacional, compatível com a aplicação pelo ledger do Supabase):
`BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DROP INDEX IF EXISTS student_portal.student_portal_audit_subject_class_idx_v1;
DROP INDEX IF EXISTS student_portal.student_portal_link_closure_time_idx_v1;
COMMIT;`
Não usar DROP INDEX CONCURRENTLY: ele não roda dentro de transação e as tabelas são pequenas (5.352 e 2 linhas), então o lock exclusivo dura milissegundos.
2) Antes de aplicar, reconfirmar em leitura `SELECT indexrelname, idx_scan, stats_reset FROM pg_stat_user_indexes JOIN pg_stat_database ON datname=current_database() WHERE schemaname='student_portal' AND indexrelname IN ('student_portal_audit_subject_class_idx_v1','student_portal_link_closure_time_idx_v1');` e rodar EXPLAIN da consulta de auditoria com escopo de turma e includeEntities (readAuditV1) num banco descartável, confirmando que o plano não usa o índice.
3) Nenhum código ou teste referencia esses nomes (só as migrations e docs/infra/supabase-current-baseline-v1/baseline.sql:1246 e 1252). Atualizar a baseline de catálogo apenas na próxima regeneração oficial, sem editá-la à mão.
4) Se no futuro o filtro de auditoria por turma ficar lento, reescrever queries-v1.ts:193-200 como UNION de dois ramos indexáveis antes de criar índice novo.

**Ganho**

Recupera cerca de 400 KB e elimina a manutenção de dois índices a cada INSERT de auditoria e de fechamento de vínculo.

**Risco / cuidados da correção**

Mínimo: os índices não são únicos e não sustentam constraints.

<details><summary>Notas da verificação</summary>

Verificador: Os dois índices existem (0016:49-50 e 0003:74-75), têm idx_scan 0 no snapshot, e o único filtro por subject_class_id está num OR com expressões JSON sem índice (queries-v1.ts:197-200; a baseline não tem índice de expressão em scope_json, linhas 1243-1247). Portanto o planejador não consegue usá-lo. Ajuste necessário na correção: todas as migrations do repositório usam BEGIN/COMMIT e são aplicadas pelo ledger de migrations do Supabase (os READMEs citam versões como 20260923164053). DROP INDEX CONCURRENTLY não pode rodar dentro de um bloco de transação e falharia nesse fluxo. Com 5.352 e 2 linhas, um DROP INDEX comum com lock_timeout leva milissegundos. O ganho real é só o índice de auditoria (~368 KB); o de link_closure, sobre 2 linhas, é limpeza sem ganho mensurável.

</details>

---

### BD-009 · BAIXA · Computadores revogados do Coletor ficam para sempre em collector_auth.devices/oauth_grants e aparecem como 'Revogado' no painel do ADM

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 não mexe em BY_STUDENT_UID_V1, mas remove 4 entradas do Conselho de BY_STUDENT_ID_V1 logo acima, e o problema continua. As linhas da correção sobem 4: bloco 37-51→33-47, entradas a apagar 45 e 47-50→41 e 43-46, 'ANTES (42-50)'→38-46, verificação de SELECT 81-86→77-82.

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:697-703`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L697-L703) |
| Categoria | retencao-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | X2 |
| Outros locais | [`server/collector/pairing-store-v1.ts:117-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/pairing-store-v1.ts#L117-L131)<br>[`migrations/collector/0016_scheduled_retention_session_v2.sql:12-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0016_scheduled_retention_session_v2.sql#L12-L50)<br>[`migrations/collector/0004_frequency_bridge_v2.sql:13-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0004_frequency_bridge_v2.sql#L13-L15)<br>[`src/features/gradebook/import/frequency-panel-v2.tsx:45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/frequency-panel-v2.tsx#L45)<br>[`src/features/gradebook/import/frequency-panel-v2.tsx:156`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/frequency-panel-v2.tsx#L156) |

**Evidência**

`````ts
service-v2.ts:697-703 (status):
  `FROM collector_auth.device_public_v2 p LEFT JOIN attendance.device_status_v2 d ON d.device_id=p.device_id AND d.academic_year=$1
    WHERE p.tenant_id=$2::uuid ORDER BY d.label,p.device_id`
service-v2.ts:584: `if (d.revoked_at !== null) return 'revoked';`; frequency-panel-v2.tsx:45 `revoked: 'Revogado'` e :156 desabilita os botões, sem ação para remover da lista.
pairing-store-v1.ts:117: `const deviceId = crypto.randomUUID();`. Cada autorização cria um device e um grant novos (:125-131), inclusive quando o mesmo computador é pareado de novo.
O job collector-frequency-retention-v2 (migrations/collector/0016:18-22) só marca `revoked_at` e apaga pairings cancelados e challenges (:38-50). Nenhum job ou código apaga linhas de collector_auth.devices ou oauth_grants. A view device_public_v2 (0004:13-15) não filtra revogados.
`````

**Problema**

Cada autorização cria um device e um grant novos (server/collector/pairing-store-v1.ts:117 `const deviceId = crypto.randomUUID();` e :119-131), inclusive quando o mesmo computador é pareado de novo. O job collector-frequency-retention-v2 (migrations/collector/0016:12-50) só marca revoked_at nos devices de pareamentos expirados sem claim e o state 'revoked' nos grants. Ele apaga apenas challenges, pairings cancelados sem device, recibos, falhas e janelas de rate limit. Nenhum código ou job apaga linhas de collector_auth.devices ou collector_auth.oauth_grants. A view collector_auth.device_public_v2 (collector/0004:13-15) não filtra revogados, e status a lista inteira (service-v2.ts:697-702):
  FROM collector_auth.device_public_v2 p LEFT JOIN attendance.device_status_v2 d ON d.device_id=p.device_id AND d.academic_year=$1
  WHERE p.tenant_id=$2::uuid ORDER BY d.label,p.device_id
O painel desenha um cartão por device (frequency-panel-v2.tsx:641), com o chip 'Revogado' (:45, :131) e os botões desabilitados (:156, :224, :235), sem ação para tirar o cartão da lista. Cada autorização abandonada, revogação pelo ADM ou retirada pelo Coletor acrescenta um cartão 'Revogado' permanente, e as tabelas de autorização crescem sem regra de retenção. Hoje o volume é pequeno (5 devices no snapshot), mas o crescimento é contínuo e a lista do ADM só piora.

**Correção necessária (passo a passo, linha a linha)**

Opção mínima, só código (recomendada):
1) server/attendance/service-v2.ts:697-703: acrescentar o filtro e um quarto parâmetro com a mesma janela das falhas, para que o rótulo de um computador revogado continue disponível para as falhas dele (deviceName em frequency-panel-v2.tsx:558-559; FREQUENCY_FAILURE_RETENTION_DAYS_V2 = 7, já importado e usado em :662).
   ANTES:
     WHERE p.tenant_id=$2::uuid ORDER BY d.label,p.device_id`,
     [year, actor.tenantId, onlineSecondsV2(schedule, reportSchedule, Date.now())],
   DEPOIS:
     WHERE p.tenant_id=$2::uuid AND (p.revoked_at IS NULL OR p.revoked_at>clock_timestamp()-make_interval(days=>$4))
     ORDER BY d.label,p.device_id`,
     [year, actor.tenantId, onlineSecondsV2(schedule, reportSchedule, Date.now()), FREQUENCY_FAILURE_RETENTION_DAYS_V2],
   A view já expõe revoked_at (collector/0004:14). changeDevice e setPreferredDevice continuam lendo a view sem filtro. O painel já exclui revogados da escolha do preferido (frequency-panel-v2.tsx:612-613) e não muda.
2) Teste em tests/attendance/postgres-v2.test.ts, caso 'settings CAS, device naming/revocation…' (:1703-1728): depois da asserção de :1725-1727, executar
   await pg.exec(`UPDATE collector_auth.frequency_test_device SET revoked_at=clock_timestamp()-interval '8 days' WHERE device_id='${actor.deviceId}'`);
   expect((await status()).devices.some((d) => d.deviceId === actor.deviceId)).toBe(false);
   A fixture não tem collector_auth.devices. A view device_public_v2 da fixture lê collector_auth.frequency_test_device (synthetic-fixture-v2.ts:19-20). Rodar `npx vitest run tests/attendance/postgres-v2.test.ts`.
Opção de retenção no banco (opcional, só se o responsável aprovar): nova migration migrations/collector/0019_revoked_device_retention_v2.sql que reagenda 'collector-frequency-retention-v2' com o texto integral da 0016 mais as CTEs:
   old_devices AS MATERIALIZED (SELECT d.id,d.grant_id FROM collector_auth.devices d WHERE d.revoked_at<now()-interval '30 days' AND NOT EXISTS(SELECT 1 FROM collector_auth.challenges c WHERE c.device_id=d.id) ORDER BY d.revoked_at LIMIT 50 FOR UPDATE SKIP LOCKED),
   old_pairings AS (DELETE FROM collector_auth.pairings p USING old_devices o WHERE p.device_id=o.id RETURNING 1),
   device_cleanup AS (DELETE FROM collector_auth.devices d USING old_devices o WHERE d.id=o.id RETURNING 1),
   grant_cleanup AS (DELETE FROM collector_auth.oauth_grants g WHERE g.state='revoked' AND g.id IN(SELECT grant_id FROM old_devices) AND NOT EXISTS(SELECT 1 FROM collector_auth.devices x WHERE x.grant_id=g.id AND x.id NOT IN(SELECT id FROM old_devices)) RETURNING 1)
   As FKs envolvidas (collector/0001:30, :43 e 0002:18) são NO ACTION e são conferidas no fim do comando. Nenhuma tabela de attendance tem FK para devices (Grep 'REFERENCES collector_auth'). Somar os novos contadores no SELECT final e conferir o diff contra a 0016.

**Ganho**

A lista de computadores do ADM fica só com o que importa, e as tabelas de autorização do Coletor (com a opção completa) passam a ter limite de crescimento.

**Risco / cuidados da correção**

Baixo na opção mínima (só filtra a exibição). Médio-baixo na opção completa: o job reagenda o texto inteiro da 0016, então é preciso conferir o diff com cuidado e confirmar que nenhum pareamento 'completed' reivindicado aponta para um device revogado há mais de 30 dias que ainda esteja em uso.

<details><summary>Notas da verificação</summary>

Verificador: O problema existe. pairing-store-v1.ts:117 gera um device_id novo a cada autorização. Os jobs só marcam revoked_at (collector/0016:18-22) e nada apaga collector_auth.devices nem oauth_grants. status lista device_public_v2 sem filtro (service-v2.ts:697-702), e o painel desenha todos os cartões (frequency-panel-v2.tsx:641), inclusive os 'Revogado' (:45, :156). Corrigi o teste: a fixture de attendance não tem collector_auth.devices. Ela usa a tabela stub collector_auth.frequency_test_device e a view device_public_v2 sobre ela (synthetic-fixture-v2.ts:19-20), então o UPDATE proposto falharia. Sugeri também usar FREQUENCY_FAILURE_RETENTION_DAYS_V2 (7) como janela. Assim o rótulo de um computador revogado continua disponível para as falhas dele, que ficam 7 dias (deviceName, frequency-panel-v2.tsx:558-559). A opção de retenção no banco fica como opcional e de menor prioridade: o volume é pequeno (5 devices no snapshot).

</details>

---

### BD-010 · BAIXA · Ficha de matrícula (CPF, RG, SUS, endereço, raça, saúde, Bolsa Família) gravada em attendance.student_report_profile_v2 sem nenhum leitor no código

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:2033-2053`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2033-L2053) |
| Categoria | retencao-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C08 |
| Outros locais | [`server/attendance/service-v2.ts:2076`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2076)<br>[`server/attendance/service-v2.ts:2133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2133)<br>[`server/attendance/service-v2.ts:2409`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2409)<br>[`migrations/attendance/0027_student_report_profile_v2.sql:16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0027_student_report_profile_v2.sql#L16)<br>[`shared/attendance-contracts/frequency-v2.ts:23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L23)<br>[`docs/attendance/README.md:65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/attendance/README.md#L65)<br>[`tests/attendance/student-report-v2.test.ts:402`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/student-report-v2.test.ts#L402) |

**Evidência**

`````ts
service-v2.ts:2035-2037: "the last one received replaces the one kept, and a row whose data is the same is left untouched. A row missing from a later report deletes nothing".
service-v2.ts:2039-2051:
  async function saveStudentReportProfiles(tx: Tx, input: FrequencyStudentReportV2) {
    const profiles: Record<string, unknown> = {};
    for (const row of input.rows) { const enrollment = row.enrollmentHash.trim(); if (row.profile && enrollment) profiles[enrollment] = row.profile; }
    ...INSERT INTO attendance.student_report_profile_v2(...) ... ON CONFLICT(academic_year,enrollment_hash) DO UPDATE SET profile_json=EXCLUDED.profile_json ...
Chamadas em service-v2.ts:2077 (checkStudentReport, quando só a ficha mudou) e 2133 (finishStudentReport). O contrato (shared/attendance-contracts/frequency-v2.ts:23-58) descreve o conteúdo: cpf, rg, sus, race, mobile, cep, address, filiation1Phone, guardianName, schoolTransport, allergy, allergyDetail, bolsaFamilia, disability, lowVision, blindness, hearingDisability, physicalDisability, intellectualDisability, autism. Um Grep por student_report_profile_v2|profile_json no repositório inteiro só encontra o INSERT acima, a lista yearlyTables (service-v2.ts:2409, usada para contar e apagar no reset anual), a migration 0027, o contrato, os testes e a documentação. Não existe nenhum SELECT em server/, src/, workers/, functions/ ou migrations. docs/attendance/README.md:65 confirma que os dados são "para a rematrícula online", que "Linha ausente num relatório seguinte não apaga nada" e que só a virada do ano apaga a tabela. O snapshot de produção mostra 391 linhas vivas.
`````

**Problema**

saveStudentReportProfiles (service-v2.ts:2039-2052) grava, para cada linha do Relatório de alunos, o objeto studentReportProfileV2 (shared/attendance-contracts/frequency-v2.ts:23-71). Ele contém dados pessoais e sensíveis: CPF, RG, SUS, raça, endereço, telefones, responsável, alergia, Bolsa Família e deficiências. A gravação ocorre na conferência curta (2076-2077) e na conclusão do relatório (2133). Nenhum código lê a tabela: não existe SELECT em server/, src/, functions/ ou workers/. Os únicos usos são o INSERT, a contagem e exclusão na virada do ano (yearlyTables:2409), a migration 0027 e os testes. A finalidade declarada, a rematrícula online (README:65, migration 0027), ainda não tem consumidor, e o produto hoje não tira nenhum proveito desses dados. Enquanto isso, mantém cerca de 391 fichas sensíveis expostas a qualquer falha do papel gradebook_app ou de RLS, o que contraria o princípio de necessidade da LGPD (art. 6º, III) enquanto a finalidade não for implementada. A retenção existe e é limitada ao ano letivo: a virada apaga a tabela, e os transferidos continuam no relatório com status. O problema, portanto, não é a falta de exclusão. É a guarda sem uso.

**Correção necessária (passo a passo, linha a linha)**

Pré-requisito: a coleta foi aprovada (coletor#91, migration 0027). Registre na issue a escolha entre A e B. Apagar as 391 linhas existentes é alteração de dados em massa e precisa de autorização explícita do responsável (AGENTS.md).

Opção A, para suspender a gravação até o consumidor existir:
1. server/attendance/service-v2.ts:2033-2053: remover o JSDoc e a função saveStudentReportProfiles.
2. service-v2.ts:2077: apagar só a linha `await saveStudentReportProfiles(tx, input);`. Manter o ramo `if (finished && state.core_hash === coreHash)` (2076) e o UPDATE de evidence_hash e das datas (2078-2081), para que a mudança só na ficha continue sem prepare/apply. Ajustar o comentário de 2054-2058.
3. service-v2.ts:2133: apagar `await saveStudentReportProfiles(tx, input);` em finishStudentReport.
4. service-v2.ts:2409: retirar 'student_report_profile_v2' de yearlyTables. frequencyYearCountsV2 monta um SELECT único com todas as tabelas e falharia se a tabela não existisse mais.
5. Nova migration migrations/attendance/0031_drop_student_report_profile_v2.sql, a aplicar DEPOIS da publicação do servidor (o servidor atual ainda grava na tabela): `BEGIN; SET LOCAL lock_timeout='5s'; DROP TABLE attendance.student_report_profile_v2; COMMIT;`. A coluna student_report_state_v2.core_hash continua, porque é usada em 2075-2076. Se o responsável preferir manter a tabela vazia, use `DELETE FROM attendance.student_report_profile_v2;` e não faça o passo 4.
6. Contrato: manter `profile` opcional (frequency-v2.ts:75), para não quebrar o Coletor que já o envia. O campo já é descartado antes da Conciliação (server/attendance/student-report-v2.ts:256). Combinar no coletor#91 que o Coletor deixe de pedir os 37 campos ao Smecel.
7. Testes: em tests/attendance/postgres-v2.test.ts:1420-1536, trocar as leituras de profile_json (1450-1452, 1474-1475, 1501) pela verificação de que nada é gravado e retirar `student_report_profile_v2: 2` (1534). Manter as asserções de core_hash e de 'no application'. Em tests/attendance/synthetic-fixture-v2.ts:41/54, incluir a 0031 depois da 0027. tests/attendance/student-report-v2.test.ts:402-450 continua válido, porque o contrato não muda.
8. docs/attendance/README.md:65: registrar a suspensão e a ordem de aplicação da 0031.

Opção B, para manter a gravação com prazo: registrar em docs/attendance/README.md:65 e na issue a data-limite em que o consumidor da rematrícula deve estar publicado. Vencido o prazo sem consumidor, aplicar a Opção A. Se quiser limitar também as matrículas que desaparecerem do Smecel, acrescente ao fim de saveStudentReportProfiles, só quando todas as linhas trouxerem profile: `DELETE FROM attendance.student_report_profile_v2 WHERE academic_year=$1 AND NOT (enrollment_hash = ANY($2::text[]))`, com a lista de enrollmentHash de input.rows. Os transferidos continuam no relatório e não são afetados.

Validação: npm run verify. Em produção, depois da Opção A, `SELECT to_regclass('attendance.student_report_profile_v2')` deve voltar nulo (ou count 0 na variante DELETE), e a coleta seguinte do relatório não deve registrar falha em attendance.failure_v2.

**Ganho**

Elimina, ou pelo menos limita, o armazenamento de dados pessoais sensíveis sem finalidade em uso, e reduz a superfície de exposição e o risco de LGPD. Também remove escritas a cada mudança cadastral no Smecel.

**Risco / cuidados da correção**

Baixo. Nenhum leitor depende da tabela. Quando a rematrícula for implementada, a gravação volta junto com o consumidor e uma regra de retenção.

<details><summary>Notas da verificação</summary>

Verificador: O fato central se confirma: um Grep em todo o repositório por student_report_profile_v2/profile_json encontra apenas o INSERT (service-v2.ts:2047-2050), a lista yearlyTables (2409), a migration 0027, o contrato, os testes e a documentação. Não há SELECT em server/, src/, functions/ nem workers/; o único leitor do snapshot são 391 linhas vivas. Duas partes do achado estão erradas. (1) Os dados são apagados, sim: a virada do ano os remove (yearlyTables:2409, usada por resetFrequencyYearV2, e o teste postgres-v2.test.ts:1533-1535 confirma). (2) Quem é transferido continua no relatório com status 'TRANSFERIDO' (teste em 1508, contrato reportRowV1 com status/transferredAt), então a ficha dele continua sendo atualizada e não fica 'órfã'. A coleta também foi uma decisão registrada do responsável (coletor#91, 16/11/2026, README:65), com RLS forçada e acesso só de gradebook_app. Recomendar o DROP como 'Opção A recomendada' sem levar a decisão ao responsável vai contra o AGENTS.md, que exige autorização explícita para alterar dados em massa. O ganho de 'menos escrita' é irrelevante: o snapshot mostra 7 updates. Rebaixo para baixa e reescrevo a correção como uma decisão do responsável.

</details>

---

### BD-011 · BAIXA · Desafios do coletor recebem UPDATE de consumo e só depois são apagados: 1,23 milhão de UPDATEs evitáveis

| Campo | Valor |
|---|---|
| Local | [`server/collector/authorization-store-v1.ts:82-90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/authorization-store-v1.ts#L82-L90) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C09 |
| Outros locais | [`server/collector/authorization-store-v1.ts:154-186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/authorization-store-v1.ts#L154-L186)<br>[`server/collector/pairing-store-v1.ts:209-239`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/pairing-store-v1.ts#L209-L239) |

**Evidência**

`````ts
authorization-store-v1.ts:82-90
      ), consumed AS (
        UPDATE collector_auth.challenges c SET consumed_at = clock_timestamp()
        FROM active a WHERE c.device_id = a.id AND c.nonce_hash = $6
          AND c.generation = $2 AND c.key_thumbprint = $5
          AND c.consumed_at IS NULL AND c.issued_at <= clock_timestamp()
          AND c.expires_at > clock_timestamp()
          AND $8::timestamptz > clock_timestamp()
        RETURNING a.directory_valid_until
authorization-store-v1.ts:160-163 (consumeAndRevoke): mesmo UPDATE ... SET consumed_at=clock_timestamp()
pairing-store-v1.ts:210 "expired challenges (anti-replay needs them only until expiry)"
db-snapshot: collector_auth.challenges: 0 vivas / 2.5 MB (inchaço) / ins 1.23M / upd 1.23M / del 1.23M / seq 4.4M
`````

**Problema**

Cada desafio passa por INSERT, depois UPDATE de consumed_at, e depois DELETE pelo cron após 1 h. Ninguém lê linhas consumidas: challenge() (57-64) e as duas consumações filtram `consumed_at IS NULL`, o cron apaga por expires_at, e o grep não mostra outro uso de collector_auth.challenges.consumed_at no repositório nem nos testes. Apagar no momento do consumo dá a mesma garantia anti-replay: sem a linha, o nonce fica inutilizável; o nonce tem 256 bits aleatórios e nunca é reemitido; e consumidores concorrentes se serializam no lock da linha, então o segundo encontra 0 linhas. Com isso some uma versão de linha por requisição (1,23 milhão de UPDATEs no período das estatísticas), e diminuem as tuplas mortas de uma tabela que tem 0 linhas vivas e 2,5 MB.

**Correção necessária (passo a passo, linha a linha)**

1) authorization-store-v1.ts:82-90:
```sql
), consumed AS (
  DELETE FROM collector_auth.challenges c USING active a
  WHERE c.device_id = a.id AND c.nonce_hash = $6
    AND c.generation = $2 AND c.key_thumbprint = $5
    AND c.issued_at <= clock_timestamp() AND c.expires_at > clock_timestamp()
    AND $8::timestamptz > clock_timestamp()
  RETURNING a.directory_valid_until
)
```
2) authorization-store-v1.ts:160-163, do mesmo jeito: `DELETE FROM collector_auth.challenges c USING active a WHERE c.device_id=a.id AND c.nonce_hash=$6 AND c.generation=$2 AND c.key_thumbprint=$5 AND c.issued_at<=clock_timestamp() AND c.expires_at>clock_timestamp() RETURNING a.id,a.grant_id`.
3) challenge() (57-64) pode ficar como está, porque consumed_at continua NULL. A coluna pode ser removida depois, numa migration própria, mas isso não é necessário.
4) Grants e RLS já permitem: DELETE para collector_runtime em migrations/collector/0005_retention_v2.sql:6 e policy collector_runtime_v1 para todos os comandos em 0011:14.
Testes (PGlite): tests/collector/authorization-store-v1.test.ts e access-service-v1.test.ts precisam continuar recusando o replay do mesmo nonce. Acrescentar a asserção de que, após authorize, `SELECT count(*) FROM collector_auth.challenges WHERE nonce_hash=$1` é 0. Rodar `npx vitest run tests/collector`. Depois do deploy, o n_tup_upd de challenges deve parar de crescer.

**Ganho**

Uma escrita a menos por requisição do coletor, menos inchaço e menos trabalho de vacuum e de cron na tabela.

**Risco / cuidados da correção**

Baixo. Perde-se o registro forense de consumed_at, que ninguém lê hoje.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no código e no banco. A tabela collector_auth.challenges (migrations/collector/0001:41-51) tem consumed_at sem índice nem constraint. O grep mostra só três usos, todos com `consumed_at IS NULL` ou o SET de consumo (authorization-store-v1.ts:60, 83-86 e 161-163); o cron apaga por expires_at. Nenhum teste nem view lê linhas consumidas. Trocar o UPDATE por DELETE ... USING active ... RETURNING mantém o anti-replay. nonce_hash é PK, o nonce tem 256 bits e nunca é reemitido, e um consumidor concorrente espera a trava da linha e encontra 0 linhas depois do commit. A sintaxe DELETE ... USING ... RETURNING a.col é válida no PostgreSQL. O GRANT DELETE existe (0005_retention_v2.sql:6), e a policy collector_runtime_v1, sem FOR, cobre todos os comandos (0011:14). O snapshot mostra ins, upd e del de 1,23 milhão cada, com 0 linhas vivas. O ganho é uma versão de tupla e um registro de WAL a menos por requisição, um ganho pequeno; a severidade baixa é justa. Os testes de contagem de DELETE (routes-v1.test.ts:805 e 809) não são afetados, porque só chamam createCollectorRuntimeV1.

</details>

---

### BD-012 · BAIXA · Decisão do Conselho gravada em dois históricos equivalentes; conselho_decisao_historico não tem leitor

> **PR #1559 (Conselho, rascunho):** esta PR já remove ou corrige este trecho. Não aplicar esta correção se a #1559 for integrada. A #1559 retira a gravação de decisão do serviço, e a migration 0023 derruba conselho_decisao_historico e conselho_decisao_comando. As referências saem de year-reset-v1.ts, remove-v1.ts e current-gradebook-schema-v1.ts. Só logical-backup-recovery-v2.ts, que é histórico e imutável, ainda as lista.

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/council/relational-council-v3.ts:572-604`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L572-L604) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | resolvido/removido pela #1559 |
| Lote(s) de origem | C10 |
| Outros locais | [`migrations/gradebook-simplified/0001_current_schema.sql:44-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L44-L52)<br>[`migrations/gradebook-simplified/0003_council_session_v3.sql:126-150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0003_council_session_v3.sql#L126-L150)<br>[`server/gradebook/application/settings/year-reset-v1.ts:62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L62)<br>[`server/student-identity/reconciliation/remove-v1.ts:29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L29) |

**Evidência**

`````ts
relational-council-v3.ts:572-584
  if (previous) { await db.executeNative(`INSERT INTO gradebook.conselho_decisao_historico (aluno_id,decisao_anterior,decisao_nova,justificativa_anterior,justificativa_nova,alterado_por) VALUES (...)`, ...); }
:590-604
  INSERT INTO gradebook.conselho_decisao_comando (ano,turma_id,aluno_id,versao,decisao_anterior,justificativa_anterior,decisao_nova,justificativa_nova,alterado_por,chave_idempotencia)
migrations/gradebook-simplified/0003_council_session_v3.sql:126-150: conselho_decisao_comando já guarda os mesmos campos, mais ano, turma, versão e chave.
Leitura: só conselho_decisao_comando é lido (timeline, linhas 246-249). conselho_decisao_historico só aparece em reset/remoção/recuperação (year-reset-v1.ts:62,127,255; remove-v1.ts:29; recovery/current-gradebook-schema-v1.ts:31).
`````

**Problema**

Cada alteração de decisão grava a mesma mudança duas vezes na transação SERIALIZABLE com lock exclusivo do ano. A primeira vai para a tabela legada gradebook.conselho_decisao_historico (relational-council-v3.ts:572-584; schema em migrations/gradebook-simplified/0001_current_schema.sql:44-52, PK (aluno_id, alterado_em), sem ano, turma ou versão). A segunda vai para gradebook.conselho_decisao_comando (590-604; 0003_council_session_v3.sql:126-150), que guarda os mesmos campos (decisão e justificativa anterior e nova, autor, data) mais ano, turma, versão e chave de idempotência. Só o comando é lido: a timeline do Conselho (246-249) e a versão por aluno (227-228). A tabela legada aparece apenas em limpeza, reset e listas de tabelas (year-reset-v1.ts:62,127,255; remove-v1.ts:29; current-gradebook-schema-v1.ts:31; logical-backup-recovery-v2.ts:55). O preview do reset anual ainda conta a mesma mudança duas vezes: o comando em 'council' (year-reset-v1.ts:123) e o histórico legado em 'histories' (127). O resultado é um INSERT redundante por decisão, uma tabela a mais para manter e o risco de os dois históricos divergirem.

**Correção necessária (passo a passo, linha a linha)**

1) server/gradebook/application/council/relational-council-v3.ts:572-584: remover o bloco `if (previous) { await db.executeNative(`INSERT INTO gradebook.conselho_decisao_historico (...) VALUES (...)`, [...]); }`. Manter o SELECT de `previous` (567-571), que alimenta decisao_anterior e justificativa_anterior do comando (596-597), ou, se o achado 8 for aplicado, usar student.decision do workspace.
2) Tabela legada: mantê-la, porque as linhas antigas continuam válidas e são limpas pelo reset. Remoção física só com decisão registrada e migration autorizada (DROP TABLE gradebook.conselho_decisao_historico). Nesse caso, retirar também: server/gradebook/application/settings/year-reset-v1.ts:62, a parcela da linha 127 na contagem 'histories' e a 255; server/student-identity/reconciliation/remove-v1.ts:29; server/gradebook/recovery/current-gradebook-schema-v1.ts:31; server/gradebook/recovery/logical-backup-recovery-v2.ts:55; tests/gradebook/settings/year-reset-service-v1.test.ts:37. A migration 0011_gradebook_rls_v1.sql:15 é histórica e não deve ser editada.
3) Registrar em DECISIONS.md que conselho_decisao_comando é o histórico oficial da decisão humana (preservado, sem duplicação).
4) Testes: tests/gradebook/council-v3/relational-council-service-v3.test.ts:350-356 espera count 1 em conselho_decisao_historico. Trocar por `SELECT count(*)::integer AS count FROM gradebook.conselho_decisao_comando WHERE decisao_anterior IS NOT NULL`, com o mesmo valor esperado (1). tests/gradebook/settings/year-reset-service-v1.test.ts continua válido enquanto a tabela existir.
5) Validar com npm run verify. No ambiente real, alterar uma decisão: a timeline deve mostrar 'decision-recorded' e conselho_decisao_historico não deve receber linha nova.

**Ganho**

Um INSERT a menos por alteração de decisão e um único histórico oficial para a decisão humana.

**Risco / cuidados da correção**

Baixo. Nenhum leitor depende da tabela legada para exibição.

<details><summary>Notas da verificação</summary>

Verificador: A escrita dupla existe. writeDecisionV3 grava em conselho_decisao_historico (572-584) e em conselho_decisao_comando (590-604) com os mesmos campos. Só o comando é lido (timeline, 246-249), e a tabela legada aparece apenas em reset, remoção e listas de recuperação. Ajustei a lista de referências da remoção física, que estava incompleta: faltava server/gradebook/recovery/logical-backup-recovery-v2.ts:55 (lista de tabelas) e a contagem 'histories' de year-reset-v1.ts:127. Essa contagem soma o histórico legado enquanto a contagem 'council' soma o comando, o que mostra a mesma mudança duas vezes no preview do reset. Severidade baixa mantida.

</details>

---

### BD-013 · BAIXA · Registros de planilhas removidas das fontes ativas (files/links) nunca são apagados do SQLite do coordenador

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1161-1171`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1161-L1171) |
| Categoria | retencao-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C12, C13 |
| Outros locais | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:612-623`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L612-L623)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:660-666`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L660-L666)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:746-750`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L746-L750)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:883-897`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L883-L897)<br>[`server/gradebook/onedrive-sync/sync-rules-v1.ts:158-167`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-rules-v1.ts#L158-L167) |

**Evidência**

`````ts
sync-coordinator-v1.ts:1162-1168 `if (!present.has(file.id) && !file.removed) this.saveFile({ ...file, removed: true, state: ..., dueAt: null });` — só marca; o único `DELETE FROM files` é em removeSource (:803).
:616-622 applyLinkListing marca vínculos `removed: true`; `DELETE FROM links` só em links-remove-target (:560).
:666 `this.setMeta('linkSourceHashes', { ...known, ...seen });` e :747-750 `{ ...this.meta('linkSourceHashes', {}), ...result.sourceHashes }` — o mapa só cresce.
:883-897 status() devolve todos os arquivos, inclusive removidos (o painel só conta os ativos: onedrive-sync-page-v1.tsx:1093) e é consultado a cada 10–60 s (page :44-45).
sync-rules-v1.ts:158-167 observeFileV1 marca removed sem data.
`````

**Problema**

Quando uma planilha sai de uma fonte que continua cadastrada (apagada, movida para outra pasta, 'Cópia de conflito' depois descartada etc.), o registro só é marcado `removed: true`: resyncSources em sync-coordinator-v1.ts:1162-1168, observeFileV1 em sync-rules-v1.ts:158-167 e, para vínculos, applyLinkListing em sync-coordinator-v1.ts:616-622. Os únicos DELETE são `DELETE FROM files` em removeSource (:803) e `DELETE FROM links` em links-remove-target (:560). Assim, enquanto a fonte existir, as linhas removidas se acumulam sem limite, ao contrário do Histórico, que tem limite de 500 itens e 30 dias (:308). Essas linhas entram em this.files()/this.linkFiles(), que fazem JSON.parse de todas as linhas em startReads (a cada 2 s durante leituras, :959-965), em scheduleNext (:1386) e em status() (:883-897), e são enviadas ao painel no polling de 10–60 s (onedrive-sync-page-v1.tsx:44-45). Os arquivos de fontes removidas (por exemplo, o ano anterior) já são apagados por removeSource, e a memória dos removidos já é limpa à noite (:1170), então o volume é pequeno. O custo é limitado, mas cresce sem regra.

**Correção necessária (passo a passo, linha a linha)**

Opção simples, sem campo novo nem mudança de contrato:
1) sync-rules-v1.ts:21-55 — acrescentar `readonly removedAt?: number | null` em SyncFileV1. Em observeFileV1 (:158-167), gravar `removedAt: now` ao marcar removido e `removedAt: null` no objeto `updated` (:169-176), quando o arquivo reaparece.
2) sync-coordinator-v1.ts:1163-1168 — incluir `removedAt: now` no saveFile que marca removido.
3) Ainda em resyncSources (:1161-1171), só com `nightly`: `if (nightly && file.removed && file.state !== 'reading') { if (file.removedAt == null) this.saveFile({ ...file, removedAt: now }); else if (file.removedAt < now - EVENT_MAX_AGE_MS_V1) this.ctx.storage.sql.exec('DELETE FROM files WHERE id = ?', file.id); }`. Os registros antigos sem removedAt recebem a data na primeira noite e saem 30 dias depois, e a linha 'Removido da pasta' continua visível no painel nesse período, como hoje.
4) Mesma regra para vínculos: `removedAt` em LinkFileV1 (links/link-rules-v1.ts:46 e onde `removed: true` é gravado, :291 e :377) e em applyLinkListing (sync-coordinator-v1.ts:616-622), apagando com `DELETE FROM links WHERE id = ?` na listagem noturna (`everything`).
5) Opcional, ganho mínimo: em :666 e :747-750, gravar em linkSourceHashes só os ids presentes em `new Set(this.linkFiles().filter((f) => !f.removed).flatMap((f) => f.sources))`.
A resposta de status mantém o formato. Apagar o registro de um arquivo removido não toca em notas, porque o banco é a autoridade. Se o arquivo voltar, é recriado e lido inteiro.
Testes: sync-rules-v1.test.ts — observeFileV1 com `deleted: true` grava removedAt e, ao reaparecer, zera. Validar com `npx vitest run tests/gradebook/onedrive-sync/sync-rules-v1.test.ts` e, depois do deploy, conferir a contagem e a lista de Planilhas no painel.

**Ganho**

Armazenamento e custo de parse do coordenador ficam limitados ao conjunto atual de planilhas; payload do status menor no polling do painel.

**Risco / cuidados da correção**

Baixo: apagar o registro de um arquivo removido não toca em notas (o banco é a autoridade); se o arquivo voltar, é recriado e lido inteiro.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C13** — Registros de vínculos 'removidos' nunca são apagados do armazenamento do coordenador ([`server/gradebook/onedrive-sync/links/link-rules-v1.ts:373-381`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L373-L381))

  Correção proposta por esse lote:

  1) sync-coordinator-v1.ts:288-294. Fazer saveLinkFile apagar em vez de gravar quando o registro removido não está em andamento:
  ```ts
  private saveLinkFile(file: LinkFileV1): void {
    if (file.removed && file.state !== 'working') {
      this.ctx.storage.sql.exec('DELETE FROM links WHERE id = ?', file.id);
      return;
    }
    this.ctx.storage.sql.exec('INSERT INTO links …', file.id, JSON.stringify(file));
  }
  ```
  Isso cobre observeLinks (645), applyLinkListing (617), 'links-remove-target' (559, que pode voltar a chamar só saveLinkFile) e finishLinkRefresh (745), em que um arquivo removido que termina uma tentativa sai do armazenamento.
  2) sync-coordinator-v1.ts:666 e 746-750. Ao gravar `linkSourceHashes`, manter só as ids que aparecem em `sources` de algum arquivo vivo: `Object.fromEntries(Object.entries(next).filter(([id]) => used.has(id)))`.
  3) link-rules-v1.ts fica igual: a regra pura continua devolvendo `removed: true`, e a decisão de apagar é do armazenamento.
  4) Teste do coordenador (tests/gradebook/onedrive-sync/notas-sync-worker-v1.test.ts ou equivalente): depois de um delta com `deleted: true`, `SELECT count(*) FROM links` diminui. Validar com vitest desses testes.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O núcleo procede. observeFileV1 (sync-rules-v1.ts:158-167) e resyncSources (sync-coordinator-v1.ts:1161-1168) só marcam `removed`, applyLinkListing (:612-623) também, e os únicos DELETE ficam em removeSource (:803) e links-remove-target (:560). status() devolve todas as linhas (:883-897) para o painel, que faz polling. Há imprecisões, porém. 'Anos anteriores' não entra no problema: os arquivos da fonte de um ano anterior continuam presentes (não removidos) enquanto a fonte existir e são apagados quando ela é removida (removeSource :795-807), que é o procedimento documentado (NOTAS_ONEDRIVE_SYNC.md:31). O painel mostra de propósito as linhas 'Removido da pasta' (onedrive-sync-page-v1.tsx:172), então a limpeza precisa manter um período de exibição. A memória dos removidos já é apagada na conferência noturna (ramo else-if de :1170). linkSourceHashes cresce só com as origens já vistas (hoje 4), o que é desprezível. O ganho é pequeno, por isso a severidade baixa se mantém. Problema e correção foram ajustados.

</details>

---

### BD-014 · BAIXA · Aplicação do relatório regrava todas as origens duas vezes e todas as turmas sem mudança

| Campo | Valor |
|---|---|
| Local | [`server/student-identity/reconciliation/apply-v1.ts:65-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/apply-v1.ts#L65-L96) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C16 |
| Outros locais | [`server/student-identity/reconciliation/decisions-v1.ts:113`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/decisions-v1.ts#L113)<br>[`server/student-identity/reconciliation/decisions-v1.ts:291`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/decisions-v1.ts#L291)<br>[`server/student-identity/reconciliation/decisions-v1.ts:514`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/decisions-v1.ts#L514)<br>[`migrations/gradebook-simplified/0015_student_reconciliation_v1.sql:49-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0015_student_reconciliation_v1.sql#L49-L71) |

**Evidência**

`````ts
apply-v1.ts:69: `ON CONFLICT(academic_year,class_key,shift_key,stage) DO UPDATE SET gradebook_class_id=EXCLUDED.gradebook_class_id`
apply-v1.ts:72-77: `INSERT INTO gradebook.student_source_record_v1(id,academic_year,last_batch_id,review_required,pending_reason) ... ON CONFLICT(id) DO UPDATE SET last_batch_id=EXCLUDED.last_batch_id,...,version=student_source_record_v1.version+1,`
apply-v1.ts:92-96: `UPDATE gradebook.student_source_record_v1 r SET current_observation_id=p.target_observation_id
    FROM gradebook.student_report_pending_row_v1 p WHERE p.batch_id=$1::uuid AND p.target_source_id=r.id`
migrations/gradebook-simplified/0015_student_reconciliation_v1.sql:69-71: `reconciliation_current_observation_fk_v1 ... DEFERRABLE INITIALLY DEFERRED`
db-snapshot: student_source_record_v1 391 linhas / upd 11344; student_report_class_v1 15 linhas / upd 210 (15 × 14 aplicações).
`````

**Problema**

Em cada aplicação de relatório: (1) o upsert de turmas reescreve as ~15 linhas mesmo quando gradebook_class_id não muda (210 updates em 15 linhas, todos sem efeito); (2) cada origem é atualizada duas vezes, uma no upsert (last_batch_id, que precisa mudar) e outra no UPDATE de current_observation_id, que normalmente grava o mesmo valor. O PostgreSQL cria uma nova versão da tupla mesmo assim, e isso dá cerca de 391 tuplas mortas extras por aplicação. Como a FK de current_observation_id é adiada até o COMMIT, o segundo UPDATE é desnecessário: o valor pode ir no próprio INSERT/ON CONFLICT. Além disso, a coluna student_source_record_v1.version é incrementada em 8 lugares, mas nenhum código ou função SQL a lê (só existe a definição na 0015), então é escrita sem consumidor.

**Correção necessária (passo a passo, linha a linha)**

1) apply-v1.ts:69:
   ANTES: `ON CONFLICT(academic_year,class_key,shift_key,stage) DO UPDATE SET gradebook_class_id=EXCLUDED.gradebook_class_id`
   DEPOIS: `ON CONFLICT(academic_year,class_key,shift_key,stage) DO UPDATE SET gradebook_class_id=EXCLUDED.gradebook_class_id WHERE student_report_class_v1.gradebook_class_id IS DISTINCT FROM EXCLUDED.gradebook_class_id`
2) apply-v1.ts:73-79, inclua a observação no upsert:
   ANTES: `INSERT INTO gradebook.student_source_record_v1(id,academic_year,last_batch_id,review_required,pending_reason)
    SELECT target_source_id,academic_year,batch_id,target_uid IS NULL,pending_reason`
   DEPOIS: `INSERT INTO gradebook.student_source_record_v1(id,academic_year,current_observation_id,last_batch_id,review_required,pending_reason)
    SELECT target_source_id,academic_year,target_observation_id,batch_id,target_uid IS NULL,pending_reason`
   e acrescente `current_observation_id=EXCLUDED.current_observation_id,` ao DO UPDATE SET.
3) Apague apply-v1.ts:92-96 (o UPDATE separado). A FK é verificada no COMMIT, quando a observação (inserida em 82-91) já existe.
4) Opcional, com issue própria: parar de incrementar `version` de student_source_record_v1 (apply-v1.ts:44,77; decisions-v1.ts:113,266,291,503,514,519) e removê-la por migration, já que não tem leitor.
5) Validar com os testes postgres da Conciliação (reconciliation-core/pending/homonyms). Conferir que as observações novas e as reaproveitadas continuam como current e que `pg_stat_user_tables.n_tup_upd` cai pela metade por aplicação.

**Ganho**

Cerca de metade das escritas em student_source_record_v1 a cada aplicação (−391 tuplas mortas) e zero updates inúteis em student_report_class_v1. É uma instrução SQL a menos por aplicação, que também roda dentro do lock do ano.

**Risco / cuidados da correção**

Baixo: depende da FK ser DEFERRABLE INITIALLY DEFERRED, o que a 0015 garante.

<details><summary>Notas da verificação</summary>

Verificador: Conferi no código. apply-v1.ts:65-71 faz `ON CONFLICT ... DO UPDATE SET gradebook_class_id=EXCLUDED.gradebook_class_id` sem WHERE. Pela checagem das linhas 58-64, só a passagem de null para valor muda algo de fato. apply-v1.ts:72-81 atualiza cada origem do lote e apply-v1.ts:92-96 atualiza as mesmas linhas de novo, só para gravar current_observation_id. A FK reconciliation_current_observation_fk_v1 é DEFERRABLE INITIALLY DEFERRED (0015:69-71), e nenhum passo entre o upsert e o UPDATE lê current_observation_id (o INSERT de observações calcula a versão por max(o.version)). Por isso, mover o valor para o upsert é seguro. Os números do snapshot batem: 11344 updates para 391 origens dão cerca de 29 por linha, ou seja, cerca de 14 aplicações com duas escritas cada, e 210 updates para 15 turmas dão 14 por linha. Não há trigger nessas tabelas. student_source_record_v1.version não tem leitor: queries-v1.ts:240 lê a versão do vínculo (COALESCE(l.version,0)), e nenhuma função SQL lê essa coluna. A remoção da coluna fica corretamente como opcional, com issue própria. Severidade baixa adequada.

</details>

---

### BD-015 · BAIXA · student_photos.write_audit_v1 é gravada a cada etapa do salvamento de foto, mas nunca é lida (sem tela, sem API) e não tem regra de exclusão

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 tira quatro tabelas de histórico do Conselho de BY_STUDENT_ID_V1 em remove-v1.ts, mas mantém ['student_photos.write_audit_v1', 'student_uid']. Essa entrada passa da linha 49 para a 45, e o bloco das fotos vai de 46-50 para 42-46. write-repository-v1.ts e as migrations de student-photos não são tocados.

| Campo | Valor |
|---|---|
| Local | [`server/student-photos/write-repository-v1.ts:87-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-repository-v1.ts#L87-L98) |
| Categoria | retencao-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | X8, C17 |
| Outros locais | [`migrations/student-photos/0002_write_journal_v1.sql:31-39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0002_write_journal_v1.sql#L31-L39),44-45,61,67-68<br>[`server/student-identity/reconciliation/remove-v1.ts:48-49`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L48-L49) |

**Evidência**

`````ts
write-repository-v1.ts:87-98 `private async audit(...) { await tx.query(\`INSERT INTO student_photos.write_audit_v1(request_id,student_uid,actor_id,event,asset_key) VALUES (...)\`` chamado em :181, :224, :255 e :280 (prepared/committed/cleanup-*/complete). grep 'write_audit_v1' em server/src/shared: nenhum SELECT; a única outra menção é a lista de bloqueio de exclusão de aluno em server/student-identity/reconciliation/remove-v1.ts:49. Migration 0002_write_journal_v1.sql:31-39 cria a tabela com FK RESTRICT para write_operation_v1, :61 concede só SELECT,INSERT (sem DELETE). Snapshot: 1.039 linhas, 0 exclusões, idx_scan 0, seq_scan 12; write_operation_v1 345 linhas também sem exclusão.
`````

**Problema**

O método privado audit() (write-repository-v1.ts:87-98) insere uma linha em student_photos.write_audit_v1 em cada etapa do salvamento de foto: prepared/committed (:181), committed (:224), cleanup-* (:255) e complete (:280). Nenhuma tela, endpoint ou relatório lê essa tabela; os únicos SELECTs estão em tests/student-portal/admin/photo-write-1119.postgres.ts e photo-edit-guard-1119.postgres.ts. A 0002:31-39 cria a tabela com FK RESTRICT para write_operation_v1, e a :61 concede só SELECT,INSERT a gradebook_app, sem DELETE nem job de retenção. Em produção são 1.039 linhas sem nenhuma exclusão. É uma trilha append-only que só cresce, cerca de 3 linhas por foto salva. O estado útil da operação já fica em write_operation_v1.receipt (fase prepared/committed/complete), então a auditoria não acrescenta informação consultada por ninguém. Remover a tabela NÃO libera a exclusão de aluno lançado por engano: remove-v1.ts:46-50 também bloqueia por photo_family_v1, asset_delivery_v1, write_operation_v1 e recovery_audit_v1, e a família é criada ao abrir o editor (catalog-service-v1.ts:27-32).

**Correção necessária (passo a passo, linha a linha)**

Decidir com o responsável entre (a) remover, a opção mais simples, já que ninguém lê a tabela, e (b) dar prazo.
(a) Remover:
1. server/student-photos/write-repository-v1.ts: apagar o método audit() (:87-98) e as quatro chamadas (`await this.audit(tx, receipt, removing ? 'committed' : 'prepared');` :181, `await this.audit(tx, committed, 'committed');` :224, `await this.audit(tx, updated, 'cleanup-' + outcome, key);` :255 e `await this.audit(tx, completed, 'complete');` :280). Conferir se o import de PhotoWriteReceiptV1 continua usado.
2. server/student-identity/reconciliation/remove-v1.ts:49: remover `['student_photos.write_audit_v1', 'student_uid'],`.
3. Migration migrations/student-photos/00NN_drop_write_audit_v1.sql, com o próximo número livre e coordenada com outras retiradas em student-photos, aplicada DEPOIS do deploy porque o código atual insere na tabela: `BEGIN; SET LOCAL lock_timeout='5s'; DROP TABLE student_photos.write_audit_v1; COMMIT;`. A sequência write_audit_v1_id_seq é GENERATED ALWAYS e cai junto.
4. Testes: tests/student-portal/admin/photo-write-1119.postgres.ts (:220, :282, :309 e :319) e photo-edit-guard-1119.postgres.ts (:284, :296 e :374) passam a verificar a fase em write_operation_v1.receipt em vez dos eventos de auditoria.
(b) Prazo, sem criar serviço novo: uma migration que conceda `GRANT DELETE ON student_photos.write_audit_v1 TO gradebook_app` e uma policy FOR DELETE, mais uma exclusão limitada no mecanismo agendado já existente do banco (pg_cron, que já tem 3 jobs), por exemplo `DELETE FROM student_photos.write_audit_v1 WHERE id IN (SELECT id FROM student_photos.write_audit_v1 WHERE created_at < now() - interval '90 days' ORDER BY id LIMIT 500)`. Liberar a exclusão de aluno lançado por engano exige uma decisão separada sobre write_operation_v1 e photo_family_v1; não faz parte desta correção.
Validação: salvar, substituir e remover uma foto, conferindo que o fluxo prepared→committed→complete termina e que o retrato aparece no Portal; em (b), rodar o job e verificar a contagem restante.

**Ganho**

Elimina 1 INSERT por etapa de salvamento e uma tabela que só cresce; desbloqueia a exclusão de aluno lançado por engano que tenha foto.

**Risco / cuidados da correção**

Baixo; (a) perde um histórico que hoje ninguém lê — confirmar com o responsável.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C17** — student_photos.write_audit_v1 é só escrito (4 linhas por gravação), nunca lido e sem retenção ([`server/student-photos/write-repository-v1.ts:87-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-repository-v1.ts#L87-L98))

  Correção proposta por esse lote:

  Escolher uma das opções com o responsável. Trilha de quem alterou a foto de um menor pode ter valor de prestação de contas:
  A) Se a trilha não for necessária: apagar `audit()` (write-repository-v1.ts:87-98) e as 4 chamadas (linhas 181, 224, 255 e 280). Criar uma migration em migrations/student-photos/ que remove o GRANT INSERT e depois faz DROP TABLE student_photos.write_audit_v1 (antes, ajustar remove-v1.ts:49 para retirar a tabela da lista de remoção).
  B) Se for necessária: definir a retenção (por exemplo 12 meses) para write_audit_v1 e para as operações 'complete' de write_operation_v1, executada pela rotina de manutenção que já existe (não criar um serviço novo), e criar índice em write_audit_v1(request_id) se a limpeza for por operação. Registrar a decisão na documentação de fotos.
  Validação: tests/student-portal/admin/photo-write-1119.postgres.ts (o teste que conta eventos de auditoria, se existir, deve ser ajustado na opção A).

</details>

<details><summary>Notas da verificação</summary>

Verificador: O núcleo é real. write-repository-v1.ts:87-98 insere em write_audit_v1 a cada etapa (:181, :224, :255, :280). Não há SELECT dessa tabela em server/src/shared; só os testes leem. A 0002:61 concede apenas SELECT,INSERT, sem retenção, e o snapshot mostra 1.039 linhas, del 0 e idx_scan 0. A afirmação de que remover a tabela 'desbloqueia a exclusão de aluno lançado por engano que tenha foto', porém, é falsa. remove-v1.ts:46-50 também bloqueia por photo_family_v1, asset_delivery_v1, write_operation_v1 e recovery_audit_v1. A família é criada só de abrir o editor de foto (catalog-service-v1.ts:27-32 chama initialize), e write_operation_v1 nunca é apagada. Tirar só write_audit_v1 não muda nada para esse aluno. A opção (b) também apontava um 'job agendado existente do Centro' que não usa gradebook_app com permissão em student_photos. O crescimento é pequeno (cerca de 3 linhas por foto salva), e a severidade baixa é justa.

</details>

---

### BD-016 · BAIXA · Filtro de turma da Auditoria usa OR com scope_json e impede o índice subject_class (idx_scan=0); ramo includeEntities=false não é usado

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/queries-v1.ts:193-201`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L193-L201) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`migrations/student-portal/0016_audit_entities_v1.sql:49`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0016_audit_entities_v1.sql#L49)<br>[`src/features/student-portal-admin/audit/student-audit-v1.tsx:89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/audit/student-audit-v1.tsx#L89) |

**Evidência**

`````ts
queries-v1.ts:196-200:
  const inClass = query.includeEntities
    ? `e.subject_class_id=${classParam}::integer`
    : `EXISTS(SELECT 1 ${ACCOUNT_JOIN_V1} WHERE a.id=e.account_id AND b.class_id=${classParam}::integer)`;
  predicates.push(`((e.scope_json->>'kind'='class' AND e.scope_json->>'classId'=${classParam}::text) OR ${inClass})`);
Snapshot de produção: student_portal.audit_event.student_portal_audit_subject_class_idx_v1 (368 KB) com idx_scan=0. Migration 0016:38-39 já grava subject_class_id = classId para eventos de escopo 'class'. O ADM sempre envia includeEntities: true (student-audit-v1.tsx:89, audit-detail-v1.ts:113).
`````

**Problema**

Como um dos braços do OR (scope_json->>'kind') não tem índice, o PostgreSQL não consegue BitmapOr e faz seq scan em audit_event. O índice criado para esse filtro nunca é usado e só custa escrita em cada INSERT de auditoria. O ramo EXISTS (includeEntities ausente) não tem chamador no ADM.

**Correção necessária (passo a passo, linha a linha)**

Opção A (preferida, sem migration): como o trigger 0016 preenche subject_class_id tanto para eventos de conta quanto de turma, trocar 196-200 por
  predicates.push(`e.subject_class_id=${bind(query.scope.classId)}::integer`);
Ressalva: eventos anteriores à 0016 (sem backfill, documentado na própria migration) deixam de aparecer no filtro por turma até saírem da janela de 12 meses. Confirmar com o responsável. Se a ressalva não for aceitável, usar a opção B.
Opção B: manter o predicado e criar uma migration que apague o índice inútil (`DROP INDEX IF EXISTS student_portal.student_portal_audit_subject_class_idx_v1;`), atualizando migrations/student-portal/README.md e a baseline.
Em ambos os casos, o ramo `includeEntities ? ... : EXISTS(...)` pode ser simplificado. Torná-lo sempre ligado exige issue de contrato (admin-v1.ts includeEntities).
Validar: EXPLAIN (sem ANALYZE em produção) da consulta com escopo de turma deve mostrar Index Scan no índice; tests/student-portal/security/audit-entities-1102.test.ts e runtime/migrations.postgres.ts:2076.

**Ganho**

Leitura da auditoria por turma usando índice, ou remoção de 368 KB de índice sem uso e de custo de escrita em cada evento.

**Risco / cuidados da correção**

Opção A: muda o resultado para eventos antigos (pré-0016). Opção B: nenhum risco funcional.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei: queries-v1.ts:196-200 monta `((e.scope_json->>'kind'='class' AND e.scope_json->>'classId'=$n::text) OR <inClass>)`. Como um dos braços do OR não tem índice, o planner não usa student_portal_audit_subject_class_idx_v1 (0016:49), e o snapshot registra idx_scan=0 com 368 KB. O trigger da 0016 (linhas 38-39) grava subject_class_id = classId nos eventos de turma sem conta. O ADM sempre envia `includeEntities: true` (student-audit-v1.tsx:89), então o ramo EXISTS não é usado pela interface. A correção registra a ressalva da opção A (eventos anteriores à 0016 sem backfill) e oferece a opção B sem risco funcional. A tabela é pequena (cerca de 5,3 mil linhas), então o ganho é modesto, o que condiz com a severidade baixa.

</details>

---

### BD-017 · BAIXA · live_event_outbox_v1: eventos não entregues nunca são apagados e são retentados sem limite (117 mil UPDATEs para 9,7 mil eventos)

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/live/live-outbox-v1.ts:62-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-outbox-v1.ts#L62-L71) |
| Categoria | retencao-dados |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X1, C19 |
| Outros locais | [`server/student-portal/live/live-outbox-v1.ts:27-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-outbox-v1.ts#L27-L44)<br>[`server/student-portal/live/live-outbox-v1.ts:117-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-outbox-v1.ts#L117-L125)<br>[`migrations/student-portal/0011_live_event_outbox_v1.sql:5-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0011_live_event_outbox_v1.sql#L5-L37)<br>[`migrations/student-portal/0017_security_event_priority_v1.sql:1-3`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0017_security_event_priority_v1.sql#L1-L3)<br>[`server/student-portal/composition/scheduled-v1.ts:38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/scheduled-v1.ts#L38) |

**Evidência**

`````ts
live-outbox-v1.ts:62-71: a limpeza só apaga `WHERE delivered_at<statement_timestamp()-interval '7 days'`.
:27-44: cada reivindicação faz UPDATE (lease_token, lease_until, attempts=attempts+1), sem teto de tentativas no WHERE.
:117-125: uma falha reagenda com backoff de até 300 s, para sempre.
0011:5-37: attempts sem limite superior; o índice de pendentes cobre delivered_at IS NULL.
Snapshot: 2.233 vivas, 9.714 inserções, 117.251 UPDATEs (~12 por evento) e 7.481 exclusões. Já registrado como BUG-075 na auditoria de 25/11 (e ENX-002 sobre a falta de consumidor); reconfirmado.
`````

**Problema**

A limpeza da outbox só apaga eventos `WHERE delivered_at<statement_timestamp()-interval '7 days'` (live-outbox-v1.ts:64-67). Cada reivindicação faz UPDATE de lease_token, lease_until e attempts=attempts+1 sem teto no WHERE (:30-38). Cada falha reagenda com backoff de no máximo 300 s, indefinidamente (:117-125). Um evento que nunca é entregue, seja por destino indisponível ou por linha rejeitada na validação de eventFromRowV1 (:46-59), é reivindicado de novo a cada até 5 minutos: dois UPDATEs por tentativa, centenas por dia, e ele nunca sai da tabela. Além disso, qualquer falha no lote faz dispatchPortalLiveEventsV1 abortar os lotes seguintes daquela passagem (:197-198), o que atrasa os demais eventos quando há fila. Os eventos são só avisos de releitura. A 0017 (comentário em :1-3) registra que toda nova conexão reautoriza e não depende de reproduzir avisos antigos, então um aviso pendente há mais de um dia não tem valor. Snapshot: 2.233 linhas vivas, 9.714 inserções, 117.251 UPDATEs (~12 por evento, contra 2 numa entrega normal) e 7.481 exclusões.

**Correção necessária (passo a passo, linha a linha)**

1) live-outbox-v1.ts:64-67, na limpeza:
ANTES: WHERE delivered_at<statement_timestamp()-interval '7 days'
    ORDER BY delivered_at,id LIMIT 100
DEPOIS: WHERE delivered_at<statement_timestamp()-interval '7 days'
       OR (delivered_at IS NULL AND (lease_until IS NULL OR lease_until<statement_timestamp())
           AND (attempts>=20 OR occurred_at<statement_timestamp()-interval '1 day'))
    ORDER BY id LIMIT 100
O ORDER BY delivered_at atual põe os nulos por último.
2) live-outbox-v1.ts:31-33, na reivindicação: acrescentar `AND attempts<20`, para parar de tentar um evento preso antes da próxima limpeza (a cada 10 min, scheduled-v1.ts:38). O ramo 'deferred' (:126-133) já devolve a tentativa e não é afetado.
3) Saúde (server/student-portal/observability/maintenance-health-v1.ts:50-60): acrescentar `AND attempts<20` em live_backlog (:50-52) e em oldest_live_due_ms (:57-60). Sem isso, um evento que atingiu o teto aciona 'attention' (:28) até a limpeza remover. live_pending e live_retrying (:53-56) podem continuar contando, porque são só informativos.
4) Sem migration: student_portal_app já tem UPDATE e DELETE (0011:99). A tabela é pequena; um índice parcial em (occurred_at) WHERE delivered_at IS NULL só se justificaria se ela crescer.
5) Testes: tests/student-portal/persistence/live-outbox-v1.test.ts e tests/student-portal/runtime/live-delivery-839.postgres.ts devem cobrir três casos: um evento pendente com occurred_at de 2 dias some na limpeza; um com attempts=20 não é reivindicado e some na limpeza; um entregue há 3 dias permanece. Em tests/student-portal/observability/maintenance-health-v1.test.ts, um evento com attempts=20 e next_attempt_at antigo não deve marcar live_backlog.
Validação: depois da publicação, `SELECT count(*) FROM student_portal.live_event_outbox_v1 WHERE delivered_at IS NULL AND occurred_at<now()-interval '1 day'` chega a 0, e n_tup_upd passa a crescer em proporção às inserções. Rodar npm run verify.

**Ganho**

A outbox passa a ter tamanho e escrita limitados, sem retentativas eternas de notificações sem valor.

**Risco / cuidados da correção**

Baixo: um aviso perdido só atrasa uma releitura, que a reconexão já cobre. Se o destino ficar fora do ar por mais de um dia, os avisos antigos são descartados, o que é intencional.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C19** — Outbox ao vivo sem limite de tentativas nem descarte: um evento rejeitado é retentado para sempre e linhas não entregues nunca são apagadas ([`server/student-portal/live/live-outbox-v1.ts:62-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-outbox-v1.ts#L62-L125))

  Correção proposta por esse lote:

  1) live-outbox-v1.ts:62-71, inclua pendências velhas na retenção. ANTES: `WHERE delivered_at<statement_timestamp()-interval '7 days'`. DEPOIS: `WHERE (delivered_at<statement_timestamp()-interval '7 days') OR (delivered_at IS NULL AND occurred_at<statement_timestamp()-interval '1 day' AND (lease_until IS NULL OR lease_until<statement_timestamp()))`. O índice parcial `student_portal_live_event_pending_v1` já cobre as pendentes; a tabela é pequena. 2) live-outbox-v1.ts:117-125, no UPDATE de `failed`, pare de reagendar depois de N tentativas (por exemplo, 12): `next_attempt_at=CASE WHEN attempts>=12 THEN 'infinity'::timestamptz ELSE statement_timestamp()+make_interval(...) END` (a limpeza do item 1 remove depois). 3) live-outbox-v1.ts:20 e 46-58, alinhe o contrato ao banco sem perder o aviso: quando `student_ids.length > 1000`, publique como difusão (`studentIds: []`, que em `matches()` já significa todos). Isso é seguro para reautorização. Por exemplo: `student_ids: z.array(...).transform((ids) => (ids.length > 1000 ? [] : ids))`. 4) Testes: em tests/student-portal (testes de outbox postgres/workerd existentes), acrescente uma linha com 1001 ids que deve ser entregue como difusão e uma pendência com occurred_at de 2 dias que deve ser apagada pela limpeza. Validação: `npm run verify`. Depois do deploy, acompanhe `live_retrying` no painel de saúde e a razão upd/ins da tabela.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O comportamento procede: a limpeza só apaga entregues há mais de 7 dias (live-outbox-v1.ts:62-71), e a reivindicação (:27-44) e o backoff de até 300 s (:117-125) não têm teto, o que dá até ~576 UPDATEs por dia por evento preso. A correção, porém, esquece a saúde: um evento com attempts>=20 deixa de ser reivindicado e fica com next_attempt_at no passado. Com isso, live_backlog (maintenance-health-v1.ts:50-52) fica verdadeiro depois de 5 minutos e o status vira 'attention' (:28) até a limpeza. A limpeza também deve remover esses eventos imediatamente, não só após um dia. Vale ainda registrar que um evento que sempre falha aborta o despacho depois do primeiro lote (:197-198), atrasando os demais quando há fila.

</details>

---

### BD-018 · BAIXA · student_portal.session sem retenção: sessões expiradas nunca são apagadas

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/maintenance/retention-v1.ts:4-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L4-L32) |
| Categoria | retencao-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C04, C19, X4, X1 |
| Outros locais | [`server/student-portal/maintenance/retention-v1.ts:8-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L8-L32)<br>[`server/student-portal/admin/sessions-read-v2.ts:174-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/sessions-read-v2.ts#L174-L180)<br>[`migrations/student-portal/0002_policy_publication_revision_v1.sql:143-166`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0002_policy_publication_revision_v1.sql#L143-L166)<br>[`migrations/student-portal/0014_year_reset_full_cleanup_v1.sql:148-149`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0014_year_reset_full_cleanup_v1.sql#L148-L149) |

**Evidência**

`````ts
0001:127-142 cria `student_portal.session` (token_hash, expires_at, revoked_at, persistent) e o índice `student_portal_session_expiry_idx_v1 ON student_portal.session(expires_at) WHERE revoked_at IS NULL`, preparado para limpeza. A retenção agendada (server/student-portal/maintenance/retention-v1.ts:8-32) limpa audit_event (12 meses), operation_receipt, auth_challenge, link_close_preview, year_reset_preview_proof e publication_job, mas não tem nenhuma família para session. `grep 'DELETE FROM student_portal.session'` não acha nada no código. Snapshot: 1.724 linhas, ins 1.724, del 0. Na leitura do ADM, a contagem de revogáveis inclui sessões já expiradas (server/student-portal/admin/sessions-read-v2.ts:176 `count(ss.id) FILTER (WHERE ss.revoked_at IS NULL)`), e o histórico varre janelas de 500 linhas (sessions-read-v2.ts:190). student_portal.revision_event (0002:143-166) também só é apagada no reset anual (0014:148-149), embora as únicas leituras sejam o teste de idempotência por event_id (0006:33-35) e a captura incremental, que só lê eventos posteriores ao head (0010:88-92).
`````

**Problema**

Cada autenticação cria uma linha em student_portal.session (0001:127-142: token_hash, expires_at, revoked_at, persistent, created_at), e nada a remove, exceto o CASCADE quando a conta é apagada. A limpeza agendada do Portal (cleanupPortalV1, chamada em server/student-portal/composition/scheduled-v1.ts:39) cuida de audit_event (12 meses), operation_receipt, auth_challenge, link_close_preview, year_reset_preview_proof e publication_job, mas não tem família para session. O grep não encontra `DELETE FROM student_portal.session` no código. Snapshot: 1.724 linhas, 1.724 inserções e 0 deleções. A tabela cresce sem limite de um ano para o outro e guarda metadados de acesso dos alunos (hash do token e horários) depois de qualquer utilidade, sem a regra de 12 meses que já vale para a auditoria (que registra os mesmos logins). O student_portal_app já tem DELETE na tabela (0001:176-184) e a RLS da 0015 cobre a tabela. Observação: a contagem de 'revogáveis' do ADM inclui sessões já expiradas (server/student-portal/admin/sessions-read-v2.ts:176, `count(ss.id) FILTER (WHERE ss.revoked_at IS NULL)`). Isso é um problema separado, que esta retenção não corrige.

**Correção necessária (passo a passo, linha a linha)**

1) Em server/student-portal/maintenance/retention-v1.ts, acrescentar ao objeto `statements` (linhas 8-32) a família
`sessions: `WITH expired AS (SELECT id FROM student_portal.session
      WHERE expires_at<=statement_timestamp()-interval '12 months' ORDER BY expires_at,id LIMIT $1 FOR UPDATE SKIP LOCKED)
      DELETE FROM student_portal.session s USING expired e WHERE s.id=e.id RETURNING 1`,`
O critério usa só expires_at: uma sessão expirada está morta para a autenticação, revogada ou não, e o critério nunca apaga uma sessão ainda válida, qualquer que seja o TTL. Com poucos milhares de linhas, a varredura sem índice dedicado é barata (o índice student_portal_session_expiry_idx_v1 é parcial, WHERE revoked_at IS NULL). O tipo de retorno (Record<keyof typeof statements, number>) passa a incluir a chave automaticamente. Não é preciso migration.
2) Atualizar o comentário de retention-v1.ts:4-5 (`No account, revocation or revision-ledger deletion.`) para deixar explícito que sessões expiradas há mais de 12 meses são removidas, sem tocar em contas nem no ledger de revisões.
3) NÃO incluir student_portal.revision_event: o papel só tem SELECT e INSERT (0002:234), a deleção do ledger está excluída por desenho, e a família falharia com permission denied, marcando a limpeza agendada como falhada (scheduled-v1.ts:36-45).
4) Testes: em tests/student-portal/security/audit-retention-v1.test.ts, acrescentar um caso com uma sessão expirada há 13 meses (removida), uma expirada há 1 mês (mantida) e uma revogada recentemente com expires_at futuro (mantida). Ajustar as expectativas de chaves e contagens em tests/student-portal/runtime/migrations.postgres.ts:2255-2260 e tests/student-portal/admin/admin-v1.test.ts:847, se compararem o conjunto de famílias.
5) Separadamente (outro lote): avaliar se sessions-read-v2.ts:176 deve contar como revogáveis só as sessões com `expires_at > now`.
6) Validar com npm run verify e, em produção, com n_tup_del de student_portal.session depois das execuções agendadas a partir do 13º mês.

**Ganho**

Crescimento limitado da tabela de sessões, histórico do ADM sem lixo e retenção de dados de acesso coerente com a auditoria (12 meses).

**Risco / cuidados da correção**

Baixo: só remove sessões expiradas ou revogadas há mais de 12 meses. As funções de frequência (attendance 0003/0008/0012/0020) só aceitam sessões ativas.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C19** — Sessões do Portal nunca são apagadas: a retenção cobre auditoria, desafios e recibos, mas não student_portal.session ([`server/student-portal/maintenance/retention-v1.ts:4-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L4-L32))

  Correção proposta por esse lote:

  1) server/student-portal/maintenance/retention-v1.ts:8-32: acrescente a família `sessions: \`WITH expired AS (SELECT id FROM student_portal.session WHERE expires_at<=statement_timestamp()-interval '12 months' ORDER BY expires_at,id LIMIT $1 FOR UPDATE SKIP LOCKED) DELETE FROM student_portal.session a USING expired e WHERE a.id=e.id RETURNING 1\``. Ela inclui sessões revogadas cujo prazo terminou há mais de 12 meses. Depois de vencida, a revogação não altera nenhuma decisão de acesso, e o registro da revogação fica em audit_event ('session-revoked'), com a mesma retenção de 12 meses. Nenhuma FK aponta para student_portal.session (0001:127-138; só session→account ON DELETE CASCADE), e as funções de attendance só a leem por id. O papel student_portal_app já tem DELETE (0001:176-184) e a política RLS FOR ALL (0015:74).
  2) Reescreva o comentário das linhas 4-5 ('No account, revocation or revision-ledger deletion') para: 'Sem exclusão de contas nem do ledger de revisões; sessões, inclusive revogadas, saem 12 meses depois do vencimento.' Isso muda uma regra explícita do módulo: registre a decisão na issue.
  3) Corrija docs/student-portal/ATOMIC_PUBLICATION_V2.md:25 e documente a política (12 meses após expires_at) junto à da auditoria.
  4) Índice: student_portal_session_expiry_idx_v1 é parcial (WHERE revoked_at IS NULL, 0001:141-142) e não cobre as revogadas. Com o volume atual, não é necessário. Se crescer, crie numa migration um índice em session(expires_at,id).
  5) Testes: em tests/student-portal/security/audit-retention-v1.test.ts, uma sessão com expires_at de 13 meses atrás (revogada ou não) deve ser removida, e uma de 11 meses deve permanecer. tests/student-portal/runtime/migrations.postgres.ts:2255-2256 continua válido, porque todas as famílias respeitam o limite.
  Validação: npm run verify. Depois do deploy, n_tup_del de student_portal.session passa a ficar acima de 0 quando houver sessões vencidas há mais de 12 meses.
- **X4** — Sessões do Portal encerradas nunca são apagadas (sem regra de retenção) ([`server/student-portal/maintenance/retention-v1.ts:4-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L4-L32))

  Correção proposta por esse lote:

  1) Registrar na issue a proposta de prazo (por exemplo 90 dias após o fim da sessão, igual ao prazo de IP bruto em retention-v1.ts:10) e obter a concordância do responsável, porque isso revê o comentário 4-5.
  2) server/student-portal/maintenance/retention-v1.ts: acrescentar ao objeto statements, depois de challenges (linha 21):
  ```ts
  sessions: `WITH expired AS (SELECT id FROM student_portal.session
    WHERE COALESCE(revoked_at,expires_at)<=statement_timestamp()-interval '90 days'
    ORDER BY COALESCE(revoked_at,expires_at),id LIMIT $1 FOR UPDATE SKIP LOCKED)
    DELETE FROM student_portal.session s USING expired e WHERE s.id=e.id RETURNING 1`,
  ```
  Atualizar o comentário 4-5 para: 'Sem exclusão de contas nem do ledger de revisões; sessões encerradas há mais de 90 dias são apagadas'. O retorno ganha a chave sessions automaticamente (linhas 33-44).
  3) Chamadores: composition/scheduled-v1.ts:39 só repassa o resultado, sem mudança. tests/student-portal/runtime/migrations.postgres.ts:2255-2256 usa Object.values e continua válido. tests/student-portal/security/audit-retention-v1.test.ts:120-130 lê só rawIp/audit e continua válido.
  4) Teste novo em tests/student-portal/security/audit-retention-v1.test.ts (ou no teste de manutenção): sessão revogada há 91 dias (apagada), sessão expirada há 91 dias sem revogação (apagada), sessão encerrada há 10 dias (mantida) e sessão ativa (mantida), conferindo `result.sessions`.
  5) Atualizar server/student-portal/observability/OPERATIONS_V1.md:41 para listar a família de sessões.
  6) Validação: depois de alguns ciclos, `SELECT count(*) FROM student_portal.session WHERE COALESCE(revoked_at,expires_at) < now()-interval '90 days'` tende a 0.
- **X1** — student_portal.session sem retenção: sessões expiradas ou revogadas nunca são apagadas (1.724 linhas, 0 exclusões) ([`server/student-portal/maintenance/retention-v1.ts:6-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L6-L32))

  Correção proposta por esse lote:

  1) Decisão do responsável sobre o prazo (proposta: 90 dias depois da expiração ou revogação, coerente com o IP).
  2) retention-v1.ts:8-32: acrescentar a família
    sessions: `WITH expired AS (SELECT id FROM student_portal.session
        WHERE (revoked_at IS NOT NULL AND revoked_at<=statement_timestamp()-interval '90 days')
           OR expires_at<=statement_timestamp()-interval '90 days'
        ORDER BY expires_at,id LIMIT $1 FOR UPDATE SKIP LOCKED)
        DELETE FROM student_portal.session s USING expired e WHERE s.id=e.id RETURNING 1`,
    student_portal_app já tem DELETE (0001:176-184); sem migration. O agendamento existe (scheduled-v1.ts:39, a cada 10 min).
  3) Atualizar o comentário de :4-5 e OPERATIONS_V1.md:41 (incluir sessões na limpeza).
  4) Testes: tests/student-portal/security/audit-retention-v1.test.ts e tests/student-portal/admin/admin-v1.test.ts (o objeto de retorno ganha a chave sessions); em tests/student-portal/runtime/migrations.postgres.ts, uma sessão expirada há 91 dias some e uma válida fica.
  Validação: `SELECT min(expires_at) FROM student_portal.session WHERE revoked_at IS NULL` respeita o prazo depois de algumas passagens; npm run verify.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O problema é real: student_portal.session não tem nenhuma família em retention-v1.ts:8-32, não existe DELETE no código, e o snapshot mostra 1.724 inserções e 0 deleções. Mas o problema e o ganho estavam exagerados, e a parte opcional estava errada. (1) Uma retenção de 12 meses não remove nada dentro do ano letivo corrente. Ela não melhora o histórico do ADM nem a contagem de 'revogáveis' (sessions-read-v2.ts:176), que é outro problema. (2) O critério COALESCE(revoked_at,expires_at) poderia apagar uma sessão revogada ainda não expirada. Usar só expires_at é mais simples e seguro. (3) O passo opcional de revision_event falharia: o student_portal_app só tem SELECT e INSERT nessa tabela (0002:234), e o comentário de retention-v1.ts:4-5 exclui por desenho a deleção do ledger de revisões. A falha marcaria a limpeza agendada como falhada (scheduled-v1.ts:36-45).

</details>

---

### BD-019 · BAIXA · firstObservedAt, lastObservedAt e observations da Auditoria são sempre constantes (DELETE+INSERT) e nenhuma tela os lê

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:89-97`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L89-L97) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C21 |
| Outros locais | [`functions/api/gradebook/import-diagnostics.ts:89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts#L89)<br>[`functions/api/gradebook/import-diagnostics.ts:112`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts#L112)<br>[`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:207`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L207)<br>[`migrations/gradebook-simplified/0002_import_diagnostics_audit_v1.sql:22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0002_import_diagnostics_audit_v1.sql#L22)<br>[`src/adm-preview/audit-preview-v1.ts:146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/audit-preview-v1.ts#L146) |

**Evidência**

`````ts
89: export interface GradebookImportDiagnosticsAuditRecordV1 extends GradebookImportDiagnosticAuditItemV1 {
...
94:   readonly firstObservedAt: string;
95:   readonly lastObservedAt: string;
96:   readonly observations: number;

Migration 0002: primeiro_em/ultimo_em TIMESTAMPTZ NOT NULL DEFAULT now(), ocorrencias INTEGER NOT NULL DEFAULT 1.
Nenhum UPDATE em gradebook.importacao_diagnostico no código (grep vazio). O escritor apaga e reinsere: import-diagnostics-snapshot-v1.ts:207 (DELETE) e :219 (INSERT sem primeiro_em/ultimo_em/ocorrencias).
Produção: importacao_diagnostico ins 62161 / del 62160.
Leitura: functions/api/gradebook/import-diagnostics.ts:89-92 (firstObservedAt/lastObservedAt/observations). Nenhum uso em src/features/gradebook/audit-workspace (grep vazio); só src/adm-preview/audit-preview-v1.ts:146-148 preenche valores fictícios.
`````

**Problema**

O contrato de leitura (linhas 94-96) promete histórico de observação: primeira vez vista, última vez vista e número de ocorrências. Ele valida esses campos em isAuditRecord (linhas 222-224). Porém o escritor apaga e reinsere a fotografia da fonte (import-diagnostics-snapshot-v1.ts:206-231) sem informar essas colunas, e uma fotografia igual não reescreve nada (linha 169). Resultado: `ocorrencias` é sempre 1, e `primeiro_em` = `ultimo_em` = instante da última mudança da fonte. Não há UPDATE dessas colunas no código atual. A Pages Function lê e envia os três campos (functions/api/gradebook/import-diagnostics.ts:90-92 e 112), mas nenhum componente em src/features/gradebook/audit-workspace os usa. Só src/adm-preview/audit-preview-v1.ts:146-148 preenche valores fictícios. `ultimo_em` continua necessário para o DISTINCT ON e para a ordenação da listagem (import-diagnostics.ts:118 e 123).

**Correção necessária (passo a passo, linha a linha)**

1) shared/gradebook-contracts/imports/import-diagnostics-v1.ts:94-96: remova `firstObservedAt`, `lastObservedAt` e `observations` da interface. Nas linhas 222-224, remova as duas verificações de isAuditRecord:
  if (!stringWithin(value.firstObservedAt, 64) || !stringWithin(value.lastObservedAt, 64)) return false;
  if (!safeIntegerWithin(value.observations, 1, Number.MAX_SAFE_INTEGER)) return false;
2) functions/api/gradebook/import-diagnostics.ts:90-92: remova as três propriedades de auditRecord. Na linha 112, tire `d.primeiro_em,d.ultimo_em,d.ocorrencias` da lista do SELECT externo. O `ORDER BY x.ultimo_em` interno (linha 118) e o `ORDER BY d.ultimo_em` externo (linha 123) continuam válidos, porque o PostgreSQL ordena por coluna da subconsulta mesmo fora da lista.
3) src/adm-preview/audit-preview-v1.ts:146-148: remova os valores fictícios.
4) Testes: remova os campos das fixtures de tests/gradebook/audit-workspace-ui/relational-current-audit-refresh-v2.test.tsx.
5) Ordem de publicação: ou entregue em dois PRs (primeiro deixar os três campos opcionais em isAuditRecord e publicar; depois parar de enviá-los), ou aceite que uma aba aberta com o bundle anterior mostre a Auditoria indisponível até recarregar.
6) Opcional, na mesma issue [BN][CONTRATO]: uma migration que remove `primeiro_em`, `ocorrencias` e a constraint importacao_diagnostico_ocorrencias_ck, mantendo `ultimo_em`. Nesse caso, simplifique a subtração jsonb em import-diagnostics-snapshot-v1.ts:155 (`-'primeiro_em'-'ocorrencias'`), ajuste tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts:144 e 439 e confira se server/gradebook/recovery/current-gradebook-schema-v1.ts e scripts/ci/gradebook-postgres-gate-v1.ts verificam colunas.
7) Validar com `npx vitest run tests/gradebook/audit-workspace-ui tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts` e com `npm run verify`.

**Ganho**

Contrato honesto, sem campos de histórico falsos. Menos validação e tráfego na listagem da Auditoria. Opcionalmente, duas colunas a menos.

**Risco / cuidados da correção**

Baixo para o contrato. Médio se incluir a migration, que mexe em catálogo e gate de CI.

<details><summary>Notas da verificação</summary>

Verificador: É real. O escritor faz DELETE+INSERT sem preencher primeiro_em, ultimo_em e ocorrencias (import-diagnostics-snapshot-v1.ts:206-231), e uma fotografia igual não reescreve nada (linha 169). Portanto ocorrencias é sempre 1 e primeiro_em = ultimo_em = instante da última mudança. O contador upd=4704 do snapshot do banco vem de código anterior: não há UPDATE no código atual. Nenhuma tela lê os três campos; só o preview fictício e um teste. Há dois ajustes na correção. (1) Falta o teste tests/gradebook/audit-workspace-ui/relational-current-audit-refresh-v2.test.tsx, que usa os campos. (2) Falta a ordem de publicação: uma aba do ADM aberta com o bundle antigo valida com o isAuditRecord antigo e passaria a ver a Auditoria como 'unavailable' até recarregar. Também cabe registrar que ultimo_em continua necessário (linhas 118 e 123).

</details>

---

### BD-020 · INFO · Extensões uuid-ossp e pgcrypto sem nenhum uso em SQL ou código; papel cli_login_postgres não referenciado no repositório

| Campo | Valor |
|---|---|
| Local | [`docs/infra/supabase-current-baseline-v1/snapshot.json:17687-17691`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1/snapshot.json#L17687-L17691) |
| Categoria | banco-dados |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | X2 |
| Outros locais | [`docs/infra/supabase-current-baseline-v1/README.md:25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1/README.md#L25) |

**Evidência**

`````json
snapshot.json:17687-17691: `"extname": "uuid-ossp", "extversion": "1.1", "schema_name": "extensions"`.
Grep 'uuid_generate_v|uuid-ossp|uuid_nil|uuid_ns_' fora da documentação: nenhum uso. Todas as migrations e o código usam gen_random_uuid(), nativo do PG13+ (ex.: service-v2.ts:818, 0001:10).
Grep 'digest(|crypt(|gen_salt(|hmac(|gen_random_bytes(|pgp_sym' em migrations: nenhum. Os hashes SQL usam sha256() do núcleo (student-photos 0003:37, 0004:40).
db-snapshot: 'cli_login_postgres (login, sem limites — papel temporário criado pelo Supabase CLI)'. Grep 'cli_login_postgres' no repositório: nenhuma ocorrência.
`````

**Problema**

uuid-ossp e pgcrypto são instaladas por padrão pelo Supabase no schema extensions. O Ecossistema não as usa, mas removê-las sem conferir dependências pode afetar objetos gerenciados pelo Supabase, e o ganho é praticamente nulo. O papel cli_login_postgres é criado pelo Supabase CLI para sessões de linha de comando e não faz parte do desenho do sistema. Se tiver senha sem validade, é uma credencial de login a mais, com privilégios de postgres, fora do controle do repositório.

**Correção necessária (passo a passo, linha a linha)**

1) Extensões: não remover sem antes verificar, com leitura, `SELECT classid::regclass,objid,deptype FROM pg_depend WHERE refobjid=(SELECT oid FROM pg_extension WHERE extname='uuid-ossp') AND deptype<>'e';` (o mesmo para pgcrypto). Só com resultado vazio e autorização do responsável: `DROP EXTENSION "uuid-ossp";` (fora do escopo de mudança automática: recurso Supabase).
2) cli_login_postgres: verificar com leitura `SELECT rolname,rolcanlogin,rolvaliduntil,rolconnlimit FROM pg_roles WHERE rolname='cli_login_postgres';` e `SELECT r.rolname FROM pg_auth_members m JOIN pg_roles r ON r.oid=m.roleid WHERE m.member=(SELECT oid FROM pg_roles WHERE rolname='cli_login_postgres');`. Se rolvaliduntil for nulo ou estiver no futuro sem uso planejado, o responsável decide se aplica `ALTER ROLE cli_login_postgres VALID UNTIL 'now';`. O AGENTS.md proíbe alterar papéis e credenciais sem autorização explícita.

**Ganho**

Inventário fechado: nenhum código depende dessas extensões, e o papel temporário fica conferido.

**Risco / cuidados da correção**

Nenhum para as consultas. Remover a extensão ou mexer no papel exige autorização e conferência de dependências.

<details><summary>Notas da verificação</summary>

Verificador: Conferido. snapshot.json:17687-17691 registra uuid-ossp, e :17673 registra pgcrypto, ambos no schema extensions. Grep em migrations, server, functions, workers, shared e scripts não acha nenhum uso de uuid_generate_v*, gen_random_bytes, crypt(, hmac(, pgp_sym, digest( nem referência a extensions.. O código usa gen_random_uuid() e sha256() nativos. cli_login_postgres não aparece em nenhum arquivo do repositório. A recomendação respeita o AGENTS.md: só consultas de leitura, e qualquer DROP EXTENSION ou ALTER ROLE fica para decisão explícita do responsável. Severidade info adequada, e o próprio achado reconhece que o ganho de remover as extensões é praticamente nulo.

</details>

---

### BD-021 · INFO · pg_cron: o job 3 chama prune_superseded_evidence_v2() corretamente (parâmetros com DEFAULT) e o job 2 só limpa o histórico de jobs listados por nome

| Campo | Valor |
|---|---|
| Local | [`migrations/collector/0010_daily_evidence_pruning_v2.sql:8-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0010_daily_evidence_pruning_v2.sql#L8-L27) |
| Categoria | banco-dados |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | X2 |
| Outros locais | [`migrations/attendance/0028_evidence_check_stored_absences_v2.sql:12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0028_evidence_check_stored_absences_v2.sql#L12)<br>[`migrations/collector/0008_cron_history_retention_v2.sql:6-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0008_cron_history_retention_v2.sql#L6-L18) |

**Evidência**

`````sql
0010:11: `$task$ SELECT attendance.prune_superseded_evidence_v2(); $task$`.
Versão vigente, 0028:12: `CREATE OR REPLACE FUNCTION attendance.prune_superseded_evidence_v2(p_dry_run boolean DEFAULT false, p_note text DEFAULT NULL)`. A versão sem argumentos foi removida na 0009:62 (`DROP FUNCTION attendance.prune_superseded_evidence_v2();`), e os testes chamam assim (tests/attendance/postgres-v2.test.ts:745, :899).
0010:20-22 (job 2): `WHERE j.jobname IN ('collector-frequency-retention-v2','collector-frequency-cron-history-v2','attendance-evidence-pruning-v2') AND d.end_time<clock_timestamp()-interval '7 days'`. Snapshot: só esses 3 jobs existem; job_run_details com 686 linhas (≈ 96 execuções/dia × 7 + 14), estável.
`````

**Problema**

Não há defeito. A chamada sem argumentos resolve para (false, NULL), ou seja, poda real sem nota, como pretendido. O job 2 cobre hoje todos os jobs. O único risco é futuro: qualquer novo job pg_cron (por exemplo, de retenção, que outros achados sugerem) não terá o histórico limpo se não for acrescentado à lista do job 2, e cron.job_run_details voltaria a crescer sem limite.

**Correção necessária (passo a passo, linha a linha)**

Nenhuma ação agora. Quando uma migration criar outro job pg_cron, ela deve reagendar 'collector-frequency-cron-history-v2' com o novo nome em `j.jobname IN (...)`, como já fez a 0010:13-27. A alternativa é trocar o filtro por `j.jobname LIKE ANY (ARRAY['collector-%','attendance-%', ...])`. Validar com leitura: `SELECT j.jobname,count(*) FROM cron.job_run_details d JOIN cron.job j USING(jobid) GROUP BY 1;`.

**Ganho**

Evita uma correção desnecessária no job 3 e deixa registrado o ponto exato a atualizar quando surgir um job novo.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Conferido. 0010:11 agenda `SELECT attendance.prune_superseded_evidence_v2();`. A versão vigente (0028:12) tem os dois parâmetros com DEFAULT, e a versão sem argumentos foi removida em 0009:62. Os testes chamam sem argumentos (postgres-v2.test.ts:899). O job 2 (0010:13-27) filtra os três jobs por nome, e o snapshot confirma que só esses três existem (686 linhas ≈ 96×7 + 7 + 7). O escopo por nome é deliberado (0008:3, 'do not touch other applications'), e a 0010 já mostrou o padrão de atualizar a lista ao criar um job. É uma observação informativa correta, que evita uma 'correção' indevida no job 3. Severidade info adequada.

</details>

---

### BD-022 · INFO · Retenção de collector_auth.challenges limitada a 500 linhas a cada 15 minutos (48 mil por dia); hoje sem acúmulo, mas a margem depende do número de coletores

| Campo | Valor |
|---|---|
| Local | [`migrations/collector/0016_scheduled_retention_session_v2.sql:38-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0016_scheduled_retention_session_v2.sql#L38-L43) |
| Categoria | retencao-dados |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C03 |
| Outros locais | [`server/collector/runtime-v1.ts:116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/runtime-v1.ts#L116)<br>[`server/collector/pairing-store-v1.ts:231-238`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/pairing-store-v1.ts#L231-L238)<br>[`migrations/collector/0005_retention_v2.sql:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0005_retention_v2.sql#L5) |

**Evidência**

`````sql
0016:38-43: `challenge_cleanup AS ( DELETE FROM collector_auth.challenges WHERE ctid IN ( SELECT ctid FROM collector_auth.challenges WHERE expires_at<now()-interval '1 hour' ORDER BY expires_at LIMIT 500) RETURNING 1 )`, agendado em `'*/15 * * * *'` (0016:10). O servidor só limpa em rotas de pareamento (runtime-v1.ts:116 `if (options.pairingRoute === true) await pairings.purgeFinished();`, também com LIMIT 500). Cada payload de frequência gera um desafio novo (access-service-v1.ts: authorizeFrequency → store.challenge → consumeAndAuthorize). Produção: `collector_auth.challenges: 0 vivas / ins 1.23M / del 1.23M`, `collector_auth.devices: 5`. runtime-v1.ts:71-72 fala em '~31 thousand times a day for two computers'.
`````

**Problema**

O job collector-frequency-retention-v2 apaga no máximo 500 desafios expirados há mais de uma hora por execução (0016:38-43, agendado '*/15 * * * *' na l.10), um teto de 48.000 por dia. O runtime só limpa nas rotas de pareamento (runtime-v1.ts:116 → pairing-store-v1.ts:231-233, também LIMIT 500). Cada ciclo de frequência grava um desafio (access-service-v1.ts:133-155, saveChallenge). Pelo comentário de runtime-v1.ts:71-72 (cerca de 31 mil requisições por dia com dois computadores, metade delas pedidos de desafio), a estimativa é de 7 a 8 mil desafios por computador por dia. Há 5 dispositivos registrados, e com uns 6 computadores operando juntos, ou com um coletor em laço de erro, a entrada passaria do teto. Só nesse caso as linhas expiradas se acumulariam, a uma taxa igual ao excesso. Hoje não há acúmulo: o snapshot de 25/11 mostra 0 linhas vivas, com 1,23 milhão de inserções e de remoções. É observação de capacidade, sem falha atual.

**Correção necessária (passo a passo, linha a linha)**

Opção mínima, sem código: monitorar com `SELECT count(*) FROM collector_auth.challenges WHERE expires_at < now() - interval '2 hours'`, que deve ficar em 0, e ampliar o lote só se surgir acúmulo.
Opção preventiva: criar uma migration do coletor que reagende o mesmo job pelo nome (padrão de 0013 e 0016), copiando a 0016 inteira e mudando só o lote dos desafios. ANTES (0016:41-42):
```
      WHERE expires_at<now()-interval '1 hour'
      ORDER BY expires_at LIMIT 500) RETURNING 1
```
DEPOIS:
```
      WHERE expires_at<now()-interval '1 hour'
      ORDER BY expires_at LIMIT 5000) RETURNING 1
```
A busca usa o índice challenges_expiry_v2 (0005:5), então 5.000 linhas estreitas custam milissegundos.
Obrigatório:
(a) incluir o novo arquivo na lista de exclusão de tests/attendance/native-stack-v2.integration.test.ts:150-156, junto de 0007/0008/0010/0013/0016, porque o banco nativo de teste não tem pg_cron;
(b) combinar com os outros achados que mexem no mesmo job (estados 'confirmed'/'exchanging' na l.15 e retirada por requisição) num único reagendamento, e combinar a numeração (há três propostas de 0019 no coletor).
Validação: no PGlite, inserir 6.000 desafios sintéticos expirados há 2 horas, executar só a CTE challenge_cleanup extraída do texto do job e conferir que restam 1.000. Em produção, acompanhar a duração em cron.job_run_details e a contagem acima.

**Ganho**

A retenção dos desafios acompanha o crescimento do número de coletores sem acúmulo nem inchaço da tabela.

**Risco / cuidados da correção**

Baixo. Mesmo job, mesma regra, só muda o lote.

<details><summary>Notas da verificação</summary>

Verificador: O teto existe: LIMIT 500 por execução a cada 15 minutos, cerca de 48 mil desafios por dia. Mas produção não mostra acúmulo (collector_auth.challenges com 0 linhas vivas), e o volume diário de desafios não é conhecido: a conta parte do comentário sobre requisições (runtime-v1.ts:71-72), não sobre desafios, e a data do reset de estatísticas é desconhecida. É uma margem de capacidade, não uma falha atual, por isso a severidade vai para info. A correção também precisava dizer que uma migration com cron.schedule tem de entrar na lista de exclusão de tests/attendance/native-stack-v2.integration.test.ts:150-156 (o banco de teste não tem pg_cron) e combinar numeração e reagendamento com os outros achados do coletor.

</details>

---

### BD-023 · INFO · Contadores 'quentes' do snapshot (incident_v2, collector_auth) são em grande parte históricos ou esperados: não criar índices nem reescrever escritas já protegidas

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:1873-1923`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1873-L1923) |
| Categoria | banco-dados |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | X2 |
| Outros locais | [`server/collector/runtime-v1.ts:71-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/runtime-v1.ts#L71-L116)<br>[`server/collector/pairing-store-v1.ts:209-239`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/pairing-store-v1.ts#L209-L239)<br>[`migrations/collector/0005_retention_v2.sql:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0005_retention_v2.sql#L5)<br>[`migrations/collector/0004_frequency_bridge_v2.sql:6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0004_frequency_bridge_v2.sql#L6) |

**Evidência**

`````ts
incident_v2 (121.818 UPDATEs para 422 linhas). Todas as escritas atuais estão protegidas: o upsert em :1893-1897 tem `WHERE (incident_v2.source_student_id,...) IS DISTINCT FROM (EXCLUDED....) OR incident_v2.removed_at IS NOT NULL`, a troca de versão em :1911 exige `AND i.current_version_id<>v.id`, a remoção em :1918 exige `AND removed_at IS NULL`, e um relatório igual só grava incident_state_v2 (:1873-1878, que cita o custo antigo de ~400 UPDATEs por relatório). O git log mostra essas proteções já presentes antes de 16/11/2026, e o contador é cumulativo.
collector_auth (seq_scan de 4,4 mi em challenges e pairing_rate_v1, 12,9 mi em pairings): runtime-v1.ts:71-78 e :116 `if (options.pairingRoute === true) await pairings.purgeFinished();`, e pairing-store-v1.ts:212-214 ('a volatile clock_timestamp() kept the expiry indexes unused (7.9 billion rows read in challenges in 67 days)'). A limpeza saiu do caminho de cada pedido. Os índices challenges_expiry_v2 (0005:5) e collector_pairings_device_v2 (0004:6) existem.
school_state_v2 (1 linha), class_state_v2 (15) e device_status_v2 (5): todas as consultas usam igualdade na PK (ex.: :178, :191, :943, :2215). Numa tabela de 1 página, o seq scan é o plano ótimo.
FKs sem índice apontadas pelo advisor: incident_ack_v2 e incident_version_v2(academic_year) → school_state_v2, que nunca é apagada (o reset faz UPDATE, :2465-2468); write_audit_v1 e recovery_audit_v1(request_id) → write_operation_v1, que não tem DELETE concedido (0002:60).
`````

**Problema**

Criar índices ou 'otimizar' esses pontos não traria ganho e aumentaria o custo de escrita. Os números altos refletem execuções anteriores às correções (são contadores cumulativos) ou tabelas minúsculas, em que o seq scan lê uma única página. A retirada de pareamentos a cada pedido (DES-002) e o UPDATE→DELETE dos desafios (BD-010) já estão registrados na auditoria anterior.

**Correção necessária (passo a passo, linha a linha)**

Nenhuma mudança de schema. Para confirmar com dados novos, sem escrita, tirar duas leituras com uma semana de intervalo e comparar as diferenças:
  SELECT schemaname,relname,n_tup_upd,n_tup_hot_upd,seq_scan,idx_scan FROM pg_stat_user_tables
  WHERE (schemaname,relname) IN (('attendance','incident_v2'),('attendance','device_status_v2'),('attendance','school_state_v2'),('attendance','class_state_v2'),('collector_auth','challenges'),('collector_auth','pairings'),('collector_auth','pairing_rate_v1'),('collector_auth','oauth_grants'));
Esperado: incident_v2 com Δn_tup_upd próximo do número de ocorrências realmente editadas no Smecel, pairing_rate_v1 com Δseq_scan próximo de 96/dia (cron) mais os pareamentos, e device_status_v2 com n_tup_hot_upd ≈ n_tup_upd (atualizações HOT, sem índice em last_seen_at).

**Ganho**

Evita trabalho e índices inúteis e mostra como medir o efeito real das correções já publicadas.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: As proteções de escrita existem nas linhas citadas: o upsert com IS DISTINCT FROM ... OR removed_at IS NOT NULL (service-v2.ts:1893-1897), `i.current_version_id<>v.id` (:1911), `removed_at IS NULL` (:1918) e o atalho do relatório igual (:1873-1878). A limpeza do Coletor saiu do caminho de cada pedido (collector/runtime-v1.ts:71-78 e :116; pairing-store-v1.ts:212-214). school_state_v2, class_state_v2 e device_status_v2 são tabelas mínimas acessadas pela PK, e device_status_v2 só tem a PK (0001:17-23), o que permite UPDATE HOT. Uma imprecisão sem efeito na conclusão: pelo git log, a proteção do upsert de incident_v2 entrou em 16/11/2026 (commit 6eaab69), não antes. Os contadores do snapshot são cumulativos e incluem o período anterior. A recomendação de não criar índices e de medir por diferença entre duas leituras é correta e só usa leitura.

</details>

---

### BD-024 · INFO · Retenção já existente: correction_v2, conflict_v2, incident_ack_v2 e pruned_origin_v2 vão embora na virada de ano; system_health guarda 720 h; recovery_audit_v1 é caminho raro, mas vivo

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:2406-2431`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2406-L2431) |
| Categoria | retencao-dados |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | X2 |
| Outros locais | [`server/student-portal/observability/health-history-v1.ts:25-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/health-history-v1.ts#L25-L35)<br>[`server/student-portal/observability/signal-store-v1.ts:26-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/signal-store-v1.ts#L26-L36)<br>[`migrations/student-photos/0004_resumable_payload_v1.sql:54-70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0004_resumable_payload_v1.sql#L54-L70)<br>[`server/student-photos/runtime-service-v1.ts:148-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/runtime-service-v1.ts#L148-L162) |

**Evidência**

`````ts
service-v2.ts:2406-2431 (yearlyTables, apagadas numa única instrução em resetFrequencyYearV2, :2454-2464): 'incident_ack_v2','incident_state_v2','incident_v2','incident_version_v2','correction_v2','conflict_v2','origin_v2','pruned_origin_v2',... Fora da lista ficam só prune_run_v2 (guardada 'para sempre' por decisão do responsável, docs/attendance/README.md:44) e retired_request_v2.
docs/attendance/README.md:45: 'o conflito fecha com uma linha de correção ... (decisões do dono em 20/10 e 23/10/2026)'. Snapshot: 8.472 conflitos e 8.471 correções, ou seja, praticamente todos fechados automaticamente por FOLLOW_LATEST_READING_SQL (:855-877).
system_health: health-history-v1.ts:29-33 `DELETE ... WHERE observed_at <= statement_timestamp() - interval '720 hours' ... LIMIT 500`, e signal-store-v1.ts:30-34 faz o mesmo para portal_signal_v1. As leituras também filtram por 720 h (:91 e :93). Snapshot: 8.587 amostras ≈ 30 dias × 288.
recovery_audit_v1: gravada por takeover_write_v1 (student-photos 0004:67-68), chamada em runtime-service-v1.ts:148-161 só quando outro administrador retoma a operação pendente de alguém (`if (receipt.actorId !== context.actorId)`).
`````

**Problema**

Não há defeito. O snapshot classificava essas tabelas como 'sem retenção', mas a de attendance é a virada de ano, a de system_health é feita pelo Worker, e as trilhas de correção e de 'Estou ciente' (incident_ack_v2, confirmação da família) existem por decisão do responsável e não devem ser podadas antes. recovery_audit_v1 tem 0 linhas porque essa retomada cruzada nunca aconteceu, não porque o código esteja morto.

**Correção necessária (passo a passo, linha a linha)**

Nenhuma ação. Se o responsável quiser reduzir a escrita, uma decisão dele (não do agente) poderia deixar de gravar correção para as mudanças automáticas do Smecel, já que o pruned_origin_v2 guarda o histórico das evidências. Isso alteraria FOLLOW_LATEST_READING_SQL (:873-877) e o README de attendance. Não remover recovery_audit_v1 nem takeover_write_v1.

**Ganho**

Evita propor podas que contrariam decisões registradas, ou remover um caminho de recuperação que existe, ainda que raro.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Conferido. yearlyTables (service-v2.ts:2406-2431) inclui incident_ack_v2, correction_v2, conflict_v2, origin_v2 e pruned_origin_v2, apagadas num único comando em resetFrequencyYearV2 (:2454-2464). prune_run_v2 é guardada para sempre por decisão registrada (docs/attendance/README.md:44), e o fechamento automático de conflito com correção também (README.md:45). system_health tem retenção de 720 h feita pelo próprio código (health-history-v1.ts:25-35; signal-store-v1.ts:26-36), e as leituras filtram a mesma janela (:91). recovery_audit_v1 é gravada por takeover_write_v1, chamado em runtime-service-v1.ts:148-161 só quando outro administrador retoma a operação. É um caminho raro, mas vivo. Como observação informativa, evita podas contrárias a decisões registradas.

</details>

---

### BD-025 · INFO · Histórico `admin_access.group_change_v1` guarda e-mails de pessoas sem prazo de retenção; a tela lê só os 100 últimos

| Campo | Valor |
|---|---|
| Local | [`server/platform/groups/groups-store-v1.ts:97-164`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L97-L164) |
| Categoria | retencao-dados |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`migrations/admin-access/0002_groups_v1.sql:27-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/admin-access/0002_groups_v1.sql#L27-L40)<br>[`migrations/admin-access/0002_groups_v1.sql:60-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/admin-access/0002_groups_v1.sql#L60-L61)<br>[`server/platform/groups/groups-http-v1.ts:224-232`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L224-L232) |

**Evidência**

`````ts
groups-store-v1.ts:97-114 insere `target` (o e-mail da pessoa adicionada ou removida, `clip(change.target, 320)`), `actor_name` e `group_name` em cada mudança. `history` (137-154) lê `ORDER BY at DESC, id DESC LIMIT $2`, com limite 100 (groups-http-v1.ts:230). migrations/admin-access/0002_groups_v1.sql:60-61: "-- The history is only appended and read." e `GRANT SELECT, INSERT ON admin_access.group_change_v1 TO gradebook_app;`. Nenhum DELETE no código, e o snapshot do banco registra "Nenhum job de retenção para ... admin_access.*_change_v1" (hoje com 7 linhas).
`````

**Problema**

O volume é pequeno, mas cada linha guarda o e-mail institucional de uma pessoa (inclusive estudantes adicionados a grupos) para sempre, enquanto a interface só mostra as 100 mudanças mais recentes. Sem regra de retenção, os dados pessoais acumulam além do que a operação usa (G2/LGPD).

**Correção necessária (passo a passo, linha a linha)**

Decisão de política, do responsável: definir um prazo (por exemplo, N meses ou anos). Implementação mínima, sem serviço novo: uma migration nova em migrations/admin-access/ (ex.: 0006_group_change_retention_v1.sql) com um job pg_cron, que já é usado no projeto: `DELETE FROM admin_access.group_change_v1 WHERE at < statement_timestamp() - interval '<prazo>'` (o índice `group_change_v1_at` na linha 40 da 0002 atende). Isso dispensa conceder DELETE ao gradebook_app. Avalie o mesmo para `admin_access.area_grant_change_v1`. Validação: aplicar a migration em ambiente local e conferir `cron.job`.

**Ganho**

Limita por quanto tempo ficam guardados os e-mails do histórico de grupos, sem afetar a tela (que lê só os 100 últimos).

**Risco / cuidados da correção**

Baixo; a escolha do prazo é do responsável.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. `record` (groups-store-v1.ts:97-114) grava `target` (e-mail da pessoa, até 320 caracteres), `actor_name` e `group_name` a cada mudança. `history` lê no máximo 100 linhas (groups-http-v1.ts:230), e a migration avisa "The history is only appended and read." com `GRANT SELECT, INSERT` (0002_groups_v1.sql:60-61). Nenhuma migration posterior (0003-0005) concede DELETE ou cria retenção, e o snapshot do banco registra 'Nenhum job de retenção para ... admin_access.*_change_v1' (7 linhas hoje). O pg_cron já é usado no projeto (migrations/collector/0007, 0008, 0010, 0013, 0016), então a sugestão não cria serviço novo, e o índice `group_change_v1_at` (0002:40) atende o DELETE por data. Não é backup nem tier, portanto está dentro do escopo (G2). Severidade info, com a escolha do prazo deixada ao responsável. Detalhe menor para quem implementar: a limpeza de `cron.job_run_details` (migrations/collector/0008_cron_history_retention_v2.sql) filtra por nome de job, então um job novo deve ser incluído nela ou rodar com baixa frequência.

</details>

---

### BD-026 · INFO · Storage 'student-photos': 713 objetos contra 714 entregas é diferença de estimativa (n_live_tup); não há rotina de conciliação, mas o fluxo não gera órfãos fora de operações pendentes

| Campo | Valor |
|---|---|
| Local | [`server/student-photos/write-coordinator-v1.ts:149-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-coordinator-v1.ts#L149-L172) |
| Categoria | banco-dados |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | X2 |
| Outros locais | [`server/student-photos/storage-v1.ts:172-203`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/storage-v1.ts#L172-L203)<br>[`server/student-photos/write-repository-v1.ts:259-283`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-repository-v1.ts#L259-L283)<br>[`migrations/student-photos/0005_supabase_storage_v1.sql:74-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0005_supabase_storage_v1.sql#L74-L83)<br>[`migrations/student-photos/0003_runtime_catalog_v1.sql:133-141`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0003_runtime_catalog_v1.sql#L133-L141) |

**Evidência**

`````ts
Snapshot (linha 184): 'bucket student-photos ... 713 objetos ... asset_delivery_v1 tem 714 linhas vivas'. O 714 é n_live_tup, uma estimativa estatística, e não count(*).
Upload antes do commit: write-coordinator-v1.ts:149-168 (claim → uploadAll → commit). storage-v1.ts:172 grava o objeto em um caminho determinístico, `write/${context.studentUid}/${requestId}/${variant}-${metadata.sha256}.webp`, e a retomada reaproveita o objeto existente (checkExisting, :180-193).
Remoção de antigos: cleanup (write-coordinator-v1.ts:220-249) apaga cada asset de receipt.cleanup, e o pedido só fica 'complete' depois disso (write-repository-v1.ts:269-270).
A entrega é invalidada pelo gatilho invalidate_asset_delivery_v1 (0003:133-141), e os caminhos aceitos são só 'legacy/<uid>/<sha>.webp' ou 'write/<uid>/<revisão>/<variante>-<sha>.webp' (0005:77-78).
Grep por 'object/list' ou 'storage.objects' no código: nenhum. Não existe conciliação Storage × banco. write_payload_v1 tem 0 linhas vivas, ou seja, nenhuma operação preparada está pendente.
`````

**Problema**

Pelo código, só ficam objetos sem referência quando uma operação pendente nunca é concluída (o upload veio antes do commit). Isso hoje não acontece, porque não há payload pendente. Uma entrega sem objeto só surgiria por apagamento manual no Storage. Como 714 é estimativa, a diferença de 1 não prova órfão nem referência quebrada, e o repositório não tem como detectar esses casos se acontecerem.

**Correção necessária (passo a passo, linha a linha)**

Rodar uma vez, como leitura, no SQL Editor do Supabase (o responsável executa e só a contagem sai do banco):
  SELECT
   (SELECT count(*) FROM storage.objects WHERE bucket_id='student-photos') AS objetos,
   (SELECT count(*) FROM student_photos.asset_delivery_v1) AS entregas,
   (SELECT count(*) FROM storage.objects o WHERE o.bucket_id='student-photos'
      AND NOT EXISTS(SELECT 1 FROM student_photos.asset_delivery_v1 d WHERE d.storage_path=o.name)
      AND NOT EXISTS(SELECT 1 FROM student_photos.photo_family_v1 f WHERE f.assets->'portrait'->>'itemId'=o.name OR f.assets->'avatar'->>'itemId'=o.name)
      AND NOT EXISTS(SELECT 1 FROM student_photos.photo_family_v1 f WHERE f.pending_request IS NOT NULL AND o.name LIKE 'write/'||f.student_uid||'/'||f.pending_request||'/%')) AS objetos_sem_referencia,
   (SELECT count(*) FROM student_photos.asset_delivery_v1 d WHERE d.storage_path IS NOT NULL
      AND NOT EXISTS(SELECT 1 FROM storage.objects o WHERE o.bucket_id='student-photos' AND o.name=d.storage_path)) AS entregas_sem_objeto;
Se objetos_sem_referencia > 0, apagar esses objetos pela API do Storage (como faz storage-v1.ts:223-237), em operação manual autorizada. Se entregas_sem_objeto > 0, abrir o painel de foto do aluno no ADM, que republica a partir de photo_family_v1 (catalog-service-v1.ts:34-44), ou refazer a foto. Não criar serviço permanente de conciliação.

**Ganho**

Fecha a dúvida do snapshot com uma contagem exata e indica a correção mínima, se ela for necessária.

**Risco / cuidados da correção**

Nenhum para a consulta, que só lê. A eventual limpeza deve ser manual e conferida.

<details><summary>Notas da verificação</summary>

Verificador: Conferido. O upload acontece antes do commit (write-coordinator-v1.ts:149-168), em caminho determinístico e reaproveitável (storage-v1.ts:172 e :180-193). A limpeza dos antigos é concluída antes de 'complete' (write-repository-v1.ts:259-283). O código não tem nenhuma conciliação Storage × banco. As chaves usadas na consulta proposta existem: o objeto fica em assets->variant->>'itemId' (storage-v1.ts:176; 0005:71), o caminho de escrita usa o requestId, que é o pending_request, e asset_delivery_v1.storage_path veio na 0005:14. 714 é n_live_tup, uma estimativa, então a diferença de 1 não prova órfão. A recomendação é uma contagem só de leitura e uma eventual limpeza manual, sem serviço permanente. Coerente com o AGENTS.md e dentro do escopo, porque não trata de backup.

</details>

---
