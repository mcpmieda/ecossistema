# Banco de dados e retenção de dados

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 22 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 1 · BAIXA: 19 · INFO: 2

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [BD-001](03-banco-de-dados.md#bd-001--média--ficha-de-matrícula-com-dados-sensíveis-cpf-rg-sus-saúde-deficiência-fica-guardada-para-matrículas-que-saíram-do-relatório-e-ainda-não-tem-leitor) | MÉDIA | Ficha de matrícula com dados sensíveis (CPF, RG, SUS, saúde, deficiência) fica guardada para matrículas que saíram do relatório e ainda não tem leitor | [`server/attendance/service-v2.ts:2033-2053`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2033-L2053) |
| [BD-002](03-banco-de-dados.md#bd-002--baixa--históricos-de-acessos-e-de-grupos-sem-regra-de-retenção-preferências-de-tela-de-quem-perdeu-acesso-nunca-apagadas) | BAIXA | Históricos de Acessos e de Grupos sem regra de retenção, preferências de tela de quem perdeu acesso nunca apagadas | [`migrations/admin-access/0005_area_grant_by_person_v1.sql:28-54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/admin-access/0005_area_grant_by_person_v1.sql#L28-L54) |
| [BD-003](03-banco-de-dados.md#bd-003--baixa--colunas-só-escritas-em-attendanceincident_v2-nome-do-aluno-do-smecel-e-last_seen_at-e-contadores-sem-leitor-em-incident_state_v2) | BAIXA | Colunas só escritas em attendance.incident_v2 (nome do aluno do Smecel e last_seen_at) e contadores sem leitor em incident_state_v2 | [`migrations/attendance/0014_incidents_v2.sql:20-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0014_incidents_v2.sql#L20-L76) |
| [BD-004](03-banco-de-dados.md#bd-004--baixa--tabela-conselho_anterior_historico-nunca-recebeu-linha-nem-tem-escritor-mas-continua-no-reset-na-remoção-de-aluno-e-no-catálogo) | BAIXA | Tabela conselho_anterior_historico nunca recebeu linha nem tem escritor, mas continua no reset, na remoção de aluno e no catálogo | [`migrations/gradebook-simplified/0001_current_schema.sql:30-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L30-L36) |
| [BD-005](03-banco-de-dados.md#bd-005--baixa--colunas-alunoconselho_anterior_por_em-tabela-conselho_anterior_historico-e-trigger-preparar_conselho_anterior-sem-nenhum-escritor-0-linhas) | BAIXA | Colunas aluno.conselho_anterior/_por/_em, tabela conselho_anterior_historico e trigger preparar_conselho_anterior sem nenhum escritor (0 linhas) | [`migrations/gradebook-simplified/0001_current_schema.sql:325-384`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L325-L384) |
| [BD-006](03-banco-de-dados.md#bd-006--baixa--tabelas-nota_historico-e-instrumento_historico-aposentadas-pela-bn-dec-039-seguem-no-schema-e-exigem-casos-especiais-no-código) | BAIXA | Tabelas nota_historico e instrumento_historico, aposentadas pela BN-DEC-039, seguem no schema e exigem casos especiais no código | [`migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql:143-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql#L143-L148) |
| [BD-007](03-banco-de-dados.md#bd-007--baixa--três-índices-da-conciliação-0015-com-idx_scan--0-e-nenhuma-consulta-que-possa-usá-los) | BAIXA | Três índices da conciliação (0015) com idx_scan = 0 e nenhuma consulta que possa usá-los | [`migrations/gradebook-simplified/0015_student_reconciliation_v1.sql:130-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0015_student_reconciliation_v1.sql#L130-L132) |
| [BD-008](03-banco-de-dados.md#bd-008--baixa--índices-nunca-usados-audit_eventsubject_class_id-e-link_closureclosed_at) | BAIXA | Índices nunca usados: audit_event(subject_class_id) e link_closure(closed_at) | [`migrations/student-portal/0016_audit_entities_v1.sql:49-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0016_audit_entities_v1.sql#L49-L50) |
| [BD-009](03-banco-de-dados.md#bd-009--baixa--ficha-de-matrícula-cpf-rg-sus-endereço-raça-saúde-bolsa-família-gravada-em-attendancestudent_report_profile_v2-sem-nenhum-leitor-no-código) | BAIXA | Ficha de matrícula (CPF, RG, SUS, endereço, raça, saúde, Bolsa Família) gravada em attendance.student_report_profile_v2 sem nenhum leitor no código | [`server/attendance/service-v2.ts:2033-2053`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2033-L2053) |
| [BD-010](03-banco-de-dados.md#bd-010--baixa--desafios-do-coletor-recebem-update-de-consumo-e-só-depois-são-apagados-123-milhão-de-updates-evitáveis) | BAIXA | Desafios do coletor recebem UPDATE de consumo e só depois são apagados: 1,23 milhão de UPDATEs evitáveis | [`server/collector/authorization-store-v1.ts:82-90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/authorization-store-v1.ts#L82-L90) |
| [BD-011](03-banco-de-dados.md#bd-011--baixa--decisão-do-conselho-gravada-em-dois-históricos-equivalentes-conselho_decisao_historico-não-tem-leitor) | BAIXA | Decisão do Conselho gravada em dois históricos equivalentes; conselho_decisao_historico não tem leitor | [`server/gradebook/application/council/relational-council-v3.ts:572-604`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L572-L604) |
| [BD-012](03-banco-de-dados.md#bd-012--baixa--registros-de-vínculos-removidos-nunca-são-apagados-do-armazenamento-do-coordenador) | BAIXA | Registros de vínculos 'removidos' nunca são apagados do armazenamento do coordenador | [`server/gradebook/onedrive-sync/links/link-rules-v1.ts:373-381`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L373-L381) |
| [BD-013](03-banco-de-dados.md#bd-013--baixa--registros-de-planilhas-removidas-fileslinks-e-linksourcehashes-nunca-são-apagados-no-sqlite-do-coordenador) | BAIXA | Registros de planilhas removidas (files/links) e linkSourceHashes nunca são apagados no SQLite do coordenador | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1161-1171`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1161-L1171) |
| [BD-014](03-banco-de-dados.md#bd-014--baixa--tabelas-aposentadas-gradebooknota_historico-e-instrumento_historico-vazias-sem-insertupdate-continuam-no-esquema-com-guard-contagens-lock-e-deletes-inúteis-no-código) | BAIXA | Tabelas aposentadas gradebook.nota_historico e instrumento_historico (vazias, sem INSERT/UPDATE) continuam no esquema, com guard, contagens, LOCK e DELETEs inúteis no código | [`server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts:231-236`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts#L231-L236) |
| [BD-015](03-banco-de-dados.md#bd-015--baixa--aplicação-do-relatório-regrava-todas-as-origens-duas-vezes-e-todas-as-turmas-sem-mudança) | BAIXA | Aplicação do relatório regrava todas as origens duas vezes e todas as turmas sem mudança | [`server/student-identity/reconciliation/apply-v1.ts:65-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/apply-v1.ts#L65-L96) |
| [BD-016](03-banco-de-dados.md#bd-016--baixa--student_photoswrite_audit_v1-é-escrita-a-cada-passo-de-salvamento-de-foto-mas-nunca-lida-sem-tela-sem-api-e-sem-regra-de-exclusão) | BAIXA | student_photos.write_audit_v1 é escrita a cada passo de salvamento de foto, mas nunca lida (sem tela, sem API) e sem regra de exclusão | [`server/student-photos/write-repository-v1.ts:87-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-repository-v1.ts#L87-L98) |
| [BD-017](03-banco-de-dados.md#bd-017--baixa--filtro-de-turma-da-auditoria-usa-or-com-scope_json-e-impede-o-índice-subject_class-idx_scan0-ramo-includeentitiesfalse-não-é-usado) | BAIXA | Filtro de turma da Auditoria usa OR com scope_json e impede o índice subject_class (idx_scan=0); ramo includeEntities=false não é usado | [`server/student-portal/admin/queries-v1.ts:193-201`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L193-L201) |
| [BD-018](03-banco-de-dados.md#bd-018--baixa--student_portalsession-sem-retenção-sessões-expiradas-nunca-são-apagadas) | BAIXA | student_portal.session sem retenção: sessões expiradas nunca são apagadas | [`server/student-portal/maintenance/retention-v1.ts:4-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L4-L32) |
| [BD-019](03-banco-de-dados.md#bd-019--baixa--sessões-do-portal-nunca-são-apagadas-sem-regra-de-retenção) | BAIXA | Sessões do Portal nunca são apagadas (sem regra de retenção) | [`server/student-portal/maintenance/retention-v1.ts:4-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L4-L32) |
| [BD-020](03-banco-de-dados.md#bd-020--baixa--firstobservedat-lastobservedat-e-observations-da-auditoria-são-sempre-constantes-deleteinsert-e-nenhuma-tela-os-lê) | BAIXA | firstObservedAt, lastObservedAt e observations da Auditoria são sempre constantes (DELETE+INSERT) e nenhuma tela os lê | [`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:89-97`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L89-L97) |
| [BD-021](03-banco-de-dados.md#bd-021--info--retenção-de-collector_authchallenges-limitada-a-500-linhas-a-cada-15-minutos-48-mil-por-dia-hoje-sem-acúmulo-mas-a-margem-depende-do-número-de-coletores) | INFO | Retenção de collector_auth.challenges limitada a 500 linhas a cada 15 minutos (48 mil por dia); hoje sem acúmulo, mas a margem depende do número de coletores | [`migrations/collector/0016_scheduled_retention_session_v2.sql:38-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0016_scheduled_retention_session_v2.sql#L38-L43) |
| [BD-022](03-banco-de-dados.md#bd-022--info--histórico-admin_accessgroup_change_v1-guarda-e-mails-de-pessoas-sem-prazo-de-retenção-a-tela-lê-só-os-100-últimos) | INFO | Histórico `admin_access.group_change_v1` guarda e-mails de pessoas sem prazo de retenção; a tela lê só os 100 últimos | [`server/platform/groups/groups-store-v1.ts:97-164`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L97-L164) |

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

### BD-002 · BAIXA · Históricos de Acessos e de Grupos sem regra de retenção, preferências de tela de quem perdeu acesso nunca apagadas

| Campo | Valor |
|---|---|
| Local | [`migrations/admin-access/0005_area_grant_by_person_v1.sql:28-54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/admin-access/0005_area_grant_by_person_v1.sql#L28-L54) |
| Categoria | retencao-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
| Outros locais | [`migrations/admin-access/0002_groups_v1.sql:28-39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/admin-access/0002_groups_v1.sql#L28-L39)<br>[`migrations/admin-preferences/0001_view_preferences_v1.sql:13-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/admin-preferences/0001_view_preferences_v1.sql#L13-L19)<br>[`server/auth/access-grants-v1.ts:137-173`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/access-grants-v1.ts#L137-L173)<br>[`server/platform/groups/groups-store-v1.ts:97-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L97-L114) |

**Evidência**

`````sql
migrations/admin-access/0005_area_grant_by_person_v1.sql:28-37 (area_grant_change_v1) e :52-53  -- The history is only appended to and read.  GRANT SELECT, INSERT ... TO gradebook_app;
migrations/admin-access/0002_groups_v1.sql:28-39 (group_change_v1) e comentário 'The history is only appended and read.'
migrations/admin-preferences/0001_view_preferences_v1.sql:13-19 (view_state_v1 por actor_id); server/auth/access-grants-v1.ts:139-142 apaga a concessão mas não as preferências da pessoa.
Snapshot: admin_access.group_change_v1 7 linhas, area_grant_change_v1 sem DELETE; admin_preferences.view_state_v1 15 linhas; nenhum job de retenção para admin_access.*_change_v1.
`````

**Problema**

As trilhas guardam nome e e-mail de quem agiu e de quem recebeu acesso (dado pessoal) para sempre, sem prazo definido; o papel da aplicação nem tem DELETE nelas, então não há como aplicar retenção sem migration. As preferências de tela ficam para pessoas cujo acesso foi removido. O volume é pequeno hoje, mas é exatamente o tipo de 'auditoria sem regra de delete' que cresce sem fim.

**Correção necessária (passo a passo, linha a linha)**

1) Definir com o responsável o prazo (ex.: 24 meses) — decisão de negócio.
2) Migration migrations/admin-access/0006_history_retention_v1.sql: GRANT DELETE ON admin_access.area_grant_change_v1, admin_access.group_change_v1 TO gradebook_app; (índices *_at DESC já existem).
3) Código, sem novo serviço/cron: em access-grants-v1.ts, dentro da transação de change (após o INSERT do histórico, ~linha 173) executar DELETE FROM admin_access.area_grant_change_v1 WHERE at < statement_timestamp() - interval '24 months'; em groups-store-v1.ts:97-114 (record), após o INSERT, DELETE FROM admin_access.group_change_v1 WHERE at < statement_timestamp() - interval '24 months'.
4) Preferências: em access-grants-v1.ts:137-142, quando areas.length === 0 (remoção da concessão), também DELETE FROM admin_preferences.view_state_v1 WHERE actor_id = $1::uuid (exige GRANT DELETE já existente? conferir a migration 0001 de admin-preferences, que concede ao gradebook_app; se não tiver DELETE, incluir na migration do passo 2).
5) Testes: estender os testes de acessos/grupos com portas falsas para conferir que a limpeza é chamada; validar a migration em ambiente de teste.
6) Validação: após o deploy, SELECT min(at) FROM admin_access.group_change_v1 respeita o prazo.

**Ganho**

Trilha administrativa com prazo de retenção definido e sem dados pessoais guardados indefinidamente.

**Risco / cuidados da correção**

Baixo; apaga histórico antigo de forma irreversível — por isso o prazo precisa ser decidido pelo responsável.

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

### BD-004 · BAIXA · Tabela conselho_anterior_historico nunca recebeu linha nem tem escritor, mas continua no reset, na remoção de aluno e no catálogo

| Campo | Valor |
|---|---|
| Local | [`migrations/gradebook-simplified/0001_current_schema.sql:30-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L30-L36) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C03 |
| Outros locais | [`migrations/gradebook-simplified/0001_current_schema.sql:180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L180)<br>[`migrations/gradebook-simplified/0001_current_schema.sql:213`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L213)<br>[`migrations/gradebook-simplified/0001_current_schema.sql:270`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L270)<br>[`server/gradebook/application/settings/year-reset-v1.ts:61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L61)<br>[`server/gradebook/application/settings/year-reset-v1.ts:126`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L126)<br>[`server/gradebook/application/settings/year-reset-v1.ts:254`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L254)<br>[`server/student-identity/reconciliation/remove-v1.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L30)<br>[`server/gradebook/recovery/current-gradebook-schema-v1.ts:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/current-gradebook-schema-v1.ts#L28)<br>[`docs/gradebook/CONTRACTS.md:148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/CONTRACTS.md#L148) |

**Evidência**

`````sql
0001:30-36: `CREATE TABLE gradebook.conselho_anterior_historico ( aluno_id integer NOT NULL, valor_anterior boolean, valor_novo boolean, alterado_por uuid NOT NULL, alterado_em timestamp with time zone DEFAULT now() NOT NULL );`, mais PK (0001:180), check (0001:213) e FK (0001:270). Não há INSERT em lugar nenhum: `grep -rn conselho_anterior_historico migrations/ server/ scripts/ functions/ workers/` só encontra year-reset-v1.ts:61,126,254, remove-v1.ts:30 e listas de recovery. A função de trigger preparar_conselho_anterior (0001:325-357) também não grava nela. Produção: `gradebook.conselho_anterior_historico: 0 linhas, NUNCA inserida (ins 0)`. CONTRACTS.md:148: 'Conselho anterior foi retirado do caminho ativo, sem apagar colunas históricas.'
`````

**Problema**

gradebook.conselho_anterior_historico (0001:30-36, com PK em 0001:180, check em 0001:213 e FK para aluno em 0001:270) nunca teve escritor no modelo relacional. Não há INSERT em código ou migration, e a trigger preparar_conselho_anterior (0001:325-357, 384) só carimba as colunas de gradebook.aluno. Em produção a tabela tem 0 linhas e nunca recebeu inserção. O Conselho anterior saiu do caminho ativo (CONTRACTS.md:148; RELATIONAL_COUNCIL_V3.md:17), e a decisão protege só as colunas históricas aluno.conselho_anterior*, não esta tabela vazia. Mesmo assim ela aparece em RESET_TABLES_V1 e no LOCK TABLE do reset (year-reset-v1.ts:61, 314), numa subconsulta com JOIN (l.126), num DELETE (l.254), na exclusão de aluno lançado por engano (remove-v1.ts:30) e no catálogo de recovery (current-gradebook-schema-v1.ts:28). É uma tabela sem consumidor e sem dado.

**Correção necessária (passo a passo, linha a linha)**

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

**Ganho**

Uma tabela, uma PK e uma FK a menos, e uma subconsulta e um DELETE a menos em cada reset, sem tocar em dado histórico.

**Risco / cuidados da correção**

Baixo. A tabela nunca teve linha e a migration aborta se tiver.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: nenhum INSERT em gradebook.conselho_anterior_historico em migrations/server/scripts/functions/workers, a trigger preparar_conselho_anterior (0001:325-357) não grava nela, produção nunca recebeu linha e CONTRACTS.md:148 diz que o Conselho anterior saiu do caminho ativo. A correção estava incompleta: (1) tests/gradebook/settings/year-reset-service-v1.test.ts:35 insere uma linha, e com o código novo a FK de 0001:270 bloquearia o DELETE de aluno no reset; (2) tests/gradebook/recovery/current-gradebook-schema-v1.test.ts:30-31 fixa 28 tabelas; (3) a migration deve entrar antes de current_cross_schema_indexes_v1.sql (teste de :39) e em ordem crescente (:95); (4) LOGICAL_BACKUP_TABLE_ORDER_V2 (logical-backup-recovery-v2.ts:53) deve ficar como está, seguindo o precedente da 0017.

</details>

---

### BD-005 · BAIXA · Colunas aluno.conselho_anterior/_por/_em, tabela conselho_anterior_historico e trigger preparar_conselho_anterior sem nenhum escritor (0 linhas)

| Campo | Valor |
|---|---|
| Local | [`migrations/gradebook-simplified/0001_current_schema.sql:325-384`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L325-L384) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X8 |
| Outros locais | [`migrations/gradebook-simplified/0001_current_schema.sql:12-14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L12-L14),30-36,180,205,213,270<br>[`server/student-identity/reconciliation/remove-v1.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L30),71,77-78<br>[`server/gradebook/application/settings/year-reset-v1.ts:61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L61),126,254<br>[`server/gradebook/recovery/current-gradebook-schema-v1.ts:14-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/current-gradebook-schema-v1.ts#L14-L23),28<br>[`server/gradebook/recovery/logical-backup-recovery-v2.ts:53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/logical-backup-recovery-v2.ts#L53),462,466<br>[`tests/gradebook/settings/year-reset-service-v1.test.ts:35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/settings/year-reset-service-v1.test.ts#L35)<br>[`tests/gradebook/relational-schema/function-execute-1128.test.ts:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/relational-schema/function-execute-1128.test.ts#L10)<br>[`tests/student-portal/runtime/migrations.postgres.ts:314`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L314) |

**Evidência**

`````sql
0001_current_schema.sql:12-14 `conselho_anterior boolean, conselho_anterior_por uuid, conselho_anterior_em timestamp with time zone` em gradebook.aluno; :30-36 `CREATE TABLE gradebook.conselho_anterior_historico (...)`; :325-357 função `gradebook.preparar_conselho_anterior()` (só ajusta NEW.conselho_anterior_por/_em — nem grava no histórico); :384 `CREATE TRIGGER aluno_preparar_conselho_anterior_trg BEFORE INSERT OR UPDATE OF conselho_anterior, ... ON gradebook.aluno FOR EACH ROW`. grep em server/src/shared/workers/functions: nenhum INSERT/UPDATE de conselho_anterior; só leitura em server/student-identity/reconciliation/remove-v1.ts:71/78 e listas de DELETE/contagem em year-reset-v1.ts:61,126,254. docs/gradebook/RELATIONAL_COUNCIL_V3.md:17: "`conselho_anterior` não participa da elegibilidade nem da interface ativa". Produção: 781 alunos, 0 com conselho_anterior preenchido; conselho_anterior_historico com 0 linhas e 0 inserções na vida toda (snapshot).
`````

**Problema**

São 3 colunas, 1 tabela com PK/CHECK/FK, 1 função e 1 trigger por linha (dispara em todo INSERT de aluno, inclusive nas importações) que nunca receberam dado e não têm tela nem escritor — mesmo caso de gradebook.ano_letivo_historico, já removida pela migration 0017 com a justificativa 'nunca teve linha'. Mantê-los obriga listas fixas em remove-v1, year-reset, plano de schema e testes a carregá-los, e a regra de exclusão de aluno (remove-v1.ts:78) depende de uma coluna que é sempre nula.

**Correção necessária (passo a passo, linha a linha)**

1. Nova migration migrations/gradebook-simplified/0023_drop_conselho_anterior_v1.sql (padrão da 0017):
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
Aplicar DEPOIS do deploy do código abaixo (o código atual lê a coluna em remove-v1).
2. server/student-identity/reconciliation/remove-v1.ts: :30 remover `'gradebook.conselho_anterior_historico',`; :71 ANTES `SELECT a.id,a.nome,a.conselho_anterior,t.codigo,v.numero` → DEPOIS `SELECT a.id,a.nome,t.codigo,v.numero`; :77-78 ANTES `// No student, or a previous year's council decision (a real student).\n  if (student?.conselho_anterior !== null) return null;` → DEPOIS `if (!student) return null;`.
3. server/gradebook/application/settings/year-reset-v1.ts: :61 remover `'conselho_anterior_historico',`; :126 remover a parcela `(SELECT count(*) FROM gradebook.conselho_anterior_historico h JOIN gradebook.aluno a ON a.id=h.aluno_id,y WHERE a.ano=y.ano)+` mantendo o parêntese de abertura de `histories`; :254 remover a tabela do array.
4. server/gradebook/recovery/current-gradebook-schema-v1.ts:28 remover a tabela da lista, acrescentar '0023_drop_conselho_anterior_v1.sql' à lista de migrations (:80-92) e recalcular GRADEBOOK_CURRENT_CATALOG_V1 (:14-23): tables −1, columns −8, foreignKeys −1, functions −1, triggers −1, constraints −4 (PK, CHECK delta, FK do histórico e CHECK de auditoria do aluno) — confirmar com migrations/gradebook-simplified/inspect_current_schema.sql. As listas fixas em server/gradebook/recovery/logical-backup-recovery-v2.ts:53,462,466 também citam a tabela/trigger e precisam perder essas entradas para o código continuar compilando/rodando (ajuste mecânico, sem mudança de comportamento).
5. Testes: tests/gradebook/settings/year-reset-service-v1.test.ts:35 (INSERT no histórico), tests/gradebook/relational-schema/function-execute-1128.test.ts:10 e tests/student-portal/runtime/migrations.postgres.ts:314 (lista de funções), tests/gradebook/integration/current-project-state-v1.test.ts (candidato de limpeza).
6. Não editar as migrations históricas 0011/0014 (já aplicadas).
Validação: replay de migrations no CI PostgreSQL, testes de year-reset e remove-v1, e `SELECT count(*) FROM pg_trigger WHERE tgrelid='gradebook.aluno'::regclass` após aplicar.

**Ganho**

Remove 1 tabela, 3 colunas, 1 função e 1 trigger por linha executado em toda inserção de aluno; simplifica a regra de exclusão de aluno e 3 listas fixas.

**Risco / cuidados da correção**

Baixo: guarda na migration aborta se existir qualquer valor; exige ordem código → migration.

---

### BD-006 · BAIXA · Tabelas nota_historico e instrumento_historico, aposentadas pela BN-DEC-039, seguem no schema e exigem casos especiais no código

| Campo | Valor |
|---|---|
| Local | [`migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql:143-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql#L143-L148) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C03 |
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

<details><summary>Notas da verificação</summary>

Verificador: A existência das tabelas aposentadas e os pontos de código citados estão corretos. A correção, porém, quebraria todos os replays. A Portal 0010 (migrations/student-portal/0010_incremental_publication_v3.sql:144-145) cria índices em gradebook.nota_historico e é reaplicada depois do plano do Banco: no CI gate (completePortalBaseline, scripts/ci/gradebook-postgres-gate-v1.ts:526-541), em tests/attendance/native-stack-v2.integration.test.ts:121-131 e em cerca de dez testes postgres. Por isso o DROP não pode entrar em GRADEBOOK_CURRENT_SCHEMA_PLAN_V1. Além disso, current-gradebook-schema-v1.test.ts:39 exige current_cross_schema_indexes_v1.sql como último item, e o bloco de :95-110 exige que ele mantenha os índices de nota_historico. A correção também omitiu que year-reset-service-v1.test.ts:39-40 insere linhas com FK para instrumento/aluno, o que faria o reset falhar quando o código deixar de apagá-las. O ganho é menor do que o descrito: o reset é anual e as quatro consultas são sobre tabelas vazias.

</details>

---

### BD-007 · BAIXA · Três índices da conciliação (0015) com idx_scan = 0 e nenhuma consulta que possa usá-los

| Campo | Valor |
|---|---|
| Local | [`migrations/gradebook-simplified/0015_student_reconciliation_v1.sql:130-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0015_student_reconciliation_v1.sql#L130-L132) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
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

### BD-009 · BAIXA · Ficha de matrícula (CPF, RG, SUS, endereço, raça, saúde, Bolsa Família) gravada em attendance.student_report_profile_v2 sem nenhum leitor no código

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

### BD-010 · BAIXA · Desafios do coletor recebem UPDATE de consumo e só depois são apagados: 1,23 milhão de UPDATEs evitáveis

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

### BD-011 · BAIXA · Decisão do Conselho gravada em dois históricos equivalentes; conselho_decisao_historico não tem leitor

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/council/relational-council-v3.ts:572-604`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L572-L604) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

Cada alteração de decisão grava a mesma mudança em duas tabelas: a legada conselho_decisao_historico, sem ano/turma/versão e com PK (aluno_id, alterado_em), e a atual conselho_decisao_comando, que é a única consultada. Há escrita duplicada dentro da transação SERIALIZABLE com lock do ano, mais uma tabela que reset e remoção precisam limpar, e risco de as duas divergirem.

**Correção necessária (passo a passo, linha a linha)**

1) relational-council-v3.ts:572-584: remover o bloco `if (previous) { INSERT INTO gradebook.conselho_decisao_historico ... }`, mantendo a leitura de `previous` (567-571), que ainda alimenta decisao_anterior/justificativa_anterior do comando.
2) Manter a tabela legada só para leitura das linhas antigas ou, com decisão e migration autorizada, removê-la; nesse caso, retirar também year-reset-v1.ts:62,127,255, remove-v1.ts:29 e recovery/current-gradebook-schema-v1.ts:31. Registrar em DECISIONS.md que conselho_decisao_comando é o histórico oficial (AGENTS: histórico humano preservado, sem duplicar).
3) Testes: tests/gradebook/council-v3/relational-council-service-v3.test.ts:350-356 espera count 1 em conselho_decisao_historico; trocar para assert sobre conselho_decisao_comando (decisao_anterior não nula). tests/gradebook/settings/year-reset-service-v1.test.ts:37 continua válido enquanto a tabela existir.

**Ganho**

Um INSERT a menos por alteração de decisão e um único histórico oficial para a decisão humana.

**Risco / cuidados da correção**

Baixo. Nenhum leitor depende da tabela legada para exibição.

---

### BD-012 · BAIXA · Registros de vínculos 'removidos' nunca são apagados do armazenamento do coordenador

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/link-rules-v1.ts:373-381`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L373-L381) |
| Categoria | retencao-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/link-rules-v1.ts:285-295`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L285-L295)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:276-294`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L276-L294)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:553-562`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L553-L562)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:612-623`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L612-L623)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:660-666`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L660-L666)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:746-750`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L746-L750) |

**Evidência**

`````ts
link-rules-v1.ts:373-381 (arquivo apagado ou movido) e 285-295 (desfecho 'gone') só marcam `removed: true`. O coordenador grava com upsert (sync-coordinator-v1.ts:288-294), e o único DELETE da tabela `links` fica em 'links-remove-target' (560), que não apaga quem está em 'working' (559). Nada é lido dos registros removidos: o painel filtra `!file.removed` (916), linkFilesToStartV1 e nextLinkWakeV1 também filtram, e observedLinkFileV1 (382) trata `current.removed` igual a registro inexistente. Mesmo assim, linkFiles() (276-281) lê e faz JSON.parse de todos os registros várias vezes por volta do alarme (951, 1398, 680, 640). O meta `linkSourceHashes` (666, 746-750) só recebe chaves novas.
`````

**Problema**

Cada planilha que sai das pastas, é apagada ou é renomeada para fora deixa uma linha permanente no SQLite do Durable Object, com o último `pendingLinks` (até 2.000 células, PENDING_MAX_CELLS_V1) e as listas de origens. Isso cresce sem regra de exclusão e é relido e desserializado a cada volta do alarme. O mesmo padrão se repete na tabela `files` (sync-coordinator-v1.ts:1161-1168), que está fora deste lote.

**Correção necessária (passo a passo, linha a linha)**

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

**Ganho**

O armazenamento do coordenador fica limitado aos vínculos vivos, com menos leitura e JSON.parse a cada volta do alarme.

**Risco / cuidados da correção**

Baixo. Ao apagar um destino removido que também seja origem de outro vínculo, o `ownHash` da última gravação dele se perde, e isso no máximo causa uma atualização a mais.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. observedLinkFileV1 (link-rules-v1.ts:373-381), o desfecho 'gone' (285-295) e applyLinkListing (sync-coordinator-v1.ts:617-622) só marcam `removed`. O único DELETE da tabela links está em 'links-remove-target' (560). Nenhum leitor usa as linhas removidas, a não ser expiredLinkLeasesV1 para as que estão em 'working', e a correção preserva essas. O efeito colateral sobre ownHash já está descrito no fix_risk. O crescimento é lento, vindo de planilhas que saem das pastas ao longo dos anos, por isso a severidade baixa é justa.

</details>

---

### BD-013 · BAIXA · Registros de planilhas removidas (files/links) e linkSourceHashes nunca são apagados no SQLite do coordenador

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1161-1171`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1161-L1171) |
| Categoria | retencao-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C12 |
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

Toda planilha que um dia passou por uma fonte (cópias, 'Cópia de conflito', renomeações, arquivos apagados ou movidos, anos anteriores) fica para sempre na tabela files/links do Durable Object, ao contrário do Histórico, que tem limite de 500 itens e 30 dias. O custo cresce ano a ano: this.files()/this.linkFiles() fazem JSON.parse de todas as linhas a cada volta do alarme (2 s durante leituras), em startReads, scheduleNext e status(), e o status enviado ao painel em polling carrega todas as linhas removidas. linkSourceHashes guarda o hash de toda origem já vista num único valor JSON regravado a cada observação.

**Correção necessária (passo a passo, linha a linha)**

1) sync-rules-v1.ts: acrescentar `removedAt?: number | null` em SyncFileV1 (:21-55); em observeFileV1 (:158-167) gravar `removedAt: now` ao marcar removido e `removedAt: null` quando o arquivo reaparece (:169-176).
2) sync-coordinator-v1.ts:1163-1168 e :802 — gravar removedAt ao marcar removido.
3) Na conferência noturna (resyncSources com nightly, :1161-1171): `if (nightly && file.removed && file.state !== 'reading' && (file.removedAt ?? 0) < now - EVENT_MAX_AGE_MS_V1) this.ctx.storage.sql.exec('DELETE FROM files WHERE id = ?', file.id);` (registros antigos sem removedAt: gravar removedAt = now na primeira noite e apagar 30 dias depois). Mesma regra para links em applyLinkListing (:612-623), com removedAt em LinkFileV1 (links/link-rules-v1.ts).
4) Podar linkSourceHashes em :666 e :747-750 às origens ainda usadas: `const used = new Set(this.linkFiles().filter((f) => !f.removed).flatMap((f) => f.sources));` e gravar só as entradas com id em `used`.
Alternativa mais simples (sem campo novo): apagar removidos ociosos na própria conferência noturna, aceitando que 'Removido da pasta' apareça só até as 03:00.
Sem mudança de contrato (status mantém o formato). Testes: sync-rules-v1.test.ts para removedAt em observeFileV1; validar o painel após o deploy (contagem de planilhas e lista).

**Ganho**

Armazenamento e custo de parse do coordenador ficam limitados ao conjunto atual de planilhas; payload do status menor no polling do painel.

**Risco / cuidados da correção**

Baixo: apagar o registro de um arquivo removido não toca em notas (o banco é a autoridade); se o arquivo voltar, é recriado e lido inteiro.

---

### BD-014 · BAIXA · Tabelas aposentadas gradebook.nota_historico e instrumento_historico (vazias, sem INSERT/UPDATE) continuam no esquema, com guard, contagens, LOCK e DELETEs inúteis no código

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts:231-236`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts#L231-L236) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C14 |
| Outros locais | [`server/gradebook/persistence/postgres/import-performance-observer-v1.ts:147-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/import-performance-observer-v1.ts#L147-L148)<br>[`server/gradebook/application/settings/year-reset-v1.ts:53-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L53-L57),129-130,238-247<br>[`server/student-identity/reconciliation/remove-v1.ts:25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L25)<br>[`server/gradebook/recovery/current-gradebook-schema-v1.ts:15-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/recovery/current-gradebook-schema-v1.ts#L15-L23),46,48<br>[`scripts/ci/gradebook-postgres-gate-v1.ts:64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/gradebook-postgres-gate-v1.ts#L64) |

**Evidência**

`````ts
relational-import-write-buffer-v11.ts:231-236
  if (sql.startsWith('insert into gradebook.nota_historico ') || sql.startsWith('insert into gradebook.instrumento_historico ')) {
    throw new Error('gradebook-import-granular-history-retired');
  }
migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql:39-41 ("These two histories are intentionally retired") apaga as duas tabelas, e as linhas 144-148 revogam INSERT/UPDATE de gradebook_app. Snapshot de produção: nota_historico 0 linhas vivas (ins 171508/del 157998), instrumento_historico 0 (ins 2928/del 2928). Outras referências: import-performance-observer-v1.ts:147-148; year-reset-v1.ts:53,57,129-130,238-239,246-247; student-identity/reconciliation/remove-v1.ts:25; current-gradebook-schema-v1.ts:46,48 (+ contagens 15-23); scripts/ci/gradebook-postgres-gate-v1.ts:64.
`````

**Problema**

migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql:38-40 esvaziou as duas tabelas ("These two histories are intentionally retired"), e as linhas 144-148 revogam INSERT/UPDATE de gradebook_app. No snapshot de produção, as duas têm 0 linhas vivas (nota_historico: ins 171508/del 157998; instrumento_historico: ins 2928/del 2928). Mesmo assim, as tabelas continuam com RLS, grants e FK (instrumento_historico(instrumento) aparece entre as FKs sem índice), e o código ainda as referencia:
- guard no buffer de importação (relational-import-write-buffer-v11.ts:231-236);
- import-performance-observer-v1.ts:147-148;
- year-reset-v1.ts: RESET_TABLES_V1 (linhas 53 e 57), usado no `LOCK TABLE` da linha 314, contagens das linhas 129-130 e DELETEs com JOIN das linhas 238-239 e 246-247, que nunca encontram linha;
- student-identity/reconciliation/remove-v1.ts:25, verificação de "Excluir aluno" numa tabela sempre vazia;
- catálogo atual (current-gradebook-schema-v1.ts:46 e 48, mais as contagens das linhas 15-23);
- gate de CI (scripts/ci/gradebook-postgres-gate-v1.ts:64).

**Correção necessária (passo a passo, linha a linha)**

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

**Ganho**

Duas tabelas, RLS, grants e FKs a menos, cerca de 15 linhas de código morto removidas e reset de ano e exclusão de aluno um pouco mais simples.

**Risco / cuidados da correção**

Baixo; a migration falha sozinha se encontrar dados.

<details><summary>Notas da verificação</summary>

Verificador: O achado é real: tabelas vazias no snapshot (0 linhas vivas), escrita revogada em 0012:144-148, e o precedente já existe (0017 e 0022 removeram tabelas aposentadas). Falta, porém, uma condição de segurança: a ordem de publicação. RESET_TABLES_V1 (year-reset-v1.ts:41-70, com nota_historico na linha 53 e instrumento_historico na 57) entra num `LOCK TABLE` (linha 314), e remove-v1.ts:25 consulta nota_historico. Se a migration rodar antes do deploy do código, o reset de ano e o "Excluir aluno" falham com relação inexistente. O README das migrations registra exatamente essa ordem para a 0017 ("depois do deploy do código que deixou de usar a tabela"). A migration proposta também deve seguir o padrão das anteriores (lock_timeout/statement_timeout e abortar se houver linhas) e ganhar entrada no README.

</details>

---

### BD-015 · BAIXA · Aplicação do relatório regrava todas as origens duas vezes e todas as turmas sem mudança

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

### BD-016 · BAIXA · student_photos.write_audit_v1 é escrita a cada passo de salvamento de foto, mas nunca lida (sem tela, sem API) e sem regra de exclusão

| Campo | Valor |
|---|---|
| Local | [`server/student-photos/write-repository-v1.ts:87-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-repository-v1.ts#L87-L98) |
| Categoria | retencao-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X8, C17 |
| Outros locais | [`migrations/student-photos/0002_write_journal_v1.sql:31-39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0002_write_journal_v1.sql#L31-L39),44-45,61,67-68<br>[`server/student-identity/reconciliation/remove-v1.ts:48-49`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L48-L49) |

**Evidência**

`````ts
write-repository-v1.ts:87-98 `private async audit(...) { await tx.query(\`INSERT INTO student_photos.write_audit_v1(request_id,student_uid,actor_id,event,asset_key) VALUES (...)\`` chamado em :181, :224, :255 e :280 (prepared/committed/cleanup-*/complete). grep 'write_audit_v1' em server/src/shared: nenhum SELECT; a única outra menção é a lista de bloqueio de exclusão de aluno em server/student-identity/reconciliation/remove-v1.ts:49. Migration 0002_write_journal_v1.sql:31-39 cria a tabela com FK RESTRICT para write_operation_v1, :61 concede só SELECT,INSERT (sem DELETE). Snapshot: 1.039 linhas, 0 exclusões, idx_scan 0, seq_scan 12; write_operation_v1 345 linhas também sem exclusão.
`````

**Problema**

É uma trilha de auditoria append-only que ninguém consulta: não existe tela no Centro, endpoint ou relatório que a leia, e não há job de retenção. Cresce ~3 linhas por foto salva para sempre e, por constar em remove-v1.ts:49, uma única linha impede para sempre a exclusão de um aluno lançado por engano que tenha tido uma foto salva. O usuário pediu explicitamente para apontar auditorias sem tela e sem regra de delete.

**Correção necessária (passo a passo, linha a linha)**

Decidir com o responsável entre (a) remover ou (b) dar prazo.
(a) Remover: write-repository-v1.ts:87-98 apagar o método audit() e as 4 chamadas (:181, :224, :255, :280); remove-v1.ts:49 remover `['student_photos.write_audit_v1', 'student_uid'],`; migration migrations/student-photos/0007_drop_write_audit_v1.sql `BEGIN; DROP TABLE student_photos.write_audit_v1; COMMIT;` aplicada depois do deploy; ajustar testes de tests/student-photos que contam eventos de auditoria.
(b) Prazo: acrescentar ao job agendado existente do Centro/Portal (sem criar serviço novo) uma exclusão limitada, ex.: `DELETE FROM student_photos.write_audit_v1 WHERE id IN (SELECT id FROM student_photos.write_audit_v1 WHERE created_at < now() - interval '90 days' LIMIT 500)`, conceder DELETE a gradebook_app na migration e, se quiser que alunos excluíveis não fiquem presos, também apagar write_operation_v1 com fase 'complete' mais antiga que o prazo (após as auditorias, por causa da FK RESTRICT; recovery_audit_v1 e write_payload_v1 também referenciam write_operation_v1).
Validação: salvar uma foto e conferir que o fluxo prepared→committed→complete continua funcionando; em (b), executar o job e verificar o número de linhas restantes.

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

---

### BD-017 · BAIXA · Filtro de turma da Auditoria usa OR com scope_json e impede o índice subject_class (idx_scan=0); ramo includeEntities=false não é usado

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

### BD-018 · BAIXA · student_portal.session sem retenção: sessões expiradas nunca são apagadas

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/maintenance/retention-v1.ts:4-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L4-L32) |
| Categoria | retencao-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C04 |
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

<details><summary>Notas da verificação</summary>

Verificador: O problema é real: student_portal.session não tem nenhuma família em retention-v1.ts:8-32, não existe DELETE no código, e o snapshot mostra 1.724 inserções e 0 deleções. Mas o problema e o ganho estavam exagerados, e a parte opcional estava errada. (1) Uma retenção de 12 meses não remove nada dentro do ano letivo corrente. Ela não melhora o histórico do ADM nem a contagem de 'revogáveis' (sessions-read-v2.ts:176), que é outro problema. (2) O critério COALESCE(revoked_at,expires_at) poderia apagar uma sessão revogada ainda não expirada. Usar só expires_at é mais simples e seguro. (3) O passo opcional de revision_event falharia: o student_portal_app só tem SELECT e INSERT nessa tabela (0002:234), e o comentário de retention-v1.ts:4-5 exclui por desenho a deleção do ledger de revisões. A falha marcaria a limpeza agendada como falhada (scheduled-v1.ts:36-45).

</details>

---

### BD-019 · BAIXA · Sessões do Portal nunca são apagadas (sem regra de retenção)

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/maintenance/retention-v1.ts:4-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L4-L32) |
| Categoria | retencao-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X4, C19 |
| Outros locais | [`server/student-portal/composition/scheduled-v1.ts:20-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/scheduled-v1.ts#L20-L61)<br>[`server/student-portal/admin/sessions-read-v2.ts:47-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/sessions-read-v2.ts#L47-L71) |

**Evidência**

`````ts
retention-v1.ts:4-5: 'No account, revocation or revision-ledger deletion.' A lista `statements` (8-32) limpa rawIp, audit (12 meses), receipts, challenges, linkPreviews, resetPreviews e jobs, mas não student_portal.session. Não existe nenhum `DELETE FROM student_portal.session` no código (grep). Snapshot: session tem 1724 linhas e del 0. Produção (contagem agregada): 1084 sessões terminadas há mais de 30 dias (revogadas ou expiradas). O papel já tem DELETE na tabela (migrations/student-portal/0001_identity_credentials_acl_v1.sql:176-184).
`````

**Problema**

A tabela cresce indefinidamente, com hash de token, horários e vínculo de conta de sessões que não servem mais para autenticar. O histórico de sessões do Painel (sessions-read-v2) passa a varrer cada vez mais linhas mortas, porque os filtros de 'history'/'active' leem janelas de até 500 linhas.

**Correção necessária (passo a passo, linha a linha)**

1) retention-v1.ts: acrescentar ao objeto `statements` (depois da linha 21):
```ts
sessions: `WITH expired AS (SELECT id FROM student_portal.session
  WHERE COALESCE(revoked_at,expires_at)<=statement_timestamp()-interval '90 days'
  ORDER BY COALESCE(revoked_at,expires_at),id LIMIT $1 FOR UPDATE SKIP LOCKED)
  DELETE FROM student_portal.session s USING expired e WHERE s.id=e.id RETURNING 1`,
```
Com 90 dias, o prazo fica igual à retenção de IP bruto (linha 10). Atualizar o comentário 4-5.
2) Nenhum outro dado depende do id de sessões antigas: as funções attendance.read_portal_* só validam a sessão viva (migrations/attendance/0016:33-38), e incident_ack_v2 guarda account_id.
3) maintenance-health-v1.ts: não precisa mudar. Para observar o atraso da limpeza, dá para acrescentar uma contagem como em expired_ip (68-73).
4) Testes: no teste de retention (tests/student-portal/maintenance), incluir uma sessão terminada há 91 dias (apagada) e outra há 10 dias (mantida). Conferir o retorno `sessions` no objeto de contagens.
5) Validação: depois de alguns ciclos de 10 minutos, `SELECT count(*) FROM student_portal.session WHERE COALESCE(revoked_at,expires_at) < now()-interval '90 days'` tende a 0.

**Ganho**

Limita o crescimento da tabela de sessões e o volume de metadados guardados sem finalidade.

**Risco / cuidados da correção**

Baixo: o histórico de Sessões do Painel passa a mostrar apenas os últimos 90 dias de sessões encerradas.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C19** — Sessões do Portal nunca são apagadas: a retenção cobre auditoria, desafios e recibos, mas não student_portal.session ([`server/student-portal/maintenance/retention-v1.ts:4-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/maintenance/retention-v1.ts#L4-L32))

  Correção proposta por esse lote:

  1) retention-v1.ts:8-32, acrescente uma família alinhada aos 12 meses da auditoria: `sessions: \`WITH expired AS (SELECT id FROM student_portal.session WHERE expires_at<=statement_timestamp()-interval '12 months' ORDER BY expires_at,id LIMIT $1 FOR UPDATE SKIP LOCKED) DELETE FROM student_portal.session a USING expired e WHERE a.id=e.id RETURNING 1\``. O papel student_portal_app já tem DELETE (0001:176-184) e a política RLS FOR ALL (0015:74). 2) Ajuste o comentário das linhas 4-5: sessões vencidas há mais de 12 meses deixam de ser guardadas, e as revogadas e válidas continuam. 3) Se o volume crescer, crie numa migration um índice em `session(expires_at)` sem o filtro `revoked_at IS NULL`, porque o índice atual `student_portal_session_expiry_idx_v1` é parcial. Com o tamanho atual não é necessário. 4) Teste: em tests/student-portal/security/audit-retention-v1.test.ts (ou no teste postgres de retenção existente), uma sessão com expires_at de 13 meses atrás é removida e uma de 11 meses permanece. Registre a política na issue/documentação. Validação: `npm run verify` e, depois do deploy, `n_tup_del` de student_portal.session acima de 0 a partir do 12º mês.

</details>

---

### BD-020 · BAIXA · firstObservedAt, lastObservedAt e observations da Auditoria são sempre constantes (DELETE+INSERT) e nenhuma tela os lê

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:89-97`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L89-L97) |
| Categoria | banco-dados |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

O contrato de leitura promete histórico de observação: primeira vez vista, última vez vista e número de ocorrências. Como cada fotografia faz DELETE e INSERT da fonte, `ocorrencias` é sempre 1 e `primeiro_em` é sempre igual a `ultimo_em`, ambos com o instante da última gravação. Os três campos trafegam e são validados (linhas 222-224) sem informação e sem consumidor. `ultimo_em` continua necessário apenas para o DISTINCT ON da listagem (import-diagnostics.ts: `ORDER BY ... x.ultimo_em DESC`).

**Correção necessária (passo a passo, linha a linha)**

1) shared/gradebook-contracts/imports/import-diagnostics-v1.ts:94-96: remova `firstObservedAt`, `lastObservedAt` e `observations` da interface. Remova também as linhas 222-224 de `isAuditRecord`. ANTES:
  if (!stringWithin(value.firstObservedAt, 64) || !stringWithin(value.lastObservedAt, 64)) return false;
  if (!safeIntegerWithin(value.observations, 1, Number.MAX_SAFE_INTEGER)) return false;
DEPOIS: (removidas).
2) functions/api/gradebook/import-diagnostics.ts:89-92: remova as três propriedades de `auditRecord`. Na linha 112, tire `d.primeiro_em,d.ultimo_em,d.ocorrencias` do SELECT externo e mantenha `x.ultimo_em` no ORDER BY interno.
3) src/adm-preview/audit-preview-v1.ts:146-148: remova os valores fictícios.
4) Opcional, mesma issue [BN][CONTRATO]: migration que remove as colunas `primeiro_em` e `ocorrencias` (e a constraint importacao_diagnostico_ocorrencias_ck). Atualize o catálogo de server/gradebook/recovery/current-gradebook-schema-v1.ts e o gate de CI, se eles contam colunas.
5) Validar: testes de import-diagnostics (tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts:144 lê as colunas e deve ser ajustado se a migration for feita) e `npm run verify`.

**Ganho**

Contrato honesto, sem campos de histórico falsos. Menos validação e tráfego na listagem da Auditoria. Opcionalmente, duas colunas a menos.

**Risco / cuidados da correção**

Baixo para o contrato. Médio se incluir a migration, que mexe em catálogo e gate de CI.

---

### BD-021 · INFO · Retenção de collector_auth.challenges limitada a 500 linhas a cada 15 minutos (48 mil por dia); hoje sem acúmulo, mas a margem depende do número de coletores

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

### BD-022 · INFO · Histórico `admin_access.group_change_v1` guarda e-mails de pessoas sem prazo de retenção; a tela lê só os 100 últimos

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
