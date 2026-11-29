# Bugs e lógica

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 118 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 46 · BAIXA: 69 · INFO: 3

Parte 2 de 2.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [BUG-052](02-bugs-e-logica-parte-2.md#bug-052--baixa--pós-condição-do-add-espera-só-5-s-sem-pause-injetável-se-falhar-o-rollback-não-roda-e-fica-um-certificado-órfão) | BAIXA | Pós-condição do add espera só ~5 s, sem pause injetável; se falhar, o rollback não roda e fica um certificado órfão | [`scripts/entra/maintenance-rotate.ts:332-350`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-rotate.ts#L332-L350) |
| [BUG-053](02-bugs-e-logica-parte-2.md#bug-053--baixa--maintenance-rotate-devolve-keyids-de-antes-do-patch-que-o-próprio-graph-já-reatribuiu) | BAIXA | maintenance-rotate devolve keyIds de antes do PATCH, que o próprio Graph já reatribuiu | [`scripts/entra/maintenance-rotate.ts:352-360`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-rotate.ts#L352-L360) |
| [BUG-054](02-bugs-e-logica-parte-2.md#bug-054--baixa--hoje-da-frequência-e-o-corte-de-datas-do-coletor-seguem-o-fuso-da-agenda-do-coletor-e-não-school_time_zone_v1) | BAIXA | 'Hoje' da Frequência e o corte de datas do Coletor seguem o fuso da agenda do Coletor, e não SCHOOL_TIME_ZONE_V1 | [`server/attendance/service-v2.ts:884-890`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L884-L890) |
| [BUG-055](02-bugs-e-logica-parte-2.md#bug-055--baixa--markpreferredwait-grava-em-device_status_v2-numa-transação-sem-o-lock-do-reset-anual-e-uma-falha-dela-troca-o-lease-busy-por-erro-503) | BAIXA | markPreferredWait grava em device_status_v2 numa transação sem o lock do reset anual, e uma falha dela troca o 'lease-busy' por erro 503 | [`server/attendance/service-v2.ts:1473-1481`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1473-L1481) |
| [BUG-056](02-bugs-e-logica-parte-2.md#bug-056--baixa--conselho-recalcula-o-motivo-de-inelegibilidade-com-precedência-diferente-do-núcleo-nc-antes-de-rr-e-grava-o-motivo-errado-no-fechamento) | BAIXA | Conselho recalcula o motivo de inelegibilidade com precedência diferente do núcleo (N/C antes de R/R) e grava o motivo errado no fechamento | [`server/gradebook/application/council/relational-council-v3.ts:153-173`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L153-L173) |
| [BUG-057](02-bugs-e-logica-parte-2.md#bug-057--baixa--resumo-da-importação-notas-novas-n-soma-histórico-cadastro-e-relação-demais-campos-do-resumo-são-constantes-legadas) | BAIXA | Resumo da importação: 'Notas novas (N)' soma histórico, cadastro e Relação; demais campos do resumo são constantes legadas | [`server/gradebook/application/import/relational-import-writer.ts:129-146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L129-L146) |
| [BUG-058](02-bugs-e-logica-parte-2.md#bug-058--baixa--contsesomase-com-critério-numérico-não-conta-número-guardado-como-texto-ao-contrário-do-mesmo-critério-escrito-como-texto) | BAIXA | CONT.SE/SOMASE com critério numérico não conta número guardado como texto, ao contrário do mesmo critério escrito como texto | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:222-238`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L222-L238) |
| [BUG-059](02-bugs-e-logica-parte-2.md#bug-059--baixa--procv-ignora-erro-no-4º-argumento-e-0-1-dá-núm-em-vez-de-div0) | BAIXA | PROCV ignora erro no 4º argumento e 0^-1 dá #NÚM! em vez de #DIV/0! | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:672`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L672) |
| [BUG-060](02-bugs-e-logica-parte-2.md#bug-060--baixa--texto-que-o-excel-converte-em-número-data-hora-notação-científica-vira-valor-em-vez-de-não-suportado) | BAIXA | Texto que o Excel converte em número (data, hora, notação científica) vira #VALOR! em vez de 'não suportado' | [`server/gradebook/onedrive-sync/links/recalc/values-v1.ts:104-112`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/values-v1.ts#L104-L112) |
| [BUG-061](02-bugs-e-logica-parte-2.md#bug-061--baixa--achados-da-relação-gerados-no-servidor-não-respeitam-os-limites-de-classcodesubject-da-auditoria-com-rótulo-de-turma-longo-o-snapshot-é-recusado-e-a-auditoria-da-planilha-fica-desatualizada-audit-invalid) | BAIXA | Achados da Relação gerados no servidor não respeitam os limites de classCode/subject da Auditoria: com rótulo de turma longo, o snapshot é recusado e a Auditoria da planilha fica desatualizada (AUDIT-INVALID) | [`server/gradebook/onedrive-sync/server-audit-v1.ts:180-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/server-audit-v1.ts#L180-L249) |
| [BUG-062](02-bugs-e-logica-parte-2.md#bug-062--baixa--busca-de-conta-por-e-mail-duplicada-entre-grupos-e-acessos-em-grupos-um-400-do-graph-vira-503-em-vez-de-cair-no-filtro-por-mail) | BAIXA | Busca de conta por e-mail duplicada entre Grupos e Acessos: em Grupos, um 400 do Graph vira 503 em vez de cair no filtro por `mail` | [`server/platform/groups/groups-graph-v1.ts:146-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-graph-v1.ts#L146-L162) |
| [BUG-063](02-bugs-e-logica-parte-2.md#bug-063--baixa--falhas-da-rota-da-conciliação-são-engolidas-sem-nenhum-log-no-servidor) | BAIXA | Falhas da rota da Conciliação são engolidas sem nenhum log no servidor | [`server/student-identity/reconciliation/http-v1.ts:244-250`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L244-L250) |
| [BUG-064](02-bugs-e-logica-parte-2.md#bug-064--baixa--detalhe-da-conciliação-candidatos-casam-turma-nula-com-aluno-sem-turma-repetem-alunos-e-carregam-o-domínio-inteiro) | BAIXA | Detalhe da Conciliação: candidatos casam turma nula com aluno sem turma, repetem alunos e carregam o domínio inteiro | [`server/student-identity/reconciliation/queries-v1.ts:215-256`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L215-L256) |
| [BUG-065](02-bugs-e-logica-parte-2.md#bug-065--baixa--coordenador-de-gravação-de-fotos-engole-falhas-de-upload-commit-publicação-e-limpeza-sem-registrar-nada) | BAIXA | Coordenador de gravação de fotos engole falhas de upload, commit, publicação e limpeza sem registrar nada | [`server/student-photos/write-coordinator-v1.ts:153-247`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-coordinator-v1.ts#L153-L247) |
| [BUG-066](02-bugs-e-logica-parte-2.md#bug-066--baixa--portal-usa-o-máximo-próprio-da-prova-paralela-quando-existir-motor-e-bn-usam-sempre-av1av2-comentário-diz-o-contrário-do-código) | BAIXA | Portal usa o máximo próprio da prova paralela quando existir; motor e BN usam sempre AV1+AV2 (comentário diz o contrário do código) | [`server/student-portal/academic/academic-reader-v1.ts:426-435`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L426-L435) |
| [BUG-067](02-bugs-e-logica-parte-2.md#bug-067--baixa--population-start-valida-o-número-de-campos-da-escola-com-7-a-9-fixos-divergindo-da-regra-canônica-7-a-13-do-policy-service) | BAIXA | population-start valida o número de campos da escola com '7 a 9' fixos, divergindo da regra canônica (7 a 13) do policy-service | [`server/student-portal/admin/population-v1.ts:88-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/population-v1.ts#L88-L100) |
| [BUG-068](02-bugs-e-logica-parte-2.md#bug-068--baixa--sessions-read-v2-conta-só-alunos-matriculados-mas-encerrar-sessões-da-turma-revoga-também-as-sessões-de-alunos-assistido-status-2-da-turma-o-total-da-confirmação-fica-menor-que-o-efeito-real-e-o-comentário-afirma-uma-equivalência-falsa) | BAIXA | sessions-read-v2 conta só alunos matriculados, mas 'Encerrar sessões da turma' revoga também as sessões de alunos 'assistido' (status 2) da turma: o total da confirmação fica menor que o efeito real, e o comentário afirma uma equivalência falsa | [`server/student-portal/admin/sessions-read-v2.ts:24-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/sessions-read-v2.ts#L24-L37) |
| [BUG-069](02-bugs-e-logica-parte-2.md#bug-069--baixa--frequência-horário-e-ocorrências-devolvem-429-também-quando-o-limitador-está-indisponível-e-nunca-enviam-retry-after-esqueleto-de-rota-triplicado) | BAIXA | Frequência, Horário e Ocorrências devolvem 429 também quando o limitador está indisponível e nunca enviam Retry-After; esqueleto de rota triplicado | [`server/student-portal/composition/frequency-v2.ts:196-200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L196-L200) |
| [BUG-070](02-bugs-e-logica-parte-2.md#bug-070--baixa--janela-de-leitura-do-onedrive-trata-como-letivo-um-dia-legado-no-dia-da-semana-errado-que-o-portal-não-conta) | BAIXA | Janela de leitura do OneDrive trata como letivo um dia legado no dia da semana errado, que o Portal não conta | [`server/student-portal/composition/poll-window-v1.ts:85-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/poll-window-v1.ts#L85-L93) |
| [BUG-071](02-bugs-e-logica-parte-2.md#bug-071--baixa--fechamento-de-disciplina-ausente-da-edição-publicada-cria-disciplina-vazia-no-portal-e-entra-no-resumo-do-trimestre) | BAIXA | Fechamento de disciplina ausente da edição publicada cria disciplina vazia no Portal e entra no resumo do trimestre | [`server/student-portal/publication/term-closing-self-v1.ts:108-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/term-closing-self-v1.ts#L108-L147) |
| [BUG-072](02-bugs-e-logica-parte-2.md#bug-072--baixa--comentário-de-frequência-diz-já-faltou-cerca-de-0-dias-faltando-assim-pode-reprovar-por-falta-quando-só-há-um-dia-útil-passado) | BAIXA | Comentário de frequência diz 'Já faltou cerca de 0 dias. Faltando assim, pode reprovar por falta.' quando só há um dia útil passado | [`shared/attendance-contracts/frequency-comment-v2.ts:118-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-comment-v2.ts#L118-L160) |
| [BUG-073](02-bugs-e-logica-parte-2.md#bug-073--baixa--um-item-com-código-ou-campo-fora-do-catálogo-atual-torna-toda-a-listagem-da-auditoria-indisponível-a-reserva-de-texto-e-o-rótulo-genérico-da-tela-ficam-inalcançáveis) | BAIXA | Um item com código ou campo fora do catálogo atual torna toda a listagem da Auditoria 'indisponível'; a reserva de texto e o rótulo genérico da tela ficam inalcançáveis | [`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:158-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L158-L249) |
| [BUG-074](02-bugs-e-logica-parte-2.md#bug-074--baixa--busca-por-nome-aceita-caractere-nul-e-o-postgresql-responde-com-erro-503-unavailable-em-vez-de-pedido-inválido) | BAIXA | Busca por nome aceita caractere NUL e o PostgreSQL responde com erro (503 'unavailable') em vez de pedido inválido | [`shared/student-portal-contracts/admin-read-v2.ts:70-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-read-v2.ts#L70-L116) |
| [BUG-075](02-bugs-e-logica-parte-2.md#bug-075--baixa--endereço-antigo-da-conciliação-restaurado-da-conta-não-é-migrado-a-migração-roda-antes-da-restauração) | BAIXA | Endereço antigo da Conciliação restaurado da conta não é migrado: a migração roda antes da restauração | [`src/App.tsx:63-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L63-L88) |
| [BUG-076](02-bugs-e-logica-parte-2.md#bug-076--baixa--endereço-não-permitido-é-corrigido-num-efeito-do-pai-a-página-proibida-monta-e-dispara-leituras-antes-do-redirecionamento) | BAIXA | Endereço não permitido é corrigido num efeito do pai: a página proibida monta e dispara leituras antes do redirecionamento | [`src/App.tsx:419-428`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L419-L428) |
| [BUG-077](02-bugs-e-logica-parte-2.md#bug-077--baixa--menu-de-perfil-identifica-como-administrador-qualquer-conta-que-entra-no-centro-inclusive-acessos-delegados-1513-o-rótulo-do-gatilho-é-marcação-que-nunca-aparece) | BAIXA | Menu de perfil identifica como 'Administrador' qualquer conta que entra no Centro, inclusive acessos delegados (#1513); o rótulo do gatilho é marcação que nunca aparece | [`src/App.tsx:442-473`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L442-L473) |
| [BUG-078](02-bugs-e-logica-parte-2.md#bug-078--baixa--telas-do-adm-mostram-datas-no-fuso-do-computador-conselho-desempenho-coletor-prazo-do-relatório-conciliação-enquanto-o-pdf-e-o-portal-usam-o-fuso-da-escola) | BAIXA | Telas do ADM mostram datas no fuso do computador (Conselho, Desempenho, Coletor, prazo do relatório, Conciliação) enquanto o PDF e o Portal usam o fuso da escola | [`src/features/gradebook/council/relational-council-page-v3.tsx:816-853`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L816-L853) |
| [BUG-079](02-bugs-e-logica-parte-2.md#bug-079--baixa--auditoria-valores-de-soma-exibidos-com-ruído-de-ponto-flutuante-ex-33000000000000003) | BAIXA | Auditoria: valores de soma exibidos com ruído de ponto flutuante (ex.: '3.3000000000000003') | [`src/features/gradebook/import/audit-rules-v1.ts:340-402`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/audit-rules-v1.ts#L340-L402) |
| [BUG-080](02-bugs-e-logica-parte-2.md#bug-080--baixa--importação-manual-lê-inteiro-na-memória-um-arquivo-de-qualquer-tamanho-antes-de-recusá-lo) | BAIXA | Importação manual lê inteiro na memória um arquivo de qualquer tamanho antes de recusá-lo | [`src/features/gradebook/import/import-batch.ts:353-376`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L353-L376) |
| [BUG-081](02-bugs-e-logica-parte-2.md#bug-081--baixa--post-da-auditoria-sem-prazo-pode-prender-a-faixa-de-gravação-do-lote-se-a-conexão-parar) | BAIXA | POST da Auditoria sem prazo pode prender a faixa de gravação do lote se a conexão parar | [`src/features/gradebook/import/import-diagnostics-client-v1.ts:20-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-client-v1.ts#L20-L29) |
| [BUG-082](02-bugs-e-logica-parte-2.md#bug-082--baixa--máximo-com-mais-de-3-casas-decimais-passa-no-diagnóstico-mas-a-importação-retém-a-turmadisciplina-inteira-sem-aviso-a-validade-do-máximo-é-refeita-em-4-lugares) | BAIXA | Máximo com mais de 3 casas decimais passa no diagnóstico, mas a importação retém a turma/disciplina inteira sem aviso; a validade do máximo é refeita em 4 lugares | [`src/features/gradebook/import/import-diagnostics-v1.ts:276-302`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L276-L302) |
| [BUG-083](02-bugs-e-logica-parte-2.md#bug-083--baixa--relação-com-turma-repetida-ou-textos-acima-dos-limites-do-transporte-falha-com-mensagem-genérica) | BAIXA | Relação com turma repetida ou textos acima dos limites do transporte falha com mensagem genérica | [`src/features/gradebook/import/master-relation-v9.ts:123-141`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/master-relation-v9.ts#L123-L141) |
| [BUG-084](02-bugs-e-logica-parte-2.md#bug-084--baixa--regra-10-nota-sem-aluno-roda-na-aba-vg-com-o-layout-de-trimestre-e-só-no-caminho-de-leitura-completo-o-mesmo-arquivo-gera-avisos-diferentes-em-xlsb-e-xlsx) | BAIXA | Regra 10 ('nota sem aluno') roda na aba VG com o layout de trimestre e só no caminho de leitura completo: o mesmo arquivo gera avisos diferentes em .xlsb e .xlsx | [`src/features/gradebook/import/spreadsheet-recognizer.ts:701-735`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L701-L735) |
| [BUG-085](02-bugs-e-logica-parte-2.md#bug-085--baixa--isstudentreportworkbookv1-é-um-detector-que-pode-lançar-coluna-repetida-na-importação-de-planilhas-de-notas) | BAIXA | isStudentReportWorkbookV1 é um detector que pode lançar 'Coluna repetida' na importação de planilhas de notas | [`src/features/gradebook/import/student-report-reader-v1.ts:100-106`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-reader-v1.ts#L100-L106) |
| [BUG-086](02-bugs-e-logica-parte-2.md#bug-086--baixa--canonicalbuildms-sai-sempre-nulo-para-planilhas-bloqueadas-o-return-do-catch-é-avaliado-antes-do-finally) | BAIXA | canonicalBuildMs sai sempre nulo para planilhas bloqueadas: o return do catch é avaliado antes do finally | [`src/features/gradebook/import/use-import-batch.ts:194-210`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L194-L210) |
| [BUG-087](02-bugs-e-logica-parte-2.md#bug-087--baixa--cliente-da-sincronização-onedrive-transforma-cancelamento-durante-a-leitura-do-corpo-em-unavailable-e-a-tela-aplica-o-resultado-obsoleto) | BAIXA | Cliente da sincronização OneDrive transforma cancelamento durante a leitura do corpo em 'unavailable' e a tela aplica o resultado obsoleto | [`src/features/gradebook/onedrive-sync/onedrive-sync-client-v1.ts:32-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-client-v1.ts#L32-L44) |
| [BUG-088](02-bugs-e-logica-parte-2.md#bug-088--baixa--o-seletor-de-fonte-ou-vínculo-fecha-mesmo-quando-o-comando-falha-e-a-prévia-já-feita-se-perde) | BAIXA | O seletor de fonte ou vínculo fecha mesmo quando o comando falha, e a prévia já feita se perde | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:626-635`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L626-L635) |
| [BUG-089](02-bugs-e-logica-parte-2.md#bug-089--baixa--no-pdf-do-professor-uma-variação-negativa-menor-que-01-pp-sai-como-01-pp-u2212-fora-da-fonte-helvetica) | BAIXA | No PDF do professor, uma variação negativa menor que 0,1 p.p. sai como "?<0,1 p.p." (U+2212 fora da fonte Helvetica) | [`src/features/gradebook/performance/analytics-format-v6.ts:7-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/analytics-format-v6.ts#L7-L15) |
| [BUG-090](02-bugs-e-logica-parte-2.md#bug-090--baixa--a-quebra-de-linha-do-pdf-do-professor-corta-palavras-no-meio-nomes-instrumentos-componentes) | BAIXA | A quebra de linha do PDF do professor corta palavras no meio (nomes, instrumentos, componentes) | [`src/features/gradebook/performance/performance-analytics-pdf-v6.ts:41-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-pdf-v6.ts#L41-L58) |
| [BUG-091](02-bugs-e-logica-parte-2.md#bug-091--baixa--onde-olhar-primeiro-mostra-o-mesmo-componente-como-melhor-e-menor-resultado-quando-há-um-só-resultado-ou-todos-empatam) | BAIXA | 'Onde olhar primeiro' mostra o mesmo componente como 'Melhor' e 'Menor' resultado quando há um só resultado ou todos empatam | [`src/features/gradebook/performance/performance-student-learning-v1.tsx:97-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-student-learning-v1.tsx#L97-L140) |
| [BUG-092](02-bugs-e-logica-parte-2.md#bug-092--baixa--media-queries-de-desempenho-anuladas-por-regras-posteriores-o-3º-cartão-do-resumo-ganha-borda-direita-dupla-no-desktop) | BAIXA | Media queries de Desempenho anuladas por regras posteriores; o 3º cartão do resumo ganha borda direita dupla no desktop | [`src/features/gradebook/performance/performance-v2.css:403-808`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L403-L808) |
| [BUG-093](02-bugs-e-logica-parte-2.md#bug-093--baixa--falha-da-releitura-automática-dos-nomes-de-avaliação-aparece-como-não-foi-possível-salvar-e-o-botão-tentar-novamente-não-faz-nada) | BAIXA | Falha da releitura automática dos nomes de avaliação aparece como 'Não foi possível salvar' e o botão 'Tentar novamente' não faz nada | [`src/features/gradebook/settings/assessment-names-editor-v1.ts:59-92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/assessment-names-editor-v1.ts#L59-L92) |
| [BUG-094](02-bugs-e-logica-parte-2.md#bug-094--baixa--ajustar-avatar-recodifica-e-valida-um-retrato-que-será-descartado-e-mostra-controles-do-retrato-sem-efeito) | BAIXA | 'Ajustar avatar' recodifica e valida um retrato que será descartado e mostra controles do retrato sem efeito | [`src/features/student-photos/student-photo-panel-v1.tsx:243-267`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-panel-v1.tsx#L243-L267) |
| [BUG-095](02-bugs-e-logica-parte-2.md#bug-095--baixa--por-que-está-sem-turma-diz-tem-1-matrículas-e-usa-o-próprio-texto-como-key-pode-repetir-com-homônimos-na-mesma-turma) | BAIXA | 'Por que está sem turma' diz 'Tem 1 matrículas' e usa o próprio texto como key (pode repetir com homônimos na mesma turma) | [`src/features/student-portal-admin/accounts/record-origin-v1.tsx:22-107`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/record-origin-v1.tsx#L22-L107) |
| [BUG-096](02-bugs-e-logica-parte-2.md#bug-096--baixa--avatar-de-políticas-personalizadas-usa-a-chave-composta-da-linha-em-vez-do-accountid-foto-nunca-carrega) | BAIXA | Avatar de 'Políticas personalizadas' usa a chave composta da linha em vez do accountId: foto nunca carrega | [`src/features/student-portal-admin/settings/customized-settings-v1.tsx:144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/customized-settings-v1.tsx#L144) |
| [BUG-097](02-bugs-e-logica-parte-2.md#bug-097--baixa--rascunhos-do-calendário-escolar-e-dos-horários-não-registram-a-guarda-de-navegação-saem-sem-aviso-ao-trocar-de-área-ou-recarregar) | BAIXA | Rascunhos do calendário escolar e dos horários não registram a guarda de navegação: saem sem aviso ao trocar de área ou recarregar | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:497-506`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L497-L506) |
| [BUG-098](02-bugs-e-logica-parte-2.md#bug-098--baixa--desfazer-alterações-do-calendário-apaga-o-calendário-oficial-pré-carregado-quando-nada-foi-salvo-o-editor-de-horários-evita-isso) | BAIXA | "Desfazer alterações" do calendário apaga o calendário oficial pré-carregado quando nada foi salvo (o editor de horários evita isso) | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:896-907`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L896-L907) |
| [BUG-099](02-bugs-e-logica-parte-2.md#bug-099--baixa--catálogo-de-turmas-do-painel-ignora-o-fetch-com-autorização-sessão-revogada-401-aparece-como-acesso-indisponível-em-vez-de-abrir-o-login) | BAIXA | Catálogo de turmas do Painel ignora o fetch com autorização: sessão revogada (401) aparece como 'acesso indisponível' em vez de abrir o login | [`src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx:87-108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx#L87-L108) |
| [BUG-100](02-bugs-e-logica-parte-2.md#bug-100--baixa--ouvinte-de-permissionstatus-é-registrado-depois-da-desmontagem-e-nunca-removido) | BAIXA | Ouvinte de PermissionStatus é registrado depois da desmontagem e nunca removido | [`src/features/student-portal/auth/qr-reader-v1.tsx:348-363`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/qr-reader-v1.tsx#L348-L363) |
| [BUG-101](02-bugs-e-logica-parte-2.md#bug-101--baixa--animações-da-lista-do-boletim-anulam-o-retorno-de-toque-e-de-hover-das-linhas-e-das-setas) | BAIXA | Animações da lista do Boletim anulam o retorno de toque e de hover das linhas e das setas | [`src/features/student-portal/workspace/student-workspace-v1.css:144-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L144-L216) |
| [BUG-102](02-bugs-e-logica-parte-2.md#bug-102--baixa--esmaecimento-das-bordas-dos-cartões-de-período-nunca-aparece-quando-há-rolagem-para-os-dois-lados) | BAIXA | Esmaecimento das bordas dos cartões de período nunca aparece quando há rolagem para os dois lados | [`src/features/student-portal/workspace/student-workspace-v1.css:1537-1558`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1537-L1558) |
| [BUG-103](02-bugs-e-logica-parte-2.md#bug-103--baixa--formatdate-do-centro-configurações-e-rodapé-usa-o-fuso-do-aparelho-e-a-saúde-usa-o-fuso-da-escola) | BAIXA | formatDate do Centro (Configurações e rodapé) usa o fuso do aparelho, e a Saúde usa o fuso da escola | [`src/platform/presentation.tsx:64-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/presentation.tsx#L64-L68) |
| [BUG-104](02-bugs-e-logica-parte-2.md#bug-104--baixa--leitura-cancelada-por-navegação-consome-a-janela-de-30-s-e-deixa-a-contagem-da-conciliação-desatualizada-ou-ausente) | BAIXA | Leitura cancelada por navegação consome a janela de 30 s e deixa a contagem da Conciliação desatualizada ou ausente | [`src/platform/reconciliation-pending-v1.ts:53-99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/reconciliation-pending-v1.ts#L53-L99) |
| [BUG-105](02-bugs-e-logica-parte-2.md#bug-105--baixa--ctrlcmdclique-abrir-em-nova-aba-nas-abas-de-seção-e-na-coluna-lateral-fica-bloqueado-com-edição-aberta-ao-contrário-da-regra-global) | BAIXA | Ctrl/Cmd+clique (abrir em nova aba) nas abas de seção e na coluna lateral fica bloqueado com edição aberta, ao contrário da regra global | [`src/platform/section-links-v1.tsx:79-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/section-links-v1.tsx#L79-L81) |
| [BUG-106](02-bugs-e-logica-parte-2.md#bug-106--baixa--estado-geral-crítico-por-ip-vencido-não-tem-indicador-correspondente-e-o-painel-recalcula-regras-do-servidor) | BAIXA | Estado geral 'Crítico' por IP vencido não tem indicador correspondente, e o painel recalcula regras do servidor | [`src/platform/system-health-page-v1.tsx:419-434`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L419-L434) |
| [BUG-107](02-bugs-e-logica-parte-2.md#bug-107--baixa--recusar-uma-travessia-do-histórico-com-rascunho-aberto-só-desfaz-um-voltar-de-um-passo-avançar-ou-salto-pelo-menu-do-voltar-avançam-mais-e-sobrescrevem-entradas) | BAIXA | Recusar uma travessia do histórico com rascunho aberto só desfaz um 'Voltar' de um passo: 'Avançar' ou salto pelo menu do Voltar avançam mais e sobrescrevem entradas | [`src/shared/forms/draft-navigation-v1.ts:69-95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L69-L95) |
| [BUG-108](02-bugs-e-logica-parte-2.md#bug-108--baixa--o-próprio-salvamento-do-formulário-dispara-há-atualizações-a-conferir-revise-os-dados-antes-de-salvar-na-mesma-aba) | BAIXA | O próprio salvamento do formulário dispara 'Há atualizações a conferir… revise os dados antes de salvar' na mesma aba | [`src/shared/forms/draft-navigation-v1.ts:125-135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L125-L135) |
| [BUG-109](02-bugs-e-logica-parte-2.md#bug-109--baixa--duas-listas-de-regex-diferentes-para-módulo-ausente-css-ausente-após-deploy-mostra-a-mensagem-de-recarregar-mas-nunca-recarrega-sozinho) | BAIXA | Duas listas de regex diferentes para 'módulo ausente': CSS ausente após deploy mostra a mensagem de recarregar, mas nunca recarrega sozinho | [`src/shared/live-data/route-load-failure-v1.ts:4-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/route-load-failure-v1.ts#L4-L42) |
| [BUG-110](02-bugs-e-logica-parte-2.md#bug-110--baixa--preferência-de-visão-marcada-como-já-salva-na-conta-antes-do-put-falha-ou-resposta-não-ok-nunca-é-reenviada) | BAIXA | Preferência de visão marcada como 'já salva na conta' antes do PUT; falha ou resposta não-OK nunca é reenviada | [`src/shared/ui/session-view-v1.ts:52-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/session-view-v1.ts#L52-L89) |
| [BUG-111](02-bugs-e-logica-parte-2.md#bug-111--baixa--portal-do-aluno-não-recarrega-sozinho-quando-um-chunk-sob-demanda-some-após-publicação-entrada-após-sair-ou-sessão-perdida-a-raiz-inteira-vira-erro) | BAIXA | Portal do Aluno não recarrega sozinho quando um chunk sob demanda some após publicação (entrada após Sair ou sessão perdida): a raiz inteira vira erro | [`src/student-portal/diagnostic-boundary-v1.tsx:14-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/diagnostic-boundary-v1.tsx#L14-L29) |
| [BUG-112](02-bugs-e-logica-parte-2.md#bug-112--baixa--simulador-de-toque-do-preview-quebra-no-safarifirefox-de-desktop-e-deixa-a-seleção-de-texto-travada) | BAIXA | Simulador de toque do preview quebra no Safari/Firefox de desktop e deixa a seleção de texto travada | [`src/student-portal/preview-mouse-swipe-v1.ts:12-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/preview-mouse-swipe-v1.ts#L12-L28) |
| [BUG-113](02-bugs-e-logica-parte-2.md#bug-113--baixa--css-global-fora-de-layer-anula-os-utilitários-tailwind-dos-mesmos-elementos-min-h-svh-vira-100vh-borda-do-login-ignorada) | BAIXA | CSS global fora de @layer anula os utilitários Tailwind dos mesmos elementos (min-h-svh vira 100vh; borda do login ignorada) | [`src/styles.css:110-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L110-L122) |
| [BUG-114](02-bugs-e-logica-parte-2.md#bug-114--baixa--teste-de-webhook-da-prévia-informa-recusado-quando-só-a-exclusão-falhou-e-deixa-assinatura-órfã-por-1-hora) | BAIXA | Teste de webhook da prévia informa 'recusado' quando só a exclusão falhou e deixa assinatura órfã por 1 hora | [`workers/notas-onedrive-sync/index.ts:226-240`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L226-L240) |
| [BUG-115](02-bugs-e-logica-parte-2.md#bug-115--baixa--erros-do-painel-do-onedrive-pastas-prévia-status-comandos-viram-unavailable-sem-log-em-nenhum-dos-dois-lados) | BAIXA | Erros do painel do OneDrive (pastas, prévia, status, comandos) viram 'unavailable' sem log em nenhum dos dois lados | [`workers/notas-onedrive-sync/index.ts:337-339`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L337-L339) |
| [BUG-116](02-bugs-e-logica-parte-2.md#bug-116--info--o-limite-de-tamanho-do-valor-de-preferência-diverge-entre-o-contrato-2048-unidades-utf-16-e-o-check-do-banco-4096-bytes-do-texto-jsonb) | INFO | O limite de tamanho do valor de preferência diverge entre o contrato (2048 unidades UTF-16) e o CHECK do banco (4096 bytes do texto jsonb) | [`server/gradebook/application/settings/view-preferences-v1.ts:54-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/view-preferences-v1.ts#L54-L62) |
| [BUG-117](02-bugs-e-logica-parte-2.md#bug-117--info--leituras-de-frequência-status-monthly-summary-são-contadas-na-cota-de-escrita-do-centro) | INFO | Leituras de Frequência ('status', 'monthly-summary') são contadas na cota de escrita do Centro | [`server/http/admin-rate-limit-v1.ts:58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L58) |
| [BUG-118](02-bugs-e-logica-parte-2.md#bug-118--info--termclosingsummaryv1-não-valida-que-o-modo-da-mensagem-bate-com-mode-ao-contrário-de-termclosingv1) | INFO | termClosingSummaryV1 não valida que o modo da mensagem bate com 'mode', ao contrário de termClosingV1 | [`shared/student-portal-contracts/term-closing-v1.ts:73-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/term-closing-v1.ts#L73-L82) |

## Achados

### BUG-052 · BAIXA · Pós-condição do add espera só ~5 s, sem pause injetável; se falhar, o rollback não roda e fica um certificado órfão

| Campo | Valor |
|---|---|
| Local | [`scripts/entra/maintenance-rotate.ts:332-350`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-rotate.ts#L332-L350) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C06 |
| Outros locais | [`scripts/entra/maintenance-rotate.ts:385-401`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-rotate.ts#L385-L401)<br>[`scripts/entra/maintenance-rotate.ts:454-481`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-rotate.ts#L454-L481)<br>[`.github/workflows/entra-maintenance.yml:372-393`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L372-L393) |

**Evidência**

`````ts
scripts/entra/maintenance-rotate.ts:336-342
```ts
  for (let attempt = 0; !created && attempt < 5; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    after = await readTarget(fetcher, token, input.target, objectId);
```
comparado com :385-401 (remove) e :454-481 (finalize): `const pause = input.pause ?? (...)` e `for (let attempt = 0; attempt < 10; attempt++)`.
.github/workflows/entra-maintenance.yml:374 `if [ "$status" -ne 0 ] && [ "$secret_written" != "true" ] && [ -n "$graph_key_id" ]; then` e :393 `graph_key_id="$(jq -r '.newGraphKeyId // empty' ...)"`.
`````

**Problema**

Depois do PATCH, o add tolera no máximo 5 leituras defasadas, cerca de 5 s, usando setTimeout fixo. Remove e finalize, para o mesmo tipo de convergência eventual do Graph, toleram 10 tentativas e aceitam `pause` injetável, o que permite testar a espera. Se a réplica demorar mais, o script lança 'add-certificate-postcondition-failed' sem imprimir nada no stdout. O PATCH, porém, já foi aplicado. No workflow, graph_key_id fica vazio, o trap de rollback (linha 374) não remove nada e o certificado novo fica órfão no Entra. A partir daí cada nova 'rotate' é bloqueada (exige 2 certificados, linha 287) até alguém rodar repair-orphan manualmente. A variante do add sem pause injetável também não tem teste de convergência, enquanto remove e finalize têm (testes com staleReadsAfterPatch).

**Correção necessária (passo a passo, linha a linha)**

1) scripts/entra/maintenance-rotate.ts:275-285. Acrescentar `pause?: (ms: number) => Promise<void>;` à entrada de addRotationCertificate, como em removeExactCertificate (linha 369).
2) Linhas 332-350. Usar o mesmo padrão de convergência das outras operações.
ANTES:
```ts
  let after = await readTarget(fetcher, token, input.target, objectId);
  let created = after.keys.find(...);
  for (let attempt = 0; !created && attempt < 5; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    after = await readTarget(...);
    created = after.keys.find(...);
  }
```
DEPOIS:
```ts
  const pause = input.pause ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
  let after = await readTarget(fetcher, token, input.target, objectId);
  let created = after.keys.find(isNew);
  for (let attempt = 0; !created && attempt < 9; attempt++) {
    await pause(1000);
    after = await readTarget(fetcher, token, input.target, objectId);
    created = after.keys.find(isNew);
  }
```
com `const isNew = (key) => key.displayName === input.displayName && key.key === input.certificateDerBase64;`, para não repetir o predicado das linhas 334 e 340.
3) tests/entra/maintenance-rotate.test.ts: novo caso de add com `statefulFetcher(..., { staleReadsAfterPatch: 6 })` e `pause = vi.fn(async () => undefined)`, esperando sucesso e `pause` chamado 6 vezes.
Validação: `npx vitest run tests/entra/maintenance-rotate.test.ts`.

**Ganho**

Menos certificados órfãos e menos intervenção manual (repair-orphan) por atraso de replicação. As três operações passam a ter o mesmo comportamento de espera, e o add ganha cobertura de teste.

**Risco / cuidados da correção**

Baixo: só aumenta a tolerância de espera, limitada a cerca de 9 s, bem abaixo do timeout de 35 min do job.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Depois do PATCH, o add faz 1 leitura mais até 5 novas tentativas com setTimeout fixo de 1 s (336-342). remove e finalize fazem até 10 leituras e aceitam `pause` injetável (369, 385-401, 411, 454-481). Se a pós-condição falhar, o script lança erro sem escrever no stdout (main, 496-506). Com isso, graph_key_id fica vazio (workflow 393), o trap de rollback não age (374) e o certificado fica órfão. A próxima 'rotate' passa a exigir repair-orphan (workflow 287 e 451+). Só remove e finalize têm teste com staleReadsAfterPatch (linhas 194 e 250 do teste); o add não tem nenhum. A conta da correção está certa: com staleReadsAfterPatch: 6, a leitura inicial e as tentativas 0-4 são obsoletas, a tentativa 5 vê o estado novo e pause é chamado 6 vezes. Severidade baixa é justa, porque existe caminho manual de recuperação.

</details>

---

### BUG-053 · BAIXA · maintenance-rotate devolve keyIds de antes do PATCH, que o próprio Graph já reatribuiu

| Campo | Valor |
|---|---|
| Local | [`scripts/entra/maintenance-rotate.ts:352-360`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-rotate.ts#L352-L360) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C06 |
| Outros locais | [`scripts/entra/maintenance-rotate.ts:285-293`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-rotate.ts#L285-L293)<br>[`.github/workflows/entra-maintenance.yml:393-403`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L393-L403)<br>[`server/auth/technical-identity.ts:20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/technical-identity.ts#L20)<br>[`tests/entra/maintenance-rotate.test.ts:129-137`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/entra/maintenance-rotate.test.ts#L129-L137) |

**Evidência**

`````ts
scripts/entra/maintenance-rotate.ts:221-229: preservedPatchKey não envia keyId (`return { type: 'AsymmetricX509Cert', usage: 'Verify', key: key.key, displayName: key.displayName, ...}`)
:311 `const { keys } = await readTarget(fetcher, token, input.target, objectId);` (leitura anterior ao PATCH)
:317-318 `const previousActive = keys.find((key) => key.slot === previousActiveSlot)!;\n  const staleSameSlot = keys.find((key) => key.slot === input.slot)!;`
:330 `await patchKeys(fetcher, token, objectId, [...preserved, newKey], 'add-certificate');`
:357-358 `previousActiveKeyId: previousActive.keyId,\n    staleSameSlotKeyId: staleSameSlot.keyId,`
tests/entra/maintenance-rotate.test.ts:49-54 simula a reatribuição (OLD_B → REASSIGNED_OLD_B), mas as linhas 134-135 esperam `previousActiveKeyId: OLD_B, staleSameSlotKeyId: OLD_A`, que são IDs que deixam de existir depois do PATCH.
`````

**Problema**

Para preservar os certificados existentes, o PATCH não envia keyId. O Graph então gera keyIds novos para eles, e o teste do próprio script modela esse comportamento. Mesmo assim, addRotationCertificate devolve previousActiveKeyId e staleSameSlotKeyId lidos antes do PATCH, ou seja, IDs que já não existem no Entra. Quem usar esses valores para remover ou correlacionar um certificado recebe 'key-to-remove-missing' ou uma informação errada. Os campos também não têm consumidor: o workflow lê só `.newGraphKeyId` (.github/workflows/entra-maintenance.yml:393). O mesmo efeito invalida o keyId gravado na credencial de runtime (workflow 395-403): o PATCH do finalize (linhas 450-453, de novo sem keyId) reatribui os IDs, e o secret do Pages passa a guardar um keyId inexistente. O runtime só valida que o campo é um UUID (server/auth/technical-identity.ts:20).

**Correção necessária (passo a passo, linha a linha)**

1) scripts/entra/maintenance-rotate.ts:343-360. Obter os IDs da leitura posterior ao PATCH pela identidade do certificado, que já é verificada na pós-condição.
ANTES:
```ts
  if (
    after.keys.length !== 3 ||
    !created ||
    !after.keys.some((key) => certificateIdentity(key) === previousActiveIdentity) ||
    !after.keys.some((key) => certificateIdentity(key) === staleSameSlotIdentity)
  ) {
    throw new MaintenanceRotationError('add-certificate-postcondition-failed');
  }
  return { ..., previousActiveKeyId: previousActive.keyId, staleSameSlotKeyId: staleSameSlot.keyId, newGraphKeyId: created.keyId };
```
DEPOIS:
```ts
  const activeAfter = after.keys.find((key) => certificateIdentity(key) === previousActiveIdentity);
  const staleAfter = after.keys.find((key) => certificateIdentity(key) === staleSameSlotIdentity);
  if (after.keys.length !== 3 || !created || !activeAfter || !staleAfter) {
    throw new MaintenanceRotationError('add-certificate-postcondition-failed');
  }
  return { ..., previousActiveKeyId: activeAfter.keyId, staleSameSlotKeyId: staleAfter.keyId, newGraphKeyId: created.keyId };
```
Alternativa mínima, já que não há consumidor: remover previousActiveKeyId e staleSameSlotKeyId do tipo (linhas 290-291) e do retorno (357-358).
2) tests/entra/maintenance-rotate.test.ts:134-135: passar a esperar REASSIGNED_OLD_B e REASSIGNED_OLD_A, ou remover essas expectativas se os campos forem retirados. O `removedStaleKeyId` do finalize (linha 474) pode ficar como está, porque identifica o certificado removido no momento da remoção.
3) Credencial de runtime: registrar em docs/infra/ENTRA_MAINTENANCE_OIDC.md que o `keyId` gravado vale só no momento da criação. Retirar o campo do schema do runtime seria mudança de contrato (technical-identity.ts:20) e exige issue própria.
Validação: `npx vitest run tests/entra/maintenance-rotate.test.ts`.

**Ganho**

As saídas do script passam a refletir o estado real do Entra, sem IDs fantasmas que levariam a remoções falhas ou a diagnósticos errados.

**Risco / cuidados da correção**

Baixo: nenhum consumidor lê esses campos hoje. Só o teste precisa de ajuste.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no código e no teste. preservedPatchKey (221-229) não envia keyId. O próprio teste modela a reatribuição pelo Graph (tests/entra/maintenance-rotate.test.ts:49-54 e 62), e finalizeRotation já usa os IDs da leitura posterior (471, 473). Mesmo assim, addRotationCertificate devolve previousActive.keyId e staleSameSlot.keyId lidos antes do PATCH (357-358), e o teste consolida esses valores obsoletos (134-135: OLD_B, OLD_A). Grep: o workflow lê apenas `.newGraphKeyId` (entra-maintenance.yml:393) e apaga add-result.json em seguida (446). Os dois campos não têm consumidor. A observação sobre o keyId do secret de runtime ficar obsoleto depois do finalize é correta e tem impacto nulo hoje, porque technical-identity.ts:20 só valida o formato UUID. A severidade baixa e a correção (preferencialmente remover os campos, ou obtê-los pela identidade do certificado) estão adequadas.

</details>

---

### BUG-054 · BAIXA · 'Hoje' da Frequência e o corte de datas do Coletor seguem o fuso da agenda do Coletor, e não SCHOOL_TIME_ZONE_V1

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:884-890`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L884-L890) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X9, C02 |
| Outros locais | [`migrations/attendance/0030_portal_frequency_pending_v2.sql:63-65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0030_portal_frequency_pending_v2.sql#L63-L65)<br>[`server/attendance/service-v2.ts:305`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L305)<br>[`server/attendance/service-v2.ts:887-888`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L887-L888)<br>[`server/student-portal/composition/frequency-v2.ts:149`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L149)<br>[`server/student-portal/composition/schedule-v1.ts:124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/schedule-v1.ts#L124)<br>[`shared/student-portal-contracts/policy-v1.ts:86-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/policy-v1.ts#L86-L89) |

**Evidência**

`````ts
83    timezone: z
84      .string()
85      .min(1)
86      .max(80)
87      .regex(/^[A-Za-z][\w+-]*(?:\/[\w+-]+)*$/u)
88      .refine((value) => { ... new Intl.DateTimeFormat('pt-BR', { timeZone: value }) ... })

migrations/attendance/0030_portal_frequency_pending_v2.sql:63
  SELECT (clock_timestamp() AT TIME ZONE COALESCE(schedule_json->>'timezone','America/Bahia'))::date::text INTO v_today

server/attendance/service-v2.ts:305 e 887-888: AT TIME ZONE COALESCE(schedule_json->>'timezone','${SCHOOL_TIME_ZONE_V1}')

Já o Horário do Portal (server/student-portal/composition/schedule-v1.ts:124):
  (clock_timestamp() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date::text AS today

E a política do Portal normaliza (shared/student-portal-contracts/policy-v1.ts:86-89):
  timezone: z.enum([SCHOOL_TIME_ZONE_V1, LEGACY_SCHOOL_TIME_ZONE_V1]).transform(() => SCHOOL_TIME_ZONE_V1)
`````

**Problema**

shared/school-time-zone-v1.ts:1-7 declara America/Bahia como 'a única fonte de toda data e hora'. Mas o 'hoje da escola' da Frequência sai de attendance.school_state_v2.schedule_json->>'timezone', o fuso da agenda gravada pelo Coletor Windows via 'save-settings'. O schema frequencyScheduleV2.timezone (shared/attendance-contracts/frequency-v2.ts:83-101) aceita qualquer zona IANA válida. Os pontos que usam esse fuso:
- migrations/attendance/0030_portal_frequency_pending_v2.sql:63-65 (read_portal_frequency_v4): o 'today' do Portal decide o 'HOJE' do calendário, o que é 'a confirmar' (pendingTodayV2), quando o dia conta (frequencyCountV2) e o 'restam N dias letivos' (composition/frequency-v2.ts:149);
- server/attendance/service-v2.ts:887-888 (checkCollectionClock): corte de datas futuras da coleta;
- server/attendance/service-v2.ts:305 (summaryInTx).
O Horário (server/student-portal/composition/schedule-v1.ts:124), a política (policy-v1.ts:86-89) e o fallback do aparelho (frequency-page-v3.tsx:587-590) usam o fuso fixo da escola.
Caso concreto: agenda salva com 'America/Manaus' (UTC−4, aceita por regex + Intl) no instante 2026-11-25T03:30:00Z. O Horário diz hoje = 2026-11-25 (00:30 na Bahia). A Frequência diz HOJE = 2026-11-24 (23:30 em Manaus): o dia 24 ainda não conta como encerrado e o 'restam' fica com um dia a mais. Com America/Bahia ou America/Sao_Paulo o resultado é igual hoje, então a divergência é latente.

**Correção necessária (passo a passo, linha a linha)**

Não alterar o contrato da agenda do Coletor (frequency-v2.ts:83-101). O Coletor Windows, fora deste repositório, grava e lê esse campo para o próprio agendamento. Corrigir apenas o 'hoje' calculado no servidor:
1) server/attendance/service-v2.ts:886-889 (checkCollectionClock). ANTES:
  (clock_timestamp() AT TIME ZONE COALESCE(schedule_json->>'timezone','${SCHOOL_TIME_ZONE_V1}'))::date::text AS today,
  ($2::timestamptz AT TIME ZONE COALESCE(schedule_json->>'timezone','${SCHOOL_TIME_ZONE_V1}'))::date::text AS observed_day
DEPOIS:
  (clock_timestamp() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date::text AS today,
  ($2::timestamptz AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date::text AS observed_day
Manter `FROM attendance.school_state_v2 WHERE academic_year=$1` para preservar o comportamento sem linha. Ajustar o comentário da linha 884.
2) server/attendance/service-v2.ts:303-307 (só se summaryInTx não for removido pelo achado do 'monthly-summary'). DEPOIS: `SELECT (clock_timestamp() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date::text AS today`, sem parâmetro e sem subselect. Atualizar o comentário da linha 303.
3) Nova migration migrations/attendance/0031_portal_frequency_school_zone_v2.sql, com o mesmo envelope da 0030: BEGIN, lock_timeout/statement_timeout, GRANT CREATE ON SCHEMA attendance TO frequency_portal_bridge_v2, SET LOCAL ROLE frequency_portal_bridge_v2, CREATE OR REPLACE FUNCTION attendance.read_portal_frequency_v4 idêntica à 0030, restauração do papel, REVOKE e COMMIT. Única diferença: trocar as linhas 63-65 por `v_today:=(clock_timestamp() AT TIME ZONE 'America/Bahia')::date::text;`. Assinatura, dono, grants e formato da resposta ficam iguais, então a ordem de aplicação em relação ao servidor é indiferente.
4) Comentário de src/features/student-portal/redesign/frequency-page-v3.tsx:702: trocar '(the collection agenda's timezone)' por '(the school's time zone)'.
5) Testes: em tests/attendance/frequency-pending-today-v2.test.ts ou postgres-v2.test.ts, salvar a agenda com 'America/Manaus' e conferir que read_portal_frequency_v4 e a recusa de data futura usam a data da Bahia. Para isso, comparar `today` com `(clock_timestamp() AT TIME ZONE 'America/Bahia')::date::text` na mesma transação.
6) Validar: `grep -rn "schedule_json->>'timezone'" server` sem resultado e `npx vitest run` só do arquivo de teste alterado.

**Ganho**

Um único 'hoje' da escola em Frequência, Horário, calendário e Coletor, cumprindo a regra declarada em school-time-zone-v1.ts; remove um subselect por leitura.

**Risco / cuidados da correção**

Baixo; requer migration nova da função e checagem dos valores gravados antes do deploy.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C02** — Duas fontes de fuso no SQL do Portal: 'hoje' segue a agenda do Coletor, matrícula e validFrom usam America/Bahia fixo ([`migrations/attendance/0030_portal_frequency_pending_v2.sql:63-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0030_portal_frequency_pending_v2.sql#L63-L68))

  Correção proposta por esse lote:

  Tratar em issue própria (contrato de frequência), em duas etapas:
  1. Confirmar sem escrita o valor gravado: `SELECT schedule_json->>'timezone', report_schedule_json->>'timezone' FROM attendance.school_state_v2 WHERE academic_year=2026;` e conferir no repositório do Coletor qual zona ele envia em 'save-settings'/'save-report-settings'.
  2. Restringir só a ESCRITA, mantendo a leitura tolerante: em shared/attendance-contracts/frequency-v2.ts, dentro do superRefine de frequencyScheduleWriteV2 (:148), acrescentar `if (schedule.timezone !== SCHOOL_TIME_ZONE_V1) ctx.addIssue({ code: 'custom', path: ['timezone'], message: 'Fuso horário inválido.' });`, e o mesmo refinamento em frequencyReportScheduleV2 (:192-194) — NÃO alterar frequencyScheduleV2.shape.timezone (:83), para que agendas antigas continuem legíveis (comentário :143-147). Importar SCHOOL_TIME_ZONE_V1 de shared/school-time-zone-v1.ts.
  3. Só depois de toda agenda gravada estar em America/Bahia: na próxima recriação de read_portal_frequency_v4 (pode ser a mesma migration do achado da regra de sessão, como dono frequency_portal_bridge_v2, no molde de 0030:10-13/:76-78), substituir 0030:63-65 por `v_today:=(clock_timestamp() AT TIME ZONE 'America/Bahia')::date::text;`; e em server/attendance/service-v2.ts:305 e :887-888 trocar `COALESCE(...schedule_json->>'timezone'...,'${SCHOOL_TIME_ZONE_V1}')` por `'${SCHOOL_TIME_ZONE_V1}'`, mantendo o mesmo 'hoje' no Coletor, no servidor e no Portal. O GRANT/POLICY de leitura de school_state_v2 dado à ponte (0012:18-19) só pode ser retirado se nenhum outro leitor da ponte o usar (conferir por grep nas migrations).
  Testes: caso novo de contrato (agenda com 'America/Manaus' recusada na escrita e aceita na leitura); tests/attendance/native-stack-v2.integration.test.ts (v4) e os testes de relógio da coleta em tests/attendance/postgres-v2.test.ts.
  Validação: `npm run verify`; Portal (Frequência) e coleta respondendo normalmente.

</details>

<details><summary>Notas da verificação</summary>

Verificador: A divergência existe: read_portal_frequency_v4 (0030:63-65), checkCollectionClock (service-v2.ts:887-888) e summaryInTx (305) usam como 'hoje' o fuso da agenda do Coletor, que aceita qualquer zona IANA. O Horário (schedule-v1.ts:124) e a política (policy-v1.ts:86-89) usam o fuso fixo, e o comentário de frequency-page-v3.tsx:702 confirma a dependência. Porém a correção proposta mudava o contrato do Coletor Windows, cujo código não está no repositório, para um enum com transform. A agenda só é editada lá (frequency-panel-v2.tsx:433), e o Coletor usa o campo no zoneinfo para agendar. Restringir o schema pode recusar salvamentos do Coletor e alterar o valor que ele lê de volta. O mesmo efeito se obtém sem tocar no contrato: o servidor passa a calcular 'hoje' sempre com SCHOOL_TIME_ZONE_V1. Também registrei que hoje o impacto é nulo se a agenda guardar America/Bahia ou America/Sao_Paulo.

</details>

---

### BUG-055 · BAIXA · markPreferredWait grava em device_status_v2 numa transação sem o lock do reset anual, e uma falha dela troca o 'lease-busy' por erro 503

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:1473-1481`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1473-L1481) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C08 |
| Outros locais | [`server/attendance/service-v2.ts:2361`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2361)<br>[`server/attendance/service-v2.ts:2203`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2203)<br>[`server/attendance/service-v2.ts:2241`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2241) |

**Evidência**

`````ts
service-v2.ts:1473-1480: `INSERT INTO attendance.device_status_v2(academic_year,device_id,last_seen_at,lease_waiting_since) VALUES(...) ON CONFLICT(academic_year,device_id) DO UPDATE ...`. Chamada em 2361-2366:
  } catch (error) {
    if (error instanceof FrequencyErrorV2 && error.detail === PREFERRED_WAIT_DETAIL_V2)
      await database.transaction((tx) => markPreferredWait(tx, input.academicYear, device(actor)));
    throw error;
  }
Essa transação não chama lockResetWriterV1, lockYearResetSharedV1 nem lockDevice. O próprio arquivo define a regra em 2203-2209: "Its one write that a reset must see, a device showing up for the first time, takes the year's lock first", e statusOperation (2241-2247) chama recordFrequencyResetWriteV2 quando a linha do dispositivo é inserida.
`````

**Problema**

1) Se a desistência de lease ocorrer durante ou logo após um reset do ano (resetFrequencyYearV2 apaga device_status_v2, linha 2429), o INSERT recria a linha do dispositivo sem o lock do reset e sem registrar a escrita (record_reset_write_v2). É exatamente o que a regra do arquivo proíbe. 2) Se essa segunda transação falhar (por exemplo 55P03 ou queda de conexão), a exceção dela substitui o erro original: em vez do 409 'lease-busy' (rotina, ignorado no rastro em frequency-http-v2.ts:44), o Coletor recebe 503 'unavailable' e uma falha falsa é gravada no rastro de 7 dias.

**Correção necessária (passo a passo, linha a linha)**

1. service-v2.ts:1473-1481: trocar o upsert por um UPDATE puro. A linha sempre existe nesse fluxo, porque o computador já fez status ou lease antes:
  UPDATE attendance.device_status_v2 SET last_seen_at=clock_timestamp(),
    lease_waiting_since=CASE WHEN lease_waiting_since>clock_timestamp()-$3::integer*interval '1 second' THEN lease_waiting_since ELSE clock_timestamp() END
  WHERE academic_year=$1 AND device_id=$2::uuid
2. service-v2.ts:2362-2366: proteger contra o reset e preservar o erro original:
  if (error instanceof FrequencyErrorV2 && error.detail === PREFERRED_WAIT_DETAIL_V2)
    await database.transaction(async (tx) => {
      await lockYearResetSharedV1(tx);
      await markPreferredWait(tx, input.academicYear, device(actor));
    }).catch(() => undefined);
  throw error;
3. Teste: o caso 'the preferred computer sends the frequency; a reserve waits, then covers for it' (tests/attendance/postgres-v2.test.ts:428-472) continua válido, porque o reserva já fez lease antes de esperar. Acrescentar um caso em que markPreferredWait falha (mock de transaction rejeitando) e verificar que o erro propagado continua com code 'lease-busy'.
Validação: npm run verify.

**Ganho**

Mantém a regra de que toda escrita do ano visível ao reset passa pelo lock e evita 503 e falhas falsas no rastro quando só o registro da espera falha.

**Risco / cuidados da correção**

Baixo. A única diferença é não criar a linha quando ela não existe, o que nesse fluxo só ocorreria logo após um reset, e então o próximo status a recria pelo caminho correto.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. markPreferredWait (1473-1481) faz um upsert em device_status_v2 numa transação própria (2362-2365) sem lockYearResetSharedV1 nem recordFrequencyResetWriteV2, o que contraria a regra declarada em 2203-2209. Além disso, uma exceção nessa segunda transação substitui o FrequencyErrorV2('lease-busy'): o `throw error` não chega a executar, e frequency-http-v2.ts:44/61 transforma a nova exceção em 503 'unavailable' e grava uma falha falsa, já que 'lease-busy' está em ROUTINE. A janela de reset é estreita, porque depois do reset a escola fica pausada e acquireLease falha antes por 'paused'. Isso justifica a severidade baixa e a confiança média, mas o desvio é real. A correção está correta. Com o UPDATE puro, a linha não é recriada depois do reset, e o lock compartilhado passa a ser só uma proteção extra. Preservar o erro original é o comportamento esperado, e a linha sempre existe porque o Coletor faz status a cada 30 s, que a insere pelo caminho travado (2241-2247).

</details>

---

### BUG-056 · BAIXA · Conselho recalcula o motivo de inelegibilidade com precedência diferente do núcleo (N/C antes de R/R) e grava o motivo errado no fechamento

> **PR #1559 (Conselho, rascunho):** esta PR já remove ou corrige este trecho. Não aplicar esta correção se a #1559 for integrada. Na #1559, eligibility() (relational-council-v3.ts:112-113) testa 'failed-repeat' antes de 'failed-no-show', na mesma ordem do núcleo, e o comentário das l.79-80 registra isso. O contrato não tem mais o campo label na elegibilidade, e motivo_elegibilidade deixa de ser gravado porque conselho_fechamento_item é removida.

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/council/relational-council-v3.ts:153-173`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L153-L173) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | resolvido/removido pela #1559 |
| Lote(s) de origem | C10, X9 |
| Outros locais | [`src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts:117-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts#L117-L125)<br>[`src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts:153-161`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts#L153-L161)<br>[`server/gradebook/application/council/relational-council-v3.ts:713`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L713)<br>[`server/gradebook/application/read-models/performance/relational-performance-v2.ts:157-161`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L157-L161) |

**Evidência**

`````ts
relational-council-v3.ts:153-166
  if (projections.some((item) => item.recovery?.classification === 'failed-no-show'))
    return { eligible: false, code: 'failed-no-show', label: 'Há recuperação marcada como não comparecimento.', ...};
  if (projections.some((item) => item.recovery?.classification === 'failed-repeat'))
    return { eligible: false, code: 'failed-repeat', ...};
:167 `if (failed > maxCouncilComponents)`
Núcleo src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts:117-125 verifica 'failed-repeat' PRIMEIRO (visibleResult 'REPROVADO', reason 'component:failed-repeat') e só depois (153-161) 'failed-no-show'. :176 também recalcula `failedComponentCount > input.maxCouncilComponents`.
O motivo é persistido no fechamento: relational-council-v3.ts:713 `motivo: student.eligibility.label`.
`````

**Problema**

O Conselho recebe do núcleo apenas state, label e councilEligibility (relational-performance-v2.ts:157-161) e re-deriva o motivo com outra ordem. Em relational-council-v3.ts:153-159, o teste `projections.some((item) => item.recovery?.classification === 'failed-no-show')` vem antes de 'failed-repeat' (160-166). No núcleo, resolve-simplified-annual-outcome-v1.ts:117-125, R/R é verificado primeiro ('REPROVADO', reason 'component:failed-repeat') e N/C só depois (153-161). Um aluno com R/R num componente e N/C em outro tem resultado calculado 'REPROVADO', mas eligibility.code 'failed-no-show' com o rótulo 'Há recuperação marcada como não comparecimento.'. Esse rótulo aparece no detalhe (relational-council-page-v3.tsx:369) e na lista de não elegíveis (page:1089) e é gravado em conselho_fechamento_item.motivo_elegibilidade (relational-council-v3.ts:713 `motivo: student.eligibility.label`). É uma regra concorrente ao núcleo (AGENTS.md), divergente num caso raro, mas possível.

**Correção necessária (passo a passo, linha a linha)**

Correção mínima: em server/gradebook/application/council/relational-council-v3.ts, mover o bloco 160-166 (failed-repeat) para antes do bloco 153-159 (failed-no-show), alinhando à ordem do núcleo (resolve-simplified-annual-outcome-v1.ts:117 antes de :153).
Correção definitiva, sem mudança de contrato: derivar o motivo do resultado já calculado pelo núcleo. No trecho 145-180 de eligibility(), depois dos testes de 'in-progress' e 'recovery', usar `annual.label`:
ANTES: os dois `if (projections.some(...))` (153-166) e `if (failed > maxCouncilComponents)` (167-173).
DEPOIS:
if (annual.label === 'REPROVADO') return { eligible: false, code: 'failed-repeat', label: 'R/R determina reprovação automática, sem deliberação do Conselho.', failedComponentCount: failed };
if (annual.label === 'REPROVADO POR NÃO COMPARECIMENTO') return { eligible: false, code: 'failed-no-show', label: 'Há recuperação marcada como não comparecimento.', failedComponentCount: failed };
if (annual.label === 'REPROVADO APÓS RECUPERAÇÃO') return { eligible: false, code: 'above-limit', label: `Reprovação em ${failed} componentes, acima do limite de ${maxCouncilComponents}.`, failedComponentCount: failed };
Os rótulos são os já existentes, sem texto novo. Os valores vêm de SIMPLIFIED_VISIBLE_ANNUAL_RESULTS_V1 (resolve-simplified-annual-outcome-v1.ts:5-17), que já é o enum do contrato (shared/gradebook-contracts/performance/relational-performance-v2.ts:147). A contagem `failed` continua só para exibição (failedComponentCount), com o mesmo filtro do núcleo. Se o responsável preferir expor `reasons[0]` do núcleo, isso exige issue [BN][CONTRATO] própria (relational-performance-v2.ts:157-161 e o schema 145-151).
Testes: em tests/gradebook/council-v3/relational-council-service-v3.test.ts, acrescentar um aluno sintético com rec_rr_mask num componente e rec_nc_mask em outro, esperando eligibility.code 'failed-repeat', calculatedResult 'REPROVADO' e, após fechar, motivo_elegibilidade com o rótulo de R/R. Os casos atuais de N/C isolado e de acima do limite devem continuar verdes.
Validar com npm run verify.

**Ganho**

Motivo exibido e gravado no fechamento coerente com o resultado calculado. Elimina um cálculo concorrente do núcleo.

**Risco / cuidados da correção**

Baixo para a reordenação. A versão via contrato exige issue própria.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X9** — Conselho recalcula 'componentes reprovados' e a precedência do resultado anual por conta própria e explica o motivo errado quando há R/R e N/C juntos ([`server/gradebook/application/council/relational-council-v3.ts:103-177`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L103-L177))

  Correção proposta por esse lote:

  Correção mínima: em server/gradebook/application/council/relational-council-v3.ts mover o bloco das linhas 160-166 (failed-repeat) para antes do bloco 153-159 (failed-no-show), alinhando com o núcleo.
  Correção completa (preferível): calcular o resultado anual uma vez e derivar o motivo de `reasons`: em readWorkspace (linhas 268-290), para cada aluno chamar `resolveSimplifiedAnnualOutcomeV1({ status, components: projections.map(p => p.recovery!), maxCouncilComponents })` quando todas as projeções existirem (ou fazer o `collect` de readRelationalPerformanceV2 também entregar o `annual` já calculado em makeRow, relational-performance-v2.ts:145-152) e mapear `annual.reasons[0]` ('component:failed-repeat' => 'failed-repeat', 'component:failed-no-show' => 'failed-no-show', 'failed-components:N:above-council-limit:M' => 'above-limit', ...) e `failedComponentCount` do próprio resultado, apagando o filtro 113-117.
  Teste: em tests de Conselho v3, caso com um componente R/R e outro N/C esperando code 'failed-repeat'.

</details>

<details><summary>Notas da verificação</summary>

Verificador: A divergência é real. O núcleo (resolve-simplified-annual-outcome-v1.ts:117-125) devolve state 'final' e 'REPROVADO' quando há R/R, antes de olhar N/C (153-161). O Conselho, em eligibility() (153-166), testa 'failed-no-show' antes de 'failed-repeat'. Um aluno com R/R num componente e N/C em outro recebe o motivo de N/C ao lado do resultado 'REPROVADO', e esse motivo é gravado em conselho_fechamento_item (linha 713). Corrijo um detalhe da evidência: não existe 'chip N/C' de elegibilidade. A linha 63 da página é o rótulo do resultado por componente, que está correto. O motivo errado aparece no Alert do detalhe (page:369) e na lista de não elegíveis (page:1089). Acrescento uma correção definitiva que dispensa mudança de contrato: calculatedAnnual.label (visibleResult) já traz a precedência do núcleo e distingue os três casos. Severidade baixa mantida.

</details>

---

### BUG-057 · BAIXA · Resumo da importação: 'Notas novas (N)' soma histórico, cadastro e Relação; demais campos do resumo são constantes legadas

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/import/relational-import-writer.ts:129-146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L129-L146) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C10 |
| Outros locais | [`src/features/gradebook/import/import-panel.tsx:602-603`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L602-L603)<br>[`shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:56-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-persistence-transport-v9.ts#L56-L87)<br>[`server/gradebook/application/import/relational-import-writer.ts:1012`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L1012)<br>[`server/gradebook/application/import/relational-import-writer.ts:1178-1182`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L1178-L1182) |

**Evidência**

`````ts
relational-import-writer.ts:129-146
  const committedWrites = { logicalSources: 0, sourceFileVersions: 0, importBatchVersions: importWritten ? 1 : 0, assessmentComponentVersions: 0,
    academicRecordVersions: Math.max(0, writes - (importWritten ? 1 : 0)), logicalSourceRecordAssociationVersions: 0, total: writes } as const;
  return { assessmentDefinitions: { total: 0, resolved: 0, blocked: 0 }, assessmentComponents: {...0}, academicRecords: {...0}, plannedWrites: committedWrites, committedWrites } as const;
`writes` também soma fechamento_historico (1012 `state.writes += await run(... fechamento_historico ...)`), vinculo_historico (522 `state.writes++`), professor/disciplina/turma/aluno/vinculo e instrumentos (977).
UI src/features/gradebook/import/import-panel.tsx:602-603: `const grades = response.summary.committedWrites.academicRecordVersions; return [grades > 0 ? `Notas novas (${grades})` : 'Dados atualizados', 'success'];`, aplicado a todo arquivo, inclusive à Relação (linha 644).
`````

**Problema**

O único número do resumo lido pela UI não conta notas. Uma Relação com 30 alunos novos mostra 'Notas novas (60+)' (aluno + vínculo + turma), embora não grave nota alguma. Uma planilha que altera um único AM mostra 'Notas novas (2)' (histórico + fechamento). Os demais campos (assessmentDefinitions, assessmentComponents, academicRecords, logicalSources, sourceFileVersions, assessmentComponentVersions, logicalSourceRecordAssociationVersions e plannedWrites idêntico a committedWrites) são sempre zero ou duplicados, resquício do antigo esquema streams/versions. O validador só exige que summary seja objeto (import-persistence-transport-v9.ts:595).

**Correção necessária (passo a passo, linha a linha)**

1) relational-import-writer.ts:54-61: acrescentar `gradeWrites: number;` a ImportStateV9 e inicializar com 0 em 1154-1161.
2) Somar só fatos de nota/fechamento: em reconcileInstrumentNotesV9 (806-811, 816-821, 825-830) trocar `state.writes += await academicRun(...)` por `const n = await academicRun(...); state.writes += n; state.gradeWrites += n;`; idem em writeClosingRowV9 (865-870, 876-893, 895-914).
3) summary(writes, importWritten) → summary(writes, gradeWrites): `academicRecordVersions: gradeWrites`. Em 1181 passar `result.gradeWrites`. Para persist-relacao o valor fica 0 e o chip mostra 'Dados atualizados'.
4) Opcional, por issue [BN][CONTRATO]: enxugar ImportPersistenceSummaryV9 (shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:56-87) para `{ committedWrites: { academicRecordVersions: number; total: number } }` e remover os zeros de summary().
5) Testes que usam esses campos: tests/gradebook/import/import-result-rows-v1.test.tsx, relational-import-performance-v11.test.ts, bounded-import-queue.test.ts, import-commit-diagnostics-v1.test.ts, relational-import-idempotency-v11.test.ts, import-commit-diagnostics-http-v1.test.ts e relational-import-native-v9.test.ts. Acrescentar caso: Relação aplicada → academicRecordVersions 0; uma nota inserida → 1.

**Ganho**

O chip da importação passa a refletir as notas e fechamentos gravados. O payload perde cerca de 15 campos constantes.

**Risco / cuidados da correção**

Baixo. A mudança é só na contagem informativa. O enxugamento do contrato exige issue própria.

<details><summary>Notas da verificação</summary>

Verificador: O achado procede integralmente. summary() (129-146) calcula academicRecordVersions como writes menos o lote de importação, e `writes` soma vinculo_historico (522), fechamento_historico (1012), cadastro, turma e instrumentos. A UI mostra esse número como 'Notas novas (N)' (import-panel.tsx:602-603), inclusive para a Relação. Os próprios testes consagram o erro: tests/gradebook/import/relational-import-native-v9.test.ts:159 espera academicRecordVersions 4 para uma Relação, que não grava nota, e relational-import-idempotency-v11.test.ts:242 espera 1 para a simples troca do nome do professor. Nenhum outro leitor de summary existe em server, workers ou functions. O state já tem academicWrites, mas ele inclui cadastro e instrumentos, então o contador separado de notas e fechamentos proposto é correto. As linhas citadas (54-61, 806-830, 865-914, 1153-1161, 1181) conferem. Ao aplicar, as expectativas desses dois testes passam a 0. Severidade baixa justa.

</details>

---

### BUG-058 · BAIXA · CONT.SE/SOMASE com critério numérico não conta número guardado como texto, ao contrário do mesmo critério escrito como texto

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:222-238`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L222-L238) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:173-193`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L173-L193) |

**Evidência**

`````ts
functions-v1.ts:225-226:
```ts
225  if (typeof criteria === 'number')
226    return (value) => typeof value === 'number' && value === criteria;
```
O critério em texto "7" passa por numberCriteriaV1 (174-181), que também aceita texto numérico:
```ts
177    (typeof value === 'string' && parseNumberTextV1(value) === n);
```
Execução no commit atual: COUNTIF({7;"7"}, 7) deu 1 e COUNTIF({7;"7"}, "7") deu 2.
`````

**Problema**

O motor trata de forma diferente dois critérios que o Excel trata igual: o Excel converte o critério numérico para texto ('=7') e conta números e textos numéricos nos dois casos. Uma nota digitada como texto ('7') numa faixa contada com =CONT.SE(B:B;C1), em que C1 é numérico, dá resultados diferentes no motor e no Excel. A prova costuma pegar o caso, mas ele vira uma divergência evitável. A confiança é média porque o comportamento do Excel pt-BR deve ser confirmado na fixture.

**Correção necessária (passo a passo, linha a linha)**

functions-v1.ts:225-226.
ANTES:
```ts
if (typeof criteria === 'number')
  return (value) => typeof value === 'number' && value === criteria;
```
DEPOIS: `if (typeof criteria === 'number') return numberCriteriaV1('', criteria);`
Antes de integrar, acrescentar à planilha FUNCOES (gerada pelos scripts que comandam o Excel, conforme o cabeçalho de tests/gradebook/fixtures/recalc-excel-v1.ts) uma célula =CONT.SE(faixa com 7 e "7";7) e confirmar o resultado salvo pelo Excel. O teste 'one formula per function' passa a cobrir o caso. Se o Excel der 1, a correção certa é a inversa: o critério em texto também não deve aceitar texto. Validar com vitest de recalc-v1.test.ts.

**Ganho**

Um critério com o mesmo significado dá o mesmo resultado nas duas formas, e cai uma fonte de divergências.

**Risco / cuidados da correção**

Depende do resultado do Excel. Por isso a correção deve ser confirmada na fixture antes de integrar.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no código e por execução. COUNTIF({7;"7"},7) deu 1 e COUNTIF({7;"7"},"7") deu 2. Os dois caminhos de criteriaV1 discordam entre si: a linha 225-226 de um lado, numberCriteriaV1 (174-181) do outro. Logo, pelo menos um deles difere do Excel, que trata da mesma forma um critério numérico e o mesmo critério escrito como texto. A correção prudentemente manda confirmar o resultado na fixture gerada pelo Excel antes de integrar, e prevê a correção inversa se for o caso. Severidade baixa adequada.

</details>

---

### BUG-059 · BAIXA · PROCV ignora erro no 4º argumento e 0^-1 dá #NÚM! em vez de #DIV/0!

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:672`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L672) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts:218-220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts#L218-L220)<br>[`server/gradebook/onedrive-sync/links/recalc/values-v1.ts:122-128`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/values-v1.ts#L122-L128) |

**Evidência**

`````ts
functions-v1.ts:672:
```ts
const exact = lastArgIsOmittedV1(args, 3) ? false : !toBooleanV1(scalarOfV1(ctx, args[3]!));
```
toBooleanV1 pode devolver um ExcelErrorV1. `!erro` é false, então a busca vira aproximada. Execução no commit atual: VLOOKUP(7, A1:B3, 2, 1/0), com A1:A3 = 1, 5, 10, deu "y". O Excel dá #DIV/0!.
evaluate-v1.ts:218-220:
```ts
218    case '^':
219      if (x === 0 && y === 0) return errorV1(ERR_V1.NUM);
220      return numberResultV1(x ** y);
```
Para 0^-1, `x ** y` é Infinity e numberResultV1 transforma em #NÚM! (36, confirmado na execução). O Excel dá #DIV/0!.
`````

**Problema**

São duas divergências em que o motor dá um palpite em vez de copiar o Excel, contrariando o princípio do módulo descrito em values-v1.ts:4-8. A prova só pega o problema quando os valores antigos passam pelo mesmo caminho. Se o 4º argumento do PROCV depende de uma célula do vínculo que passa a dar erro com os valores novos, o motor grava um valor achado por busca aproximada onde o Excel mostraria erro.

**Correção necessária (passo a passo, linha a linha)**

1) functions-v1.ts:672.
ANTES: `const exact = lastArgIsOmittedV1(args, 3) ? false : !toBooleanV1(scalarOfV1(ctx, args[3]!));`
DEPOIS:
```ts
const approximate = lastArgIsOmittedV1(args, 3) ? true : toBooleanV1(scalarOfV1(ctx, args[3]!));
if (isErrorV1(approximate)) return approximate;
const exact = !approximate;
```
2) evaluate-v1.ts:219. Antes do caso 0^0, acrescentar `if (x === 0 && y < 0) return errorV1(ERR_V1.DIV0);`.
3) Testes unitários, no mesmo arquivo do achado de ÍNDICE: VLOOKUP com 4º argumento 1/0 dá #DIV/0!; 0^-1 dá #DIV/0!; 0^0 continua #NÚM!. Validar com vitest.

**Ganho**

Duas divergências a menos em relação ao Excel e nenhum valor gravado onde o Excel mostraria erro.

**Risco / cuidados da correção**

Nenhum risco relevante. O comportamento só muda em entradas que hoje estão erradas.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado por execução. VLOOKUP(7,A1:B3,2,1/0) deu 'y', e o Excel dá #DIV/0!: `!toBooleanV1(erro)` é false (functions-v1.ts:672), e a busca vira aproximada. 0^-1 deu #NÚM! (código 36), porque numberResultV1(Infinity) transforma o resultado (evaluate-v1.ts:220); o Excel dá #DIV/0!. A correção é pequena, correta e só muda entradas que hoje estão erradas. Severidade baixa adequada.

</details>

---

### BUG-060 · BAIXA · Texto que o Excel converte em número (data, hora, notação científica) vira #VALOR! em vez de 'não suportado'

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/values-v1.ts:104-112`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/values-v1.ts#L104-L112) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/recalc/values-v1.ts:96-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/values-v1.ts#L96-L102)<br>[`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:372-375`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L372-L375) |

**Evidência**

`````ts
values-v1.ts:105-112:
```ts
105 function textToNumberV1(text: string): number | ExcelErrorV1 {
106   if (text.trim() === '') return VALUE_ERROR_V1();
107   const number = parseNumberTextV1(text);
108   if (number !== null) return number;
109   if (/^[+-]?[\d.,]+%?$/u.test(text.trim()))
110     return unsupportedV1('number written as text with separators');
111   return VALUE_ERROR_V1();
```
Execução no commit atual: "1/2"+0 e "1E3"+0 deram `{"code":15}` (#VALOR!). O Excel pt-BR dá um número de série de data e 1000. O cabeçalho do arquivo (4-8) diz que, quando o resultado do Excel depende do idioma, a fórmula é marcada como não suportada em vez de adivinhada.
`````

**Problema**

Texto com data ('10/03'), hora ('08:30'), notação científica ('1E3') ou moeda ('R$ 5') é convertido pelo Excel em aritmética, mas aqui recebe #VALOR!. Isso é um palpite e quebra a regra do próprio módulo. Quando esse texto vem de uma célula do vínculo que só aparece nos valores novos, a prova não protege e o motor grava #VALOR!.

**Correção necessária (passo a passo, linha a linha)**

values-v1.ts:109-111. Tratar como não suportado todo texto que contenha dígito e não seja um número simples. Texto sem dígito continua #VALOR!, como no Excel.
ANTES:
```ts
if (/^[+-]?[\d.,]+%?$/u.test(text.trim()))
  return unsupportedV1('number written as text with separators');
return VALUE_ERROR_V1();
```
DEPOIS:
```ts
// Dates, times, scientific notation, currency…: Excel may read them as a number.
if (/\d/u.test(text)) return unsupportedV1('text that Excel may read as a number');
return VALUE_ERROR_V1();
```
countsAsNumberV1 (functions-v1.ts:372-375) usa toNumberV1 e herda a mudança sem ajuste. Acrescentar a tradução em run-link-refresh-v1.ts:93-112, por exemplo 'texto que o Excel pode ler como número'. Teste: '1E3'+0 e '10/03'+0 lançam UnsupportedFormulaError; 'abc'+0 continua #VALOR!. Validar com vitest de recalc-v1.test.ts, em que 'one formula per function' deve continuar com 0 divergências.

**Ganho**

Fim de mais um caminho em que o motor grava #VALOR! onde o Excel mostraria um número.

**Risco / cuidados da correção**

Baixo. O motor fica mais conservador e algumas fórmulas com texto numérico passam a ser deixadas como estavam.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Executei "1/2"+0 e "1E3"+0 e os dois deram #VALOR!, enquanto o Excel pt-BR converte data, hora, notação científica e moeda. Isso contraria o princípio de values-v1.ts:4-8: o que depende do idioma deve ser marcado como não suportado, não adivinhado. A correção é conservadora e nunca grava valor errado. Ela só reduz a cobertura de aritmética com texto que contém dígitos. countsAsNumberV1 herda a mudança sem ajuste. Severidade baixa adequada.

</details>

---

### BUG-061 · BAIXA · Achados da Relação gerados no servidor não respeitam os limites de classCode/subject da Auditoria: com rótulo de turma longo, o snapshot é recusado e a Auditoria da planilha fica desatualizada (AUDIT-INVALID)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/server-audit-v1.ts:180-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/server-audit-v1.ts#L180-L249) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C12 |
| Outros locais | [`server/gradebook/onedrive-sync/write-prepared-v1.ts:212-233`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/write-prepared-v1.ts#L212-L233)<br>[`server/gradebook/onedrive-sync/write-prepared-v1.ts:401-404`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/write-prepared-v1.ts#L401-L404)<br>[`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:178-180`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L178-L180)<br>[`src/features/gradebook/import/import-diagnostics-v1.ts:741-753`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L741-L753)<br>[`server/gradebook/application/import/unbound-students-v1.ts:66-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/unbound-students-v1.ts#L66-L73) |

**Evidência**

`````ts
server-audit-v1.ts:189-190 `classCode: offer.turmaCodigo, subject: offer.disciplina,` (student-name-mismatch); :213-214 idem em classNotInRelationItemV1; :244-245 idem em studentsNotInRelationV1. Só relationReviewItemsV1 corta: :325 `classCode: origin.classCode.slice(0, 24)`.
Contrato da Auditoria: shared/gradebook-contracts/imports/import-diagnostics-v1.ts:179-180 `if (!optionalStringWithin(value.classCode, 24)) return false; if (!optionalStringWithin(value.subject, 160)) return false;`.
Contrato V9 aceita mais: import-persistence-transport-v9.ts `nonEmptyText(value.turmaCodigo, 32)` e `nonEmptyText(value.disciplina, 256)`; a turma vem do texto bruto de K3 quando não há código reconhecível (spreadsheet-recognizer.ts:750-751 `(declaredClass && classCodeV1(declaredClass)) || declaredClass || pattern.className`).
O cliente corta: src/features/gradebook/import/import-diagnostics-v1.ts:747-748 `classCode: bounded(value.classCode, 24)`, `subject: bounded(value.subject, 160)`.
import-diagnostics-snapshot-v1.ts:36-41 lança InvalidImportDiagnosticsSnapshotV1; write-prepared-v1.ts:403-404 transforma em `context.done('rejected', 'AUDIT-INVALID', null, null)`.
`````

**Problema**

Em server-audit-v1.ts:189-190 (student-name-mismatch), :213-214 (classNotInRelationItemV1) e :244-245 (studentsNotInRelationV1), os itens usam `classCode: offer.turmaCodigo` e `subject: offer.disciplina` sem corte. Só relationReviewItemsV1 corta (:325 `origin.classCode.slice(0, 24)`). O contrato da Auditoria aceita classCode com até 24 caracteres e subject com até 160 (shared/gradebook-contracts/imports/import-diagnostics-v1.ts:179-180). O pedido V9 aceita turma com até 32 e disciplina com até 256 (import-persistence-transport-v9.ts:512-513). O cliente corta ao montar a Auditoria (src/features/gradebook/import/import-diagnostics-v1.ts:747-748). Quando K3 traz um rótulo livre de 25–32 caracteres sem código de turma reconhecível (spreadsheet-recognizer.ts:750-751, sem achado header-mismatch porque classCodeV1 devolve null em audit-rules-v1.ts:186-189), esse rótulo não está na Relação. classNotInRelationItemV1 gera então um item com classCode acima de 24, replaceGradebookImportDiagnosticsSnapshotV1 lança InvalidImportDiagnosticsSnapshotV1 (import-diagnostics-snapshot-v1.ts:36-41) e a leitura termina como 'rejected/AUDIT-INVALID' (write-prepared-v1.ts:403-404), com memória nula. Nesse caso o banco recusaria a planilha de qualquer forma, porque a turma não existe na Relação (relational-import-writer.ts:1044; BN-DEC-046 14b). O prejuízo real é que a Auditoria da planilha não é regravada: os achados do leitor e o da turma não aparecem, a tela continua com o snapshot anterior e o painel mostra só o código técnico AUDIT-INVALID. Nos outros dois itens a turma existe na Relação e tem código curto. O estouro só ocorreria com disciplina de mais de 160 caracteres, e aí uma planilha que o banco aceitaria seria recusada inteira, mas isso não é realista.

**Correção necessária (passo a passo, linha a linha)**

Cortar os campos de exibição no ponto em que o servidor monta o snapshot, e não nos itens: unbound-students-v1.ts:67-73 reaproveita item.classCode nos avisos da importação manual, que aceitam 32 caracteres, e write-prepared-v1.ts:328-330 usa `${item.classCode}|${item.studentNumber}` para contar heldStudents.
1) src/features/gradebook/import/import-diagnostics-v1.ts:741-753 — extrair o mapeamento de limites para uma função exportada, por exemplo:
```ts
export function boundAuditItemV1(value: GradebookImportDiagnosticAuditItemV1): GradebookImportDiagnosticAuditItemV1 {
  return { ...value, key: value.key.slice(0, 320), message: value.message.slice(0, 300), recommendedAction: value.recommendedAction.slice(0, 500),
    ...(value.classCode ? { classCode: bounded(value.classCode, 24) } : {}), ...(value.subject ? { subject: bounded(value.subject, 160) } : {}), /* period, fieldLabel, foundValue, cause, sheetName, cellAddress como hoje */ };
}
```
e usá-la em gradebookImportDiagnosticsAuditRequestV1 (`diagnostics.map(({ studentName: _s, ...value }) => boundAuditItemV1(value))`). O servidor já importa esse módulo (teacher-workbook-preparation-v1.ts:5-9), então não é preciso criar camada nova.
2) server/gradebook/onedrive-sync/write-prepared-v1.ts:216-217 — ANTES:
```ts
const audit = context.input.origin === undefined ? base : { ...base, origin: context.input.origin };
```
DEPOIS:
```ts
const bounded = { ...base, diagnostics: base.diagnostics.map(boundAuditItemV1) };
const audit = context.input.origin === undefined ? bounded : { ...bounded, origin: context.input.origin };
```
As chaves (key) continuam completas até 320 caracteres, então a unicidade exigida em import-diagnostics-snapshot-v1.ts:37 não muda.
3) Opcional: remover o `.slice(0, 24)` redundante de server-audit-v1.ts:325.
Sem mudança de contrato nem migration.
Teste em tests/gradebook/onedrive-sync/process-workbook-v1.test.ts (ou num teste de write-prepared): planilha com turmaCodigo de 30 caracteres ausente da Relação. recordAudit deve receber o item 'student-not-in-relation' com classCode de 24 caracteres, o resultado não pode ser AUDIT-INVALID e o pedido deve seguir para persist, que o recusa como na importação manual. Validar com `npx vitest run` no arquivo alterado e com `tsc`.

**Ganho**

A planilha com rótulo de turma incomum passa a ter o achado correto na Auditoria e as demais regras seguem como na importação manual, em vez de falhar silenciosamente como AUDIT-INVALID.

**Risco / cuidados da correção**

Baixo: só trunca campos de exibição da Auditoria; chaves (key) continuam completas e únicas.

<details><summary>Notas da verificação</summary>

Verificador: O defeito existe: os três itens montados em server-audit-v1.ts usam offer.turmaCodigo e offer.disciplina sem corte, enquanto o contrato da Auditoria limita classCode a 24 e subject a 160 (import-diagnostics-v1.ts:179-180). Com isso, replaceGradebookImportDiagnosticsSnapshotV1 lança InvalidImportDiagnosticsSnapshotV1 e write-prepared-v1.ts:403-404 devolve 'rejected/AUDIT-INVALID'. O impacto, porém, está exagerado. O único caminho realista é a turma que não está na Relação (classNotInRelationItemV1), e nele o banco recusa a planilha inteira de qualquer jeito (relational-import-writer.ts:1044 'Turma ... não existe na Relação'; BN-DEC-046 14b em DECISIONS.md:369). Então 'nenhuma nota é gravada' acontece com ou sem o bug, e na importação manual também não seria gravada. Nos outros dois itens a turma está na Relação, portanto tem código curto. Lá o estouro só aconteceria com disciplina de mais de 160 caracteres em K2, o que é irreal. O efeito concreto é a Auditoria da planilha não ser atualizada (nem os achados do leitor nem o da turma) e o painel mostrar AUDIT-INVALID em vez do motivo. O caso também é raro: só um K3 de 25–32 caracteres sem código de turma reconhecível (spreadsheet-recognizer.ts:750-751) chega lá. Severidade rebaixada para baixa.

</details>

---

### BUG-062 · BAIXA · Busca de conta por e-mail duplicada entre Grupos e Acessos: em Grupos, um 400 do Graph vira 503 em vez de cair no filtro por `mail`

| Campo | Valor |
|---|---|
| Local | [`server/platform/groups/groups-graph-v1.ts:146-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-graph-v1.ts#L146-L162) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C15, X3 |
| Outros locais | [`server/platform/access-http-v1.ts:65-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/access-http-v1.ts#L65-L96)<br>[`server/platform/groups/groups-http-v1.ts:233-236`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L233-L236)<br>[`server/platform/groups/groups-http-v1.ts:414-421`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L414-L421) |

**Evidência**

`````ts
groups-graph-v1.ts:146-162:
```
async person(email) {
  try {
    return personFromGraphV1(
      await get<GraphUserV1>(`/users/${encodeURIComponent(email)}?$select=${PERSON_FIELDS_V1}`),
    );
  } catch (error) {
    if (statusOfV1(error) !== 404) throw error;
  }
  // The e-mail may differ from the sign-in name.
  const query = new URLSearchParams({ $filter: `mail eq '${odataTextV1(email)}'`, ... $top: '2' });
```
access-http-v1.ts:65-96 implementa a mesma busca e ainda trata dois casos:
```
const UNSAFE_LOOKUP_V1 = /[/\\?#%$]/u;
...
// 400: Graph does not take this text as a sign-in name.
if (!(error instanceof GraphError && (error.status === 404 || error.status === 400)))
  throw error;
```
O regex de `add-member` (groups-http-v1.ts:70-74, `/^[^\s@]{1,64}@[^\s@]{1,255}$/u`) aceita apóstrofo, `$`, `%`, `#` e `/`.
`````

**Problema**

Há duas cópias da mesma regra de busca de conta (GET /users/{texto}; se falhar, `$filter=mail eq '...'` com `$top=2`, aceitando só resultado único), e elas já divergem.

- Acessos, server/platform/access-http-v1.ts:65-96: recusa antes de qualquer chamada um texto com `/ \ ? # % $` (`UNSAFE_LOOKUP_V1`, linhas 66 e 70), devolve null e responde 404 'account-not-found'. Também trata o 400 do GET (comentário da linha 82: "Graph does not take this text as a sign-in name") como 'não é sign-in name' e segue para o filtro por `mail`.
- Grupos, groups-graph-v1.ts:146-162: `if (statusOfV1(error) !== 404) throw error;` (linha 152). Um 400 do Graph é relançado como GraphError(400). Em seguida `failureV1` (groups-http-v1.ts:414-421) o converte em 503 'unavailable' ("tente de novo") e registra `groups_failed`.

O schema de add-member (groups-http-v1.ts:70-74, `/^[^\s@]{1,64}@[^\s@]{1,255}$/u`) aceita apóstrofo, `$`, `%`, `#` e `/`. Resultado: para um endereço com apóstrofo que o Graph recuse como sign-in name, Acessos encontra a conta pelo `mail` e Grupos responde 'indisponível'. Para texto com `$` ou `/`, Acessos responde 'conta não encontrada' sem chamar o Graph, enquanto Grupos envia o texto ao Graph e pode responder 503. Nos dois casos o administrador recebe um convite a repetir algo que nunca vai funcionar, e toda correção futura dessa busca precisa ser feita em dois lugares.

**Correção necessária (passo a passo, linha a linha)**

1) server/platform/groups/groups-graph-v1.ts, ao lado de `odataTextV1` (linha 84), exporte uma única função (sem módulo novo):
```ts
/** Characters Graph would read as part of the address, not of the name. */
const UNSAFE_LOOKUP_V1 = /[/\\?#%$]/u;
/** The account with this sign-in name, or with this e-mail when only one has it. */
export async function findUserByEmailV1<T extends { id: string }>(
  env: RuntimeEnv,
  email: string,
  select: string,
): Promise<T | null> {
  if (UNSAFE_LOOKUP_V1.test(email)) return null;
  try {
    return (await graphRequest<T>({ env, path: `/users/${encodeURIComponent(email)}?$select=${select}` })).data;
  } catch (error) {
    // 400: Graph does not take this text as a sign-in name.
    if (!(error instanceof GraphError && (error.status === 404 || error.status === 400))) throw error;
  }
  const query = new URLSearchParams({ $filter: `mail eq '${odataTextV1(email)}'`, $select: select, $top: '2' });
  const page = (await graphRequest<PageV1<T>>({ env, path: `/users?${query.toString()}` })).data;
  return page.value.length === 1 ? page.value[0]! : null;
}
```
2) groups-graph-v1.ts:146-162, ANTES: o `try/catch` com `statusOfV1(error) !== 404` e o filtro por mail. DEPOIS:
```ts
async person(email) {
  const user = await findUserByEmailV1<GraphUserV1>(env, email, PERSON_FIELDS_V1);
  return user ? personFromGraphV1(user) : null;
},
```
3) server/platform/access-http-v1.ts: apague `UNSAFE_LOOKUP_V1` (linhas 65-66). Troque o corpo de `findPersonV1` (69-96) por:
```ts
const user = await findUserByEmailV1<GraphUserV1>(env, email, 'id,userPrincipalName');
return user ? { oid: user.id.toLowerCase(), email: normalizeAccessEmailV1(user.userPrincipalName ?? email) } : null;
```
Importe `findUserByEmailV1` de './groups/groups-graph-v1'. Remova `GraphError` e `graphRequest` do import da linha 18 se ficarem sem uso (o compilador acusa). `setAccessPeopleForTestsV1` (linhas 98-102) continua com a mesma assinatura.
4) groups-http-v1.ts:266-267 (`graph.person(input.personId)` com UUID) não precisa mudar: o UUID não tem caracteres inseguros e o GET por id funciona.
5) Testes: os de Grupos (tests/admin-groups-v1.test.ts, via setGroupsGraphForTestsV1) e os de Acessos (via setAccessPeopleForTestsV1) usam ports simulados e não mudam. Acrescente um teste unitário de `findUserByEmailV1` com `dependencies`/fetch simulado, em que a 1ª resposta é 400 e a 2ª `{ value:[{ id }] }`, retornando a conta. Inclua também os casos: 404 seguido de lista vazia retorna null; e-mail com `$` retorna null sem nenhuma chamada.
6) Validação: `npx tsc -p tsconfig.server.json` e `npm run verify`. Em produção, em Configurações › Grupos, adicionar um endereço inexistente com `$` deve mostrar 'pessoa não encontrada', e não 'indisponível'.

**Ganho**

Uma única regra de busca de conta, e Grupos deixa de responder 'indisponível' para e-mails que Acessos encontra. Remove cerca de 20 linhas duplicadas.

**Risco / cuidados da correção**

Baixo: muda só o tratamento de 400 e de caracteres inseguros em Grupos, igualando ao de Acessos.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X3** — Busca de pessoa no Entra duplicada (Acessos e Grupos) e só uma das cópias recusa caracteres que o Graph lê como parte do endereço ([`server/platform/groups/groups-graph-v1.ts:146-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-graph-v1.ts#L146-L162))

  Correção proposta por esse lote:

  1) Unificar: exportar de server/platform/groups/groups-graph-v1.ts uma função findEntraPersonV1(env, email) com a guarda if (/[/\\?#%$]/u.test(email)) return null; antes do GET, mantendo o retorno completo de personFromGraphV1.
  2) groups-graph-v1.ts:146-162 (person) passa a chamar essa função; access-http-v1.ts:65-96 remove UNSAFE_LOOKUP_V1/findPersonV1 e usa findEntraPersonV1, mapeando { oid: person.id.toLowerCase(), email: normalizeAccessEmailV1(person.email ?? email) } (person.email já vem de mail ?? userPrincipalName; para manter o UPN como hoje, acrescentar userPrincipalName ao retorno interno).
  3) Opcional: em groups-graph-v1.ts:132 (members) já se filtra isUserV1; aplicar o mesmo filtro no retorno de person() para garantir que só #microsoft.graph.user seja aceito.
  4) Testes: tests/admin-groups-v1.test.ts — add-member com email contendo '/' ou '%' → person-not-found sem chamada ao Graph; testes de Acessos continuam (setAccessPeopleForTestsV1 mantém a injeção).
  5) Validação: adicionar e remover um membro e conceder uma área em produção.

</details>

<details><summary>Notas da verificação</summary>

Verificador: A duplicação e a divergência existem, mas a descrição exagera em um ponto e a severidade é alta demais. Para texto com `$` (ou `/`, `?`, `#`, `%`, `\`), Acessos NÃO encontra a conta: `UNSAFE_LOOKUP_V1` (access-http-v1.ts:66 e 70) devolve null sem chamar o Graph, e a resposta é 404 'account-not-found'. Só no caso de um 400 do Graph para um texto sem esses caracteres (o apóstrofo é o exemplo plausível) Acessos cai no filtro por `mail` enquanto Grupos responde 503. O efeito real em Grupos é responder 'indisponível, tente de novo' (em vez de 'pessoa não encontrada' ou de buscar pelo e-mail) para endereços incomuns, que são raros na escola. Por isso a severidade passa para baixa. A correção proposta continua válida, com o helper no módulo de Graph de usuários já existente, sem camada nova.

</details>

---

### BUG-063 · BAIXA · Falhas da rota da Conciliação são engolidas sem nenhum log no servidor

| Campo | Valor |
|---|---|
| Local | [`server/student-identity/reconciliation/http-v1.ts:244-250`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L244-L250) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | C16 |
| Outros locais | [`functions/[[path]].ts:543-558`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L543-L558)<br>[`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:73-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L73-L76)<br>[`server/auth/access-grants-v1.ts:262-268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/access-grants-v1.ts#L262-L268) |

**Evidência**

`````ts
http-v1.ts:244-250:
  } catch (error) {
    // Database diagnostics can contain supplied cells. The transport never logs error messages/payloads.
    return responseV1(
      { contractVersion: 1, state: error instanceof HttpError ? 'invalid-request' : 'unavailable' },
      error instanceof HttpError ? error.status : 503,
    );
  }
functions/[[path]].ts:550-558: o registro `request_failed` só acontece para exceções que sobem até onRequest.
`````

**Problema**

Qualquer erro não previsto vira 503 'unavailable' sem registro algum: erro SQL, ZodError ao validar a resposta (reconciliationResponseV1.parse), falha do RPC do Portal ou `reconciliation-source-invalid` lançado por loadDomainV1. Como a exceção não chega ao onRequest, o log `request_failed` do Pages Function também não acontece. Só falhas de banco ganham diagnóstico, e apenas no cabeçalho da resposta (official-gradebook-database-v1.ts:73-76, via lastFailure). Erros de contrato, do Portal ou de lógica ficam invisíveis em produção, e o operador só vê "indisponível". A preocupação do comentário (não registrar células do relatório) se resolve registrando só o tipo do erro, como access-grants-v1.ts:262-268 já faz.

**Correção necessária (passo a passo, linha a linha)**

http-v1.ts:244, antes do return, registre um evento sem mensagem nem payload:
   DEPOIS:
   } catch (error) {
     if (!(error instanceof HttpError))
       console.error(JSON.stringify({
         event: 'student_reconciliation_failed',
         errorType: error instanceof Error ? error.name : 'unknown',
         sqlState: typeof (error as { code?: unknown })?.code === 'string' ? (error as { code: string }).code : undefined,
       }));
     return responseV1(...);
   }
Não inclua `error.message`, o corpo nem a operação com dados. Teste em tests/student-identity/reconciliation-http-v1.test.ts: mock de `execute` lançando `new TypeError('x')` e `vi.spyOn(console,'error')`; esperar uma chamada contendo 'student_reconciliation_failed' e sem 'x'.

**Ganho**

Falhas reais da Conciliação, da importação da Relação e da exclusão de aluno passam a aparecer nos logs do Cloudflare, sem expor dados de alunos.

**Risco / cuidados da correção**

Muito baixo: muda só o que vai para o log.

<details><summary>Notas da verificação</summary>

Verificador: Conferi no código. O catch de http-v1.ts:244-250 converte qualquer erro inesperado em 503 sem registro. As exceções de service.execute que não são de conflito são relançadas (service-v1.ts:229) e chegam a esse catch, então nunca alcançam o log `request_failed` de functions/[[path]].ts:543-558. O único diagnóstico é o cabeçalho X-Gradebook-Postgres-Failure, que vai na resposta (official-gradebook-database-v1.ts:73-76), e nenhum código do cliente ou do servidor o lê ou registra (grep). Registrar só o tipo do erro e o SQLSTATE segue o padrão de access-grants-v1.ts:262-268 e respeita o comentário que proíbe logar mensagens e dados. Isso se encaixa no critério B2 (erros engolidos). A correção é segura e o teste proposto funciona: 'TypeError' não contém 'x'.

</details>

---

### BUG-064 · BAIXA · Detalhe da Conciliação: candidatos casam turma nula com aluno sem turma, repetem alunos e carregam o domínio inteiro

| Campo | Valor |
|---|---|
| Local | [`server/student-identity/reconciliation/queries-v1.ts:215-256`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L215-L256) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C16 |
| Outros locais | [`server/student-identity/reconciliation/storage-v1.ts:175-243`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/storage-v1.ts#L175-L243)<br>[`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:735-739`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L735-L739) |

**Evidência**

`````ts
queries-v1.ts:215-219:
  const domain = await loadDomainV1(tx, request.academicYear);
  const [profile] = await tx.query(
    `SELECT observation_id::text FROM gradebook.student_report_profile_v1 WHERE academic_year=$1 AND student_uid=$2::uuid`,
    [request.academicYear, request.studentUid ?? null],
  );
queries-v1.ts:245-250:
    candidates: domain.academic
      .filter(
        (r) =>
          rows.some((s) => s.gradebook_class_id === r.turma_id) ||
          r.student_uid === request.studentUid,
      )
storage-v1.ts:178: `FROM gradebook.aluno a LEFT JOIN gradebook.vinculo v ON v.aluno_id=a.id AND v.ano=a.ano AND v.situacao IS DISTINCT FROM 6`
`````

**Problema**

(1) `c.gradebook_class_id` é NULL quando a turma do relatório não está vinculada, e `r.turma_id` é NULL em `academic` para quem não tem vínculo ativo (LEFT JOIN em storage-v1.ts:178). Como `null === null` é verdadeiro, uma origem pendente por 'class_unlinked' recebe como candidatos justamente os alunos sem turma (só com situação 6, ou já desvinculados). Eles aparecem no seletor "Escolha o aluno da Relação" (student-reconciliation-v1.tsx:735), o que facilita uma associação errada. (2) `academic` tem uma linha por vínculo ativo, então um aluno em duas turmas aparece duas vezes e gera `key` duplicada em `<option key={candidate.studentUid}>` (tsx:736). (3) Para montar só essa lista, loadDomainV1 executa três consultas (alunos com reconciliation_accounts_v1; todas as observações do ano com quatro joins e ORDER BY; decisões com DISTINCT ON) e monta o domínio em memória, a cada clique em um item. Além disso, quando o pedido traz só sourceId, a consulta de perfil roda com `student_uid = NULL` e não pode devolver nada.

**Correção necessária (passo a passo, linha a linha)**

1) queries-v1.ts:215: troque `loadDomainV1` por uma consulta dedicada, filtrando as turmas não nulas das origens:
   const classIds = [...new Set(rows.map((s) => s.gradebook_class_id).filter((id) => id !== null && id !== undefined))];
   const candidates = await tx.query(
     `SELECT DISTINCT ON (a.id) a.student_uid::text,a.nome,t.codigo FROM gradebook.aluno a
      LEFT JOIN gradebook.vinculo v ON v.aluno_id=a.id AND v.ano=a.ano AND v.situacao IS DISTINCT FROM 6
      LEFT JOIN gradebook.turma t ON t.id=v.turma_id
      WHERE a.ano=$1 AND (v.turma_id IN (SELECT value::integer FROM jsonb_array_elements_text($2::text::jsonb)) OR a.student_uid=$3::uuid)
      ORDER BY a.id,v.turma_id LIMIT 100`,
     [request.academicYear, JSON.stringify(classIds), request.studentUid ?? null]);
2) queries-v1.ts:245-256: mapeie `candidates` direto (`studentUid`, `name: String(r.nome)`, `classLabel: scalarTextV1(r.codigo ?? '')`), sem filter/slice.
3) queries-v1.ts:216-219: só consulte o perfil quando `request.studentUid` existir (`const [profile] = request.studentUid ? await tx.query(...) : [];`).
4) Remova `loadDomainV1` do import de queries-v1.ts:16; ele não tem outro uso nesse arquivo. Os demais usos (prepare-v1.ts:340) continuam.
5) Teste em tests/student-portal/runtime/reconciliation-core.postgres.ts: origem em turma do relatório sem vínculo e aluno sem vínculo ativo no ano; esperar `candidates` sem esse aluno. Aluno com dois vínculos ativos: esperar uma única entrada.

**Ganho**

A lista de escolha mostra só alunos das turmas da origem, sem duplicatas, e o risco de associar a origem a um aluno sem turma diminui. Cada abertura de detalhe passa a fazer uma consulta pequena, no lugar de três consultas e da montagem do domínio inteiro.

**Risco / cuidados da correção**

Baixo: para uma origem de turma não vinculada, a lista fica vazia, coerente com o motivo 'class_unlinked' (vincular a turma primeiro).

<details><summary>Notas da verificação</summary>

Verificador: Conferi no código. Em queries-v1.ts:245-250, o filtro `rows.some((s) => s.gradebook_class_id === r.turma_id)` compara um valor que pode ser NULL (c.gradebook_class_id de uma turma do relatório sem ligação, o que acontece depois de um class-link para null) com o turma_id de domain.academic. Esse turma_id também é NULL para quem não tem vínculo ativo, por causa do LEFT JOIN com `situacao IS DISTINCT FROM 6` em storage-v1.ts:178. Como null === null é verdadeiro, esses alunos entram no seletor (student-reconciliation-v1.tsx:734-739). Um aluno com duas linhas que passam no filtro (por exemplo, o studentUid pedido com dois vínculos ativos) gera key duplicada. A cada detalhe, loadDomainV1 roda três consultas, incluindo reconciliation_accounts_v1 e todas as observações do ano, só para montar essa lista. A consulta de perfil com studentUid nulo de fato não devolve nada. A correção é coerente: o SQL dedicado mantém o limite de 100 e o próprio aluno pedido, e loadDomainV1 só é usado na linha 215 de queries-v1.ts. Severidade baixa adequada.

</details>

---

### BUG-065 · BAIXA · Coordenador de gravação de fotos engole falhas de upload, commit, publicação e limpeza sem registrar nada

| Campo | Valor |
|---|---|
| Local | [`server/student-photos/write-coordinator-v1.ts:153-247`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-coordinator-v1.ts#L153-L247) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C17 |
| Outros locais | [`server/student-photos/http/admin-v1.ts:126-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/admin-v1.ts#L126-L131)<br>[`server/student-photos/http/runtime-v1.ts:234-240`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L234-L240) |

**Evidência**

`````ts
write-coordinator-v1.ts:153-157:
        try { uploaded = await this.uploadAll(context, command, prepared, signal); }
        catch { return { state: 'pending', requestId: command.requestId, stage: 'upload' }; }
linhas 165-167: catch (error) { if (error instanceof PhotoWriteErrorV1) throw error; return { state: 'pending', ..., stage: 'commit' }; }
linhas 216-218 (published): } catch { return false; }
linhas 238-240 (cleanup): } catch { return resultOf(receipt.requestId, true); }
linhas 245-247: } catch { return resultOf(receipt.requestId, true); }
`````

**Problema**

As falhas de Storage (5xx, integridade, redirecionamento), de banco no commit e na publicação, de ETag na limpeza e de complete são convertidas em 'pending' ou 'cleanupPending' sem nenhum log. admin-v1.ts:126-131 só registra o que chega como exceção 'unavailable', e esses caminhos devolvem 202 ou 200. Na prática, uma pane recorrente do Storage ou da função publish_storage_asset_v1 aparece só como 'Pendente' na tela, sem rastro em `wrangler tail` ou nos logs do Pages para diagnosticar. O próprio módulo já tem o padrão de log sanitizado (runtime-v1.ts:234-240 e admin-v1.ts:116-131).

**Correção necessária (passo a passo, linha a linha)**

1) write-coordinator-v1.ts: adicionar um helper local sem dados pessoais:
function notePendingV1(stage: string, error: unknown) {
  const reason = error instanceof Error && /^student-photo-[a-z-]+(?:-\d{3})?$/u.test(error.message) ? error.message : error instanceof Error ? error.name : 'unknown';
  console.warn(JSON.stringify({ event: 'student-photo-write-pending', stage, reason }));
}
2) Usar nos catch: linha 155 `catch (error) { notePendingV1('upload', error); return ... }`; linha 167 `notePendingV1('commit', error)`; linha 216 `catch (error) { notePendingV1('publish', error); return false; }`; linha 238 `notePendingV1('cleanup', error)`; linha 245 `notePendingV1('complete', error)`.
3) Não registrar context, studentUid, requestId nem bytes. O regex limita a mensagem aos códigos internos 'student-photo-*' (por exemplo 'student-photo-storage-read-503'), o mesmo critério de runtime-v1.ts:236.
Testes: os testes existentes (write-interruption-v1.test.ts, runtime-publication-order-v1.test.ts) continuam válidos. Opcionalmente, um spy em console.warn num caso de upload falho.

**Ganho**

Dá visibilidade operacional às falhas que hoje deixam fotos pendentes sem explicação, sem expor dados de alunos.

**Risco / cuidados da correção**

Nulo para o comportamento. Só acrescenta log sanitizado.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: os catch de write-coordinator-v1.ts:155, 165-167, 216-218, 238-240 e 245-247 transformam falhas de Storage e de banco em 'pending' ou cleanupPending sem nenhum log. admin-v1.ts:126-131 só registra quando o estado final é 'unavailable', e esses caminhos devolvem 202 ou 200 (admin-v1.ts:234; runtime-v1.ts:324 no recover, também sem log). O setup de testes (tests/testing-library-v1.ts) não falha com console.warn. A correção proposta registra só códigos internos 'student-photo-*' ou error.name, sem contexto, UID ou requestId, e segue o critério de runtime-v1.ts:236. Sem mudança de comportamento e com ganho operacional real.

</details>

---

### BUG-066 · BAIXA · Portal usa o máximo próprio da prova paralela quando existir; motor e BN usam sempre AV1+AV2 (comentário diz o contrário do código)

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/academic/academic-reader-v1.ts:426-435`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L426-L435) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | X9 |
| Outros locais | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:383`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L383)<br>[`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:92-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L92-L93)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:346-349`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L346-L349)<br>[`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:224`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L224)<br>[`src/features/gradebook/import/canonical-import-v9.ts:313`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L313) |

**Evidência**

`````ts
426              label: assessmentLabelV1(item.slot, term, names, item.label),
427              // The parallel exam has no maximum of its own: it stands in for AV1+AV2, so the
428              // engine grades it against their combined maximum and the student sees that one.
429              mark: mark(
430                item.value,
431                item.slot === 3
432                  ? (item.maximum ?? terms[term - 1]!.quantitativeMaximumMilli)
433                  : item.maximum,

BN (relational-performance-v2.ts:383):
  maximumMilli: slot === 3 ? (outcome?.quantitativeMaximumMilli ?? null) : maximumMilli,
Motor (resolve-simplified-academic-engine-v1.ts:224):
  const effectiveMaximum = fact.slot === 3 ? quantitativeMaximum : fact.maximumMilli;
`````

**Problema**

O motor, a ficha do Desempenho (relational-performance-v2.ts:383), a análise (performance-analysis-v3.ts:92-93) e as estatísticas (performance-analytics-v6.ts:346-349) avaliam a PARA sempre contra AV1+AV2. O Portal, ao contrário do próprio comentário, prefere `item.maximum` quando a linha do slot 3 tiver máximo gravado (o CHECK instrumento_maximo_ck permite). Hoje o importador grava sempre `[3, null]` (canonical-import-v9.ts:313), então o fallback mascara a divergência, mas qualquer linha com máximo no slot 3 (dado antigo ou carga manual) produz cores diferentes. Entrada concreta: slot 3 com maximo 10000, AV1+AV2 = 13500, PARA = 7000, mínimo 60000. Portal: 7000·100000 >= 10000·60000 => meetsMinimum = true (azul). BN: 7000·100000 >= 13500·60000 => false ('below').

**Correção necessária (passo a passo, linha a linha)**

server/student-portal/academic/academic-reader-v1.ts:431-433: ANTES
  item.slot === 3
    ? (item.maximum ?? terms[term - 1]!.quantitativeMaximumMilli)
    : item.maximum,
DEPOIS
  item.slot === 3 ? terms[term - 1]!.quantitativeMaximumMilli : item.maximum,
O comentário das linhas 427-428 passa a descrever corretamente o código. Teste: em tests/student-portal/academic/academic-reader-v1.test.ts, no caso 'preserves all thirteen legitimate partials' (que insere PARA com maximo 13500), acrescentar uma variante com maximo 10000 e esperar `mark.maximum` = soma AV1+AV2. Validar rodando só esse arquivo.

**Ganho**

Mesma régua para a prova paralela no Portal e no BN; o código passa a fazer o que o comentário e o motor dizem.

**Risco / cuidados da correção**

Nulo com os dados atuais (máximo do slot 3 é sempre nulo pelo importador).

<details><summary>Notas da verificação</summary>

Verificador: Conferido: academic-reader-v1.ts:431-433 usa `item.maximum ?? terms[term - 1]!.quantitativeMaximumMilli` para o slot 3, contra o próprio comentário das linhas 427-428, enquanto o motor (resolve-simplified-academic-engine-v1.ts:224) e o BN (relational-performance-v2.ts:383, performance-analysis-v3.ts:92-93, performance-analytics-v6.ts:346-349) usam sempre AV1+AV2. O importador grava `[3, null]` (canonical-import-v9.ts:313) e o CHECK instrumento_maximo_ck (0001_current_schema.sql:247) permite máximo no slot 3, então a divergência está latente. O exemplo numérico confere (7000·100000 ≥ 10000·60000 é verdadeiro; 7000·100000 ≥ 13500·60000 é falso). O teste citado (academic-reader-v1.test.ts:284-299) insere PARA com máximo 13500 e serve de base para a variante proposta. Correção simples, segura e com severidade baixa adequada.

</details>

---

### BUG-067 · BAIXA · population-start valida o número de campos da escola com '7 a 9' fixos, divergindo da regra canônica (7 a 13) do policy-service

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/population-v1.ts:88-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/population-v1.ts#L88-L100) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`server/student-portal/policies/policy-service-v1.ts:59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L59)<br>[`server/student-portal/policies/policy-service-v1.ts:476`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L476) |

**Evidência**

`````ts
population-v1.ts:92-96:
  const advanced = await tx.unsafe(`UPDATE student_portal.setting SET version=version+1,... WHERE scope_key='school:2026' RETURNING field_key`);
  // 7 school fields before migration 0020, 9 after it.
  if (advanced.length < 7 || advanced.length > 9) throw new Error('student-portal-policy-defaults-unavailable');
policy-service-v1.ts:33-60: FIELDS tem 13 campos e 6 são opcionais (0020, 0021, 0027, 0028, 0032); `schoolFieldCountValidV1 = count >= REQUIRED_SCHOOL_FIELD_COUNT && count <= FIELDS.length` (7 a 13).
`````

**Problema**

Depois das migrations 0021/0027/0028/0032, a escola pode ter 10 a 13 linhas (quando o ADM salva frequência, horário, ocorrências ou agendamento). Com overrides existentes (`removed.length > 0`), population-start falharia com 'policy-defaults-unavailable' e rollback. Em 2026 o defeito está latente: population_enabled só vai de false para true (0007; nenhum código o desliga) e as 385 contas mostram que a população já foi iniciada, então o comando cai antes em 'already-enabled-conflict'. Ainda assim, é uma cópia desatualizada de uma regra que tem dono (policy-service) e o comentário está errado.

**Correção necessária (passo a passo, linha a linha)**

1) policy-service-v1.ts:59: exportar `export const schoolFieldCountValidV1 = ...` (sem mudar a lógica).
2) population-v1.ts:94-96 ANTES: `// 7 school fields before migration 0020, 9 after it.\n if (advanced.length < 7 || advanced.length > 9)` → DEPOIS: `if (!schoolFieldCountValidV1(advanced.length))`, com import de '../policies/policy-service-v1'.
3) Melhor ainda: as linhas 91-99 repetem policy-service-v1.ts:476-484 (bump do epoch da escola + falha dos jobs). Extrair `advanceSchoolEpochV1(tx)` no policy-service e chamá-lo aqui, para manter a regra num único núcleo.
4) Teste: num teste existente de population-start (grep 'population-start' em tests/student-portal), cobrir uma escola com 13 linhas e overrides.
Validar com npm run verify.

**Ganho**

Elimina uma regra duplicada e desatualizada e evita a falha caso o comando volte a ser usável (novo ciclo/ano).

**Risco / cuidados da correção**

Baixo; a mudança só amplia o intervalo aceito para o que o próprio policy-service já aceita.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei: population-v1.ts:94-96 exige de 7 a 9 linhas da escola, enquanto policy-service-v1.ts:33-60 define 13 campos, 6 deles opcionais, e `schoolFieldCountValidV1` aceita de 7 a 13. O próprio comentário da linha 94 está desatualizado. O defeito é latente, porque o comando é recusado antes por 'already-enabled-conflict' (linha 83) depois da primeira ativação. O achado reconhece isso e mantém a severidade baixa, o que é justo. Uma observação para o passo 3, que é opcional: advancePolicyEpochV1 (policy-service-v1.ts:474-485) grava `version=$1` com o epoch calculado, e population faz `version=version+1`. Para reaproveitar o helper, é preciso passar o epoch ou aceitar as duas formas. O passo principal, exportar e usar schoolFieldCountValidV1, é seguro.

</details>

---

### BUG-068 · BAIXA · sessions-read-v2 conta só alunos matriculados, mas 'Encerrar sessões da turma' revoga também as sessões de alunos 'assistido' (status 2) da turma: o total da confirmação fica menor que o efeito real, e o comentário afirma uma equivalência falsa

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/sessions-read-v2.ts:24-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/sessions-read-v2.ts#L24-L37) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`server/student-portal/auth/session-service-v1.ts:93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L93)<br>[`server/student-portal/persistence/postgres-persistence-v1.ts:373`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L373)<br>[`src/features/student-portal-admin/sessions/student-sessions-v1.tsx:181`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/student-sessions-v1.tsx#L181) |

**Evidência**

`````ts
sessions-read-v2.ts:30: `const where = ['a.academic_year=2026', ENROLLED_ACCOUNT_SQL_V1];` (exclui contas encerradas e status 2-5), e o comentário 161: "The membership predicate mirrors SessionServiceV1.revocationScope, including ambiguity." session-service-v1.ts:93-96 (escopo de turma da revogação): `a.id IN (SELECT a2.id FROM student_portal.account a2 JOIN student_portal.academic_binding_v1 b ... WHERE b.class_id=$1 AND b.status IS DISTINCT FROM 6)`, sem ENROLLED nem closed_at. A UI mostra `count: sessionId ? 1 : fresh.revocableCount` (student-sessions-v1.tsx:181), calculado com o predicado da linha 30 (totals, 175-181).
`````

**Problema**

O total da confirmação (`count: sessionId ? 1 : fresh.revocableCount`, student-sessions-v1.tsx:181) vem de sessions-read-v2.ts:175-181, com o predicado da linha 30 (`['a.academic_year=2026', ENROLLED_ACCOUNT_SQL_V1]`). Esse predicado exclui contas encerradas e alunos com vínculo de status 2, 3, 4 ou 5. Já o comando revoga pelo escopo de session-service-v1.ts:93-96 (`b.class_id=$1 AND b.status IS DISTINCT FROM 6`), sem ENROLLED. O comentário da linha 161 ('The membership predicate mirrors SessionServiceV1.revocationScope') é falso. Na prática, a diferença é menor do que o achado original dizia. Contas encerradas perdem gradebook_student_id e têm as sessões revogadas no encerramento (postgres-persistence-v1.ts:762-775), e alunos com status 3, 4 ou 5 ficam 'exit' com as sessões revogadas pela sincronização (0019_remove_legacy_projection_v1.sql:93-108). Nesses casos `changed === 0`, e não há incremento de versão nem auditoria. A divergência real é com alunos de status 2 ('assistido'): a sincronização os mantém 'eligible' (status 2 não está em (3,4,5)) e eles podem entrar no Portal, mas ficam ocultos nas listas do ADM. Na revogação por turma, as sessões deles são encerradas, a versão sobe e 'session-revoked' é gravado, mas não entram no número mostrado na confirmação. Há também uma janela curta entre a saída (3-5) e a próxima sincronização.

**Correção necessária (passo a passo, linha a linha)**

Opção recomendada (b): alinhar o número exibido ao que o comando faz, sem reduzir o alcance da revogação. A opção (a) deixaria as sessões de alunos 'assistido' sem forma de revogação pela interface, porque eles não aparecem nas listas e o escopo escolar é bloqueado na UI (student-sessions-v1.tsx:164).
1) sessions-read-v2.ts:174-181: calcular `revocable_count` com o predicado de membresia da revogação, sem ENROLLED. Por exemplo, uma função `revocationMembershipSqlV2(scope, bind)` que devolva, para turma, `a.academic_year=2026 AND EXISTS (SELECT 1 FROM student_portal.academic_binding_v1 bb WHERE bb.student_id=a.gradebook_student_id AND bb.academic_year=a.academic_year AND bb.class_id=$n AND bb.status IS DISTINCT FROM 6)`, para conta `a.id=$n::uuid` e para escola `true`, usada só na consulta `totals`. A listagem (readSessionWindowV2) continua com ENROLLED.
2) Corrigir o comentário da linha 161 para dizer que só o total revogável segue o escopo de revogação.
3) Não é preciso mexer em postgres-persistence-v1.ts:373-380: o comando chama revokeSessions sempre com accountScopeV1 (session-service-v1.ts:157-161), e esse ramo de turma não é usado em produção.
Opção (a), só se o responsável preferir limitar a revogação aos alunos visíveis: em session-service-v1.ts:93-96, acrescentar ao subselect `AND a2.closed_at IS NULL AND NOT EXISTS(SELECT 1 FROM student_portal.academic_binding_v1 x WHERE x.student_id=a2.gradebook_student_id AND x.academic_year=a2.academic_year AND x.status IN (2,3,4,5))`, sabendo da lacuna descrita acima.
4) Teste: em tests/student-portal (grep 'sessions-revoke'), montar uma turma com um aluno de status 1 e outro de status 2, ambos com sessão ativa, e conferir que `revocableCount` é igual ao número de sessões revogadas pelo comando. npm run verify no head final.

**Ganho**

Confirmação fiel ao que o comando faz e menos versões e auditorias geradas para contas fora da turma visível.

**Risco / cuidados da correção**

Baixo; (a) reduz o alcance da revogação, (b) só muda o número exibido.

<details><summary>Notas da verificação</summary>

Verificador: A divergência de predicado é real e o comentário da linha 161 é falso. Mas o problema descrito estava superdimensionado: contas encerradas e alunos com status 3, 4 ou 5 já têm as sessões revogadas pelo encerramento (postgres-persistence-v1.ts:772-775) e pela sincronização (0019:105-108), e contas encerradas nem casam com a junção da turma, porque perdem gradebook_student_id. Assim, não geram versão nem auditoria (`changed === 0`). O caso efetivo é o do aluno 'assistido' (status 2), que continua elegível. A correção sugerida (a) criaria uma lacuna, porque essas sessões não poderiam mais ser encerradas pela interface. Por isso a recomendação passou a ser (b). Também foi retirada a orientação de alterar revokeSessions, cujo ramo de turma não é usado.

</details>

---

### BUG-069 · BAIXA · Frequência, Horário e Ocorrências devolvem 429 também quando o limitador está indisponível e nunca enviam Retry-After; esqueleto de rota triplicado

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/composition/frequency-v2.ts:196-200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L196-L200) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C19, X4 |
| Outros locais | [`server/student-portal/composition/schedule-v1.ts:152-156`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/schedule-v1.ts#L152-L156)<br>[`server/student-portal/composition/incidents-v1.ts:149-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/incidents-v1.ts#L149-L153)<br>[`server/student-portal/composition/frequency-v2.ts:22-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L22-L47)<br>[`server/student-portal/composition/schedule-v1.ts:28-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/schedule-v1.ts#L28-L52)<br>[`server/student-portal/observability/operation-burst-v1.ts:103-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/operation-burst-v1.ts#L103-L117) |

**Evidência**

`````ts
frequency-v2.ts:196-200, igual em schedule-v1.ts:152-156 e incidents-v1.ts:149-153: `return error instanceof PortalRateLimitErrorV1 ? fail('unavailable', 429) : fail('unavailable', 503);`. `PortalRateLimitErrorV1` tem dois estados (operation-burst-v1.ts:9-14): 'rate-limited' e 'unavailable' (binding ausente ou falha do limitador, linhas 27-28 e 40-41). As rotas de self-v1.ts usam o tratamento correto, `portalRateLimitResponseV1(error)` (operation-burst-v1.ts:103-117), que separa 429 com Retry-After de 503. Duplicação: o mesmo esquema de grade em frequency-v2.ts:22-47 e schedule-v1.ts:35-50; a mesma consulta `attendance.read_portal_schedule_v1` em frequency-v2.ts:162-165 e schedule-v1.ts:114-117; `jsonOf` reimplementado (incidents-v1.ts:37, schedule-v1.ts:52, frequency-v2.ts:132, 145 e 169); o calendário é parseado duas vezes no ano inteiro (frequency-v2.ts:146 e de novo em schedule-v1.ts:81 via `known.days`).
`````

**Problema**

Uma falha do Cloudflare Rate Limiting aparece como 429 'limitado', e não como 503. No edge (`student-portal-edge-result-v1`) e na triagem, a indisponibilidade fica disfarçada de excesso de uso, e o guia de monitoramento pede triagem imediata para qualquer 'unavailable'. Já o 429 legítimo sai sem `Retry-After`. O cliente (frequency/client-v2.ts:48-51) trata os dois como indisponível, então o defeito é de semântica HTTP e de observabilidade. As três rotas repetem cerca de 40 linhas (origem, método, gate, token, limite anônimo, sessão, HIDDEN, relógio, catch), o que reproduziu o mesmo erro três vezes.

**Correção necessária (passo a passo, linha a linha)**

1) Nos três catch (frequency-v2.ts:196-200, schedule-v1.ts:152-156, incidents-v1.ts:149-153), troque por: `} catch (error) { if (error instanceof PortalRateLimitErrorV1 && error.state === 'rate-limited') { const limited = fail('unavailable', 429); limited.headers.set('Retry-After', String(error.retryAfterSeconds)); return limited; } return fail('unavailable', 503); }`. O corpo continua `state: 'unavailable'`, sem mudar o contrato do cliente. 2) Deduplicação sem camada nova: exporte de schedule-v1.ts uma função `readPortalScheduleClassesV1(tx, accountId, sessionId)`, que executa a consulta das linhas 114-117 e aplica o `readSchema` (28-50). Use-a em frequency-v2.ts:162-170 e apague `gridSchema` (frequency-v2.ts:22-47). 3) Em `schoolBellsAndCalendarV1` (schedule-v1.ts:61-81), aceite os dias já validados: `known?: { readonly days: SchoolCalendarDaysV1 | null }`, e em frequency-v2.ts:153-155 passe `{ days: marked }`, eliminando o segundo `schoolCalendarDaysV1.parse`. 4) Exporte um único `jsonOf` (por exemplo de schedule-v1.ts) e reutilize. 5) Teste pontual: em tests/student-portal/ui/frequency/portal-expiry-v2.test.ts, com um binding `limit` que lança erro a resposta deve ser 503, e com `{ success: false }` deve ser 429 com `Retry-After: 60`. Validação: `npm run verify`.

**Ganho**

Status corretos para triagem, Retry-After no 429, cerca de 40 linhas a menos e um parse de calendário a menos por leitura anual.

**Risco / cuidados da correção**

Baixo: o status HTTP muda só no caso de limitador indisponível; o corpo da resposta não muda.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X4** — Frequência, Horário e Ocorrências devolvem 429 quando o limitador falha e omitem Retry-After quando o limite estoura ([`server/student-portal/composition/frequency-v2.ts:196-200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L196-L200))

  Correção proposta por esse lote:

  Nos três arquivos, trocar o catch por:
  ```ts
  } catch (error) {
    if (error instanceof PortalRateLimitErrorV1 && error.state === 'rate-limited') {
      const limited = fail('rate-limited', 429);
      limited.headers.set('Retry-After', String(error.retryAfterSeconds));
      return limited;
    }
    return fail('unavailable', 503);
  }
  ```
  Locais exatos: server/student-portal/composition/frequency-v2.ts:196-200, server/student-portal/composition/schedule-v1.ts:152-156 e server/student-portal/composition/incidents-v1.ts:149-153. `fail` usa portalSessionJsonV1 e devolve um Response mutável. Conferir se ele já define Retry-After; se definir, usar set como acima.
  Chamadores no front: src/features/student-portal/frequency/client-v2.ts:81, schedule/client-v1.ts:87 e incidents/client-v1.ts:87 tratam qualquer !ok como 'unavailable'. Nada muda para o usuário, e o schema de resposta de erro do cliente não é usado para 429.
  Testes: em cada teste de rota (tests/student-portal, arquivos de frequency-v2, schedule-v1 e incidents-v1), um caso 'binding ausente → 503 state unavailable' e outro 'limiter success:false → 429 state rate-limited com Retry-After: 60'.
  Validação: npm run verify.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Os três catch (frequency-v2.ts:196-200, schedule-v1.ts:152-156, incidents-v1.ts:149-153) devolvem 429 para qualquer PortalRateLimitErrorV1. O estado 'unavailable' (binding ausente ou falha do limitador, operation-burst-v1.ts:27-28 e 40-41) vira 429, e nenhum 429 traz Retry-After. O tratamento correto já existe em portalRateLimitResponseV1 (103-117). O cliente (frequency/client-v2.ts:48-51) trata os dois como indisponível, então o efeito fica na semântica HTTP e na triagem, o que justifica a severidade baixa. As duplicações citadas existem: o esquema de grade, a consulta read_portal_schedule_v1, jsonOf e o parse duplo do calendário (frequency-v2.ts:146 e schedule-v1.ts:81). Ao unificar o esquema de grade, a Frequência herda o refine de observedAt de schedule-v1.ts:42, o que é aceitável.

</details>

---

### BUG-070 · BAIXA · Janela de leitura do OneDrive trata como letivo um dia legado no dia da semana errado, que o Portal não conta

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/composition/poll-window-v1.ts:85-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/poll-window-v1.ts#L85-L93) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X9 |
| Outros locais | [`shared/student-portal-contracts/school-calendar-v1.ts:53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/school-calendar-v1.ts#L53)<br>[`shared/student-portal-contracts/school-calendar-v1.ts:93-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/school-calendar-v1.ts#L93-L98)<br>[`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:98-99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L98-L99) |

**Evidência**

`````ts
85   const entry = (calendarDays as Array<{ date?: unknown; kind?: unknown }>).find(
86     (item) => item?.date === day,
87   );
88   const kind = typeof entry?.kind === 'string' ? (entry.kind as SchoolDayKindV1) : null;
89   return {
90     schoolDay: kind !== null && SCHOOL_DAY_COUNTS_V1[kind] === true,

shared/student-portal-contracts/school-calendar-v1.ts:93-96 (regra canônica do Portal):
  export const schoolDaysOfV1 = (days) => days
    .filter((day) => SCHOOL_DAY_COUNTS_V1[day.kind] && schoolDayFitsWeekdayV1(day))
school-calendar-v1.ts:53   if (days.filter((day) => SCHOOL_DAY_COUNTS_V1[day.kind]).length > SCHOOL_DAYS_REQUIRED_V1)
school-calendar-editor-v1.tsx:98-99  const schoolDaysIn = (days) => [...days.values()].filter((day) => SCHOOL_DAY_COUNTS_V1[day.kind]).length;
`````

**Problema**

O contrato diz (school-calendar-v1.ts:89-92) que um dia salvo antes da regra no dia da semana errado ('letivo' num domingo) 'não é dia letivo: o Portal nunca o conta', e schoolDaysOfV1 (93-98) aplica isso para a Frequência, o limite de faltas e a contagem regressiva. Já schoolDayWindowV1 (poll-window-v1.ts:85-90) decide `schoolDay: kind !== null && SCHOOL_DAY_COUNTS_V1[kind] === true`, sem schoolDayFitsWeekdayV1. Um domingo legado marcado 'letivo' liga o polling de edição de 25 min e o delta de segurança de 15 min dos dias letivos (sync-rules-v1.ts:381-388) em vez dos valores de 10 min e 1 h. A validação de leitura do calendário (school-calendar-v1.ts:53) também conta esse dia no limite de 200. O editor do ADM (school-calendar-editor-v1.tsx:98-99) conta o dia, mas já mostra o alerta de dia da semana errado e bloqueia o salvamento (misplacedDayV1, linhas 269-275, 846 e 891). Por isso a divergência no ADM é transitória, e o efeito material é o polling desnecessário da sincronização enquanto existir um calendário legado nessa condição.

**Correção necessária (passo a passo, linha a linha)**

1) shared/student-portal-contracts/school-calendar-v1.ts: logo após schoolDayFitsWeekdayV1 (depois da linha 68), exportar um predicado único:
  export const isSchoolDayV1 = (day: Pick<SchoolCalendarDayV1, 'date' | 'kind'>) =>
    SCHOOL_DAY_COUNTS_V1[day.kind] && schoolDayFitsWeekdayV1(day);
Usar em schoolDaysOfV1 (linha 95: `.filter(isSchoolDayV1)`) e na validação da linha 53: `if (days.filter(isSchoolDayV1).length > SCHOOL_DAYS_REQUIRED_V1)`. Como a constante é declarada antes do uso em superRefine, que executa na chamada, a ordem de declaração não é problema.
2) server/student-portal/composition/poll-window-v1.ts:88-90. ANTES `schoolDay: kind !== null && SCHOOL_DAY_COUNTS_V1[kind] === true,` DEPOIS `schoolDay: kind !== null && kind in SCHOOL_DAY_COUNTS_V1 && isSchoolDayV1({ date: day, kind }),`. A guarda `in` mantém o comportamento atual para um `kind` desconhecido vindo do jsonb. Importar isSchoolDayV1 de shared/student-portal-contracts/school-calendar-v1.
3) Opcional: school-calendar-editor-v1.tsx:98-99 pode usar `.filter(isSchoolDayV1)`. Isso não é necessário, porque o editor já bloqueia o salvamento com dia fora do lugar.
4) Teste: em tests/student-portal/contracts/school-calendar-weekday-v1.test.ts, acrescentar schoolDayWindowV1('2026-03-01', [{ date: '2026-03-01', kind: 'letivo' }], null) com expectativa `schoolDay === false`, e um calendário com 200 dias válidos mais um domingo 'letivo' aceito por schoolCalendarDaysV1. Validar rodando só esse arquivo.

**Ganho**

Uma única definição de dia letivo para Portal, ADM e sincronização; evita polling desnecessário e contagem do ADM diferente da do Portal.

**Risco / cuidados da correção**

Muito baixo; afeta só calendários com dias legados em dia da semana inválido.

<details><summary>Notas da verificação</summary>

Verificador: A inconsistência existe: poll-window-v1.ts:88-90 considera letivo qualquer dia com tipo contável, sem schoolDayFitsWeekdayV1, ao contrário de schoolDaysOfV1 (school-calendar-v1.ts:93-98), que a Frequência usa. A validação de leitura (linha 53) também conta esses dias. Ajuste: o achado omitia que o editor do ADM já detecta o dia legado no dia da semana errado. misplacedDayV1 (school-calendar-editor-v1.tsx:269-275) mostra o alerta '... no dia da semana errado. Corrija para salvar.' (linha 846) e bloqueia o salvamento (891), e a gravação recusa esses dias (schoolCalendarDaysInputV1, linhas 74-78). A diferença de contagem no ADM é transitória e já sinalizada. O impacto real fica no polling da sincronização e só existe com um calendário legado nessa condição.

</details>

---

### BUG-071 · BAIXA · Fechamento de disciplina ausente da edição publicada cria disciplina vazia no Portal e entra no resumo do trimestre

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/publication/term-closing-self-v1.ts:108-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/term-closing-self-v1.ts#L108-L147) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C41 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.tsx:1441`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1441)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:1787`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1787)<br>[`server/student-portal/publication/term-closing-self-v1.ts:107-130`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/term-closing-self-v1.ts#L107-L130)<br>[`server/student-portal/publication/scoped-self-v2.ts:341-357`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/scoped-self-v2.ts#L341-L357)<br>[`docs/student-portal/TRIMESTER_CLOSING_SPEC.md:74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/student-portal/TRIMESTER_CLOSING_SPEC.md#L74)<br>[`src/features/student-portal/shell/student-shell-v1.tsx:476`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L476) |

**Evidência**

`````ts
1856:   const subjects = useMemo(
1857:     () => [...data.subjects].sort((a, b) => a.order - b.order),
1858:     [data.subjects],
1859:   );
1860:   const firstSubjectId = subjects[0]?.subjectId ?? 0;
1441:                 {subjects.map((item) => (   // barra "Trocar disciplina" lista todas
1787:               {period && closingOfV1(subject, active) ? (   // relatório só com nota
Servidor (server/student-portal/publication/term-closing-self-v1.ts:121-128):
    if (!bySubject.has(source.subjectId) && closings.has(source.subjectId))
      bySubject.set(source.subjectId, { subjectId: source.subjectId, label: source.label, order: 0, periods: [] });
Teste que confirma o formato: tests/student-portal/academic/term-closing-v1.test.ts:446-476 ('adding one the projection lacks' → periods: []).
`````

**Problema**

attachTermClosingsV1 (linhas 124-132) acrescenta à resposta uma disciplina com `periods: []` sempre que a fonte mais recente tem fechamento para uma disciplina que não está na projeção publicada e visível. A fonte é lida por closingSourceV2 em `sources.latest`/readLatestSourceV2 (scoped-self-v2.ts:341-360). O caso típico é uma oferta importada depois da publicação do trimestre. O comentário das linhas 108-111 ainda descreve a R2 antiga ("shown without marks"), substituída em 24/09/2026 (docs/student-portal/TRIMESTER_CLOSING_SPEC.md:74: "o relatório só aparece junto com a nota"). Os períodos-alvo já são filtrados pelos publicados (scoped-self-v2.ts:322-327), mas as disciplinas não.

Efeitos:
(1) UI. O Boletim esconde a disciplina, porque BulletinListV1 filtra por período (student-workspace-v1.tsx:559-561). Mas a barra "Trocar disciplina" (1441) e a aba "Disciplina" (2010, com seleção inicial firstSubjectId em 1860/1864) a incluem. Como o attach reordena por rótulo e reatribui `order` (133-140), ela pode ser a primeira. SubjectV1View calcula `available = []` e `active = 'T1'` (180-186). Com `period` undefined, não há cartão (1764) nem relatório (1787): a página fica em branco.
(2) Resumo. buildTermClosingsV1 (102-105), via termClosingSummaryV1 (server/student-portal/academic/term-closing-v1.ts:375-391), conta o fechamento dessa disciplina no resumo do trimestre. Ela pode entrar em attentionSubjectIds e mudar a mensagem (all-good, few-attention ou many-attention). Já o cartão do resumo (term-closing-v1.tsx:156-159) não acha o nome dela e mostra um resumo de atenção sem a disciplina ou com contagem incoerente.
(3) A resposta leva ao aluno uma leitura feita sobre notas ainda não publicadas, contrariando a R2 vigente.

O teste tests/student-portal/academic/term-closing-v1.test.ts:449-483 fixa o comportamento antigo.

**Correção necessária (passo a passo, linha a linha)**

1) term-closing-self-v1.ts:119-140. Filtrar as avaliações pelos pares (disciplina, período) presentes na projeção antes de montar fechamentos e resumos, e parar de criar disciplinas.
ANTES:
`const { closings, summary, summaries } = buildTermClosingsV1(input);
if (closings.size === 0) return projection;
const bySubject = new Map(projection.subjects.map(...));
for (const source of input.sourceSubjects) if (!bySubject.has(source.subjectId) && closings.has(source.subjectId)) bySubject.set(source.subjectId, { ..., periods: [] });
const subjects = [...bySubject.values()].sort(...).map((subject, order) => ...);`
DEPOIS:
`const shown = new Map(projection.subjects.map((s) => [s.subjectId, new Set(s.periods.map((p) => p.period))]));
const evaluations = new Map([...input.evaluations].flatMap(([subjectId, list]) => { const kept = list.filter((item) => shown.get(subjectId)?.has(item.period)); return kept.length ? [[subjectId, kept] as const] : []; }));
const { closings, summary, summaries } = buildTermClosingsV1({ ...input, evaluations });
if (closings.size === 0) return projection;
const subjects = projection.subjects.map((subject) => { const list = closings.get(subject.subjectId); return list ? { ...subject, closings: list } : subject; });`
No `selfResponseV1.parse` (141-147), retirar a troca de `state` (`subjects.length ? 'ready' : 'no-publication'`) e manter o `state` da projeção. A projeção já vem ordenada por orderedSubjectsV2 (scoped-self-v2.ts:150-153).

2) Retirar `sourceSubjects` do tipo de entrada de attachTermClosingsV1 (linha 116) e atualizar o comentário 108-111 para a R2 vigente. NÃO retirar `sourceSubjects` de closingSourceV2 (scoped-self-v2.ts:357), porque termClosingPreviewV2 (scoped-self-v2.ts:396) o usa na prévia do ADM.

3) Testes em tests/student-portal/academic/term-closing-v1.test.ts.
- Reescrever o caso 449-483 ('adding one the projection lacks'). Com `projection.subjects = []`, o resultado deve ser igual à projeção: nenhuma disciplina, `state` 'no-publication', sem closingSummary/closingSummaries.
- Acrescentar um caso sintético com a disciplina 77 na projeção, com T1, e avaliações para 77 e 88. Só 77 recebe `closings`, e `attentionSubjectIds` não contém 88.
- Adaptar o caso 485-522, dando à projeção uma disciplina sintética 77 com T1 e T2.

4) Opcional, defensivo na UI: em student-workspace-v1.tsx:1856-1859, `data.subjects.filter((s) => s.periods.length > 0).sort((a, b) => a.order - b.order)`. Passar essa lista a SummaryV1 em vez de reordenar em 421-424. Com o item 1 isso deixa de ser necessário, e student-shell-v1.tsx:476 não precisa mudar.

Validação: vitest de tests/student-portal/academic/term-closing-v1.test.ts e dos testes de workspace. Depois, npm run verify no head final.

**Ganho**

Elimina a disciplina vazia na navegação e a página em branco. Junto com o item 3, garante a regra R2 vigente (relatório só com nota) e evita enviar ao aluno uma leitura de notas ainda não publicadas.

**Risco / cuidados da correção**

Baixo. O filtro na UI só remove disciplinas que nada exibem. A mudança no servidor altera um teste existente.

<details><summary>Notas da verificação</summary>

Verificador: O defeito existe. attachTermClosingsV1 (term-closing-self-v1.ts:124-132) acrescenta uma disciplina com `periods: []` quando a fonte mais recente (closingSourceV2, scoped-self-v2.ts:341-360) tem fechamento de uma disciplina ausente da projeção visível. applyPublishedVisibilityV1 já remove disciplinas sem períodos (calendar-v1.ts:380), então essa é a única origem da disciplina vazia. Na UI, ela aparece na barra "Trocar disciplina" (1441) e pode ser a seleção inicial (1860/1864/2010), porque o attach reordena por rótulo (133-140). Sem período, não há cartão nem relatório (1764, 1787). Mas a correção original está incompleta. Filtrar só na UI, ou descartar os fechamentos depois de buildTermClosingsV1, deixa o resumo do trimestre errado. termClosingSummaryV1 (term-closing-v1.ts:375-391) conta o fechamento dessa disciplina em attentionSubjectIds e no código da mensagem, e o cartão (term-closing-v1.tsx:156-159) não acha o nome dela. O filtro precisa ser aplicado às avaliações antes de montar os fechamentos. A âncora passa para o servidor, onde está a causa. sourceSubjects deve continuar existindo em closingSourceV2, porque a prévia do ADM (scoped-self-v2.ts:396) o usa.

</details>

---

### BUG-072 · BAIXA · Comentário de frequência diz 'Já faltou cerca de 0 dias. Faltando assim, pode reprovar por falta.' quando só há um dia útil passado

| Campo | Valor |
|---|---|
| Local | [`shared/attendance-contracts/frequency-comment-v2.ts:118-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-comment-v2.ts#L118-L160) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C21 |
| Outros locais | [`server/attendance/service-v2.ts:516`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L516)<br>[`src/student-portal/demo-data-v3.ts:245`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L245)<br>[`tests/attendance/frequency-comment-v2.test.ts:56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/frequency-comment-v2.test.ts#L56) |

**Evidência**

`````ts
50: const days = (count: number) => (count === 1 ? '1 dia' : `${count} dias`);
123: const perDay = totalLessons / all.length;
124: const absenceDays = totalAbsences / perDay;
125: const shown = Math.round(absenceDays);
...
156:  if (absenceDays + recentRate * remainingSchoolDays > limit)
157:    return alert(
158:      'will-pass',
159:      `Já faltou cerca de ${days(shown)}. Faltando assim, pode reprovar por falta.`,

Reprodução sintética (node --experimental-strip-types): um único dia letivo passado com 5 aulas e 2 faltas X, today='2026-02-03', schoolDays=200, remainingSchoolDays=199 → {"kind":"will-pass","tone":"alert","text":"Já faltou cerca de 0 dias. Faltando assim, pode reprovar por falta."}
`````

**Problema**

Em frequencyCommentV2 (linhas 118-160), a frase 'will-pass' (linhas 156-160) projeta `recentRate` sobre `remainingSchoolDays` sem exigir que o aluno tenha ao menos um dia arredondado de falta. Exemplo: um único dia útil passado com 5 aulas e 2 X. Nesse caso perDay = 5, absenceDays = 0,4, shown = Math.round(0,4) = 0 e recentRate = 0,4. Como 0,4 + 0,4 × 199 ≈ 80 > 50 (limite = 200/4), o Portal mostra 'Já faltou cerca de 0 dias. Faltando assim, pode reprovar por falta.'. O caso foi reproduzido executando o arquivo atual. A janela é estreita: com dois ou mais dias úteis passados, shown = 0 implica recentRate < 0,25, e absenceDays + recentRate × remainingSchoolDays nunca passa de schoolDays/4. Assim, o texto só aparece quando há exatamente um dia útil passado com aulas (sábados no meio não mudam isso), ou seja, no dia seguinte ao primeiro dia letivo ou quando a leitura de frequência do aluno começa. Mesmo curta, a frase é contraditória e alarmista e aparece para famílias no topo da Frequência. Os testes (tests/attendance/frequency-comment-v2.test.ts) usam um ano sintético com dezenas de dias úteis e não cobrem o caso. A regra tem um único núcleo: server/attendance/service-v2.ts:516 e src/student-portal/demo-data-v3.ts:245 chamam a mesma função.

**Correção necessária (passo a passo, linha a linha)**

1) shared/attendance-contracts/frequency-comment-v2.ts:156. Correção mínima, sem mudar a regra de projeção. ANTES:
  if (absenceDays + recentRate * remainingSchoolDays > limit)
DEPOIS:
  if (shown >= 1 && absenceDays + recentRate * remainingSchoolDays > limit)
Com isso, o caso de um dia passa para as frases seguintes, e nenhuma delas se aplica: near-limit exige 30 dias ou mais, in-a-row exige 3 dias seguidos, rising e improving exigem `before` não vazio, e none-this-year/none-recently exigem dias sem marca. O resultado é `null`.
2) Não acrescente uma amostra mínima, como `recent.length >= RECENT_WEEKDAYS`, nesta correção. Isso suprime a projeção para todos os alunos nas 4 primeiras semanas e é decisão de produto do responsável (decisões de 22/10/2026). Se for desejada, registre-a em issue própria.
3) 'over-limit' (linha 154) e 'near-limit' (linha 163) já exigem absenceDays > limite ou ≥ 0,6 × limite e não mudam.
4) Testes em tests/attendance/frequency-comment-v2.test.ts:
(a) months = [{ days: [{ date: '2026-02-02', shift: 'MATUTINO', slots: [1,2,3,4,5], complete: true }], marks: X nos slots 1 e 2 desse dia }], today '2026-02-03', schoolDays 200, remainingSchoolDays 199 → `toBeNull()`;
(b) controle: o mesmo dia com 5 X → kind 'will-pass' e texto 'Já faltou cerca de 1 dia. Faltando assim, pode reprovar por falta.', o comportamento atual preservado.
5) Validar com `npx vitest run tests/attendance/frequency-comment-v2.test.ts tests/attendance/frequency-comment-open-day-v2.test.ts`. Nenhum chamador muda (service-v2.ts:516 e demo-data-v3.ts:245).

**Ganho**

Evita mensagem enganosa e alarmista para famílias no começo do ano ou com histórico curto. Mantém a regra num único núcleo.

**Risco / cuidados da correção**

Baixo. Muda só quando a frase aparece. Exige confirmar com o responsável o tamanho mínimo da amostra.

<details><summary>Notas da verificação</summary>

Verificador: O bug existe. Rodei o arquivo atual com node --experimental-strip-types: um único dia útil passado, com 5 aulas e 2 faltas X, today 2026-02-03, schoolDays 200 e remainingSchoolDays 199, devolve {kind:'will-pass', text:'Já faltou cerca de 0 dias. Faltando assim, pode reprovar por falta.'}. Há três ajustes. (1) A janela é mais estreita do que o achado diz. Pela própria álgebra da regra, com dois ou mais dias úteis passados, shown = 0 implica recentRate < 0,25, e a projeção não passa de schoolDays/4. Logo, a frase contraditória só aparece com exatamente um dia útil passado, e não 'nas primeiras semanas'. (2) Por isso a severidade justa é baixa: a frase dura um dia por ano para cada aluno com falta parcial no primeiro dia. (3) Exigir 20 dias úteis muda quando a projeção aparece para todos os alunos nas 4 primeiras semanas. Isso é decisão de produto e não deve entrar na correção; basta a guarda shown >= 1. O núcleo é único: service-v2.ts:516 e demo-data-v3.ts:245 chamam a mesma função.

</details>

---

### BUG-073 · BAIXA · Um item com código ou campo fora do catálogo atual torna toda a listagem da Auditoria 'indisponível'; a reserva de texto e o rótulo genérico da tela ficam inalcançáveis

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:158-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L158-L249) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C21 |
| Outros locais | [`shared/gradebook-contracts/imports/import-diagnostic-texts-v1.ts:111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostic-texts-v1.ts#L111)<br>[`functions/api/gradebook/import-diagnostics.ts:76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts#L76)<br>[`src/features/gradebook/import/import-diagnostics-client-v1.ts:66`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-client-v1.ts#L66) |

**Evidência**

`````ts
158:  if (
159:    typeof value.code !== 'string' ||
160:    !GRADEBOOK_IMPORT_DIAGNOSTIC_CODES_V1.includes(value.code as GradebookImportDiagnosticCodeV1)
...
244:      Array.isArray(value.items) &&
245:      value.items.every(isAuditRecord) &&

shared/gradebook-contracts/imports/import-diagnostic-texts-v1.ts:111-124:
/** The text of a stored code; an unknown code (an older or newer contract) says so plainly. */
  ...)[code] ?? { message: 'Problema na planilha.', action: 'Confira a planilha e importe novamente.' }

Cliente: src/features/gradebook/import/import-diagnostics-client-v1.ts:66-67
  if (!isGradebookImportDiagnosticsAuditListResponseV1(value)) {
    return { ..., state: 'unavailable' };
Banco: gradebook.importacao_diagnostico.codigo TEXT NOT NULL, sem CHECK de lista (migration 0002); campo TEXT NULL.
`````

**Problema**

A validação da resposta de leitura (isGradebookImportDiagnosticsAuditListResponseV1, linhas 238-249) aplica isAuditRecord a cada item, e isAuditRecord reaproveita isDiagnosticItem. Isso exige `code` em GRADEBOOK_IMPORT_DIAGNOSTIC_CODES_V1 (linhas 158-163) e `fieldKind` em GRADEBOOK_IMPORT_DIAGNOSTIC_FIELD_KINDS_V1 (linhas 167-174). Um único item fora disso faz o cliente devolver 'unavailable' para a página inteira (src/features/gradebook/import/import-diagnostics-client-v1.ts:66-68). O resto do sistema foi escrito para tolerar códigos fora da lista:
- o servidor tem texto genérico para 'contrato mais antigo ou mais novo' (shared/gradebook-contracts/imports/import-diagnostic-texts-v1.ts:111-124) e converte com `String(row.codigo)`/`String(row.campo)` (functions/api/gradebook/import-diagnostics.ts:76 e 84);
- a tela mostra o próprio código como rótulo quando ele não é conhecido (relational-current-audit-page-v2.tsx:88-89);
- a coluna `codigo` não tem CHECK de lista, e `campo` aceita NULL (migration 0001).
Como a escrita valida com a mesma lista, nenhuma linha atual quebra a leitura; o risco é latente. Gatilhos concretos: (a) uma aba do ADM aberta com o bundle antigo depois de um deploy que acrescente código ao catálogo, como aconteceu com 'class-move-review' e 'student-not-in-relation', fica com a Auditoria indisponível até recarregar; (b) retirar ou renomear um código sem regravar todas as fotografias; (c) uma linha antiga com `campo` NULL vira o texto 'null' e é recusada. A observação sobre Object.prototype ('constructor') não é alcançável hoje, porque a escrita é validada.

**Correção necessária (passo a passo, linha a linha)**

1) shared/gradebook-contracts/imports/import-diagnostics-v1.ts:147: dê a isDiagnosticItem um parâmetro `strictCatalog: boolean`. Com true, mantém as verificações atuais das linhas 158-174. Com false, aceita `stringWithin(value.code, 64)` e `stringWithin(value.fieldKind, 32)`. Na linha 213 (escrita), chame `value.diagnostics.every((item) => isDiagnosticItem(item, true))`. Na linha 217 (isAuditRecord, leitura), chame `isDiagnosticItem(value, false)`. Em GradebookImportDiagnosticsAuditRecordV1, use `Omit<GradebookImportDiagnosticAuditItemV1, 'code' | 'fieldKind'> & { readonly code: string; readonly fieldKind: string }`. A tela já trata `code` como string (relational-current-audit-page-v2.tsx:88 e 116); confira com `tsc` se `cellMeaningV1(value.code, ...)` (linha 97) aceita string.
2) shared/gradebook-contracts/imports/import-diagnostic-texts-v1.ts:116-124, como endurecimento. ANTES:
  (GRADEBOOK_IMPORT_DIAGNOSTIC_TEXTS_V1 as Readonly<Record<string, ...>>)[code] ?? { ... }
DEPOIS:
  Object.hasOwn(GRADEBOOK_IMPORT_DIAGNOSTIC_TEXTS_V1, code)
    ? GRADEBOOK_IMPORT_DIAGNOSTIC_TEXTS_V1[code as GradebookImportDiagnosticCodeV1]
    : { message: 'Problema na planilha.', action: 'Confira a planilha e importe novamente.' }
3) functions/api/gradebook/import-diagnostics.ts:84: troque `String(row.campo)` por `row.campo === null ? 'file' : String(row.campo)`.
4) Teste sintético no teste do cliente de diagnósticos: uma resposta 'ready' com um item de código 'codigo-retirado' deve ser aceita pelo validador, e a página deve mostrar o código como rótulo da aba.
5) Registrar na issue [BN][CONTRATO], porque afrouxa a leitura de contrato compartilhado; a escrita continua estrita. Validar com `npx vitest run tests/gradebook/audit-workspace-ui tests/gradebook/import` e com `npm run verify`.

**Ganho**

A Auditoria continua disponível quando o catálogo de códigos evolui. A reserva de texto passa a funcionar como documentada.

**Risco / cuidados da correção**

Baixo. Afrouxa só a leitura; a escrita continua estrita.

<details><summary>Notas da verificação</summary>

Verificador: A rigidez existe. isAuditRecord chama isDiagnosticItem, que exige code e fieldKind da lista atual (linhas 158-174), e um item inválido derruba a resposta inteira no cliente (import-diagnostics-client-v1.ts:66-68). A tela já tolera código desconhecido (relational-current-audit-page-v2.tsx:88-89: `PROBLEMS[code] ?? [code, null]`), e o servidor tem texto de reserva, mas os dois ficam inalcançáveis por causa do validador. Há dois ajustes. (1) Hoje nenhuma linha gravada pode ter código fora da lista, porque a escrita valida com a mesma lista; o risco é latente. Os gatilhos reais são uma aba do ADM com o bundle antigo depois de um deploy que acrescente um código (como já ocorreu com 'class-move-review' e 'student-not-in-relation'), a retirada futura de um código sem limpar linhas, e linhas antigas com campo NULL. (2) A parte de Object.prototype ('constructor') é teórica, pelo mesmo motivo; Object.hasOwn fica só como endurecimento. A severidade baixa está correta.

</details>

---

### BUG-074 · BAIXA · Busca por nome aceita caractere NUL e o PostgreSQL responde com erro (503 'unavailable') em vez de pedido inválido

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/admin-read-v2.ts:70-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-read-v2.ts#L70-L116) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C23 |
| Outros locais | [`shared/student-portal-contracts/admin-v1.ts:287`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L287)<br>[`shared/student-identity/reconciliation-v1.ts:62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-identity/reconciliation-v1.ts#L62)<br>[`server/student-portal/admin/queries-v2.ts:155-156`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v2.ts#L155-L156)<br>[`server/student-portal/admin/queries-v1.ts:39-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L39-L40)<br>[`server/student-identity/reconciliation/queries-v1.ts:149`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L149) |

**Evidência**

`````ts
admin-read-v2.ts:70 nameSearch: z.string().min(1).max(200).optional(),
admin-read-v2.ts:110-116 só a operação 'customizations-read' recusa NUL: '!value.nameSearch?.includes(\'\\0\')'.
admin-v1.ts:287 nameSearch: z.string().min(1).max(200).optional() (sem verificação).
reconciliation-v1.ts:62 search: z.string().max(200).default('') (sem verificação).
Uso direto como parâmetro de texto: server/student-portal/admin/queries-v2.ts:155-156 'position(lower(${bind(query.nameSearch)}) in lower(...))'; queries-v1.ts:39-40; server/student-identity/reconciliation/queries-v1.ts:149 '%${request.search}%'.
server/student-portal/admin/common-v1.ts:48-50: erro que não começa com 'student-portal-' vira 'unavailable'.
`````

**Problema**

PostgreSQL não aceita o byte 0x00 em parâmetros de texto (erro 22021, invalid byte sequence). Para 'accounts-read', 'overview', as leituras V1 com nameSearch e a lista da conciliação, um termo com NUL (colado ou enviado por requisição montada) chega ao banco, gera exceção, é registrado como falha de leitura e devolvido como 503 'unavailable', poluindo o monitoramento e dando a impressão de indisponibilidade. A própria refine da linha 115 mostra que o problema é conhecido, mas a proteção ficou restrita a uma operação.

**Correção necessária (passo a passo, linha a linha)**

1) shared/student-portal-contracts/core-v1.ts (ou admin-v1.ts): criar 'export const nameSearchV1 = z.string().min(1).max(200).refine((value) => !value.includes(\'\\0\'), \'Invalid search\');'.
2) admin-v1.ts:287 -> nameSearch: nameSearchV1.optional(); admin-read-v2.ts:70 -> nameSearch: nameSearchV1.optional().
3) admin-read-v2.ts:110-116: simplificar a refine para '(value.accountState === undefined && value.blocked === undefined)', pois o NUL já é barrado no campo.
4) reconciliation-v1.ts:62 -> search: z.string().max(200).refine((v) => !v.includes(\'\\0\')).default('').
5) Testes pontuais em tests/student-portal/contracts/admin-read-v2.test.ts e no teste de contrato da conciliação: nameSearch 'a\\0b' -> safeParse false para 'accounts-read' e 'overview'. Validar com npm run verify.

**Ganho**

Entrada inválida passa a ser 'invalid-request' (400) de forma uniforme; evita 503 e registros de falha falsos no ADM e na conciliação.

**Risco / cuidados da correção**

Muito baixo: só restringe um caractere que nunca é válido em nomes.

<details><summary>Notas da verificação</summary>

Verificador: Conferi. nameSearch é z.string().min(1).max(200) sem bloqueio de NUL em admin-read-v2.ts:70 e admin-v1.ts:287. reconciliation-v1.ts:62 também aceita qualquer texto. O valor vai como parâmetro de texto ao PostgreSQL em queries-v2.ts:155-156, queries-v1.ts:39-40 e reconciliation/queries-v1.ts:149, e o PostgreSQL rejeita 0x00 em texto (erro 22021). adminFailureStateV1 (common-v1.ts:48-50) converte qualquer erro que não comece com 'student-portal-' em 'unavailable', e a conciliação devolve 503 (http-v1.ts:56 e :247). O próprio repositório adota esse bloqueio em vários contratos (admin-read-v2.ts:36 e :115, gradebook-contracts/council/relational-council-v3.ts:35/41, performance/relational-performance-v2.ts:36, operational-workspace-transport-v2.ts:121/234), o que confirma que a lacuna é real e que a correção segue o padrão existente. O impacto é limitado a administradores autenticados ou a requisições montadas, por isso baixa.

</details>

---

### BUG-075 · BAIXA · Endereço antigo da Conciliação restaurado da conta não é migrado: a migração roda antes da restauração

| Campo | Valor |
|---|---|
| Local | [`src/App.tsx:63-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L63-L88) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C24 |
| Outros locais | [`src/shared/ui/session-view-v1.ts:123-150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/session-view-v1.ts#L123-L150)<br>[`src/platform/student-portal-module.ts:39-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/student-portal-module.ts#L39-L45) |

**Evidência**

`````tsx
64 const OPENED_WITHOUT_ADDRESS_V1 = /^#?\/?$/u.test(window.location.hash);
66 function moveRetiredReconciliationAddressV1(): void {
67   if (/^#\/?painel-do-aluno\?(?:[^#]*&)?area=reconciliation(?:&|$)/u.test(window.location.hash))
68     window.history.replaceState(null, '', '#/banco-de-notas?area=reconciliation');
70 moveRetiredReconciliationAddressV1();   // carregamento do módulo
...
317     void startAccountViewsV1(owner, OPENED_WITHOUT_ADDRESS_V1).finally(() => {

session-view-v1.ts:147-149
    const address = views[LAST_ADDRESS_KEY_V1];
    if (openedWithoutAddress && typeof address === 'string' && ADDRESS_PATTERN_V1.test(address))
      window.history.replaceState(null, '', address);
`````

**Problema**

A migração da Conciliação (retirada do Painel do Aluno em 20/11/2026) roda uma única vez, no carregamento do módulo (linha 70), e depois só no evento hashchange (linha 78). Quando o Centro abre sem endereço, AccountViewsGateV1 restaura o último endereço salvo na conta com history.replaceState (session-view-v1.ts:149). replaceState não dispara hashchange. Assim, um 'platform-address' antigo '#/painel-do-aluno?area=reconciliation' (que passa em ADDRESS_PATTERN_V1) entra depois da migração e nunca é convertido. O usuário cai em Painel do Aluno > Visão geral (portalSectionFromHash devolve 'overview', porque 'reconciliation' não está em studentPortalSections) em vez da Conciliação. rememberAddressV1 (linha 346) então grava de novo o endereço velho. O tratamento é incoerente: o redirecionamento de '#/auditoria', ao contrário, fica no efeito de montagem (linha 84) e funciona depois da restauração. De quebra, existem dois estados e dois listeners de hashchange derivados da mesma fonte (usePlatformRoute e useLocationHash).

**Correção necessária (passo a passo, linha a linha)**

1) src/App.tsx:313-325 (AccountViewsGateV1): rode a migração depois da restauração.
ANTES:
  void startAccountViewsV1(owner, OPENED_WITHOUT_ADDRESS_V1).finally(() => {
    if (active) setReady(true);
DEPOIS:
  void startAccountViewsV1(owner, OPENED_WITHOUT_ADDRESS_V1).finally(() => {
    moveRetiredReconciliationAddressV1();
    if (active) setReady(true);
2) Simplificação opcional que resolve o mesmo problema: una usePlatformRoute e useLocationHash (linhas 71-97) num único hook `usePlatformAddressV1()` que guarda só `hash` e calcula `route = normalizePlatformRoute(hash.replace(/^#\/?/u, ''))`. A migração e o redirecionamento de '#/auditoria' ficam no inicializador do useState e no listener. Ajuste AdminShell (linhas 327 e 344) para usar `{ route, hash }`.
3) Teste: em tests/platform-navigation-v2.test.ts ou tests/platform-session-entry.test.tsx, simule GET /api/gradebook/view-preferences devolvendo {'platform-address':'#/painel-do-aluno?area=reconciliation'} com hash vazio. Verifique que, depois do gate, location.hash === '#/banco-de-notas?area=reconciliation'.
4) Feche com `npm run verify`.

**Ganho**

Endereços salvos antes da mudança passam a abrir a Conciliação, e o restaurador para de regravar o endereço retirado. Com a opção do item 2, sai um listener e um estado redundante.

**Risco / cuidados da correção**

Baixo. A função é idempotente e só reescreve o endereço retirado.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei a sequência. moveRetiredReconciliationAddressV1 roda no carregamento do módulo (src/App.tsx:70) e depois só no hashchange (75-78). startAccountViewsV1 restaura o endereço salvo com history.replaceState (src/shared/ui/session-view-v1.ts:147-149), e '#/painel-do-aluno?area=reconciliation' passa em ADDRESS_PATTERN_V1 (linha 21). replaceState não dispara hashchange, e o AdminShell só monta depois do gate, lendo o endereço já restaurado. portalSectionFromHash (src/platform/student-portal-module.ts:39-45) converte os aliases 'birth' e 'publication', mas não 'reconciliation', e cai em 'overview'. rememberAddressV1 regrava o mesmo valor no sessionStorage, e a conta continua com o endereço antigo, porque o PUT é pulado quando `known` coincide. A correção (migrar no finally, antes de setReady) está certa e é idempotente. O redirecionamento de '#/auditoria' no efeito de montagem prova que o ponto de execução certo é depois do gate. Severidade baixa: só afeta quem tem endereço salvo anterior a 20/11/2026.

</details>

---

### BUG-076 · BAIXA · Endereço não permitido é corrigido num efeito do pai: a página proibida monta e dispara leituras antes do redirecionamento

| Campo | Valor |
|---|---|
| Local | [`src/App.tsx:419-428`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L419-L428) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | C24 |
| Outros locais | [`src/platform/notes-page.tsx:11-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/notes-page.tsx#L11-L19)<br>[`src/platform/gradebook-year-provider.tsx:118-123`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-year-provider.tsx#L118-L123)<br>[`src/platform/navigation.tsx:146-189`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L146-L189) |

**Evidência**

`````tsx
82     if (!window.location.hash) window.history.replaceState(null, '', '#/banco-de-notas');
...
421   useEffect(() => {
422     if (!snapshot) return;
423     const areas = mainNavigationAreasV1(snapshot.coreModules, route, section);
424     const open = areas.find((area) => area.open);
425     const allowed =
426       open && (route !== 'banco-de-notas' || open.sections.some((item) => item.id === section));
427     if (!allowed && areas[0]) globalThis.location.replace(areas[0].href);
428   }, [snapshot, route, section]);
...
527             href="#/banco-de-notas"   (e 585)
630           {loadState.status === 'ready' && (
632               <PageContent route={route} section={section} />
`````

**Problema**

O destino padrão (linha 82) e os dois links de "início" (527 e 585) estão fixos em '#/banco-de-notas', que cai na seção 'importacao' (defaultNotesSectionId). Isso vale para todos, inclusive acessos delegados sem 'area.importacao' (só Desempenho ou só Painel do Aluno). O bloqueio só acontece no useEffect do AdminShell, e no mesmo commit em que loadState fica 'ready' o PageContent já foi montado. O React executa os efeitos dos filhos antes dos do pai. Por isso, quando o bundle do Banco já foi pré-carregado (notes-page.tsx:15-19 o pré-carrega para todo endereço vazio) e preloadedSectionV1 monta direto, o GradebookYearProvider (gradebook-year-provider.tsx:118-123) e as superfícies do Banco disparam leituras que o servidor nega, e só depois vem location.replace. O resultado é tráfego 403 evitável, um flash da tela errada e o estado de 'não autorizado' montado e desmontado.

**Correção necessária (passo a passo, linha a linha)**

1) src/App.tsx, em AdminShell: calcule a autorização na renderização, não só no efeito.
  const areas = useMemo(() => (snapshot ? mainNavigationAreasV1(snapshot.coreModules, route, section) : []), [snapshot, route, section]);
  const open = areas.find((area) => area.open);
  const allowed = !snapshot || Boolean(open && (route !== 'banco-de-notas' || open.sections.some((item) => item.id === section)));
  const home = areas[0]?.href ?? '#/banco-de-notas';
  useEffect(() => { if (!allowed && areas[0]) globalThis.location.replace(areas[0].href); }, [allowed, areas]);
2) Linhas 630-639: renderize PageContent só quando permitido.
ANTES: {loadState.status === 'ready' && (<div key={route} ...><PageContent .../>
DEPOIS: {loadState.status === 'ready' && !allowed && <LoadingWorkspace />}
        {loadState.status === 'ready' && allowed && (<div key={route} ...><PageContent .../>
3) Linhas 527 e 585: href="#/banco-de-notas" → href={home}.
4) A linha 82 pode continuar como está, porque o render protegido evita a montagem.
5) Teste: em tests/platform-settings-and-navigation-1287.test.tsx, use capacidades ['platform.snapshot.read','area.painel-do-aluno'] com hash vazio. Verifique que nenhum fetch de /api/gradebook/* acontece e que o hash final é '#/painel-do-aluno'. Repita com só 'area.desempenho' e verifique que vai para '?area=performance' sem leitura de importação.
6) Feche com `npm run verify`.

**Ganho**

Corta requisições negadas e o flash da área errada para os perfis delegados, e o link de início leva à primeira área permitida.

**Risco / cuidados da correção**

Baixo. A regra de permissão é a mesma de hoje, só antecipada para a renderização.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei. Com o endereço vazio, normalizePlatformRoute('') devolve 'banco-de-notas' (shared/platform-contract.ts:73-76), e notes-page.tsx:15-19 pré-carrega o bundle. preloadedSectionV1 monta direto quando o bundle já chegou (src/shared/ui/preloaded-section-v1.ts:17-21), e NotesPage/GradebookWorkspacePage não têm nenhum filtro por capacidade (pages.tsx:313-318). O GradebookYearProvider faz o bootstrap no seu efeito (gradebook-year-provider.tsx:118-123), que roda antes do efeito do AdminShell (419-428). Para um acesso só do Painel do Aluno, esse bootstrap volta 'not-authorized' e aciona forgetAuthorization antes do location.replace. Uma ressalva: não achei leitura na montagem do NotesImportPanel, então a leitura negada certa é o bootstrap do ano, não 'as superfícies' em geral. Outra: para quem só tem Desempenho, a rota não muda (key={route} continua), e o painel de Importação fica montado oculto. A correção (permissão calculada no render, PageContent só quando permitido, links de início para areas[0]) mantém a regra atual e está certa. Severidade baixa é justa.

</details>

---

### BUG-077 · BAIXA · Menu de perfil identifica como 'Administrador' qualquer conta que entra no Centro, inclusive acessos delegados (#1513); o rótulo do gatilho é marcação que nunca aparece

| Campo | Valor |
|---|---|
| Local | [`src/App.tsx:442-473`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L442-L473) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C24 |
| Outros locais | [`server/auth/capabilities.ts:33-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/capabilities.ts#L33-L42)<br>[`src/platform/presentation.tsx:70-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/presentation.tsx#L70-L71)<br>[`src/platform/platform-identity-v1.ts:6-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/platform-identity-v1.ts#L6-L13) |

**Evidência**

`````tsx
444            {identity.name || 'Administrador'}
446          <span className="block max-w-40 truncate text-xs font-normal text-muted">
447            Administrador
...
470  <Label className="max-w-52 truncate">{identity.name || 'Administrador'}</Label>
471  <Description className="max-w-52 truncate">
472    Administrador · sessão institucional

server/auth/capabilities.ts:38-41
  const areas = session.areas ?? [];
  const granted = areas.length > 0 ? ['platform.snapshot.read', ...areas.map(areaCapabilityV1)] : [];
`````

**Problema**

Desde a #1513, contas que não são ADMINISTRADOR (PROFESSOR, APOIO) ganham 'platform.snapshot.read' quando um administrador lhes abre uma área (server/auth/capabilities.ts:38-41) e passam a ver o AdminShell. O item de identidade do menu de perfil (src/App.tsx:470-473) mostra 'Administrador · sessão institucional' para todas, seja qual for o papel, e usa 'Administrador' como nome de reserva. Isso comunica um privilégio que a pessoa não tem. O papel real já chega ao cliente: /api/me devolve `roles: session.roles` (functions/[[path]].ts:378), tipado em src/platform/platform-identity-v1.ts:9, e o cliente não o usa. O gatilho do menu também tem um span com nome e 'Administrador' (442-449) e um ChevronDown (450) que nunca são exibidos: o span tem `hidden lg:block`, styles.css:744-748 (≤1500px) esconde `> span:not(.avatar)` e `> svg`, styles.css:1686-1689 (≥901px) repete isso, e o aria-label 'Abrir menu do perfil' substitui o nome acessível. Na prática, o gatilho é só o avatar. As iniciais de reserva 'AD' (src/platform/presentation.tsx:71) partem da mesma suposição.

**Correção necessária (passo a passo, linha a linha)**

1) src/App.tsx:442-450: apague o `<span className="hidden min-w-0 text-left lg:block">…</span>` e o `<ChevronDown className="hidden size-4 text-muted sm:block" />`, que nunca são exibidos. Tire `ChevronDown` do import em src/App.tsx:17, porque a linha 450 é o único uso.
2) src/styles.css: tire de 744-748 os seletores `.shell-tools .profile-menu-trigger > span:not(.avatar),` e `.shell-tools .profile-menu-trigger > svg,` e apague o bloco 1686-1689 (`.platform-shell--v2 .shell-tools .profile-menu-trigger > span:not(.avatar), … > svg { display: none; }`), que só escondiam esses elementos. Coordene com os achados 7 e 8, que mexem na mesma lista 744-749.
3) src/App.tsx, dentro de AdminShell (perto da linha 329): `const isAdministrator = identity.roles?.includes('ADMINISTRADOR') === true;`
4) src/App.tsx:470-473. ANTES:
  <Label className="max-w-52 truncate">{identity.name || 'Administrador'}</Label>
  <Description className="max-w-52 truncate">Administrador · sessão institucional</Description>
DEPOIS:
  <Label className="max-w-52 truncate">{identity.name || 'Conta institucional'}</Label>
  {isAdministrator && <Description className="max-w-52 truncate">Administrador</Description>}
(Isso também tira '· sessão institucional', que é dispensável pela regra #846.)
5) Opcional: em src/platform/presentation.tsx:71, troque a reserva 'AD' de initials() por '' (o Avatar fica sem letras) ou por um ícone.
6) Testes: tests/ui-hardening.test.ts:32-41 só exige o aria-label, '<Avatar', '<Avatar.Fallback', 'profile-menu-item-content', 'profile-menu-copy' e '<Dropdown.Item id="logout"', e tudo isso continua no código. Acrescente em tests/platform-session-entry.test.tsx um caso com identidade {roles:['PROFESSOR'], capabilities:['platform.snapshot.read','area.desempenho']}: abra o menu e verifique que 'Administrador' não aparece; com roles:['ADMINISTRADOR'], verifique que aparece.
7) Validação: no preview do ADM, em 375px e 1440px, o gatilho continua sendo só o avatar e o menu mostra o papel certo. Feche com `npm run verify`.

**Ganho**

O rótulo passa a dizer o perfil real e acaba a confusão sobre privilégios dos acessos delegados.

**Risco / cuidados da correção**

Baixo. Muda só texto visível, sem efeito em autorização.

<details><summary>Notas da verificação</summary>

Verificador: O problema existe: capabilitiesForSession (server/auth/capabilities.ts:33-42) dá 'platform.snapshot.read' a quem recebeu uma área delegada, e /api/me devolve `roles` (functions/[[path]].ts:378), que o cliente não usa. Mas a evidência erra num ponto: o texto do gatilho (linhas 442-449) e o ChevronDown (450) nunca aparecem. O span tem `hidden lg:block`. styles.css:744-748 (≤1500px) esconde `.shell-tools .profile-menu-trigger > span:not(.avatar)` e `> svg`, e styles.css:1686-1689 (≥901px) faz o mesmo, sem nenhuma regra que os mostre de volta. Além disso, o aria-label do botão substitui o nome acessível. O rótulo enganoso visível é só o do item de identidade do menu aberto (470-473). A correção deve tratar o span e o chevron do gatilho como marcação morta, e não condicioná-los ao papel.

</details>

---

### BUG-078 · BAIXA · Telas do ADM mostram datas no fuso do computador (Conselho, Desempenho, Coletor, prazo do relatório, Conciliação) enquanto o PDF e o Portal usam o fuso da escola

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 retira da página do Conselho a linha do tempo e os fechamentos: o novo relational-council-page-v3.tsx não formata nenhuma data (não há mais occurredAt/closedAt nem toLocaleString). O item 1 da correção deixa de existir. Os itens 2-5 (Desempenho, Coletor, prazo do relatório, Conciliação, locale-format) não são tocados e continuam válidos.

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/council/relational-council-page-v3.tsx:816-853`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L816-L853) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | X9, C26, C28, C32 |
| Outros locais | [`src/features/gradebook/performance/performance-analytics-workspace-v6.tsx:442`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-workspace-v6.tsx#L442)<br>[`src/features/gradebook/performance/performance-analytics-pdf-v6.ts:234`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-pdf-v6.ts#L234)<br>[`src/features/gradebook/performance/performance-student-detail-v2.tsx:90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-student-detail-v2.tsx#L90)<br>[`src/features/gradebook/import/frequency-panel-v2.tsx:118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/frequency-panel-v2.tsx#L118)<br>[`src/features/gradebook/import/student-report-import-v1.tsx:117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-import-v1.tsx#L117)<br>[`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L52)<br>[`src/features/student-portal/auth/student-entry-layout-v1.tsx:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-entry-layout-v1.tsx#L8) |

**Evidência**

`````tsx
816  <time className="text-xs text-muted" dateTime={event.occurredAt}>
817    {new Date(event.occurredAt).toLocaleString('pt-BR')}
...
851  <time className="mt-1 block text-xs text-muted" dateTime={closure.closedAt}>
852    {new Date(closure.closedAt).toLocaleString('pt-BR')}

performance-analytics-workspace-v6.tsx:442  Leitura {new Date(value.readAt).toLocaleTimeString('pt-BR')}
performance-analytics-pdf-v6.ts:234        const readAt = schoolDateTimeTextV1(value.readAt);
performance-student-detail-v2.tsx:90       Atualizado em {new Date(detail.readAt).toLocaleDateString('pt-BR')}
frequency-panel-v2.tsx:118                 value ? new Date(value).toLocaleString('pt-BR') : 'Sem comunicação';
student-report-import-v1.tsx:117           Prazo: {new Date(prepared.expiresAt).toLocaleString('pt-BR')}
student-reconciliation-v1.tsx:52           ? new Date(value).toLocaleString('pt-BR')
student-entry-layout-v1.tsx:8              const academicYearV1 = () => new Date().getFullYear();
`````

**Problema**

shared/locale-format-v1.ts:63-76 oferece schoolDateTimeTextV1 e schoolShortDateTimeTextV1, com fuso America/Bahia e Intl construído uma vez, e o PDF do Desempenho os usa (performance-analytics-pdf-v6.ts:234). Mas estas telas formatam com toLocale*String sem timeZone, isto é, no fuso do computador, e criam um Intl novo a cada renderização:
- linha do tempo e fechamentos do Conselho: relational-council-page-v3.tsx:817 `new Date(event.occurredAt).toLocaleString('pt-BR')` e 852 `new Date(closure.closedAt).toLocaleString('pt-BR')`;
- leitura do Desempenho: performance-analytics-workspace-v6.tsx:442 `toLocaleTimeString('pt-BR')`;
- detalhe do aluno: performance-student-detail-v2.tsx:90 `toLocaleDateString('pt-BR')`;
- horários do Coletor: frequency-panel-v2.tsx:118;
- prazo do relatório: student-report-import-v1.tsx:117;
- conciliação: student-reconciliation-v1.tsx:52.
Para readAt = '2026-11-25T02:30:00.000Z', o PDF imprime '24/11/2026, 23:30:00'. A tela, num computador em UTC ou com fuso errado, mostra 'Leitura 02:30:00' do dia 25. Um fechamento do Conselho às 23:30 de 24/11 aparece como 25/11. Com os computadores da escola em UTC−3 o texto coincide, por isso o impacto atual é pequeno. Fica de fora frequency-panel-v2.tsx:446, que diz explicitamente '(neste navegador)'.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/gradebook/council/relational-council-page-v3.tsx:817 e 852. ANTES `{new Date(event.occurredAt).toLocaleString('pt-BR')}` DEPOIS `{schoolDateTimeTextV1(event.occurredAt)}`; o mesmo para closure.closedAt. Importar de '../../../../shared/locale-format-v1' (conferir a profundidade do caminho). schoolDateTimeTextV1 produz o mesmo texto de toLocaleString('pt-BR'), só que no fuso da escola (comentário de locale-format-v1.ts:67).
2) src/features/gradebook/import/frequency-panel-v2.tsx:118, src/features/gradebook/import/student-report-import-v1.tsx:117 e src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:52: trocar `new Date(x).toLocaleString('pt-BR')` por `schoolDateTimeTextV1(x)`. Manter a linha 446 do frequency-panel.
3) shared/locale-format-v1.ts: acrescentar dois formatadores construídos uma vez com timeZone: SCHOOL_TIME_ZONE_V1, `schoolDateTextV1` (year/month/day numéricos, mesmo texto de toLocaleDateString('pt-BR')) e `schoolTimeTextV1` (hour/minute/second, mesmo texto de toLocaleTimeString('pt-BR')), ambos com dateTextV1. Usar em performance-student-detail-v2.tsx:90 e performance-analytics-workspace-v6.tsx:442, para que a tela e o PDF (linha 234) mostrem a mesma hora.
4) Não alterar src/features/student-portal/auth/student-entry-layout-v1.tsx:8.
5) Testes: procurar em tests/gradebook (Conselho, Desempenho, importação) e tests/student-portal-admin expectativas que fixem a data/hora formatada. O runner pode estar em outro fuso; nesse caso a expectativa passa a usar o horário da Bahia. Validar com `npx vitest run` de um arquivo de teste do Conselho e conferir visualmente no navegador com o fuso do sistema em UTC.

**Ganho**

Datas e horas consistentes entre tela, PDF e Portal, independentemente do computador; registros do Conselho com a data da escola; menos objetos Intl criados por renderização.

**Risco / cuidados da correção**

Muito baixo; altera somente a apresentação.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C26** — Horários do painel de Frequência saem no fuso do computador, não no fuso da escola ([`src/features/gradebook/import/frequency-panel-v2.tsx:117-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/frequency-panel-v2.tsx#L117-L118))

  Correção proposta por esse lote:

  Em src/features/gradebook/import/frequency-panel-v2.tsx: acrescentar `import { schoolDateTimeTextV1 } from '../../../../shared/locale-format-v1';` e trocar 117-118. ANTES: `const time = (value: string | null) =>
    value ? new Date(value).toLocaleString('pt-BR') : 'Sem comunicação';` DEPOIS: `const time = (value: string | null) => (value ? schoolDateTimeTextV1(value) : 'Sem comunicação');`. Manter a linha 446 ('Consultado às ... (neste navegador)'), que é propositalmente o horário local da leitura. O formato do texto é o mesmo (documentado em locale-format-v1.ts:67). Testes: tests/gradebook/frequency-ui-v2.test.tsx — conferir se alguma asserção de horário depende do TZ do processo; validar com `npx vitest run tests/gradebook/frequency-ui-v2.test.tsx`.
- **C28** — Horário da leitura na tela usa o fuso do aparelho, enquanto o PDF usa o fuso da escola ([`src/features/gradebook/performance/performance-analytics-workspace-v6.tsx:441-443`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-workspace-v6.tsx#L441-L443))

  Correção proposta por esse lote:

  performance-analytics-workspace-v6.tsx:442
    ANTES: Leitura {new Date(value.readAt).toLocaleTimeString('pt-BR')}
    DEPOIS: Leitura {schoolDateTimeTextV1(value.readAt)}
    com `import { schoolDateTimeTextV1 } from '../../../../shared/locale-format-v1';`
  Se for preciso mostrar só a hora, acrescentar em shared/locale-format-v1.ts um `SCHOOL_TIME_V1 = new Intl.DateTimeFormat('pt-BR', { timeZone: SCHOOL_TIME_ZONE_V1, hour: '2-digit', minute: '2-digit', second: '2-digit' })` com `schoolTimeTextV1(value)` e usar nas duas telas.
  Validação: `npx vitest run tests/gradebook/performance/performance-count-proof-852-ui.test.tsx` (nenhum teste usa o texto "Leitura HH:MM").
- **C32** — Datas da Conciliação formatadas no fuso do navegador, fora do fuso oficial da escola ([`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:50-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L50-L53))

  Correção proposta por esse lote:

  1) Importar `operationDateV1` de '../overview/operations-values-v1'. Ele usa SCHOOL_TIME_ZONE_V1, dateStyle 'short' e timeStyle 'medium', equivalente ao formato atual com segundos.
  2) Linhas 50-53. ANTES `? new Date(value).toLocaleString('pt-BR')` → DEPOIS `? operationDateV1(value)`. O ramo de data pura (nascimento 'AAAA-MM-DD') segue igual.
  3) Teste: em tests/student-identity/reconciliation-ui-v1.test.tsx, com `process.env.TZ` diferente (ou um instante perto da meia-noite UTC), verificar o texto do histórico no fuso da escola.
  4) Validar com vitest nesse arquivo.

</details>

<details><summary>Notas da verificação</summary>

Verificador: As linhas conferem e o problema existe: o Conselho (816-817, 851-852), a leitura do Desempenho (442), o detalhe (90), o Coletor (118), o prazo (117) e a conciliação (52) usam toLocale*String sem timeZone, enquanto o PDF (performance-analytics-pdf-v6.ts:234) usa schoolDateTimeTextV1, que existe para isso (locale-format-v1.ts:63-71). O impacto prático é pequeno, porque os computadores do ADM ficam na escola (UTC−3), daí a severidade baixa. Ajuste: retirei o item de student-entry-layout-v1.tsx:8 ('Ano letivo' pelo ano do aparelho). O ganho é desprezível (só três horas de 31/12 em aparelhos fora do fuso) e o item toca a exibição do ano letivo corrente, área que o escopo pede para não mexer.

</details>

---

### BUG-079 · BAIXA · Auditoria: valores de soma exibidos com ruído de ponto flutuante (ex.: '3.3000000000000003')

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/audit-rules-v1.ts:340-402`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/audit-rules-v1.ts#L340-L402) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C25 |
| Outros locais | [`src/features/gradebook/audit-workspace/relational-current-audit-page-v2.tsx:212-217`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/audit-workspace/relational-current-audit-page-v2.tsx#L212-L217) |

**Evidência**

`````ts
// audit-rules-v1.ts:280 — a soma do aluno é arredondada:
foundValue: String(Math.round(sum * 1000) / 1000),
// audit-rules-v1.ts:349-351 — a soma dos máximos não é:
cellAddress: 'AK3',
foundValue: String(maximaSum),
cause: `Teto qualitativo: ${ceiling}.`,
// audit-rules-v1.ts:386-401 — idem o teto da recuperação:
const maximum = (facts.quantitativeCeiling ?? 0) + (facts.workCeiling ?? 0) + (facts.qualitativeCeiling ?? 0);
cause: `Máximo do ${term}º trimestre: ${maximum}.`,
// node: String(1.1 + 2.2) === '3.3000000000000003'; String(0.7 + 0.1) === '0.7999999999999999'
`````

**Problema**

`maximaSum` (linha 221) e `maximum` (386-387) somam valores decimais das células. A soma em double gera ruído, e o texto vai direto para foundValue/cause, que a Auditoria mostra no chip 'valor encontrado' (relational-current-audit-page-v2.tsx:214-217) e na linha de causa. Com máximos como 1,1 e 2,2, o professor vê '3.3000000000000003' e 'Teto qualitativo: ...'. A regra 4 (linha 280) já arredonda a 3 casas; a 6 e a 8 esquecem. A comparação em si usa tolerância 1e-9 e está correta: o problema é só o texto exibido.

**Correção necessária (passo a passo, linha a linha)**

audit-rules-v1.ts: criar perto da linha 77 `const decimalTextAuditV1 = (value: number) => String(Math.round(value * 1000) / 1000);` (as notas têm no máximo 3 casas, como canonicalMilliV9) e usar em:
- 280: `foundValue: decimalTextAuditV1(sum),`
- 281: `cause: `Teto qualitativo: ${decimalTextAuditV1(rules.ceiling)}.`,`
- 350: `foundValue: decimalTextAuditV1(maximaSum),`
- 351: `cause: `Teto qualitativo: ${decimalTextAuditV1(ceiling)}.`,`
- 401: `cause: `Máximo do ${term}º trimestre: ${decimalTextAuditV1(maximum)}.`,`
Mantém o separador '.' usado pelos demais foundValue (import-diagnostics-v1.ts:133-137 usa String(número)). Teste em tests/gradebook/import/audit-rules-v1.test.ts: com AA3=1.1, AB3=2.2 e AK3=3, esperar `found?.foundValue === '3.3'`. Validar com `npx vitest run tests/gradebook/import/audit-rules-v1.test.ts`.

**Ganho**

Valores legíveis e corretos na Auditoria para o professor corrigir a planilha.

**Risco / cuidados da correção**

Muito baixo: muda só texto de diagnóstico; nenhum teste atual verifica esses valores.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Em audit-rules-v1.ts:221, maximaSum acumula máximos decimais, e a linha 350 usa `String(maximaSum)` sem arredondar. Em 386-387, `maximum` soma T3+Y3+AK3, e a linha 401 o interpola sem arredondar. A regra 4 (linha 280) já arredonda a 3 casas. Exemplo verificável: AA3=1,1, AB3=2,2 e AK3=3 (qualitativeCeiling vem de AK3, spreadsheet-recognizer.ts:723) disparam a regra 6 com foundValue '3.3000000000000003'. Esse valor aparece no chip da Auditoria (relational-current-audit-page-v2.tsx:214-217). A comparação usa tolerância 1e-9 e está correta; só o texto exibido tem o problema. A correção altera apenas texto de diagnóstico, e nenhum teste atual verifica esses valores.

</details>

---

### BUG-080 · BAIXA · Importação manual lê inteiro na memória um arquivo de qualquer tamanho antes de recusá-lo

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-batch.ts:353-376`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L353-L376) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`src/features/gradebook/import/student-report-reader-v1.ts:208`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-reader-v1.ts#L208)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:199`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L199) |

**Evidência**

`````ts
import-batch.ts:353-376 só confere a extensão (`if (!ACCEPTED_EXTENSIONS.includes(extension ...))`) e em seguida `data = await file.arrayBuffer();`, depois SHA-256 (l.401) e parse SheetJS (l.436). validateBatchSize (99-103) limita só a quantidade (50). Outros leitores do mesmo sistema já limitam: src/features/gradebook/import/student-report-reader-v1.ts:208 `file.size === 0 || file.size > 25 * 1024 * 1024` e o OneDrive server/gradebook/onedrive-sync/sync-coordinator-v1.ts:199 `DEFAULT_MAX_BYTES = 8 * 1024 * 1024`.
`````

**Problema**

importWorkbookBatch confere só a extensão (l.353-371) e logo em seguida faz `data = await file.arrayBuffer()` (l.376). Depois calcula o manifesto com SHA-256 (l.401) e entrega os bytes ao SheetJS (l.436). validateBatchSize (l.99-103) limita apenas a quantidade de arquivos (50). Se uma exportação ou cópia .xlsx de centenas de MB for selecionada por engano, ela é lida e analisada inteira no navegador, o que pode travar ou derrubar a aba durante o reconhecimento. Junto se perde o que a aba guardava em memória, como as planilhas à espera da Relação em useRelationWaitV1. Os demais leitores do sistema já impõem teto: o Relatório usa 25 MB (student-report-reader-v1.ts:208) e o OneDrive 8 MB (sync-coordinator-v1.ts:199).

**Correção necessária (passo a passo, linha a linha)**

Em src/features/gradebook/import/import-batch.ts:
1) Após a l.27, declarar `export const MAX_NOTES_IMPORT_FILE_BYTES = 25 * 1024 * 1024;`. Opcionalmente, usar a mesma constante em student-report-reader-v1.ts:208 no lugar de `25 * 1024 * 1024`.
2) Logo depois do bloco de extensão (após a l.371, antes de `let data: ArrayBuffer;`), inserir:
```ts
if (file.size > MAX_NOTES_IMPORT_FILE_BYTES) {
  recordFailure(
    { batchId, importFileId, descriptor, fileName: file.name,
      message: 'Arquivo maior que 25 MB.', stage: 'preparation', manifest: null,
      code: 'FILE-SIZE-REJECTED' },
    failureCollections,
  );
  emitFileTiming('failed', 'unsupported-format');
  continue;
}
```
O valor 'unsupported-format' já está entre os failureStage aceitos pelo relatório de tempo (import-timing-report-v1.ts:115-117). Assim não é preciso mudar o enum: o arquivo é recusado antes da leitura, como um formato não suportado. A mensagem é um erro necessário, compatível com a regra #846.
3) O worker do OneDrive já corta em 8 MB antes de chamar importWorkbookBatch (teacher-workbook-preparation-v1.ts), então não é afetado.
Teste: em tests/gradebook/import/synthetic-import-batch.test.ts, criar um File sintético com `size` acima do limite (Object.defineProperty(file, 'size', { value: 26 * 1024 * 1024 }) e um arrayBuffer espionado). Esperar falha com code 'FILE-SIZE-REJECTED' em failureDetails[0].diagnostic.code e arrayBuffer não chamado. Validar com `npx vitest run tests/gradebook/import/synthetic-import-batch.test.ts` e tsc.

**Ganho**

Evita travamento/perda do lote em memória por seleção acidental de arquivo enorme; padroniza o limite com os demais leitores.

**Risco / cuidados da correção**

Baixo; escolher o teto compatível com as maiores planilhas reais (as do OneDrive passam com 8 MB).

<details><summary>Notas da verificação</summary>

Verificador: A ausência de limite de tamanho é real: import-batch.ts:353-376 só confere a extensão antes de `file.arrayBuffer()`, do SHA-256 e do SheetJS. Outros leitores limitam (student-report-reader-v1.ts:208 com 25 MB; OneDrive com 8 MB em sync-coordinator-v1.ts:199). Mas o impacto fica restrito à aba do próprio administrador, que escolhe o arquivo, sem vetor de ataque. Por isso a categoria certa é bug de robustez, não segurança. Além disso, um arquivo vazio não é problema: falha no reconhecimento e vira 'WORKBOOK-RECOGNITION-FAILED' com mensagem (l.436-459). O travamento acontece na fase de reconhecimento, antes de qualquer gravação do lote atual.

</details>

---

### BUG-081 · BAIXA · POST da Auditoria sem prazo pode prender a faixa de gravação do lote se a conexão parar

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-diagnostics-client-v1.ts:20-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-client-v1.ts#L20-L29) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`src/features/gradebook/import/import-persistence-client-v9.ts:81-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-persistence-client-v9.ts#L81-L82)<br>[`src/features/gradebook/import/use-import-batch.ts:1072-1074`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L1072-L1074)<br>[`src/features/student-portal/shared/request-signal-v1.ts:6-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shared/request-signal-v1.ts#L6-L20) |

**Evidência**

`````ts
import-diagnostics-client-v1.ts:23-29 `const response = await fetch(ENDPOINT, { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: {...}, body: JSON.stringify(request) });` — sem `signal`. A gravação acadêmica tem limite explícito: import-persistence-client-v9.ts:81-82 `const timer = globalThis.setTimeout(() => controller.abort(), 120_000);`. A Auditoria é aguardada antes de cada envio: use-import-batch.ts:1072-1074 `const audited = await auditLocal(executing, observation); const status = await persistPreparedSingle(...)`. No servidor o gravador espera locks: import-diagnostics-snapshot-v1.ts:103 `pg_advisory_xact_lock_shared(613,0)` e :121 `pg_advisory_xact_lock(613,$1::integer)`.
`````

**Problema**

persistGradebookImportDiagnosticsAuditV1 chama fetch (l.23-29) sem `signal`, portanto sem prazo. Cada faixa do lote aguarda esse POST antes de enviar a gravação acadêmica (use-import-batch.ts:1072-1074, auditLocal em :772-791). No servidor, a espera por lock e as consultas já têm limite (lock_timeout de 5 s e statement_timeout de 30 s em postgres-database-v1.ts:286-287), e as novas tentativas são limitadas. Mas se a conexão de rede parar sem fechar (Wi-Fi instável, proxy), o fetch fica pendente até o navegador desistir. Nesse tempo a linha fica em 'Salvando' e a faixa não avança. Na gravação acadêmica, o abort de 120 s (import-persistence-client-v9.ts:81-82) devolve o controle para 'Retomar pendentes'.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/gradebook/import/import-diagnostics-client-v1.ts. Reutilizar o helper existente, sem criar outro: `import { requestSignalV1 } from '../../student-portal/shared/request-signal-v1';`. O módulo de importação já importa de student-portal, por exemplo frequency-client-v2.ts:9. Na l.23-29, acrescentar `signal: requestSignalV1(undefined, 120_000),` ao objeto do fetch, com o mesmo teto da gravação acadêmica.
2) Comportamento: o abort lança exceção, que o catch de auditDiagnostics (use-import-batch.ts:665-670) já trata. Ele registra 'A Auditoria não confirmou a atualização dos problemas desta planilha.' e devolve o controle, e a faixa segue para persistPreparedSingle. Nenhum chamador muda.
3) Opcional: em import-persistence-client-v9.ts:81-82, trocar o AbortController e o setTimeout manuais pelo mesmo helper, para manter um único mecanismo.
Teste: em tests/gradebook/import/bounded-import-queue.test.ts, mockar o fetch do endpoint de Auditoria com uma promessa que nunca resolve e rejeita ao abortar, usar vi.useFakeTimers e avançar 120 s. Esperar que diagnosticAuditFailures tenha a mensagem e que a gravação acadêmica do item seja despachada. Validar com `npx vitest run tests/gradebook/import/bounded-import-queue.test.ts` e tsc.

**Ganho**

A fila do lote não fica presa por um pedido acessório da Auditoria.

**Risco / cuidados da correção**

Baixo; escolher teto compatível com a maior Auditoria esperada.

<details><summary>Notas da verificação</summary>

Verificador: É verdade que persistGradebookImportDiagnosticsAuditV1 (import-diagnostics-client-v1.ts:23-29) não tem signal nem prazo, ao contrário da gravação acadêmica (import-persistence-client-v9.ts:81-82, 120 s). Também é verdade que a faixa aguarda a Auditoria antes de gravar (use-import-batch.ts:1072-1074, via auditLocal, l.772-791). Mas o cenário de lock citado está mitigado no servidor: a conexão define lock_timeout de 5 s e statement_timeout de 30 s (server/gradebook/persistence/postgres/postgres-database-v1.ts:286-287), e o laço de novas tentativas é limitado (import-diagnostics-snapshot-v1.ts: `attempt < 2`). Uma espera por lock termina em erro, não em travamento. Sobra a conexão de rede parada, rara. A correção continua válida e barata.

</details>

---

### BUG-082 · BAIXA · Máximo com mais de 3 casas decimais passa no diagnóstico, mas a importação retém a turma/disciplina inteira sem aviso; a validade do máximo é refeita em 4 lugares

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-diagnostics-v1.ts:276-302`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L276-L302) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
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

A regra "o máximo vale se for número positivo" e a conversão para milésimos estão escritas em quatro lugares, com resultados diferentes:
- canonical-import-v9.ts:217-223: `if (configuration.state !== 'numeric') return null; if (!Number.isFinite(configuration.rawValue) || configuration.rawValue <= 0) return null; return canonicalMilliV9(configuration.rawValue);`. Nas linhas 115-124, canonicalMilliV9 lança `Valor X exige mais de 3 casas decimais.`.
- audit-rules-v1.ts:158-165: `configuration?.state === 'numeric' && positive(configuration.rawValue) ? configuration.rawValue : null`, sem checar a precisão.
- import-diagnostics-v1.ts:276-281: `if (configuration?.state !== 'numeric' || configuration.rawValue <= 0) return null; return Math.round(configuration.rawValue * 1000);`, que arredonda em silêncio.
- import-diagnostics-v1.ts:302 (`configuration?.state === 'numeric' && configuration.rawValue > 0`) e :424 (a mesma condição para atividades).

Cenário concreto: o professor escreve o máximo de AV1 em R3 ou de uma atividade em AA3 como fórmula `=10/3`, com valor em cache 3,3333…. O diagnóstico não emite invalid-maximum (302 e 424 aceitam qualquer valor > 0) e usa 3333 milésimos para checar notas acima do máximo. Já a importação canônica chama maximum() em definitionSnapshotV1 (linhas 304-305 para AV1/AV2 e 340 para atividades). O canonicalMilliV9 lança exceção, offer() falha e readableOffersV9 (603-613) captura o erro e retém a turma/disciplina inteira. A única notificação é `runtime.onHeld?.(...)`, e onHeld não tem nenhum consumidor no repositório (Grep: só canonical-import-v9.ts). O motivo só aparece se nenhuma oferta do arquivo puder ser lançada ("Nenhuma turma desta planilha pôde ser lançada…").
Resultado: as notas daquela turma e disciplina deixam de ser atualizadas e a tela de diagnóstico não aponta nada. Para máximos 0 ou negativos, as quatro cópias concordam; a divergência está na precisão. Isso também contraria a política explícita dos diagnósticos para notas (import-diagnostics-v1.ts:237-246: "O Banco não arredonda notas silenciosamente").

**Correção necessária (passo a passo, linha a linha)**

Sem mudar o contrato source-contract-v2 nem criar módulo novo:
1) src/features/gradebook/import/audit-rules-v1.ts: canonical-import-v9.ts:23 e import-diagnostics-v1.ts:22 já importam deste arquivo, então não surge ciclo. Logo depois de `positive` (linha 77), acrescentar:
```ts
/** The maximum in thousandths; null when it is not a positive number with at most 3 decimals. */
export function validMaximumMilliV1(
  configuration: GradeSheetRecognition['assessmentDefinitions'][number]['maximumConfiguration'] | undefined,
): number | null {
  if (configuration?.state !== 'numeric' || !positive(configuration.rawValue)) return null;
  const scaled = configuration.rawValue * 1000;
  const rounded = Math.round(scaled);
  return Number.isSafeInteger(rounded) && Math.abs(scaled - rounded) <= 1e-7 ? rounded : null;
}
```
Em validMaximum (158-165), trocar o corpo por `const milli = validMaximumMilliV1(definition?.maximumConfiguration); return milli === null ? null : milli / 1000;`. O chamador da linha 220 continua somando em unidades da planilha.
2) canonical-import-v9.ts:217-223: trocar o corpo de `maximum()` por `return validMaximumMilliV1(definition?.maximumConfiguration);` e importar a função junto de `auditWorkbookV1` na linha 23. Efeito: um máximo de AV1/AV2 inválido por precisão continua retendo a oferta (linhas 306-308, mensagem "Máximo de AV1/AV2 ausente ou inválido"), e a atividade qualitativa passa a ser importada com máximo nulo, exatamente como hoje acontece com máximo 0. A turma inteira deixa de ser retida.
3) import-diagnostics-v1.ts:
- 276-281: `maximumMilli` passa a `return validMaximumMilliV1(definition?.maximumConfiguration);`.
- 302: `if (configuration?.state === 'numeric' && configuration.rawValue > 0) return [];` → `if (validMaximumMilliV1(configuration) !== null) return [];`. Assim, o máximo de AV1/AV2 com mais de 3 casas passa a gerar o blocking-error invalid-maximum já existente, cujo texto ("Esta turma e disciplina não foram lançadas") descreve o que de fato ocorre.
- 424: `if (configuration.state === 'numeric' && configuration.rawValue > 0) return undefined;` → `if (validMaximumMilliV1(configuration) !== null) return undefined;`.
- 396: o texto de causa QUALITATIVE_MAXIMUM_INVALID_V1 passa a dizer `'O máximo informado não é um número positivo com até três casas decimais.'`. É mensagem de erro essencial, permitida pela regra #846.
4) Testes: em tests/gradebook/import/import-diagnostics-v1.test.ts, acrescentar um caso com R3 = 3.3333 (espera blocking invalid-maximum) e um com AA3 = 3.3333 com nota lançada (espera warning invalid-maximum). Em tests/gradebook/import/canonical-partial-hold-v1.test.ts ou decimal-grades-837.test.ts, verificar que AA3 = 3.3333 gera o instrumento `[11, null, ...]` sem reter a oferta e que R3 = 3.3333 retém só aquela oferta. tests/gradebook/import/audit-rules-v1.test.ts continua cobrindo os máximos válidos.
Validação: rodar só os três arquivos de teste citados durante o trabalho e `npm run verify` no head final. Não há migration nem contrato compartilhado alterado.

**Ganho**

Uma única regra de validade do máximo no contrato e conversão consistente entre diagnóstico e importação.

**Risco / cuidados da correção**

Baixo. Mudança de união discriminada: o TypeScript aponta todos os switch afetados.

<details><summary>Notas da verificação</summary>

Verificador: A tese central do achado é fraca. O estado 'numeric' do classificador descreve o tipo bruto da célula; `nonPositiveNumericMaximum: 'insufficient-data'` é texto descritivo de SOURCE_CONTRACT_V2, que o achado 3 propõe remover; e um valor não finito é impossível, porque células de erro viram `undefined` em definitionRawValueAt (spreadsheet-recognizer.ts:267). A correção proposta também é insegura. Usar canonicalMilliV9 nos diagnósticos faria o diagnóstico lançar exceção diante de um máximo com 4 casas decimais. E o TypeScript não apontaria as comparações de string (canonical-import-v9.ts:292, 326-327 e 337 usam `maximumState === ...`), ao contrário do que diz o achado. Existe, porém, um defeito concreto que o próprio achado menciona de passagem: o diagnóstico aceita um máximo com mais de 3 casas decimais, enquanto a importação canônica lança exceção e retém a turma/disciplina inteira. Como `runtime.onHeld` não tem nenhum consumidor no repositório, essa retenção é silenciosa. Reescrevi o achado em torno desse defeito, com uma correção sem mudança de contrato e sem ciclos de import.

</details>

---

### BUG-083 · BAIXA · Relação com turma repetida ou textos acima dos limites do transporte falha com mensagem genérica

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/master-relation-v9.ts:123-141`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/master-relation-v9.ts#L123-L141) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:300-349`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-persistence-transport-v9.ts#L300-L349)<br>[`src/features/gradebook/import/canonical-import-v9.ts:592-593`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L592-L593) |

**Evidência**

`````ts
master-relation-v9.ts:124-137 monta `turmas` de INICIO!E7:E28 sem conferir códigos repetidos nem tamanhos (`const codigo = text(inicio, `E${sourceRow}`).trim().toUpperCase(); ... turmas.push({ codigo, nome, etapa, turno, alunos });`). O transporte recusa: shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:318-329 `!nonEmptyText(turma.codigo, 32) || !nonEmptyText(turma.nome, 128)` ... `!nonEmptyText(turma.turno, 64)` ... `if (classCodes.has(classKey)) return false;` e :303-304 nome do aluno até 256. O builder então lança só `throw new Error('Relação canônica não passou na validação local.');` (canonical-import-v9.ts:592-593). checkRelationMovementsV9 (102-111) já faz, com mensagem clara, a outra checagem que o transporte repete (movimentações para turma inexistente).
`````

**Problema**

Um erro comum de digitação na aba INICIO (mesmo código de turma em duas linhas, nome de turma longo demais) faz a Relação inteira ser recusada com 'Relação canônica não passou na validação local.', sem dizer qual linha corrigir; o usuário não consegue resolver sozinho.

**Correção necessária (passo a passo, linha a linha)**

Em src/features/gradebook/import/master-relation-v9.ts, dentro do laço (após a l.128) e reaproveitando o conjunto em checkRelationMovementsV9:
```ts
const codes = new Set<string>(); // antes do for (l.123)
...
if (codes.has(codigo)) throw new Error(`Turma ${codigo} repetida na linha ${sourceRow} de INICIO.`);
if (codigo.length > 32 || nome.length > 128 || turno.length > 64)
  throw new Error(`Código, nome ou turno longo demais na linha ${sourceRow} de INICIO.`);
codes.add(codigo);
```
e em relationStudentsV9 (l.86) `if (studentName.length > 256) throw new Error(`Nome longo demais em ${agendaName}!${nameColumn}${agendaRow}.`)` (passar o nome da aba ou usar 'VINCULO AGENDA'). checkRelationMovementsV9 pode receber `codes` em vez de recalcular (l.103). Testes: em tests/gradebook/import/relational-v9-contract.test.ts acrescentar Relação sintética com o mesmo código em E7 e E8 → mensagem 'Turma ... repetida na linha 8 de INICIO.'.

**Ganho**

Mensagem acionável no lugar de erro genérico para a principal planilha mestre do Banco.

**Risco / cuidados da correção**

Muito baixo: só antecipa recusas que o transporte já faz.

<details><summary>Notas da verificação</summary>

Verificador: recognizeMasterRelationV9 (master-relation-v9.ts:123-141) não confere código de turma repetido nem tamanhos. O transporte recusa esses casos (import-persistence-transport-v9.ts:300-329: código até 32, nome até 128, turno até 64, código não repetido, nome do aluno até 256), e o builder lança só 'Relação canônica não passou na validação local.' (canonical-import-v9.ts:592-593), sem indicar a linha. checkRelationMovementsV9 (l.102-111) já antecipa, com mensagem clara, outra checagem que o transporte repete, então a correção segue o padrão existente. Ela só antecipa recusas que já ocorrem e dá ao usuário a linha a corrigir. Ressalva: não há evidência de que seja um erro 'comum', mas a severidade baixa já reflete isso.

</details>

---

### BUG-084 · BAIXA · Regra 10 ('nota sem aluno') roda na aba VG com o layout de trimestre e só no caminho de leitura completo: o mesmo arquivo gera avisos diferentes em .xlsb e .xlsx

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/spreadsheet-recognizer.ts:701-735`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L701-L735) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/audit-rules-v1.ts:435`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/audit-rules-v1.ts#L435)<br>[`src/features/gradebook/import/workbook-fast-read-v1.ts:40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-fast-read-v1.ts#L40)<br>[`src/features/gradebook/import/canonical-import-v9.ts:491`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L491)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:807`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L807) |

**Evidência**

`````ts
spreadsheet-recognizer.ts:708-716:
  const gradeColumns = stage === 'recovery' ? RECOVERY_GRADE_COLUMNS_V1 : TERM_GRADE_COLUMNS_V1;
  const orphanRows: number[] = [];
  for (let row = 5; row <= 50; row += 1) {
    if (!studentRows.has(row) && gradeColumns.some((column) => typedNumberAt(sheet, `${column}${row}`)))
      orphanRows.push(row);
  }
audit-rules-v1.ts:426-443: `for (const sheet of summary.gradeSheets) { ... for (const row of sheet.auditV1?.orphanRows ?? []) findings.push({ code: 'grade-without-student', ...` (sem filtrar stage)
workbook-fast-read-v1.ts:40-41: `if (/VG\s*(D\d+)?$/iu.test(name.trim())) return true;` (a aba VG nem é aberta no caminho rápido .xlsb)
canonical-import-v9.ts:491 `if (sheet.stage === 'overview') continue;` e import-diagnostics-v1.ts:685-693 só inspecionam trimestre/recuperação.
`````

**Problema**

sheetAuditFactsV1 calcula orphanRows (708-716) para qualquer estágio que não seja 'recovery' usando TERM_GRADE_COLUMNS_V1 (R, S, Z, AA..AJ), inclusive na aba de visão geral (VG), cujo layout não é o de trimestre. auditWorkbookV1 (audit-rules-v1.ts:434-442) emite 'grade-without-student' para essas linhas sem filtrar o estágio, e import-diagnostics-v1.ts transforma o resultado em aviso. Ao mesmo tempo, o leitor rápido, usado no navegador (use-import-batch.ts:1300) e no Worker (teacher-workbook-preparation-v1.ts:62), não abre a VG em .xlsb (workbook-fast-read-v1.ts:40-43), enquanto .xlsx/.xls ou o fallback a reconhecem. Assim, o mesmo conteúdo pode gerar aviso de regra 10 numa aba VG em um formato e não no outro, o que contraria a promessa de leitura 'observavelmente equivalente' do workbook-fast-read-v1.ts:4. Além disso, o caminho completo captura snapshot de 17 colunas por aluno da VG (925-926, 807-828) que nenhuma regra lê, porque o builder (canonical-import-v9.ts:491), a Auditoria (termOf/recovery) e os diagnósticos (import-diagnostics-v1.ts:686-694) ignoram 'overview'.

**Correção necessária (passo a passo, linha a linha)**

Correção mínima, que mantém a VG reconhecida (SRC-003 e REAL_DATA_VALIDATION):
1) spreadsheet-recognizer.ts:708-716. ANTES: `for (let row = 5; row <= 50; row += 1) { if (!studentRows.has(row) && gradeColumns.some(...)) orphanRows.push(row); }`. DEPOIS: envolver o laço em `if (stage !== 'overview') { ... }`, para que a VG não gere orphanRows.
2) Opcional, sem efeito em pedido ou Auditoria: spreadsheet-recognizer.ts:925 `if (recognized && source.captureValues && recognized.stage !== 'overview')`, evitando o snapshot inútil da VG.
3) Teste em tests/gradebook/import/workbook-fast-read-v1.test.ts: em teacherWithAuxiliaryTabsV1 (48), dar à 6AVG `'!ref': 'A1:AN10'` e `R10: { t: 'n', v: 7 }` sem J10/K10. O caso 'produces the same import request and Auditoria request' (117-133) hoje falha (o caminho completo gera 'grade-without-student' com period 'Visão geral') e deve passar após a correção. Acrescentar em tests/gradebook/import um caso de auditWorkbookV1 com aba VG e número digitado sem aluno, esperando zero findings.
4) Não alterar parseGradeSheetName nem o reconhecimento da VG sem atualizar tests/gradebook/source/synthetic-source.test.ts:61, SYNTHETIC_EXPECTATIONS.source.gradeSheetNames (synthetic-teacher-workbooks.ts:309) e docs/gradebook/REAL_DATA_VALIDATION.md:60/107.
5) Validar com tests/gradebook/import e tests/gradebook/source; npm run verify no head final.

**Ganho**

Resultados de Auditoria independentes do formato/caminho de leitura e menos leitura/snapshot inútil de abas VG.

**Risco / cuidados da correção**

Baixo; conferir com o responsável se algum aviso da regra 10 em abas VG já foi considerado útil (o caminho .xlsb atual já não o produz).

<details><summary>Notas da verificação</summary>

Verificador: A inconsistência existe. O leitor rápido não abre abas VG (workbook-fast-read-v1.ts:40-43, 240), mas use-import-batch.ts:1300 e teacher-workbook-preparation-v1.ts:62 usam esse leitor para todos os formatos, e para .xlsx/.xls (ou no fallback) o caminho completo reconhece a VG. Nesse caminho, auditWorkbookV1 (audit-rules-v1.ts:426-443) emite 'grade-without-student' para os orphanRows de qualquer aba, inclusive a VG, que são calculados com as colunas de trimestre (spreadsheet-recognizer.ts:708-716). import-diagnostics-v1.ts:653-678 transforma isso em aviso com período 'Visão geral'. O teste de equivalência atual não detecta o caso porque a VG da fixture só tem A1/C3 (workbook-fast-read-v1.test.ts:48). O impacto real depende de a VG ter número digitado em R/S/Z/AA..AJ numa linha sem J/K, o que não está documentado, então a severidade baixa é adequada. O ajuste é na correção preferida: deixar de reconhecer a VG muda o conjunto de guias reconhecidas, o que contraria tests/gradebook/source/synthetic-source.test.ts:61 ('SRC-003: lê VG...'), SYNTHETIC_EXPECTATIONS.gradeSheetNames e a métrica 'guias esperadas/reconhecidas por VG' de docs/gradebook/REAL_DATA_VALIDATION.md:107. A correção mínima resolve a divergência sem mexer nesses contratos e deve ser a principal.

</details>

---

### BUG-085 · BAIXA · isStudentReportWorkbookV1 é um detector que pode lançar 'Coluna repetida' na importação de planilhas de notas

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/student-report-reader-v1.ts:100-106`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-reader-v1.ts#L100-L106) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/workbook-reader.ts:107`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-reader.ts#L107) |

**Evidência**

`````ts
student-report-reader-v1.ts:100-105:
export function isStudentReportWorkbookV1(workbook: Workbook, xlsx: SheetJs): boolean {
  if (workbook.SheetNames.length !== 1) return false;
  ...
  const headers = headersV1(sheet, xlsx.utils.decode_range(sheet['!ref']).e.c + 1);
:93-94  if (headers.has(field))
      throw new Error(`Coluna repetida: ${STUDENT_REPORT_HEADERS_V1[field]}.`);
workbook-reader.ts:107-109 `if (isStudentReportWorkbookV1(parsed, xlsx)) { throw new Error('Selecione este arquivo pelo botão Relatório.'); }`
`````

**Problema**

O detector usado no fluxo de planilhas de notas reaproveita headersV1, que é estrito e lança erro quando um cabeçalho suportado aparece duas vezes. Qualquer arquivo de aba única com, por exemplo, duas colunas 'Turma' na linha 1 é recusado com 'Coluna repetida: Turma.' em vez de seguir para o reconhecimento normal ('Nenhuma guia corresponde...') ou da orientação 'Selecione este arquivo pelo botão Relatório.'. Um predicado não deveria lançar.

**Correção necessária (passo a passo, linha a linha)**

Separar a coleta tolerante da validação estrita:
```ts
function headerFieldsV1(sheet: Worksheet, columns: number): Set<ReportFieldV1> {
  const found = new Set<ReportFieldV1>();
  for (let index = 0; index < columns; index++) {
    const cell = sheet[`${columnV1(index)}1`];
    const field = SUPPORTED_HEADERS_V1.get(normalizeStudentNameV1(typeof cell === 'object' && typeof cell.v === 'string' ? cell.v : ''));
    if (field) found.add(field);
  }
  return found;
}
```
(com SUPPORTED_HEADERS_V1 calculado uma vez no módulo, hoje recriado a cada chamada em 81-86). Em isStudentReportWorkbookV1 (104-105) usar `const fields = headerFieldsV1(...); return fields.has('enrollmentHash') && fields.has('birthDate') && fields.has('name');`. headersV1 continua estrito para readStudentReportWorkbookV1.
Teste em tests/student-identity/student-report-reader-v1.test.ts: aba única com duas colunas 'Turma' e sem cabeçalhos de relatório → isStudentReportWorkbookV1 devolve false sem lançar; com os três cabeçalhos e uma coluna duplicada → true.

**Ganho**

Mensagem correta na importação de planilhas e predicado previsível.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. isStudentReportWorkbookV1 (100-106) reutiliza headersV1, que lança 'Coluna repetida' (93-94). Ela é chamada por readWorkbookData para todo arquivo de aba única (workbook-reader.ts:107-109), então um arquivo assim com cabeçalho suportado duplicado na linha 1 (por exemplo duas colunas 'Turma') recebe 'Coluna repetida: Turma.' em vez da orientação correta ('Selecione este arquivo pelo botão Relatório.' ou 'Nenhuma guia corresponde...'). O impacto se limita à mensagem e a casos raros, por isso a severidade baixa é adequada. A correção mantém a validação estrita em readStudentReportWorkbookV1 e torna o predicado tolerante; calcular o mapa de cabeçalhos uma vez no módulo também evita recriá-lo a cada chamada (81-86).

</details>

---

### BUG-086 · BAIXA · canonicalBuildMs sai sempre nulo para planilhas bloqueadas: o return do catch é avaliado antes do finally

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/use-import-batch.ts:194-210`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L194-L210) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/use-import-batch.ts:174`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L174)<br>[`src/features/gradebook/import/use-import-batch.ts:756`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L756) |

**Evidência**

`````ts
use-import-batch.ts:196-210:
    try {
      request = createGradebookCanonicalImportRequestV9(result, { onWarning: ... });
    } catch (cause) {
      if (blocking.length === 0) throw cause;
      return {
        ...base(),
        kind: 'blocked',
        ...
      };
    } finally {
      canonicalBuildMs = elapsedMs(canonicalStarted);
    }
:174-185 base() lê `canonicalBuildMs` no momento da chamada.
`````

**Problema**

Em JavaScript a expressão do return (incluindo `base()`) é avaliada antes de o finally executar. No caminho 'blocked', base() captura canonicalBuildMs ainda null; o valor medido no finally é descartado. Os eventos 'canonical-local' e 'canonical-file-blocked' do diagnóstico de tempo registram canonicalBuildMs: null justamente para as planilhas bloqueadas, cuja construção canônica é a etapa relevante a medir.

**Correção necessária (passo a passo, linha a linha)**

Medir antes de retornar/relançar e remover o finally:
ANTES (196-210): `try { request = ...; } catch (cause) { if (blocking.length === 0) throw cause; return { ...base(), kind: 'blocked', ... }; } finally { canonicalBuildMs = elapsedMs(canonicalStarted); }`
DEPOIS:
```ts
try {
  request = createGradebookCanonicalImportRequestV9(result, { onWarning: (w) => maximumWarnings.push(w) });
} catch (cause) {
  canonicalBuildMs = elapsedMs(canonicalStarted);
  if (blocking.length === 0) throw cause;
  return { ...base(), kind: 'blocked', blockingCount: blocking.length, message: `...` };
}
canonicalBuildMs = elapsedMs(canonicalStarted);
```
Teste: em tests/gradebook/import/bounded-import-queue.test.ts (que exercita o hook), forçar o builder a lançar com diagnóstico bloqueante e verificar no getTimingReport() que o evento 'canonical-file-blocked' tem canonicalBuildMs numérico.

**Ganho**

Diagnóstico de tempo correto para planilhas bloqueadas.

**Risco / cuidados da correção**

Nenhum para dados; afeta só telemetria local.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado pela semântica de JavaScript: a expressão do `return` (incluindo base(), que lê canonicalBuildMs nas linhas 174-185) é avaliada antes do finally (208-210). No caminho 'blocked', canonicalBuildMs ainda é null (inicializado na linha 171). No caminho em que blocking.length === 0 o erro é relançado, o finally roda antes do catch externo e o valor sai correto, então só o caminho bloqueado é afetado. Os eventos 'canonical-local' (610-613) e 'canonical-file-blocked' (756-764) registram local.canonicalBuildMs. A correção proposta mede antes de retornar ou relançar e é correta. O impacto se limita à telemetria local, o que justifica a severidade baixa.

</details>

---

### BUG-087 · BAIXA · Cliente da sincronização OneDrive transforma cancelamento durante a leitura do corpo em 'unavailable' e a tela aplica o resultado obsoleto

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/onedrive-sync/onedrive-sync-client-v1.ts:32-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-client-v1.ts#L32-L44) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:319`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L319)<br>[`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:981`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L981) |

**Evidência**

`````ts
onedrive-sync-client-v1.ts:32-34:
  } catch (cause) {
    if (signal?.aborted) throw cause;
    return fallback('unavailable');
:37-42:
  let value: unknown;
  try {
    value = await response.json();
  } catch {
    return fallback('unavailable');
  }
onedrive-sync-page-v1.tsx:319-331: `void requestOneDriveSyncV1({ action: 'folders', ... }, controller.signal).then((answer) => { setFolders(answer.state === 'folders' ? answer.folders : []); ... if (answer.state !== 'folders') { setFailure('Não foi possível listar as pastas do OneDrive.'); setListFailed(true); } })` e :336 `return () => controller.abort();`
`````

**Problema**

O fetch trata o cancelamento relançando o erro, mas se o AbortController for acionado depois de chegarem os cabeçalhos e antes de terminar o corpo, response.json() rejeita com AbortError e a função devolve 'unavailable' em vez de rejeitar. A página depende da rejeição para ignorar respostas antigas (o .then não verifica signal.aborted). Ao trocar de pasta rapidamente, a resposta cancelada da pasta anterior zera a lista e grava 'Não foi possível listar as pastas do OneDrive.' e listFailed=true depois que o novo efeito já limpou esses estados; como o sucesso da nova lista não limpa failure, o aviso de erro permanece sobre uma lista válida. O mesmo vale para o refresh de status (applyRefresh).

**Correção necessária (passo a passo, linha a linha)**

onedrive-sync-client-v1.ts:38-42 ANTES: `try { value = await response.json(); } catch { return fallback('unavailable'); }`
DEPOIS:
```ts
try {
  value = await response.json();
} catch (cause) {
  if (signal?.aborted) throw cause;
  return fallback('unavailable');
}
signal?.throwIfAborted();
```
Teste: em tests/gradebook/onedrive-sync/onedrive-sync-page-refresh-v1.test.tsx (ou novo teste unitário do cliente) mockar fetch com uma Response cujo json() só resolve após `controller.abort()`; esperar que a promessa rejeite com AbortError e que a página não exiba a mensagem de falha. Validar com os testes de tests/gradebook/onedrive-sync.

**Ganho**

Cancelamentos sempre rejeitam, evitando aviso de erro falso e lista vazia após navegação rápida entre pastas.

**Risco / cuidados da correção**

Muito baixo; os chamadores já tratam rejeição com `.catch(() => undefined)`.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O catch do fetch relança quando o sinal foi abortado (32-34), mas o catch de response.json() (38-42) devolve fallback('unavailable') mesmo com o sinal abortado. Pela especificação do Fetch, abortar depois dos cabeçalhos faz json() rejeitar com AbortError. No efeito de listagem (onedrive-sync-page-v1.tsx:314-337), o .then não verifica controller.signal.aborted. A resposta cancelada então chama setFolders([]), setFailure(...) e setListFailed(true) depois que o novo efeito já limpou esses estados, e o sucesso da nova lista não limpa failure. A janela é curta (só durante a leitura do corpo), por isso a severidade baixa é adequada. A correção é mínima e os chamadores já tratam rejeição com .catch(() => undefined).

</details>

---

### BUG-088 · BAIXA · O seletor de fonte ou vínculo fecha mesmo quando o comando falha, e a prévia já feita se perde

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:626-635`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L626-L635) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C28 |
| Outros locais | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:884-892`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L884-L892)<br>[`src/features/gradebook/onedrive-sync/onedrive-sync-client-v1.ts:33-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-client-v1.ts#L33-L44) |

**Evidência**

`````tsx
onedrive-sync-page-v1.tsx:626-635
          onChosen={async (source) => {
            await send({
              action: 'add-source',
              ...
            });
            setPicking(false);
          }}
:1036-1046
  const send = useCallback(
    async (request: OneDriveSyncRequestV1) => {
      setBusy(true);
      try {
        apply(await requestOneDriveSyncV1(request));
      } finally {
        setBusy(false);
      }
    },
:457 type SendV1 = (request: OneDriveSyncRequestV1) => Promise<void>;
O cliente devolve 'unavailable'/'not-authorized'/'invalid-request' sem lançar exceção (onedrive-sync-client-v1.ts:33-44), e `apply` (1026-1034) só mostra a mensagem.
`````

**Problema**

Se o Worker estiver indisponível por um instante, ou a resposta for 'not-authorized'/'invalid-request', a fonte não é adicionada, mas o SourcePicker é desmontado mesmo assim por setPicking(false). A pessoa perde a navegação até a pasta e a prévia que acabou de rodar (no servidor, a prévia baixa e lê uma planilha de amostra e testa o webhook, workers/notas-onedrive-sync/index.ts:243-287). Ela precisa navegar de novo e repetir a prévia. O mesmo acontece em LinksSection (linhas 884-892) com 'links-add-target'.

**Correção necessária (passo a passo, linha a linha)**

1) onedrive-sync-page-v1.tsx:457: `type SendV1 = (request: OneDriveSyncRequestV1) => Promise<boolean>;`
2) onedrive-sync-page-v1.tsx:1036-1046:
  ANTES: apply(await requestOneDriveSyncV1(request));
  DEPOIS:
      const answer = await requestOneDriveSyncV1(request);
      apply(answer);
      return answer.state === 'status';
3) onedrive-sync-page-v1.tsx:627-634 e 885-891:
  ANTES: await send({ ... }); setPicking(false);
  DEPOIS: if (await send({ ... })) setPicking(false);
Os demais chamadores usam `void send(...)` e não precisam mudar.
Teste: em tests/gradebook/onedrive-sync/onedrive-sync-links-page-v1.test.tsx, fazer o mock devolver {state:'unavailable'} para 'links-add-target' e verificar que o seletor (botão "Usar esta pasta") continua visível; com {state:'status'}, verificar que ele fecha.
Validação: `npx vitest run tests/gradebook/onedrive-sync`.

**Ganho**

Uma falha momentânea não obriga mais a refazer a navegação e a prévia, que tem custo: download e leitura de uma planilha mais o teste do webhook.

**Risco / cuidados da correção**

Baixo: só muda quando o seletor fecha.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no código. send (linhas 1036-1046) só faz `apply(await requestOneDriveSyncV1(request))`. O cliente devolve 'unavailable', 'not-authorized' e 'invalid-request' sem lançar exceção (onedrive-sync-client-v1.ts:17-44), e as linhas 627-634 e 885-891 chamam `setPicking(false)` sem condição. Com isso, o SourcePicker é desmontado e perde o caminho navegado e a prévia, que tem custo no servidor: download e leitura de uma planilha mais o teste do webhook (index.ts:243-287). A correção (SendV1 devolve boolean e o seletor só fecha com 'status') está correta. Os demais chamadores usam `void send(...)` e não são afetados, e reenviar a mesma fonte é idempotente no servidor (addSource grava por itemId, sync-coordinator-v1.ts:820-826). A severidade baixa é justa.

</details>

---

### BUG-089 · BAIXA · No PDF do professor, uma variação negativa menor que 0,1 p.p. sai como "?<0,1 p.p." (U+2212 fora da fonte Helvetica)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/analytics-format-v6.ts:7-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/analytics-format-v6.ts#L7-L15) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C28 |
| Outros locais | [`src/features/gradebook/performance/performance-analytics-pdf-v6.ts:22-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-pdf-v6.ts#L22-L26)<br>[`src/features/gradebook/performance/performance-analytics-pdf-v6.ts:143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-pdf-v6.ts#L143)<br>[`src/features/gradebook/performance/performance-analytics-pdf-v6.ts:184`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-pdf-v6.ts#L184) |

**Evidência**

`````ts
analytics-format-v6.ts:11-13
  if (value !== 0 && Math.abs(value) < 0.05) {
    return `${value > 0 ? '+' : '−'}<0,1 p.p.`;   // '−' é U+2212
  }
performance-analytics-pdf-v6.ts:22-26
  const allowed = new Set(regular.getCharacterSet());
  const safe = (text: string) =>
    [...text.replace(/[\r\n\t]+/gu, ' ')]
      .map((char) => (allowed.has(char.codePointAt(0)!) ? char : '?'))
Usos no PDF: 143 `delta(summary.movement.meanDeltaPP)` e 184 `delta(item.deltaPP)`. Verificação com o pdf-lib do repositório: Helvetica.getCharacterSet() não contém 0x2212, mas contém 0x2D. Já `new Intl.NumberFormat('pt-BR').format(-3.2)` começa com '-' (U+002D).
`````

**Problema**

Para variações entre -0,05 e 0 p.p., o PDF "Desempenho · Professor" imprime "?<0,1 p.p." nas colunas Variação (Síntese e Acompanhamento dos alunos). Na tela, a mesma faixa usa '−' (U+2212), enquanto todas as outras variações negativas usam '-' (U+002D) do Intl: dois sinais diferentes na mesma coluna.

**Correção necessária (passo a passo, linha a linha)**

analytics-format-v6.ts:12
  ANTES: return `${value > 0 ? '+' : '−'}<0,1 p.p.`;
  DEPOIS: return `${value > 0 ? '+' : '-'}<0,1 p.p.`;
Isso alinha com o sinal que o Intl pt-BR já usa nos demais negativos e resolve o PDF sem tocar no `safe`. Como defesa extra, opcional: em performance-analytics-pdf-v6.ts:24, `text.replace(/[\r\n\t]+/gu, ' ').replace(/−/gu, '-')`.
Teste: em tests/gradebook/performance/relational-performance-v2.test.ts, junto à linha 1279 (`expect(analyticsDeltaV6(0.01)).toBe('+<0,1 p.p.')`), acrescentar `expect(analyticsDeltaV6(-0.01)).toBe('-<0,1 p.p.')`. Conferir com grep '−<' que nenhum teste de UI (student-dimensions-835, performance-count-proof-852-ui) espera o U+2212; hoje nenhum espera.
Validação: `npx vitest run tests/gradebook/performance/relational-performance-v2.test.ts`.

**Ganho**

O relatório impresso deixa de ter "?" no lugar do sinal, e a tela passa a usar um só sinal de menos.

**Risco / cuidados da correção**

Muito baixo: só muda um caractere.

<details><summary>Notas da verificação</summary>

Verificador: Verificado com o pdf-lib instalado: o conjunto de caracteres da Helvetica não contém U+2212 ('−') e contém U+002D ('-'). `Intl.NumberFormat('pt-BR').format(-3.2)` começa com U+002D. analyticsDeltaV6 (analytics-format-v6.ts:11-13) devolve '−<0,1 p.p.' para valores entre -0,05 e 0, e o `safe` do PDF (performance-analytics-pdf-v6.ts:22-26) troca o caractere por '?'. O PDF usa delta nas linhas 143 e 184. Os testes de UI (student-dimensions-835 e performance-count-proof-852-ui) calculam o texto esperado chamando a própria função, então não quebram. A correção de um caractere está certa.

</details>

---

### BUG-090 · BAIXA · A quebra de linha do PDF do professor corta palavras no meio (nomes, instrumentos, componentes)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-analytics-pdf-v6.ts:41-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-pdf-v6.ts#L41-L58) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C28 |
| Outros locais | [`src/features/student-portal-admin/credentials/qr-artifacts-v1.ts:82-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-artifacts-v1.ts#L82-L102) |

**Evidência**

`````ts
performance-analytics-pdf-v6.ts:47-56
    const result: string[] = [];
    let current = '';
    for (const char of safe(content)) {
      if (font.widthOfTextAtSize(current + char, size) > width && current) {
        result.push(current.trim());
        current = '';
      }
      current += char;
    }
O repositório já tem uma quebra que respeita espaços: src/features/student-portal-admin/credentials/qr-artifacts-v1.ts:82-102 (wrapQrLabelV1: `const space = line.lastIndexOf(' '); if (space > 0) { lines.push(line.slice(0, space)); line = line.slice(space + 1) + segment; }`).
`````

**Problema**

Qualquer texto mais largo que a coluna é cortado no caractere exato do estouro, por exemplo "Avaliação diagnó" / "stica". Isso afeta o nome do aluno (colunas de 210-225 pt), o rótulo do instrumento "T1 · ..." (até 500 caracteres pelo contrato), o componente e o título do professor. O relatório fica difícil de ler justamente nas linhas longas.

**Correção necessária (passo a passo, linha a linha)**

performance-analytics-pdf-v6.ts:50-54, quebrar no último espaço quando houver:
  ANTES:
      if (font.widthOfTextAtSize(current + char, size) > width && current) {
        result.push(current.trim());
        current = '';
      }
  DEPOIS:
      if (current && font.widthOfTextAtSize(current + char, size) > width) {
        const space = current.lastIndexOf(' ');
        if (space > 0) {
          result.push(current.slice(0, space).trim());
          current = current.slice(space + 1);
        } else {
          result.push(current.trim());
          current = '';
        }
      }
(é o mesmo algoritmo de wrapQrLabelV1, sem importar o módulo de credenciais do Portal).
Teste: extrair a função como `wrapPdfTextV1(content, width, measure)` pura no mesmo arquivo e testar em tests/gradebook/performance/relational-performance-v2.test.ts (o PDF já é testado nas linhas ~1179-1190) com uma medida fixa, por exemplo measure = s => s.length: wrapPdfTextV1('Avaliação diagnóstica final', 12, ...) deve dar ['Avaliação', 'diagnóstica', 'final'].
Validação: o teste acima, mais um PDF "Detalhado" gerado no preview e conferido visualmente.

**Ganho**

Relatório impresso legível, sem palavras partidas, inclusive nomes longos e rótulos de instrumentos.

**Risco / cuidados da correção**

Baixo: muda só a distribuição das linhas. A altura das linhas da tabela continua calculada pelo número de partes (linha 100).

<details><summary>Notas da verificação</summary>

Verificador: Confirmado em performance-analytics-pdf-v6.ts:41-58: wrap quebra no caractere exato do estouro (linhas 50-53), partindo palavras de nomes, rótulos de instrumentos, componentes e do título do professor. O algoritmo proposto (recuar até o último espaço, como em wrapQrLabelV1, qr-artifacts-v1.ts:82-102) está correto: o resto da linha é sufixo de um trecho que já cabia, então não estoura, e a altura das linhas continua vindo do número de partes (linha 100). Detalhe menor: quando o caractere que estoura é o próprio espaço, a última palavra vai para a linha seguinte sem necessidade, comportamento igual ao do helper já existente. O teste sugerido com measure = s => s.length produz ['Avaliação','diagnóstica','final'].

</details>

---

### BUG-091 · BAIXA · 'Onde olhar primeiro' mostra o mesmo componente como 'Melhor' e 'Menor' resultado quando há um só resultado ou todos empatam

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-student-learning-v1.tsx:97-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-student-learning-v1.tsx#L97-L140) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C29 |

**Evidência**

`````tsx
99-104: const complete = cells.filter((cell) => performanceResultCountsV2(cell.result.state) && cell.percent !== null);
...
const best = [...complete].sort((a, b) => (b.percent ?? -Infinity) - (a.percent ?? -Infinity))[0];
const lowest = [...complete].sort((a, b) => (a.percent ?? Infinity) - (b.percent ?? Infinity))[0];
108-121: best && { key: 'best', label: 'Melhor resultado atual', ... }, lowest && { key: 'lowest', label: 'Menor resultado atual', ... }
`````

**Problema**

Em studentHighlightsV1 (linhas 97-140), best e lowest saem de duas ordenações do mesmo array (linhas 103-104). Array.prototype.sort é estável. Com um único resultado, ou com todos os percentuais iguais, as duas ordenações devolvem o mesmo primeiro elemento, e o painel 'Onde olhar primeiro' mostra dois botões para o mesmo componente com a mesma porcentagem, um como 'Melhor resultado atual' (linhas 108-114) e outro como 'Menor resultado atual' (115-121). Pela BN-DEC-042, um aluno sem nada lançado no período tem 0% em todos os componentes (resultado 'partial' com soma zero). Por isso o caso acontece com todo aluno sem notas no início do trimestre, além do aluno com um único componente avaliado. A fixture learning-fixture-v1.ts:47-57 tem todos os componentes de cada aluno com o mesmo percentual, e o teste 'reads a student with nothing recorded as not done, with results to highlight' (performance-student-learning-ui-v1.test.tsx:201-213) passa com o destaque duplicado sem verificá-lo. A função também faz quatro ordenações onde duas bastam.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/gradebook/performance/performance-student-learning-v1.tsx:103-104.
ANTES:
  const best = [...complete].sort((a, b) => (b.percent ?? -Infinity) - (a.percent ?? -Infinity))[0];
  const lowest = [...complete].sort((a, b) => (a.percent ?? Infinity) - (b.percent ?? Infinity))[0];
DEPOIS:
  const byPercent = [...complete].sort((a, b) => b.percent! - a.percent!);
  const best = byPercent[0];
  const last = byPercent.at(-1);
  const lowest = best && last && last.percent! < best.percent! ? last : undefined;
O filtro das linhas 99-101 já garante cell.percent !== null, então o `!` é seguro. A condição `<` cobre o resultado único e o empate geral, e 'Menor' só aparece quando é de fato menor que 'Melhor'.
2) Opcional, mesma função, linhas 105-106. ANTES: duas ordenações de `compared`. DEPOIS:
  const byDelta = [...compared].sort((a, b) => b.deltaPP! - a.deltaPP!);
  const rise = byDelta[0];
  const fall = byDelta.at(-1);
As checagens > 0 (linhas 123-125) e < 0 (132-134) já impedem duplicar avanço e queda.
3) Testes: em tests/gradebook/performance/performance-student-learning-ui-v1.test.tsx, no caso das linhas 201-213 (aluno 4, tudo em branco, 0% em todos os componentes), acrescentar `expect(within(learning).queryByText('Menor resultado atual')).toBeNull();` e `expect(within(learning).getByText('Melhor resultado atual')).toBeTruthy();`. A segunda expectativa mantém a premissa do teste ('with results to highlight'), porque best continua sendo mostrado. O teste 'opens highlighted components...' (linhas 59-71) continua válido porque 'Melhor resultado atual' permanece. Opcional: um caso com override em learningFixtureV1 que dê percentuais diferentes por componente, esperando 'Melhor' e 'Menor' em componentes distintos.
4) Sem impacto em contrato, servidor ou chamadores (studentHighlightsV1 é local, usado só na linha 161).
5) Validação: `npx vitest run tests/gradebook/performance/performance-student-learning-ui-v1.test.tsx`. No preview, abrir a perspectiva do aluno em um aluno sem notas no período e conferir que só aparece 'Melhor resultado atual'.

**Ganho**

Elimina o destaque duplicado e contraditório e troca 4 ordenações por 2.

**Risco / cuidados da correção**

Baixo: só muda a saída quando há um único resultado.

<details><summary>Notas da verificação</summary>

Verificador: O defeito existe e é mais frequente do que o achado diz. Além do caso de um único resultado, o sort é estável: quando todos os percentuais empatam, as duas ordenações (linhas 103-104) devolvem o mesmo primeiro elemento. Pela BN-DEC-042, um aluno sem nada lançado tem 0% em todos os componentes, e então aparecem 'Melhor resultado atual · X · 0%' e 'Menor resultado atual · X · 0%' para o mesmo componente. A própria fixture tests/gradebook/performance/learning-fixture-v1.ts:47-57 define a taxa só pelo índice do aluno, de modo que todos os alunos têm componentes empatados e o problema já ocorre nos testes atuais, sem ser verificado. A correção proposta (byPercent.at(-1) quando length > 1) não resolve o empate: mostraria dois componentes diferentes com o mesmo percentual como 'Melhor' e 'Menor'. A condição correta é exigir percentual menor que o do melhor.

</details>

---

### BUG-092 · BAIXA · Media queries de Desempenho anuladas por regras posteriores; o 3º cartão do resumo ganha borda direita dupla no desktop

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-v2.css:403-808`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L403-L808) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C29 |
| Outros locais | [`src/features/gradebook/performance/performance-v2.css:20-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L20-L22)<br>[`src/features/gradebook/performance/performance-v2.css:714-719`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L714-L719)<br>[`src/features/gradebook/performance/performance-v2.css:1191-1197`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L1191-L1197)<br>[`src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx:101-110`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx#L101-L110) |

**Evidência**

`````css
403-419: @media (max-width: 1100px) { .performance-kpi-group { grid-template-columns: repeat(2, ...) } .performance-kpi:nth-child(2) { border-right: 0 } .performance-kpi:nth-child(-n + 2) { border-bottom: ... } .performance-dashboard-grid { grid-template-columns: minmax(0, 1fr) } }
645-653: @media (min-width: 761px) { .performance-kpi-group { grid-template-columns: repeat(4, ...) } .performance-kpi:nth-child(-n + 3) { border-right: 1px solid var(--separator); border-bottom: 0; } }
714-719: .performance-dashboard-grid { ... grid-template-columns: minmax(0, 1.5fr) minmax(15.5rem, 1fr); } (sem media, mais abaixo no arquivo)
435-437 (@media max-width 640px): .performance-panorama { grid-template-columns: minmax(0, 1fr); } e depois 1191-1197: .performance-panorama { grid-template-columns: auto minmax(0, 1fr); ... }
20-22: .performance-kpi:last-child { border-right: 0; }
`````

**Problema**

As regras têm a mesma especificidade, então vale a que vem depois no arquivo. (a) Entre 761 e 1100 px o bloco das linhas 645-653 desfaz tudo o que o bloco de 1100 px faz nos cartões; na prática o bloco de 1100 px só vale até 760 px. (b) `.performance-dashboard-grid` em uma coluna (416-418) nunca se aplica, porque a regra-base das linhas 714-719 vem depois. O que vale é o bloco de 720 px (795-799), e o bloco min-width 721 px (801-808) repete a base. (c) `.performance-panorama` em uma coluna (435-437) é anulado pela base das linhas 1191-1197. `.performance-bars__student-groups` (439-441) repete o valor da base (linha 177). (d) Efeito visível: `.performance-kpi:nth-child(-n + 3)` (649-652) vence `.performance-kpi:last-child` (20-22). Com 3 cartões (data-cards='3', o caso normal segundo performance-dashboard-widgets-v5.tsx:101-110 depois da BN-DEC-042), o último cartão ganha border-right encostada na borda do próprio grupo e aparece uma linha dupla na direita em telas a partir de 761 px.

**Correção necessária (passo a passo, linha a linha)**

1) performance-v2.css:403-419. ANTES: @media (max-width: 1100px) { kpi-group 2 colunas; :nth-child(2) border-right 0; :nth-child(-n + 2) border-bottom; .performance-dashboard-grid 1 coluna }
DEPOIS (mesma posição no arquivo):
@media (max-width: 760px) {
  .performance-kpi-group { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .performance-kpi:nth-child(2) { border-right: 0; }
  .performance-kpi:nth-child(-n + 2) { border-bottom: 1px solid var(--separator); }
}
A regra `.performance-dashboard-grid` sai desse bloco; o bloco de 720 px (795-799) continua cuidando dela.
2) Apagar o bloco @media (min-width: 761px) das linhas 645-653. Acima de 760 px valem a base (3-4 colunas, `.performance-kpi:last-child` sem borda) e as linhas 1008-1010 para data-cards='3', o que corrige a borda dupla.
3) Apagar 435-437 e 439-441 dentro do @media (max-width: 640px).
4) Apagar o bloco @media (min-width: 721px) das linhas 801-808, que repete as linhas 714-719 e 1191-1197.
5) Não há chamadores a ajustar. tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts só procura 'height: 2.25rem', 'align-items: stretch', '.performance-lens-panel.tabs__panel {' e 'margin-top: 0.25rem', que continuam no arquivo.
6) Validação: rodar `npx vitest run tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts` e, no preview, comparar os estilos computados de .performance-kpi-group, .performance-kpi e .performance-dashboard-grid em 1440, 1000, 740 e 600 px. A única diferença esperada é border-right 0 no 3º cartão a partir de 761 px.

**Ganho**

Corrige a borda dupla do resumo, remove cerca de 25 linhas de CSS contraditório e deixa os pontos de quebra legíveis (o de 1100 px hoje engana quem lê).

**Risco / cuidados da correção**

Baixo: com exceção da borda corrigida, os estilos computados ficam iguais. Conferir as quatro larguras citadas.

<details><summary>Notas da verificação</summary>

Verificador: Conferi a cascata. Os seletores têm a mesma especificidade (0,2,0 em .performance-kpi:nth-child(...) e :last-child; 0,1,0 em .performance-dashboard-grid e .performance-panorama), então vence o que vem depois. (a) O bloco @media (min-width: 761px) (645-653) vem depois do bloco de 1100 px (403-419) e desfaz colunas e bordas dos cartões entre 761 e 1100 px. (b) A base .performance-dashboard-grid (714-719) anula a regra de 1 coluna em 416-418, e o bloco 801-808 repete a base 714-719 e a base 1191-1197. (c) A base 1191-1197 anula 435-437, e 439-441 repete o valor de 177. (d) Com data-cards='3' (widgets-v5.tsx:108, pending === 0, o caso comum depois da BN-DEC-042), o 3º cartão é nth-child(3) e last-child, e 649-652 vence 20-22. Resultado: border-right de 1px colada à borda de 1px do grupo (linhas 1-9). Simulei a correção nas faixas ≤640, 641-760, 761-1100 e >1100: os estilos computados ficam iguais, exceto a borda do último cartão. O bloco data-cards='3' (1008-1025) continua cobrindo 3 colunas e a faixa de 641-760 px. O teste performance-dashboard-v5-ui.test.ts só verifica strings que permanecem ('height: 2.25rem', 'align-items: stretch' da linha 716, '.performance-lens-panel.tabs__panel {', 'margin-top: 0.25rem').

</details>

---

### BUG-093 · BAIXA · Falha da releitura automática dos nomes de avaliação aparece como 'Não foi possível salvar' e o botão 'Tentar novamente' não faz nada

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/settings/assessment-names-editor-v1.ts:59-92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/assessment-names-editor-v1.ts#L59-L92) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C30 |
| Outros locais | [`src/features/gradebook/settings/assessment-names-editor-v1.ts:71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/assessment-names-editor-v1.ts#L71)<br>[`src/features/gradebook/settings/assessment-names-editor-v1.ts:84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/assessment-names-editor-v1.ts#L84) |

**Evidência**

`````ts
assessment-names-v1.tsx:
19:  unavailable: 'Não foi possível salvar. O que você digitou foi mantido.',
151:            {state.base ? <span className="text-danger">{messages[state.failure]}</span> : null}
156-159: onPress={() => {
                  if (state.failure === 'conflict' || !state.base) void editor.current?.reload();
                  else void editor.current?.save();
                }}

assessment-names-editor-v1.ts:
71-74:      if (result.state !== 'ready') {
        fail(result.state);
        return false;
      }
84-86:      if (!disposed && !controller.signal.aborted) {
        fail('unavailable');
98-107: async function save() { if (disposed || active || !state.base || !state.dirty || ...) return;
`````

**Problema**

`load()` serve à leitura inicial, à releitura automática (`refresh`, chamada por `useLiveRefreshV1` em assessment-names-v1.tsx:81-85) e ao `reload()` explícito. Quando a resposta não é 'ready' (linhas 71-74) ou o fetch lança exceção (linhas 83-87), `load()` sempre chama `fail(...)`, que põe `phase: 'error'` e `failure: 'unavailable'` mesmo quando já existe `base` e não há rascunho. A interface (assessment-names-v1.tsx:149-163) mostra então 'Não foi possível salvar. O que você digitou foi mantido.' (linha 19), o chip vermelho 'Não salvo' e o botão 'Tentar novamente', embora nada estivesse sendo salvo. O clique chama `save()` (linha 158, porque há `base` e a falha não é conflito), que retorna na guarda `!state.dirty` (assessment-names-editor-v1.ts:103) sem fazer nada. O erro só some quando o relógio de atualização ao vivo tenta de novo, com backoff (live-refresh-v1.ts:107-125). O resultado é uma mensagem falsa de falha de gravação e uma ação inoperante.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/gradebook/settings/assessment-names-editor-v1.ts:71-74. ANTES: `if (result.state !== 'ready') {\n        fail(result.state);\n        return false;\n      }` → DEPOIS: `if (result.state !== 'ready') {\n        // A background re-read keeps what is on screen; the live clock retries with backoff.\n        if (state.base && !discard && result.state === 'unavailable') return false;\n        fail(result.state);\n        return false;\n      }`. Os estados 'not-authorized', 'not-found' e 'conflict' continuam exibidos.
2) Mesmo arquivo, linhas 84-87. ANTES: `if (!disposed && !controller.signal.aborted) {\n        fail('unavailable');\n        return false;\n      }` → DEPOIS: `if (!disposed && !controller.signal.aborted) {\n        if (!state.base || discard) fail('unavailable');\n        return false;\n      }`. O `!discard` preserva o retorno visual do `reload()` explícito ('Usar versão salva' ou 'Tentar novamente' sem base). Sem ele, o botão de conflito ficaria sem efeito aparente.
3) src/features/gradebook/settings/assessment-names-v1.tsx:157. ANTES: `if (state.failure === 'conflict' || !state.base) void editor.current?.reload();` → DEPOIS: `if (state.failure === 'conflict' || !state.base || !state.dirty) void editor.current?.reload();`. Assim, qualquer falha sem rascunho pendente relê os dados em vez de chamar um `save()` que retorna sem fazer nada.
4) Nenhum contrato, chamador ou texto novo: `load`/`refresh`/`reload` só são usados em assessment-names-v1.tsx:79, 81 e 157 (Grep).
5) Teste novo em tests/gradebook/settings/assessment-names-editor-v1.test.ts: `createAssessmentNamesEditorV1({ year: 2026, publish, send })` com `send` respondendo 'ready' na 1ª chamada e `{ contractVersion: 1, state: 'unavailable' }` na 2ª. Após `await editor.load()` e `await editor.refresh()`, o último estado publicado tem `phase: 'ready'` e `failure: null`, e `refresh()` resolve `false`. Repetir com `send` rejeitando `new TypeError('offline')` na 2ª chamada. Com `await editor.reload()` e 'unavailable', o estado publicado tem `failure: 'unavailable'`. Validar com `npx vitest run tests/gradebook/settings/assessment-names-editor-v1.test.ts` e com `npm run verify`.

**Ganho**

Remove mensagem falsa de falha de gravação e um botão inoperante.

**Risco / cuidados da correção**

Baixo: falhas de gravação continuam exibidas como antes; só a releitura com dados já na tela deixa de virar erro.

<details><summary>Notas da verificação</summary>

Verificador: O bug existe: uma releitura em segundo plano (`useLiveRefreshV1` → `refresh()` → `load()`) que falha chama `fail('unavailable')` mesmo com `base` presente. A tela mostra 'Não foi possível salvar…', e o botão chama `save()`, que retorna na guarda `!state.dirty` (linha 103). Ajustei a correção: silenciar toda falha com `base` também silenciaria o `reload()` (`load(true)`), acionado explicitamente por 'Usar versão salva' em conflito. Nesse caso o botão pareceria inoperante, o mesmo defeito em outro ramo. O silêncio deve valer só para leituras automáticas (`!discard`). O backoff já existe porque `load` resolve false (live-refresh-v1.ts:107-108).

</details>

---

### BUG-094 · BAIXA · 'Ajustar avatar' recodifica e valida um retrato que será descartado e mostra controles do retrato sem efeito

| Campo | Valor |
|---|---|
| Local | [`src/features/student-photos/student-photo-panel-v1.tsx:243-267`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-panel-v1.tsx#L243-L267) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C30 |
| Outros locais | [`src/features/student-photos/draft-controller-v1.ts:110`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/draft-controller-v1.ts#L110)<br>[`src/features/student-photos/browser-v1.ts:214`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/browser-v1.ts#L214)<br>[`src/features/student-photos/student-photo-editor-v1.tsx:96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-editor-v1.tsx#L96)<br>[`src/features/student-photos/student-photo-editor-v1.tsx:108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-editor-v1.tsx#L108) |

**Evidência**

`````tsx
student-photo-panel-v1.tsx:
251-254:        const [portraitBuffer, avatarBuffer] = await Promise.all([
          kind === 'replace' ? draft.portrait.blob.arrayBuffer() : Promise.resolve(null),
          draft.avatar.blob.arrayBuffer(),
        ]);
465-467: {kind === 'avatar' ? (<p>Este ajuste altera somente o avatar; a foto principal será preservada.</p>) : null}

draft-controller-v1.ts:32: const defaultMedia = { load: loadPhotoSourceV1, prepare: preparePhotoDraftV1 };
draft-controller-v1.ts:110: const draft = await media.prepare(source, options, operation.signal);
draft-controller-v1.ts:29-30: portraitWidth: 900, quality: 0.92,

browser-v1.ts:228-235: const portrait = await exportVariant(source, portraitGeometry, options.quality, STUDENT_PHOTO_MAX_BYTES_V1, signal, browser);
browser-v1.ts:177: if (blob.size > limit) throw new PhotoPreparationErrorV1('budget');
browser-v1.ts:194: export async function prepareAvatarDraftV1(  // já existe, usado só pelo backfill

student-photo-editor-v1.tsx:96: {(['portrait', 'avatar'] as const).map((kind) => (
student-photo-editor-v1.tsx:113-126: <legend>Largura máxima</legend> ...
`````

**Problema**

No modo 'avatar', o painel envia só o avatar (linha 252: `kind === 'replace' ? draft.portrait.blob.arrayBuffer() : Promise.resolve(null)`; linha 265: `portrait: kind === 'replace' ? quality : null`). O editor, porém, não recebe o modo. `createPhotoEditorControllerV1` (draft-controller-v1.ts:32 e 110) sempre chama `preparePhotoDraftV1`, que codifica o retrato em WebP (900 px por padrão, qualidade 0.92) e o valida contra 128 KiB (browser-v1.ts:228-235 e 177) antes de gerar o avatar. Essa codificação é descartada. Se o retrato salvo, recodificado na qualidade escolhida, passar do limite (situação possível quando ele foi salvo a 0.86/0.80 por estar perto de 128 KiB), `exportVariant` lança 'budget'. O editor então mostra 'A foto ultrapassou o limite. Escolha 600 px…' num ajuste que não altera o retrato; escolher 600 px contorna o problema. A tela também mostra o painel de recorte 'Foto 3×4' (student-photo-editor-v1.tsx:96) e as opções 'Largura máxima' (linhas 108-127), que não têm efeito nesse modo. O texto 'Este ajuste altera somente o avatar…' (student-photo-panel-v1.tsx:465-467) é renderizado no painel, atrás do modal (inerte), e não cumpre função (regra #846). A função de avatar isolado já existe: `prepareAvatarDraftV1` (browser-v1.ts:194-212), hoje usada só pelo backfill (avatar-backfill-v1.ts:6 e 29).

**Correção necessária (passo a passo, linha a linha)**

1) src/features/student-photos/browser-v1.ts:31-35. ANTES: `portrait: PreparedPhotoV1;` → DEPOIS: `portrait: PreparedPhotoV1 | null;`.
2) src/features/student-photos/draft-controller-v1.ts. Linhas 22-25: acrescentar `prepareAvatar?: typeof prepareAvatarDraftV1;` em `PhotoEditorMediaV1` e importar `prepareAvatarDraftV1` de './browser-v1'. Linha 34: `export function createPhotoEditorControllerV1(media: PhotoEditorMediaV1 = defaultMedia, mode: 'replace' | 'avatar' = 'replace')`. Linha 110, ANTES: `const draft = await media.prepare(source, options, operation.signal);` → DEPOIS: `const draft: PhotoDraftV1 = mode === 'avatar'\n          ? { portrait: null, avatar: await (media.prepareAvatar ?? prepareAvatarDraftV1)(source, options.avatar, options.quality, operation.signal), quality: options.quality }\n          : await media.prepare(source, options, operation.signal);`.
3) src/features/student-photos/student-photo-editor-v1.tsx. Na interface (linhas 9-16), nova prop `mode?: 'replace' | 'avatar'`. Na linha 40: `useMemo(() => createPhotoEditorControllerV1(media, mode), [media, mode])`. Na linha 96, ANTES: `(['portrait', 'avatar'] as const).map(` → DEPOIS: `(mode === 'avatar' ? (['avatar'] as const) : (['portrait', 'avatar'] as const)).map(`. Envolver o fieldset 'Largura máxima' (linhas 108-127) em `{mode !== 'avatar' ? (...) : null}`. Em 'Reiniciar enquadramentos' (linhas 163-166), chamar `controller.change('portrait', …)` só quando `mode !== 'avatar'`.
4) src/features/student-photos/student-photo-panel-v1.tsx. Passar `mode={kind}` ao `<Editor>` (linhas 468-476) e remover as linhas 465-467 (texto atrás do modal). Linha 247: `if (draft.portrait) setInitialPhoto(draft.portrait.blob);`. Linha 252: `kind === 'replace' && draft.portrait ? draft.portrait.blob.arrayBuffer() : Promise.resolve(null)`.
5) Chamadores conferidos com Grep: `PhotoDraftV1` só aparece em browser-v1.ts, draft-controller-v1.ts, student-photo-editor-v1.tsx, student-photo-panel-v1.tsx e nos testes, que usam `{} as PhotoDraftV1` e continuam compilando. O contrato com o servidor não muda: o `kind: 'avatar'` já envia `portrait: null` e as qualidades `portrait: null`.
6) Testes: em tests/student-photos/controller-v1.test.ts, com `createPhotoEditorControllerV1({ load, prepare, prepareAvatar }, 'avatar')`, `prepare` não é chamado e o rascunho tem `portrait: null`. Em tests/student-photos/editor-ui-v1.test.tsx, com `mode="avatar"`, não existem o painel de enquadramento do retrato nem o grupo 'Largura máxima'. Validar com `npx vitest run tests/student-photos/controller-v1.test.ts tests/student-photos/editor-ui-v1.test.tsx` e com `npm run verify`.

**Ganho**

Elimina uma codificação WebP inútil por ajuste, remove o bloqueio falso por limite do retrato e simplifica a tela do ajuste de avatar.

**Risco / cuidados da correção**

Médio-baixo: altera o tipo PhotoDraftV1 (uso restrito a src/features/student-photos) e a UI do editor no modo avatar; o contrato com o servidor não muda (já aceita portrait null para kind 'avatar').

<details><summary>Notas da verificação</summary>

Verificador: O problema existe: o editor não conhece o modo, `preparePhotoDraftV1` codifica o retrato que a linha 252 descarta, e o texto das linhas 465-467 fica atrás do modal. Reduzi a severidade para baixa por dois motivos. O 'budget' falso é condicional: depende de a recodificação do retrato salvo passar de 128 KiB. E pode ser contornado escolhendo 600 px, que reduz só o retrato e não afeta o avatar (a unidade do avatar é limitada a 320 px em crop-v1.ts:72). O ganho real é uma codificação WebP a menos por ajuste e uma tela mais clara. Também ajustei a correção: mantém a injeção em `PhotoEditorMediaV1` com `prepareAvatar` opcional, para não quebrar os mocks `{ load, prepare }` de controller-v1.test.ts e editor-ui-v1.test.tsx.

</details>

---

### BUG-095 · BAIXA · 'Por que está sem turma' diz 'Tem 1 matrículas' e usa o próprio texto como key (pode repetir com homônimos na mesma turma)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/record-origin-v1.tsx:22-107`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/record-origin-v1.tsx#L22-L107) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C31 |
| Outros locais | [`server/student-portal/admin/account-closure-v1.ts:34-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/account-closure-v1.ts#L34-L44) |

**Evidência**

`````tsx
record-origin-v1.tsx:23-25
    origin.classesThisYear === 0
      ? 'Sem turma em 2026: nenhuma matrícula registrada para este cadastro.'
      : `Tem ${origin.classesThisYear} matrículas em 2026 e nenhuma vale como turma atual. Confira na Conciliação.`,
record-origin-v1.tsx:28-32
    ...origin.sameName.map(
      (item) =>
        `Outro cadastro com o mesmo nome está na ${item.classLabel}` +
        (item.accountActive ? ', com conta ativa.' : '.'),
    ),
record-origin-v1.tsx:105-107
              {text.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}

Servidor (server/student-portal/admin/account-closure-v1.ts:34-44): sameName vem de um JOIN por homônimo × vínculos (academic_binding_v1), então dois homônimos na mesma turma, ou um homônimo com dois vínculos na mesma turma, geram itens {classLabel, accountActive} idênticos.
`````

**Problema**

Em originLinesV1, quando o cadastro tem exatamente 1 vínculo no ano que não vale como turma atual, a tela mostra 'Tem 1 matrículas em 2026 e nenhuma vale como turma atual. Confira na Conciliação.' (linha 25), um erro de concordância num texto para o operador. A lista usa a própria frase como key (`<li key={line}>`, linhas 105-107). As linhas de homônimos (28-32) vêm de sameName, que o servidor monta com um JOIN homônimo × vínculos sem DISTINCT (server/student-portal/admin/account-closure-v1.ts:34-44). Se dois homônimos estiverem na mesma turma com o mesmo estado de conta, as frases saem idênticas, o React recebe keys duplicadas ('Encountered two children with the same key') e pode reconciliar errado a lista ao atualizar. Esse caso é raro.

**Correção necessária (passo a passo, linha a linha)**

1) record-origin-v1.tsx:105-107. ANTES: `{text.lines.map((line) => (<li key={line}>{line}</li>))}`. DEPOIS: `{text.lines.map((line, index) => (<li key={`${index}:${line}`}>{line}</li>))}`. A lista é estática e regenerada inteira a cada leitura.
2) record-origin-v1.tsx:23-25. ANTES: `origin.classesThisYear === 0 ? 'Sem turma em 2026: ...' : `Tem ${origin.classesThisYear} matrículas em 2026 e nenhuma vale como turma atual. Confira na Conciliação.``. DEPOIS: acrescentar o caso `origin.classesThisYear === 1 ? 'Tem 1 matrícula em 2026, que não vale como turma atual. Confira na Conciliação.' :` antes do texto no plural. Não mexer no ano fixo, que pertence à trava do ano atual.
3) Testes em tests/student-portal/admin/account-origin-v1.test.tsx, que já importa originLinesV1: acrescentar casos com dados sintéticos para `classesThisYear: 1` (texto no singular) e para sameName com dois itens iguais. Na renderização, verificar que não aparece aviso de key duplicada (espionar console.error).
4) Opcional no servidor, para não repetir a mesma turma: deduplicar antes de agregar em account-closure-v1.ts:34-44, por exemplo com `SELECT jsonb_agg(x ORDER BY x->>'classLabel') FROM (SELECT DISTINCT jsonb_build_object(...) AS x FROM ...) d`. `jsonb_agg(DISTINCT ... ORDER BY other.class_name)` não é válido.
5) Validar com `npm run verify`.

**Ganho**

Elimina keys duplicadas no React e corrige um texto visível ao operador.

**Risco / cuidados da correção**

Nulo.

<details><summary>Notas da verificação</summary>

Verificador: Os dois defeitos existem. O plural errado aparece quando `classesThisYear === 1` (record-origin-v1.tsx:25). A key=line (105-107) pode repetir porque sameName vem de um JOIN homônimo × vínculos sem DISTINCT (account-closure-v1.ts:34-44). Mas itens idênticos exigem dois homônimos diferentes na mesma turma com o mesmo estado de conta, o que é raro. O texto no plural é o efeito visível mais provável. O caminho de teste proposto está errado: originLinesV1 já é testado em tests/student-portal/admin/account-origin-v1.test.tsx. O passo opcional no servidor com `jsonb_agg(DISTINCT ...)` não combina com o ORDER BY interno do agregado (o DISTINCT exige que o ORDER BY use a própria expressão agregada) e precisa ser escrito com cuidado.

</details>

---

### BUG-096 · BAIXA · Avatar de 'Políticas personalizadas' usa a chave composta da linha em vez do accountId: foto nunca carrega

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/customized-settings-v1.tsx:144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/customized-settings-v1.tsx#L144) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/shared/student-avatar-v1.tsx:12-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/student-avatar-v1.tsx#L12-L27)<br>[`shared/student-portal-contracts/customizations-v1.ts:37-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/customizations-v1.ts#L37-L41) |

**Evidência**

`````tsx
customized-settings-v1.tsx:144  <StudentAvatarV1 id={row.id} />
customizations-v1.ts:37-41 row.id = /^(?:class:2026:N|shift:2026:TURNO|account:2026:<uuid>)$/
student-avatar-v1.tsx:25 subject={{ source: 'portal', academicYear: 2026, accountIds: [id] }}
student-identity-v1.ts:4 `studentUidV1 = z.guid()...` → linked-student-photo-avatar-v1.tsx:20-29: se photoAdminSubjectV1.safeParse falha, renderiza só o avatar genérico.
Demais chamadores passam o UUID: student-sessions-v1.tsx:565 `id={row.accountId}`, accounts-presentation-v1.tsx:23, class-qr-v1.tsx:179.
`````

**Problema**

Na lista de políticas personalizadas, o avatar recebe `row.id` ('account:2026:<uuid>', 'class:2026:12' ou 'shift:2026:MATUTINO'). Esse valor não é um GUID, então a validação do sujeito da foto falha e o componente cai sempre no avatar genérico: a foto do aluno nunca aparece nesta tela, ao contrário das demais listas do Painel. Linhas de turma e turno também exibem um avatar de aluno genérico, sugerindo uma pessoa onde não há.

**Correção necessária (passo a passo, linha a linha)**

customized-settings-v1.tsx:144
  ANTES: <StudentAvatarV1 id={row.id} />
  DEPOIS: {row.scope.kind === 'account' ? <StudentAvatarV1 id={row.scope.accountId} /> : null}
(Opcionalmente, para turma/turno, usar o mesmo ícone de policy-scope-v1.tsx — GraduationCap/Clock3 — em vez de avatar.) Não há contrato alterado. Validar: teste em tests/student-portal/ui/settings/customized-settings-search-v1.test.tsx com uma linha de conta verificando que a <img> do avatar aponta para /api/student-photos/admin/image?...reference=<uuid>; conferir visualmente no Painel.

**Ganho**

Fotos dos alunos passam a aparecer na lista de personalizações, como nas demais telas, e turmas/turnos deixam de exibir avatar de pessoa.

**Risco / cuidados da correção**

Muito baixo; altera apenas o identificador passado ao avatar.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. customized-settings-v1.tsx:144 passa `row.id`, que pelo contrato (customizations-v1.ts:37-41) é 'class:2026:N', 'shift:2026:TURNO' ou 'account:2026:<uuid>'. O avatar monta `accountIds: [id]` (student-avatar-v1.tsx:25), e `photoAdminSubjectV1` exige `studentUidV1 = z.guid()` (student-identity-v1.ts:4). A validação falha, e LinkedStudentPhotoAvatarV1 (linked-student-photo-avatar-v1.tsx:20-31) cai sempre no avatar genérico. Os demais chamadores passam o UUID da conta (student-sessions-v1.tsx:565, accounts-presentation-v1.tsx:23, class-qr-v1.tsx:179), e o comentário do próprio componente diz que todos os chamadores fornecem a referência da conta. A correção proposta usa `row.scope.accountId`, que é `z.uuid()` (core-v1.ts:5, 36-41) e passa na validação. A severidade baixa é justa.

</details>

---

### BUG-097 · BAIXA · Rascunhos do calendário escolar e dos horários não registram a guarda de navegação: saem sem aviso ao trocar de área ou recarregar

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:497-506`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L497-L506) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C35 |
| Outros locais | [`src/features/student-portal-admin/settings/school-bells-editor-v1.tsx:159-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-bells-editor-v1.tsx#L159-L162)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:949`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L949)<br>[`src/shared/forms/draft-navigation-v1.ts:125-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L125-L140)<br>[`src/features/student-portal-admin/settings/policy-layout-v1.tsx:194-233`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/policy-layout-v1.tsx#L194-L233) |

**Evidência**

`````tsx
school-calendar-editor-v1.tsx:497-506 calcula `daysChanged`/`changed`, mas o arquivo não importa nem chama `useDraftNavigationGuardV1`; idem school-bells-editor-v1.tsx:159-162 (`changed`). Já o SettingsScopeV1 do mesmo ecrã registra: student-settings-v1.tsx:949 `useDraftNavigationGuardV1(dirtyFields.size > 0 || mutation.state === 'pending');`. A troca de área do Painel só pergunta via `allowDraftNavigationV1()` (student-portal-admin-page.tsx:541), que depende desses registros; o aviso de beforeunload também (draft-navigation-v1.ts:125-140).
`````

**Problema**

Depois de pintar dezenas de dias ou ajustar horários, clicar em outra área do Painel do Aluno, num link da barra lateral ou recarregar a página descarta tudo sem confirmação, embora os outros editores da mesma página peçam confirmação. O aviso "O que não for salvo é descartado" (policy-layout-v1.tsx:203) cobre o botão "Sair da edição", não a navegação acidental.

**Correção necessária (passo a passo, linha a linha)**

1) school-calendar-editor-v1.tsx: importar `import { useDraftNavigationGuardV1 } from '../../../shared/forms/draft-navigation-v1';` e, logo após a linha 506 (antes dos returns antecipados de 589-610, para manter a ordem dos hooks): `useDraftNavigationGuardV1(canWrite && (changed || state === 'saving'));`.
2) school-bells-editor-v1.tsx: mesmo import e, após a linha 162: `useDraftNavigationGuardV1(canWrite && saved !== null && saved.version > 0 && (changed || state === 'saving'));` (evita bloquear quando só o oficial ainda não salvo está na tela; se o responsável preferir bloquear também nesse caso, usar só `changed`).
Teste: em tests/student-portal/admin/school-calendar-editor-v1.test.tsx, pintar um dia com canWrite e verificar que `allowDraftNavigationV1()` retorna false; após salvar, true.
Validação: no ADM, editar o calendário e tentar trocar de área – deve aparecer a confirmação.

**Ganho**

Evita perda silenciosa de trabalho de edição do calendário/horários.

**Risco / cuidados da correção**

Baixo; "Sair da edição" continua descartando porque não passa pela guarda.

<details><summary>Notas da verificação</summary>

Verificador: O grep mostra que useDraftNavigationGuardV1 só é usado em student-settings-v1.tsx (949), student-bulk-v1.tsx e assessment-names-v1.tsx. Os editores de calendário e de horários não registram a guarda. A troca de área do Painel (student-portal-admin-page.tsx:541), os links da navegação (navigation.tsx:142, section-links-v1.tsx:80) e o beforeunload dependem apenas desse registro. O useHistoryStepV1 de policy-layout-v1.tsx:143 só bloqueia o botão voltar entre categorias. Portanto, trocar de área ou recarregar descarta o rascunho do calendário sem aviso. Os pontos de inserção propostos ficam antes dos returns antecipados (589 no calendário, ~210 nos horários), preservando a ordem dos hooks. A condição para os horários evita bloquear quando só o oficial ainda não salvo está na tela.

</details>

---

### BUG-098 · BAIXA · "Desfazer alterações" do calendário apaga o calendário oficial pré-carregado quando nada foi salvo (o editor de horários evita isso)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:896-907`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L896-L907) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C35 |
| Outros locais | [`src/features/student-portal-admin/settings/school-bells-editor-v1.tsx:455-461`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-bells-editor-v1.tsx#L455-L461) |

**Evidência**

`````tsx
school-calendar-editor-v1.tsx:471-474
```ts
const days = mapOf(result.calendar?.days ?? []);
setSaved({ version: result.calendar?.version ?? 0, days });
setDraft(result.calendar ? new Map(days) : mapOf(officialCalendar2026V1()));
```
:896-904
```tsx
<Button variant="secondary" isDisabled={!changed || state === 'saving'}
  onPress={() => { setDraft(new Map(saved.days)); ... }}>
```
No editor de horários, school-bells-editor-v1.tsx:457: `isDisabled={!changed || state === 'saving' || saved.version === 0}`.
`````

**Problema**

Sem calendário salvo (version 0), a tela abre com o calendário oficial da Secretaria e `saved.days` vazio. Clicar em "Desfazer alterações" troca o rascunho por um mapa vazio (0/200 dias letivos), enquanto o aviso "Este é o calendário oficial de 2026..." continua na tela; para recuperar o calendário oficial é preciso recarregar a página. Hoje a produção já tem a linha salva (school_calendar_v1 = 1 linha no snapshot), então o impacto atual é pequeno, mas o comportamento diverge do editor irmão e reaparece se a linha não existir.

**Correção necessária (passo a passo, linha a linha)**

school-calendar-editor-v1.tsx:899-904, ANTES `setDraft(new Map(saved.days));` → DEPOIS:
```ts
setDraft(saved.version === 0 ? mapOf(officialCalendar2026V1()) : new Map(saved.days));
```
(desfaz para o que a tela mostrou ao carregar, mantendo a possibilidade de desfazer as datas principais). Teste: em tests/student-portal/admin/school-calendar-editor-v1.test.tsx, com resposta `calendar: null`, pintar um dia, clicar "Desfazer alterações" e verificar que a contagem volta à do calendário oficial.

**Ganho**

Evita apagar por engano o calendário de partida e alinha o comportamento com o editor de horários.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Com `result.calendar` nulo, `saved.days` fica vazio e o rascunho recebe o calendário oficial (471-474). 'Desfazer alterações' faz `setDraft(new Map(saved.days))` (900), e o rascunho vira 0/200 enquanto o aviso do calendário oficial continua na tela (751). O editor de horários evita isso: guarda o oficial em `saved.bells` e desabilita o desfazer com `saved.version === 0` (school-bells-editor-v1.tsx:457). O snapshot mostra 1 linha em student_portal.school_calendar_v1, o que torna o impacto atual pequeno, como o achado reconhece. A correção proposta é correta e mínima.

</details>

---

### BUG-099 · BAIXA · Catálogo de turmas do Painel ignora o fetch com autorização: sessão revogada (401) aparece como 'acesso indisponível' em vez de abrir o login

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx:87-108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx#L87-L108) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C36 |
| Outros locais | [`src/features/student-portal-admin/accounts/accounts-client-v2.ts:46-55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/accounts-client-v2.ts#L46-L55)<br>[`src/features/gradebook/operational-workspace/operational-workspace-client-v2.ts:11-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/operational-workspace/operational-workspace-client-v2.ts#L11-L28)<br>[`src/features/student-portal-admin/shared/admin-identity-v1.ts:171-186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/admin-identity-v1.ts#L171-L186) |

**Evidência**

`````tsx
portal-admin-gate-v1.tsx:88-106:
    const send = authorizationAwareFetchV1(onLost, fetcher);
    const catalog = createPortalClassCatalogV2();
    ...
      catalog: (async (...args: Parameters<typeof catalog>) => {
        try { return await catalog(...args); } catch (error) {
          if (!args[2]?.aborted && error instanceof PortalClientErrorV1 && error.state === 'forbidden')
            onLost(error);

accounts-client-v2.ts:46 `createPortalClassCatalogV2(request = requestOperationalWorkspaceV2)` e linha 55 `if (result.state === 'not-authorized') throw new PortalClientErrorV1('forbidden');`
operational-workspace-client-v2.ts:18 usa o `fetch` global, e nas linhas 26-27: `if (response.status === 401 || response.status === 403) { return { contractVersion: 2, state: 'not-authorized' }; }`
`````

**Problema**

Em usePanelClientsV1, client, reconciliation e reader usam `send = authorizationAwareFetchV1(onLost, fetcher)`, que chama onLost('unauthenticated') no 401 e onLost('forbidden') no 403 (admin-identity-v1.ts:171-186). Com 'unauthenticated', o gate redireciona para /auth/login (portal-admin-gate-v1.tsx:37-41). O catálogo (linha 89) usa createPortalClassCatalogV2() com o requestOperationalWorkspaceV2 padrão, que faz `fetch(ENDPOINT, ...)` global (operational-workspace-client-v2.ts:18) e devolve 'not-authorized' tanto para 401 quanto para 403 (linhas 26-27). Isso vira PortalClientErrorV1('forbidden') (accounts-client-v2.ts:55), e o wrapper das linhas 94-106 repassa só 'forbidden'. Quando a sessão é revogada no servidor e o primeiro pedido a falhar é o do catálogo (carga das turmas em student-portal-admin-page.tsx:330 e reconciliation-surface-v1.tsx:50), aparece 'Acesso administrativo indisponível' com 'Tentar novamente', em vez da entrada institucional. Além disso, o `fetcher` injetado no gate não alcança o catálogo. Nos testes, o catálogo cai no fetch global do jsdom, com URL relativa.

**Correção necessária (passo a passo, linha a linha)**

1. src/features/gradebook/operational-workspace/operational-workspace-client-v2.ts:11-25: acrescentar um terceiro parâmetro opcional e usá-lo no lugar do fetch global. A mudança é aditiva: gradebook-year-provider.tsx:78 e os testes de relational-workspace-client-v2.test.ts não mudam.
   ANTES:
   export async function requestOperationalWorkspaceV2(request: OperationalWorkspaceRequestV2, signal?: AbortSignal)
   ...  const response = await fetch(ENDPOINT, {
   DEPOIS:
   export async function requestOperationalWorkspaceV2(request: OperationalWorkspaceRequestV2, signal?: AbortSignal, fetcher: (path: string, init: RequestInit) => Promise<Response> = (path, init) => fetch(path, init))
   ...  const response = await fetcher(ENDPOINT, {
2. portal-admin-gate-v1.tsx:89 e 94-106:
   ANTES:
   const catalog = createPortalClassCatalogV2();
   ... catalog: (async (...args: Parameters<typeof catalog>) => { try { return await catalog(...args); } catch (error) { if (!args[2]?.aborted && error instanceof PortalClientErrorV1 && error.state === 'forbidden') onLost(error); throw error; } }) as typeof catalog,
   DEPOIS:
   const catalog = createPortalClassCatalogV2((input, signal) => requestOperationalWorkspaceV2(input, signal, send));
   ... catalog,
   Importar requestOperationalWorkspaceV2 de '../../gradebook/operational-workspace/operational-workspace-client-v2'. O `send` já chama onLost com 'unauthenticated' (401) ou 'forbidden' (403) quando o sinal não foi abortado, o mesmo critério do `args[2]?.aborted`. Se PortalClientErrorV1 ficar sem outro uso no arquivo, remover só o valor do import e manter o tipo usado na assinatura.
3. Testes que passam a receber o pedido do catálogo pelo fetcher injetado (obrigatório):
   - tests/student-portal/frontend-integration/admin-entry.test.tsx:277-283: incluir '/api/gradebook/operational-workspace' na lista aceita pelo `calls.every(...)`. No fetcher das linhas 245-256, responder a esse caminho com uma busca 'ready' de turmas sintéticas, como em src/student-portal-admin-preview/preview-fetch-v1.tsx:269-289, antes do ramo que repassa a mock.reader/client.query.
   - Fazer o mesmo nos fetchers de página que hoje repassam qualquer caminho a mock.reader/client.query: tests/student-portal/ui-quality/section-preload.test.tsx:15-28, tests/student-portal/ui-quality/tab-continuity.test.tsx, tests/student-portal/ui/settings/customizations-ui-fixture-827.ts, tests/student-portal/ui/settings/shift-policies-v1.test.tsx, tests/area-error-boundary-v1.test.tsx e tests/live-data/admin-background-read-v1.test.tsx. O ideal é um helper único em tests/student-portal/ui/overview/fixtures-v1.ts.
   - Novo caso pontual em admin-entry.test.tsx: um fetcher que responde 200 a '/api/me' e 401 a '/api/gradebook/operational-workspace' deve fazer o onLogin de StudentPortalAdminPage ser chamado uma vez.
4. tests/student-portal/ui/accounts/accounts-client-v2.test.ts:66 continua válido, porque o parâmetro `request` de createPortalClassCatalogV2 não muda.
Validação: rodar os arquivos de teste citados e depois npm run verify no head final.

**Ganho**

Sessão expirada no catálogo leva direto ao login, como nas demais leituras. Remove um wrapper ad hoc e faz o fetcher injetado valer para todas as leituras do Painel.

**Risco / cuidados da correção**

Baixo: a assinatura nova é opcional e o comportamento 403 continua 'forbidden'.

<details><summary>Notas da verificação</summary>

Verificador: O bug existe. createPortalClassCatalogV2() (portal-admin-gate-v1.tsx:89) usa requestOperationalWorkspaceV2, que chama o `fetch` global (operational-workspace-client-v2.ts:18) e funde 401 e 403 em 'not-authorized' (linhas 26-27). Isso vira PortalClientErrorV1('forbidden') em accounts-client-v2.ts:55, e o wrapper só repassa 'forbidden' a onLost. Com sessão revogada no servidor durante o uso, quando o catálogo é o primeiro pedido a falhar, o gate mostra 'Acesso administrativo indisponível' em vez de abrir o login. O usuário precisa de um clique a mais em 'Tentar novamente': /api/me responde 401 e só então o login abre. A severidade baixa é justa. O detalhe sobre o preview está impreciso: src/adm-preview/main.tsx:97-104 substitui o fetch global e atende o catálogo. Mas nos testes o fetcher injetado realmente não alcança o catálogo. O problema principal é que a correção proposta está incompleta. Depois dela, o pedido '/api/gradebook/operational-workspace' passa a chegar aos fetchers injetados dos testes. Em admin-entry.test.tsx:277-283, o `calls.every(...)` só aceita '/api/me', '/api/student-portal/admin/query' e '/api/student-reconciliation/v1' e falharia. Os demais fetchers de página mandam qualquer caminho para mock.reader/client.query e não tratam esse pedido.

</details>

---

### BUG-100 · BAIXA · Ouvinte de PermissionStatus é registrado depois da desmontagem e nunca removido

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/qr-reader-v1.tsx:348-363`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/qr-reader-v1.tsx#L348-L363) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C36 |
| Outros locais | [`src/student-portal/main.tsx:29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/main.tsx#L29) |

**Evidência**

`````tsx
qr-reader-v1.tsx:353-363:
    void navigator.permissions
      ?.query({ name: 'camera' as PermissionName })
      .then((status) => {
        permission = status;
        follow();
        status.addEventListener?.('change', follow);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
      permission?.removeEventListener?.('change', follow);
`````

**Problema**

Se o efeito é limpo antes de `permissions.query` resolver, o cleanup roda com `permission === undefined` e não remove nada. Depois o `.then` acrescenta o ouvinte 'change', que nunca mais é removido. Isso acontece na desmontagem rápida do leitor (troca de etapa, navegação) e sempre no StrictMode de desenvolvimento, usado em src/student-portal/main.tsx:29. O closure `follow` (com setBlocked) fica retido pelo PermissionStatus até a página ser descarregada. B6: vazamento de listener.

**Correção necessária (passo a passo, linha a linha)**

qr-reader-v1.tsx:355-359. ANTES:
      .then((status) => {
        permission = status;
        follow();
        status.addEventListener?.('change', follow);
      })
DEPOIS:
      .then((status) => {
        if (!alive) return;
        permission = status;
        follow();
        status.addEventListener?.('change', follow);
      })
Teste pontual em tests/student-portal/ui/auth (StudentQrReaderV1): com um navigator.permissions.query falso que resolve depois do unmount, verificar que addEventListener não é chamado.

**Ganho**

Elimina listener órfão e retenção de closure após a desmontagem.

**Risco / cuidados da correção**

Nulo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Em qr-reader-v1.tsx:353-363, se o cleanup roda antes de navigator.permissions.query resolver, `permission` ainda é undefined e removeEventListener não remove nada. Depois o `.then` atribui permission e chama addEventListener('change', follow), e esse ouvinte nunca mais é removido. `follow` checa `alive` e não chama setBlocked depois da desmontagem, mas o PermissionStatus mantém o ouvinte e o closure vivos. No StrictMode (src/student-portal/main.tsx:29), a sequência montar → limpar → montar acontece de forma síncrona antes da promessa resolver, então o vazamento ocorre sempre em desenvolvimento. Em produção, só acontece numa desmontagem muito rápida. A correção `if (!alive) return;` no início do then é correta e mínima. A severidade baixa é adequada.

</details>

---

### BUG-101 · BAIXA · Animações da lista do Boletim anulam o retorno de toque e de hover das linhas e das setas

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:144-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L144-L216) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C40 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.tsx:510`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L510)<br>[`node_modules/@heroui/styles/dist/components/list-box-item.css:47-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/node_modules/@heroui/styles/dist/components/list-box-item.css#L47-L48)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:1277-1286`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1277-L1286) |

**Evidência**

`````css
144 .pa-list-enter .pa-workspace-list [role='option'] {
145   animation: pa-list-row-in 420ms cubic-bezier(0.22, 1, 0.36, 1) 60ms both;
...
202   /* The colour and glow at the peak of the arrow's move: the row's own colour, never blue on gold. */
...
212 .pa-workspace-list [data-hovered='true'] .pa-list-chevron,
213 .pa-workspace-list [data-pressed='true'] .pa-list-chevron {
214   color: #1d4ed8;
215   transform: translateX(2px);
216 }
...
1175 .pa-workspace-list [role='option'] .pa-list-chevron {
1176   animation: pa-workspace-chevron-repeat 15s ease-in-out calc(var(--chevron-delay, 0ms) + 15s)
1177     infinite;
...
1238 @keyframes pa-workspace-chevron-repeat {
1239   0%,
1240   2.9%,
1241   100% {
1242     color: var(--chevron-rest);
1243     transform: translateX(0) scale(1);
`````

**Problema**

Na cascata, valores de animação ficam acima de qualquer declaração normal, inclusive das regras em camada do HeroUI. Só declarações !important e transições os vencem.
(1) O `both` da linha 145 (`animation: pa-list-row-in 420ms ... 60ms both`) inclui fill-mode forwards. Depois da entrada, a linha fica presa em `opacity: 1; transform: none` enquanto o invólucro tiver a classe `pa-list-enter`. Com isso, o `.list-box-item[data-pressed="true"] { transform: scale(0.98) }` do HeroUI 3.2.4 (node_modules/@heroui/styles/dist/components/list-box-item.css, bloco 'Pressed state') nunca aparece nas linhas do Boletim. `pa-list-enter` é a classe sempre que `listMotion` é null (TSX 437 e 510, via `slideClassV1` em 297–300), ou seja, sempre que o aluno entra no Boletim, até trocar de trimestre.
(2) O hover e o toque da seta (212–216: cor e `translateX(2px)`) são anulados pela animação infinita `pa-workspace-chevron-repeat` (1175–1183). Os quadros-chave dela (1238–1251) definem `color`, `transform` e `filter` em 0%, 1,45%, 2,9% e 100%, portanto durante o ciclo inteiro. Ela começa depois de `--chevron-delay` + 15 s (de ~15,4 s a ~16,2 s, regras 1185–1220) e não tem fill backwards. Daí em diante, passar o mouse ou tocar não muda mais a seta até a lista ser remontada. Antes disso o hover funciona, porque a ênfase de entrada (1181) usa só `backwards`.
(3) Enquanto ainda funciona, o hover pinta a seta de azul #1d4ed8 (linha 214) até nas linhas douradas e vermelhas. Isso ignora a `--chevron-peak` por faixa (1277–1286) e contraria o comentário da linha 202 ('never blue on gold').

**Correção necessária (passo a passo, linha a linha)**

1) student-workspace-v1.css:145.
ANTES: `animation: pa-list-row-in 420ms cubic-bezier(0.22, 1, 0.36, 1) 60ms both;`
DEPOIS: `animation: pa-list-row-in 420ms cubic-bezier(0.22, 1, 0.36, 1) 60ms backwards;`
Durante o atraso a linha continua invisível (quadro `from`). Ao terminar, volta aos estilos normais, que têm os mesmos valores finais (opacidade 1 e sem transform), e o scale(0.98) do HeroUI fica liberado. As regras de atraso 147–182 e o bloco de movimento reduzido 193–197 não mudam.

2) student-workspace-v1.css:212–216.
ANTES:
.pa-workspace-list [data-hovered='true'] .pa-list-chevron,
.pa-workspace-list [data-pressed='true'] .pa-list-chevron {
  color: #1d4ed8;
  transform: translateX(2px);
}
DEPOIS:
.pa-workspace-list [data-hovered='true'] .pa-list-chevron,
.pa-workspace-list [data-pressed='true'] .pa-list-chevron {
  color: var(--chevron-peak) !important; /* NOSONAR hover/toque vencem a onda das setas */
  transform: translateX(2px) !important; /* NOSONAR hover/toque vencem a onda das setas */
}
Declarações !important do autor ficam acima das animações na cascata, e a transição de 150 ms (208–210) continua valendo. `var(--chevron-peak)` é resolvida na própria seta, onde 200–204 e 1277–1286 definem a cor da faixa: #1d4ed8 na comum, #a32d2d na vermelha e #8a5300 na dourada. O padrão `!important` com comentário NOSONAR já existe neste arquivo (609 e 2532). A onda periódica aprovada (cor, deslocamento e brilho) fica intacta. Só durante o hover ou o toque a seta mostra o estado de interação.
Não aplicar a alternativa de tirar `color` dos quadros-chave 1222–1251: ela apaga o pico de cor da onda periódica, que é apresentação aprovada (comentário 1035), e só deve ser feita com decisão do responsável.

3) Chamadores, contratos, migrations e testes: nenhuma mudança. O TSX (BulletinListV1, 548–648) continua igual, e o Grep em tests/ por `pa-list-chevron`, `pa-list-row-in` e `pa-list-enter` não retorna nada. O jsdom não aplica CSS.

Validação: com mouse, abrir o Boletim, esperar 20 s e passar o mouse em uma linha comum, uma vermelha e uma dourada. A seta deve andar 2 px na cor da própria faixa. Logo após entrar no Boletim, pressionar e segurar uma linha: ela deve encolher para 0,98. A onda periódica de 15 s continua idêntica sem hover. No DevTools, em Rendering > prefers-reduced-motion: reduce, nada se move (193–197 e 1252–1260 seguem valendo).

**Ganho**

O retorno visual de interação volta a funcionar nas linhas e setas do Boletim e fica coerente com a cor de cada linha. Junto com o achado de desempenho, tira `color` de uma animação infinita.

**Risco / cuidados da correção**

Baixo: só a interação muda. Conferir visualmente que a onda periódica continua com o mesmo movimento.

<details><summary>Notas da verificação</summary>

Verificador: Os três efeitos existem. (1) O `both` da 145 mantém, pelo fill forwards, `transform: none` acima do `transform: scale(0.98)` do HeroUI 3.2.4 (list-box-item.css, bloco Pressed state) enquanto o invólucro tem `pa-list-enter`, ou seja, com listMotion null (TSX 437/510 e slideClassV1 em 297–300). (2) Os quadros-chave de `pa-workspace-chevron-repeat` (1238–1251) definem color/transform/filter no ciclo inteiro e anulam o hover das linhas 212–216 depois de ~15,4–16,2 s. (3) O hover usa #1d4ed8 fixo, contrariando a `--chevron-peak` de 1277–1286. Porém o item 2 da correção proposta tira `color` da animação infinita, o que elimina o pico de cor da onda periódica: isso altera a apresentação aprovada (comentário 1035), e o fix_risk erra ao dizer que 'só a interação muda'. Ajustei a correção para uma solução mínima que preserva a onda: `!important` (padrão com NOSONAR já usado em 609 e 2532) no hover/toque, com a cor da própria faixa.

</details>

---

### BUG-102 · BAIXA · Esmaecimento das bordas dos cartões de período nunca aparece quando há rolagem para os dois lados

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:1537-1558`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1537-L1558) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C40 |
| Outros locais | [`node_modules/@heroui/react/dist/components/scroll-shadow/use-scroll-shadow.js:70-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/node_modules/@heroui/react/dist/components/scroll-shadow/use-scroll-shadow.js#L70-L74)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:2452`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L2452) |

**Evidência**

`````css
1537 .pa-student-workspace .pa-period-tabs .tabs__list-container__scroller {
1538   mask-image: none;
1539   -webkit-mask-image: none;
1540 }
1541 .pa-student-workspace
1542   .pa-period-tabs
1543   .tabs__list-container__scroller[data-left-scroll='true'][data-right-scroll='true'] {

HeroUI 3.2.4 use-scroll-shadow.js:
  if (hasScrollBefore && hasScrollAfter) {
    el.dataset["leftRightScroll"] = "true";
    delete el.dataset["leftScroll"];
    delete el.dataset["rightScroll"];
`````

**Problema**

Quando há conteúdo escondido nos dois lados, o ScrollShadow do HeroUI 3.2.4 define só `data-left-right-scroll="true"` e APAGA `data-left-scroll` e `data-right-scroll`. Por isso o seletor `[data-left-scroll='true'][data-right-scroll='true']` (1541–1543) nunca casa. Nesse estado vale a regra 1537–1540 (`mask-image: none`) e não aparece esmaecimento nenhum, ao contrário do que diz o comentário 1530–1532 ("the same thin edge fade as the subject bar says 'more this way' — only on the side where more cards are"). A barra de disciplinas usa o atributo certo (2452: `[data-left-right-scroll='true']`), o que confirma a divergência. O impacto depende de a fileira de cartões realmente rolar: veja o achado sobre as regras de .pa-period-tab, em que o `min-width: 0` da linha 1322 tende a impedir a rolagem. Se ela nunca rolar, o bloco 1530–1570 inteiro é inútil.

**Correção necessária (passo a passo, linha a linha)**

student-workspace-v1.css:1541–1543. ANTES:
.pa-student-workspace
  .pa-period-tabs
  .tabs__list-container__scroller[data-left-scroll='true'][data-right-scroll='true'] {
DEPOIS:
.pa-student-workspace
  .pa-period-tabs
  .tabs__list-container__scroller[data-left-right-scroll='true'] {
O corpo da regra (gradiente nos dois lados) fica igual, e as regras 1559–1570, de um só lado, continuam corretas.
Validação: largura de 320–360 px, numa disciplina com seis períodos (T1–T3 e REC1–REC3). Se a fileira rolar, deslize até o meio e confira o esmaecimento nos dois lados. Se nunca rolar, decida com o responsável entre restaurar a rolagem (min-width dos cartões) ou apagar 1530–1570 (mantendo só o display:none das setas, 1533–1536).

**Ganho**

O indicativo visual "há mais cartões" passa a funcionar como documentado, ou o código morto sai.

**Risco / cuidados da correção**

Nenhum: troca de seletor de atributo, sem efeito em outros estados.

<details><summary>Notas da verificação</summary>

Verificador: Em node_modules/@heroui/react/dist/components/scroll-shadow/use-scroll-shadow.js (HeroUI 3.2.4), quando há rolagem nos dois lados o código define `el.dataset["leftRightScroll"] = "true"` (linha 71) e apaga `leftScroll`/`rightScroll` (72–73). Por isso o seletor `[data-left-scroll='true'][data-right-scroll='true']` (1541–1543) nunca casa, e nesse estado vale o `mask-image: none` de 1537–1540. O próprio tabs.css do HeroUI e a barra de disciplinas (2452) usam `[data-left-right-scroll='true']`, o que confirma a divergência. A correção, uma troca de seletor, é correta e não afeta os estados de um só lado (1559–1570). O próprio achado ressalva com honestidade que o impacto depende de a fileira rolar (com `min-width: 0` em 1322 e `flex: 1 1 0`, só um transbordo de texto do último cartão a faria rolar). Severidade baixa adequada.

</details>

---

### BUG-103 · BAIXA · formatDate do Centro (Configurações e rodapé) usa o fuso do aparelho, e a Saúde usa o fuso da escola

| Campo | Valor |
|---|---|
| Local | [`src/platform/presentation.tsx:64-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/presentation.tsx#L64-L68) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C42 |
| Outros locais | [`shared/locale-format-v1.ts:49-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/locale-format-v1.ts#L49-L53)<br>[`src/platform/access-grants-setting-v1.tsx:252`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/access-grants-setting-v1.tsx#L252)<br>[`src/platform/groups-setting-v1.tsx:708`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/groups-setting-v1.tsx#L708)<br>[`src/platform/pages.tsx:196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L196)<br>[`src/App.tsx:646-649`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L646-L649) |

**Evidência**

`````tsx
3: import { PT_BR_LOCAL_SHORT_DATE_TIME_V1 } from '../../shared/locale-format-v1';
...
64: export function formatDate(value: string): string {
65:   if (!value) return '—';
66:   const date = new Date(value);
67:   return Number.isNaN(date.getTime()) ? '—' : PT_BR_LOCAL_SHORT_DATE_TIME_V1.format(date);
68: }

shared/locale-format-v1.ts:49-50:
/** Device's time zone. ... */
export const PT_BR_LOCAL_SHORT_DATE_TIME_V1 = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
shared/locale-format-v1.ts:73: export function schoolShortDateTimeTextV1(value: string | number | Date): string {
`````

**Problema**

`formatDate` (presentation.tsx:64-68) formata com `PT_BR_LOCAL_SHORT_DATE_TIME_V1`, que shared/locale-format-v1.ts:49-53 documenta como "Device's time zone". É usado na data de alteração de acessos (access-grants-setting-v1.tsx:252 e 345), no histórico de grupos (groups-setting-v1.tsx:708), na revisão e histórico de regras (group-rules-setting-v1.tsx:192 e 346), na expiração da sessão (pages.tsx:196) e no rodapé 'Atualizado em' (App.tsx:649). Os painéis da Saúde, no mesmo Centro, usam `schoolDateTimeTextV1`, com fuso America/Bahia (system-health-page-v1.tsx:1 e system-health-*-panel-v1.tsx). Num aparelho com outro fuso (VM em UTC, viagem), o mesmo instante aparece com horas diferentes em Configurações e em Saúde, e as trilhas de alteração de acessos, grupos e regras ficam fora da hora da escola. O impacto prático é limitado, porque Bahia e Brasília compartilham UTC−3 sem horário de verão. Outras telas do Centro também usam o fuso do aparelho (relational-council-page-v3.tsx:817 e 852, performance-student-detail-v2.tsx:90, frequency-panel-v2.tsx:118 e 446, student-report-import-v1.tsx:117). Portanto, esta correção alinha Configurações e rodapé com a Saúde, mas não todo o Centro.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/presentation.tsx:3 e 64-68:
ANTES:
  import { PT_BR_LOCAL_SHORT_DATE_TIME_V1 } from '../../shared/locale-format-v1';
  ...
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : PT_BR_LOCAL_SHORT_DATE_TIME_V1.format(date);
DEPOIS:
  import { schoolShortDateTimeTextV1 } from '../../shared/locale-format-v1';
  export function formatDate(value: string): string {
    if (!value || Number.isNaN(Date.parse(value))) return '—';
    return schoolShortDateTimeTextV1(value);
  }
(o formato curto dd/mm/aaaa hh:mm continua igual; só o fuso fica fixo em America/Bahia.)
2) shared/locale-format-v1.ts:49-53: `PT_BR_LOCAL_SHORT_DATE_TIME_V1` perde o único consumidor de produção. Remover e, em tests/shared/locale-format-v1.test.ts, tirar o import (linha 7) e o bloco que compara `PT_BR_LOCAL_SHORT_DATE_TIME_V1` no caso 'fuso do aparelho' (linhas 108-114), mantendo a parte de `localDayMonthTimeTextV1`.
3) Teste novo (ex.: tests/platform-format-date-v1.test.ts, ambiente node): `formatDate('2026-11-25T12:00:00Z')` deve conter '09:00' independentemente do TZ do processo; `formatDate('')` e `formatDate('x')` → '—'.
4) (Opcional, mudança separada e com os caminhos da issue [BN] correspondente) Migrar os outros pontos com fuso do aparelho listados acima para `schoolDateTimeTextV1`/`schoolShortDateTimeTextV1`, se o objetivo for todo o Centro no fuso da escola.
Validação: `npx tsc --noEmit`, o teste novo e tests/shared/locale-format-v1.test.ts. No navegador, com o fuso do SO em UTC, abrir Configurações › Acessos e Saúde e conferir que as horas coincidem.

**Ganho**

Um único fuso (o da escola) em todo o Centro e trilhas de alteração com horário coerente, independente do aparelho.

**Risco / cuidados da correção**

Baixo. Para quem já está em America/Bahia o texto não muda; só muda para dispositivos em outro fuso.

<details><summary>Notas da verificação</summary>

Verificador: O fuso do aparelho em `formatDate` é real, e a Saúde usa o fuso da escola. Três pontos foram corrigidos. (a) A Saúde usa `schoolDateTimeTextV1`, não `schoolShortDateTimeTextV1`. (b) `PT_BR_LOCAL_SHORT_DATE_TIME_V1` tem outro consumidor, tests/shared/locale-format-v1.test.ts:7 e :111, que precisa ser ajustado se a constante for removida. (c) O ganho de 'um único fuso em todo o Centro' estava exagerado, porque telas do Banco (Conselho, Desempenho, Frequência, importação de relatório) também usam o fuso do aparelho. Na prática, aparelhos na Bahia ou em Brasília compartilham UTC−3.

</details>

---

### BUG-104 · BAIXA · Leitura cancelada por navegação consome a janela de 30 s e deixa a contagem da Conciliação desatualizada ou ausente

| Campo | Valor |
|---|---|
| Local | [`src/platform/reconciliation-pending-v1.ts:53-99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/reconciliation-pending-v1.ts#L53-L99) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C43 |
| Outros locais | [`src/platform/navigation.tsx:219-221`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L219-L221) |

**Evidência**

`````ts
reconciliation-pending-v1.ts:58-61 `Date.now() - last.current < gap\n  )\n    return;\n  last.current = Date.now();`; 73-74 `} catch {\n  if (!stopped) publish(null);`; 87-92 `const first = setTimeout(() => { void read(READ_AFTER_VISIT_MS_V1); }, last.current === -Infinity ? 3_000 : 0);`; 93-95 `return () => { stopped = true; active?.abort(); ...`. O efeito reinicia a cada `visit` (deps `[enabled, visit, client]`, linha 100), e `last` é um useRef que sobrevive ao reinício.
`````

**Problema**

last.current é marcado no início da leitura. Se a pessoa troca de área enquanto a leitura está em andamento, a limpeza do efeito aborta a requisição e o resultado é descartado (`stopped`). O novo efeito chama read(30_000) em 0 ms, mas `Date.now() - last.current < 30_000`, então não lê. O setInterval de 5 min também foi recriado. A contagem fica com o valor antigo, ou sem badge na primeira abertura, até a próxima troca de área depois de 30 s ou por até 5 min. Uma leitura que nunca terminou passa a contar como feita.

**Correção necessária (passo a passo, linha a linha)**

Em src/platform/reconciliation-pending-v1.ts, restaurar a marca quando a leitura é cancelada. ANTES (61): `last.current = Date.now();`. DEPOIS: `const previous = last.current;\n last.current = Date.now();`. ANTES (73-75): `} catch {\n  if (!stopped) publish(null);\n}`. DEPOIS: `} catch {\n  if (controller.signal.aborted) last.current = previous;\n  else if (!stopped) publish(null);\n}`. Na linha 69 (`if (stopped) return;`), que trata uma resposta que chegou depois da limpeza, também fazer `last.current = previous` antes do return. Teste em tests/ (ex.: novo caso em tests/platform-navigation-v2.test.ts ou num teste do hook com fake timers): disparar a leitura, trocar `visit` antes de resolver e verificar que a nova instância faz a requisição imediatamente. Validar com `npx vitest run` nesse arquivo.

**Ganho**

A contagem de pendências da Conciliação continua correta mesmo com navegação rápida entre áreas, sem esperar até 5 minutos.

**Risco / cuidados da correção**

Baixo: só afeta o throttle depois de cancelamento.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. `last` é um useRef (linha 45) que sobrevive ao reinício do efeito provocado por `visit` (deps na linha 100). A marca é gravada antes da requisição (61). A limpeza aborta a leitura e o catch não publica (73-74, `stopped`). O novo efeito agenda read(30_000) em 0 ms (87-92), que retorna por `Date.now() - last.current < 30_000`. A visibilidade usa um intervalo de 5 min (82-84), e o setInterval é recriado a cada visita. O badge fica antigo ou ausente até uma nova troca de área depois de 30 s ou até 5 min parado na mesma área. A janela de corrida é curta (navegar durante a requisição), então a severidade baixa é adequada. A correção (restaurar a marca anterior em leitura abortada ou descartada) está correta e localizada. Não existe teste do hook (Grep só encontrou navigation.tsx). O `academicYear: 2026` da linha 66 é a trava do ano corrente, fora de escopo, e a correção não o toca.

</details>

---

### BUG-105 · BAIXA · Ctrl/Cmd+clique (abrir em nova aba) nas abas de seção e na coluna lateral fica bloqueado com edição aberta, ao contrário da regra global

| Campo | Valor |
|---|---|
| Local | [`src/platform/section-links-v1.tsx:79-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/section-links-v1.tsx#L79-L81) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C43, C42 |
| Outros locais | [`src/platform/navigation.tsx:141-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L141-L143)<br>[`src/platform/navigation.tsx:249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L249)<br>[`src/shared/forms/draft-navigation-v1.ts:141-155`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L141-L155) |

**Evidência**

`````tsx
section-links-v1.tsx:79-81 `onClick={(event) => {\n  if (!allowDraftNavigationV1()) event.preventDefault();\n}}`. A proteção global registrada junto com o único ouvinte do evento (draft-navigation-v1.ts:141-155) faz `if (anchor && anchor.href !== window.location.href && !event.ctrlKey && !event.metaKey && anchor.target !== '_blank') { event.preventDefault(); }` em captura no document, e `window.addEventListener(EVENT, prevent)`.
`````

**Problema**

Com uma edição pendente, useDraftNavigationGuardV1 registra dois mecanismos: o ouvinte do evento 'ecossistema-before-navigation', que faz allowDraftNavigationV1() devolver false, e uma captura global de cliques (draft-navigation-v1.ts:141-153). A captura cancela links comuns, mas deixa passar de propósito Ctrl/Cmd+clique e target=_blank (`!event.ctrlKey && !event.metaKey && anchor.target !== '_blank'`), porque abrir em nova aba não destrói o rascunho. O onClick das abas de seção (section-links-v1.tsx:79-81: `if (!allowDraftNavigationV1()) event.preventDefault();`) e o guardDraft dos links da coluna lateral (navigation.tsx:141-143, aplicado na linha 249) não verificam os modificadores e cancelam também esses cliques. Com uma edição aberta, Ctrl+clique, Cmd+clique ou Ctrl+Enter (que handleKeyDown, na linha 31, deixa seguir para o navegador) numa aba de seção ou numa área da coluna lateral não fazem nada, em contradição com a regra global.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/section-links-v1.tsx:79-81. ANTES: `onClick={(event) => {\n  if (!allowDraftNavigationV1()) event.preventDefault();\n}}`. DEPOIS: `onClick={(event) => {\n  if (!event.ctrlKey && !event.metaKey && !allowDraftNavigationV1()) event.preventDefault();\n}}`. Mantém o cancelamento para cliques comuns e Enter (a linha 42 gera `click()` sem modificadores) e aplica a mesma exceção de draft-navigation-v1.ts:147-148.
2) src/platform/navigation.tsx:141-143. ANTES: `const guardDraft = (event: MouseEvent<HTMLAnchorElement>) => {\n  if (!allowDraftNavigationV1()) event.preventDefault();\n};`. DEPOIS: `const guardDraft = (event: MouseEvent<HTMLAnchorElement>) => {\n  if (!event.ctrlKey && !event.metaKey && !allowDraftNavigationV1()) event.preventDefault();\n};`. O import da linha 19 continua necessário.
3) Não remover os onClick: tests/platform-settings-and-navigation-1287.test.tsx:214-235 e tests/platform-shell-isolation-v2.test.tsx:96-102 registram um ouvinte cru do evento, sem o hook, e dependem desses handlers. Removê-los também acoplaria os links à captura instalada só pelo hook.
4) Testes: em tests/platform-settings-and-navigation-1287.test.tsx, com `block` registrado (depois da linha 226), acrescentar `fireEvent.click(last, { ctrlKey: true })` e conferir que `block` não foi chamado de novo e que o último evento em `clicks` tem `defaultPrevented === false`. Asserir só isso, porque o jsdom pode aplicar o hash: restaurar `window.location.hash` em seguida, se necessário. Acrescentar caso equivalente em tests/platform-shell-isolation-v2.test.tsx para o link lateral. Validar com `npx vitest run tests/platform-settings-and-navigation-1287.test.tsx` e `npm run verify` no head final.

**Ganho**

Remove código redundante e restaura o 'abrir em nova aba' durante uma edição, coerente com a exceção da proteção global.

**Risco / cuidados da correção**

Baixo: a proteção para cliques comuns continua na captura global.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C42** — onClick de proteção de rascunho na lateral e nas abas da barra superior é redundante e bloqueia Ctrl/Cmd+clique para abrir em nova aba ([`src/platform/navigation.tsx:141-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L141-L143))

  Correção proposta por esse lote:

  1) src/platform/navigation.tsx: apagar `guardDraft` (141-143) e o atributo `onClick={guardDraft}` (249). Na linha 2, `import type { MouseEvent, ReactNode } from 'react';` → `import type { ReactNode } from 'react';`. Remover a linha 19 (`import { allowDraftNavigationV1 } ...`), que fica sem uso.
  2) src/platform/section-links-v1.tsx: apagar o `onClick={(event) => { if (!allowDraftNavigationV1()) event.preventDefault(); }}` (79-81) e o import da linha 2, que fica sem uso. O `handleKeyDown` não muda: o Enter continua chamando `click()`, que o listener central protege.
  3) Teste (ex.: novo caso em tests/draft-back-guard-v1.test.tsx ou arquivo novo em jsdom): `renderHook(() => useDraftNavigationGuardV1(true))`, renderizar um `<a href="#/painel-do-aluno">` dentro de ShellSidebarV3 (ou SectionLinksV1). Um `fireEvent.click(link)` deve terminar com `defaultPrevented === true`, e `fireEvent.click(link, { ctrlKey: true })` com `defaultPrevented === false`. tests/platform-navigation-v2.test.ts:141-162 não depende do onClick e continua passando.
  Validação: `npx tsc --noEmit`, `npm run lint` e os testes acima. No navegador, com uma edição pendente em Banco › Configurações, Ctrl+clique em 'Painel do Aluno' na lateral e numa aba da barra superior abre nova aba, e um clique simples continua sem navegar.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O defeito existe. O único ouvinte do evento em produção é registrado por useDraftNavigationGuardV1 (usado em student-settings-v1.tsx, student-bulk-v1.tsx e assessment-names-v1.tsx), e o mesmo hook instala a captura global que isenta Ctrl e Meta (draft-navigation-v1.ts:141-153). O onClick da aba (section-links-v1.tsx:79-81) e o guardDraft da coluna lateral (navigation.tsx:141-143, usado na 249) cancelam também Ctrl/Cmd+clique e Ctrl+Enter, que a linha 31 deixa passar para o navegador. A correção proposta, porém, quebra testes existentes e não os cita. tests/platform-settings-and-navigation-1287.test.tsx:214-235 registra um ouvinte cru de 'ecossistema-before-navigation', sem o hook, e espera `defaultPrevented === true` no clique da aba 'Configurações'. tests/platform-shell-isolation-v2.test.tsx:96-102 espera o mesmo no link lateral 'Painel do Aluno'. Sem os onClick, nada cancela nesses cenários. Além disso, remover o onClick acoplaria os links à captura do hook, e allowDraftNavigationV1 é uma API pública que outros ouvintes podem usar. A correção mínima é aplicar no onClick a mesma exceção de Ctrl/Meta. O import da linha 19 de navigation.tsx só é usado na 142.

</details>

---

### BUG-106 · BAIXA · Estado geral 'Crítico' por IP vencido não tem indicador correspondente, e o painel recalcula regras do servidor

| Campo | Valor |
|---|---|
| Local | [`src/platform/system-health-page-v1.tsx:419-434`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L419-L434) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C43 |
| Outros locais | [`server/student-portal/observability/maintenance-health-v1.ts:23-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/maintenance-health-v1.ts#L23-L35)<br>[`shared/system-health-v1.ts:166-197`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/system-health-v1.ts#L166-L197)<br>[`src/platform/system-health-page-v1.tsx:128-135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L128-L135)<br>[`src/platform/system-health-page-v1.tsx:331-343`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L331-L343) |

**Evidência**

`````tsx
system-health-page-v1.tsx:422 `if (!maintenance || (maintenance.expiredIp === 0 && maintenance.expiredAudit === 0)) return null;` e 429-430 'Há registros técnicos vencidos aguardando limpeza. Verifique a manutenção agendada; esta tela não executa exclusões.', sem estado. No servidor, maintenance-health-v1.ts:24 tem `if (row.overdue_ip || row.exhausted) return 'intervention' as const;` e 30 `row.oldest_waiting_query_ms >= 1000`. No cliente, page:333 repete `state = maintenance.oldestWaitingQueryMs >= 1000 ? 'attention' : 'normal';`, e usable() (128-135) copia o bloco de frescor de shared/system-health-v1.ts:169-174.
`````

**Problema**

Quando há IP bruto retido além do prazo (overdue_ip, um problema de retenção de dado pessoal), o servidor devolve maintenance.status='intervention' e systemHealthStateV1 (shared/system-health-v1.ts:176-182) torna o estado geral 'Crítico' ('Uma verificação exige intervenção'). Nenhum dos seis cartões fica crítico, porque PublicationMetric só olha exhausted/backlog. O único aviso, CleanupNotice, tem o mesmo texto neutro de uma limpeza apenas pendente. O operador vê 'Crítico' no topo e tudo 'Normal' embaixo. Além disso, o limiar de 1000 ms da espera por bloqueio e a regra de frescor estão escritos duas vezes, no servidor e no shared contra o cliente, e podem divergir numa alteração futura.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/system-health-page-v1.tsx:419-434: dentro de CleanupNotice, calcular `const overdue = maintenance.status === 'intervention' && !maintenance.exhausted;`. Pela regra do servidor, intervention sem exhausted só pode vir de overdue_ip. No Card.Header, renderizar `<Status state={overdue ? 'critical' : 'attention'} />` ao lado do título. Opcionalmente, quando overdue, trocar o texto por 'Limpeza de registros técnicos atrasada. Verifique a manutenção agendada.' (aviso essencial pela regra #846).
2) shared/system-health-v1.ts: exportar `export const PORTAL_LOCK_WAIT_ATTENTION_MS_V1 = 1000;` e usá-lo em server/student-portal/observability/maintenance-health-v1.ts:30 e em page:333.
3) shared/system-health-v1.ts: extrair `export function snapshotFreshV1(snapshot, now)` com as linhas 169-174 e usá-lo em systemHealthStateV1 e em usable() (page:128-135 → `snapshot !== null && snapshotFreshV1(snapshot, now)`).
4) Teste em tests/observability/system-health-ui-v1.test.tsx: amostra com `maintenance.status: 'intervention', exhausted: false, expiredIp: 1` deve exibir o chip 'Crítico' no cartão 'Limpeza de registros técnicos'. Validar com `npx vitest run tests/observability/system-health-ui-v1.test.tsx`.

**Ganho**

O operador consegue localizar a causa de um estado crítico de retenção de IP, e os limiares e o frescor passam a ter uma única definição.

**Risco / cuidados da correção**

Baixo: muda só a apresentação e move constantes.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no código. O servidor marca 'intervention' quando há overdue_ip ou exhausted (maintenance-health-v1.ts:24), e systemHealthStateV1 transforma isso em 'critical' (shared/system-health-v1.ts:179). Na tela, só PublicationMetric olha exhausted (page:303). Nenhum cartão reflete overdue_ip, que nem é exposto no DTO. CleanupNotice (419-434) não tem estado e usa o mesmo texto neutro de uma limpeza apenas pendente. overdue_ip implica expired_ip > 0, porque a condição `ip_expires_at <= now - 5 min` está contida em `ip_expires_at <= now` (linhas 68-73), então o aviso sempre aparece nesse caso, e a inferência `status === 'intervention' && !exhausted` é válida. Os limiares estão duplicados: 1000 ms em maintenance-health-v1.ts:30 e em page:333; o frescor em usable() (page:128-135) e em shared/system-health-v1.ts:169-174. O servidor já importa de shared em outros módulos de observabilidade (health-history-v1.ts:8). A severidade baixa e a correção estão adequadas.

</details>

---

### BUG-107 · BAIXA · Recusar uma travessia do histórico com rascunho aberto só desfaz um 'Voltar' de um passo: 'Avançar' ou salto pelo menu do Voltar avançam mais e sobrescrevem entradas

| Campo | Valor |
|---|---|
| Local | [`src/shared/forms/draft-navigation-v1.ts:69-95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L69-L95) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C44 |
| Outros locais | [`src/shared/ui/history-step-v1.ts:160-164`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/history-step-v1.ts#L160-L164)<br>[`tests/draft-back-guard-v1.test.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/draft-back-guard-v1.test.tsx) |

**Evidência**

`````ts
draft-navigation-v1.ts:69-72 (comentário) 'The phone's back (or forward) to another address of the Centro passes through the edits too: if one refuses ... the address goes forward again to the one shown.'
:85-94
  event.stopImmediatePropagation();
  refusedHash = hash;
  restoringHash = shownHash;
  window.history.forward();
  ...
  restoreTimer = window.setTimeout(() => {
    if (restoringHash !== null && window.location.hash !== restoringHash)
      window.location.replace(restoringHash);
  }, RESTORE_MS_V1);
history-step-v1.ts:160-164
      if (applyRef.current(restored) === false) {
        ...
        window.history.forward();
        return;
`````

**Problema**

O popstate não informa a direção nem quantas entradas a travessia saltou, e o código supõe sempre um único 'Voltar'. Ao recusar, draft-navigation-v1.ts:88 chama window.history.forward().

- 'Avançar' (botão do mouse, Alt+→, menu do Chrome) com edição pendente e 'Cancelar': forward() avança ainda mais. Se houver outra entrada adiante, o popstate dela pergunta de novo, porque restoringHash só barra o hash exibido (linhas 76-79). Se não houver, o timer de 350 ms (linhas 90-94) faz location.replace(shownHash) sobre a entrada para a qual o usuário avançou, que vira duplicata da atual.
- Salto de N entradas pelo menu de pressão longa do Voltar: forward() volta só uma, cai numa entrada intermediária, e o timer a sobrescreve.

Em history-step-v1.ts:160-164, a recusa de um passo (apply devolve false) tem o mesmo defeito. O histórico fica numa entrada cujo estado não corresponde ao que a tela mostra, e a cada recusa silenciosa avança mais uma entrada.

**Correção necessária (passo a passo, linha a linha)**

Volte à entrada exata de onde a travessia partiu usando a Navigation API quando disponível (Chrome e Edge no Android e no desktop). Sem ela, mantenha forward() e o timer atual.

1) src/shared/ui/history-step-v1.ts, depois das constantes do topo (perto da linha 25). Crie o helper único:
```ts
type HistoryEntryIndexV1 = { readonly index: number };
const navigationV1 = typeof window === 'undefined' ? undefined : (window as Window & { navigation?: EventTarget & { currentEntry: HistoryEntryIndexV1 | null } }).navigation;
/** Where the last traversal started (currententrychange fires before popstate). */
let traversedFromV1: number | null = null;
navigationV1?.addEventListener('currententrychange', (event) => {
  const change = event as Event & { navigationType?: string | null; from?: HistoryEntryIndexV1 };
  traversedFromV1 = change.navigationType === 'traverse' && change.from ? change.from.index : null;
});
/** A refused traversal goes back to the entry that was on screen, in either direction. */
export function returnToShownEntryV1(): void {
  const here = navigationV1?.currentEntry?.index;
  if (traversedFromV1 !== null && here !== undefined && here !== traversedFromV1) window.history.go(traversedFromV1 - here);
  else window.history.forward();
}
```

2) history-step-v1.ts:163. ANTES: `window.history.forward();`. DEPOIS: `returnToShownEntryV1();`. Ajuste o comentário das linhas 161-162.

3) src/shared/forms/draft-navigation-v1.ts. Importe `returnToShownEntryV1` de '../ui/history-step-v1' (que só importa React, então não cria ciclo). Na linha 88, troque `window.history.forward();` por `returnToShownEntryV1();`. O timer das linhas 89-94 fica como fallback: quando go(delta) chega ao hash exibido, onHashChange (linhas 103-108) limpa o timer. Corrija o comentário das linhas 69-73.

4) Não use índices rastreados em shownHash (linhas 63, 82, 117 e 128). A linha 63 roda antes da navegação, e os pushState de pushStepV1/addEntryV1 não disparam hashchange, então o índice ficaria defasado.

5) Testes em tests/draft-back-guard-v1.test.tsx. jsdom não tem Navigation API, então antes de importar o módulo (vi.resetModules + import dinâmico) instale `window.navigation = Object.assign(new EventTarget(), { currentEntry: { index: 3 } })`.
- Caso 'avançar recusado': guard ativo e confirm=false. Dispare currententrychange com `{ navigationType: 'traverse', from: { index: 2 } }`, depois popstate com hash diferente. Espere `history.go(-1)` (spy) e confirm chamado 1 vez.
- Caso 'salto de 3 para trás': from.index=5, currentEntry.index=2, então go(3).
- Sem window.navigation, espere forward() como hoje.

6) Validação manual no Chrome desktop: com um rascunho aberto, volte duas áreas pelo menu de pressão longa do Voltar e cancele. O endereço e a tela devem continuar os mesmos, e o próximo 'Voltar' deve funcionar normalmente.

**Ganho**

A recusa de navegação passa a funcionar nas duas direções, sem pedir duas vezes nem estragar o histórico do navegador.

**Risco / cuidados da correção**

Baixo. history.go(delta) é uma travessia normal. Sem Navigation API (Safari antigo), nada muda.

<details><summary>Notas da verificação</summary>

Verificador: O defeito existe. onTraverse (draft-navigation-v1.ts:85-94) e o apply recusado de history-step-v1.ts:160-164 sempre chamam history.forward(), supondo que a travessia recusada foi um único 'Voltar'. O problema é mais amplo do que 'Avançar': o menu de pressão longa do botão Voltar, que salta N entradas, também termina numa entrada intermediária, e o timer (linhas 90-94) faz location.replace por cima dela. A correção proposta, porém, rastreia mal o índice exibido. A linha 63 (allowLeavingToV1) roda antes da navegação, então registraria o índice antigo. Os pushState de history-step (pushStepV1/addEntryV1) não disparam hashchange, então shownIndex fica defasado e go(delta) pode cair na entrada errada, deixando o passo da tela diferente do histórico. É mais simples e exato ler `event.from.index` do evento currententrychange da Navigation API. Pela especificação HTML (update document for history step application), ele é disparado antes do popstate, então dá o índice de onde a travessia partiu, em qualquer direção e com qualquer número de passos. A severidade baixa se mantém: o caso é raro.

</details>

---

### BUG-108 · BAIXA · O próprio salvamento do formulário dispara 'Há atualizações a conferir… revise os dados antes de salvar' na mesma aba

| Campo | Valor |
|---|---|
| Local | [`src/shared/forms/draft-navigation-v1.ts:125-135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L125-L135) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C44 |
| Outros locais | [`src/shared/live-data/live-refresh-v1.ts:73-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-v1.ts#L73-L84)<br>[`src/shared/live-data/live-refresh-v1.ts:170-184`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-v1.ts#L170-L184)<br>[`src/features/student-portal-admin/shared/admin-client-v1.ts:50-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/admin-client-v1.ts#L50-L51)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:919-928`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L919-L928)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:949`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L949)<br>[`src/features/gradebook/settings/assessment-names-v1.tsx:56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/assessment-names-v1.tsx#L56)<br>[`src/App.tsx:599`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L599) |

**Evidência**

`````ts
draft-navigation-v1.ts:130-135
    const unsubscribe = subscribeLiveChangesV1(() => {
      if (!pending.has(token)) {
        pending.add(token);
        emit();
      }
    });
live-refresh-v1.ts:73-80 (invalidate notifica todos os changeListeners, inclusive para commits locais) e :170-172 `notifyLiveChangeV1(...) { ... invalidate(domain);`
admin-client-v1.ts:50-51 (dentro do execute do comando, ANTES de devolver o resultado ao formulário):
        notifyLiveChangeV1('portal');
        return result;
student-settings-v1.tsx:949 `useDraftNavigationGuardV1(dirtyFields.size > 0 || mutation.state === 'pending');` e :919-927 (após 'committed': `setNotice('Salvo.')` e `void reload(true)`; os campos só deixam de estar sujos quando o reload aplica pendingReset).
Nenhum código de produção usa `notifyLiveChangeV1(..., { broadcast: false })`; o uso aparece só nos testes.
`````

**Problema**

useDraftNavigationGuardV1 marca 'há atualizações' para qualquer invalidação de domínio (draft-navigation-v1.ts:130-135), sem distinguir um commit da própria aba de uma mudança vinda de outra aba. invalidate notifica todos os changeListeners também nos commits locais (live-refresh-v1.ts:73-80 e 170-172).

Em Painel > Configurações, o comando chama notifyLiveChangeV1('portal') dentro do execute (admin-client-v1.ts:50-51), enquanto o guard está ativo (student-settings-v1.tsx:949: campos sujos ou mutation 'pending'). O token entra em `pending`, e DraftUpdatesNoticeV1 (App.tsx:599) exibe 'Há atualizações a conferir. Sua edição foi preservada; revise os dados antes de salvar.' junto de 'Salvo.' (linha 923). O aviso só sai quando o reload aplica pendingReset e os campos deixam de estar sujos (linhas 929-941). Se o reload falhar, ele fica indefinidamente.

No editor de nomes de avaliação (assessment-names-v1.tsx:56 e 66-69), o aviso aparece e persiste quando o operador digita durante o salvamento: dirty continua true em assessment-names-editor-v1.ts:134-143.

A mensagem é falsa: a única mudança foi feita pelo próprio operador. Nenhum código de produção usa `{ broadcast: false }`, que só aparece nos testes.

**Correção necessária (passo a passo, linha a linha)**

Passe a origem da mudança aos observadores e filtre apenas no guard de rascunho. O cache de selos (brilliant-seals-v1.ts:131) precisa continuar invalidado também nos commits locais.

1) src/shared/live-data/live-refresh-v1.ts:29. Use `const changeListeners = new Set<(domain: LiveDomainV1, local: boolean) => void>();`.

2) Mesmo arquivo, linha 41. Use a assinatura `export function subscribeLiveChangesV1(listener: (domain: LiveDomainV1, local: boolean) => void): () => void`.

3) Linhas 73-80.
ANTES: `function invalidate(domain: LiveDomainV1) { for (const listener of changeListeners) { try { listener(domain); } catch {...} } ...`
DEPOIS: `function invalidate(domain: LiveDomainV1, local: boolean) { for (const listener of changeListeners) { try { listener(domain, local); } catch {...} } ...`. O laço de subscriptions (linhas 81-83) não muda.

4) Linha 147: `invalidate(value.domain, false);` (mensagem do BroadcastChannel, ou seja, outra aba).

5) Linha 172: `invalidate(domain, options.broadcast !== false);`. `broadcast: false` já designa um aviso remoto, conforme o comentário das linhas 167-169.

6) src/shared/forms/draft-navigation-v1.ts:130-135.
ANTES:
```ts
const unsubscribe = subscribeLiveChangesV1(() => {
  if (!pending.has(token)) { pending.add(token); emit(); }
});
```
DEPOIS:
```ts
const unsubscribe = subscribeLiveChangesV1((_domain, local) => {
  if (local || pending.has(token)) return;
  pending.add(token);
  emit();
});
```

7) brilliant-seals-v1.ts:131 não muda. `cache.invalidate` tem o tipo `() => void` (linha 42), que o TS aceita como listener de dois parâmetros, e continua sendo chamado para commits locais e externos.

8) Testes:
- tests/live-data/draft-and-cadence-839.test.tsx (linhas 50, 72, 84 e 97) e administrative-shell-839.test.tsx:117 usam broadcast:false e continuam válidos.
- Acrescente um caso com `<Draft blocked />` + `await act(async () => notifyLiveChangeV1('portal'))` (commit local) e espere `queryByText(/Há atualizações a conferir/)` nulo.
- Acrescente um caso que simula a mensagem do BroadcastChannel: com um stub de BroadcastChannel, chame `onmessage({ data: { type: 'invalidate', domain: 'portal' } })` e espere o aviso.
- Acrescente um teste de selos garantindo que um notifyLiveChangeV1 local ainda invalida o cache.

9) Validação: no ADM, edite e salve uma configuração do Painel. Só deve aparecer 'Salvo.'. Com duas abas, salve na aba A enquanto a aba B tem um rascunho aberto: o aviso aparece só na B.

**Ganho**

Remove uma mensagem falsa e contraditória ('Salvo.' junto de 'revise os dados antes de salvar') exibida a cada salvamento nos formulários com guard.

**Risco / cuidados da correção**

Um commit de outro componente na mesma aba, com um rascunho aberto, deixa de gerar o aviso. Hoje a navegação entre áreas já fica bloqueada enquanto há rascunho, então o cenário é raro. As leituras automáticas (subscriptions) continuam sendo invalidadas como antes.

<details><summary>Notas da verificação</summary>

Verificador: O problema existe. admin-client-v1.ts:50-51 chama notifyLiveChangeV1('portal') dentro do execute, enquanto o guard de student-settings-v1.tsx:949 está ativo (mutation 'pending' ou campos sujos). O token entra em `pending` e DraftUpdatesNoticeV1 (App.tsx:599) mostra o aviso até o reload terminar. Se o reload falhar (refreshError bloqueia pendingReset, linhas 929-941), o aviso fica na tela. No editor de nomes de avaliação, o aviso persiste se o operador digitou durante o salvamento (dirty continua true, assessment-names-editor-v1.ts:134-143). A correção proposta, porém, quebra outro consumidor. subscribeLiveChangesV1 também é usado pelo cache de selos (brilliant-seals-v1.ts:131, `subscribeLiveChangesV1(cache.invalidate)`). Silenciar os changeListeners nos commits locais deixaria a contagem de selos desatualizada por até 60 s (pruneEntriesV1, linha 18) depois de uma publicação ou ajuste feito na própria aba. O filtro precisa ficar no guard de rascunho, com a origem passada aos observadores.

</details>

---

### BUG-109 · BAIXA · Duas listas de regex diferentes para 'módulo ausente': CSS ausente após deploy mostra a mensagem de recarregar, mas nunca recarrega sozinho

| Campo | Valor |
|---|---|
| Local | [`src/shared/live-data/route-load-failure-v1.ts:4-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/route-load-failure-v1.ts#L4-L42) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C44 |
| Outros locais | [`src/shared/ui/area-error-boundary-v1.tsx:37-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/area-error-boundary-v1.tsx#L37-L48)<br>[`src/platform/gradebook-workspace-shell.tsx:177-183`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L177-L183)<br>[`tests/live-data/read-resilience-839.test.ts:156`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/read-resilience-839.test.ts#L156) |

**Evidência**

`````ts
route-load-failure-v1.ts:6
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Failed to load module script|Unable to preload CSS/iu.test(
:22-27
  const message = error instanceof Error ? error.message : String(error);
  if (
    !/Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed/i.test(

O Vite 8.3.5 instalado lança `Unable to preload CSS for ${dep}` quando o CSS de um chunk preguiçoso falha (node_modules/vite/dist). Não há handler de 'vite:preloadError' em src/.
`````

**Problema**

routeLoadFailureV1 classifica 'Unable to preload CSS' e 'Failed to load module script' como 'module-load', e por isso AreaErrorBoundaryV1 mostra 'Recarregue a página para obter a versão atual'. Já shouldReloadFailedModuleV1 usa outra lista, sem esses dois padrões, e não recarrega. Ou seja, quando o CSS antigo de uma área some depois de um deploy (cenário típico com chunks hash), o usuário vê o erro em vez da recarga automática que acontece quando o que some é o JS. Além disso, as duas funções tratam valores não-Error de formas diferentes: uma devolve 'render', a outra usa String(error). É a mesma regra escrita duas vezes, com drift.

**Correção necessária (passo a passo, linha a linha)**

src/shared/live-data/route-load-failure-v1.ts: unifique em uma constante e faça a segunda função usar a primeira.
ANTES (linhas 4-11 e 22-28): duas regex literais.
DEPOIS:
```ts
const MODULE_LOAD_ERROR_V1 = /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Failed to load module script|Unable to preload CSS/iu;
export function routeLoadFailureV1(error: unknown): RouteLoadFailureV1 {
  return error instanceof Error && MODULE_LOAD_ERROR_V1.test(error.message) ? 'module-load' : 'render';
}
export function shouldReloadFailedModuleV1(error: unknown, navigation: Pick<History, 'state' | 'replaceState'>, now: number): boolean {
  if (routeLoadFailureV1(error) !== 'module-load') return false;
  try { /* corpo atual das linhas 29-41, sem mudança */ } catch { return false; }
}
```
Chamadores (não mudam de assinatura): src/shared/ui/area-error-boundary-v1.tsx:38,43; src/platform/gradebook-workspace-shell.tsx:20-22,179; src/platform/notes-page.tsx:5,30.
Testes: em tests/live-data/read-resilience-839.test.ts (linha ~156 já cobre a classificação do CSS), acrescente `expect(shouldReloadFailedModuleV1(new Error('Unable to preload CSS for /assets/a.css'), fakeHistory, 1)).toBe(true)`. Rode tests/area-error-boundary-v1.test.tsx.

**Ganho**

Uma única fonte da regra 'arquivo antigo após deploy'. O ADM se recupera sozinho também quando o que falta é o CSS da área.

**Risco / cuidados da correção**

Baixo. A recarga continua limitada a 1 por minuto via history.state, e AreaErrorBoundaryV1 ainda passa antes por allowDraftNavigationV1 para não destruir um rascunho.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no código. routeLoadFailureV1 (route-load-failure-v1.ts:6) inclui 'Failed to load module script' e 'Unable to preload CSS', e shouldReloadFailedModuleV1 (linhas 23-28) não inclui esses dois. As duas funções também tratam valores não-Error de formas diferentes (linhas 5 e 22). O caso é pior do que o achado descreve. No Vite 8.3.5 instalado (node_modules/vite/dist/node/chunks/node.js:27072-27086), a falha do CSS de um chunk rejeita com 'Unable to preload CSS for …' e handlePreloadError lança esse erro ANTES de baseModule(). Então, em toda publicação que altera o CSS de uma área preguiçosa, o erro que chega ao boundary é o do CSS, e a recarga automática do ADM nunca dispara. O usuário vê 'Recarregue a página…' (area-error-boundary-v1.tsx:25-26). A correção mantém as assinaturas. Os testes atuais de shouldReloadFailedModuleV1 (tests/gradebook/settings/stale-chunk-recovery-v1.test.ts) usam apenas instâncias de Error com mensagens que continuam reconhecidas, e tests/area-error-boundary-v1.test.tsx existe. A severidade baixa é justa, porque há um botão manual.

</details>

---

### BUG-110 · BAIXA · Preferência de visão marcada como 'já salva na conta' antes do PUT; falha ou resposta não-OK nunca é reenviada

| Campo | Valor |
|---|---|
| Local | [`src/shared/ui/session-view-v1.ts:52-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/session-view-v1.ts#L52-L89) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C44 |

**Evidência**

`````ts
session-view-v1.ts:81-83
  if (text.length > VIEW_PREFERENCE_MAX_VALUE_CHARS_V1 || known.get(key) === text) return;
  known.set(key, text);
  pending[key] = value;
:58-68
  void fetch(ROUTE_V1, { method: 'PUT', ... body: JSON.stringify({ views }) }).catch(() => {
    // The account copy is a convenience; this tab still keeps the view.
  });
`````

**Problema**

`known` (o que a conta 'já tem') é atualizado no momento em que a escolha entra na fila, não quando o servidor confirma. Se o PUT falhar (rede, 401, 409, 5xx), o erro é engolido: o fetch só rejeita em erro de rede, e status não-OK nem é checado. Mesmo assim `known` continua dizendo que a conta tem o valor. Enquanto o operador não trocar a escolha, o mesmo valor nunca é reenviado, e a próxima sessão em outro computador abre na visão antiga. O comentário do arquivo (linhas 2-4) promete que a escolha é salva na conta.

**Correção necessária (passo a passo, linha a linha)**

src/shared/ui/session-view-v1.ts:52-69. Ao falhar, esqueça as chaves enviadas para que a próxima gravação as reenvie.
DEPOIS:
```ts
function sendPending(keepalive = false): void {
  if (flushTimer !== null) clearTimeout(flushTimer);
  flushTimer = null;
  const views = pending;
  pending = {};
  if (Object.keys(views).length === 0) return;
  const forget = () => {
    for (const [key, value] of Object.entries(views))
      if (known.get(key) === JSON.stringify(value)) known.delete(key);
  };
  void fetch(ROUTE_V1, { /* mesmas opções */ }).then((response) => { if (!response.ok) forget(); }, forget);
}
```
As linhas 80-88 não mudam. Teste em tests/shared/session-view-account-v1.test.ts: mock do fetch respondendo 503 no primeiro PUT. Grave a mesma escolha de novo e espere um segundo PUT com o valor.

**Ganho**

A preferência entre computadores passa a ser confiável depois de uma falha transitória.

**Risco / cuidados da correção**

Baixíssimo. Só aumenta reenvios após falha, e a gravação continua com debounce de 800 ms.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado em session-view-v1.ts. `known.set(key, text)` acontece na linha 82, ao enfileirar, antes do PUT. sendPending (linhas 58-68) não verifica response.ok e engole os erros de rede. Depois de uma falha (5xx, 401, rede), a mesma escolha nunca é reenviada até que o valor mude, porque a linha 81 retorna cedo. Isso contradiz a promessa do comentário das linhas 2-4. A correção proposta é correta: compara `known.get(key) === JSON.stringify(value)` e não apaga um valor mais novo gravado no intervalo. Não muda a assinatura nem os chamadores. O teste citado (tests/shared/session-view-account-v1.test.ts) existe. A severidade baixa é justa.

</details>

---

### BUG-111 · BAIXA · Portal do Aluno não recarrega sozinho quando um chunk sob demanda some após publicação (entrada após Sair ou sessão perdida): a raiz inteira vira erro

| Campo | Valor |
|---|---|
| Local | [`src/student-portal/diagnostic-boundary-v1.tsx:14-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/diagnostic-boundary-v1.tsx#L14-L29) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C44 |
| Outros locais | [`src/features/student-portal/shell/student-shell-v1.tsx:30-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L30-L43)<br>[`src/student-portal/app.tsx:32-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/app.tsx#L32-L36)<br>[`src/student-portal/diagnostics-v1.ts:20-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/diagnostics-v1.ts#L20-L35)<br>[`src/shared/ui/area-error-boundary-v1.tsx:41-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/area-error-boundary-v1.tsx#L41-L48)<br>[`workers/student-portal/edge/[[path]].ts:104-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/edge/%5B%5Bpath%5D%5D.ts#L104-L114) |

**Evidência**

`````tsx
diagnostic-boundary-v1.tsx:14-16
  override componentDidCatch(error: Error): void {
    if (!isStudentModuleFailureV1(error)) reportStudentDiagnosticV1('render');
  }
:23-24
  <Alert.Title>Não foi possível carregar esta área.</Alert.Title>
  <Button onPress={() => window.location.reload()}>Recarregar página</Button>

As páginas preguiçosas do Portal só marcam a falha (student-shell-v1.tsx:30-43):
  const FrequencyPageV3 = lazy(() => import(...)....catch(markStudentModuleFailureV1),
O mesmo vale para o login (app.tsx:32-36). O edge responde 404 JSON para asset inexistente (workers/student-portal/edge/[[path]].ts:104-114: `if (upstream.status !== 200 ...) return [portalJsonV1(portalFailureV1('unavailable'), 404), ...]`).
Já o ADM recarrega uma vez por minuto (area-error-boundary-v1.tsx:41-48):
  if (allowDraftNavigationV1() && shouldReloadFailedModuleV1(error, window.history, Date.now())) window.location.reload();
`````

**Problema**

O Portal tem um único error boundary, na raiz (src/student-portal/main.tsx:30-32). Quando um import() preguiçoso falha, markStudentModuleFailureV1 só marca e reporta o erro (diagnostics-v1.ts:57-61). O boundary então troca o Portal inteiro (cabeçalho, botão Sair, notas) por 'Não foi possível carregar esta área.' e um botão manual (diagnostic-boundary-v1.tsx:19-28). Não há a recarga única automática que o ADM já faz (area-error-boundary-v1.tsx:41-48 com shouldReloadFailedModuleV1).

Os casos reais vêm de abas que ficam abertas por dias:
(a) Um aluno que abriu o Portal já autenticado nunca baixou o chunk de entrada (app.tsx:32-36). Ao tocar em Sair, ou quando a sessão se perde (onLogin, onAuthenticationLost; app.tsx:268-287), esse chunk é pedido. Se houve publicação nesse intervalo, o edge responde 404 JSON para o asset (workers/student-portal/edge/[[path]].ts:108-115).
(b) Frequência, Horário ou Ocorrências ligadas pelo ADM depois que a aba abriu.

As páginas que já estavam ligadas não entram nesse cenário: PortalPagesV3 monta todos os painéis na abertura (portal-pages-v3.tsx:380-395).

O POST de diagnóstico também não usa keepalive (diagnostics-v1.ts:20-35), então uma recarga logo em seguida pode cancelar o sinal 'module-load'.

**Correção necessária (passo a passo, linha a linha)**

1) src/student-portal/diagnostic-boundary-v1.tsx:4. Acrescente `import { shouldReloadFailedModuleV1 } from '../shared/live-data/route-load-failure-v1';`. O módulo não tem dependências e é aceito pelo build/browser-boundary-v1.ts:9-15.

2) diagnostic-boundary-v1.tsx:14-16.
ANTES:
```ts
override componentDidCatch(error: Error): void {
  if (!isStudentModuleFailureV1(error)) reportStudentDiagnosticV1('render');
}
```
DEPOIS:
```ts
override componentDidCatch(error: Error): void {
  if (!isStudentModuleFailureV1(error)) {
    reportStudentDiagnosticV1('render');
    return;
  }
  try {
    if (shouldReloadFailedModuleV1(error, window.history, Date.now())) window.location.reload();
  } catch {
    /* o aviso com o botão continua */
  }
}
```
shouldReloadFailedModuleV1 grava a marca em history.state (preservando o estado existente) e limita a uma recarga a cada 60 s, então não há laço.

3) src/student-portal/diagnostics-v1.ts:20-27. Acrescente `keepalive: true` às opções do fetch, para que o sinal 'module-load' sobreviva à recarga. O corpo tem poucos bytes, bem abaixo do limite de 64 KiB do keepalive.

4) Aplique junto o índice 1 (regex única em route-load-failure-v1.ts). Sem ele, um chunk cujo CSS mudou falha com 'Unable to preload CSS for …', mensagem que shouldReloadFailedModuleV1 não reconhece hoje, e o Portal continuaria sem recarregar.

5) Testes em tests/observability/student-diagnostics-v1.test.tsx, depois do caso das linhas 114-135:
- Crie `const error = new TypeError('Failed to fetch dynamically imported module: /assets/x.js')` e chame markStudentModuleFailureV1(error) dentro de try/catch.
- Substitua a location com `const reload = vi.fn(); Object.defineProperty(window, 'location', { configurable: true, value: { ...window.location, reload } })`.
- Renderize o boundary com um filho que lança `error` e espere `reload` chamado 1 vez.
- Renderize de novo, sem limpar history.state, e espere que não haja segunda chamada.
- No caso 'SYNTHETIC-PRIVATE' (linhas 95-113), reload continua sem ser chamado.
- Verifique `fetcher.mock.calls[0][1].keepalive === true`.

6) Validação real: abra o Portal já autenticado (sem passar pela tela de entrada), publique uma versão nova e toque em Sair. A tela de entrada deve abrir depois de uma única recarga automática, sem a mensagem de erro.

**Ganho**

Elimina a tela de erro do Portal inteiro para todos os alunos com aba antiga após cada publicação. Alinha o Portal ao comportamento já homologado no ADM.

**Risco / cuidados da correção**

Baixo. A recarga perde só o que não está salvo na tela do aluno (por exemplo, uma senha sendo digitada). A sessão fica no cookie e o Portal volta à página inicial. O limite de 60 s em history.state impede recarga em laço.

<details><summary>Notas da verificação</summary>

Verificador: O defeito existe: o único boundary do Portal está na raiz (main.tsx:30-32), e componentDidCatch (diagnostic-boundary-v1.tsx:14-16) só registra o diagnóstico, sem recarregar. O edge devolve 404 JSON para asset ausente (edge/[[path]].ts:108-115). O cenário principal do achado, porém, está errado. Frequência, Horário e Ocorrências não baixam no toque. PortalPagesV3 monta todos os painéis ao mesmo tempo (portal-pages-v3.tsx:380-395), e o próprio comentário em student-shell-v1.tsx:27-29 diz que a página ligada começa a baixar assim que o Portal abre. Os casos reais são mais estreitos. O primeiro é o chunk de entrada (StudentAuthenticationV1, app.tsx:32-36), que um aluno já autenticado ao abrir nunca baixou: ele só é pedido depois de Sair, de sessão perdida ou de onAuthenticationLost (app.tsx:268-287). O segundo é uma página ligada depois pelo ADM (showFrequency/showSchedule/showIncidents mudando num refresh). Como existe o botão 'Recarregar página' e o cenário é mais raro, a severidade cai para baixa. O keepalive procede: o POST sai num microtask (diagnostics-v1.ts:18-20), e uma recarga cancela fetch sem keepalive. O teste existente usa toMatchObject (student-diagnostics-v1.test.tsx:37-41), então acrescentar keepalive não o quebra. O import em src/shared/live-data é permitido no bundle do aluno (build/browser-boundary-v1.ts:9-15).

</details>

---

### BUG-112 · BAIXA · Simulador de toque do preview quebra no Safari/Firefox de desktop e deixa a seleção de texto travada

| Campo | Valor |
|---|---|
| Local | [`src/student-portal/preview-mouse-swipe-v1.ts:12-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/preview-mouse-swipe-v1.ts#L12-L28) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C45 |
| Outros locais | [`src/student-portal/ui-preview-main.tsx:2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/ui-preview-main.tsx#L2) |

**Evidência**

`````ts
preview-mouse-swipe-v1.ts:12-14:
  const send = (type: string, x: number, y: number) => {
    if (!target) return;
    const touch = new Touch({ identifier: IDENTIFIER, target, clientX: x, clientY: y });
:24-28:
  const lift = (x: number, y: number) => {
    send('touchend', x, y);
    target = null;
    document.body.style.userSelect = '';
  };
:34: target = event.target;  (antes de send, linha 38)
:50-52: moved = true; document.body.style.userSelect = 'none'; send('touchmove', ...);
`````

**Problema**

O Safari de macOS não expõe os construtores Touch e TouchEvent, e o Firefox de desktop sem tela de toque também não. Nesses navegadores, `new Touch(...)` lança ReferenceError a cada mousedown. Como `target` já foi atribuído (linha 34), o mousemove seguinte, ao passar de 4 px, aplica `userSelect = 'none'` (linha 51) e lança de novo. No mouseup, `lift` lança antes de executar `target = null` e de restaurar o userSelect. A partir daí, a seleção de texto fica desativada na página inteira, e todo mousemove com o botão solto entra em `lift` (linha 43-44) e gera outro erro no console. O efeito se limita ao preview local (ui-preview.html só existe no dev server, e a demo pública não importa este arquivo), mas impede a revisão visual nesses navegadores.

**Correção necessária (passo a passo, linha a linha)**

1) src/student-portal/preview-mouse-swipe-v1.ts — só registre os listeners quando o navegador puder criar toques. No topo, depois das constantes:
   const TOUCH_SUPPORTED = typeof Touch === 'function' && typeof TouchEvent === 'function';
   e na linha 32:
   ANTES:  if (event.button !== 0 || (event.target as Element).closest('details, input, select, textarea'))
   DEPOIS: if (!TOUCH_SUPPORTED || event.button !== 0 || (event.target as Element).closest('details, input, select, textarea'))
2) Como defesa adicional, faça `lift` limpar o estado mesmo se o envio falhar:
   ANTES:  send('touchend', x, y); target = null; document.body.style.userSelect = '';
   DEPOIS: try { send('touchend', x, y); } finally { target = null; document.body.style.userSelect = ''; }
3) Nenhum outro arquivo importa este módulo (só ui-preview-main.tsx:2).
4) Validação: npm run dev:student-portal e abrir /ui-preview.html no Safari: o console fica sem ReferenceError, a seleção de texto continua funcionando depois de arrastar, e no Chrome o arraste continua simulando swipe.

**Ganho**

O preview passa a funcionar em todos os navegadores de desktop, sem travar a seleção nem inundar o console de erros.

**Risco / cuidados da correção**

Muito baixo: arquivo usado só no preview local.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado em src/student-portal/preview-mouse-swipe-v1.ts. O Safari de macOS não expõe Touch nem TouchEvent, e o Firefox de desktop sem tela de toque também não. Nesses navegadores, `new Touch(...)` (linha 14) lança ReferenceError. `target` é atribuído na linha 34, antes do send da linha 38. O mousemove arrastado aplica `userSelect = 'none'` (linha 51) antes de lançar na linha 52. `lift` (linhas 24-28) lança no send antes de executar `target = null` e de restaurar o userSelect, então o estado fica preso, e todo mousemove com o botão solto entra em lift (linhas 43-44) e gera outro erro. O arquivo só é importado por src/student-portal/ui-preview-main.tsx:2. O ui-preview.html existe apenas em src/student-portal/ e não é importado pela demo pública (src/public-portal-demo/main.tsx). A correção (guarda TOUCH_SUPPORTED mais try/finally em lift) é mínima e correta. A severidade baixa é justa: afeta só o preview local, mas no uso normal desses navegadores, sem exigir entrada inválida.

</details>

---

### BUG-113 · BAIXA · CSS global fora de @layer anula os utilitários Tailwind dos mesmos elementos (min-h-svh vira 100vh; borda do login ignorada)

| Campo | Valor |
|---|---|
| Local | [`src/styles.css:110-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L110-L122) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | C24 |
| Outros locais | [`src/App.tsx:133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L133)<br>[`src/App.tsx:146-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L146-L147)<br>[`src/App.tsx:245`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L245)<br>[`src/App.tsx:284`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L284)<br>[`src/App.tsx:493`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L493)<br>[`src/App.tsx:657`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L657) |

**Evidência**

`````css
4   @layer theme, base, components, utilities;
70  body { ... min-height: 100vh; ...}
78  #root { min-height: 100vh; }
110 .platform-shell {
111   position: relative;
112   min-height: 100vh;
116 .login-stage,
117 .platform-card-surface {
118   border: 1px solid rgb(255 255 255 / 0.9);
119   border-radius: var(--radius-3xl);

App.tsx:133 className="platform-shell grid min-h-svh place-items-center p-6"
App.tsx:146/245/284/657 "platform-shell grid min-h-svh ..."; 493 "platform-shell platform-shell--v2 min-h-svh"
App.tsx:147 "login-stage grid ... rounded-3xl border border-border/70 ..."
`````

**Problema**

No Tailwind v4 os utilitários ficam em `@layer utilities` (a ordem está declarada na linha 4), e as regras próprias de styles.css estão fora de camada. Declarações sem camada vencem as de qualquer camada, seja qual for a especificidade. Com isso, todas as seis telas que usam `platform-shell` (verificação de sessão, entrada, erro de entrada, acesso restrito, erro de acesso e o shell em telas ≤900px) ficam com min-height 100vh em vez do 100svh pedido no markup. No celular, com a barra do navegador visível, o card da entrada fica deslocado para baixo e aparece rolagem vertical sem conteúdo. body/#root (73 e 79) repetem o 100vh. O mesmo vale para `.login-stage`: o `border border-border/70` da linha 147 nunca se aplica (a borda branca da linha 118 prevalece), e `rounded-3xl` repete o border-radius da linha 119.

**Correção necessária (passo a passo, linha a linha)**

1) src/styles.css:112: apague `min-height: 100vh;` de `.platform-shell`. Todos os usos já têm `min-h-svh`, e em ≥901px `.platform-shell--v2` (1332-1334) continua definindo `min-height: 0; height: 100svh`.
2) src/styles.css:73 e 79: `min-height: 100vh` → `min-height: 100svh` (ou apague em #root, que não precisa disso).
3) src/App.tsx:147: tire `border border-border/70` (e `rounded-3xl`, que repete a regra 116-122), para que o markup mostre o que de fato é aplicado. A alternativa é mover a borda para o utilitário e apagar as linhas 118-119, mas aí o visual muda.
4) Em tests/ui-hardening.test.ts:65-73 confira as expectativas de texto de styles.css: nenhuma cita 100vh.
5) Validação: no preview do ADM (adm-preview.html), emulando um celular de 375×667 com a barra do navegador visível, a tela de entrada não deve ter rolagem vertical e o card deve ficar centralizado. Em seguida, `npm run verify`.

**Ganho**

As telas de entrada e de erro passam a caber na área visível do celular, e o markup deixa de declarar estilos que nunca valem.

**Risco / cuidados da correção**

Baixo. Afeta só a altura mínima em telas com barra dinâmica.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei. styles.css:4 declara `@layer theme, base, components, utilities`, e o Tailwind v4 põe os utilitários em `utilities`. As regras `.platform-shell { min-height: 100vh }` (110-114), `.login-stage { border: …; border-radius: … }` (116-122) e body/#root (70-80) estão fora de camada, e uma declaração normal sem camada vence qualquer declaração em camada. Por isso `min-h-svh` (App.tsx:133, 146, 245, 284, 493, 657) e `border border-border/70` (147) nunca se aplicam. Em ≥901px, `.platform-shell--v2` define `height: 100svh; min-height: 0` (1331-1334), o que confirma o efeito só nas telas de entrada/erro e no shell do celular. A correção é coerente (ela também troca o body, senão o 100vh continuaria vindo dele) e nenhum teste exige 100vh (tests/ui-hardening.test.ts:61-70).

</details>

---

### BUG-114 · BAIXA · Teste de webhook da prévia informa 'recusado' quando só a exclusão falhou e deixa assinatura órfã por 1 hora

| Campo | Valor |
|---|---|
| Local | [`workers/notas-onedrive-sync/index.ts:226-240`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L226-L240) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C45 |
| Outros locais | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:220-224`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L220-L224)<br>[`workers/notas-onedrive-sync/index.ts:283-285`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L283-L285) |

**Evidência**

`````ts
index.ts:228-239:
  try {
    const subscription = await graphCreateDriveSubscriptionV1(env, { driveId, notificationUrl: ..., clientState: env.NOTAS_SYNC_CLIENT_STATE, expiresAt: new Date(Date.now() + 60 * 60 * 1000) });
    await graphDeleteSubscriptionV1(env, subscription.id);
    return true;
  } catch {
    return false;
  }
src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:222: if (accepted === false) return 'recusado — a pasta será conferida a cada minuto';
`````

**Problema**

Criação e exclusão ficam no mesmo try. Se a Graph aceitar a assinatura (o handshake funcionou) e o DELETE falhar por 429, 5xx ou timeout, a função devolve false. O painel então diz ao operador que o aviso da Graph foi 'recusado', quando ele foi aceito. Além disso, a assinatura de teste continua ativa por até 60 minutos sobre a raiz do drive, com o clientState real. Nesse período ela gera notificações duplicadas que acordam o coordenador (handleNotificationV1, index.ts:210-215), sem nenhum log dessa assinatura órfã.

**Correção necessária (passo a passo, linha a linha)**

1) workers/notas-onedrive-sync/index.ts:228-239 — separe as duas etapas:
   ANTES: (bloco try/catch único acima)
   DEPOIS:
   let subscriptionId: string;
   try {
     subscriptionId = (await graphCreateDriveSubscriptionV1(env, { driveId, notificationUrl: notificationUrlV1(env.NOTAS_SYNC_PUBLIC_URL, NOTIFICATION_PATH), clientState: env.NOTAS_SYNC_CLIENT_STATE, expiresAt: new Date(Date.now() + 60 * 60 * 1000) })).id;
   } catch {
     return false;
   }
   await graphDeleteSubscriptionV1(env, subscriptionId).catch((cause: unknown) =>
     console.error(JSON.stringify({ event: 'notas-sync-webhook-test-delete-failed', error: String(cause).slice(0, 200) })),
   );
   return true;
2) Não há outros chamadores: webhookAcceptedV1 só é usada em index.ts:284.
3) Teste: em tests/gradebook/onedrive-sync/notas-sync-worker-v1.test.ts, chame handleAdminV1 com { action: 'preview', folderId: 'x', testWebhook: true } e um fetch simulado com vi.stubGlobal: POST /subscriptions → 201 e DELETE → 500. Espere preview.webhook.accepted === true e um console.error com 'notas-sync-webhook-test-delete-failed'.
4) Validação: npx vitest run nesse arquivo.

**Ganho**

O painel deixa de mostrar 'recusado' em falso, e uma assinatura órfã deixa rastro em log em vez de passar despercebida.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado em workers/notas-onedrive-sync/index.ts:226-240: criação e exclusão ficam no mesmo try, e qualquer falha devolve false. Em server/graph/request-policy-v1.ts:85-93, um DELETE com 5xx lança GraphError na hora, sem retentativa (só GET reenvia em 5xx), e uma falha de transporte num DELETE vira GraphError(503). Então a falha só da exclusão é plausível, ainda que rara. O painel traduz false como 'recusado — a pasta será conferida a cada minuto' (src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:222), o que seria falso nesse caso. A assinatura de teste fica ativa por até 60 minutos com o clientState real, e as notificações dela passam pela validação e chamam coordinator.notify() (index.ts:210-215). O impacto é pequeno, porque notify() agrupa as notificações (sync-coordinator-v1.ts:373-377). Mesmo assim, o rótulo errado e a falta de rastro são reais. webhookAcceptedV1 só é usada em index.ts:284. A correção proposta, que separa as etapas, mantém true depois da criação e registra a falha do DELETE, é correta e segura. A severidade baixa é justa.

</details>

---

### BUG-115 · BAIXA · Erros do painel do OneDrive (pastas, prévia, status, comandos) viram 'unavailable' sem log em nenhum dos dois lados

| Campo | Valor |
|---|---|
| Local | [`workers/notas-onedrive-sync/index.ts:337-339`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L337-L339) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C45 |
| Outros locais | [`server/gradebook/http/onedrive-sync-routes-v1.ts:81-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/onedrive-sync-routes-v1.ts#L81-L83)<br>[`workers/notas-onedrive-sync/index.ts:519-526`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L519-L526) |

**Evidência**

`````ts
workers/notas-onedrive-sync/index.ts:337-339:
  } catch {
    return { contractVersion: version, state: 'unavailable' };
  }
server/gradebook/http/onedrive-sync-routes-v1.ts:81-83 (o chamador no Pages):
  } catch {
    return failure('unavailable', 503);
  }
Para comparação, o mesmo Worker registra a falha do agendamento do Portal (index.ts:519-526): console.error(JSON.stringify({ event: 'notas-sync-portal-scheduled-failed', error: String(cause).slice(0, 200) })). wrangler.notas-onedrive-sync.jsonc já tem observability.logs habilitado.
`````

**Problema**

Tudo o que falha em handleAdminV1 é descartado sem rastro: o GraphError das ações 'folders' e 'preview' (403 por falta de permissão no site, 404 de pasta removida, 429 de throttling), o erro de paginação 'Graph folder pagination capacity exceeded' (graph-drive-v1.ts:115), a falta do binding ('notas-sync-coordinator-binding-missing', index.ts:108) e qualquer exceção do coordenador em status() ou control(). O painel recebe só 'unavailable'/503. A rota do Pages também engole a exceção, então não sobra nenhuma linha nos Workers Logs para separar permissão, limite da Graph e defeito. O operador não tem como diagnosticar sem reproduzir com depuração.

**Correção necessária (passo a passo, linha a linha)**

1) workers/notas-onedrive-sync/index.ts:337-339 — registre a causa sem dados pessoais, no mesmo formato dos outros eventos do Worker. A mensagem de GraphError é 'Graph request failed (status)' (server/graph/request-policy-v1.ts:17) e não leva nomes:
   ANTES:
   } catch {
     return { contractVersion: version, state: 'unavailable' };
   }
   DEPOIS:
   } catch (cause) {
     console.error(JSON.stringify({ event: 'notas-sync-admin-failed', action: request.action, error: String(cause).slice(0, 200) }));
     return { contractVersion: version, state: 'unavailable' };
   }
   (`request` já existe na linha 299, antes do try.)
2) Não é preciso mexer em onedrive-sync-routes-v1.ts:81-83: com o log no Worker, a causa fica registrada onde ela acontece. Se quiser, registre ali apenas a falha do próprio binding (event: 'notas-sync-binding-failed').
3) Teste: em tests/gradebook/onedrive-sync/notas-sync-worker-v1.test.ts, no caso existente 'admin entry: a coordinator failure is reported as unavailable' (linhas 169-175), acrescente const error = vi.spyOn(console, 'error').mockImplementation(() => {}); e expect(error).toHaveBeenCalledWith(expect.stringContaining('notas-sync-admin-failed')).
4) Validação: npx vitest run tests/gradebook/onedrive-sync/notas-sync-worker-v1.test.ts. Depois do deploy, abra no painel uma pasta sem permissão e confira o evento nos Workers Logs.

**Ganho**

As falhas do painel do OneDrive passam a ser diagnosticáveis em produção (status da Graph e ação envolvida), sem expor PII e sem custo relevante.

**Risco / cuidados da correção**

Muito baixo: só acrescenta uma linha de log.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no código. workers/notas-onedrive-sync/index.ts:337-339 tem `} catch { return { contractVersion: version, state: 'unavailable' }; }` sem log nenhum, e server/gradebook/http/onedrive-sync-routes-v1.ts:81-83 também engole a exceção (`catch { return failure('unavailable', 503); }`). O Worker já registra outros eventos com console.error/JSON (linhas 495 e 520), e wrangler.notas-onedrive-sync.jsonc:20-23 tem observability.logs habilitado. As mensagens possíveis não contêm dados pessoais: GraphError usa `Graph request failed (${status})` (server/graph/request-policy-v1.ts:16), a paginação lança 'Graph folder pagination capacity exceeded', o binding ausente lança 'notas-sync-coordinator-binding-missing' e o coordenador usa códigos como 'notas-sync-reader-http-N'. O teste citado existe em tests/gradebook/onedrive-sync/notas-sync-worker-v1.test.ts:169-175. A correção é uma linha, segura e completa, e a severidade baixa é justa.

</details>

---

### BUG-116 · INFO · O limite de tamanho do valor de preferência diverge entre o contrato (2048 unidades UTF-16) e o CHECK do banco (4096 bytes do texto jsonb)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/settings/view-preferences-v1.ts:54-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/view-preferences-v1.ts#L54-L62) |
| Categoria | logica |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C11 |
| Outros locais | [`shared/gradebook-contracts/settings/view-preferences-v1.ts:9-21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/settings/view-preferences-v1.ts#L9-L21)<br>[`migrations/admin-preferences/0001_view_preferences_v1.sql:20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/admin-preferences/0001_view_preferences_v1.sql#L20) |

**Evidência**

`````ts
view-preferences-v1.ts:55-62 grava todas as chaves numa única instrução: `INSERT INTO admin_preferences.view_state_v1 (actor_id, view_key, view_value) SELECT $1::uuid, entry.key, entry.value FROM jsonb_each($2::jsonb) AS entry ON CONFLICT ...`.
O contrato, em shared/gradebook-contracts/settings/view-preferences-v1.ts:9 e 16-21, define `VIEW_PREFERENCE_MAX_VALUE_CHARS_V1 = 2048` e `JSON.stringify(value).length <= VIEW_PREFERENCE_MAX_VALUE_CHARS_V1`, contando unidades UTF-16.
A migration migrations/admin-preferences/0001_view_preferences_v1.sql:20 define `view_value jsonb NOT NULL CHECK (octet_length(view_value::text) <= 4096)`, contando bytes UTF-8 do texto jsonb, que ainda insere espaço após ':' e ','.
`````

**Problema**

O contrato aceita um valor se `JSON.stringify(value).length <= 2048` (shared/gradebook-contracts/settings/view-preferences-v1.ts:9 e 16-21), contando unidades UTF-16. O cliente usa a mesma conta em src/shared/ui/session-view-v1.ts:81. A tabela exige `octet_length(view_value::text) <= 4096` (migrations/admin-preferences/0001_view_preferences_v1.sql:20), contando bytes UTF-8 do texto jsonb. Para conteúdo ASCII o limite do banco nunca é atingido: o jsonb acrescenta espaço após ':' e ',', no máximo cerca de 1,5×, o que dá até uns 3072 bytes. Mas uma string com mais de cerca de 1366 caracteres de 3 bytes (por exemplo '€') passa no zod e viola o CHECK. Como o INSERT grava todas as chaves numa única instrução (view-preferences-v1.ts:55-62), uma chave fora do limite faria o PUT inteiro falhar com 'unavailable' (linhas 78-80). Hoje nenhuma tela produz esse caso, porque só são gravados identificadores: filtros com ids e enums (use-relational-performance-v2.ts:35-43), perspectiva e seleção (relational-performance-page-v2.tsx:529), turma do Conselho (use-relational-council-v3.ts:227) e o endereço restrito a ASCII (session-view-v1.ts:21). Só uma requisição forjada pelo próprio usuário chegaria lá, prejudicando apenas as preferências dele. É uma divergência de contrato, sem impacto atual.

**Correção necessária (passo a passo, linha a linha)**

Fazer só junto de uma futura issue [BN][CONTRATO] sobre preferências, porque não há impacto atual. Em shared/gradebook-contracts/settings/view-preferences-v1.ts:18, medir bytes em vez de unidades UTF-16. ANTES: `return JSON.stringify(value).length <= VIEW_PREFERENCE_MAX_VALUE_CHARS_V1;`. DEPOIS: `return new TextEncoder().encode(JSON.stringify(value)).length <= VIEW_PREFERENCE_MAX_VALUE_CHARS_V1;`. Com 2048 bytes e o acréscimo de espaços do jsonb (no máximo cerca de 1,5×), o texto fica abaixo de 4096 bytes. Aplicar a mesma medida no cliente, em src/shared/ui/session-view-v1.ts:81 (`text.length > …` passa a `new TextEncoder().encode(text).length > …`), para que ele não envie o que o servidor recusa. Não é preciso migration. Validar com tests/gradebook/settings/view-preferences-v1.test.ts, acrescentando um caso com cerca de 1400 caracteres multibyte que deve virar 'invalid-request' em vez de 'unavailable', e com `npm run verify`.

**Ganho**

O cliente, o servidor e o banco passam a recusar exatamente os mesmos valores, e um valor grande deixa de derrubar o salvamento das outras visões.

**Risco / cuidados da correção**

Baixo; exige issue de contrato.

<details><summary>Notas da verificação</summary>

Verificador: A divergência existe. O contrato conta unidades UTF-16 de JSON.stringify (shared/…/view-preferences-v1.ts:9 e 18), e a migration conta bytes UTF-8 do texto jsonb (migrations/admin-preferences/0001_view_preferences_v1.sql:20). Um valor com mais de cerca de 1366 caracteres de 3 bytes passa no zod e viola o CHECK. Em ASCII não há risco: mesmo com os espaços que o jsonb acrescenta (no máximo cerca de 1,5×), 2048 caracteres ficam abaixo de 4096 bytes. O cenário de exemplo, porém, não existe: nenhuma tela grava texto livre. Os únicos valores gravados são identificadores (session-view-v1.ts:1-6 e 71-88; filtros com ids e enums em use-relational-performance-v2.ts:35-43; perspectiva e seleção em relational-performance-page-v2.tsx:529; turma do Conselho em use-relational-council-v3.ts:227; endereço restrito por ADDRESS_PATTERN_V1). Só um PUT forjado à mão provocaria a falha, e ela afetaria apenas as preferências do próprio autor. A severidade info se mantém, com o impacto corrigido.

</details>

---

### BUG-117 · INFO · Leituras de Frequência ('status', 'monthly-summary') são contadas na cota de escrita do Centro

| Campo | Valor |
|---|---|
| Local | [`server/http/admin-rate-limit-v1.ts:58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L58) |
| Categoria | logica |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`shared/attendance-contracts/frequency-v2.ts:252-254`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L252-L254)<br>[`shared/attendance-contracts/frequency-v2.ts:487-494`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L487-L494)<br>[`src/features/gradebook/import/frequency-client-v2.ts:183-191`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/frequency-client-v2.ts#L183-L191)<br>[`wrangler.student-portal.jsonc:66-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal.jsonc#L66-L68) |

**Evidência**

`````ts
admin-rate-limit-v1.ts:58: `'/api/gradebook/frequency/v2': { methods: ['POST'], operation: 'write' },` sem `bodyBytes`, então o payload nunca é inspecionado e `classifyAdminOperationV1` (129-160) devolve sempre 'write'. O contrato tem leituras `z.object({ operation: z.literal('status'), ...read })` e `monthly-summary` com `...read` (shared/attendance-contracts/frequency-v2.ts:253 e 487-494). O cliente chama `status` em src/features/gradebook/import/frequency-client-v2.ts:189-191. Cotas: `PORTAL_ADMIN_WRITE` 120/min contra `PORTAL_ADMIN_READ` 600/min (wrangler.student-portal.jsonc:66-68).
`````

**Problema**

Cada consulta de estado ou resumo mensal da frequência consome a cota de escrita (5× menor) do administrador, a mesma usada por gravações do Banco e do Portal. O impacto atual é pequeno (leituras sob demanda), mas a classificação está errada e fica inconsistente com as outras rotas mistas, que separam leitura de escrita.

**Correção necessária (passo a passo, linha a linha)**

1) admin-rate-limit-v1.ts:58 → `'/api/gradebook/frequency/v2': { methods: ['POST'], operation: 'write', bodyBytes: 4096, upload: true },`. Com `upload: true`, só corpos pequenos com Content-Length são inspecionados; os envios grandes (limite de 16 MiB em FREQUENCY_BODY_BYTES_V2) continuam 'write' sem leitura, como já ocorre com a reconciliação nas linhas 60-65.
2) Em `classifyAdminOperationV1`, antes da linha 159: `if (path === '/api/gradebook/frequency/v2' && ['status', 'monthly-summary'].includes(String(operation))) return 'read';`.
3) Teste em tests/admin-rate-limit-v1.test.ts: `classifyAdminOperationV1('/api/gradebook/frequency/v2','POST',{operation:'status'})` deve dar 'read', e com 'set-paused' deve dar 'write'.
4) Validação: `npm run verify`.

**Ganho**

As leituras de frequência deixam de consumir a cota de escrita e a classificação fica coerente com as outras rotas mistas.

**Risco / cuidados da correção**

Baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. A entrada '/api/gradebook/frequency/v2' (admin-rate-limit-v1.ts:58) não tem `bodyBytes`, então `inspectsBodyV1` (122-127) nunca lê o corpo, e `classifyAdminOperationV1` cai na linha 159 com 'write'. O contrato tem as leituras 'status' (shared/attendance-contracts/frequency-v2.ts:253) e 'monthly-summary' (487-494). O painel chama `status` sob demanda (src/features/gradebook/import/frequency-panel-v2.tsx:698 → frequency-client-v2.ts:189-191). As cotas conferem: PORTAL_ADMIN_READ 600/min e PORTAL_ADMIN_WRITE 120/min (wrangler.student-portal.jsonc:66-68). A correção com `bodyBytes` + `upload: true` segue o padrão da reconciliação (linhas 60-65). Ela só inspeciona corpos pequenos com Content-Length via clone, e um JSON inválido sai no formato `{contractVersion:2,state:'invalid-request'}` já definido na linha 218. O impacto é pequeno, então a severidade info é adequada.

</details>

---

### BUG-118 · INFO · termClosingSummaryV1 não valida que o modo da mensagem bate com 'mode', ao contrário de termClosingV1

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/term-closing-v1.ts:73-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/term-closing-v1.ts#L73-L82) |
| Categoria | logica |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C24 |
| Outros locais | [`shared/student-portal-contracts/self-v1.ts:122-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/self-v1.ts#L122-L125)<br>[`server/student-portal/academic/term-closing-v1.ts:368-396`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L368-L396)<br>[`src/features/student-portal/workspace/term-closing-v1.tsx:154-170`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/term-closing-v1.tsx#L154-L170) |

**Evidência**

`````ts
64   .refine(
65     (value) =>
66       [value.conclusion, value.weight, value.strength, value.action].every(
67         (message) => !message || modeOfCodeV1(message.code) === value.mode,
68       ),
69     'Messages must match the closing mode',
...
74 export const termClosingSummaryV1 = z
75   .object({
76     period: z.enum(TERM_CLOSING_PERIODS_V1),
77     mode: z.enum(TERM_CLOSING_MODES_V1),
78     message: prefixed('summary'),
79     attentionSubjectIds: z.array(z.number().int().positive()).max(100),
80   })
81   .strict();
self-v1.ts:125 closingSummaries: z.array(termClosingSummaryV1).max(3).optional(),
`````

**Problema**

No fechamento por disciplina, o contrato garante que as mensagens 'progress.*' só aparecem com mode 'progress'. No resumo, não: {mode:'conclusion', message:{code:'progress.summary.all-good'}} passa na validação. O cliente (term-closing-v1.tsx:155 e 170) usaria o rótulo 'Relatório do Nº trimestre' com uma frase no presente ('Até agora...'). closingSummaries também não recusa períodos repetidos, ao contrário de closings (self-v1.ts:77) e endedPeriods (131). Hoje o servidor é coerente (server/student-portal/academic/term-closing-v1.ts:392 deriva o código do modo), então o risco é só de regressão futura passar sem ser detectada.

**Correção necessária (passo a passo, linha a linha)**

1) term-closing-v1.ts:81: acrescente `.refine((value) => modeOfCodeV1(value.message.code) === value.mode, 'Message must match the summary mode')`.
2) self-v1.ts:125: `z.array(termClosingSummaryV1).max(3).refine((v) => new Set(v.map((s) => s.period)).size === v.length, 'Duplicate summary').optional()`.
3) Como o contrato é compartilhado, abra uma issue de contrato própria. O servidor já cumpre a regra, então a mudança é compatível. Acrescente casos negativos em tests/student-portal/academic/term-closing-v1.test.ts e rode `npm run verify`.

**Ganho**

O contrato passa a proteger o resumo do mesmo modo que protege os fechamentos, e um erro de geração vira falha de validação em vez de texto incoerente no Boletim.

**Risco / cuidados da correção**

Muito baixo. O servidor atual já respeita a regra.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei. termClosingV1 tem o refine 'Messages must match the closing mode' (term-closing-v1.ts:64-70), e termClosingSummaryV1 (74-82) não tem. {mode:'conclusion', message:{code:'progress.summary.all-good'}} passa na validação, e o cliente rotularia 'Relatório do Nº trimestre' com uma frase no presente (term-closing-v1.tsx:155 e 170). closingSummaries (self-v1.ts:125) também não recusa períodos repetidos, ao contrário de closings (77) e endedPeriods (131). O servidor atual é coerente (server/student-portal/academic/term-closing-v1.ts:392 deriva o código do modo) e o demo também, então 'info' é a severidade certa. A correção é compatível: no Zod 4, `.refine` em objeto mantém o tipo, não há uso de .shape/.extend sobre termClosingSummaryV1 e modeOfCodeV1 está no mesmo arquivo.

</details>

---
