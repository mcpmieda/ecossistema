# Código morto, desnecessário e simplificações

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 311 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 11 · BAIXA: 295 · INFO: 5

Parte 3 de 4.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [ENX-154](04-codigo-morto-e-enxugamento-parte-3.md#enx-154--baixa--comandos-birth-write-e-birth-batch-seguem-no-contrato-mas-o-servidor-sempre-os-recusa) | BAIXA | Comandos 'birth-write' e 'birth-batch' seguem no contrato, mas o servidor sempre os recusa | [`shared/student-portal-contracts/admin-v1.ts:51-124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L51-L124) |
| [ENX-155](04-codigo-morto-e-enxugamento-parte-3.md#enx-155--baixa--contrato-adm-mantém-os-tombstones-birth-writebirth-batch-e-o-campo-savedbirth-sustentados-só-por-uma-fixture-de-453-linhas-em-tests) | BAIXA | Contrato ADM mantém os tombstones birth-write/birth-batch e o campo savedBirth, sustentados só por uma fixture de 453 linhas em tests/ | [`shared/student-portal-contracts/admin-v1.ts:107-124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L107-L124) |
| [ENX-156](04-codigo-morto-e-enxugamento-parte-3.md#enx-156--baixa--fixtures-sintéticas-de-teste-moram-em-shared-árvore-de-produção) | BAIXA | Fixtures sintéticas de teste moram em shared/ (árvore de produção) | [`shared/student-portal-contracts/fixtures-v1.ts:1-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/fixtures-v1.ts#L1-L52) |
| [ENX-157](04-codigo-morto-e-enxugamento-parte-3.md#enx-157--baixa--porta-portaltransactionv1-exige-métodos-que-a-produção-nunca-chama-um-deles-grava-em-tabela-legada-bloqueada-por-trigger) | BAIXA | Porta PortalTransactionV1 exige métodos que a produção nunca chama (um deles grava em tabela legada bloqueada por trigger) | [`shared/student-portal-contracts/ports-v1.ts:64-149`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/ports-v1.ts#L64-L149) |
| [ENX-158](04-codigo-morto-e-enxugamento-parte-3.md#enx-158--baixa--contrato-self-v1-mantém-closingsummary-singular-como-compatibilidade-redundante-com-closingsummaries) | BAIXA | Contrato self-v1 mantém closingSummary (singular) como compatibilidade, redundante com closingSummaries | [`shared/student-portal-contracts/self-v1.ts:122-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/self-v1.ts#L122-L132) |
| [ENX-159](04-codigo-morto-e-enxugamento-parte-3.md#enx-159--baixa--rendertermclosingmessagev1-capitalização-final-inalcançável-e-documentação-de-placeholders-e-rótulo-desatualizada) | BAIXA | renderTermClosingMessageV1: capitalização final inalcançável e documentação de placeholders e rótulo desatualizada | [`shared/student-portal-contracts/term-closing-v1.ts:108-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/term-closing-v1.ts#L108-L122) |
| [ENX-160](04-codigo-morto-e-enxugamento-parte-3.md#enx-160--baixa--predicado-de-frescor-e-validadores-de-objeto-exato-duplicados-entre-os-contratos-de-saúde-embora-já-exista-helper-compartilhado) | BAIXA | Predicado de frescor e validadores de objeto exato duplicados entre os contratos de saúde, embora já exista helper compartilhado | [`shared/system-health-v1.ts:45-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/system-health-v1.ts#L45-L165) |
| [ENX-161](04-codigo-morto-e-enxugamento-parte-3.md#enx-161--baixa--flag-constante-admin_automatic_reads_v1--false-mantém-morta-a-camada-automatic-das-leituras-ao-vivo-o-comentário-promete-sem-relógio-e-após-cada-escrita-o-que-não-se-confirma) | BAIXA | Flag constante ADMIN_AUTOMATIC_READS_V1 = false mantém morta a camada 'automatic' das leituras ao vivo; o comentário promete 'sem relógio' e 'após cada escrita', o que não se confirma | [`src/App.tsx:51-54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L51-L54) |
| [ENX-162](04-codigo-morto-e-enxugamento-parte-3.md#enx-162--baixa--loginexperience-prop-loading-sempre-false-ramo-de-carregamento-inalcançável) | BAIXA | LoginExperience: prop 'loading' sempre false, ramo de carregamento inalcançável | [`src/App.tsx:144-218`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L144-L218) |
| [ENX-163](04-codigo-morto-e-enxugamento-parte-3.md#enx-163--baixa--nome-da-marca-no-topo-nunca-é-visto-nem-lido-e-duplica-à-mão-o-nome-da-escola-divergindo-de-school_name_v1) | BAIXA | Nome da marca no topo nunca é visto nem lido, e duplica à mão o nome da escola, divergindo de SCHOOL_NAME_V1 | [`src/App.tsx:526-536`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L526-L536) |
| [ENX-164](04-codigo-morto-e-enxugamento-parte-3.md#enx-164--baixa--cell-meaning-v1-replica-à-mão-as-colunas-qualitativas-aaaj-que-já-existem-no-contrato-da-fonte) | BAIXA | cell-meaning-v1 replica à mão as colunas qualitativas AA–AJ que já existem no contrato da fonte | [`src/features/gradebook/audit-workspace/cell-meaning-v1.ts:6-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/audit-workspace/cell-meaning-v1.ts#L6-L23) |
| [ENX-165](04-codigo-morto-e-enxugamento-parte-3.md#enx-165--baixa--sessionstatesessionversion-das-turmas-do-conselho-são-calculados-no-servidor-e-mantidos-no-cliente-mas-nenhuma-tela-os-lê-tom-danger-e-css-mortos) | BAIXA | sessionState/sessionVersion das turmas do Conselho são calculados no servidor e mantidos no cliente, mas nenhuma tela os lê; tom 'danger' e CSS mortos | [`src/features/gradebook/council/use-relational-council-v3.ts:263-274`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/use-relational-council-v3.ts#L263-L274) |
| [ENX-166](04-codigo-morto-e-enxugamento-parte-3.md#enx-166--baixa--normalização-de-texto-e-chave-de-oferta-duplicadas-em-três-arquivos-do-importador) | BAIXA | Normalização de texto e chave de oferta duplicadas em três arquivos do importador | [`src/features/gradebook/import/audit-rules-v1.ts:59-129`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/audit-rules-v1.ts#L59-L129) |
| [ENX-167](04-codigo-morto-e-enxugamento-parte-3.md#enx-167--baixa--canonical-import-v9-verificação-repetida-parâmetros-padrão-nunca-usados-ramo-inalcançável-e-parse-de-número-como-texto-copiado-em-quatro-lugares) | BAIXA | canonical-import-v9: verificação repetida, parâmetros padrão nunca usados, ramo inalcançável e parse de 'número como texto' copiado em quatro lugares | [`src/features/gradebook/import/canonical-import-v9.ts:131-519`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L131-L519) |
| [ENX-168](04-codigo-morto-e-enxugamento-parte-3.md#enx-168--baixa--classificação-manual-official-zero-marker-nunca-é-produzida-ramo-morto-no-construtor-e-na-auditoria) | BAIXA | Classificação 'manual-official-zero-marker' nunca é produzida: ramo morto no construtor e na auditoria | [`src/features/gradebook/import/canonical-import-v9.ts:197-199`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L197-L199) |
| [ENX-169](04-codigo-morto-e-enxugamento-parte-3.md#enx-169--baixa--status-da-frequência-envia-ao-adm-a-cada-30-s-o-relatório-automático-com-nomes-de-alunos-que-o-painel-nunca-exibe) | BAIXA | Status da Frequência envia ao ADM, a cada 30 s, o relatório automático com nomes de alunos que o painel nunca exibe | [`src/features/gradebook/import/frequency-client-v2.ts:14-59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/frequency-client-v2.ts#L14-L59) |
| [ENX-170](04-codigo-morto-e-enxugamento-parte-3.md#enx-170--baixa--importworkbookbatch-calcula-failures-o-resumo-batch-e-onstageprogress-que-só-testes-e-um-benchmark-obsoleto-consomem) | BAIXA | importWorkbookBatch calcula `failures`, o resumo `batch` e `onStageProgress` que só testes e um benchmark obsoleto consomem | [`src/features/gradebook/import/import-batch.ts:85-296`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L85-L296) |
| [ENX-171](04-codigo-morto-e-enxugamento-parte-3.md#enx-171--baixa--countworkbookoperationalclassesv1-e-workbookclasscomponentsv1-existem-só-para-testes) | BAIXA | countWorkbookOperationalClassesV1 e workbookClassComponentsV1 existem só para testes | [`src/features/gradebook/import/import-batch.ts:105-145`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L105-L145) |
| [ENX-172](04-codigo-morto-e-enxugamento-parte-3.md#enx-172--baixa--nowmselapsedmsfailuremessage-copiados-em-quatro-arquivos-da-importação-com-fallback-inalcançável-para-datenow) | BAIXA | nowMs/elapsedMs/failureMessage copiados em quatro arquivos da importação, com fallback inalcançável para Date.now | [`src/features/gradebook/import/import-batch.ts:160-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L160-L172) |
| [ENX-173](04-codigo-morto-e-enxugamento-parte-3.md#enx-173--baixa--progressvalue-repete-em-ifelse-a-tabela-de-estágios-que-já-existe) | BAIXA | progressValue repete em if/else a tabela de estágios que já existe | [`src/features/gradebook/import/import-panel.tsx:32-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L32-L53) |
| [ENX-174](04-codigo-morto-e-enxugamento-parte-3.md#enx-174--baixa--avisos-da-relação-filtrados-duas-vezes-conjunto--checagem-no-componente) | BAIXA | Avisos da Relação filtrados duas vezes (conjunto + checagem no componente) | [`src/features/gradebook/import/import-panel.tsx:148-195`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L148-L195) |
| [ENX-175](04-codigo-morto-e-enxugamento-parte-3.md#enx-175--baixa--funções-exportadas-sem-consumidor-stagelabel-notecount-trimestersheets-recoverysheets-formatnoteofficial-zero-só-para-teste-e-checagem-de-trimestre-repetida) | BAIXA | Funções exportadas sem consumidor (stageLabel, noteCount, trimesterSheets, recoverySheets), formatNote/'official-zero' só para teste e checagem de trimestre repetida | [`src/features/gradebook/import/spreadsheet-recognizer.ts:457-988`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L457-L988) |
| [ENX-176](04-codigo-morto-e-enxugamento-parte-3.md#enx-176--baixa--reconhecedor-ainda-calcula-o-modelo-legado-notevalue-readnote-eligible-contadores-formulasofficialzeros-que-nenhum-código-de-produção-lê) | BAIXA | Reconhecedor ainda calcula o modelo legado NoteValue (readNote, eligible*, contadores formulas/officialZeros) que nenhum código de produção lê | [`src/features/gradebook/import/spreadsheet-recognizer.ts:594-623`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L594-L623) |
| [ENX-177](04-codigo-morto-e-enxugamento-parte-3.md#enx-177--baixa--resumo-do-reconhecimento-monta-classes-lista-de-abas-e-dimensões-que-só-testes-leem-e-workbook-reader-ainda-recria-as-abas-para-corrigir-essas-dimensões) | BAIXA | Resumo do reconhecimento monta classes, lista de abas e dimensões que só testes leem, e workbook-reader ainda recria as abas para corrigir essas dimensões | [`src/features/gradebook/import/spreadsheet-recognizer.ts:849-964`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L849-L964) |
| [ENX-178](04-codigo-morto-e-enxugamento-parte-3.md#enx-178--baixa--reportclasskeyv1-é-um-invólucro-de-reportclassreferencev1-com-ordem-de-argumentos-trocada) | BAIXA | reportClassKeyV1 é um invólucro de reportClassReferenceV1 com ordem de argumentos trocada | [`src/features/gradebook/import/student-report-reader-v1.ts:41-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-reader-v1.ts#L41-L43) |
| [ENX-179](04-codigo-morto-e-enxugamento-parte-3.md#enx-179--baixa--etapas-de-progresso-rostergradesrecoverycompacting-nunca-são-emitidas-a-barra-salta-de-35-para-95-e-fica-em-95100-durante-toda-a-gravação) | BAIXA | Etapas de progresso 'roster/grades/recovery/compacting' nunca são emitidas; a barra salta de 35% para 95% e fica em 95–100% durante toda a gravação | [`src/features/gradebook/import/use-import-batch.ts:59-67`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L59-L67) |
| [ENX-180](04-codigo-morto-e-enxugamento-parte-3.md#enx-180--baixa--funções-nowmselapsedms-e-failuremessage-copiadas-em-quatro-módulos-do-importador-com-fallback-desnecessário) | BAIXA | Funções nowMs/elapsedMs (e failureMessage) copiadas em quatro módulos do importador, com fallback desnecessário | [`src/features/gradebook/import/use-import-batch.ts:241-253`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L241-L253) |
| [ENX-181](04-codigo-morto-e-enxugamento-parte-3.md#enx-181--baixa--campo-de-tempo-canonicalrostersms-é-constante-0null-e-só-existe-por-compatibilidade-de-log-de-uma-etapa-já-removida) | BAIXA | Campo de tempo canonicalRostersMs é constante (0/null) e só existe por 'compatibilidade de log' de uma etapa já removida | [`src/features/gradebook/import/workbook-reader.ts:22-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-reader.ts#L22-L23) |
| [ENX-182](04-codigo-morto-e-enxugamento-parte-3.md#enx-182--baixa--lógica-e-marcação-duplicadas-na-página-do-onedrive-última-planilha-extensão-do-nome-listas-de-fontes-e-de-vínculos) | BAIXA | Lógica e marcação duplicadas na página do OneDrive ("última" planilha, extensão do nome, listas de fontes e de vínculos) | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:460-931`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L460-L931) |
| [ENX-183](04-codigo-morto-e-enxugamento-parte-3.md#enx-183--baixa--fallbacks-para-formatos-antigos-do-status-do-onedrive-e-rótulos-de-ações-já-removidas-código-morto) | BAIXA | Fallbacks para formatos antigos do status do OneDrive e rótulos de ações já removidas (código morto) | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:1063-1073`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L1063-L1073) |
| [ENX-184](04-codigo-morto-e-enxugamento-parte-3.md#enx-184--baixa--formatadores-numéricos-pt-br-duplicados-em-cinco-arquivos-de-desempenho-gradetext--analyticsgradev6-percent--analyticspercentv6) | BAIXA | Formatadores numéricos pt-BR duplicados em cinco arquivos de Desempenho (gradeText = analyticsGradeV6, percent = analyticsPercentV6) | [`src/features/gradebook/performance/analytics-format-v6.ts:1-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/analytics-format-v6.ts#L1-L17) |
| [ENX-185](04-codigo-morto-e-enxugamento-parte-3.md#enx-185--baixa--condição-não-fezzero-na-lente-de-instrumentos-repetida-três-vezes-na-matriz-do-painel-v3) | BAIXA | Condição "não fez/zero na lente de instrumentos" repetida três vezes na matriz do painel V3 | [`src/features/gradebook/performance/performance-analysis-panel-v3.tsx:34-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analysis-panel-v3.tsx#L34-L143) |
| [ENX-186](04-codigo-morto-e-enxugamento-parte-3.md#enx-186--baixa--três-clientes-http-praticamente-idênticos-para-apigradebookperformance-v2-v5-v6) | BAIXA | Três clientes HTTP praticamente idênticos para /api/gradebook/performance (v2, v5, v6) | [`src/features/gradebook/performance/performance-dashboard-client-v5.ts:10-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-client-v5.ts#L10-L42) |
| [ENX-187](04-codigo-morto-e-enxugamento-parte-3.md#enx-187--baixa--performance-learning-v1css-container-query-de-1080-px-anulada-por-outra-de-761-px-e-font-size-anulado) | BAIXA | performance-learning-v1.css: container query de 1080 px anulada por outra de 761 px e font-size anulado | [`src/features/gradebook/performance/performance-learning-v1.css:382-553`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-learning-v1.css#L382-L553) |
| [ENX-188](04-codigo-morto-e-enxugamento-parte-3.md#enx-188--baixa--detalhe-da-célula-fallback-legado-para-hasgrades-ausente-e-dois-predicados-divergentes-para-o-mesmo-tem-notas) | BAIXA | Detalhe da célula: fallback legado para hasGrades ausente e dois predicados divergentes para o mesmo 'tem notas' | [`src/features/gradebook/performance/performance-student-detail-v2.tsx:169-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-student-detail-v2.tsx#L169-L249) |
| [ENX-189](04-codigo-morto-e-enxugamento-parte-3.md#enx-189--baixa--regras-de-css-que-nunca-valem-performance-delta---before-com-contentnone-mt-1-cabeçalho-inexistente-dos-grupos-de-alunos-e-bordas-anuladas) | BAIXA | Regras de CSS que nunca valem: performance-delta--*, ::before com content:none, .mt-1, cabeçalho inexistente dos grupos de alunos e bordas anuladas | [`src/features/gradebook/performance/performance-v2.css:120-1140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L120-L1140) |
| [ENX-190](04-codigo-morto-e-enxugamento-parte-3.md#enx-190--baixa--atrasos-de-animação-com-segundo-valor-para-uma-animação-que-não-existe-mais-cerca-de-100-linhas-de-css-sem-efeito) | BAIXA | Atrasos de animação com segundo valor para uma animação que não existe mais (cerca de 100 linhas de CSS sem efeito) | [`src/features/gradebook/performance/performance-v2.css:1351-1453`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L1351-L1453) |
| [ENX-191](04-codigo-morto-e-enxugamento-parte-3.md#enx-191--baixa--cliente-pede-includerawsum-em-todo-cell-detail-mas-nenhuma-tela-usa-rawmilli-testes-garantem-que-a-soma-não-aparece) | BAIXA | Cliente pede includeRawSum em todo cell-detail, mas nenhuma tela usa rawMilli (testes garantem que a soma não aparece) | [`src/features/gradebook/performance/relational-performance-client-v2.ts:16-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/relational-performance-client-v2.ts#L16-L40) |
| [ENX-192](04-codigo-morto-e-enxugamento-parte-3.md#enx-192--baixa--três-clientes-de-desempenho-com-o-mesmo-transporte-copiado-fetch-401403-limite-de-2-mb-parse-e-prazo) | BAIXA | Três clientes de Desempenho com o mesmo transporte copiado (fetch, 401/403, limite de 2 MB, parse e prazo) | [`src/features/gradebook/performance/relational-performance-client-v2.ts:18-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/relational-performance-client-v2.ts#L18-L44) |
| [ENX-193](04-codigo-morto-e-enxugamento-parte-3.md#enx-193--baixa--mensagens-de-falha-do-desempenho-expõem-detalhe-interno-a-matriz-não-foi-truncada-o-recorte-precisa-ser-ampliado-no-sistema) | BAIXA | Mensagens de falha do Desempenho expõem detalhe interno ('A matriz não foi truncada; o recorte precisa ser ampliado no sistema') | [`src/features/gradebook/performance/relational-performance-page-v2.tsx:64-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/relational-performance-page-v2.tsx#L64-L76) |
| [ENX-194](04-codigo-morto-e-enxugamento-parte-3.md#enx-194--baixa--leitura-inicial-das-turmas-duplica-loadclassesrun-e-o-parser-dos-filtros-salvos-aparece-duas-vezes) | BAIXA | Leitura inicial das turmas duplica loadClasses/run e o parser dos filtros salvos aparece duas vezes | [`src/features/gradebook/performance/use-relational-performance-v2.ts:111-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/use-relational-performance-v2.ts#L111-L140) |
| [ENX-195](04-codigo-morto-e-enxugamento-parte-3.md#enx-195--baixa--editor-de-nomes-de-avaliação-duplica-a-normalização-do-rascunho-e-expõe-loadrefresh-idênticos) | BAIXA | Editor de nomes de avaliação duplica a normalização do rascunho e expõe load/refresh idênticos | [`src/features/gradebook/settings/assessment-names-editor-v1.ts:39-174`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/assessment-names-editor-v1.ts#L39-L174) |
| [ENX-196](04-codigo-morto-e-enxugamento-parte-3.md#enx-196--baixa--lista-de-qualidades-webp-092-086-08-repetida-em-quatro-pontos-do-cliente-além-do-schema-compartilhado) | BAIXA | Lista de qualidades WebP [0.92, 0.86, 0.8] repetida em quatro pontos do cliente além do schema compartilhado | [`src/features/student-photos/browser-v1.ts:201-220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/browser-v1.ts#L201-L220) |
| [ENX-197](04-codigo-morto-e-enxugamento-parte-3.md#enx-197--baixa--fallback-legado-de-photo-memory-para-servidor-sem-leitura-conjunta-404405-é-inalcançável-no-deploy-atômico-do-pages) | BAIXA | Fallback legado de photo-memory para 'servidor sem leitura conjunta' (404/405) é inalcançável no deploy atômico do Pages | [`src/features/student-photos/photo-memory-v1.ts:87-167`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/photo-memory-v1.ts#L87-L167) |
| [ENX-198](04-codigo-morto-e-enxugamento-parte-3.md#enx-198--baixa--urls-de-objeto-das-imagens-de-prévia-são-criadas-e-nunca-exibidas-resto-do-diálogo-de-confirmação-removido) | BAIXA | URLs de objeto das imagens de prévia são criadas e nunca exibidas (resto do diálogo de confirmação removido) | [`src/features/student-photos/student-photo-panel-v1.tsx:272-279`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-panel-v1.tsx#L272-L279) |
| [ENX-199](04-codigo-morto-e-enxugamento-parte-3.md#enx-199--baixa--diálogo-de-confirmação-e-bloco-de-falha-de-encerrar-conta-copiados-entre-accountclosev1-e-a-ficha) | BAIXA | Diálogo de confirmação e bloco de falha de 'Encerrar conta' copiados entre AccountCloseV1 e a ficha | [`src/features/student-portal-admin/accounts/account-close-v1.tsx:80-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-close-v1.tsx#L80-L132) |
| [ENX-200](04-codigo-morto-e-enxugamento-parte-3.md#enx-200--baixa--aba-notas-publicadas-slot-publication-da-ficha-nunca-é-fornecida-por-nenhum-chamador) | BAIXA | Aba 'Notas publicadas' (slot 'publication') da ficha nunca é fornecida por nenhum chamador | [`src/features/student-portal-admin/accounts/account-detail-v1.tsx:61-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L61-L91) |
| [ENX-201](04-codigo-morto-e-enxugamento-parte-3.md#enx-201--baixa--prop-describescope-é-encadeada-por-4-arquivos-mas-nenhum-chamador-a-fornece-código-morto) | BAIXA | Prop 'describeScope' é encadeada por 4 arquivos mas nenhum chamador a fornece (código morto) | [`src/features/student-portal-admin/accounts/account-detail-v1.tsx:78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L78) |
| [ENX-202](04-codigo-morto-e-enxugamento-parte-3.md#enx-202--baixa--validação-de-ids-repetidos-e-de-cursor-que-não-avança-duplicada-entre-createportalclasscatalogv2-e-readclassoptionsv1) | BAIXA | Validação de ids repetidos e de cursor que não avança duplicada entre createPortalClassCatalogV2 e readClassOptionsV1 | [`src/features/student-portal-admin/accounts/accounts-client-v2.ts:67-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/accounts-client-v2.ts#L67-L71) |
| [ENX-203](04-codigo-morto-e-enxugamento-parte-3.md#enx-203--baixa--formatador-de-data-e-hora-da-escola-recriado-em-accounts-values-v1-e-embrulho-redundante-when-em-automatic-report) | BAIXA | Formatador de data e hora da escola recriado em accounts-values-v1 e embrulho redundante 'when' em automatic-report | [`src/features/student-portal-admin/accounts/accounts-values-v1.ts:133-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/accounts-values-v1.ts#L133-L140) |
| [ENX-204](04-codigo-morto-e-enxugamento-parte-3.md#enx-204--baixa--css-morto-ou-sobrescrito-em-student-accounts-v1css-classe-inexistente-e-declarações-anuladas-por-regras-posteriores) | BAIXA | CSS morto ou sobrescrito em student-accounts-v1.css (classe inexistente e declarações anuladas por regras posteriores) | [`src/features/student-portal-admin/accounts/student-accounts-v1.css:49-419`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.css#L49-L419) |
| [ENX-205](04-codigo-morto-e-enxugamento-parte-3.md#enx-205--baixa--fallback-readclock-do-detalhe-de-auditoria-é-inalcançável-o-servidor-sempre-devolve-observedat) | BAIXA | Fallback readClock do detalhe de auditoria é inalcançável (o servidor sempre devolve observedAt) | [`src/features/student-portal-admin/audit/audit-detail-v1.ts:88-130`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/audit/audit-detail-v1.ts#L88-L130) |
| [ENX-206](04-codigo-morto-e-enxugamento-parte-3.md#enx-206--baixa--classqrv1-class-qr-v1tsx-é-inalcançável-em-produção-e-concentra-a-cobertura-de-qr-por-turma) | BAIXA | ClassQrV1 (class-qr-v1.tsx) é inalcançável em produção e concentra a cobertura de QR por turma | [`src/features/student-portal-admin/credentials/class-qr-v1.tsx:1-204`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/class-qr-v1.tsx#L1-L204) |
| [ENX-207](04-codigo-morto-e-enxugamento-parte-3.md#enx-207--baixa--constantes-de-layout-dos-pdfs-de-qr-sem-uso-qr_layout_v1gap-ou-sempre-zero-columngaprowgap) | BAIXA | Constantes de layout dos PDFs de QR sem uso (QR_LAYOUT_V1.gap) ou sempre zero (columnGap/rowGap) | [`src/features/student-portal-admin/credentials/qr-access-card-pdf-v1.ts:27-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-access-card-pdf-v1.ts#L27-L76) |
| [ENX-208](04-codigo-morto-e-enxugamento-parte-3.md#enx-208--baixa--limpeza-de-caracteres-de-controle-duplicada-entre-qr-filename-v1-e-qr-artifacts-v1) | BAIXA | Limpeza de caracteres de controle duplicada entre qr-filename-v1 e qr-artifacts-v1 | [`src/features/student-portal-admin/credentials/qr-filename-v1.ts:4-7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-filename-v1.ts#L4-L7) |
| [ENX-209](04-codigo-morto-e-enxugamento-parte-3.md#enx-209--baixa--createqroperationv1-expiração-automática-de-5-min-retainuntilclearfalse-e-cancelcancelled-só-existem-para-testes) | BAIXA | createQrOperationV1: expiração automática de 5 min (retainUntilClear=false) e cancel()/'cancelled' só existem para testes | [`src/features/student-portal-admin/credentials/qr-operation-v1.ts:96-340`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-operation-v1.ts#L96-L340) |
| [ENX-210](04-codigo-morto-e-enxugamento-parte-3.md#enx-210--baixa--operationsscopev1-é-um-render-prop-que-só-repassa-props-e-calcula-um-rótulo) | BAIXA | OperationsScopeV1 é um render-prop que só repassa props e calcula um rótulo | [`src/features/student-portal-admin/overview/operations-scope-v1.tsx:9-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/operations-scope-v1.tsx#L9-L29) |
| [ENX-211](04-codigo-morto-e-enxugamento-parte-3.md#enx-211--baixa--useoperationalreadv1-mantém-um-segundo-prazo-de-nova-tentativa-redundante-com-o-de-useaccountsreadv1) | BAIXA | useOperationalReadV1 mantém um segundo prazo de nova tentativa, redundante com o de useAccountsReadV1 | [`src/features/student-portal-admin/overview/operations-values-v1.ts:33-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/operations-values-v1.ts#L33-L63) |
| [ENX-212](04-codigo-morto-e-enxugamento-parte-3.md#enx-212--baixa--css-da-visão-geral-regras-base-de-pa-statpa-dashboard-sempre-sobrescritas-e-bloco-container-de-celular-que-nunca-se-aplica) | BAIXA | CSS da Visão geral: regras base de .pa-stat/.pa-dashboard sempre sobrescritas e bloco @container de celular que nunca se aplica | [`src/features/student-portal-admin/overview/student-operations-v1.css:103-343`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/student-operations-v1.css#L103-L343) |
| [ENX-213](04-codigo-morto-e-enxugamento-parte-3.md#enx-213--baixa--textos-de-interface-com-justificativas-técnicas-internas-contra-a-regra-846) | BAIXA | Textos de interface com justificativas técnicas internas, contra a regra #846 | [`src/features/student-portal-admin/overview/student-overview-v1.tsx:188-283`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/student-overview-v1.tsx#L188-L283) |
| [ENX-214](04-codigo-morto-e-enxugamento-parte-3.md#enx-214--baixa--publication-controller-repete-em-8-linhas-a-extração-de-erro-que-loaderrorv1-já-faz) | BAIXA | publication-controller repete em 8 linhas a extração de erro que loadErrorV1 já faz | [`src/features/student-portal-admin/publication/publication-controller-v1.ts:50-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/publication-controller-v1.ts#L50-L84) |
| [ENX-215](04-codigo-morto-e-enxugamento-parte-3.md#enx-215--baixa--css-de-publicação-media-query-de-640px-sempre-anulada-pela-de-950px-declarada-depois-e-regra-de-borda-duplicada) | BAIXA | CSS de publicação: media query de 640px sempre anulada pela de 950px declarada depois, e regra de borda duplicada | [`src/features/student-portal-admin/publication/student-publication-v1.css:111-190`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.css#L111-L190) |
| [ENX-216](04-codigo-morto-e-enxugamento-parte-3.md#enx-216--baixa--props-onopensettingsonopenhealth-e-texto-do-modo-incorporado-sem-periodextra-nunca-são-usados-em-studentpublicationv1) | BAIXA | Props onOpenSettings/onOpenHealth e texto do modo incorporado sem periodExtra nunca são usados em StudentPublicationV1 | [`src/features/student-portal-admin/publication/student-publication-v1.tsx:37-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L37-L38) |
| [ENX-217](04-codigo-morto-e-enxugamento-parte-3.md#enx-217--baixa--máquina-de-estado-de-comando-prepareexecuteretry-com-mesmos-bytes-duplicada-em-session-mutation-settings-mutation-e-customization-reset) | BAIXA | Máquina de estado de comando (prepare/execute/retry com mesmos bytes) duplicada em session-mutation, settings-mutation e customization-reset | [`src/features/student-portal-admin/sessions/session-mutation-v1.ts:13-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/session-mutation-v1.ts#L13-L84) |
| [ENX-218](04-codigo-morto-e-enxugamento-parte-3.md#enx-218--baixa--sessões-ramos-de-escopo-turma-e-revogação-de-todas-as-sessões-do-aluno-pela-linha-são-inalcançáveis) | BAIXA | Sessões: ramos de escopo 'turma' e revogação de 'todas as sessões do aluno' pela linha são inalcançáveis | [`src/features/student-portal-admin/sessions/student-sessions-v1.tsx:207-215`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/student-sessions-v1.tsx#L207-L215) |
| [ENX-219](04-codigo-morto-e-enxugamento-parte-3.md#enx-219--baixa--editor-do-campo-calendar-calendar-draft-v1ts-só-é-alcançável-pelo-modo-areaall-usado-apenas-em-testes) | BAIXA | Editor do campo 'calendar' (calendar-draft-v1.ts) só é alcançável pelo modo area='all', usado apenas em testes | [`src/features/student-portal-admin/settings/calendar-draft-v1.ts:1-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/calendar-draft-v1.ts#L1-L122) |
| [ENX-220](04-codigo-morto-e-enxugamento-parte-3.md#enx-220--baixa--rótulo-de-período-nº-trimestrerecuperação-n-reimplementado-em-4-lugares-com-uma-5ª-variante-divergente) | BAIXA | Rótulo de período ('Nº trimestre'/'Recuperação N') reimplementado em 4 lugares, com uma 5ª variante divergente | [`src/features/student-portal-admin/settings/customization-values-v1.tsx:25-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/customization-values-v1.tsx#L25-L26) |
| [ENX-221](04-codigo-morto-e-enxugamento-parte-3.md#enx-221--baixa--condicionais-aninhadas-que-cabem-em-uma-expressão-próxima-ação-rótulo-booleano-ícone-do-escopo) | BAIXA | Condicionais aninhadas que cabem em uma expressão (próxima ação, rótulo booleano, ícone do escopo) | [`src/features/student-portal-admin/settings/schedule-editor-v1.tsx:183-198`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/schedule-editor-v1.tsx#L183-L198) |
| [ENX-222](04-codigo-morto-e-enxugamento-parte-3.md#enx-222--baixa--limpezas-no-editor-do-calendário-daylabel-e-shortdate-idênticos-policyversion-nunca-lido-jsdoc-órfão-e-export-sem-consumidor) | BAIXA | Limpezas no editor do calendário: dayLabel e shortDate idênticos, policy.version nunca lido, JSDoc órfão e export sem consumidor | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:83-138`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L83-L138) |
| [ENX-223](04-codigo-morto-e-enxugamento-parte-3.md#enx-223--baixa--rótulos-de-período-e-de-opções-simnão-duplicados-em-vários-arquivos-com-textos-divergentes) | BAIXA | Rótulos de período e de opções sim/não duplicados em vários arquivos, com textos divergentes | [`src/features/student-portal-admin/settings/settings-editors-v1.tsx:37-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L37-L41) |
| [ENX-224](04-codigo-morto-e-enxugamento-parte-3.md#enx-224--baixa--área-general-carrega-e-faz-polling-das-políticas-da-escola-só-para-exibir-linkclosurev1) | BAIXA | Área 'general' carrega e faz polling das políticas da escola só para exibir LinkClosureV1 | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:803-811`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L803-L811) |
| [ENX-225](04-codigo-morto-e-enxugamento-parte-3.md#enx-225--baixa--efeito-de-canwrite-inalcançável-em-settingsscopev1-e-dispose-de-createsettingsmutationv1-usado-só-por-testes) | BAIXA | Efeito de canWrite inalcançável em SettingsScopeV1 e dispose() de createSettingsMutationV1 usado só por testes | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:943-948`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L943-L948) |
| [ENX-226](04-codigo-morto-e-enxugamento-parte-3.md#enx-226--baixa--panelcanwritev1-é-sempre-verdadeiro-os-ramos-somente-leitura-do-painel-e-da-conciliação-são-inalcançáveis-e-o-servidor-também-não-aplica-leitura-only) | BAIXA | panelCanWriteV1 é sempre verdadeiro: os ramos 'Somente leitura' do Painel e da Conciliação são inalcançáveis e o servidor também não aplica leitura-only | [`src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx:111-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx#L111-L121) |
| [ENX-227](04-codigo-morto-e-enxugamento-parte-3.md#enx-227--baixa--cliente-da-conciliação-duplica-o-transporte-do-portal-retry-after-json-init-e-o-mapa-estadohttp-do-servidor-com-ramo-not-authorized-inalcançável) | BAIXA | Cliente da Conciliação duplica o transporte do Portal (Retry-After, JSON, init) e o mapa estado→HTTP do servidor, com ramo 'not-authorized' inalcançável | [`src/features/student-portal-admin/shared/reconciliation-client-v1.ts:19-46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/reconciliation-client-v1.ts#L19-L46) |
| [ENX-228](04-codigo-morto-e-enxugamento-parte-3.md#enx-228--baixa--página-do-painel-repete-o-mesmo-bloco-erro-do-catálogo--somente-leitura--suspenseliverefresherrorboundary-em-dois-ramos-e-a-conciliação-o-copia-de-novo) | BAIXA | Página do Painel repete o mesmo bloco (erro do catálogo + 'Somente leitura' + Suspense/LiveRefresh/ErrorBoundary) em dois ramos, e a Conciliação o copia de novo | [`src/features/student-portal-admin/student-portal-admin-page.tsx:447-521`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L447-L521) |
| [ENX-229](04-codigo-morto-e-enxugamento-parte-3.md#enx-229--baixa--regras-css-mortas-pa-qr-controlsaria-busy-na-entrada-do-portal-e-regras-do-cabeçalho-do-adm-que-nunca-casam) | BAIXA | Regras CSS mortas: '.pa-qr-controls[aria-busy]' na entrada do Portal e regras do cabeçalho do ADM que nunca casam | [`src/features/student-portal/auth/student-auth-v1.css:417-425`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.css#L417-L425) |
| [ENX-230](04-codigo-morto-e-enxugamento-parte-3.md#enx-230--baixa--recuo-para-servidor-antigo-sem-renovação-no-canal-de-segurança-do-portal-é-compatibilidade-obsoleta-o-servidor-atual-sempre-oferece-renovação) | BAIXA | Recuo para servidor "antigo" sem renovação no canal de segurança do Portal é compatibilidade obsoleta: o servidor atual sempre oferece renovação | [`src/features/student-portal/auth/student-security-v1.ts:39-289`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-security-v1.ts#L39-L289) |
| [ENX-231](04-codigo-morto-e-enxugamento-parte-3.md#enx-231--baixa--atualização-em-segundo-plano-da-sessão-refreshtrue-preserve-pending-só-é-usada-por-testes) | BAIXA | Atualização "em segundo plano" da sessão (refresh(true), preserve, pending) só é usada por testes | [`src/features/student-portal/auth/student-session-v1.ts:22-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-session-v1.ts#L22-L148) |
| [ENX-232](04-codigo-morto-e-enxugamento-parte-3.md#enx-232--baixa--resposta-anual-da-frequência-transporta-e-valida-campos-que-o-portal-nunca-lê-a-rota-month-não-tem-consumidor-em-produção) | BAIXA | Resposta anual da Frequência transporta e valida campos que o Portal nunca lê; a rota ?month= não tem consumidor em produção | [`src/features/student-portal/frequency/client-v2.ts:87-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/frequency/client-v2.ts#L87-L160) |
| [ENX-233](04-codigo-morto-e-enxugamento-parte-3.md#enx-233--baixa--useidreplaceall--é-inócuo-no-react-192-ids-no-formato-_r_n_) | BAIXA | useId().replaceAll(':', '') é inócuo no React 19.2 (ids no formato _r_N_) | [`src/features/student-portal/grades/brilliant-seal-badge-v1.tsx:25-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/grades/brilliant-seal-badge-v1.tsx#L25-L28) |

## Achados

### ENX-154 · BAIXA · Comandos 'birth-write' e 'birth-batch' seguem no contrato, mas o servidor sempre os recusa

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/admin-v1.ts:51-124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L51-L124) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C23 |
| Outros locais | [`server/student-portal/admin/api-v1.ts:360-362`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L360-L362)<br>[`tests/student-portal/birth-year/legacy-birth-fixture-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/birth-year/legacy-birth-fixture-v1.ts) |

**Evidência**

`````ts
admin-v1.ts:55-68 birthWriteV1 (set/clear); :107-114 operation 'birth-write' com includeSavedBirth; :115-124 operation 'birth-batch'; :218-227 superRefine específico de birth-batch; :416-425 savedBirthV1; :574 savedBirth: savedBirthV1.optional().
server/student-portal/admin/api-v1.ts:360-362
  case 'birth-write':
  case 'birth-batch':
    return this.failure(context.requestId, 'invalid-request');
Grep em src/, functions/, workers/: nenhum cliente envia 'birth-write'/'birth-batch' nem lê savedBirth. O antigo serviço de escrita vive só em tests/student-portal/birth-year/legacy-birth-fixture-v1.ts.
`````

**Problema**

O contrato público do ADM do Portal anuncia duas operações de escrita do ano de nascimento (com validação, limite de 100 itens, deduplicação e recibo savedBirth) que nenhuma tela usa e que o servidor rejeita incondicionalmente. Isso mantém esquemas, superRefine e um campo de resposta mortos, induz a erro quem lê o contrato e obriga 14 arquivos de teste a manter fixtures de uma funcionalidade aposentada.

**Correção necessária (passo a passo, linha a linha)**

1) shared/student-portal-contracts/admin-v1.ts: remover birthWriteV1 (55-68), as variantes 'birth-write' (107-114) e 'birth-batch' (115-124) do discriminatedUnion, o bloco do superRefine das linhas 218-227, savedBirthV1 (413-425) e o campo savedBirth da resposta 'committed' (linha 574). Manter birthYearV1 (51-54), ainda usado pela resposta 'birth-years' (linha 471).
2) server/student-portal/admin/api-v1.ts:360-362: remover os dois cases (o union deixa de aceitar as operações e o safeParse já devolve invalid-request).
3) server/student-portal/composition/admin-rate-limit-v1.ts:54-58 não precisa de ajuste (não cita as operações).
4) Testes que referenciam os comandos e precisam ser adaptados ou removidos (Grep 'birth-write|birth-batch|savedBirth|birthWriteV1|savedBirthV1'): tests/student-portal/admin/admin-v1.test.ts, admin/birth-fast-ack-v1.postgres.ts, admin/operation-limit-v1.test.ts, auth/auth-service-v1.test.ts, birth-year/birth-year-service-v1.test.ts, birth-year/legacy-birth-fixture-v1.ts, contracts/contracts-v1.test.ts, load/birth-budget-v1.test.ts, load/harness-diagnostics-v1.test.ts, load/harness-scenarios-v1.ts, runtime/migrations.postgres.ts, smoke/composition.postgres.ts, smoke/legacy-seed-fixture-v1.ts, ui/birth-year/fixtures-v1.ts (e os .md de load/README que descrevem o fluxo).
5) Registrar a mudança de contrato em issue própria. Validar com npm run verify.

**Ganho**

Contrato menor e fiel ao comportamento real; remove ~60 linhas de esquema morto e fixtures de teste de uma funcionalidade aposentada.

**Risco / cuidados da correção**

Baixo: nenhum caminho de produção aceita as operações hoje; o risco é só a manutenção dos testes legados.

---

### ENX-155 · BAIXA · Contrato ADM mantém os tombstones birth-write/birth-batch e o campo savedBirth, sustentados só por uma fixture de 453 linhas em tests/

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/admin-v1.ts:107-124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L107-L124) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`server/student-portal/admin/api-v1.ts:360-362`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L360-L362)<br>[`tests/student-portal/admin/birth-fast-ack-v1.postgres.ts:86-212`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/birth-fast-ack-v1.postgres.ts#L86-L212)<br>[`tests/student-portal/admin/admin-v1.test.ts:553-583`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/admin-v1.test.ts#L553-L583)<br>[`tests/student-portal/admin/operation-limit-v1.test.ts:159`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/operation-limit-v1.test.ts#L159)<br>[`tests/student-portal/admin/README-read-v2.md:3`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/README-read-v2.md#L3)<br>[`tests/student-portal/birth-year/legacy-birth-fixture-v1.ts:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/birth-year/legacy-birth-fixture-v1.ts#L1)<br>[`tests/student-portal/birth-year/birth-year-service-v1.test.ts:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/birth-year/birth-year-service-v1.test.ts#L5) |

**Evidência**

`````ts
admin-v1.ts:107-124 ainda aceita `operation: z.literal('birth-write'), item: birthWriteV1, includeSavedBirth: z.literal(true).optional()` e `operation: z.literal('birth-batch') ... items: z.array(birthWriteV1)`; admin-v1.ts:218-227 tem superRefine só para birth-batch; admin-v1.ts:416-425 `export const savedBirthV1` e :574 `savedBirth: savedBirthV1.optional()` na resposta 'committed'. O servidor só rejeita: server/student-portal/admin/api-v1.ts:360-362 `case 'birth-write': case 'birth-batch': return this.failure(context.requestId, 'invalid-request');`. O único 'escritor' é de teste: tests/student-portal/birth-year/legacy-birth-fixture-v1.ts:1 `// Synthetic historical fixture only. Production has no manual birth writer.` (453 linhas). No lote: birth-fast-ack-v1.postgres.ts:86-88 `it('preserves acknowledgement and notification coverage for historical birth fixtures' ... await new BirthYearServiceV1(sql, cryptography, 1).write(READ_ACTOR_V2, input)`, :148-160 e :188-212 também chamam só `BirthYearServiceV1` (fixture); admin-v1.test.ts:553-583 envia birth-write/birth-batch para provar que são rejeitados; operation-limit-v1.test.ts:159 `expect(adminCommandOperationV1('birth-batch')).toBe('write')`; README-read-v2.md:3 ainda cita 'birth-batch' como V1 disponível.
`````

**Problema**

O contrato compartilhado continua aceitando `operation: z.literal('birth-write'), item: birthWriteV1, includeSavedBirth: z.literal(true).optional()` (admin-v1.ts:107-115) e `operation: z.literal('birth-batch') ... items: z.array(birthWriteV1)` (:116-124), com `birthWriteV1` (:55-68), um ramo próprio no superRefine (:218-227: `v.operation === 'birth-batch' && ...`), `savedBirthV1` (:413-425) e `savedBirth: savedBirthV1.optional()` na resposta 'committed' (:574). O servidor só rejeita: server/student-portal/admin/api-v1.ts:360-362 `case 'birth-write': case 'birth-batch': return this.failure(context.requestId, 'invalid-request');` e nenhum caminho de produção gera `savedBirth`. A documentação declara esses comandos como tombstones intencionais (docs/gradebook/CONTRACT_VERSION_MAP.md:5, docs/student-identity/RECONCILIATION_V1.md:80, docs/gradebook/DECISIONS.md:324), mas o tombstone no schema não acrescenta nada: sem as variantes, o parse em composition/admin-v1.ts:46-47 e api-v1.ts:293-294 também devolve 'invalid-request'. A única diferença hoje é negativa: o comando aposentado passa no parse e consome a cota 'write' em `limitAdminOperationV1` (composition/admin-v1.ts:48-52) antes de ser recusado. Para sustentar esses tipos, tests/student-portal/birth-year/legacy-birth-fixture-v1.ts (453 linhas, `// Synthetic historical fixture only. Production has no manual birth writer.`) reimplementa o serviço antigo, e tests/student-portal/birth-year/birth-year-service-v1.test.ts (412 linhas) testa essa reimplementação; em birth-fast-ack-v1.postgres.ts os testes de replay (:148-160) e de CAS concorrente (:188-212) provam apenas o comportamento da fixture. Correção em relação ao achado original: o teste :86-116 também cobre o trigger real do outbox para eventos 'birth-changed' (migrations/student-portal/0011_live_event_outbox_v1.sql:69), que a produção ainda emite pela reconciliação (0025_reconciliation_credentials_v1.sql); essa parte da cobertura é real e precisa ser preservada. Não há risco em produção, por isso a severidade é baixa.

**Correção necessária (passo a passo, linha a linha)**

1) Abrir issue [BN][CONTRATO] própria (AGENTS.md: contrato compartilhado não muda dentro de outra tarefa), registrando que a retirada das variantes mantém o resultado externo ('invalid-request') e só antecipa a recusa para antes da cota de escrita.
2) shared/student-portal-contracts/admin-v1.ts: remover `birthWriteV1` (:55-68); remover os dois objetos das linhas 107-124; no superRefine remover o bloco :218-227 (`if (v.operation === 'birth-batch' && (...)) ctx.addIssue(...)`); remover o comentário e `savedBirthV1` (:413-425) e, em :574, ANTES `version: versionV1, savedBirth: savedBirthV1.optional(),` → DEPOIS `version: versionV1,`. Manter `birthYearV1` (usado na leitura birth-years, :471).
3) server/student-portal/admin/api-v1.ts:360-362: apagar `case 'birth-write': case 'birth-batch': return this.failure(context.requestId, 'invalid-request');` (obrigatório, pois o TypeScript passa a acusar os literais).
4) tests/student-portal/admin/birth-fast-ack-v1.postgres.ts: reescrever :86-116 sem a fixture, inserindo `student_portal.audit_event` com kind 'birth-changed' diretamente (como já faz :161-187, mas com COMMIT) e conferindo as duas linhas `admin`/`student` em `live_event_outbox_v1`; apagar :148-160 e :188-212; manter :117-147 e admin-v1.test.ts:553-583 (continuam recebendo 'invalid-request', agora pelo parse). tests/student-portal/admin/operation-limit-v1.test.ts:159: ANTES `adminCommandOperationV1('birth-batch')` → DEPOIS `adminCommandOperationV1('block')`. tests/student-portal/contracts/contracts-v1.test.ts:343-415: trocar as asserções de aceitação de birth-write/birth-batch por `success === false` (ou apagar).
5) Trocar o uso da fixture como semeador de `account_access_data` (tabela ainda lida na transição, RECONCILIATION_V1.md:80) por INSERT direto, no padrão `seedRecovery` de admin-v1.test.ts:155-174, em: tests/student-portal/runtime/migrations.postgres.ts (:1560, :1615, :1768, :1888, :1913), tests/student-portal/ui/birth-year/fixtures-v1.ts (:69-119, remover os ramos que simulam os comandos), tests/student-portal/auth/auth-service-v1.test.ts:127, tests/student-portal/load/harness-scenarios-v1.ts:116, load/harness-diagnostics-v1.test.ts:108 e :226, load/birth-budget-v1.test.ts:85, smoke/composition.postgres.ts:207, smoke/legacy-seed-fixture-v1.ts:24. Depois apagar tests/student-portal/birth-year/legacy-birth-fixture-v1.ts e birth-year-service-v1.test.ts. Conferir com `grep -rn "legacy-birth-fixture-v1\|birth-write\|birth-batch\|savedBirth\|includeSavedBirth\|birthWriteV1" .` que nada resta.
6) Documentação: tests/student-portal/admin/README-read-v2.md:3 (remover 'birth-batch'), docs/student-portal/LIVE_DATA_V1.md:29 (remover o parágrafo de `includeSavedBirth`), docs/student-portal/ARCHITECTURE.md:87 (remover 'birth-batch→batch'), docs/gradebook/CONTRACT_VERSION_MAP.md:5 e docs/student-identity/RECONCILIATION_V1.md:80 (registrar a retirada dos tombstones); tests/student-portal/load/BUDGETS_V1.md:7 e MEASUREMENTS_V1.md:34 passam a ser medição histórica.
Validação: `npx tsc -b` em todos os tsconfig (acusa qualquer uso restante dos tipos removidos), `npx vitest run tests/student-portal` e `npm run test:student-portal-postgres` no CI.

**Ganho**

Remove ~900 linhas de teste que testam a si mesmas, um campo de resposta e dois comandos mortos do contrato público do ADM, e elimina cobertura ilusória.

**Risco / cuidados da correção**

Médio: toca contrato compartilhado e ~12 arquivos de teste que usam a fixture como semeador; nenhum cliente de produção envia esses comandos (grep em src/ não encontra).

<details><summary>Notas da verificação</summary>

Verificador: O problema existe (variantes, superRefine, savedBirthV1 e o case em api-v1.ts:360-362 conferidos; grep não encontra emissor de produção). Ajustes: (a) os comandos são tombstones documentados (CONTRACT_VERSION_MAP.md:5, RECONCILIATION_V1.md:80), então a retirada exige issue de contrato e atualização dessa documentação; (b) o teste birth-fast-ack :86-116 não é cobertura ilusória por inteiro, pois verifica o trigger real do outbox para 'birth-changed', evento ainda emitido em produção pela 0025, e o roteiro precisa preservar isso; (c) o comportamento externo não é 'idêntico': hoje o tombstone consome a cota 'write' antes de ser recusado; (d) faltavam contracts-v1.test.ts e quatro documentos na lista de referências. Sem impacto em produção, a severidade cai para baixa.

</details>

---

### ENX-156 · BAIXA · Fixtures sintéticas de teste moram em shared/ (árvore de produção)

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/fixtures-v1.ts:1-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/fixtures-v1.ts#L1-L52) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C23 |
| Outros locais | [`src/student-portal-admin-preview/preview-fetch-v1.tsx:90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal-admin-preview/preview-fetch-v1.tsx#L90)<br>[`shared/student-portal-contracts/core-v1.ts:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/core-v1.ts#L4) |

**Evidência**

`````ts
fixtures-v1.ts:6 '// Invented examples; never generated from school records. Not runtime seed data.'
:7 SYNTHETIC_ID_V1, :8 SYNTHETIC_QR_V1 = `https://aluno.escolaieda.com/access#v1.${...}`, :9-22 EMPTY_CALENDAR_V1, :23-51 SYNTHETIC_SELF_V1.
Grep: SYNTHETIC_ID_V1, EMPTY_CALENDAR_V1 e SYNTHETIC_SELF_V1 têm 0 importadores de produção (17, 4 e 18 arquivos de teste); SYNTHETIC_QR_V1 só é importado pelo preview src/student-portal-admin-preview/preview-fetch-v1.tsx:90, que já importa outras fixtures direto de tests/ (linhas 10, 11 e 82). 92 arquivos de teste importam este módulo.
`````

**Problema**

Dados de teste em shared/ parecem contrato e podem ser importados por engano em código de produção. SYNTHETIC_QR_V1 ainda repete a origem do Portal como literal em vez de usar PORTAL_ORIGIN_V1 (core-v1.ts:4); se a origem mudar, o QR sintético deixa de passar em qrUrlV1 e quebra testes e preview sem relação aparente.

**Correção necessária (passo a passo, linha a linha)**

1) Mover o arquivo para tests/student-portal/fixtures/contracts-fixtures-v1.ts (git mv) e ajustar os 92 imports em tests/ com sed ('shared/student-portal-contracts/fixtures-v1' -> novo caminho relativo).
2) src/student-portal-admin-preview/preview-fetch-v1.tsx:90: importar do novo caminho em tests/ (o preview já faz isso para outras fixtures).
3) Na linha 8, trocar o literal por `${PORTAL_ORIGIN_V1}/access#v1.${'a'.repeat(43)}.1.${'b'.repeat(43)}` importando de core-v1.
4) Conferir que nenhum entrypoint de produção (vite.config.ts, workers/*) passa a depender de tests/. Rodar npm run verify.

**Ganho**

shared/ fica só com contrato de produção; o QR sintético segue a origem oficial.

**Risco / cuidados da correção**

Baixo: mudança mecânica de caminhos, conferida pelo typecheck.

---

### ENX-157 · BAIXA · Porta PortalTransactionV1 exige métodos que a produção nunca chama (um deles grava em tabela legada bloqueada por trigger)

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/ports-v1.ts:64-149`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/ports-v1.ts#L64-L149) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C23 |
| Outros locais | [`server/student-portal/persistence/postgres-persistence-v1.ts:616-679`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L616-L679)<br>[`server/student-portal/persistence/postgres-persistence-v1.ts:784-842`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L784-L842)<br>[`migrations/student-portal/0009_publication_cutover_guard_v2.sql:18-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0009_publication_cutover_guard_v2.sql#L18-L20) |

**Evidência**

`````ts
ports-v1.ts:64-80 RevisionEventV1 e PublicationJobV1; :116 findByLink; :117 insertAccount; :136 compareAndSetSettings; :143 appendRevision; :144 enqueuePublication; :148 findSessionByHash.
Contagem de chamadas '.metodo(' em src/server/functions/workers/shared: enqueuePublication 0 (testes 0), compareAndSetSettings 0 (testes 0), appendRevision 0 (testes 1), findByLink 0 (testes 3), insertAccount 0 (testes 6), findSessionByHash 0 (testes 2).
Implementações em server/student-portal/persistence/postgres-persistence-v1.ts: 278-288, 290-316, 616-679, 784-818, 820-842, 853-861, mais auxiliares usados só por elas: scopeKey (129), scopeColumns (142), sessionFromRow (176).
migrations/student-portal/0009_publication_cutover_guard_v2.sql:18-20: trigger BEFORE INSERT ON student_portal.publication_job levanta 'student-portal-scoped-cutover-conflict' quando publication_control_v2 está habilitado (snapshot: publication_control_v2 = 1 linha; publication_job marcada como legada).
`````

**Problema**

A interface da porta obriga a implementação Postgres a manter ~170 linhas de SQL sem consumidor. Além do peso, há risco latente: enqueuePublication grava em student_portal.publication_job, tabela legada cujo INSERT é recusado pelo guard do cutover; compareAndSetSettings apaga e regrava todas as opções de um escopo com sua própria lista de campos (cópia de POLICY_FIELDS_V1) e comentários sobre migrations 0021/0027/0028/0032 'talvez não aplicadas', contornando o PolicyServiceV1 (auditoria, regras de herança). Quem descobrir esses métodos pela interface pode usá-los achando que são caminhos válidos.

**Correção necessária (passo a passo, linha a linha)**

1) ports-v1.ts: remover de PortalTransactionV1 as assinaturas compareAndSetSettings (136), appendRevision (143) e enqueuePublication (144); remover os tipos RevisionEventV1 (64-71) e PublicationJobV1 (72-80); remover findSessionByHash (148) de PersistencePortV1. Para findByLink (116) e insertAccount (117), usados só por testes de seed, remover da porta e mover a lógica para um helper de teste (SQL direto) em tests/student-portal/persistence/.
2) server/student-portal/persistence/postgres-persistence-v1.ts: apagar os métodos 278-288, 290-316, 616-679, 784-818, 820-842, 853-861 e os auxiliares que ficarem sem uso (scopeKey 129-141, scopeColumns 142-175, sessionFromRow 176-189; conferir com Grep), além dos imports de RevisionEventV1, PublicationJobV1 e effectiveSettingsV1 se não sobrar uso.
3) Testes a ajustar: tests/student-portal/persistence/postgres-persistence-v1.test.ts (appendRevision :117, insertAccount :110/:135-136, findByLink :140/:351, findSessionByHash), tests/student-portal/runtime/migrations.postgres.ts:454-468.
4) A limpeza das tabelas legadas publication/publication_job/revision_event é assunto de banco (outro lote); aqui basta não manter escritores TS para elas.
5) Validar com npm run verify (tipos garantem que nenhuma chamada sobrou).

**Ganho**

Remove ~170 linhas de SQL morto e uma API enganosa que grava em tabela legada protegida por trigger ou contorna o serviço de políticas.

**Risco / cuidados da correção**

Baixo: nenhum código de produção chama os métodos; o trabalho é reescrever o seed de dois testes.

---

### ENX-158 · BAIXA · Contrato self-v1 mantém closingSummary (singular) como compatibilidade, redundante com closingSummaries

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/self-v1.ts:122-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/self-v1.ts#L122-L132) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C24 |
| Outros locais | [`server/student-portal/publication/term-closing-self-v1.ts:100-105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/term-closing-self-v1.ts#L100-L105)<br>[`server/student-portal/publication/term-closing-self-v1.ts:121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/term-closing-self-v1.ts#L121)<br>[`server/student-portal/publication/term-closing-self-v1.ts:145-146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/term-closing-self-v1.ts#L145-L146)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:459-461`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L459-L461)<br>[`src/student-portal/portal-demo-app-v1.tsx:948`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/portal-demo-app-v1.tsx#L948) |

**Evidência**

`````ts
122     closingSummary: termClosingSummaryV1.optional(),
123     // One summary per closed trimester. Accepted first, emitted by the server in
124     // a later deploy, so a page still open with the previous bundle never sees an unknown key.
125     closingSummaries: z.array(termClosingSummaryV1).max(3).optional(),

server/student-portal/publication/term-closing-self-v1.ts:100-105
  // ... `summary` stays the most recent for pages that only know the single field.
  return { closings, summary: summaries.at(-1), summaries };
:145    ...(summary ? { closingSummary: summary } : {}),
:146    ...(summaries.length ? { closingSummaries: summaries } : {}),
student-workspace-v1.tsx:459-461
  data.closingSummaries?.find((summary) => summary.period === active) ??
  (data.closingSummary?.period === active ? data.closingSummary : undefined);
`````

**Problema**

O servidor já emite closingSummaries. A transição descrita nas linhas 123-124 ('emitted ... in a later deploy') terminou, e o campo singular ficou só para abas abertas com um bundle anterior a essa mudança. Toda resposta /self continua repetindo o último resumo (payload redundante), o cliente mantém um fallback que só executa com servidor antigo, e o demo (portal-demo-app-v1.tsx:948) replica os dois campos. É uma versão antiga convivendo com a atual (C4). Os comentários de 123-127 ('Accepted first, emitted ... in a later deploy') também ficaram desatualizados para endedPeriods, que já é emitido (scoped-self-v2.ts:299).

**Correção necessária (passo a passo, linha a linha)**

Como o esquema é `.strict()`, a remoção precisa de três publicações, nesta ordem:
1) Cliente: em src/features/student-portal/workspace/student-workspace-v1.tsx:459-461, use só `data.closingSummaries?.find((summary) => summary.period === active)`; em src/student-portal/portal-demo-app-v1.tsx:948, tire `closingSummary: summaries.at(-1),`. Publique.
2) Servidor (depois que o Portal da etapa 1 estiver no ar): em server/student-portal/publication/term-closing-self-v1.ts, apague a linha 145, o `summary` do retorno (105) e da desestruturação (121), e o comentário 100-101.
3) Contrato (depois do servidor): em self-v1.ts:122, apague `closingSummary`; atualize 123-127 para descrever só o significado atual dos campos.
Testes a ajustar: tests/student-portal/academic/term-closing-v1.test.ts, tests/student-portal/ui/workspace/student-workspace-v1.test.tsx e tests/student-portal/admin/atomic-publication-v2.postgres.ts (Grep 'closingSummary'). Por ser contrato compartilhado, abra uma issue de contrato própria antes. Feche com `npm run verify` em cada etapa.

**Ganho**

Payload menor em toda leitura do Boletim, um ramo de compatibilidade a menos no cliente e um contrato sem campos duplicados.

**Risco / cuidados da correção**

Baixo, se a ordem cliente → servidor → contrato for respeitada; inverter a ordem quebra o parse estrito.

---

### ENX-159 · BAIXA · renderTermClosingMessageV1: capitalização final inalcançável e documentação de placeholders e rótulo desatualizada

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/term-closing-v1.ts:108-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/term-closing-v1.ts#L108-L122) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C24 |
| Outros locais | [`shared/student-portal-contracts/term-closing-catalog-v1.ts:7-200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/term-closing-catalog-v1.ts#L7-L200)<br>[`shared/student-portal-contracts/self-v1.ts:6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/self-v1.ts#L6)<br>[`shared/student-portal-contracts/self-v1.ts:20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/self-v1.ts#L20)<br>[`tests/student-portal/academic/term-closing-v1.test.ts:183-191`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/academic/term-closing-v1.test.ts#L183-L191) |

**Evidência**

`````ts
113   const text: string = TERM_CLOSING_CATALOG_V1[message.code][message.variant] ?? '';
116   return text
117     .replaceAll('{trimestre}', `${ORDINAL_V1[context.period]} trimestre`)
118     .replaceAll('{lista}', joinListV1(list))
...
121     .replace(/^([a-zà-ú])/u, (letter) => letter.toLocaleUpperCase('pt-BR'));

9  * R1: phrases never carry numbers, ranges or activity names; only `{disciplina}`, `{lista}` and
10 * `{trimestre}` placeholders are filled at render time.
85 /** "Fechamento do 1º trimestre" (D10), or "Acompanhamento do 2º trimestre" in progress mode. */
91   `${mode === 'progress' ? 'Acompanhamento' : 'Relatório'} do ${ORDINAL_V1[period]} trimestre`;
27 export const termClosingMessageV1 = z   (só usado neste arquivo)
94 export function subjectSentenceLabelV1(  (só usado neste arquivo e no teste)
`````

**Problema**

Todas as frases do catálogo começam com letra maiúscula (verifiquei as 103 variantes; nenhuma começa com placeholder ou minúscula), e {lista} só aparece no meio da frase. O replace da linha 121 nunca altera nada e induz a pensar que existe frase começando em minúscula. O comentário 9-10 cita um placeholder `{disciplina}` que não existe no catálogo nem é substituído, e omite `{pede}`/`{merece}`, que existem (linhas 119-120). O comentário da linha 85 diz 'Fechamento do 1º trimestre', mas a função devolve 'Relatório do 1º trimestre'. termClosingMessageV1 e subjectSentenceLabelV1 são exportados sem consumidor externo, e o mesmo vale para markV1 e subjectV1 em self-v1.ts:6 e 20 (relatório de código morto).

**Correção necessária (passo a passo, linha a linha)**

1) term-closing-v1.ts:121: apague `.replace(/^([a-zà-ú])/u, …)`. O teste em tests/student-portal/academic/term-closing-v1.test.ts:180-191 já cobre a renderização e deve continuar verde.
2) Linhas 9-10: troque por 'only `{trimestre}`, `{lista}`, `{pede}` and `{merece}` placeholders are filled at render time.'
3) Linha 85: '"Relatório do 1º trimestre" (D10), or "Acompanhamento do 2º trimestre" in progress mode.'
4) Opcional: tire `export` de termClosingMessageV1 (27); o tipo TermClosingMessageV1 continua exportado via z.infer. Tire também de markV1 e subjectV1 (self-v1.ts:6 e 20). Para subjectSentenceLabelV1, mantenha o export e documente o uso por teste, ou teste via renderTermClosingMessageV1 (o caso 'COMPUTAÇÃO' do teste:191). Isso não muda o formato trafegado.
5) Rode tests/student-portal/academic/term-closing-v1.test.ts e `npm run verify`.

**Ganho**

Remove código sem efeito e alinha a documentação do contrato de frases com o que é de fato renderizado.

**Risco / cuidados da correção**

Nulo para o comportamento. Se uma frase futura começar com minúscula, a revisão do catálogo (D6) deve tratá-la no próprio texto.

---

### ENX-160 · BAIXA · Predicado de frescor e validadores de objeto exato duplicados entre os contratos de saúde, embora já exista helper compartilhado

| Campo | Valor |
|---|---|
| Local | [`shared/system-health-v1.ts:45-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/system-health-v1.ts#L45-L165) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C21 |
| Outros locais | [`shared/portal-capacity-v1.ts:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/portal-capacity-v1.ts#L52)<br>[`shared/system-health-history-v1.ts:27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/system-health-history-v1.ts#L27)<br>[`shared/system-health-history-v1.ts:150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/system-health-history-v1.ts#L150)<br>[`shared/frontend-diagnostic-v1.ts:29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/frontend-diagnostic-v1.ts#L29)<br>[`shared/gradebook-contracts/imports/import-commit-diagnostics-v1.ts:45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-commit-diagnostics-v1.ts#L45)<br>[`shared/plain-record-v1.ts:2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/plain-record-v1.ts#L2) |

**Evidência**

`````ts
shared/system-health-v1.ts:45-47  function record(value) { return typeof value === 'object' && value !== null && !Array.isArray(value); }  // idêntico a isPlainRecordV1 (shared/plain-record-v1.ts:2-4)
shared/system-health-v1.ts:48-52  function exact(value, names) { return Object.keys(value).length === names.length && names.every(...Object.hasOwn...) }
shared/system-health-v1.ts:158-165  sampleIsFreshV1(at, now, maxAge = 120_000) { const age = now - Date.parse(at); return Number.isFinite(age) && age >= -5_000 && age <= maxAge; }
shared/portal-capacity-v1.ts:52-59  capacitySampleFreshV1(sample, now, maxAge = 120_000) { const age = now - Date.parse(sample.observedAt); return Number.isFinite(age) && age >= -5_000 && age <= maxAge; }
shared/system-health-history-v1.ts:27-41  exact/count/oneOf (cópias); :150-161 portalHistoryFreshV1 reimplementa `readAge >= -5000 && readAge <= 120_000 && sampleAge >= -5000 && sampleAge <= HEALTH_HISTORY_STALE_MS_V1`
shared/frontend-diagnostic-v1.ts:29-35 exactObject; shared/gradebook-contracts/imports/import-commit-diagnostics-v1.ts:45-48 exactKeys.
`````

**Problema**

A mesma regra de frescor (tolerância de -5 s e idade máxima) aparece três vezes, com o limite de 120 s repetido como literal em portal-capacity-v1.ts:4 e system-health-history-v1.ts:157 e como constante não exportada em system-health-v1.ts:42. A verificação 'objeto com exatamente estas chaves' tem quatro cópias e `record` duplica `isPlainRecordV1`. Uma mudança de tolerância de relógio, por exemplo, precisa ser lembrada em três lugares, e um esquecimento faz painéis de Saúde divergirem sobre o que está 'expirado'.

**Correção necessária (passo a passo, linha a linha)**

1) shared/plain-record-v1.ts: acrescente
  export function hasExactKeysV1(value: Record<string, unknown>, keys: readonly string[]): boolean {
    return Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
  }
2) shared/system-health-v1.ts:45-52: apague `record`/`exact` e importe `isPlainRecordV1 as record` e `hasExactKeysV1 as exact`. Exporte `SYSTEM_HEALTH_STALE_MS_V1` (linha 42).
3) shared/portal-capacity-v1.ts:52-59. ANTES: corpo próprio. DEPOIS: `return sampleIsFreshV1(sample.observedAt, now, maxAge);` (import de './system-health-v1'). Remova `CAPACITY_FRESH_MS_V1` e use `SYSTEM_HEALTH_STALE_MS_V1` como padrão.
4) shared/system-health-history-v1.ts:150-161. DEPOIS:
  return data.state === 'ok' && !!point && sampleIsFreshV1(data.generatedAt, now) && sampleIsFreshV1(point.observedAt, now, HEALTH_HISTORY_STALE_MS_V1);
Troque `exact` (27-35) por `isPlainRecordV1(value) && hasExactKeysV1(value, keys)`.
5) shared/frontend-diagnostic-v1.ts:29-35 e shared/gradebook-contracts/imports/import-commit-diagnostics-v1.ts:45-48: use `hasExactKeysV1`. Atenção: string-order-v1.ts não deve ganhar imports, porque o gate de CI o carrega sem resolver imports.
6) Validar: `npx vitest run tests/observability` e `npm run verify`. Os testes existentes de frescor (system-health-core-v1, portal-capacity) devem passar sem mudança.

**Ganho**

Uma regra de frescor e um helper de chaves exatas, em vez de três e quatro cópias. Menos risco de painéis divergentes.

**Risco / cuidados da correção**

Baixo. Refatoração com o mesmo comportamento.

---

### ENX-161 · BAIXA · Flag constante ADMIN_AUTOMATIC_READS_V1 = false mantém morta a camada 'automatic' das leituras ao vivo; o comentário promete 'sem relógio' e 'após cada escrita', o que não se confirma

| Campo | Valor |
|---|---|
| Local | [`src/App.tsx:51-54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L51-L54) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C24 |
| Outros locais | [`src/shared/live-data/live-refresh-scope-v1.ts:40-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-scope-v1.ts#L40-L57)<br>[`src/shared/live-data/live-refresh-v1.ts:15-16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-v1.ts#L15-L16)<br>[`src/shared/live-data/live-refresh-v1.ts:37-39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-v1.ts#L37-L39)<br>[`src/shared/live-data/live-refresh-v1.ts:77-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-v1.ts#L77-L78)<br>[`src/shared/live-data/use-live-refresh-v1.ts:28-34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/use-live-refresh-v1.ts#L28-L34)<br>[`src/platform/audit-pending-v1.ts:6-9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L6-L9)<br>[`src/platform/audit-pending-v1.ts:90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L90)<br>[`src/platform/audit-pending-v1.ts:101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L101)<br>[`src/platform/platform-data-v2.ts:223`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/platform-data-v2.ts#L223)<br>[`tests/live-data/administrative-shell-839.test.tsx:111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/administrative-shell-839.test.tsx#L111) |

**Evidência**

`````tsx
51 /** No automatic refresh (it made screens blink): the ADM reads again when its window comes back,
52  * after each write and on F5, with no clock and no live channel; ... This flag turns the clock back on. */
54 export const ADMIN_AUTOMATIC_READS_V1 = false;
681 <LiveRefreshAutomaticV1Provider enabled={ADMIN_AUTOMATIC_READS_V1}>

live-refresh-scope-v1.ts:53 createElement(LiveRefreshAutomaticV1.Provider, { value: parent && enabled }, children);
live-refresh-v1.ts:37-39 return entry.automatic() ? from + entry.interval + jitter() : Number.POSITIVE_INFINITY;
live-refresh-v1.ts:77-78 for (const entry of subscriptions) if (entry.domains.includes(domain) && entry.automatic()) request(entry);
audit-pending-v1.ts:90 const timer = window.setInterval(() => void read(), READ_EVERY_MS_V1); // 5 min
audit-pending-v1.ts:8 '(on moving between areas, on a change of the Banco and every five minutes while visible)'
audit-pending-v1.ts:101 useLiveRefreshV1(read, { domains: ['gradebook'], enabled });
`````

**Problema**

O único consumidor de live-data/* é o ADM, e o provedor raiz recebe a constante false. Como o contexto só consegue desligar (`parent && enabled`), `automatic()` é sempre false em produção. São inalcançáveis: o ramo de cadência de nextCadenceAt, o pedido por invalidação em invalidate() (notifyLiveChangeV1 após escritas não dispara nenhuma releitura de outros leitores) e o próprio contexto/provedor/hook. O comentário diz 'sem relógio' e que o ADM relê 'após cada escrita', mas: (a) a releitura após escrita via notifyLiveChangeV1 não acontece para os assinantes; (b) os leitores da coluna lateral têm relógios próprios com setInterval (audit-pending-v1.ts:90, reconciliation-pending-v1.ts:79, sidebar-health-v1.ts:65); (c) audit-pending-v1.ts:8 promete leitura 'on a change of the Banco', mas o useLiveRefreshV1 da linha 101 nunca atende eventos. O único efeito real da assinatura é o resume por foco/online/pageshow. O teste tests/live-data/administrative-shell-839.test.tsx:111 só fixa o valor da constante.

**Correção necessária (passo a passo, linha a linha)**

Escolha uma das duas opções e registre a decisão na issue.
A) Retirar a chave (recomendado pela regra de não manter camadas sem uso): apague App.tsx:51-54, o import da 46 e o provedor das 681/692; em live-refresh-scope-v1.ts apague 40-57; em use-live-refresh-v1.ts apague `automatic` (8, 28, 31, 34, 54); em live-refresh-v1.ts apague o campo `automatic` (15-16, 191, 201), faça nextCadenceAt devolver sempre POSITIVE_INFINITY (ou apague a cadência e use `interval` só para o backoff de falha, 118-123) e, em invalidate (77-78), mantenha só os changeListeners. Ajuste platform-data-v2.ts:223 (comentário) e os testes que usam `<LiveRefreshAutomaticV1Provider enabled={false}>` (tests/student-portal/admin/account-origin-v1.test.tsx:88, account-record-v1.test.tsx:36, tests/student-portal/ui/accounts/account-detail-v1.test.tsx:40, tests/live-data/admin-background-read-v1.test.tsx:166/197, tests/gradebook/audit-workspace-ui/relational-current-audit-refresh-v2.test.tsx:80/95, administrative-shell-839.test.tsx:111).
B) Manter a chave: corrija o comentário de App.tsx:51-53 (existem relógios na coluna lateral e não há releitura por escrita) e o de audit-pending-v1.ts:6-9; tire o useLiveRefreshV1 de audit-pending-v1.ts:101, que só duplica o listener de visibilidade.
Validação: `npm run verify`; no preview, a volta da janela continua relendo, e a contagem da Auditoria continua atualizando ao trocar de área.

**Ganho**

O código das leituras ao vivo fica do tamanho do que de fato executa, e a documentação deixa de prometer comportamentos que não existem.

**Risco / cuidados da correção**

Médio na opção A, porque toca um mecanismo compartilhado por cerca de 18 leitores e os testes precisam ser ajustados; baixo na opção B.

---

### ENX-162 · BAIXA · LoginExperience: prop 'loading' sempre false, ramo de carregamento inalcançável

| Campo | Valor |
|---|---|
| Local | [`src/App.tsx:144-218`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L144-L218) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C24 |
| Outros locais | [`src/App.tsx:674-677`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L674-L677) |

**Evidência**

`````tsx
144 function LoginExperience({ loading }: Readonly<{ loading: boolean }>) {
201   {loading ? 'Preparando seu acesso' : 'Entre para continuar'}
206   {loading ? (
207     <Alert status="accent" className="mt-8">
212       <Alert.Title>Verificando sua sessão</Alert.Title>
214         Estamos confirmando identidade e permissões administrativas.
218   ) : (
...
677   if (!identity.authenticated) return <LoginExperience loading={false} />;
`````

**Problema**

O único uso (linha 677, confirmado por Grep no repositório) passa `loading={false}`. O estado de verificação é coberto por SessionCheckExperience (linha 674). Por isso o título alternativo da linha 201 e o Alert de 206-217 nunca aparecem, e a prop é constante.

**Correção necessária (passo a passo, linha a linha)**

1) src/App.tsx:144: `function LoginExperience()`, sem a prop.
2) Linha 201: `Entre para continuar`, sem o ternário.
3) Linhas 206-218: apague o ramo `loading ? (<Alert …/>) :` e deixe só o <Button> de entrada.
4) Linha 677: `<LoginExperience />`.
5) Alert e Spinner continuam importados (usados nas linhas 139, 253 e 606). Rode `npm run verify`; nenhum teste cita 'Preparando seu acesso' nem 'Verificando sua sessão'.

**Ganho**

Cerca de 15 linhas a menos e um componente sem estado fictício.

**Risco / cuidados da correção**

Nulo.

---

### ENX-163 · BAIXA · Nome da marca no topo nunca é visto nem lido, e duplica à mão o nome da escola, divergindo de SCHOOL_NAME_V1

| Campo | Valor |
|---|---|
| Local | [`src/App.tsx:526-536`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L526-L536) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C24 |
| Outros locais | [`src/styles.css:698-703`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L698-L703)<br>[`src/styles.css:744`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L744)<br>[`src/styles.css:816-819`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L816-L819)<br>[`src/styles.css:1166-1183`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L1166-L1183)<br>[`src/styles.css:1428-1432`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L1428-L1432)<br>[`src/styles.css:1880-1883`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L1880-L1883)<br>[`src/shared/brand/school-name-v1.ts:2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/brand/school-name-v1.ts#L2) |

**Evidência**

`````tsx
526 <a href="#/banco-de-notas" className="shell-brand ..."
529    aria-label="Ir para o início do Centro de Administração"
531   <BrandMark compact />
532   <span className="shell-brand__name">
533     <span>Centro de Administração</span>
534     <small>[nome da escola digitado à mão, com ' · ' antes da sigla]</small>

styles.css:1166-1180 .platform-shell--v2 .shell-brand__name { display: block; ... position: absolute; width: 1px; height: 1px; ... clip-path: inset(50%); }
styles.css:1181 .platform-shell--v2 .shell-brand__name > small { display: none; }
styles.css:1881 @media (min-width: 901px) { .platform-shell--v2 .shell-path > .shell-brand { display: none; } }
styles.css:1428-1432 (≤900) .platform-shell--v2 .shell-brand__name { color: ...; font-size: 0.95rem; font-weight: 700; }
shared/brand/school-name-v1.ts:2 export const SCHOOL_NAME_V1 = '... MCPM';
`````

**Problema**

Em ≥901px o link .shell-brand inteiro fica oculto (linha 1881). Em ≤900px o span .shell-brand__name continua visualmente oculto (1166-1180 vale em todas as larguras), o <small> fica com display:none, e o link tem aria-label, que pelo cálculo de nome acessível substitui o conteúdo. Resultado: o span não aparece e não é anunciado. As regras 698-703, 744, 817-819 e 1428-1432 (cor e tamanho para celular) estilizam um elemento sempre recortado. O <small> ainda repete o nome da escola em texto literal, com um ' · ' que o resto do Centro não usa: o link equivalente da gaveta (linha 592) e o rodapé (635) usam SCHOOL_NAME_V1.

**Correção necessária (passo a passo, linha a linha)**

1) src/App.tsx:532-535: apague o `<span className="shell-brand__name">…</span>`. O link mantém o aria-label e o BrandMark.
2) src/styles.css: apague 698-703 (`.shell-brand__name`), tire `.shell-brand__name,` da lista da linha 744, apague 817-819 (bloco ≤900 com `.shell-brand__name {display:none}`), 1166-1183 e 1428-1432.
3) Confirme com Grep que `shell-brand__name` não sobra em src/ nem em tests/; hoje só aparece em App.tsx e styles.css.
4) Validação: no preview em 375px, o topo continua com o menu, o brasão centralizado e as ferramentas; um leitor de tela anuncia o link como 'Ir para o início do Centro de Administração'. Depois, `npm run verify`.

**Ganho**

Some marcação e CSS sem efeito, e o nome da escola deixa de ter uma cópia divergente.

**Risco / cuidados da correção**

Muito baixo. Nada visível nem anunciado muda.

---

### ENX-164 · BAIXA · cell-meaning-v1 replica à mão as colunas qualitativas AA–AJ que já existem no contrato da fonte

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/audit-workspace/cell-meaning-v1.ts:6-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/audit-workspace/cell-meaning-v1.ts#L6-L23) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C25 |
| Outros locais | [`shared/gradebook-contracts/source/source-contract-v2.ts:32-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/source-contract-v2.ts#L32-L43) |

**Evidência**

`````ts
// cell-meaning-v1.ts:6-23
const QUALITATIVE_COLUMNS_V1 = ['AA','AB','AC','AD','AE','AF','AG','AH','AI','AJ'] as const;
...
function activityV1(column: string): number | null {
  const index = QUALITATIVE_COLUMNS_V1.indexOf(column as (typeof QUALITATIVE_COLUMNS_V1)[number]);
  return index < 0 ? null : index + 1;
}
// shared/gradebook-contracts/source/source-contract-v2.ts:32-43
export const SOURCE_QUALITATIVE_ACTIVITY_SLOTS_V2 = [
  { sourceSlot: 'AA', order: 1, maximumCell: 'AA3', nameCell: 'AA4', studentValueColumn: 'AA' }, ... ] as const;
`````

**Problema**

O layout da 'Agenda do Professor' já é a fonte única em SOURCE_QUALITATIVE_ACTIVITY_SLOTS_V2, usada pelo construtor e pela auditoria (canonical-import-v9.ts:319, audit-rules-v1.ts:217). A tela da Auditoria mantém uma terceira cópia das 10 colunas e da ordem das atividades, com um cast. Se o contrato da fonte mudar (outra faixa de colunas), o importador acompanha e a Auditoria passa a mostrar 'atividade N' errada ou nada.

**Correção necessária (passo a passo, linha a linha)**

cell-meaning-v1.ts: apagar as linhas 6-17 e reescrever activityV1:
import { SOURCE_QUALITATIVE_ACTIVITY_SLOTS_V2 } from '../../../../shared/gradebook-contracts/source/source-contract-v2';
function activityV1(column: string): number | null {
  return SOURCE_QUALITATIVE_ACTIVITY_SLOTS_V2.find((slot) => slot.studentValueColumn === column)?.order ?? null;
}
O módulo já roda no navegador e o contrato é puro (sem React). Validar com `npx vitest run tests/gradebook/audit-workspace-ui/cell-meaning-v1.test.ts`.

**Ganho**

Uma fonte única para o layout das colunas qualitativas; menos 12 linhas e um cast a menos.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. cell-meaning-v1.ts:6-23 repete à mão as dez colunas AA–AJ e a ordem das atividades, com um cast, enquanto SOURCE_QUALITATIVE_ACTIVITY_SLOTS_V2 (shared/gradebook-contracts/source/source-contract-v2.ts:32-43) já é a fonte usada por canonical-import-v9.ts:319 e audit-rules-v1.ts:217. A reescrita `SOURCE_QUALITATIVE_ACTIVITY_SLOTS_V2.find((slot) => slot.studentValueColumn === column)?.order ?? null` devolve exatamente os mesmos valores (order 1..10). O contrato é puro, sem React, e o único consumidor é relational-current-audit-page-v2.tsx:10. Existe o teste tests/gradebook/audit-workspace-ui/cell-meaning-v1.test.ts. Ganho pequeno, mas real; severidade baixa adequada.

</details>

---

### ENX-165 · BAIXA · sessionState/sessionVersion das turmas do Conselho são calculados no servidor e mantidos no cliente, mas nenhuma tela os lê; tom 'danger' e CSS mortos

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/council/use-relational-council-v3.ts:263-274`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/use-relational-council-v3.ts#L263-L274) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C25 |
| Outros locais | [`shared/gradebook-contracts/council/relational-council-v3.ts:302-303`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/council/relational-council-v3.ts#L302-L303)<br>[`server/gradebook/application/council/relational-council-v3.ts:800-817`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L800-L817)<br>[`src/features/gradebook/council/relational-council-page-v3.tsx:156-176`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L156-L176)<br>[`src/styles.css:454-457`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L454-L457) |

**Evidência**

`````ts
// use-relational-council-v3.ts:263-274
setWorkspace(response.workspace);
setClasses((current) =>
  current.map((item) =>
    item.id === classId
      ? { ...item, sessionState: response.workspace.session.state, sessionVersion: response.workspace.session.version }
      : item,
  ),
);
// relational-council-page-v3.tsx:113-117 — o único consumidor de `classes` lê só id/label/name
readonly classes: readonly { readonly id: number; readonly label: string; readonly name: string; }[];
// server/gradebook/application/council/relational-council-v3.ts:800-817
SELECT t.id,t.codigo,t.nome,s.estado,s.versao AS version
  FROM gradebook.turma t LEFT JOIN gradebook.conselho_sessao s ON s.ano=t.ano AND s.turma_id=t.id ...
  sessionState: sessionStateOf(row.estado), sessionVersion: nullableInteger(row.version) ?? 0,
// relational-council-page-v3.tsx:165 — tone aceita 'danger', mas nenhuma chamada (970-987) o usa; src/styles.css:454-457 .council-kpi--danger fica sem uso
`````

**Problema**

Grep confirma: `sessionState` e `sessionVersion` são produzidos pelo servidor com LEFT JOIN em gradebook.conselho_sessao (server/gradebook/application/council/relational-council-v3.ts:800-817), validados pelo schema zod (shared/gradebook-contracts/council/relational-council-v3.ts:302-303) e atualizados no estado do cliente depois de cada comando (use-relational-council-v3.ts:264-274). Nenhum componente os lê: o único consumidor de `classes` é o CouncilClassSelect (relational-council-page-v3.tsx:113-117), que mostra só id, label e name, e o hook usa apenas item.id (77-97). São dados que trafegam, são validados e ficam em estado sem nenhum efeito visível, e o bloco setClasses é código morto. Não há custo de render adicional relevante, porque o React agrupa os dois setState. No mesmo módulo, o `tone='danger'` de Metric (relational-council-page-v3.tsx:165) nunca é passado (as chamadas 970-987 usam só o padrão, 'warning' e 'success'), e a regra .council-kpi--danger (src/styles.css:454-457) fica sem uso no CSS global.

**Correção necessária (passo a passo, linha a linha)**

1) Sem mudar contrato: em use-relational-council-v3.ts:263-274, ANTES `setWorkspace(response.workspace); setClasses((current) => current.map((item) => item.id === classId ? { ...item, sessionState: ..., sessionVersion: ... } : item));` → DEPOIS apenas `setWorkspace(response.workspace);` seguido de `return response;`.
2) relational-council-page-v3.tsx:165, ANTES `readonly tone?: 'accent' | 'success' | 'warning' | 'danger';` → DEPOIS `readonly tone?: 'accent' | 'success' | 'warning';`; e remover src/styles.css:454-457 (.council-kpi--danger). Grep: 'council-kpi--danger' não aparece em outro lugar.
3) Somente por issue [BN][CONTRATO] própria (contrato compartilhado): remover `sessionState` e `sessionVersion` de `classes` em shared/gradebook-contracts/council/relational-council-v3.ts:302-303. No servidor (relational-council-v3.ts:800-817), a consulta passa a ser `SELECT t.id,t.codigo,t.nome FROM gradebook.turma t WHERE t.ano=$1 ORDER BY t.codigo COLLATE "C",t.id LIMIT $2 OFFSET $3`, sem os dois campos no map. Manter `sessionStateOf`, que também é usado na linha 351. Como o schema é estrito (`reference` .strict() na linha 97), atualizar TODAS as fixtures que enviam esses campos: tests/gradebook/council-v3/relational-council-ui-v3.test.ts:139-140, tests/gradebook/council-v3/relational-council-review-fixes-v3.test.ts:137-138, tests/gradebook/live-refresh-readers-v1.test.tsx:32 e tests/gradebook/council-v3/relational-council-service-v3.test.ts:144 (expectativa do serviço). Se o produto preferir mostrar o estado da sessão no Select, a alternativa é exibir o campo em vez de removê-lo.
4) Validar com `npx vitest run tests/gradebook/council-v3 tests/gradebook/live-refresh-readers-v1.test.tsx` e `npm run verify` no head final.

**Ganho**

Menos código e menos estado no cliente; com a issue de contrato, uma consulta mais simples (sem LEFT JOIN) a cada leitura e refresh da lista de turmas.

**Risco / cuidados da correção**

Baixo nos passos 1-2. O passo 3 exige issue [BN][CONTRATO] e ajuste de testes.

<details><summary>Notas da verificação</summary>

Verificador: O código morto é real. sessionState/sessionVersion só aparecem no servidor (relational-council-v3.ts:800-817), no schema (contrato :302-303), nas linhas 269-270 do hook e nas fixtures de teste. Nenhum componente lê esses campos: o Select usa só id/label/name (página 113-117). tone='danger' nunca é passado, e .council-kpi--danger (styles.css:454-457) não tem uso. Duas correções são necessárias. (1) A afirmação de 're-render inútil' não procede: com o batching automático do React 18+, setWorkspace e setClasses na mesma continuação geram um único render, e o Select re-renderiza de qualquer modo, porque o pai re-renderiza. O ganho é só remover código e estado. (2) O schema `classes` é estrito: `reference` é `.strict()` (contrato :97), e `.extend` mantém a política. Portanto o passo 3 exige atualizar todas as fixtures que enviam esses campos, e a lista do achado omite relational-council-review-fixes-v3.test.ts:137-138 e live-refresh-readers-v1.test.tsx:32.

</details>

---

### ENX-166 · BAIXA · Normalização de texto e chave de oferta duplicadas em três arquivos do importador

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/audit-rules-v1.ts:59-129`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/audit-rules-v1.ts#L59-L129) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C25 |
| Outros locais | [`src/features/gradebook/import/class-code-v1.ts:6-7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/class-code-v1.ts#L6-L7)<br>[`src/features/gradebook/import/canonical-import-v9.ts:24`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L24)<br>[`src/features/gradebook/import/canonical-import-v9.ts:480-486`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L480-L486)<br>[`shared/student-identity/reconciliation-normalization-v1.ts:1-8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-identity/reconciliation-normalization-v1.ts#L1-L8)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:239-245`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L239-L245)<br>[`src/features/gradebook/import/workbook-fast-read-v1.ts:34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-fast-read-v1.ts#L34) |

**Evidência**

`````ts
// audit-rules-v1.ts:59-61
function normalized(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/gu, '').toUpperCase().replace(/\s+/gu, ' ').trim();
}
// audit-rules-v1.ts:123-129
function offerKey(sheet: GradeSheetRecognition): string {
  return JSON.stringify([normalized(sheet.className), normalized(sheet.discipline), sheet.disciplineIndex.trim().toUpperCase()]);
}
// class-code-v1.ts:6-7 — cópia idêntica
const normalized = (value: string) =>
  value.normalize('NFD').replace(/[̀-ͯ]/gu, '').toUpperCase().replace(/\s+/gu, ' ').trim();
// canonical-import-v9.ts:24 + 480-486 — mesma chave com a função compartilhada equivalente
import { normalizeStudentNameV1 as normalize } from '../../../../shared/student-identity/reconciliation-normalization-v1';
function groupKey(sheet: GradeSheetRecognition): string {
  return JSON.stringify([normalize(sheet.className), normalize(sheet.discipline), sheet.disciplineIndex.trim().toUpperCase()]);
}
// shared/student-identity/reconciliation-normalization-v1.ts:1-8: NFD → remove acentos → trim → colapsa espaços → toUpperCase (mesmo resultado)
`````

**Problema**

A mesma normalização (NFD, sem acentos, maiúsculas, espaços colapsados) está escrita três vezes: audit-rules, class-code e a função compartilhada normalizeStudentNameV1. A chave de oferta (turma, disciplina, índice) está escrita duas vezes: audit-rules `offerKey` e canonical `groupKey`. Hoje dão o mesmo resultado, mas o acerto depende disso: a regra de recuperação acima do máximo (audit-rules:417-433) agrupa as guias com `offerKey`, enquanto o construtor agrupa com `groupKey`. Se alguém ajustar só uma delas (por exemplo, tratar 'º' ou hífen), a Auditoria e o lançamento passam a agrupar guias de forma diferente, e a promessa do cabeçalho de audit-rules ('a Auditoria mostra exatamente o que não foi gravado') deixa de valer sem nenhum teste perceber.

**Correção necessária (passo a passo, linha a linha)**

1) audit-rules-v1.ts: apagar a função `normalized` (59-61) e importar `normalizeStudentNameV1 as normalized` de '../../../../shared/student-identity/reconciliation-normalization-v1'. Exportar a chave: `export function offerKeyV1(sheet: GradeSheetRecognition): string { ... }`, renomeando `offerKey` e atualizando as chamadas nas linhas 422, 424 e 430.
2) canonical-import-v9.ts: apagar `groupKey` (480-486) e o import da linha 24 (se não houver outro uso de `normalize`; Grep: só a linha 482-483). Em courseGroups (linha 492), `const key = offerKeyV1(sheet);`, importando `offerKeyV1` junto com `auditWorkbookV1` na linha 23.
3) class-code-v1.ts:6-7: trocar a cópia por `import { normalizeStudentNameV1 as normalized } from '../../../../shared/student-identity/reconciliation-normalization-v1';`. A função é linear (replace com /\s+/gu), então a garantia 'linear time' do cabeçalho continua válida.
4) Não há mudança de contrato nem de resultado. Validar com `npx vitest run tests/gradebook/import/audit-rules-v1.test.ts` (e audit-class-code-v1.test.ts, canonical-partial-hold-v1.test.ts) e `npm run verify`.

**Ganho**

Uma única definição da normalização e da chave de oferta: a Auditoria e o construtor canônico não podem mais divergir no agrupamento das guias, com cerca de 12 linhas a menos.

**Risco / cuidados da correção**

Baixo: as funções são equivalentes (mesmas operações; a ordem de trim/upper não muda o resultado).

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. audit-rules-v1.ts:59-61 e class-code-v1.ts:6-7 são cópias idênticas. A regex contém os caracteres literais U+0300–U+036F; conferido com od. normalizeStudentNameV1 (shared/student-identity/reconciliation-normalization-v1.ts:1-8) aplica as mesmas operações: NFD, remoção dos acentos, trim, colapso de espaços e maiúsculas. Como a remoção dos acentos vem antes de toUpperCase nas duas, e trim, colapso de espaços e maiúsculas comutam, o resultado é o mesmo. offerKey (audit-rules:123-129) e groupKey (canonical-import-v9.ts:480-486) montam a mesma chave, e a regra de recuperação (audit-rules:417-433) depende de as duas agruparem igual ao construtor. A correção não altera saída nem contrato; class-code-v1 continua linear. O ganho é pequeno, por isso a severidade baixa é adequada.

</details>

---

### ENX-167 · BAIXA · canonical-import-v9: verificação repetida, parâmetros padrão nunca usados, ramo inalcançável e parse de 'número como texto' copiado em quatro lugares

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/canonical-import-v9.ts:131-519`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L131-L519) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C25 |
| Outros locais | [`src/features/gradebook/import/audit-rules-v1.ts:63-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/audit-rules-v1.ts#L63-L69) |

**Evidência**

`````ts
// 133-134 — duas verificações que já existem juntas em unavailableSource (243-245)
if (Array.isArray(raw)) return ['u'];
if (raw === undefined) return ['u'];
// 141-142 e 173-174 (e audit-rules-v1.ts:66-67) — o mesmo parse de número digitado como texto, três vezes
} else if (typeof raw === 'string' && /^[+-]?\d+(?:[.,]\d+)?$/u.test(raw.trim())) {
  numeric = Number(raw.trim().replace(',', '.'));
// 393-394 — padrões nunca usados (único chamador: 517-519, que passa todos os argumentos)
heldStudents: Set<number> = new Set(),
holds: AuditHoldsV1 = EMPTY_HOLDS_V1,
// 512-519 — com size === 3 e chaves 1..3, `!first` é inalcançável e os `!` são redundantes
if (termSheets.size !== 3) throw new Error('Conjunto de disciplina sem os três trimestres.');
const first = termSheets.get(1);
if (!first) throw new Error('1º trimestre ausente.');
term(termSheets.get(1)!, 1, ...), term(termSheets.get(2)!, 2, ...), term(termSheets.get(3)!, 3, ...)
// 493 — recria o array a cada guia
groups.set(key, [...(groups.get(key) ?? []), sheet]);
// 534 — mesmo Map.get repetido por aluno
const heldRecovery = holds.recoveryCells.get(recovery.name);
`````

**Problema**

O construtor canônico tem excessos pequenos que escondem dependências reais. (1) As linhas 133-134 (`if (Array.isArray(raw)) return ['u']; if (raw === undefined) return ['u'];`) repetem unavailableSource (243-245) do próprio arquivo. (2) A regra de 'número digitado como texto' (`/^[+-]?\d+(?:[.,]\d+)?$/u` + `Number(x.trim().replace(',', '.'))`) está copiada quatro vezes: canonical-import-v9.ts:141-142 e 173-174, audit-rules-v1.ts:66-67 (snapshotNumber) e import-diagnostics-v1.ts:139-146 (numericValue). Se a regra mudar em só uma cópia, a Auditoria, os diagnósticos e o construtor passam a discordar sobre o que é nota. (3) Os parâmetros padrão de term() (`heldStudents: Set<number> = new Set()`, `holds: AuditHoldsV1 = EMPTY_HOLDS_V1`, linhas 393-394) nunca são usados; o único chamador (517-519) passa tudo, e o padrão esconderia um esquecimento de holds. (4) Em 512-519, com `termSheets.size === 3` e chaves vindas de 'trimester-1/2/3', `if (!first) throw new Error('1º trimestre ausente.')` é inalcançável e os `!` são redundantes. Não há ganho de desempenho relevante: os grupos têm no máximo 4 guias.

**Correção necessária (passo a passo, linha a linha)**

1) canonical-import-v9.ts:133-134, ANTES: `if (Array.isArray(raw)) return ['u']; if (raw === undefined) return ['u'];` → DEPOIS: `if (unavailableSource(raw)) return ['u'];`. Não é preciso mover a declaração da linha 243, porque declarações de função sofrem hoisting.
2) Em audit-rules-v1.ts (que canonical-import-v9.ts:23 e import-diagnostics-v1.ts:22 já importam), criar `export function decimalTextV1(text: string): number | null { const t = text.trim(); return /^[+-]?\d+(?:[.,]\d+)?$/u.test(t) ? Number(t.replace(',', '.')) : null; }`, sem filtrar Infinity, para manter o comportamento de cada chamador. Usar em:
   - audit-rules-v1.ts:66-67: `if (typeof raw === 'string') return decimalTextV1(raw);`
   - canonical-import-v9.ts:141-142: `} else if (typeof raw === 'string') { numeric = decimalTextV1(raw); }`. A checagem `numeric === null || !Number.isFinite(numeric)` da linha 146 continua.
   - canonical-import-v9.ts:173-176: `const numeric = decimalTextV1(rawValue); if (numeric !== null) return numeric === 0 && !isRecovery ? null : canonicalMilliV9(numeric);`. canonicalMilliV9 já recusa valores não finitos.
   - import-diagnostics-v1.ts:141-145: `if (typeof value !== 'string') return null; const parsed = decimalTextV1(value); return parsed !== null && Number.isFinite(parsed) ? parsed : null;`.
3) canonical-import-v9.ts:393-394: tornar obrigatórios `heldStudents: Set<number>` e `holds: AuditHoldsV1`. Grep: único chamador nas linhas 517-519. EMPTY_HOLDS_V1 continua usado em audit-rules-v1.ts:408, mas o import da linha 23 de canonical-import-v9.ts deve tirar EMPTY_HOLDS_V1 se ele ficar sem uso no arquivo.
4) canonical-import-v9.ts:512-520 → `if (termSheets.size !== 3) throw new Error('Conjunto de disciplina sem os três trimestres.'); const [first, second, third] = ([1, 2, 3] as const).map((t) => termSheets.get(t)!); const heldStudents = new Set<number>(); const trimestres = [term(first, 1, runtime, heldStudents, holds), term(second, 2, runtime, heldStudents, holds), term(third, 3, runtime, heldStudents, holds)] as const;` e remover a linha 515.
5) A retirada de `heldRecovery` de dentro do `.map` (linha 534) faz parte da correção da REC duplicada (achado 0); não aplicar duas vezes.
6) Validar com `npx vitest run tests/gradebook/import/canonical-partial-hold-v1.test.ts tests/gradebook/import/decimal-grades-837.test.ts tests/gradebook/import/audit-rules-v1.test.ts tests/gradebook/import/import-diagnostics-v1.test.ts` (o pacote gerado e os diagnósticos devem ser idênticos) e `npm run verify` no head final.

**Ganho**

Menos código e uma única regra de parse numérico para a Auditoria e o construtor, sem mudança de comportamento.

**Risco / cuidados da correção**

Muito baixo: refatoração local sem alteração de saída.

<details><summary>Notas da verificação</summary>

Verificador: Os pontos centrais são reais: a dupla verificação em 133-134 equivale a unavailableSource (243-245); os padrões de term() em 393-394 nunca são usados (único chamador, 517-519); `if (!first)` em 515 é inalcançável, porque com size===3 e chaves vindas de 'trimester-1/2/3' as três existem. Há ajustes a fazer. (a) O parse de 'número digitado como texto' tem uma QUARTA cópia, numericValue em import-diagnostics-v1.ts:139-146, omitida no achado. (b) Os ganhos de desempenho alegados são irrelevantes: um grupo tem no máximo 4 guias, então a cópia 'O(n²)' na linha 493 não pesa, e Map.get é O(1). Não devem constar como motivo. (c) Não é preciso mover unavailableSource, porque declarações de função sofrem hoisting. (d) A função comum deve preservar o comportamento atual quando Number() devolve Infinity: cada chamador mantém sua própria checagem de finitude.

</details>

---

### ENX-168 · BAIXA · Classificação 'manual-official-zero-marker' nunca é produzida: ramo morto no construtor e na auditoria

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/canonical-import-v9.ts:197-199`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L197-L199) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C25 |
| Outros locais | [`src/features/gradebook/import/audit-rules-v1.ts:140-144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/audit-rules-v1.ts#L140-L144)<br>[`shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-persistence-transport-v9.ts#L26)<br>[`shared/gradebook-contracts/source/source-contract-v1.ts:54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/source-contract-v1.ts#L54)<br>[`shared/gradebook-contracts/source/source-contract-v1.ts:98-101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/source-contract-v1.ts#L98-L101)<br>[`tests/gradebook/import/decimal-grades-837.test.ts:97-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/decimal-grades-837.test.ts#L97-L102) |

**Evidência**

`````ts
// canonical-import-v9.ts:197-199
case 'manual-official-zero-marker':
  // Compatibility with a previously recognized in-memory observation, not stored history.
  return canonicalMilliV9(observation.rawValue);
// audit-rules-v1.ts:140-144
const MANUAL_RESULT_V1 = new Set(['manual-positive-number', 'manual-negative-number', 'manual-official-zero-marker']);
// spreadsheet-recognizer.ts:403-410 — o único produtor de observações manuais:
if (cell.v === 0) return { classification: 'manual-legacy-zero', rawValue: 0 };
if (cell.v < 0) return { classification: 'manual-negative-number', rawValue: cell.v };
return { classification: 'manual-positive-number', rawValue: cell.v };
`````

**Problema**

Grep em src/server/shared: 'manual-official-zero-marker' só aparece nas definições de tipo (source-contract-v1.ts:54 e 98-101, import-persistence-transport-v9.ts:26), no case do construtor e no Set da auditoria. O reconhecedor (spreadsheet-recognizer.ts:400-410) nunca emite essa classificação. O próprio comentário diz que é compatibilidade com uma observação 'em memória' antiga. Só o teste sintético tests/gradebook/import/decimal-grades-837.test.ts:99 injeta esse valor à mão. É um ramo inalcançável em produção que mantém viva no contrato a convenção antiga do 0,1 como 'zero oficial'.

**Correção necessária (passo a passo, linha a linha)**

1) Abrir issue [BN][CONTRATO] (o tipo é compartilhado): remover a variante de GradebookImportResultCellObservationV4 (shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:26) e, se nenhum leitor histórico precisar, de SOURCE_CELL_CLASSIFICATIONS_V1/SourceCellEvidenceV1 (shared/gradebook-contracts/source/source-contract-v1.ts:54 e 98-101).
2) Na mesma entrega: apagar canonical-import-v9.ts:197-199 (o switch continua exaustivo sem a variante) e tirar 'manual-official-zero-marker' de audit-rules-v1.ts:143.
3) Testes: remover ou adaptar tests/gradebook/import/decimal-grades-837.test.ts:97-102 (o caso que injeta a classificação) e tests/gradebook/source-contract/source-contract-v1.test.ts (lista de classificações).
4) Validar com `npx tsc -p tsconfig.app.json --noEmit`, `npm run verify`.

**Ganho**

Remove um caminho de conversão que nunca roda e reduz o contrato a estados que de fato existem.

**Risco / cuidados da correção**

Baixo, mas exige issue de contrato e ajuste de dois testes.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Grep em src/server/shared/workers/functions: 'manual-official-zero-marker' só aparece nos tipos (source-contract-v1.ts:54 e 98-101, import-persistence-transport-v9.ts:26), no case de canonical-import-v9.ts:197-199 e no Set de audit-rules-v1.ts:143. O único produtor de observações manuais, manualResultObservationV4 (spreadsheet-recognizer.ts:401-410), nunca emite essa classificação: 0 vira 'manual-legacy-zero', e qualquer positivo vira 'manual-positive-number'. Só os testes sintéticos (decimal-grades-837.test.ts:99 e source-contract-v1.test.ts:67) injetam o valor. GradebookImportResultCellObservationV4 não trafega no pacote de persistência (só células canônicas), então não há leitor histórico no servidor. A correção pede issue [BN][CONTRATO], como o achado indica. Severidade baixa adequada.

</details>

---

### ENX-169 · BAIXA · Status da Frequência envia ao ADM, a cada 30 s, o relatório automático com nomes de alunos que o painel nunca exibe

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/frequency-client-v2.ts:14-59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/frequency-client-v2.ts#L14-L59) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`server/attendance/service-v2.ts:721-738`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L721-L738)<br>[`server/attendance/service-v2.ts:1928-1937`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1928-L1937)<br>[`shared/attendance-contracts/frequency-v2.ts:575-576`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L575-L576)<br>[`server/student-identity/reconciliation/queries-v1.ts:274-279`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L274-L279)<br>[`tests/gradebook/frequency-client-v2.test.ts:25-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/frequency-client-v2.test.ts#L25-L69)<br>[`tests/attendance/postgres-v2.test.ts:1321-1333`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/postgres-v2.test.ts#L1321-L1333) |

**Evidência**

`````ts
frequency-client-v2.ts:14-15 `/** The last automatic student report (attendance 0015); this panel only has to accept it. */ const studentReport = z.object({ ... notes: z.object({ counts: ..., differences: z.array(z.string()), invalid: z.array(z.object({ sourceRow: ..., name: z.string(), classLabel: ..., field: ..., reason: ... })) }) })` e :59 `studentReport: studentReport.nullable().optional(),`. Nenhum componente lê `data.studentReport` (Grep em src: só este arquivo). O servidor monta e, para o ADM, inclui os nomes: server/attendance/service-v2.ts:722-724 `SELECT ...,notes_json FROM attendance.student_report_state_v2 WHERE academic_year=$1` e :738 `studentReport: report ? studentReportView(report, actor.mode === 'admin') : null,`; :1936 `notes: names ? notes : { ...notes, invalid: [] }`. Os itens de `invalid` vêm de server/attendance/student-report-v2.ts:144-152 (`name: error.name`). A mesma informação já tem canal próprio na Conciliação: server/student-identity/reconciliation/queries-v1.ts:274-279 (operação 'automatic-report'). O painel lê o status a cada 30 s (use-frequency-read-v2.ts: `30_000 * 2 ** ...`). Ainda no cliente: :164 e :212-217 tratam 'save-settings', mas o painel só lê a agenda (frequency-panel-v2.tsx:412 'This screen only reads the shared agenda') e não existe chamada a 'save-settings' em src.
`````

**Problema**

Dados pessoais (nomes de alunos com linhas inválidas do relatório do Smecel e a lista de diferenças) trafegam e são validados a cada 30 s para o único consumidor em modo 'admin' (o painel de Frequência do ADM), que os descarta. Isso contraria a minimização de dados, gasta uma consulta extra por leitura de status e aumenta o corpo de resposta (o cliente aborta acima de 2 MB em client-v2.ts, e `invalid` não tem limite no schema do painel). O schema é `.strict()`, então o campo precisa ser mantido em dois lugares (tipo em shared e zod no cliente) sem nenhum uso. O ramo 'save-settings' do cliente é código inalcançável.

**Correção necessária (passo a passo, linha a linha)**

1) server/attendance/service-v2.ts:721-724 — consultar o relatório só para o Coletor (modo 'device'; não é possível confirmar daqui se o Coletor externo usa o campo, então mantê-lo para ele): ANTES `const [report] = await tx.query<Row>(`SELECT ... FROM attendance.student_report_state_v2 WHERE academic_year=$1`, [year]);` DEPOIS `const [report] = actor.mode === 'device' ? await tx.query<Row>(`SELECT ...`, [year]) : [];`.
2) Mesmo arquivo :738 — ANTES `studentReport: report ? studentReportView(report, actor.mode === 'admin') : null,` DEPOIS `...(actor.mode === 'device' ? { studentReport: report ? studentReportView(report) : null } : {}),` e em :1928-1937 remover o parâmetro `names`: `function studentReportView(row: Row): FrequencyStudentReportStateV2 { ... notes: { ...notes, invalid: [] } }`.
3) src/features/gradebook/import/frequency-client-v2.ts — remover as linhas 14-43 (const studentReport) e a linha 59; com o campo ausente para admin, o `.strict()` continua aceitando a resposta. Remover também `| 'save-settings'` (l.164) e a condição `input.operation === 'save-settings' ||` (l.213). Manter o rótulo 'save-settings': 'Agenda' em frequency-panel-v2.tsx:110, pois falhas antigas/do Coletor ainda podem trazer essa operação.
4) shared/attendance-contracts/frequency-v2.ts:575-576 — documentar que `studentReport` só vem para o Coletor.
Testes: tests/gradebook/frequency-client-v2.test.ts:25, :61 e :65-69 (remover studentReport do fixture/expectativas); tests/attendance/postgres-v2.test.ts:1321-1333 e :1418 (ler o status com ator 'device' ou esperar `undefined` para admin). Deploy: Pages Functions e SPA saem juntos no workflow oficial, então não há janela de incompatibilidade. Validar com `npx vitest run tests/gradebook/frequency-client-v2.test.ts` e conferir no DevTools que a resposta de /api/gradebook/frequency/v2 para o ADM não traz mais `studentReport`.

**Ganho**

Remove nomes de alunos de uma resposta consultada a cada 30 s sem uso, uma consulta SQL por leitura de status e ~35 linhas de schema duplicado; elimina um ramo morto do cliente.

**Risco / cuidados da correção**

Baixo; confirmar no repositório do Coletor se ele lê `studentReport` antes de remover também do modo 'device' (esta correção o mantém).

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. service-v2.ts:721-724 consulta student_report_state_v2 a cada leitura de status. A l.738 inclui os nomes (`invalid`) quando o ator está no modo 'admin' (studentReportView, l.1928-1937). No src, o único consumidor de status em modo admin é o painel de Frequência, e studentReport aparece apenas no schema zod de frequency-client-v2.ts:14-43 e 59. Nenhum componente lê o campo, e o comentário da l.14 admite que o painel 'only has to accept it'. A leitura se repete a cada 30 s (use-frequency-read-v2.ts:79). O tipo 'save-settings' (l.164 e 213) não tem chamada em src: o painel só chama rename/revoke/set-preferred-device/resolve-conflict/set-paused. O administrador já é autorizado a ver esses nomes na Conciliação, então o ganho é de minimização de dados e enxugamento, e a severidade baixa é adequada. A correção mantém o campo para o Coletor (modo 'device'), que pode consumi-lo, e lista os testes a ajustar (frequency-client-v2.test.ts:25-69 e postgres-v2.test.ts:1321-1333 e 1418). SPA e Functions são publicadas juntas.

</details>

---

### ENX-170 · BAIXA · importWorkbookBatch calcula `failures`, o resumo `batch` e `onStageProgress` que só testes e um benchmark obsoleto consomem

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-batch.ts:85-296`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L85-L296) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`src/features/gradebook/import/use-import-batch.ts:1325-1333`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L1325-L1333)<br>[`server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts:77-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts#L77-L79)<br>[`shared/gradebook-contracts/imports/import-contract-v1.ts:115-169`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-contract-v1.ts#L115-L169)<br>[`scripts/gradebook/benchmark-workbook-workers-v1.mjs:348`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/benchmark-workbook-workers-v1.mjs#L348)<br>[`scripts/gradebook/benchmark-workbook-workers-v1.mjs:522-529`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/benchmark-workbook-workers-v1.mjs#L522-L529)<br>[`tests/gradebook/import-manifest/import-manifest.test.ts:91-233`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import-manifest/import-manifest.test.ts#L91-L233) |

**Evidência**

`````ts
import-batch.ts:85-90 `type BatchResult = { successes; failures: BatchFailure[]; failureDetails; batch: ImportBatchResultV1 }`; 234 `collections.failures.push({ fileName: record.fileName, message: record.message });`; 253-296 createBatchResult (status/summary/diagnostics). Consumidores de produção: use-import-batch.ts:1326-1328 só usa `result.batch?.files ... .forEach((file, index) => sourcePositions.current.set(file.id, index))` (ordem de seleção) e :1333 `setFailures(result.failureDetails)`; teacher-workbook-preparation-v1.ts:77-79 usa `successes` e `failureDetails[0]?.diagnostic.code`. `result.failures`, `batch.status`, `batch.summary` e `batch.diagnostics` só aparecem em testes (import-manifest.test.ts:92,175,187-188,206; synthetic-import-batch.test.ts:99,135,155,203,221,311-312,398,458; import-structure.test.ts:177). `onStageProgress` (l.94, 324, 423-428) só é usado por tests/gradebook/import-manifest/import-manifest.test.ts:139 e por scripts/gradebook/benchmark-workbook-workers-v1.mjs:348, que está quebrado: lê src/features/gradebook/import/sheetjs-source-v1.ts (l.522) e public/vendor/sheetjs/0.20.3/xlsx.full.min.js.txt (l.529), arquivos que não existem mais.
`````

**Problema**

A cada importação (navegador e worker do OneDrive) o código monta uma segunda lista de falhas (subconjunto de failureDetails), conta status/resumo de lote no formato do contrato antigo ImportBatchResultV1 e emite um segundo canal de progresso — nada disso é lido em produção. O único dado usado de `batch` (id → posição) é a própria ordem do laço. Os tipos ImportBatchResultV1/ImportBatchSummaryV1/ImportBatchApprovedSummaryV1/ImportBatchFileResultV1 em shared/gradebook-contracts/imports/import-contract-v1.ts:115-169 só existem por causa disso (e de um teste de contrato).

**Correção necessária (passo a passo, linha a linha)**

1) src/features/gradebook/import/import-batch.ts: trocar `batch: ImportBatchResultV1` por `fileIds: ImportFileId[]` (ids na ordem de seleção). ANTES (l.85-90) `failures: BatchFailure[]; failureDetails: BatchFailureDetail[]; batch: ImportBatchResultV1;` DEPOIS `failureDetails: BatchFailureDetail[]; fileIds: ImportFileId[];`. No laço (l.313-315) fazer `fileIds.push(importFileId)`; remover `failures` (l.307, 234 e o tipo BatchFailure l.35-38 — BatchFailureDetail passa a declarar `fileName`/`message` diretamente), `fileResults`/`diagnostics` (l.309-310, 244-250, 447-453), createBatchResult (l.253-296) e o retorno `batch:` (l.487). Remover `onStageProgress` (l.94, 323-324 — manter `onProgress(preparationProgress)` —, 423-428).
2) src/features/gradebook/import/use-import-batch.ts:1325-1331: ANTES `result.batch?.files.slice(0, 50).forEach((file, index) => sourcePositions.current.set(file.id, index));` DEPOIS `result.fileIds.slice(0, 50).forEach((id, index) => sourcePositions.current.set(id, index));` (o try/catch e o `?.` deixam de ser necessários).
3) Testes a ajustar: trocar `result.failures` por `result.failureDetails.map(({ fileName, message }) => ({ fileName, message }))` e remover as asserções de `batch.status/summary` (import-manifest.test.ts:91-92,175-206,233; synthetic-import-batch.test.ts:99-461; import-structure.test.ts:177); remover o uso de onStageProgress em import-manifest.test.ts:139.
4) Remover scripts/gradebook/benchmark-workbook-workers-v1.mjs (referencia arquivos inexistentes) e sua menção em docs/gradebook/IMPORT_PERFORMANCE_V11.md:738.
5) A remoção dos tipos de lote em shared/gradebook-contracts/imports/import-contract-v1.ts:115-169 e do teste tests/gradebook/import-audit-contracts/import-audit-contract-v1.test.ts:118 exige issue [BN][CONTRATO] própria; até lá, os tipos ficam só sem uso.
Validar com tsc e `npx vitest run tests/gradebook/import/synthetic-import-batch.test.ts`.

**Ganho**

~90 linhas a menos em import-batch.ts, menos alocação por arquivo importado e remoção de um script de benchmark que não roda.

**Risco / cuidados da correção**

Baixo; exige atualização de vários testes que hoje verificam apenas esses campos.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Em produção, use-import-batch.ts:1325-1333 usa só `result.batch?.files` (posição por id) e `result.failureDetails`, e teacher-workbook-preparation-v1.ts:77-79 usa `successes` e `failureDetails[0]?.diagnostic.code`. `result.failures`, `batch.status/summary/diagnostics` e `onStageProgress` (l.94, 324, 423-428) não têm consumidor em src/server/functions/workers. O único outro usuário de onStageProgress é scripts/gradebook/benchmark-workbook-workers-v1.mjs:348, e esse script está quebrado: lê src/features/gradebook/import/sheetjs-source-v1.ts e public/vendor/sheetjs/0.20.3/..., que não existem (conferido com ls). O próprio script também se recusa a rodar fora de um checkout antigo. A correção é coerente: troca `batch` pela lista de ids na ordem do laço e deixa os tipos do contrato para uma issue [BN][CONTRATO] própria, como manda o AGENTS.md. A severidade baixa é justa, porque a alteração exige ajustar vários testes.

</details>

---

### ENX-171 · BAIXA · countWorkbookOperationalClassesV1 e workbookClassComponentsV1 existem só para testes

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-batch.ts:105-145`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L105-L145) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`tests/gradebook/import/synthetic-import-batch.test.ts:5-9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/synthetic-import-batch.test.ts#L5-L9)<br>[`tests/gradebook/import/synthetic-import-batch.test.ts:190-193`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/synthetic-import-batch.test.ts#L190-L193)<br>[`tests/gradebook/import/bounded-import-queue.test.ts:36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/bounded-import-queue.test.ts#L36) |

**Evidência**

`````ts
import-batch.ts:119 `export function countWorkbookOperationalClassesV1(summary: WorkbookSummary): number {` e :124 `export function workbookClassComponentsV1(classroom: ClassRecognition): readonly WorkbookOperationalComponentV1[] {`. Grep no repositório: únicos usos em tests/gradebook/import/synthetic-import-batch.test.ts:5,9,190-192 e no mock tests/gradebook/import/bounded-import-queue.test.ts:36 (`countWorkbookOperationalClassesV1: () => 1`). Nenhum arquivo de src/, server/, functions/ ou workers/ importa essas funções.
`````

**Problema**

Duas funções exportadas de produção (e seus auxiliares isOperationalTermSheet/operationalComponentKey, a interface WorkbookOperationalComponentV1 e 4 imports) são mantidas só para serem testadas; o código de produção nunca as executa. Aumentam o módulo carregado também no worker do OneDrive (que importa import-batch.ts) e sugerem um uso que não existe.

**Correção necessária (passo a passo, linha a linha)**

Em src/features/gradebook/import/import-batch.ts remover: linhas 80-83 (interface WorkbookOperationalComponentV1), 105-145 (isOperationalTermSheet, operationalComponentKey, countWorkbookOperationalClassesV1, workbookClassComponentsV1) e os imports que ficam sem uso: l.13 `comparePtBrNumericLabelsV1`, l.14 `PT_BR_COLLATOR_V1`, l.25 `normalizeStudentNameV1 as normalizeOperationalLabel`, e de l.16-23 os tipos `ClassRecognition` e `GradeSheetRecognition` (conferir com tsc que não restam usos). Pontos que referenciam o código removido (todos testes): tests/gradebook/import/synthetic-import-batch.test.ts:5, :9 e o bloco de asserções :190-193 (remover as duas expectativas, mantendo `expect(summary.classes).toHaveLength(1)`); tests/gradebook/import/bounded-import-queue.test.ts:36 (remover a chave do mock). Sem migrations/contratos. Validar com `npm run typecheck`/`npx tsc -b` e `npx vitest run tests/gradebook/import/synthetic-import-batch.test.ts`.

**Ganho**

~45 linhas e 5 imports a menos em um módulo carregado no navegador e no worker do OneDrive; menos código sem consumidor.

**Risco / cuidados da correção**

Nenhum para produção (sem chamadores).

<details><summary>Notas da verificação</summary>

Verificador: O Grep confirma: countWorkbookOperationalClassesV1 (import-batch.ts:119) e workbookClassComponentsV1 (l.124) só são usadas em tests/gradebook/import/synthetic-import-batch.test.ts:5,9,190-193 e no mock de bounded-import-queue.test.ts:36. Os auxiliares isOperationalTermSheet/operationalComponentKey (l.105-117), a interface WorkbookOperationalComponentV1 (l.80-83) e os imports comparePtBrNumericLabelsV1 (l.13), PT_BR_COLLATOR_V1 (l.14), ClassRecognition/GradeSheetRecognition (l.19-20) e normalizeOperationalLabel (l.25) só servem a essas funções. A análise estática (deadcode-unused.txt:457) também aponta a função. A remoção é segura e lista todos os pontos de referência.

</details>

---

### ENX-172 · BAIXA · nowMs/elapsedMs/failureMessage copiados em quatro arquivos da importação, com fallback inalcançável para Date.now

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-batch.ts:160-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L160-L172) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`src/features/gradebook/import/use-import-batch.ts:241-253`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L241-L253)<br>[`src/features/gradebook/import/workbook-reader.ts:32-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-reader.ts#L32-L40)<br>[`src/features/gradebook/import/import-persistence-client-v9.ts:22-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-persistence-client-v9.ts#L22-L26) |

**Evidência**

`````ts
import-batch.ts:160-172 `function failureMessage(cause, fallback) {...} function nowMs(): number { return typeof globalThis.performance?.now === 'function' ? globalThis.performance.now() : Date.now(); } function elapsedMs(startedAt) { return Math.round((nowMs() - startedAt) * 10) / 10; }`. Cópias idênticas: use-import-batch.ts:241-253 (as três), workbook-reader.ts:32-40 (nowMs, elapsedMs) e import-persistence-client-v9.ts:22-26 (nowMs).
`````

**Problema**

A mesma lógica de tempo está copiada em quatro arquivos do fluxo de importação: nowMs e elapsedMs em import-batch.ts:164-172, use-import-batch.ts:245-253 e workbook-reader.ts:32-40, e nowMs em import-persistence-client-v9.ts:22-26. failureMessage está duplicada em import-batch.ts:160-162 e use-import-batch.ts:241-243. O ramo `Date.now()` nunca é usado, porque navegadores suportados, Cloudflare Workers e Node ≥ 16 têm performance.now. Mudar a precisão do arredondamento (`Math.round(... * 10) / 10`) exige editar três cópias, e elas podem divergir.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/gradebook/import/workbook-reader.ts:32-40. Transformar em exportação única e simplificada: `export const nowMs = (): number => performance.now();` e `export function elapsedMs(startedAt: number): number { return Math.round((nowMs() - startedAt) * 10) / 10; }`.
2) src/features/gradebook/import/import-batch.ts. Remover as l.164-172 e estender o import da l.24: `import { elapsedMs, nowMs, readWorkbookData, type WorkbookReadTimingV1 } from './workbook-reader';`. Exportar failureMessage (l.160): `export function failureMessage(...)`.
3) src/features/gradebook/import/use-import-batch.ts. Remover as l.241-253. Acrescentar `failureMessage` ao import de './import-batch' (l.10-16) e criar `import { elapsedMs, nowMs } from './workbook-reader';`. Esse módulo já faz parte do mesmo grafo, via import-batch.
4) src/features/gradebook/import/import-persistence-client-v9.ts. Remover nowMs (l.22-26) e trocar as quatro chamadas (l.89, 91, 93 e 142) por `performance.now()`. Isso evita que o cliente HTTP de gravação passe a depender do leitor de planilhas.
Os spies `vi.spyOn(performance, 'now')` dos testes continuam funcionando, porque a chamada acontece em tempo de execução. Validar com `npx tsc -b` e `npx vitest run tests/gradebook/import/synthetic-import-batch.test.ts tests/gradebook/import/bounded-import-queue.test.ts`.

**Ganho**

~25 linhas a menos e uma única definição de tempo/mensagem no fluxo de importação.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: As cópias existem (import-batch.ts:160-172, use-import-batch.ts:241-253, workbook-reader.ts:32-40, import-persistence-client-v9.ts:22-26), e o fallback Date.now nunca roda nos ambientes suportados. Os testes espionam performance.now (bounded-import-queue.test.ts:730 e synthetic-import-batch.test.ts:258), o que continua funcionando com chamada direta. Porém a correção proposta faria import-persistence-client-v9.ts importar workbook-reader.ts, que depende do reconhecedor, da Relação e do leitor do Relatório. Isso liga o cliente HTTP de gravação ao leitor de planilhas sem necessidade. Ajusto a correção para que o cliente HTTP chame performance.now() direto.

</details>

---

### ENX-173 · BAIXA · progressValue repete em if/else a tabela de estágios que já existe

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-panel.tsx:32-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L32-L53) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C26 |

**Evidência**

`````tsx
import-panel.tsx:21-30 `const PROGRESS_STAGE = { preparing: [..., 10], recognizing: [..., 20], roster: [..., 35], grades: [..., 65], recovery: [..., 75], compacting: [..., 85], saving: [..., 95], completed: [..., 100] }` e 36-51 `let next: 20 | 35 | 65 | 75 | 85 | 95 | 100; if (progress.stage === 'preparing') { next = 20; } else if (progress.stage === 'recognizing') { next = 35; } ... else { next = 100; }` — cada `next` é exatamente a base do estágio seguinte da própria tabela.
`````

**Problema**

Duas fontes para a mesma sequência: mudar um percentual em PROGRESS_STAGE exige lembrar de alterar o if/else (o tipo literal de `next` também), senão a barra recua ou salta.

**Correção necessária (passo a passo, linha a linha)**

Substituir as linhas 32-53 por:
```ts
const STAGE_ORDER = Object.keys(PROGRESS_STAGE) as (keyof typeof PROGRESS_STAGE)[];
function progressValue(progress: ImportFlowProgressV9): number {
  const index = STAGE_ORDER.indexOf(progress.stage);
  const base = PROGRESS_STAGE[progress.stage][1];
  const next = PROGRESS_STAGE[STAGE_ORDER[index + 1] ?? 'completed'][1];
  const fraction = progress.total > 0 ? Math.min(1, progress.current / progress.total) : 0;
  return Math.round(base + (next - base) * fraction);
}
```
('completed' resulta em 100 porque next=base=100). ImportProgressV1 (l.525, 529) continua igual. Validar com o teste de progresso existente da importação (tests/gradebook/import-manifest/import-manifest.test.ts) e tsc.

**Ganho**

~15 linhas a menos e uma única tabela de percentuais.

**Risco / cuidados da correção**

Muito baixo; valores idênticos aos atuais.

<details><summary>Notas da verificação</summary>

Verificador: import-panel.tsx:32-53 repete em if/else exatamente a base do estágio seguinte de PROGRESS_STAGE (l.21-30). Conferi a substituição proposta pela ordem de Object.keys: preparing→20, recognizing→35, roster→65, grades→75, recovery→85, compacting→95, saving→100, e completed→100, porque o índice seguinte não existe e o fallback é 'completed'. Os valores são idênticos aos atuais. A simplificação é correta, deixa uma única tabela e tem risco mínimo.

</details>

---

### ENX-174 · BAIXA · Avisos da Relação filtrados duas vezes (conjunto + checagem no componente)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-panel.tsx:148-195`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L148-L195) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`src/features/gradebook/import/import-panel.tsx:607-617`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L607-L617) |

**Evidência**

`````tsx
import-panel.tsx:148-150 `const warnings = relationWarningsV1(response).filter((warning) => !AUDITED_WARNING_CODES_V1.has(warning.code));`, 176-179 `const AUDITED_WARNING_CODES_V1: ReadonlySet<string> = new Set(['student-name-mismatch','student-not-in-relation']);` e 187-189 `function RelationWarningV1({ warning }) { if (warning.code === 'student-name-mismatch' || warning.code === 'student-not-in-relation') return null;`; 164 `key={`${warning.code}:...:${'relatedClassCode' in warning ? warning.relatedClassCode : ''}`}`. O tipo GradebookRelationWarningV9 (shared/.../import-persistence-transport-v9.ts:222-240) tem exatamente três códigos; só 'movement-spelling' é exibido.
`````

**Problema**

A mesma regra ('só movement-spelling aparece aqui') está escrita em dois lugares com mecanismos diferentes; a segunda checagem existe só para estreitar o tipo, e o `'relatedClassCode' in warning` da key repete o mesmo estreitamento.

**Correção necessária (passo a passo, linha a linha)**

Criar um type guard e usá-lo nos dois pontos:
```ts
type MovementSpellingV1 = Extract<GradebookRelationWarningV9, { code: 'movement-spelling' }>;
const isMovementSpellingV1 = (w: GradebookRelationWarningV9): w is MovementSpellingV1 => w.code === 'movement-spelling';
```
l.148-150 → `const warnings = relationWarningsV1(response).filter(isMovementSpellingV1);`; l.162-167 → `{warnings.map((w) => (<li key={`${w.classCode}:${w.number}:${w.relatedClassCode}`}>Movimentação ligada entre {w.classCode} e {w.relatedClassCode}. Confira a grafia.</li>))}`; remover RelationWarningV1 (187-195) e AUDITED_WARNING_CODES_V1 (175-179); em auditedProblemsV1 (611-613) usar `.filter((w) => !isMovementSpellingV1(w))` (combinado com a contagem única do achado de chaves duplicadas). Validar com tsc e os testes de import-panel.

**Ganho**

~15 linhas a menos e uma só regra para separar avisos exibidos de avisos auditados.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: A mesma regra ('só movement-spelling aparece no alerta') está em AUDITED_WARNING_CODES_V1 (l.176-179) com o filtro da l.148-150 e de novo em RelationWarningV1 (l.187-195), que só existe para estreitar o tipo. O `'relatedClassCode' in warning` da key (l.164) repete o estreitamento. GradebookRelationWarningV9 (import-persistence-transport-v9.ts:222-240) tem exatamente três códigos, então o type guard proposto é equivalente. auditedProblemsV1 (l.607-617) também é coberto. A simplificação é correta e pequena.

</details>

---

### ENX-175 · BAIXA · Funções exportadas sem consumidor (stageLabel, noteCount, trimesterSheets, recoverySheets), formatNote/'official-zero' só para teste e checagem de trimestre repetida

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/spreadsheet-recognizer.ts:457-988`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L457-L988) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`tests/gradebook/import/decimal-grades-837.test.ts:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/decimal-grades-837.test.ts#L28)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:795`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L795) |

**Evidência**

`````ts
spreadsheet-recognizer.ts:457 `export function stageLabel(stage: GradeStage): string {`
:967-971 `export function formatNote(note: NoteValue | null): string { ... return note.kind === 'official-zero' ? `${formatted} (0,1)` : formatted; }`
:973 `export function noteCount(values: Array<NoteValue | null>): number {`
:977 `export function trimesterSheets(sheets: GradeSheetRecognition[]): GradeSheetRecognition[] {`
:986 `export function recoverySheets(sheets: GradeSheetRecognition[]): GradeSheetRecognition[] {`
:76-77 `// official-zero remains readable for historical evidence, never emitted for new 0.1 grades.` / `kind: 'manual' | 'formula' | 'official-zero' | 'legacy-zero' | 'negative';`
Grep no repositório: stageLabel(, noteCount, trimesterSheets, recoverySheets não têm nenhuma referência fora da própria declaração; formatNote só em tests/gradebook/import/decimal-grades-837.test.ts:8,28; readNote nunca produz 'official-zero'. A mesma checagem de trimestre aparece em 560, 635, 717, 795-798 e 977-984.
`````

**Problema**

stageLabel (457-470), noteCount (973-975), trimesterSheets (977-984) e recoverySheets (986-988) são exports sem nenhuma referência no repositório. formatNote (967-971) só é usado por tests/gradebook/import/decimal-grades-837.test.ts:28 e ainda trata o kind 'official-zero', que o comentário da linha 76 diz não ser mais emitido (readNote, 328-342, nunca o produz). A condição 'é aba de trimestre' está escrita várias vezes no arquivo (560, 635, 717 e 977-984), embora isTrimesterStageV1 exista em 795-798 sem ser reutilizada, o que convida a divergências.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar stageLabel (457-470), formatNote (967-971), noteCount (973-975), trimesterSheets (977-984) e recoverySheets (986-988).
2) Mover isTrimesterStageV1 (795-798) para logo depois de stageFromToken (455) e reutilizá-la:
- linha 560: ANTES `if (stage !== 'trimester-1' && stage !== 'trimester-2' && stage !== 'trimester-3') return [];` → DEPOIS `if (!isTrimesterStageV1(stage)) return [];`
- linha 635: `const readGrades = isTrimesterStageV1(stage);`
- linha 717: `const isTerm = isTrimesterStageV1(stage);` (equivalente, porque GradeStage só tem overview, trimester-1..3 e recovery).
3) Só se o índice 0 não for aplicado: tirar 'official-zero' da união de kind (77) e o ramo `if (value?.kind === 'official-zero') officialZeros += 1;` (769). Nesse caso, ajustar também tests/gradebook/fixtures/synthetic-teacher-workbooks.ts:316 (remover cells.officialZero e quem o usa) e o teste de tests/gradebook/import/decimal-grades-837.test.ts:86-96, que injeta `{ source: 0.1, value: 0, kind: 'official-zero' }` (manter só a injeção em termResultObservations).
4) tests/gradebook/import/decimal-grades-837.test.ts: remover o import da linha 8 e a asserção da linha 28. A verificação do 0,1 continua pelo pedido canônico (linhas 30-36).
5) Validar com tsc e tests/gradebook/import/decimal-grades-837.test.ts; npm run verify no head final.

**Ganho**

Menos superfície pública e uma única definição da regra 'aba de trimestre' no módulo.

**Risco / cuidados da correção**

Muito baixo: nenhuma referência de produção.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado que stageLabel, noteCount, trimesterSheets e recoverySheets não têm nenhuma referência fora da própria declaração (grep em src, server, shared, tests e scripts). formatNote só aparece em tests/gradebook/import/decimal-grades-837.test.ts:8 e :28. readNote nunca produz 'official-zero'. A checagem de trimestre está repetida em 560, 635, 717 e 977-984, e isTrimesterStageV1 (795-798) não é reutilizada. O ajuste está no passo 2: retirar 'official-zero' da união de kind quebra o tsc em literais de teste que o passo não cita, a saber tests/gradebook/fixtures/synthetic-teacher-workbooks.ts:316 (SYNTHETIC_EXPECTATIONS.cells.officialZero) e tests/gradebook/import/decimal-grades-837.test.ts:89-92 (atribui kind 'official-zero'). Além disso, mover isTrimesterStageV1 para antes do primeiro uso evita o alerta no-use-before-define. Se o achado do índice 0 for aplicado, o passo 2 deixa de ser necessário.

</details>

---

### ENX-176 · BAIXA · Reconhecedor ainda calcula o modelo legado NoteValue (readNote, eligible*, contadores formulas/officialZeros) que nenhum código de produção lê

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/spreadsheet-recognizer.ts:594-623`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L594-L623) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/spreadsheet-recognizer.ts:73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L73)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:328`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L328)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:413`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L413)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:515`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L515)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:657`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L657)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:763`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L763)<br>[`src/features/gradebook/import/canonical-import-v9.ts:151`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L151)<br>[`server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts:60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts#L60) |

**Evidência**

`````ts
spreadsheet-recognizer.ts:600-612:
    quantitativeAssessments: readGrades
      ? [readNote(sheet, `R${row}`), readNote(sheet, `S${row}`)]
      : [null, null],
    quantitativeTotal: readGrades ? readNote(sheet, `T${row}`) : null,
    parallel: readGrades ? readNote(sheet, `Z${row}`) : null,
    ...readNote(sheet, `${slot.studentValueColumn}${row}`)...
    official: readGrades ? readNote(sheet, `AM${row}`) : null,
    annual: readGrades ? readNote(sheet, `AN${row}`) : null,
:520-527  trimester1: readNote(sheet, `R${row}`), ... originalAnnual: readNote(sheet, `AB${row}`),
:541-549  eligibleTrimester1: applicabilityTrimester1.classification === 'numeric' && ...
:763-771  let formulas = 0; let officialZeros = 0; for (...) for (const value of recognitionValues(student)) {...}
:648      status: textAt(sheet, `G${row}`),
Grep em src/ server/ workers/ shared/ functions/: 'quantitativeAssessments', 'eligibleTrimester', 'applicabilityTrimester', 'originalTrimester', 'recognitionValues' só aparecem neste arquivo; '.formulas', 'officialZeros' e 'student.status' não têm leitor de produção (só testes). canonical-import-v9.ts:151: "// Never prefer a legacy NoteValue.value that may already have collapsed it to zero." Os consumidores reais leem apenas termResultObservations.officialTermGrade (canonical-import-v9.ts:442-452; audit-rules-v1.ts:311,360; import-diagnostics-v1.ts:570-578) e recovery.resultObservations.trimester1..3/totalAfterRecovery (canonical-import-v9.ts:533-555; import-diagnostics-v1.ts:591-615).
`````

**Problema**

Em cada aluno de cada aba de trimestre, termGradesV1 (594-623) executa 16 chamadas a readNote (R, S, T, Z, AA..AJ, AK, AM e AN). Nas abas de recuperação, recognizeRecovery (515-551) executa mais 8 readNote e calcula as flags eligibleTrimester1..3. Depois, recognizeGradeSheet percorre tudo outra vez em recognitionValues (657-682) para contar formulas/officialZeros (763-771, 789-790). Nenhum desses campos é lido em produção. O builder canônico (canonical-import-v9.ts), as regras de Auditoria (audit-rules-v1.ts) e os diagnósticos (import-diagnostics-v1.ts) usam apenas snapshotCellsV8, termResultObservations e recovery.resultObservations. O próprio builder avisa em canonical-import-v9.ts:151: "Never prefer a legacy NoteValue.value". O resultado é cerca de 150 linhas e 2 tipos (NoteValue e partes de RecoveryRecognition/StudentRecognition) mantidos só por testes. Também sobrevive uma segunda leitura das mesmas células com regras próprias (readNote 328-342 aceita texto numérico como 'manual' e devolve zero digitado em AM como 'legacy-zero' 0, enquanto o caminho canônico devolve null). Hoje isso não altera o resultado, mas um consumidor futuro de student.official obteria um valor diferente do importado. O custo de CPU e memória é pequeno (leituras diretas de células) diante do parse do SheetJS, no navegador e no Worker de sincronização. Atenção: em tests/gradebook/source/synthetic-source.test.ts esses campos são a única implementação dos itens CELL-001..009, ID-002..005 e REC-001..005 da docs/gradebook/TEST_MATRIX.md (documentação canônica).

**Correção necessária (passo a passo, linha a linha)**

1) spreadsheet-recognizer.ts. Apagar NoteValue (73-80), readNote (328-342), recognitionValues (657-682), o laço de contagem (763-771) e os campos formulas/officialZeros (156-157 no tipo; 789-790 no retorno). Em StudentRecognition (112-127), remover quantitativeAssessments, quantitativeTotal, parallel, qualitative, qualitativeTotal, official e annual (117-123). Manter `status` (linha 648), porque é a única implementação de ID-002/ID-004/ID-005; retire-o só se a TEST_MATRIX for atualizada no mesmo PR.
2) Trocar termGradesV1 por uma função só de observações. ANTES (649): `...termGradesV1(sheet, row, readGrades),`. DEPOIS: `termResultObservations: readGrades ? termResultObservationsV1(sheet, row) : null,` com `function termResultObservationsV1(sheet: Worksheet, row: number): GradebookImportTermResultObservationsV4 { return { quantitativeTotal: readResultCellObservationV4(sheet, `T${row}`), parallelAssessment: readResultCellObservationV4(sheet, `Z${row}`), qualitativeTotal: readResultCellObservationV4(sheet, `AK${row}`), officialTermGrade: readResultCellObservationV4(sheet, `AM${row}`), annualAccumulatedTotal: readResultCellObservationV4(sheet, `AN${row}`) }; }`. O contrato compartilhado GradebookImportTermResultObservationsV4 não muda.
3) RecoveryRecognition (93-110) e recognizeRecovery (515-551). Remover os 8 campos NoteValue (94-101 e 520-527) e eligibleTrimester1..3 (107-109 e 541-549). Manter resultObservations e applicabilityTrimester1..3, porque são a única implementação de REC-002/REC-006/REC-007. Retirar readRecoveryApplicability (413-442), applicabilityRawValueV3 (352-357) e o import da linha 15 só em issue [BN] que atualize esses itens da TEST_MATRIX. O objeto recovery continua não nulo, pois canonical-import-v9.ts:530 filtra `student.recovery !== null`.
4) Testes: reescrever, não apagar. Em tests/gradebook/source/synthetic-source.test.ts:
- CELL-001..009 (106-150) e 'separa AA3...' (294-311): reconhecer com `{ fileSha256, captureValues: true }` e verificar sheet.snapshotCellsV8 para R/S/Z/AA..AJ, ou o pedido de createGradebookCanonicalImportRequestV9 (milésimos, null, ['u']).
- 'preserva T, AK, AM e AN' (313-320) e ID-002..005 (159-182): usar student.termResultObservations (ex.: officialTermGrade.classification 'formula-nonzero' com cachedValue 9.5).
- REC-001/003/004/005 (229-269): usar recovery.resultObservations.
- REC-002 e o teste 271-291: comparar applicabilityTrimester* (classification 'numeric' e rawValue 1) em vez de eligible*.
Atualizar SYNTHETIC_EXPECTATIONS.cells (tests/gradebook/fixtures/synthetic-teacher-workbooks.ts:315-321) e .recovery.eligible para o formato de observação. Em tests/gradebook/import/decimal-grades-837.test.ts, remover o import da linha 8 e as asserções 23-29; no teste das linhas 86-96, manter só a injeção em termResultObservations. Ajustar os literais de StudentRecognition/GradeSheetRecognition em authoritative-snapshot-862.test.ts, import-diagnostics-v1.test.ts, relational-v9-contract.test.ts, synthetic-import-batch.test.ts, wave-21-assessment-fidelity-integration.test.ts e workbook-reader-equivalence-v1.test.ts (localizar com `grep -rnE "quantitativeAssessments|officialZeros|formulas:|eligibleTrimester|official:|annual:" tests`).
5) Validação: antes da mudança, gravar fora do repositório o pedido canônico e o pedido de Auditoria (createGradebookCanonicalImportRequestV9 + gradebookImportDiagnosticsAuditRequestV1) das fixtures sintéticas e exigir igualdade profunda depois. Rodar tsc, tests/gradebook/import, tests/gradebook/source, tests/gradebook/onedrive-sync/teacher-workbook-preparation-v1.test.ts e, no head final, npm run verify.

**Ganho**

Remove cerca de 150 linhas e 4 tipos de produção, reduz CPU e memória por planilha no navegador e no Worker de sincronização e elimina uma segunda interpretação das células de nota que contradiz o núcleo canônico.

**Risco / cuidados da correção**

O importador é homologado (AGENTS.md): a mudança só pode apagar campos sem leitor; exigir igualdade byte a byte do pacote canônico e do pedido de Auditoria antes/depois nas fixtures. Muitos testes literais precisam ser reescritos.

<details><summary>Notas da verificação</summary>

Verificador: O código morto existe: grep em src/, server/, shared/, workers/ e functions/ mostra que quantitativeAssessments, quantitativeTotal, parallel, qualitative, qualitativeTotal, official, annual, recovery.trimester1..originalAnnual (NoteValue), eligibleTrimester*, formulas e officialZeros só são lidos dentro do próprio spreadsheet-recognizer.ts (recognitionValues, 657-682) e em testes. Os consumidores reais leem snapshotCellsV8, termResultObservations e recovery.resultObservations (canonical-import-v9.ts:442-452 e 533-555; audit-rules-v1.ts:360; import-diagnostics-v1.ts:591). Três pontos precisam de correção: (1) o argumento de que as duas leituras produzem resultados divergentes não se sustenta nos exemplos citados. O texto "7,5" vira 'invalid-text' na observação, mas cellFromObservation chama textCellV9 (canonical-import-v9.ts:202-203, 171-174), que também o lê como 7,5. A fórmula com cache 0 resulta em null nos dois caminhos (canonical-import-v9.ts:194-196). Há só regras paralelas sem consumidor. (2) O custo de CPU é pequeno diante do parse do SheetJS. A severidade justa é baixa. (3) A correção proposta manda remover asserções. Porém, em tests/gradebook/source/synthetic-source.test.ts esses campos são a única implementação dos itens canônicos da docs/gradebook/TEST_MATRIX.md: CELL-001..009, ID-002..005 e REC-001..005 (testes nas linhas 106-150, 159-182, 229-291 e 313-320). Por isso, os testes devem ser reescritos para o caminho atual, não apagados. Além disso, a aplicabilidade AC/AD/AE (REC-002/006/007) e o status G (ID-002/004/005) não têm outra implementação. Retirá-los exige atualizar a TEST_MATRIX, que é a documentação canônica.

</details>

---

### ENX-177 · BAIXA · Resumo do reconhecimento monta classes, lista de abas e dimensões que só testes leem, e workbook-reader ainda recria as abas para corrigir essas dimensões

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/spreadsheet-recognizer.ts:849-964`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L849-L964) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/workbook-reader.ts:42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-reader.ts#L42)<br>[`src/features/gradebook/import/workbook-reader.ts:128`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-reader.ts#L128)<br>[`src/features/gradebook/import/import-batch.ts:119`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L119)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:504`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L504)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:177`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L177) |

**Evidência**

`````ts
spreadsheet-recognizer.ts:916-919:
  const sheets = workbook.SheetNames.map((name) => {
    const dimensions = worksheetDimensions(workbook.Sheets[name] ?? {}, xlsx);
    return { ...dimensions, name };
  });
:959  classes: buildClasses(gradeSheets),
:961-963  unrecognizedSheets: workbook.SheetNames.filter((name) => !recognizedNames.has(name) && !auxiliaryNames.has(name)),
:783-786  declaredStudents: declaredStudentsValue !== null && declaredStudentsValue >= 0 ? Math.round(declaredStudentsValue) : null,
workbook-reader.ts:128  summary = preserveOriginalWorksheetDimensions(recognized, parsed, xlsx);
workbook-reader.ts:72-79  sheets: summary.sheets.map(...), gradeSheets: summary.gradeSheets.map((sheet) => ({ ...sheet, ...dimensions.get(sheet.name) })),
Grep em src/server/workers: nenhum leitor de summary.classes, summary.sheets, auxiliarySheets, unrecognizedSheets, sheet.range/rows/columns, declaredStudents, summary.fileName/format/size/parserVersion. ClassRecognition só é usado por workbookClassComponentsV1 (import-batch.ts:124-145), chamado apenas por tests/gradebook/import/synthetic-import-batch.test.ts:192. Produção lê só gradeSheets, academicYear, teacherName e masterRelationV9.
`````

**Problema**

Para cada planilha reconhecida (no navegador e no Worker de sincronização), recognizeWorkbook monta coisas que ninguém lê em produção:
- summary.sheets com as dimensões de todas as abas (916-919);
- summary.classes via buildClasses/addSheetToClassV1, com Set de alunos, ordenações com Collator e comparePtBrNumericLabelsV1 (849-908, 959);
- range/rows/columns de cada aba de notas (747, 775-777).
Depois, workbook-reader.ts:42-80 (preserveOriginalWorksheetDimensions) recria todos os objetos de aba e o resumo só para sobrescrever range/rows/columns com '!fullref' (linha 128). Os consumidores de produção (canonical-import-v9, audit-rules-v1, import-diagnostics-v1, sheet-student-names-v1, use-import-batch e teacher-workbook-preparation-v1) leem apenas gradeSheets (stage, name, className, discipline, disciplineIndex, declaredStage, assessmentDefinitions, students, snapshotCellsV8, auditV1), academicYear, teacherName e masterRelationV9. Em import-batch.ts, countWorkbookOperationalClassesV1 e workbookClassComponentsV1 (119-145) também só são usados por tests/gradebook/import/synthetic-import-batch.test.ts e por um mock em bounded-import-queue.test.ts:36. Os campos declaredStudents, auxiliarySheets e unrecognizedSheets também não têm leitor em produção, mas implementam os itens SRC-003, SRC-006 e SRC-007 da TEST_MATRIX.

**Correção necessária (passo a passo, linha a linha)**

1) spreadsheet-recognizer.ts:
- Apagar ClassRecognition (177-185), ClassGroupV1, addSheetToClassV1 e buildClasses (849-908), stageShortLabel (472-485, usado só na 865) e o import de comparePtBrNumericLabelsV1 (linha 1, usado só em 902/907).
- Apagar SheetSummary (187-192) e os campos `sheets` (201) e `classes` (203) de WorkbookSummary, junto com as linhas 916-919, 957 e 959.
- Apagar range/rows/columns de GradeSheetRecognition (145-147) e as linhas 747 e 775-777. worksheetDimensions (504-513) fica sem uso e deve ser apagada.
- Não remover declaredStudents, auxiliarySheets nem unrecognizedSheets: implementam SRC-003/SRC-006/SRC-007 da docs/gradebook/TEST_MATRIX.md. Retirá-los só com issue [BN] que atualize a TEST_MATRIX (e docs/gradebook/REAL_DATA_VALIDATION.md, que usa a 'contagem declarada em J1').
2) workbook-reader.ts: apagar originalWorksheetDimensions (42-58) e preserveOriginalWorksheetDimensions (60-80). As linhas 122-131 passam a ser `summary = recognizeWorkbook(file, parsed, xlsx, { fileSha256: manifest.sha256, captureValues });`.
3) import-batch.ts: apagar o tipo WorkbookOperationalComponentV1 (80-83), isOperationalTermSheet (105-109), operationalComponentKey (111-117), countWorkbookOperationalClassesV1 (119-122) e workbookClassComponentsV1 (124-145). Apagar também os imports que ficam sem uso: comparePtBrNumericLabelsV1 (13), PT_BR_COLLATOR_V1 (14), `type ClassRecognition` e `type GradeSheetRecognition` (19-20) e normalizeOperationalLabel (25).
4) Testes:
- tests/gradebook/import/synthetic-import-batch.test.ts: remover os imports 5, 9 e 13 e o caso das linhas 169-194; remover `sheets: []`/`classes: []` e range/rows/columns dos literais (71-73, 183).
- tests/gradebook/import/bounded-import-queue.test.ts:36: remover a função do mock.
- authoritative-snapshot-862.test.ts (33-35, 122, 124), import-diagnostics-v1.test.ts (100, 104-106, 152) e relational-v9-contract.test.ts (66-68, 130, 132): remover range/rows/columns, sheets e classes dos literais.
- tests/gradebook/source/synthetic-source.test.ts:189-227 (ID-007): reescrever comparando `first.gradeSheets.map(({ className, discipline, disciplineIndex, stage, students }) => ...)` com o mesmo de `second`, em vez de summary.classes.
5) docs/gradebook/IMPORT_PERFORMANCE_V11.md:194: retirar 'inclui preservação das dimensões' da descrição de recognizeWorkbookMs.
6) Validação: igualdade profunda do pedido canônico e do pedido de Auditoria das fixtures antes e depois; tsc; tests/gradebook/import e tests/gradebook/source; npm run verify no head final.

**Ganho**

Menos ~120 linhas de produção, menos alocações por planilha (cópia de todas as abas em workbook-reader) e fixtures de teste menores.

**Risco / cuidados da correção**

Baixo para o comportamento (nenhum leitor); o trabalho está em atualizar testes que constroem WorkbookSummary literal.

<details><summary>Notas da verificação</summary>

Verificador: Os campos classes, sheets (SheetSummary), range/rows/columns e a cópia de dimensões em workbook-reader.ts de fato não têm leitor em produção. O grep de summary.* no importador e no servidor só encontra gradeSheets, academicYear, teacherName e masterRelationV9, e workbookClassComponentsV1/countWorkbookOperationalClassesV1 só aparecem em testes e mocks. A correção, porém, precisa de ajustes: (1) declaredStudents (J1), auxiliarySheets e unrecognizedSheets implementam itens canônicos da docs/gradebook/TEST_MATRIX.md: SRC-003 'J1, K2, K3 e K4 lidos corretamente', SRC-006 'guia oculta/auxiliar é classificada' e SRC-007 'nome inesperado gera diagnóstico, não descarte silencioso'. Os testes estão em tests/gradebook/source/synthetic-source.test.ts:61-96 e 153-157. Removê-los sem atualizar a TEST_MATRIX viola a regra de que a documentação canônica é a autoridade. (2) O teste ID-007 (synthetic-source.test.ts:189-227) usa summary.classes e precisa ser reescrito, não só ter asserções removidas. (3) Em import-batch.ts, a lista de remoção estava incompleta: isOperationalTermSheet, operationalComponentKey e os imports comparePtBrNumericLabelsV1, PT_BR_COLLATOR_V1, normalizeOperationalLabel e GradeSheetRecognition também ficam sem uso. (4) docs/gradebook/IMPORT_PERFORMANCE_V11.md:194 menciona a 'preservação das dimensões' e precisa de atualização.

</details>

---

### ENX-178 · BAIXA · reportClassKeyV1 é um invólucro de reportClassReferenceV1 com ordem de argumentos trocada

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/student-report-reader-v1.ts:41-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-reader-v1.ts#L41-L43) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/student-report-import-v1.tsx:210`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-import-v1.tsx#L210)<br>[`tests/student-identity/student-report-reader-v1.test.ts:74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/student-report-reader-v1.test.ts#L74) |

**Evidência**

`````ts
student-report-reader-v1.ts:41-43:
export function reportClassKeyV1(classLabel: string, stageLabel: string, shift: string): string {
  return reportClassReferenceV1(classLabel, shift, stageLabel);
}
:151  key: reportClassKeyV1(classLabel, stageLabel, shift),
student-report-import-v1.tsx:210  reportClassReferenceV1(item.label, item.shift, item.stageLabel) === entry.key &&
Único uso externo: tests/student-identity/student-report-reader-v1.test.ts:7,74.
`````

**Problema**

A mesma chave é montada por duas funções com ordens de parâmetros diferentes (stage, shift) × (shift, stage); a tela já usa reportClassReferenceV1 direto. Uma troca acidental de argumentos não é detectada pelo compilador (todos são string) e quebraria a ligação automática das turmas.

**Correção necessária (passo a passo, linha a linha)**

Apagar reportClassKeyV1 (41-43); linha 151 → `key: reportClassReferenceV1(classLabel, shift, stageLabel),`. No teste tests/student-identity/student-report-reader-v1.test.ts:7 trocar o import e na linha 74 usar `reportClassReferenceV1('7A 2026 - MATUTINO', 'MATUTINO', item.stageLabel)`. Validar com tests/student-identity/student-report-reader-v1.test.ts e student-report-import-v1.test.tsx.

**Ganho**

Uma só forma (e uma só ordem de parâmetros) para a chave de turma do relatório.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. reportClassKeyV1 (41-43) só repassa os argumentos a reportClassReferenceV1, com a ordem de stage e shift invertida. O único uso de produção está na linha 151; a tela usa reportClassReferenceV1 diretamente (student-report-import-v1.tsx:210), e o único uso externo é tests/student-identity/student-report-reader-v1.test.ts:7 e :74. Como os três parâmetros são string, uma troca de ordem não é detectada pelo compilador. A correção é trivial e segura. No teste, a linha 74 pode simplesmente ser apagada, porque a linha 73 já verifica a mesma chave com classReferenceV1(item.classLabel, item.shift, item.stageLabel).

</details>

---

### ENX-179 · BAIXA · Etapas de progresso 'roster/grades/recovery/compacting' nunca são emitidas; a barra salta de 35% para 95% e fica em 95–100% durante toda a gravação

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/use-import-batch.ts:59-67`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L59-L67) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/import-panel.tsx:21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L21)<br>[`src/features/gradebook/import/import-panel.tsx:32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L32)<br>[`src/features/gradebook/import/canonical-import-v9.ts:58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L58)<br>[`src/features/gradebook/import/canonical-import-v9.ts:653`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L653) |

**Evidência**

`````ts
use-import-batch.ts:59-67:
export type ImportFlowProgressStageV9 =
  | 'preparing'
  | 'recognizing'
  | 'roster'
  | 'grades'
  | 'recovery'
  | 'compacting'
  | 'saving'
  | 'completed';
:197-199 `request = createGradebookCanonicalImportRequestV9(result, { onWarning: (warning) => maximumWarnings.push(warning), });` (sem onProgress)
server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts:88 `createGradebookCanonicalImportRequestV9(success)` (sem runtime)
canonical-import-v9.ts:582,590,591,614,653,656,657 `runtime.onProgress?.({ stage: 'roster' | 'grades' | 'recovery' | 'compacting', ... })`
import-panel.tsx:21-30 `recognizing: ['Reconhecendo estrutura', 20], roster: [...35], grades: [...65], recovery: [...75], compacting: [...85], saving: ['Salvando no Banco', 95],` e progressValue 32-53.
`````

**Problema**

Nenhum chamador passa onProgress ao builder canônico, então as quatro etapas intermediárias são código morto no tipo, no builder e no painel. Consequência visível: após o reconhecimento (20–35%), a próxima etapa emitida é 'saving', cuja base é 95%; toda a fase de Auditoria + gravação de até 50 planilhas avança só entre 95% e 100%, indicando 'quase pronto' enquanto a parte mais longa ainda está em andamento.

**Correção necessária (passo a passo, linha a linha)**

1) use-import-batch.ts:59-67 → `export type ImportFlowProgressStageV9 = 'preparing' | 'recognizing' | 'saving' | 'completed';`.
2) import-panel.tsx:21-53: trocar PROGRESS_STAGE por faixas início/fim e simplificar progressValue:
```ts
const PROGRESS_STAGE = {
  preparing: ['Preparando e calculando SHA-256', 0, 20],
  recognizing: ['Reconhecendo estrutura', 20, 50],
  saving: ['Salvando no Banco', 50, 100],
  completed: ['Concluído', 100, 100],
} as const;
function progressValue(p: ImportFlowProgressV9): number {
  const [, start, end] = PROGRESS_STAGE[p.stage];
  const fraction = p.total > 0 ? Math.min(1, p.current / p.total) : 0;
  return Math.round(start + (end - start) * fraction);
}
```
(os rótulos são os existentes; nenhum texto novo).
3) canonical-import-v9.ts: remover `onProgress` de CanonicalImportRuntimeV9 (58), o tipo CanonicalImportProgressV9 se ficar sem uso e as sete chamadas `runtime.onProgress?.(...)`.
4) Validar com tests de import-panel (tests/gradebook/import/import-result-rows-v1.test.tsx) e tsc.

**Ganho**

Remove código morto em três arquivos e torna a barra de progresso fiel à duração real das etapas.

**Risco / cuidados da correção**

Baixo; apenas apresentação.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Nenhum chamador passa onProgress ao builder: use-import-batch.ts:197-199 passa só onWarning e teacher-workbook-preparation-v1.ts:88 não passa runtime. O grep em src, server e tests não encontra outro uso. As etapas 'roster', 'grades', 'recovery' e 'compacting' nunca chegam a setProgress, que só recebe preparing/recognizing (via importWorkbookBatch), 'saving' (847, 1119) e 'completed' (1205, 1409). Com as bases de import-panel.tsx:21-53, o reconhecimento vai até 35% e a gravação começa em 95%, então a barra mostra 'quase pronto' durante a Auditoria e a gravação. A correção remove código morto em três arquivos, reutiliza os rótulos existentes (sem texto novo, regra #846) e só elimina chamadas sem efeito no builder homologado.

</details>

---

### ENX-180 · BAIXA · Funções nowMs/elapsedMs (e failureMessage) copiadas em quatro módulos do importador, com fallback desnecessário

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/use-import-batch.ts:241-253`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L241-L253) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/workbook-reader.ts:32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-reader.ts#L32)<br>[`src/features/gradebook/import/import-batch.ts:164`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L164)<br>[`src/features/gradebook/import/import-persistence-client-v9.ts:22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-persistence-client-v9.ts#L22) |

**Evidência**

`````ts
use-import-batch.ts:245-253:
function nowMs(): number {
  return typeof globalThis.performance?.now === 'function'
    ? globalThis.performance.now()
    : Date.now();
}
function elapsedMs(startedAt: number): number {
  return Math.round((nowMs() - startedAt) * 10) / 10;
}
Cópias idênticas: workbook-reader.ts:32-40, import-batch.ts:164-172, import-persistence-client-v9.ts:22-26; failureMessage idêntica em use-import-batch.ts:241-243 e import-batch.ts:160-162.
`````

**Problema**

A mesma medição de tempo está copiada em quatro arquivos do mesmo módulo; uma mudança de precisão ou de arredondamento precisa ser repetida. O ramo Date.now() é inalcançável nos ambientes suportados (navegadores atuais, Cloudflare Workers e Node de teste têm performance.now).

**Correção necessária (passo a passo, linha a linha)**

Exportar uma única versão do módulo de tempos já existente (import-timing-report-v1.ts), por exemplo `export const elapsedMsV1 = (startedAt: number) => Math.round((performance.now() - startedAt) * 10) / 10;`, e substituir nowMs() por performance.now() nos quatro arquivos; apagar as cópias (use-import-batch.ts:245-253, workbook-reader.ts:32-40, import-batch.ts:164-172, import-persistence-client-v9.ts:22-26). Opcionalmente exportar failureMessage de import-batch.ts e reutilizá-la em use-import-batch.ts. Validar com tests/gradebook/import/*.

**Ganho**

Menos duplicação e um único ponto para a regra de medição.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: nowMs aparece em quatro módulos (workbook-reader.ts:32-36, import-batch.ts:164-168, use-import-batch.ts:245-249 e import-persistence-client-v9.ts:22-26), e elapsedMs em três (workbook-reader.ts:38-40, import-batch.ts:170-172, use-import-batch.ts:251-253). failureMessage aparece em dois (import-batch.ts:160-162, use-import-batch.ts:241-243). performance.now existe em todos os ambientes suportados, inclusive Workers e o Node dos testes, então o ramo Date.now é inalcançável. Exportar a função de import-timing-report-v1.ts é viável: o módulo é TypeScript puro (só importa shared/import-commit-diagnostics-v1) e o comentário 'Browser-only' se refere aos diagnósticos, não a uma restrição técnica. Se preferir não puxá-lo para o bundle do Worker, a função pode ser exportada de workbook-reader.ts, que já é importado por import-batch.ts. Ganho pequeno e real, severidade baixa.

</details>

---

### ENX-181 · BAIXA · Campo de tempo canonicalRostersMs é constante (0/null) e só existe por 'compatibilidade de log' de uma etapa já removida

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/workbook-reader.ts:22-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/workbook-reader.ts#L22-L23) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/import-batch.ts:70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L70)<br>[`src/features/gradebook/import/import-batch.ts:347`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L347)<br>[`src/features/gradebook/import/import-timing-report-v1.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-timing-report-v1.ts#L30) |

**Evidência**

`````ts
workbook-reader.ts:22-23:
  /** Kept in timing output for log compatibility after the retired V6 roster pass was removed. */
  readonly canonicalRostersMs: number | null;
:151  canonicalRostersMs: outcome === 'recognized' ? 0 : null,
import-batch.ts:70 e :347 repassam o campo; import-timing-report-v1.ts:30 o lista em numericKeys. Grep: os prefixos '[gradebook-import-browser-timing]'/'[gradebook-import-client-timing]' não têm nenhum leitor no repositório.
`````

**Problema**

A passagem V6 de rosters foi removida, mas o campo canonicalRostersMs continua declarado (workbook-reader.ts:22-23), gerado sempre como 0 quando há reconhecimento ou null quando falha (151), repassado (import-batch.ts:70 e 347), incluído nas chaves numéricas do relatório (import-timing-report-v1.ts:30) e descrito em docs/gradebook/IMPORT_PERFORMANCE_V11.md:194. Não mede nada e não tem consumidor: o relatório de tempos é copiado manualmente da tela e os prefixos de console não têm leitor no repositório.

**Correção necessária (passo a passo, linha a linha)**

1) workbook-reader.ts: apagar 22-23 (campo e comentário) e a linha 151.
2) import-batch.ts: apagar 70 (campo de ImportWorkbookFileTimingV1) e 347.
3) import-timing-report-v1.ts: apagar 'canonicalRostersMs' da linha 30.
4) Testes: tests/gradebook/import/synthetic-import-batch.test.ts, remover o campo nas linhas 239, 333, 416 e 514.
5) Docs: docs/gradebook/IMPORT_PERFORMANCE_V11.md:194, trocar a célula '`recognizeWorkbookMs`, `canonicalRostersMs`' por '`recognizeWorkbookMs`' e descrever só o reconhecimento (retirar 'passagem retirada continua zero quando medido, sem recriá-la').
6) Validar com tests/gradebook/import/synthetic-import-batch.test.ts, os testes do relatório de tempos e tsc; npm run verify no head final.

**Ganho**

Menos campo morto em três módulos e em testes.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: O campo é de fato constante: workbook-reader.ts:151 grava 0 quando há reconhecimento e null quando falha, e o valor é só repassado (import-batch.ts:70, 347) e sanitizado (import-timing-report-v1.ts:30). Os prefixos de log não têm leitor. A correção estava incompleta: docs/gradebook/IMPORT_PERFORMANCE_V11.md:194 documenta explicitamente o campo ('passagem retirada continua zero quando medido') e precisa ser atualizada no mesmo PR, porque a documentação do Banco é a autoridade. Os testes citados conferem com o grep (tests/gradebook/import/synthetic-import-batch.test.ts:239, 333, 416, 514).

</details>

---

### ENX-182 · BAIXA · Lógica e marcação duplicadas na página do OneDrive ("última" planilha, extensão do nome, listas de fontes e de vínculos)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:460-931`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L460-L931) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C28 |
| Outros locais | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:590-618`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L590-L618)<br>[`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:849-876`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L849-L876)<br>[`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:502`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L502)<br>[`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:756`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L756) |

**Evidência**

`````tsx
lastArrivalV1 (460-467) e lastLinkUpdateV1 (924-931) são o mesmo laço, mudando só o campo:
  if (file.lastAppliedAt && (!last?.lastAppliedAt || file.lastAppliedAt > last.lastAppliedAt)) last = file;
  if (file.lastWrittenAt && (!last?.lastWrittenAt || file.lastWrittenAt > last.lastWrittenAt)) last = file;
A mesma regex aparece duas vezes: 502 `{last.name.replace(/\.(xlsb|xlsx|xlsm|xls)$/iu, '')}` e 756 (idêntica).
A lista de fontes (590-618) e a de alvos de vínculo (849-876) repetem o mesmo <li> (ícone por kind, path truncado, title `${setBy} em ${time(setAt)}`, botão Trash2 com aria-label `Remover ${path}`); a primeira só acrescenta o Chip do ano. O cabeçalho do card (487-516 x 765-779) e as linhas FileRow (165-213) x LinkFileRow (683-729) seguem a mesma estrutura.
`````

**Problema**

Cada ajuste de layout ou acessibilidade (por exemplo, o aria-label de remoção ou o tratamento de extensões .xlsb/.xlsm) precisa ser feito em dois lugares, e as cópias já tendem a divergir: o rótulo do vazio é "Nenhuma fonte escolhida." em uma e "Nenhuma pasta escolhida." na outra, embora as duas aceitem pasta ou arquivo.

**Correção necessária (passo a passo, linha a linha)**

Em onedrive-sync-page-v1.tsx:
1) Substituir lastArrivalV1/lastLinkUpdateV1 por uma função genérica:
  function latestByV1<T>(items: readonly T[], at: (item: T) => number | null | undefined): T | null {
    let last: T | null = null;
    for (const item of items) {
      const value = at(item);
      if (value && (!last || value > (at(last) ?? 0))) last = item;
    }
    return last;
  }
  Chamadores: 485 `latestByV1(status.files, (f) => f.lastAppliedAt)`; 748 `latestByV1(links.files, (f) => f.lastWrittenAt)`.
2) `const workbookTitleV1 = (name: string) => name.replace(/\.(xlsb|xlsx|xlsm|xls)$/iu, '');` usada em 502 e 756.
3) Extrair `ChosenItemsV1({ items, busy, onRemove, badge })` com o <ul> das linhas 590-618, usado em SourcesSection (badge = Chip do ano) e em LinksSection (849-876, sem badge).
Não muda contrato. Testes existentes: tests/gradebook/onedrive-sync/onedrive-sync-links-page-v1.test.tsx e onedrive-sync-page-refresh-v1.test.tsx (procuram pelos textos e aria-labels, que continuam os mesmos).
Validação: `npx vitest run tests/gradebook/onedrive-sync`.

**Ganho**

Cerca de 50 a 60 linhas a menos num arquivo de 1148 linhas, e um único ponto para acessibilidade e formatação das listas.

**Risco / cuidados da correção**

Baixo: refatoração local, cobertos pelos testes de página existentes.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe nas linhas citadas. lastArrivalV1 (460-467) e lastLinkUpdateV1 (924-931) são o mesmo laço com campo diferente, a regex de extensão se repete em 502 e 756, e o <li> de fontes (590-618) e o de alvos de vínculo (849-876) têm a mesma marcação, com aria-label `Remover ${path}`. A refatoração proposta mantém textos e aria-labels, que são o que os testes de página procuram. O latestByV1 genérico está correto. O ganho real é menor que o estimado (cerca de 30 linhas, não 50-60), mas a severidade baixa e a correção continuam adequadas.

</details>

---

### ENX-183 · BAIXA · Fallbacks para formatos antigos do status do OneDrive e rótulos de ações já removidas (código morto)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:1063-1073`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L1063-L1073) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C28 |
| Outros locais | [`shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts:20-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts#L20-L27)<br>[`shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts:149-157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts#L149-L157)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:436-447`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L436-L447)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:868-876`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L868-L876)<br>[`src/adm-preview/onedrive-sync-preview-v1.ts:189-199`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/onedrive-sync-preview-v1.ts#L189-L199)<br>[`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:642-654`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L642-L654) |

**Evidência**

`````tsx
onedrive-sync-page-v1.tsx:1063-1073
  // Before sources existed the status only had one folder per year.
  const sources: SourceV1[] =
    status.sources ??
    status.folders.map((item) => ({ itemId: item.folderId, kind: 'folder' as const, ... }));
:742 const links: LinksV1 = status.links ?? { enabled: false, targets: [], files: [] };
:650 {status.parallelCeiling ? ` de ${status.parallelCeiling}` : ''} · automático
:68-69 'set-wait': 'mudou a espera', 'set-parallel': 'mudou o paralelo',
:86 'set-folder': (detail) => ...; :89-90 'set-wait' / 'set-parallel'
O servidor sempre envia esses campos: sync-coordinator-v1.ts:868-879 (`folders: sources.filter(...)`, `sources,`, `parallelCeiling: SYNC_PARALLEL_MAX_V1`) e :898 (`links: this.linksStatus()`). O Worker é publicado no mesmo workflow das Pages (.github/workflows/deploy-cloudflare-pages.yml). 'set-wait' e 'set-parallel' saíram do contrato em 16-17/11/2026 (commit 00e4729) e os eventos são apagados depois de 30 dias (EVENT_MAX_AGE_MS_V1, sync-coordinator-v1.ts:198 e :307-311). Nenhuma tela envia 'set-folder'; só o servidor (sync-coordinator-v1.ts:436-447, "The older panel chose one folder per year") e a simulação local (src/adm-preview/onedrive-sync-preview-v1.ts:128-133, 189-199) ainda o tratam.
`````

**Problema**

A página mantém compatibilidade com um status de antes da introdução das fontes (meados de novembro de 2026), que o Worker atual nunca produz:
- linhas 1063-1073: `const sources: SourceV1[] = status.sources ?? status.folders.map(...)`, embora o coordenador sempre envie `sources` (sync-coordinator-v1.ts:878) e a migração do formato antigo já ocorra no próprio servidor (sources(), :833-858);
- linha 742: `status.links ?? { enabled: false, targets: [], files: [] }`, embora links sempre venha (:898);
- linha 650: `status.parallelCeiling ? ...`, embora parallelCeiling sempre venha (:880).
O campo `folders` do status (contrato onedrive-sync-contract-v1.ts:149-157; servidor :868-876) só alimenta esse fallback e duplica `sources` em toda resposta de status, lida a cada 10-60 s. A ação 'set-folder' continua no contrato (linhas 20-27) e no servidor (:436-447), sem nenhuma tela que a envie: só o adm-preview a trata (src/adm-preview/onedrive-sync-preview-v1.ts:124-133 e 189-199). ACTION_LABELS e CONTROL_DETAILS ainda têm 'set-wait' e 'set-parallel' (linhas 68-69 e 89-90), ações retiradas em 16-17/11/2026 (commit 00e4729). A seção "Ajustes" (642-654), que restou depois da retirada do controle de paralelismo, só mostra "Leituras ao mesmo tempo: 6 de 6 · automático", um detalhe interno de funcionamento que a regra #846 desaconselha exibir sem necessidade operacional.

**Correção necessária (passo a passo, linha a linha)**

Etapa A (só a página, sem mudar o contrato):
1) onedrive-sync-page-v1.tsx:1063-1073
  ANTES: const sources: SourceV1[] = status.sources ?? status.folders.map((item) => ({ itemId: item.folderId, kind: 'folder' as const, path: item.folderPath, year: item.year, setBy: item.setBy, setAt: item.setAt }));
  DEPOIS: const sources: readonly SourceV1[] = status.sources ?? [];
  (SourcesSection já recebe `readonly SourceV1[]`, linha 556). Remova também o comentário da linha 1063.
2) A partir de 17/12/2026 (30 dias após a retirada), remover 'set-wait'/'set-parallel' de ACTION_LABELS (68-69) e de CONTROL_DETAILS (89-90). Os eventos mais antigos já terão sido apagados por EVENT_MAX_AGE_MS_V1.
3) Decidir com o responsável se SettingsSection (642-654) e o uso na linha 1085 saem da tela. Se saírem, remova a função e a linha `<SettingsSection status={status} />`.
Etapa B (issue [BN][CONTRATO] própria, conforme AGENTS.md):
4) shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts: tornar obrigatórios `sources` (159-170, tirar `.optional()`), `parallelCeiling` (175) e `links` (180); remover `folders` (149-157) e a variante 'set-folder' (20-27).
5) server/gradebook/onedrive-sync/sync-coordinator-v1.ts: remover o `case 'set-folder'` (436-447) e o bloco `folders:` do status (868-876). Manter a migração de sources() (833-858) enquanto houver Durable Object sem a meta 'sources'.
6) src/adm-preview/onedrive-sync-preview-v1.ts: remover `folders` (37-47), trocar o evento de exemplo 'set-folder' (124-133) por um 'add-source' ({ action: 'add-source', year: 2026, path: '...' }) e remover o ramo `if (action === 'set-folder')` (189-199).
7) Fixtures de teste que precisam acompanhar o contrato: tests/gradebook/onedrive-sync/onedrive-sync-route-v1.test.ts:20-32 e tests/gradebook/onedrive-sync/notas-sync-worker-v1.test.ts:33-42. Tirar `folders: []` e acrescentar `sources: []`, `parallelCeiling: 6` e `links: { enabled: false, targets: [], files: [] }` (mais `recalc: false`, se o schema de links exigir), para não falharem no parse.
8) Página, depois do passo 4: linha 742 vira `const links = status.links;`, a linha 650 vira `` de ${status.parallelCeiling}`` sem condição e a linha 1064 vira `const sources = status.sources;`. Remover 'set-folder' de ACTION_LABELS (71) e de CONTROL_DETAILS (86) somente 30 dias após o último evento 'set-folder' registrado. Até lá, eventos antigos ainda podem aparecer no Histórico.
Referências (grep 'set-folder|folderPath|status.folders'): contrato 22-25/153, coordenador 437-442/873, adm-preview 43/129-131/189-197, página 71/86/1066-1069 e as duas fixtures do passo 7. Os usos de `folderPath` em server/gradebook/onedrive-sync/links/* são outro conceito e não mudam.
Validação: `npx vitest run tests/gradebook/onedrive-sync` e o typecheck do `npm run verify`.

**Ganho**

Remove cerca de 40 linhas de compatibilidade morta e um campo duplicado do status lido a cada 10-60 s, e simplifica a ação 'set-folder' no contrato e no servidor.

**Risco / cuidados da correção**

Baixo na página. No contrato e no servidor, a remoção precisa de issue [BN][CONTRATO]; uma aba muito antiga do painel ainda aberta deixaria de conseguir enviar 'set-folder', fluxo que nenhuma tela atual usa.

<details><summary>Notas da verificação</summary>

Verificador: Os fallbacks são mesmo inalcançáveis. status() sempre envia sources, parallelCeiling e links (sync-coordinator-v1.ts:866-899), o Worker sai no mesmo workflow das Pages (deploy-cloudflare-pages.yml:261), nenhuma tela envia 'set-folder' (só o adm-preview trata essa ação) e 'set-wait'/'set-parallel' saíram em 16-17/11/2026 (commit 00e4729), com eventos apagados após 30 dias (EVENT_MAX_AGE_MS_V1, :198 e :307-311). A correção, porém, está incompleta na parte de contrato. Tornar sources/links/parallelCeiling obrigatórios quebra as fixtures de status em tests/gradebook/onedrive-sync/onedrive-sync-route-v1.test.ts:20-32 e notas-sync-worker-v1.test.ts:33-42, que têm `folders: []` e não têm sources, links nem parallelCeiling. Essas fixtures não foram listadas. Também falta dizer que os rótulos de 'set-folder' (linhas 71 e 86) só podem sair 30 dias depois do último evento dessa ação. Seguem os campos completos.

</details>

---

### ENX-184 · BAIXA · Formatadores numéricos pt-BR duplicados em cinco arquivos de Desempenho (gradeText = analyticsGradeV6, percent = analyticsPercentV6)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/analytics-format-v6.ts:1-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/analytics-format-v6.ts#L1-L17) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C28 |
| Outros locais | [`src/features/gradebook/performance/performance-display-v2.tsx:8-10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-display-v2.tsx#L8-L10)<br>[`src/features/gradebook/performance/performance-analysis-panel-v3.tsx:18-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analysis-panel-v3.tsx#L18-L19)<br>[`src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx#L30)<br>[`src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx:9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-term-comparison-panel-v4.tsx#L9)<br>[`src/features/gradebook/performance/performance-analytics-tables-v6.tsx:388-390`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-tables-v6.tsx#L388-L390)<br>[`shared/locale-format-v1.ts:19-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/locale-format-v1.ts#L19-L29) |

**Evidência**

`````ts
analytics-format-v6.ts:1-2
const gradeFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
const formatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
performance-display-v2.tsx:8-10 (idêntico a analyticsGradeV6, linhas 16-17)
const formatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
export const gradeText = (value: number | null) => value === null ? '—' : formatter.format(value / 1000);
performance-analysis-panel-v3.tsx:18-19 (idêntico a analyticsPercentV6)
const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const percent = (value: number | null) => (value === null ? '—' : `${number.format(value)}%`);
performance-dashboard-widgets-v5.tsx:30 `const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });`
performance-term-comparison-panel-v4.tsx:9 (igual)
performance-analytics-tables-v6.tsx:390 `${Number(item.stats.deviation.toFixed(1)).toLocaleString('pt-BR')} p.p.` (cria um Intl novo por célula; o resto do arquivo usa analyticsNumberV6)
shared/locale-format-v1.ts:19-29 já exporta PT_BR_UP_TO_1_DECIMAL_V1 e PT_BR_UP_TO_3_DECIMALS_V1, criados para isso (comentário das linhas 3-8).
`````

**Problema**

A mesma formatação de nota (milésimos com até 3 casas) e de percentual existe em várias cópias. A tabela de instrumentos formata a dispersão de outro jeito que o card de KPIs (charts-v6:97 usa `number(...)`), e cada mudança de apresentação (por exemplo, o arredondamento) precisa ser repetida em 4-5 lugares. Isso contraria o objetivo do shared/locale-format-v1.ts.

**Correção necessária (passo a passo, linha a linha)**

1) analytics-format-v6.ts:1-2
  ANTES: const gradeFormatter = new Intl.NumberFormat(...3); const formatter = new Intl.NumberFormat(...1);
  DEPOIS: import { PT_BR_UP_TO_1_DECIMAL_V1 as formatter, PT_BR_UP_TO_3_DECIMALS_V1 as gradeFormatter } from '../../../../shared/locale-format-v1';
2) performance-display-v2.tsx:8-10
  DEPOIS: export { analyticsGradeV6 as gradeText } from './analytics-format-v6';
  Os chamadores continuam iguais: dashboard-widgets-v5, analysis-panel-v3, student-detail-v2 e council/relational-council-page-v3.tsx.
3) performance-analysis-panel-v3.tsx:18-19: remover as duas constantes e importar `analyticsPercentV6 as percent` de './analytics-format-v6'.
4) performance-dashboard-widgets-v5.tsx:30 e performance-term-comparison-panel-v4.tsx:9: trocar `number.format(x)` por `PT_BR_UP_TO_1_DECIMAL_V1.format(x)` (widgets-v5 linhas 132 e 630).
5) performance-analytics-tables-v6.tsx:388-390
  ANTES: : `${Number(item.stats.deviation.toFixed(1)).toLocaleString('pt-BR')} p.p.`
  DEPOIS: : `${number(item.stats.deviation)} p.p.`  (com `analyticsNumberV6 as number` no import da linha 5)
Validação: `npx vitest run tests/gradebook/performance` (relational-performance-v2.test.ts:1279 cobre o delta; os testes de UI 835/852 comparam textos formatados).

**Ganho**

Remove 5 formatadores duplicados e uma criação de Intl por célula, e deixa uma única fonte para o formato de notas e percentuais nas telas de Desempenho.

**Risco / cuidados da correção**

Muito baixo: mesmas opções do Intl, mesma saída. Na linha 390, `toFixed` arredonda de modo binário e o Intl de modo half-expand; a diferença só aparece em empates exatos de casa decimal.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe. performance-display-v2.tsx:8-10 (gradeText) é idêntico a analyticsGradeV6, e performance-analysis-panel-v3.tsx:18-19 e performance-term-comparison-panel-v4.tsx:9-10 repetem analyticsPercentV6. performance-dashboard-widgets-v5.tsx:30 cria outro formatador, e performance-analytics-tables-v6.tsx:390 usa `Number(x.toFixed(1)).toLocaleString('pt-BR')` (um Intl por célula), enquanto charts-v6:97 formata a mesma dispersão com analyticsNumberV6. shared/locale-format-v1.ts:19-29 já tem os formatadores equivalentes. Importar `analyticsNumberV6 as number` em tables-v6 não conflita com o tipo `number` (charts-v6 já faz isso). gradeText é usado em 4 módulos e a reexportação mantém todos. A severidade baixa é justa.

</details>

---

### ENX-185 · BAIXA · Condição "não fez/zero na lente de instrumentos" repetida três vezes na matriz do painel V3

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-analysis-panel-v3.tsx:34-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analysis-panel-v3.tsx#L34-L143) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C28 |

**Evidência**

`````tsx
performance-analysis-panel-v3.tsx:43
  if (assessments && (reading.notDone || reading.recordedMilli === 0))
:131-132
            {STATE[reading.state] &&
            !(value.lens === 'assessments' && (reading.notDone || reading.recordedMilli === 0)) ? (
:135-136
            {reading.percent !== null &&
            !(value.lens === 'assessments' && (reading.notDone || reading.recordedMilli === 0)) ? (
`````

**Problema**

A mesma regra de exibição (célula granular "não fez" ou "zero" na lente de instrumentos) é avaliada três vezes por célula, em dois lugares, com o mesmo literal. Uma mudança, por exemplo considerar outro estado como granular, exige alterar as três expressões em sincronia. É um risco de divergência silenciosa entre o conteúdo e os rótulos de estado e percentual.

**Correção necessária (passo a passo, linha a linha)**

performance-analysis-panel-v3.tsx:121-143, calcular uma vez por célula:
  values: row.values.map((reading) => {
    const granular = value.lens === 'assessments' && (reading.notDone || reading.recordedMilli === 0);
    return (
      <span key={reading.key} className="inline-flex flex-col items-center gap-0.5">
        <span className={`font-semibold tabular-nums ${BUCKET_TONE[reading.bucket] ?? ''}`}>
          {readingContent(reading, granular)}
        </span>
        {!granular && STATE[reading.state] ? <span className="text-[10px]">{STATE[reading.state]}</span> : null}
        {!granular && reading.percent !== null ? <span className="text-[10px] text-muted">{percent(reading.percent)}</span> : null}
      </span>
    );
  }),
e em readingContent (34-46) trocar o parâmetro `assessments: boolean` por `granular: boolean`:
  if (granular) return <GranularStatusV1 notDone={reading.notDone} zero={reading.recordedMilli === 0} />;
Validação: `npx vitest run tests/gradebook/performance/student-dimensions-835.test.tsx tests/gradebook/performance-ui`.

**Ganho**

Uma única expressão para a regra de exibição granular, menos código e nenhum risco de as três cópias divergirem.

**Risco / cuidados da correção**

Muito baixo: refatoração equivalente.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado em performance-analysis-panel-v3.tsx: a mesma expressão `value.lens === 'assessments' && (reading.notDone || reading.recordedMilli === 0)` aparece na linha 43 (dentro de readingContent, com `assessments` recebido como parâmetro) e nas linhas 131-132 e 135-136 do useMemo de gridRows. Calcular `granular` uma vez por célula e passar esse valor a readingContent dá o mesmo resultado, com menos código. Os testes citados existem (tests/gradebook/performance/student-dimensions-835.test.tsx e a pasta tests/gradebook/performance-ui).

</details>

---

### ENX-186 · BAIXA · Três clientes HTTP praticamente idênticos para /api/gradebook/performance (v2, v5, v6)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-dashboard-client-v5.ts:10-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-client-v5.ts#L10-L42) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C28 |
| Outros locais | [`src/features/gradebook/performance/performance-analytics-client-v6.ts:10-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-client-v6.ts#L10-L42)<br>[`src/features/gradebook/performance/relational-performance-client-v2.ts:10-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/relational-performance-client-v2.ts#L10-L45) |

**Evidência**

`````ts
performance-dashboard-client-v5.ts:16-41 e performance-analytics-client-v6.ts:16-41 são iguais linha a linha, exceto pelo schema e pelo transportVersion:
    const response = await fetch('/api/gradebook/performance', { method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: readSignal, headers: {...}, body: JSON.stringify(request) });
    if (response.status === 401 || response.status === 403) return { transportVersion: 5, state: 'not-authorized' };
    const unavailable = { transportVersion: 5, state: 'unavailable' } as const;
    if (Number(response.headers.get('content-length')) > 2_000_000) return unavailable;
    const text = await response.text();
    if (text.length > 2_000_000) return unavailable;
    ... JSON.parse / safeParse / matches / `if (!response.ok && parsed.data.state === 'ready') return unavailable;`
A terceira cópia está em src/features/gradebook/performance/relational-performance-client-v2.ts:18-44.
`````

**Problema**

A política de transporte (limite de 2 MB, mapeamento 401/403, rejeição de 'ready' com status HTTP de erro, prazo de leitura) está triplicada. Qualquer ajuste, por exemplo do limite ou do tratamento de 429, precisa ser repetido três vezes e cada cópia testada à parte (performance-read-deadline-839.test.ts e performance-client-abort-839.test.ts já testam as três).

**Correção necessária (passo a passo, linha a linha)**

Acrescentar ao arquivo que já existe, src/features/gradebook/performance/performance-read-deadline-v1.ts (sem módulo ou camada nova), um helper genérico:
  export function postPerformanceReadV1<T extends { state: string }>(
    body: unknown,
    parse: (input: unknown) => T | null,          // safeParse + matches
    fallback: (state: 'not-authorized' | 'unavailable') => T,
    signal?: AbortSignal,
  ): Promise<T> {
    return withPerformanceReadDeadlineV1<T>(async (readSignal) => {
      const response = await fetch('/api/gradebook/performance', { method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: readSignal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
      if (response.status === 401 || response.status === 403) return fallback('not-authorized');
      if (Number(response.headers.get('content-length')) > 2_000_000) return fallback('unavailable');
      const text = await response.text();
      if (text.length > 2_000_000) return fallback('unavailable');
      let input: unknown; try { input = JSON.parse(text); } catch { return fallback('unavailable'); }
      const value = parse(input);
      if (!value || (!response.ok && value.state === 'ready')) return fallback('unavailable');
      return value;
    }, signal);
  }
Depois, performance-dashboard-client-v5.ts:16-41 vira:
  return postPerformanceReadV1(request, (input) => { const p = performanceDashboardResponseSchemaV5.safeParse(input); return p.success && performanceDashboardMatchesV5(request, p.data) ? p.data : null; }, (state) => ({ transportVersion: 5, state }), signal);
Fazer o mesmo em performance-analytics-client-v6.ts:16-41 e em relational-performance-client-v2.ts:18-44 (passando `wireRequest`).
Validação: `npx vitest run tests/gradebook/performance/performance-read-deadline-839.test.ts tests/gradebook/performance/performance-client-abort-839.test.ts tests/gradebook/live-refresh-readers-v1.test.tsx tests/gradebook/performance/relational-performance-ui-v2.test.ts`.

**Ganho**

Cerca de 60 linhas a menos e uma única política de transporte e limites para as três leituras de Desempenho.

**Risco / cuidados da correção**

Baixo: comportamento idêntico, coberto pelos testes de prazo e de abort.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado com diff: performance-dashboard-client-v5.ts e performance-analytics-client-v6.ts só diferem no schema e no transportVersion, e relational-performance-client-v2.ts:18-44 repete a mesma política (2 MB, 401/403, 'ready' com status HTTP de erro, prazo de leitura). Os três clientes estão em uso: use-relational-performance-v2.ts e use-performance-analytics-v6.ts. Pôr o helper no performance-read-deadline-v1.ts existente não cria camada nova, e os nomes exportados ficam iguais, então os vi.mock por caminho continuam funcionando. À validação proposta convém acrescentar tests/live-data/performance-live-v1.test.tsx, que também simula o cliente v5.

</details>

---

### ENX-187 · BAIXA · performance-learning-v1.css: container query de 1080 px anulada por outra de 761 px e font-size anulado

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-learning-v1.css:382-553`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-learning-v1.css#L382-L553) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C29 |
| Outros locais | [`src/features/gradebook/performance/performance-learning-v1.css:8-12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-learning-v1.css#L8-L12)<br>[`src/features/gradebook/performance/performance-learning-v1.css:79-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-learning-v1.css#L79-L81)<br>[`src/features/gradebook/performance/performance-learning-v1.css:465-471`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-learning-v1.css#L465-L471) |

**Evidência**

`````css
382-399: @container (max-width: 1080px) { .learning-kpis { repeat(2, ...) } .learning-row--evidence { repeat(2, ...) } .learning-row--evidence > :last-child { grid-column: 1 / -1 } .learning-component-scroll > div { display: grid; repeat(2, ...) } .learning-row--action { minmax(0, 1fr) } }
539-553: @container (min-width: 761px) { .learning-kpis { repeat(4, ...) } .learning-row--evidence { 0.9fr 0.9fr 1.2fr } .learning-row--evidence > :last-child { grid-column: auto } .learning-component-scroll > div { grid-template-columns: minmax(0, 1fr) } }
408-411 (@container max-width 620px): .learning-kpi .card__header { font-size: 0.72rem; flex-wrap: wrap; }, anulado por 465-471: .learning-kpi .card__header { ...; font-size: 0.75rem; }
431-442 e 555-567: dois blocos @media (prefers-reduced-motion: reduce).
`````

**Problema**

O bloco @container (max-width: 1080px) (382-399) parece valer até 1080 px. Na prática, o bloco @container (min-width: 761px) (539-553), com mesma especificidade e posição posterior, desfaz entre 761 e 1080 px as regras de .learning-kpis, .learning-row--evidence, .learning-row--evidence > :last-child e .learning-component-scroll > div. Do bloco de 1080 px, só .learning-row--action vale nessa faixa, e o resto só vale até 760 px. O bloco de 761 px repete a base para kpis e evidence (linhas 8-12 e 79-81). Ele traz, no entanto, uma regra que a base não tem: .learning-component-scroll > div com grid-template-columns: minmax(0, 1fr). Além disso, `font-size: 0.72rem` no bloco de 620 px (linha 409) nunca se aplica, porque .learning-kpi .card__header nas linhas 465-471 (mesma especificidade 0,2,0, posterior) define 0.75rem. Quem lê o arquivo é induzido a erro sobre os pontos de quebra reais.

**Correção necessária (passo a passo, linha a linha)**

1) Linhas 382-399. ANTES: @container (max-width: 1080px) { .learning-kpis {repeat(2,...)} .learning-row--evidence {repeat(2,...)} .learning-row--evidence > :last-child { grid-column: 1 / -1 } .learning-component-scroll > div { display: grid; repeat(2,...) } .learning-row--action { minmax(0, 1fr) } }
DEPOIS (na mesma posição, antes do bloco de 620 px):
@container (max-width: 1080px) {
  .learning-row--action { grid-template-columns: minmax(0, 1fr); }
}
@container (max-width: 760px) {
  .learning-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .learning-row--evidence { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .learning-row--evidence > :last-child { grid-column: 1 / -1; }
  .learning-component-scroll > div { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
O bloco de 620 px (400-430) precisa continuar DEPOIS do novo bloco de 760 px, para que a coluna única vença abaixo de 620 px.
2) Preservar a coluna minmax(0, 1fr) acima de 760 px, que hoje vem das linhas 549-552. Acrescentar ANTES das container queries, logo após a regra .learning-component-scroll (185-190): `.learning-component-scroll > div { grid-template-columns: minmax(0, 1fr); }`. Não colocar essa declaração na regra das linhas 490-492: ela vem depois das container queries, tem a mesma especificidade (0,1,1) e anularia os blocos de 760 e 620 px.
3) Apagar o bloco @container (min-width: 761px) das linhas 539-553.
4) Linha 409: retirar `font-size: 0.72rem;` (manter `flex-wrap: wrap;`). Se a fonte menor for desejada no celular, a regra precisa vir depois das linhas 465-471, mas isso muda o visual e exige decisão própria.
5) NÃO mexer nos blocos prefers-reduced-motion (431-442 e 555-567). O segundo remove os atrasos de 380 ms e de 40-120 ms, que com fill-mode both deixariam elementos invisíveis, e precisa vir depois de 505-524.
6) Testes: tests/gradebook/performance/performance-learning-ui-v1.test.tsx:169-185 exige 'container-type: inline-size', '@container (max-width: 1080px)', '@container (max-width: 620px)', 'prefers-reduced-motion: reduce', 'animation: none' e '140ms'. Todos permanecem. Rodar `npx vitest run tests/gradebook/performance/performance-learning-ui-v1.test.tsx`.
7) Validação: no preview, na Visão geral, com o container em 1200, 900, 700 e 500 px, comparar o grid-template-columns computado de .learning-kpis, .learning-row--evidence (e grid-column do último filho), .learning-component-scroll > div e .learning-row--action. Também o font-size de .learning-kpi .card__header. Todos devem ficar iguais aos atuais.

**Ganho**

Cerca de 30 linhas a menos e pontos de quebra que dizem a verdade (hoje o de 1080 px engana quem lê).

**Risco / cuidados da correção**

Baixo: o resultado computado é idêntico; só a organização muda.

<details><summary>Notas da verificação</summary>

Verificador: Dois pontos do achado se confirmam. O bloco @container (min-width: 761px) (539-553) desfaz, entre 761 e 1080 px, kpis, evidence e component-scroll do bloco de 1080 px, então o rótulo '1080px' engana. E `font-size: 0.72rem` (linha 409) é anulado por 465-471 (mesma especificidade, posterior). Duas afirmações, porém, são falsas e tornam a correção insegura. (a) O bloco de 761 px não só repete a base: ele também define `.learning-component-scroll > div { grid-template-columns: minmax(0, 1fr) }`, enquanto a base (490-492) só tem gap. A raiz de AnalyticsBarsV6 é `<div className="grid gap-4">` (performance-analytics-charts-v6.tsx:470), e sem essa regra ficaria com coluna implícita `auto`, que pode alargar com rótulos longos. Apagar 539-553 muda o resultado acima de 760 px. (b) O segundo reduced-motion (555-567) não é redundante. O primeiro (431-442) só zera a duração e mantém os atrasos: os círculos e textos da trajetória têm 380 ms (512-515) e os kpis 40-120 ms (516-524), e com fill-mode both ficam invisíveis durante o atraso. Além disso, `.learning-overview .meter__fill { animation: none }` precisa vir depois de 505-508 para vencer o empate. Esse bloco deve ser mantido.

</details>

---

### ENX-188 · BAIXA · Detalhe da célula: fallback legado para hasGrades ausente e dois predicados divergentes para o mesmo 'tem notas'

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-student-detail-v2.tsx:169-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-student-detail-v2.tsx#L169-L249) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C29 |
| Outros locais | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:361-369`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L361-L369)<br>[`shared/gradebook-contracts/performance/relational-performance-v2.ts:202-204`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/relational-performance-v2.ts#L202-L204) |

**Evidência**

`````tsx
169-180: detail.terms.filter((term) => term.hasGrades ?? (term.instruments.some((value) => value.valueMilli !== null || value.notDone === true) || term.regular.valueMilli !== null || term.recovery.valueMilli !== null || term.recovery.state === 'no-show' || term.recovery.state === 'repeat-failure'))
241-247: {!detail.terms.some((term) => term.hasGrades ?? term.instruments.some((value) => value.valueMilli !== null || value.notDone === true)) ? (<p ...>Nenhuma nota lançada.</p>) : null}
O único produtor (server/gradebook/application/read-models/performance/relational-performance-v2.ts:361-369) sempre envia `hasGrades`, `showParallel` e `showRecovery`.
`````

**Problema**

O `?? (...)` é compatibilidade com respostas antigas sem `hasGrades`, que não existem mais: o servidor sempre envia o campo, e a BN-DEC-042 recusa retrocompatibilidade com abas antigas. Além disso, o fallback da lista (169-180) e o da mensagem vazia (241-247) são diferentes. Sem `hasGrades`, um trimestre com apenas nota regular ou de recuperação apareceria e, ao mesmo tempo, a tela mostraria "Nenhuma nota lançada.". A lógica está duplicada e inconsistente.

**Correção necessária (passo a passo, linha a linha)**

1) Antes do JSX (por volta da linha 62), calcular uma vez:
const shownTerms = detail.operation === 'cell-detail' ? detail.terms.filter((term) => term.hasGrades === true) : [];
2) Linhas 169-181. ANTES: `{detail.terms.filter((term) => term.hasGrades ?? (...)).map((term) => {` DEPOIS: `{shownTerms.map((term) => {`.
3) Linhas 241-249. ANTES: `{!detail.terms.some((term) => term.hasGrades ?? term.instruments.some(...)) ? (<p ...>Nenhuma nota lançada.</p>) : null}` DEPOIS: `{shownTerms.length === 0 ? (<p className="text-sm text-muted">Nenhuma nota lançada.</p>) : null}`.
4) Contrato: `hasGrades` continua opcional em shared/.../relational-performance-v2.ts:202. Torná-lo obrigatório exige issue [BN][CONTRATO] e não é necessário para esta limpeza.
5) Testes: as fixtures já trazem hasGrades (tests/gradebook/performance/parallel-visibility-fixture-848.ts:129; relational-performance-ui-v2.test.ts:210). Rodar `npx vitest run tests/gradebook/performance/parallel-visibility-848-ui.test.tsx tests/gradebook/performance/student-detail-no-photo-edit-v1.test.tsx`.

**Ganho**

Remove cerca de 15 linhas de fallback morto e garante que a lista de trimestres e a mensagem de vazio usem o mesmo critério.

**Risco / cuidados da correção**

Baixo: só mudaria algo para uma resposta sem hasGrades, que o servidor atual não produz.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O único produtor de cell-detail é cellDetailTermsV2 (server/.../relational-performance-v2.ts:354-389), que sempre inclui hasGrades (361-369). Não há outro produtor em src, functions ou workers (`rg hasGrades`). As fixtures de UI já trazem o campo (parallel-visibility-fixture-848.ts:129; relational-performance-ui-v2.test.ts:210). Os dois fallbacks divergem de fato. A lista (169-180) considera regular, recuperação, no-show e repeat-failure. A mensagem de vazio (241-247) olha só os instrumentos. Sem hasGrades, um trimestre com só nota regular apareceria junto de "Nenhuma nota lançada.". A correção com `shownTerms` calculado uma vez e `hasGrades === true` é segura: só muda algo para uma resposta que o servidor atual não produz, e não exige mudança de contrato.

</details>

---

### ENX-189 · BAIXA · Regras de CSS que nunca valem: performance-delta--*, ::before com content:none, .mt-1, cabeçalho inexistente dos grupos de alunos e bordas anuladas

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-v2.css:120-1140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L120-L1140) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C29 |
| Outros locais | [`src/styles.css:2046-2060`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L2046-L2060)<br>[`src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx:199`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx#L199)<br>[`src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx:320`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx#L320) |

**Evidência**

`````css
1044-1052: .performance-delta--above { background: ...; color: var(--performance-above); } .performance-delta--below { ... }. O componente sempre define data-change (performance-dashboard-widgets-v5.tsx:199-200), e src/styles.css:2046-2060 `.performance-delta[data-change='none'|'up'|'down']` (especificidade 0,2,0) vence sempre.
1054-1062: .performance-delta[data-change='none']::before { ...; content: none; } (com content:none o pseudo-elemento não é gerado.)
641-643: .performance-kpi .mt-1 { margin-top: 0; } (o KpiCard, em performance-dashboard-widgets-v5.tsx:49-83, não tem nenhum elemento .mt-1.)
193-219 e 1103-1105: .performance-bars__student-group > header {...}, .performance-bars__student-group--below > header {...} (as <section> de grupo em widgets-v5.tsx:318-341 e 524-560 só contêm <ul> ou <p>, nunca <header>.)
221-225 e 260-263 (border-top: 1px), anulados por 1137-1140: .performance-bars__student-group > ul, .performance-bars__student-group > p { border-top: 0; }
120 e 123: padding: 1.35rem 0.1rem 0.1rem; ... padding-top: 2.4rem;
`````

**Problema**

Várias declarações de performance-v2.css nunca chegam ao estilo computado. (1) .performance-delta--above e --below (1044-1052) têm especificidade 0,1,0 e perdem sempre para .performance-delta[data-change='none'|'up'|'down'] (0,2,0) em src/styles.css:2046-2060, porque DeltaV5 (widgets-v5.tsx:198-201) sempre define data-change. (2) .performance-delta[data-change='none']::before (1054-1062) usa content: none, então o pseudo-elemento não existe. O comentário 'a small square when nothing changed' descreve algo que não acontece: a tela mostra '='. (3) .performance-kpi .mt-1 (641-643) mira um elemento que o KpiCard (widgets-v5.tsx:49-83) não tem: o MarqueeTextV1 renderiza 'marquee-text-v1'. (4) As regras de .performance-bars__student-group > header (193-213, o seletor de header em 215-219 e 1103-1105) e o modificador --below miram um <header> que as <section> de grupo (widgets-v5.tsx:319-341 e 525-560) nunca contêm: só há <ul> ou <p>. (5) Os border-top das linhas 224 e 261 são anulados por 1137-1140, que existe só para isso. (6) .performance-bars define padding: 1.35rem ... (linha 120) e logo depois padding-top: 2.4rem (linha 123). São restos de camadas de ajuste que induzem a erro quem mantém o arquivo.

**Correção necessária (passo a passo, linha a linha)**

Em src/features/gradebook/performance/performance-v2.css:
1) Apagar 1044-1052 (.performance-delta--above e .performance-delta--below).
2) Apagar 1054-1062 (comentário e regra ::before com content: none).
3) Apagar 641-643 (.performance-kpi .mt-1 { margin-top: 0; }).
4) Apagar 193-204 (`> header` e `--below > header`) e 206-213 (`> header strong/small` e `> header strong`). Em 215-219, ANTES `.performance-bars__student-group > header small,\n.performance-bars__student-group > p { color: var(--muted); font-size: 0.65rem; }` DEPOIS `.performance-bars__student-group > p { color: var(--muted); font-size: 0.65rem; }`. Apagar 1103-1105 (.performance-widget--detail ... > header).
5) Linha 224 (regra > ul) e linha 261 (regra > p): retirar `border-top: 1px solid var(--separator);`. Depois apagar 1137-1140 (`> ul, > p { border-top: 0; }`).
6) Linhas 120 e 123: ANTES `padding: 1.35rem 0.1rem 0.1rem;` ... `padding-top: 2.4rem;` DEPOIS uma só declaração `padding: 2.4rem 0.1rem 0.1rem;` (retirar a linha 123).
Em src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx:
7) DeltaV5: linha 199 ANTES className={`performance-delta performance-delta--${bucket}`} DEPOIS className="performance-delta". Retirar `bucket,` da desestruturação (linha 184) e `readonly bucket: 'above' | 'below';` do tipo (linha 189).
8) Chamadores de DeltaV5 (os únicos, conforme `rg DeltaV5 src`): retirar `bucket={bucket}` na linha 406 (bloco 403-408) e `bucket={tone === 'below' ? 'below' : 'above'}` na linha 673 (bloco 670-675). As variáveis `bucket` e `tone` continuam usadas nesses blocos (aria-label na linha 398, choose(column.key, bucket), legenda na linha 667), então nada mais sai.
9) Linha 320: ANTES className={`performance-bars__student-group performance-bars__student-group--${selectedBucket}`} DEPOIS className="performance-bars__student-group". selectedBucket continua usado em 307 e 312. Manter `performance-bars__student-group--ranking` na linha 525: é usado por tests/gradebook/performance/performance-ranking-ties-ui-v1.test.tsx:62, relational-performance-ui-v2.test.ts:840/845 e performance-count-proof-852-ui.test.tsx:564.
10) Nenhum teste procura 'performance-delta--', 'student-group--below/above', '> header' ou '.mt-1' (rg em tests).
Validação: `npx vitest run tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts tests/gradebook/performance/performance-count-proof-852-ui.test.tsx tests/gradebook/performance/performance-ranking-ties-ui-v1.test.tsx` e `npx tsc --noEmit` (ou npm run verify no head final) para confirmar a retirada da prop. No preview, em 1440 e 600 px, comparar os estilos computados de .performance-delta (cor e fundo para up, down e none), .performance-kpi, .performance-bars (padding-top 2.4rem) e da lista de alunos de um componente e do Top 10 (sem border-top na ul ou p). Devem ser idênticos aos atuais.

**Ganho**

Cerca de 60 linhas de CSS e duas classes dinâmicas a menos, e o CSS passa a descrever o que de fato aparece na tela.

**Risco / cuidados da correção**

Baixo: as declarações removidas não têm efeito no cascade atual. Confirmar com os estilos computados.

<details><summary>Notas da verificação</summary>

Verificador: Todas as regras citadas são de fato sem efeito. .performance-delta--above/--below (0,1,0) perde para .performance-delta[data-change=...] (0,2,0) em styles.css:2046-2060, e DeltaV5 sempre define data-change. O ::before com content:none nunca é gerado. O KpiCard não tem .mt-1. As <section> de grupo (widgets-v5.tsx:319-341 e 525-560) não têm <header>. As bordas 224/261 são anuladas por 1137-1140. O padding da linha 120 é sobrescrito na 123. Porém a correção ficou incompleta em um ponto que quebra a compilação: sugere retirar a prop `bucket` de DeltaV5 'se não tiver outro uso', sem listar os dois chamadores que a passam (widgets-v5.tsx:403-408 e 670-675). Segue o roteiro completo.

</details>

---

### ENX-190 · BAIXA · Atrasos de animação com segundo valor para uma animação que não existe mais (cerca de 100 linhas de CSS sem efeito)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-v2.css:1351-1453`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L1351-L1453) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C29 |
| Outros locais | [`src/styles.css:329-341`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L329-L341)<br>[`src/features/gradebook/performance/performance-v2.css:748-778`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L748-L778)<br>[`src/features/gradebook/performance/performance-v2.css:810-816`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L810-L816) |

**Evidência**

`````css
1355-1359: .performance-bars__column:nth-child(1) .performance-bar--below { animation-delay: 0ms, -2.13s; }
1413-1417: .performance-bars__column:nth-child(10) .performance-bar { animation-delay: 240ms, -1.1s; }
1449-1453: @media (prefers-reduced-motion: reduce) { .performance-bar { animation: none; } }
A única animação de .performance-bar está em src/styles.css:340: `animation: performance-bar-rise 420ms var(--platform-ease) both;`. Nenhum CSS aplica uma segunda animação a .performance-bar ou a .performance-bar--below (rg em todos os .css).
`````

**Problema**

Com uma só animação, os valores extras de `animation-delay` são ignorados pela especificação CSS. Todas as regras das linhas 1351-1447 são resto de uma animação removida (provavelmente um pulso nas barras abaixo do mínimo). O primeiro valor de cada uma repete o que as linhas 748-778 já definem: coluna 1 = 0 ms (padrão); colunas 9 em diante = 240 ms (`nth-child(n + 9)` na linha 776). O bloco das linhas 1449-1453 repete o das linhas 810-816.

**Correção necessária (passo a passo, linha a linha)**

1) performance-v2.css: apagar as linhas 1351-1447 inteiras (as regras nth-child(1) a (n + 12) de .performance-bar e .performance-bar--below) e as linhas 1449-1453 (o reduced-motion duplicado; o das linhas 810-816 já cobre .performance-bar).
2) Não há referência em TSX: os seletores são só de CSS. Nenhum teste procura 'animation-delay' (rg em tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts).
3) Validação: no preview, em 'Situação por componente', conferir em DevTools que o animation-delay computado de cada .performance-bar continua 0, 30, 60 ... 240 ms; rodar `npx vitest run tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts`.

**Ganho**

Cerca de 100 linhas a menos no chunk CSS do Desempenho, sem efeito visual, e menos confusão para quem mexer nas animações.

**Risco / cuidados da correção**

Nenhum: o cascade computado fica igual.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. A única animação de .performance-bar é `animation: performance-bar-rise ...` em src/styles.css:340. Nenhum outro CSS ou TSX aplica uma segunda animação a .performance-bar ou .performance-bar--below (`rg animation` nos .css). Pela especificação, os valores extras de animation-delay são ignorados. O primeiro valor de cada regra das linhas 1351-1447 (especificidade 0,3,0) repete o que as linhas 748-778 já definem: 0 ms na coluna 1 (o padrão) e 240 ms a partir da 9ª (nth-child(n + 9), linha 776). O bloco reduced-motion das linhas 1449-1453 repete .performance-bar do bloco 810-816 do mesmo arquivo, e nada entre 817 e 1448 redefine o shorthand animation de .performance-bar. Nenhum teste procura animation-delay.

</details>

---

### ENX-191 · BAIXA · Cliente pede includeRawSum em todo cell-detail, mas nenhuma tela usa rawMilli (testes garantem que a soma não aparece)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/relational-performance-client-v2.ts:16-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/relational-performance-client-v2.ts#L16-L40) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C29 |
| Outros locais | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:354`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L354)<br>[`server/gradebook/application/read-models/performance/relational-performance-v2.ts:479`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L479)<br>[`server/gradebook/application/results/relational-performance-facts-v2.ts:227-229`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/results/relational-performance-facts-v2.ts#L227-L229)<br>[`shared/gradebook-contracts/performance/relational-performance-v2.ts:77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/relational-performance-v2.ts#L77)<br>[`tests/gradebook/performance-ui/parallel-recovery-844-ui.test.ts:113-139`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance-ui/parallel-recovery-844-ui.test.ts#L113-L139) |

**Evidência**

`````ts
16-17: const wireRequest =
    request.operation === 'cell-detail' ? { ...request, includeRawSum: true as const } : request;
25: body: JSON.stringify(wireRequest),
40: if (!parsed.success || !performanceResponseMatchesV2(wireRequest, parsed.data))
`rg rawMilli src --glob '*.tsx'` não retorna nada. Em tests/gradebook/performance-ui/parallel-recovery-844-ui.test.ts:24-33 o teste exige `expect(html).not.toContain('Soma antes')` e `not.toContain('19,2')`, ou seja, a exibição da soma bruta foi retirada. O mesmo arquivo, nas linhas 113-126, ainda exige `includeRawSum` igual a true.
`````

**Problema**

A exibição da "soma antes do arredondamento" saiu da interface, mas o cliente continua pedindo a soma bruta em todo detalhe de célula. O servidor calcula e transmite `rawMilli` nas três células regulares (read-model relational-performance-v2.ts:371 e 479; relational-performance-facts-v2.ts:227-229) e ninguém lê. É um opt-in morto, mantido só porque um teste garante o envio.

**Correção necessária (passo a passo, linha a linha)**

1) relational-performance-client-v2.ts: apagar as linhas 16-17 (wireRequest). Linha 25 ANTES `body: JSON.stringify(wireRequest),` DEPOIS `body: JSON.stringify(request),`. Linha 40 ANTES `performanceResponseMatchesV2(wireRequest, parsed.data)` DEPOIS `performanceResponseMatchesV2(request, parsed.data)`.
2) tests/gradebook/performance-ui/parallel-recovery-844-ui.test.ts:113-139: renomear o teste e trocar a linha 126 por `expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).not.toHaveProperty('includeRawSum');`.
3) Não mexer no contrato nesta tarefa, porque o campo é opcional. A retirada completa precisa de issue [BN][CONTRATO] própria e abrange shared/gradebook-contracts/performance/relational-performance-v2.ts:77 (includeRawSum), 108 e 132-133 (rawMilli); server/gradebook/application/results/relational-performance-facts-v2.ts:193 e 227-229; server/gradebook/application/read-models/performance/relational-performance-v2.ts:354, 371 e 479; e os testes tests/gradebook/performance/parallel-recovery-844.test.ts:94 e 133 e as fixtures com rawMilli em parallel-recovery-844-ui.test.ts:12, 43, 79 e 103.
4) Validação: rodar `npx vitest run tests/gradebook/performance-ui/parallel-recovery-844-ui.test.ts tests/gradebook/performance/performance-read-deadline-839.test.ts` e abrir o detalhe de uma célula no preview (a nota segue igual).

**Ganho**

Payload e cálculo menores em cada abertura de detalhe e menos superfície de contrato sem consumidor; prepara a retirada de `includeRawSum`/`rawMilli`.

**Risco / cuidados da correção**

Baixo: o campo é opcional, e o servidor já trata a ausência como false (`request.includeRawSum === true`).

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Nenhum componente do front lê rawMilli: `rg rawMilli src` só encontra o motor de domínio (resolve-simplified-academic-engine-v1.ts) e o próprio cliente. O teste parallel-recovery-844-ui.test.ts:24-37 garante que 'Soma antes'/'19,2' não aparecem. O cliente força includeRawSum só no cell-detail (linhas 16-17). O servidor só calcula rawMilli quando request.includeRawSum === true (relational-performance-v2.ts:479 → 354/371 → facts-v2.ts:193, 227-229), então tirar o opt-in no cliente apenas deixa de transmitir o campo. performanceResponseMatchesV2 (contrato, 297-329) não usa includeRawSum, e trocar wireRequest por request não altera a validação. O campo é opcional no contrato (linha 77). Deixar a remoção do contrato para uma issue [BN][CONTRATO] segue o AGENTS.md. O ajuste de teste indicado (linha 126) está correto, e o restante do teste (403 e ausência no matrix) continua válido.

</details>

---

### ENX-192 · BAIXA · Três clientes de Desempenho com o mesmo transporte copiado (fetch, 401/403, limite de 2 MB, parse e prazo)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/relational-performance-client-v2.ts:18-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/relational-performance-client-v2.ts#L18-L44) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C29 |
| Outros locais | [`src/features/gradebook/performance/performance-dashboard-client-v5.ts:16-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-client-v5.ts#L16-L41)<br>[`src/features/gradebook/performance/performance-analytics-client-v6.ts:16-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-client-v6.ts#L16-L41)<br>[`src/features/gradebook/performance/performance-read-deadline-v1.ts:7-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-read-deadline-v1.ts#L7-L36) |

**Evidência**

`````ts
18-44: return withPerformanceReadDeadlineV1<PerformanceResponseV2>(async (readSignal) => { const response = await fetch('/api/gradebook/performance', { method: 'POST', credentials: 'same-origin', cache: 'no-store', ... }); if (response.status === 401 || response.status === 403) return {...'not-authorized'}; ... if (Number(response.headers.get('content-length')) > 2_000_000) return unavailable; const text = await response.text(); if (text.length > 2_000_000) return unavailable; ... JSON.parse ... safeParse ... if (!response.ok && parsed.data.state === 'ready') return unavailable; ...
O mesmo bloco aparece linha a linha em performance-dashboard-client-v5.ts:16-41 e performance-analytics-client-v6.ts:16-41; muda só o schema, a função matches e o transportVersion.
`````

**Problema**

A política de transporte (endpoint, credenciais, limite de tamanho, tratamento de 401/403 e de resposta 'ready' com status de erro) está em três cópias. Qualquer ajuste, como trocar o limite ou tratar 429, precisa ser repetido três vezes e pode divergir, contra a regra do projeto de evitar duplicação.

**Correção necessária (passo a passo, linha a linha)**

1) Em performance-read-deadline-v1.ts (arquivo existente, sem camada nova), acrescentar:
export function postPerformanceReadV1<T>(body: unknown, parse: (input: unknown) => T | null, failure: (state: 'not-authorized' | 'unavailable') => T, signal?: AbortSignal): Promise<T> {
  return withPerformanceReadDeadlineV1(async (readSignal) => {
    const response = await fetch('/api/gradebook/performance', { method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: readSignal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
    if (response.status === 401 || response.status === 403) return failure('not-authorized');
    if (Number(response.headers.get('content-length')) > 2_000_000) return failure('unavailable');
    const text = await response.text();
    if (text.length > 2_000_000) return failure('unavailable');
    let input: unknown; try { input = JSON.parse(text); } catch { return failure('unavailable'); }
    const parsed = parse(input);
    if (parsed === null || (!response.ok && (parsed as { state?: unknown }).state === 'ready')) return failure('unavailable');
    return parsed;
  }, signal);
}
2) relational-performance-client-v2.ts:18-44 DEPOIS:
return postPerformanceReadV1(request, (input) => { const parsed = performanceResponseSchemaV2.safeParse(input); return parsed.success && performanceResponseMatchesV2(request, parsed.data) ? parsed.data : null; }, (state) => ({ transportVersion: 2, state }), signal);
3) Fazer o mesmo em performance-dashboard-client-v5.ts:16-41 (transportVersion 5) e performance-analytics-client-v6.ts:16-41 (transportVersion 6).
4) Testes que cobrem o comportamento: tests/gradebook/performance/performance-read-deadline-839.test.ts, performance-client-abort-839.test.ts e relational-performance-ui-v2.test.ts:380-420. Rodá-los; não devem precisar de mudança.

**Ganho**

Cerca de 60 linhas a menos e um único ponto para a política de transporte das três leituras de Desempenho.

**Risco / cuidados da correção**

Baixo: comportamento idêntico, coberto pelos testes de prazo, abort e falhas.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. relational-performance-client-v2.ts:18-44, performance-dashboard-client-v5.ts:16-41 e performance-analytics-client-v6.ts:16-41 repetem, linha a linha, o mesmo fetch para /api/gradebook/performance, o tratamento de 401/403, o limite duplo de 2_000_000, o JSON.parse protegido e a regra '!response.ok && ready → unavailable'. Muda só o schema, o matcher e o transportVersion. O helper proposto fica no arquivo existente performance-read-deadline-v1.ts (sem camada nova) e preserva o comportamento. A tipagem funciona por inferência contextual de T a partir do parse. Os testes que simulam esses módulos (live-refresh-readers-v1.test.tsx:21-23; live-data/performance-live-v1.test.tsx:8-11) substituem o módulo inteiro e não leem o código-fonte, então não quebram. Os testes de prazo e abort exercitam o fetch real. Severidade baixa e ganho de manutenção reais.

</details>

---

### ENX-193 · BAIXA · Mensagens de falha do Desempenho expõem detalhe interno ('A matriz não foi truncada; o recorte precisa ser ampliado no sistema')

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/relational-performance-page-v2.tsx:64-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/relational-performance-page-v2.tsx#L64-L76) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C30 |
| Outros locais | [`server/gradebook/application/read-models/performance/relational-performance-v2.ts:446`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/relational-performance-v2.ts#L446) |

**Evidência**

`````tsx
70-71:  unavailable:
    'Não foi possível concluir a consulta. A atualização será tentada novamente; nenhuma nota foi alterada.',
72-73:  'scope-too-large':
    'Esta turma ultrapassa o limite de uma consulta completa. A matriz não foi truncada; o recorte precisa ser ampliado no sistema.',

server/gradebook/application/read-models/performance/relational-performance-v2.ts:446: if (students.length > PERFORMANCE_LIMITS_V2.students) return fail('scope-too-large');
`````

**Problema**

Pela regra #846 (AGENTS.md, 'Textos nas interfaces'), justificativas técnicas e notas de implementação não devem aparecer na tela. 'A matriz não foi truncada; o recorte precisa ser ampliado no sistema' é nota de desenvolvimento (estado alcançável: o servidor devolve 'scope-too-large'). Em 'unavailable', 'nenhuma nota foi alterada' é redundante numa tela somente de leitura (nenhuma ação desta página altera notas).

**Correção necessária (passo a passo, linha a linha)**

relational-performance-page-v2.tsx:
1) Linhas 72-73 — ANTES: `'Esta turma ultrapassa o limite de uma consulta completa. A matriz não foi truncada; o recorte precisa ser ampliado no sistema.'` → DEPOIS: `'Esta turma ultrapassa o limite de uma consulta completa.'`
2) Linhas 70-71 — ANTES: `'Não foi possível concluir a consulta. A atualização será tentada novamente; nenhuma nota foi alterada.'` → DEPOIS: `'Não foi possível concluir a consulta. A atualização será tentada novamente.'`
3) Conferir com Grep se algum teste compara os textos completos (ex.: `grep -rn "não foi truncada\|nenhuma nota foi alterada" tests`) e ajustar. Registrar o motivo técnico (limite PERFORMANCE_LIMITS_V2) na issue/PR. Validar com `npm run verify`.

**Ganho**

Interface alinhada à regra #846, sem detalhe interno para o operador.

**Risco / cuidados da correção**

Muito baixo: só texto; os estados e o aviso de erro permanecem.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. 'A matriz não foi truncada; o recorte precisa ser ampliado no sistema' (linhas 72-73) é nota técnica, contrária à regra #846 do AGENTS.md. O estado é alcançável: relational-performance-v2.ts:446 e 450-453 retornam 'scope-too-large' para mais de 150 alunos, mais de 40 ofertas ou mais de 1000 pares (PERFORMANCE_LIMITS_V2). 'nenhuma nota foi alterada' é redundante numa leitura. Nenhum teste compara esses textos (Grep em tests sem ocorrências). A mesma redação técnica aparece em relational-council-page-v3.tsx:47 ('…e não foi truncada') e pode ser tratada junto. Só texto, risco mínimo, severidade baixa.

</details>

---

### ENX-194 · BAIXA · Leitura inicial das turmas duplica loadClasses/run e o parser dos filtros salvos aparece duas vezes

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/use-relational-performance-v2.ts:111-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/use-relational-performance-v2.ts#L111-L140) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C30 |
| Outros locais | [`src/features/gradebook/performance/use-relational-performance-v2.ts:192`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/use-relational-performance-v2.ts#L192)<br>[`src/features/gradebook/performance/use-relational-performance-v2.ts:336`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/use-relational-performance-v2.ts#L336) |

**Evidência**

`````ts
111-140:
  useEffect(() => {
    if (year === null) return;
    const request = { transportVersion: 2, operation: 'classes', year, offset: 0, limit: 100 } as const;
    const ticket = gates.classes.begin(JSON.stringify(request));
    if (!ticket) return;
    void requestRelationalPerformanceV2(request, ticket.signal)
      .then((response) => { ... setClasses(response) ... setFailure(...) })
      .catch(() => { if (ticket.isCurrent()) setFailure('unavailable'); })
      .finally(() => { ... setBusy(... classes: false) ...; ticket.complete(); });
    return () => gates.classes.invalidate();
  }, [year, gates, clearAuthorization]);
192-213: async function loadClasses(offset = 0) { ... await run({ transportVersion: 2, operation: 'classes', year, offset, limit: 100 }, 'classes', ...) }
60-64 e 336-340: (value) => { const parsed = storedFiltersV2.safeParse(value); return parsed.success ? (parsed.data as Filters) : null; }
`````

**Problema**

O efeito das linhas 111-140 reimplementa, à mão, exatamente a mesma requisição (offset 0, limit 100) e o mesmo tratamento de ticket/busy/falha que `loadClasses(0)` + `run` já fazem (linhas 162-213), com uma diferença menor (em 'not-authorized' o efeito não chama `loseAccess`, que na montagem é equivalente). São ~30 linhas duplicadas que precisam ser mantidas em sincronia (ex.: mudança de limit ou do tratamento de autorização). O mesmo parser de filtros salvos é escrito duas vezes (60-64 e 336-340).

**Correção necessária (passo a passo, linha a linha)**

1) use-relational-performance-v2.ts:111-140 — ANTES: o efeito inteiro → DEPOIS:
   `useEffect(() => {\n    if (year !== null) void loadClasses();\n    return () => gates.classes.invalidate();\n    // Once per mounted year: the page is keyed by the year's epoch.\n  }, [year, gates]);`
   (`busy.classes` já começa `year !== null` na linha 109; `run` marca/desmarca busy e trata 'not-authorized' com `loseAccess`).
2) Extrair o parser: acima da linha 59 `const parseFiltersV2 = (value: unknown) => { const parsed = storedFiltersV2.safeParse(value); return parsed.success ? (parsed.data as Filters) : null; };`; linha 61 `readSessionViewV1(filtersKeyV2(year), parseFiltersV2)`; linhas 337-340 passam `parseFiltersV2`.
3) `requestRelationalPerformanceV2` continua importado (usado em `run`). Sem mudança de contrato. Validar com os testes de desempenho existentes (`npx vitest run tests/gradebook/performance`) e `npm run verify`.

**Ganho**

~30 linhas a menos e um único caminho para ler turmas e interpretar filtros salvos.

**Risco / cuidados da correção**

Baixo: mesma requisição e mesmos estados; em 'not-authorized' passa a limpar também os demais estados (vazios na montagem).

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O efeito das linhas 111-140 refaz a mesma requisição (`operation: 'classes', offset: 0, limit: 100`) com o mesmo tratamento de ticket, busy e falha que `loadClasses(0)` + `run` (linhas 162-213). A única diferença é `clearAuthorization` em vez de `loseAccess`, equivalentes na montagem. `busy.classes` já começa `year !== null` (linha 109), e `loadClasses` é declaração de função (hoisted), utilizável no efeito. O ESLint do projeto não usa react-hooks/exhaustive-deps (eslint.config.js), então a mudança de dependências não quebra o lint. O parser de filtros salvos está de fato duplicado (linhas 60-64 e 336-340). A simplificação é segura e de severidade baixa.

</details>

---

### ENX-195 · BAIXA · Editor de nomes de avaliação duplica a normalização do rascunho e expõe load/refresh idênticos

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/settings/assessment-names-editor-v1.ts:39-174`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/assessment-names-editor-v1.ts#L39-L174) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C30 |
| Outros locais | [`src/features/gradebook/settings/assessment-names-v1.tsx:79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/assessment-names-v1.tsx#L79) |

**Evidência**

`````ts
39-46:
  const normalized = () =>
    assessmentNamesSchemaV1.safeParse(
      Object.fromEntries(
        Object.entries(state.draft)
          .filter(([, value]) => value?.trim())
          .map(([key, value]) => [key, value!.trim()]),
      ),
    );
155-161:
    const parsed = assessmentNamesSchemaV1.safeParse(
      Object.fromEntries(
        Object.entries(draft)
          .filter(([, text]) => text?.trim())
          .map(([key, text]) => [key, text!.trim()]),
      ),
    );
173-174:
    load: () => load(),
    refresh: () => load(),
`````

**Problema**

A mesma transformação (remover vazios, aparar e validar) está escrita duas vezes, uma sobre `state.draft` e outra sobre o rascunho local de `edit`; qualquer ajuste de regra (ex.: normalizar espaços internos) precisa ser feito nos dois lugares. `load` e `refresh` são aliases idênticos.

**Correção necessária (passo a passo, linha a linha)**

1) assessment-names-editor-v1.ts:39-46 — ANTES: `const normalized = () => assessmentNamesSchemaV1.safeParse(Object.fromEntries(Object.entries(state.draft)...))` → DEPOIS: `const normalized = (draft: AssessmentNamesV1 = state.draft) =>\n    assessmentNamesSchemaV1.safeParse(\n      Object.fromEntries(\n        Object.entries(draft)\n          .filter(([, value]) => value?.trim())\n          .map(([key, value]) => [key, value!.trim()]),\n      ),\n    );`
2) Linhas 155-161 — ANTES: o bloco `const parsed = assessmentNamesSchemaV1.safeParse(...)` → DEPOIS: `const parsed = normalized(draft);`.
3) Opcional: manter apenas `refresh` ou apenas `load` no objeto retornado (173-174) e ajustar assessment-names-v1.tsx:79 e :81 (Grep: `editor.current?.load()` e `editor.current?.refresh()` são os únicos usos). Validar com os testes de configurações (`npx vitest run tests/gradebook/settings`) e `npm run verify`.

**Ganho**

Regra de normalização em um único ponto; ~8 linhas a menos.

**Risco / cuidados da correção**

Muito baixo: mesma lógica, só reaproveitada.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. A normalização (filtrar vazios, aparar e validar com `assessmentNamesSchemaV1`) está escrita duas vezes: linhas 39-46 sobre `state.draft` e linhas 155-161 sobre o rascunho local de `edit`. `load` e `refresh` (linhas 173-174) são aliases idênticos de `load()`. O parâmetro com valor padrão `draft = state.draft` é avaliado a cada chamada e mantém o comportamento atual. Os únicos usos de `load`/`refresh` estão em assessment-names-v1.tsx:79 e 81 (Grep). Ganho pequeno e real, risco mínimo, severidade baixa.

</details>

---

### ENX-196 · BAIXA · Lista de qualidades WebP [0.92, 0.86, 0.8] repetida em quatro pontos do cliente além do schema compartilhado

| Campo | Valor |
|---|---|
| Local | [`src/features/student-photos/browser-v1.ts:201-220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/browser-v1.ts#L201-L220) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C30 |
| Outros locais | [`src/features/student-photos/draft-controller-v1.ts:99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/draft-controller-v1.ts#L99)<br>[`src/features/student-photos/student-photo-editor-v1.tsx:134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-editor-v1.tsx#L134)<br>[`shared/student-photos/preview-v1.ts:13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-photos/preview-v1.ts#L13) |

**Evidência**

`````ts
browser-v1.ts:201:  if (![0.92, 0.86, 0.8].includes(quality)) throw new PhotoPreparationErrorV1('encode');
browser-v1.ts:220:  if (![0.92, 0.86, 0.8].includes(options.quality)) throw new PhotoPreparationErrorV1('encode');
draft-controller-v1.ts:99:      if (busy() || ![600, 900].includes(portraitWidth) || ![0.92, 0.86, 0.8].includes(quality))
student-photo-editor-v1.tsx:134:                  {[0.92, 0.86, 0.8].map((quality) => (
shared/student-photos/preview-v1.ts:13: const photoQualityV1 = z.union([z.literal(92), z.literal(86), z.literal(80)]);
`````

**Problema**

A mesma regra (qualidades permitidas) está escrita literalmente em quatro arquivos do cliente e, em outra escala, no schema compartilhado e no codec do servidor (WebpPhotoQualityV1). Uma mudança de qualidade exige editar todos os pontos; esquecer um gera erro 'encode' ou um botão que nunca funciona.

**Correção necessária (passo a passo, linha a linha)**

1) Em shared/student-photos/crop-v1.ts (já importado por browser-v1 e draft-controller) exportar `export const PHOTO_QUALITIES_V1 = [0.92, 0.86, 0.8] as const;` e `export const isPhotoQualityV1 = (value: number) => (PHOTO_QUALITIES_V1 as readonly number[]).includes(value);`.
2) browser-v1.ts:201 e :220 — ANTES: `![0.92, 0.86, 0.8].includes(quality)` → DEPOIS: `!isPhotoQualityV1(quality)` (e `options.quality`).
3) draft-controller-v1.ts:99 — ANTES: `![0.92, 0.86, 0.8].includes(quality)` → DEPOIS: `!isPhotoQualityV1(quality)`.
4) student-photo-editor-v1.tsx:134 — ANTES: `{[0.92, 0.86, 0.8].map((quality) => (` → DEPOIS: `{PHOTO_QUALITIES_V1.map((quality) => (`.
5) Opcional: em preview-v1.ts derivar `photoQualityV1` de `PHOTO_QUALITIES_V1.map((q) => Math.round(q * 100))`. Validar com `npx vitest run tests/student-photos` e `npm run verify`.

**Ganho**

Uma única fonte para as qualidades aceitas; menos risco de divergência entre editor, preparo e contrato.

**Risco / cuidados da correção**

Muito baixo: substituição de literais por constante com os mesmos valores.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado com Grep: a lista literal [0.92, 0.86, 0.8] aparece em browser-v1.ts:201 e 220, draft-controller-v1.ts:99 e student-photo-editor-v1.tsx:134. Na escala inteira, aparece também em shared/student-photos/preview-v1.ts:13 e server/student-photos/webp-codec-v1.ts:9 e 210. Centralizar em uma constante reduz o risco de divergência entre editor, preparo e contrato, sem mudar valores. Como browser-v1.ts já é importado por draft-controller e pelo editor, a constante também pode ficar nele, sem tocar shared/. As duas opções são válidas. Severidade baixa.

</details>

---

### ENX-197 · BAIXA · Fallback legado de photo-memory para 'servidor sem leitura conjunta' (404/405) é inalcançável no deploy atômico do Pages

| Campo | Valor |
|---|---|
| Local | [`src/features/student-photos/photo-memory-v1.ts:87-167`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/photo-memory-v1.ts#L87-L167) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C30 |
| Outros locais | [`tests/student-photos/photo-memory-v1.test.tsx:243`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/photo-memory-v1.test.tsx#L243)<br>[`server/student-photos/http/runtime-v1.ts:287`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L287) |

**Evidência**

`````ts
42-43: // A server published before the joint read answers "not found": single reads then serve the page.
let together = true;
87: /** `undefined`: this server has no joint read. */
101-104:  if (response.status === 404 || response.status === 405) {
    await discardV1(response);
    return undefined;
  }
127-133: function requeueV1(items) { ... }
148:    if (items.length === 1 && !(together && first.entry.subject)) {
163-167:    if (!images) {
      together = false;
      requeueV1(items);
      return;
    }
207:    if (together && entry.subject)
244:  together = true;

server/student-photos/http/runtime-v1.ts:41: avatars: PHOTO_AVATAR_BATCH_PATH_V1,
server/student-photos/http/runtime-v1.ts:287-288: if (path === paths.avatars) return await serveAvatarBatchV1(...)
`````

**Problema**

A rota de leitura conjunta (/api/student-photos/admin/avatars) existe no mesmo Pages que serve o cliente; Pages publica assets e Functions de forma atômica, então um cliente com este código nunca conversa com um servidor sem a rota. O handler não devolve 404/405 em uso normal (sujeitos não resolvidos voltam null dentro do lote; erros viram 400/401/403/409/413/503). O flag global `together`, o ramo 404/405, `requeueV1` e as condições derivadas existem só para compatibilidade com uma versão de servidor que não existe mais, e só são exercitados por tests/student-photos/photo-memory-v1.test.tsx:243.

**Correção necessária (passo a passo, linha a linha)**

1) photo-memory-v1.ts: remover as linhas 42-43 (`together`) e 244 (`together = true;`).
2) Linhas 87-112 (downloadTogetherV1): remover o comentário da linha 87 e o bloco 101-104; mudar o retorno para `Promise<PhotoAvatarBatchItemV1[]>`.
3) Remover `requeueV1` (127-133).
4) loadV1 linha 148 — ANTES: `if (items.length === 1 && !(together && first.entry.subject)) {` → DEPOIS: `if (items.length === 1 && !first.entry.subject) {`; remover 163-167 (`if (!images) {...}`).
5) pumpV1 linha 207 — ANTES: `if (together && entry.subject)` → DEPOIS: `if (entry.subject)`.
6) tests/student-photos/photo-memory-v1.test.tsx:243 — remover a parte 'falls back to one read per student when the server has no joint read' e manter a verificação de que uma revisão explícita é lida sozinha (sem `subject`).
7) Referências conferidas com Grep: `together`/`requeueV1` só aparecem neste arquivo e no teste. Validar com `npx vitest run tests/student-photos/photo-memory-v1.test.tsx` e `npm run verify`.

**Ganho**

~20 linhas e um estado global mutável a menos no carregador de avatares; lógica de fila mais simples.

**Risco / cuidados da correção**

Baixo: em um descompasso hipotético de deploy os avatares cairiam no círculo de fallback (comportamento já previsto para falhas).

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. A rota conjunta (/api/student-photos/admin/avatars) é atendida pela mesma Pages Function (functions/api/student-photos/[[path]].ts → runtime-v1.ts:287-288) publicada junto com o bundle. O handler e `readAvatarBatchV1` não devolvem 404: sujeitos sem asset voltam null e falhas de leitura voltam 'unavailable' (avatar-batch-service-v1.ts:41-45). `avatarFamilies` lança só 'invalid' (→ 409). O rate limiter só devolve 405 para método diferente de POST (admin-rate-limit-v1.ts:67 e 284), e o cliente usa POST. O flag `together`, o ramo 404/405 e `requeueV1` só são exercitados por photo-memory-v1.test.tsx:243. Num descompasso hipotético (rollback), os avatares cairiam no círculo de fallback, comportamento já previsto. Remoção de baixo risco e severidade baixa adequada.

</details>

---

### ENX-198 · BAIXA · URLs de objeto das imagens de prévia são criadas e nunca exibidas (resto do diálogo de confirmação removido)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-photos/student-photo-panel-v1.tsx:272-279`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-panel-v1.tsx#L272-L279) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C30 |
| Outros locais | [`src/features/student-photos/admin-client-v1.ts:105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/admin-client-v1.ts#L105) |

**Evidência**

`````tsx
32-38: interface Confirmation { command; approval; source; portraitUrl?: string; avatarUrl?: string; }
47:  if (value.portraitUrl) URL.revokeObjectURL(value.portraitUrl);
48:  if (value.avatarUrl) URL.revokeObjectURL(value.avatarUrl);
272-279:
          if (result.images.portrait)
            candidate.portraitUrl = URL.createObjectURL(
              new Blob([new Uint8Array(result.images.portrait).buffer], { type: 'image/webp' }),
            );
          if (result.images.avatar)
            candidate.avatarUrl = URL.createObjectURL(...);
          // The crop itself is the decision: save without a second dialog.
`````

**Problema**

Desde que o salvamento passou a ocorrer sem segundo diálogo, `portraitUrl`/`avatarUrl` não são lidos em lugar nenhum (Grep no repositório: só as linhas 36-37, 47-48 e 273/277). A cada salvamento o painel copia até 128 KiB + 64 KiB das imagens de prévia para novos Blobs e cria duas object URLs apenas para revogá-las depois — memória e código sem função. As imagens de prévia continuam necessárias só para a verificação de integridade em admin-client-v1.ts:105-106.

**Correção necessária (passo a passo, linha a linha)**

1) student-photo-panel-v1.tsx:36-37 — remover `portraitUrl?: string;` e `avatarUrl?: string;`.
2) Linhas 47-48 — remover as duas revogações; `dispose` fica `if (!value) return; clearPhotoBytesV1(value.source);`.
3) Linhas 270-285 — ANTES: bloco `try { signal.throwIfAborted(); candidate = {...}; if (result.images.portrait) candidate.portraitUrl = ...; if (result.images.avatar) candidate.avatarUrl = ...; discard(); ownedConfirmation.current = candidate; } finally { clearPhotoBytesV1(result.images); }` → DEPOIS: `try {\n          signal.throwIfAborted();\n          candidate = { command, approval: result.approval, source };\n          discard();\n          ownedConfirmation.current = candidate;\n        } finally {\n          clearPhotoBytesV1(result.images);\n        }`.
4) Nenhum teste referencia esses campos (Grep em tests/ sem ocorrências). Observação para issue separada (fora deste lote): como a UI não mostra mais a prévia, avaliar se a resposta de preview (shared/student-photos/admin-http-v1.ts:93-95) precisa continuar devolvendo as imagens ou só o `approval`. Validar com `npx vitest run tests/student-photos` e `npm run verify`.

**Ganho**

Menos cópias de bytes de foto em memória e ~12 linhas a menos no fluxo de gravação.

**Risco / cuidados da correção**

Muito baixo: remove apenas atribuições e revogações sem leitor.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado com Grep no repositório: `portraitUrl` e `avatarUrl` só aparecem em student-photo-panel-v1.tsx:36-37, 47-48, 273 e 277; nenhum leitor e nenhum teste. Desde o salvamento sem segundo diálogo (comentário na linha 280 e teste panel-review-v1.test.tsx:105-115), as object URLs são criadas só para depois serem revogadas. As imagens de prévia continuam necessárias apenas para a verificação de integridade em admin-client-v1.ts:105-106, que não depende desses campos. A remoção proposta é segura e mantém o `clearPhotoBytesV1(result.images)` no finally. Severidade baixa é justa.

</details>

---

### ENX-199 · BAIXA · Diálogo de confirmação e bloco de falha de 'Encerrar conta' copiados entre AccountCloseV1 e a ficha

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/account-close-v1.tsx:80-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-close-v1.tsx#L80-L132) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C31 |
| Outros locais | [`src/features/student-portal-admin/accounts/account-detail-v1.tsx:409-433`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L409-L433)<br>[`src/features/student-portal-admin/accounts/account-detail-v1.tsx:582-626`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L582-L626) |

**Evidência**

`````tsx
account-close-v1.tsx:96-132
  <AlertDialog.Backdrop isOpen={review !== null} isDismissable={false} onOpenChange={(open) => { if (!open) setReview(null); }}>
    <AlertDialog.Container size="md" placement="center">
      <AlertDialog.Dialog className="pa-account-dialog">
        ...<AlertDialog.Heading>{ACCOUNT_ACTIONS_V1['account-close'].label}</AlertDialog.Heading>
        <p>{review?.name}</p>
        <p>{ACCOUNT_ACTIONS_V1['account-close'].description}</p>
        <p>Mudanças em outra sessão exigem uma nova confirmação.</p>
        ...<Button autoFocus variant="secondary" onPress={() => setReview(null)}>Cancelar</Button>
        <Button variant="danger" isDisabled={!review || !canWrite} onPress={() => { ...; setReview(null); void writer.submit(command); }}>Confirmar ação</Button>

account-detail-v1.tsx:582-626: o mesmo AlertDialog (mesmas classes, textos e botões), parametrizado por review.action; account-close-v1.tsx:80-95 repete o bloco de falha de account-detail-v1.tsx:409-433.
`````

**Problema**

A docstring de AccountCloseV1 (linhas 17-20) diz que ele usa 'a mesma razão, confirmação e comando da ficha', mas faz isso copiando cerca de 50 linhas de JSX. O AlertDialog das linhas 96-132 é o mesmo de account-detail-v1.tsx:582-626: mesmas classes, título por ACCOUNT_ACTIONS_V1, descrição, parágrafo fixo e botões Cancelar e Confirmar ação. O bloco de falha das linhas 80-95 é uma versão reduzida de account-detail-v1.tsx:409-433. As cópias já divergem onde faz diferença: o bloco da Conciliação não tem retryReady no 'Repetir' nem o botão de recarregar, o que causa o beco sem saída descrito no achado 1. A diferença em `pending` no diálogo (isDisabled e isKeyboardDismissDisabled só na ficha) não altera o comportamento hoje, porque os dois fecham o diálogo antes do envio. Qualquer ajuste futuro de texto, acessibilidade ou fluxo precisa ser feito em dois lugares.

**Correção necessária (passo a passo, linha a linha)**

1) Em src/features/student-portal-admin/accounts/account-detail-v1.tsx (arquivo existente), extrair e exportar `AccountReviewDialogV1({ review, confirmable, pending, onCancel, onConfirm }: Readonly<{ review: { action: AccountActionV1; name: string } | null; confirmable: boolean; pending: boolean; onCancel: () => void; onConfirm: () => void }>)`, com o JSX das linhas 582-626 sem mudar textos nem atributos.
2) Usar em account-detail-v1.tsx:582: `<AccountReviewDialogV1 review={review} confirmable={confirmable} pending={pending} onCancel={() => setReview(null)} onConfirm={() => { if (!review || !confirmable) return; const c = review.command; setReview(null); void writer.submit(c); }} />`.
3) Em account-close-v1.tsx, guardar `action: 'account-close' as const` no estado review (linhas 55 e 69-72) e trocar as linhas 96-132 por `<AccountReviewDialogV1 review={review} confirmable={canWrite && !pending} pending={pending} onCancel={() => setReview(null)} onConfirm={() => { if (!review) return; const { command } = review; setReview(null); void writer.submit(command); }} />`. Remover os imports que ficarem sem uso (AlertDialog e, se for o caso, ACCOUNT_ACTIONS_V1).
4) Na mesma entrega do achado 1: extrair o bloco de falha de account-detail-v1.tsx:409-433 como `AccountFailureNoticeV1({ mutation, protectedFailure, retryReady, onRetry, onReload })` e reutilizá-lo em account-close-v1.tsx:80-95. Isso dá ao componente da Conciliação o retryReady e o 'Recarregar'.
5) Validar com tests/student-portal/ui/accounts/account-detail-v1.test.tsx, tests/student-identity/reconciliation-account-close-v1.test.tsx, tests/student-portal/ui/accounts/student-accounts-v1.test.ts (espera a frase de conflito na linha 375) e `npm run verify`.

**Ganho**

Uma única implementação do diálogo de confirmação de ações de conta, eliminando divergências já existentes.

**Risco / cuidados da correção**

Baixo; manter os mesmos textos e atributos de acessibilidade.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação é real: account-close-v1.tsx:96-132 repete o AlertDialog de account-detail-v1.tsx:582-626, e 80-95 repete o bloco de falha de 409-433. A divergência apontada sobre `pending` não tem efeito: os dois componentes fecham o diálogo (setReview(null)) antes de chamar writer.submit, e em AccountCloseV1 não é possível reabrir a revisão durante o salvamento (canWrite inclui !pending, linha 67). As divergências que importam são as do bloco de falha: falta retryReady e falta o botão de recarregar. Elas são o defeito do achado 1. A correção deve ser coordenada com ele.

</details>

---

### ENX-200 · BAIXA · Aba 'Notas publicadas' (slot 'publication') da ficha nunca é fornecida por nenhum chamador

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/account-detail-v1.tsx:61-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L61-L91) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C31 |
| Outros locais | [`src/features/student-portal-admin/student-portal-admin-page.tsx:124-170`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L124-L170)<br>[`src/platform/student-portal-module.ts:46-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/student-portal-module.ts#L46-L50) |

**Evidência**

`````tsx
account-detail-v1.tsx:61-66
  export type AccountSlotsV1 = Partial<
    Record<
      'credentials' | 'sessions' | 'publication' | 'closing' | 'audit' | 'settings',
      (context: AccountSlotContextV1) => ReactNode
    >
  >;
account-detail-v1.tsx:84-91
  const slotLabels = {
    credentials: 'QR code',
    sessions: 'Sessões',
    publication: 'Notas publicadas',
    closing: 'Relatório de notas',
    ...

Único produtor de slots: accountSlotsV1 em student-portal-admin-page.tsx:124-170, que só define credentials, sessions, closing, audit e settings. Grep por `publication:` em slots e por testes com esse slot: nenhum resultado.
`````

**Problema**

A chave 'publication' e o rótulo 'Notas publicadas' existem no tipo e no mapa de abas, mas nenhum chamador (página, CustomizationTargetV1, StudentAccountsV1) fornece esse slot; a aba nunca é renderizada. É resto de uma versão anterior (o histórico de publicação foi para a Auditoria, como indica student-portal-module.ts:46-50).

**Correção necessária (passo a passo, linha a linha)**

1) account-detail-v1.tsx:63: remover `'publication' |` da união.
2) account-detail-v1.tsx:87: remover `publication: 'Notas publicadas',`.
3) Grep de confirmação antes do commit: `grep -rn "publication" src/features/student-portal-admin/accounts tests/student-portal/ui/accounts` não deve encontrar uso de slot.
4) Validar: `npm run -s typecheck` e tests/student-portal/ui/accounts/account-detail-v1.test.tsx.

**Ganho**

Remove uma aba fantasma do tipo e do mapa de rótulos, deixando claro quais áreas a ficha realmente tem.

**Risco / cuidados da correção**

Nulo; nenhum produtor usa a chave.

<details><summary>Notas da verificação</summary>

Verificador: O único produtor de slots, accountSlotsV1 (student-portal-admin-page.tsx:124-170), define apenas credentials, sessions, closing, audit e settings. Os testes passam só closing (account-detail-v1.test.tsx:152) ou sessions/settings (policy-live-v1.test.tsx:74-77). initialSlot só recebe 'settings' (customization-target-v1.tsx:23) e 'closing' (teste). A chave 'publication' do tipo (linha 63) e o rótulo 'Notas publicadas' (linha 87) nunca são usados. student-portal-module.ts:42-50 mostra que 'publication' virou 'audit'. A remoção não muda comportamento: a aba é filtrada por `slots?.[key]` (linha 548).

</details>

---

### ENX-201 · BAIXA · Prop 'describeScope' é encadeada por 4 arquivos mas nenhum chamador a fornece (código morto)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/account-detail-v1.tsx:78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L78) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C31 |
| Outros locais | [`src/features/student-portal-admin/accounts/accounts-values-v1.ts:141-146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/accounts-values-v1.ts#L141-L146)<br>[`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:72-75`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L72-L75)<br>[`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:1084`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L1084)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L72)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:133-136`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L133-L136)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:862`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L862)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:1021`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L1021)<br>[`tests/student-portal/ui/settings/README.md:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/README.md#L10)<br>[`tests/student-portal/ui/accounts/README.md:15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/accounts/README.md#L15) |

**Evidência**

`````tsx
account-detail-v1.tsx:78   describeScope?: (scope: PolicyScopeV1) => string;
account-detail-v1.tsx:215  describeScope,
account-detail-v1.tsx:516  <dd>{accountAccessOriginV1(shown.access.source, describeScope)}</dd>
accounts-values-v1.ts:141-146
  export function accountAccessOriginV1(
    source: PolicyScopeV1 | null,
    describeScope?: (scope: PolicyScopeV1) => string,
  ) {
    if (source === null) return 'Origem não resolvida';
    if (describeScope) return describeScope(source);
student-accounts-v1.tsx:72-75  Pick<AccountDetailPropsV1, 'slots' | 'onQr' | 'describeScope'>
student-accounts-v1.tsx:1084  describeScope={props.describeScope}

Grep `describeScope=` no repositório: só student-accounts-v1.tsx:1084 (repasse). StudentAccountsV1 é renderizado apenas em student-portal-admin-page.tsx:232 (`<StudentAccountsV1 key={section} {...common} slots={slots} onQr={onQr} />`), sem describeScope; PanelCommonV1 (page:110-121) não tem esse campo; CustomizationTargetV1 repassa {...props} da página, também sem ele. Nenhum teste passa describeScope.
`````

**Problema**

O parâmetro opcional nunca recebe valor em produção nem em testes; o ramo `if (describeScope) return describeScope(source);` é inalcançável. O mesmo vale para student-settings-v1.tsx (prop na linha 72, parâmetro em sourceLabelV1 133-136, desestruturação 862, uso 1021). É compatibilidade sem consumidor que aumenta a superfície de props e confunde a leitura (README de testes ainda o descreve).

**Correção necessária (passo a passo, linha a linha)**

1) account-detail-v1.tsx: remover a linha 78; remover `describeScope,` (215); linha 516 → `<dd>{accountAccessOriginV1(shown.access.source)}</dd>`; linha 16 → `import type { ScopeV1 } from ...` (PolicyScopeV1 só era usado na linha 78).
2) accounts-values-v1.ts:141-146 → `export function accountAccessOriginV1(source: PolicyScopeV1 | null) { if (source === null) return 'Origem não resolvida'; ...` (remover o parâmetro e a linha `if (describeScope) ...`).
3) student-accounts-v1.tsx:72-75 → `Pick<AccountDetailPropsV1, 'slots' | 'onQr'>`; remover a linha 1084.
4) student-settings-v1.tsx: remover a prop (72), o 4º parâmetro de sourceLabelV1 (133) e trocar 136 por `return settingsScopeLabelV1(source);`; remover `describeScope,` (862) e ajustar 1021 para `sourceLabelV1(source, fixedScope, label)`.
5) Atualizar tests/student-portal/ui/settings/README.md:10 e tests/student-portal/ui/accounts/README.md:15, que citam describeScope.
6) Validar: `npm run -s typecheck`, testes de tests/student-portal/ui/accounts e settings, `npm run verify`.

**Ganho**

Remove ~15 linhas e uma prop fantasma de 4 componentes, simplificando a API da ficha e das políticas sem mudar comportamento.

**Risco / cuidados da correção**

Muito baixo: o TypeScript aponta qualquer chamador esquecido.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado por grep. A única passagem de `describeScope=` é o repasse em student-accounts-v1.tsx:1084. StudentAccountsV1 é renderizado só em student-portal-admin-page.tsx:232 e em testes (overview-without-class, policy-live), sem essa prop. PanelCommonV1 (page:110-121) não tem o campo. CustomizationTargetV1 repassa props da página, também sem ele. StudentSettingsV1 é renderizado em page.tsx:258 e via StudentPoliciesV1 (page:160, :240; customization-target:48), sempre sem describeScope. Os ramos `if (describeScope)` (accounts-values-v1.ts:146) e `describeScope?.(source)` (student-settings-v1.tsx:136) são inalcançáveis. PolicyScopeV1 em account-detail-v1.tsx só é usado na linha 78, então o ajuste do import está correto. Os READMEs citados mencionam a prop. A remoção é segura: o TypeScript aponta qualquer chamador esquecido.

</details>

---

### ENX-202 · BAIXA · Validação de ids repetidos e de cursor que não avança duplicada entre createPortalClassCatalogV2 e readClassOptionsV1

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/accounts-client-v2.ts:67-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/accounts-client-v2.ts#L67-L71) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C31 |
| Outros locais | [`src/features/student-portal-admin/accounts/accounts-client-v2.ts:67-71`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/accounts-client-v2.ts#L67-L71) |

**Evidência**

`````ts
class-filter-v1.tsx:12-19
    for (const item of result.items) {
      if (seen.has(item.id)) throw new PortalClientErrorV1('invalid-response');
      seen.add(item.id);
      items.push(item);
    }
    if (result.nextOffset === null) return items;
    if (result.nextOffset <= offset || !Number.isSafeInteger(result.nextOffset))
      throw new PortalClientErrorV1('invalid-response');

accounts-client-v2.ts:67-71
    if (
      new Set(items.map((item) => item.id)).size !== items.length ||
      (result.nextOffset !== null && result.nextOffset <= offset)
    )
      throw new PortalClientErrorV1('invalid-response');

Único consumidor do catálogo: readClassOptionsV1 (grep: page.tsx:330 e reconciliation-surface-v1.tsx:50), sempre com query ''.
`````

**Problema**

Cada página do catálogo de turmas passa duas vezes pela mesma checagem. createPortalClassCatalogV2 (accounts-client-v2.ts:67-71) verifica ids repetidos na página e `nextOffset <= offset`. Em seguida, readClassOptionsV1 (class-filter-v1.tsx:12-19) verifica de novo ids repetidos, com um Set que cobre também a mesma página, e `nextOffset <= offset` (com Number.isSafeInteger). O catálogo só é consumido por readClassOptionsV1 (page.tsx:330 e reconciliation-surface-v1.tsx:50), sempre com query ''. São duas implementações da mesma defesa, que precisam ser mantidas em sincronia.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/student-portal-admin/accounts/accounts-client-v2.ts:67-72. ANTES: `if (new Set(items.map((item) => item.id)).size !== items.length || (result.nextOffset !== null && result.nextOffset <= offset)) throw new PortalClientErrorV1('invalid-response'); return { items, nextOffset: result.nextOffset };`. DEPOIS: `return { items, nextOffset: result.nextOffset };`. As checagens de forma (isOperationalWorkspaceResponseV2, workspaceResponseMatchesRequestV2, kind 'class-group') continuam.
2) tests/student-portal/ui/accounts/accounts-client-v2.test.ts:58-64: o caso 'nonadvancing' (nextOffset 0 em offset 0) passaria a resolver. Mover o caso para um teste de readClassOptionsV1 com um catálogo falso que devolve `{ items: [...], nextOffset: 0 }` e esperar `rejects.toMatchObject({ state: 'invalid-response' })`. Acrescentar também um caso de id repetido entre duas páginas. Manter no arquivo original os casos de ano estrangeiro (linha 57) e not-authorized (66-70).
3) Ajustar o título do teste da linha 48, que hoje menciona 'nonadvancing catalog'.
4) Validar com os testes de tests/student-portal/ui/accounts e `npm run verify`.

**Ganho**

Menos código defensivo repetido, com a mesma garantia (o leitor paginado continua rejeitando duplicatas e cursores que não avançam).

**Risco / cuidados da correção**

Baixo, desde que o catálogo continue sendo consumido apenas por readClassOptionsV1.

<details><summary>Notas da verificação</summary>

Verificador: A redundância existe. readClassOptionsV1 (class-filter-v1.tsx:12-19) já rejeita ids repetidos (dentro da página e entre páginas, pelo Set `seen`) e offset que não avança, e é o único consumidor de PortalClassCatalogV2: grep mostra só page.tsx:330 e reconciliation-surface-v1.tsx:50, ambos via clients.catalog. A correção proposta, porém, quebraria um teste existente que verifica essa rejeição diretamente no cliente: tests/student-portal/ui/accounts/accounts-client-v2.test.ts:58-64 espera erro com `nextOffset: 0` em offset 0. Esse teste precisa ir para readClassOptionsV1. O ganho é pequeno: cerca de 5 linhas.

</details>

---

### ENX-203 · BAIXA · Formatador de data e hora da escola recriado em accounts-values-v1 e embrulho redundante 'when' em automatic-report

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/accounts-values-v1.ts:133-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/accounts-values-v1.ts#L133-L140) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C31 |
| Outros locais | [`src/features/student-portal-admin/accounts/automatic-report-v1.tsx:23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/automatic-report-v1.tsx#L23)<br>[`shared/locale-format-v1.ts:44-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/locale-format-v1.ts#L44-L48) |

**Evidência**

`````ts
accounts-values-v1.ts:133-140
  const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: SCHOOL_TIME_ZONE_V1,
  });
  export function lastAuthenticationLabelV1(at: string | null) {
    return at === null ? 'Nenhum em 12 meses' : dateFormatter.format(new Date(at));
  }

shared/locale-format-v1.ts:44-48 e 73-75 já têm exatamente o mesmo formato:
  const SCHOOL_SHORT_DATE_TIME_V1 = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: SCHOOL_TIME_ZONE_V1 });
  export function schoolShortDateTimeTextV1(value) { return dateTextV1(SCHOOL_SHORT_DATE_TIME_V1, value); }

automatic-report-v1.tsx:23
  const when = (value: string) => schoolShortDateTimeTextV1(value);
`````

**Problema**

accounts-values-v1.ts:133-137 instancia de novo um Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: SCHOOL_TIME_ZONE_V1 }) idêntico ao SCHOOL_SHORT_DATE_TIME_V1 compartilhado (shared/locale-format-v1.ts:44-48), que já está exposto como schoolShortDateTimeTextV1 (73-75). São duas definições do mesmo formato de data e hora da escola. Em automatic-report-v1.tsx:23, `const when = (value: string) => schoolShortDateTimeTextV1(value);` só repassa o argumento e é usado uma vez (linha 88). Não há ganho de robustez: lastAuthenticationAt é validado como instantV1 no contrato (admin-read-v2.ts:179).

**Correção necessária (passo a passo, linha a linha)**

1) src/features/student-portal-admin/accounts/accounts-values-v1.ts: apagar as linhas 133-137 (const dateFormatter). Acrescentar `import { schoolShortDateTimeTextV1 } from '../../../../shared/locale-format-v1';`. Linha 139, ANTES: `return at === null ? 'Nenhum em 12 meses' : dateFormatter.format(new Date(at));`. DEPOIS: `return at === null ? 'Nenhum em 12 meses' : schoolShortDateTimeTextV1(at);`. Manter o import de SCHOOL_TIME_ZONE_V1 da linha 1 só se houver outro uso no arquivo (grep atual: só a linha 136); se não houver, removê-lo.
2) src/features/student-portal-admin/accounts/automatic-report-v1.tsx: apagar a linha 23 e trocar, na linha 88, `{when(report.observedAt)}` por `{schoolShortDateTimeTextV1(report.observedAt)}`.
3) Validar com tests/student-portal/ui/accounts/accounts-values-v1.test.ts (linha 48 espera '12:00' para 15:00Z), tests/student-portal/admin/account-record-v1.test.tsx e `npm run verify`. O texto gerado é idêntico, porque as opções de Intl são as mesmas.

**Ganho**

Uma única definição do formato de data/hora da escola e robustez contra data inválida, com menos código.

**Risco / cuidados da correção**

Nulo para datas válidas (mesmo Intl.DateTimeFormat).

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe: accounts-values-v1.ts:133-137 recria exatamente SCHOOL_SHORT_DATE_TIME_V1 (shared/locale-format-v1.ts:44-48), e `when` em automatic-report-v1.tsx:23 só repassa o argumento. O argumento de robustez, porém, não vale: lastAuthenticationAt é validado pelo contrato como `instantV1.nullable()` (shared/student-portal-contracts/admin-read-v2.ts:179), então uma data inválida não chega a lastAuthenticationLabelV1. O ganho é só de enxugamento.

</details>

---

### ENX-204 · BAIXA · CSS morto ou sobrescrito em student-accounts-v1.css (classe inexistente e declarações anuladas por regras posteriores)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/student-accounts-v1.css:49-419`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.css#L49-L419) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C31 |
| Outros locais | [`scripts/sonar/css-disjoint-adm-v1.json`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/css-disjoint-adm-v1.json) |

**Evidência**

`````css
Classe sem uso (grep em src/tests/server/functions/workers: 0 ocorrências fora do CSS e do JSON do Sonar):
  60 .pa-account-class-filter {
  61   display: grid;
  62   gap: 0.6rem;
  63 }
  247 .pa-account-filters .pa-account-class-filter {
  248   grid-column: 1/-1;
  249 }
  417 .pa-account-filters .pa-account-class-filter,
  418 .pa-account-filter-row {

Declarações anuladas (mesma especificidade, regra posterior vence):
  49 .pa-account-qr-panel .pa-credentials-actions {
  50   gap: 0.35rem;              ← anulado por 516-519 `gap: 0.3rem;`
  53 .pa-account-qr-panel .pa-credentials-actions button {
  54   padding-inline: 0.25rem;   ← anulado por 520-526 `padding-inline: 0.6rem;`
  220 @media (max-width: 640px) {
  229   .pa-account-facts {
  230     grid-template-columns: minmax(0, 1fr);   ← anulado por 293/304-306
  293 @media (max-width: 640px) {
  304   .pa-account-facts {
  305     grid-template-columns: repeat(2, minmax(0, 1fr));
`````

**Problema**

`.pa-account-class-filter` não é usado por nenhum componente (o filtro de turma virou abas/tags), então três blocos/seletores são carregados à toa. Além disso, três declarações nunca têm efeito porque são sobrescritas mais adiante no mesmo arquivo; a regra mobile de `.pa-account-facts` é contraditória (1 coluna numa @media e 2 colunas em outra igual), o que confunde quem for ajustar o layout do celular — o efeito real hoje é 2 colunas.

**Correção necessária (passo a passo, linha a linha)**

Em student-accounts-v1.css (sem mudança visual):
1) Apagar 60-63 (`.pa-account-class-filter {...}`) e 247-249 (`.pa-account-filters .pa-account-class-filter {...}`).
2) Linhas 417-418: ANTES `.pa-account-filters .pa-account-class-filter,\n.pa-account-filter-row {` → DEPOIS `.pa-account-filter-row {`.
3) Linha 50: remover `gap: 0.35rem;` (fica só `flex: 1 1 auto;`).
4) Linhas 53-55: apagar o bloco `.pa-account-qr-panel .pa-credentials-actions button { padding-inline: 0.25rem; }`.
5) Linhas 229-231: apagar `.pa-account-facts { grid-template-columns: minmax(0, 1fr); }` da primeira @media (max-width: 640px) (o resultado efetivo, 2 colunas, vem de 304-306). Se o desejado for 1 coluna, decidir com o responsável e manter só uma regra.
6) Regenerar/limpar scripts/sonar/css-disjoint-adm-v1.json, que ainda lista pares com ".pa-account-class-filter" (python scripts/sonar/css-static-disjoint.py conforme docs/sonar-limpeza.md).
7) Validar: tests/student-portal/ui-quality/layout-819.test.ts (não depende dessas regras), `npm run build` e conferir no navegador a ficha e a barra de QR em 360 px e desktop.

**Ganho**

Menos CSS carregado e um único valor efetivo por propriedade, evitando ajustes de layout que não surtem efeito.

**Risco / cuidados da correção**

Muito baixo: são regras sem alvo ou já sobrescritas.

<details><summary>Notas da verificação</summary>

Verificador: Conferido no CSS. .pa-account-class-filter só aparece no próprio CSS e em scripts/sonar/css-disjoint-adm-v1.json; não há geração dinâmica de className. As regras das linhas 49-55 estão no nível raiz, com a mesma especificidade das linhas 516-526, que vêm depois: gap 0.35rem perde para 0.3rem e padding-inline 0.25rem perde para 0.6rem. Os dois @media (max-width: 640px), nas linhas 220 e 293, têm .pa-account-facts com valores contraditórios, e o segundo (2 colunas) vence. docs/sonar-limpeza.md:71 registra que o CSS morto ficou no arquivo ('apagar é outra decisão'). A limpeza é legítima, sem efeito visual, e a severidade baixa é justa.

</details>

---

### ENX-205 · BAIXA · Fallback readClock do detalhe de auditoria é inalcançável (o servidor sempre devolve observedAt)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/audit/audit-detail-v1.ts:88-130`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/audit/audit-detail-v1.ts#L88-L130) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C32 |
| Outros locais | [`src/features/student-portal-admin/audit/student-audit-v1.tsx:129-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/audit/student-audit-v1.tsx#L129-L132)<br>[`server/student-portal/admin/queries-v1.ts:269-272`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/queries-v1.ts#L269-L272)<br>[`shared/student-portal-contracts/admin-v1.ts:514-515`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L514-L515)<br>[`tests/student-portal/ui/audit/audit-detail-v1.test.ts:120-138`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/audit/audit-detail-v1.test.ts#L120-L138) |

**Evidência**

`````ts
audit-detail-v1.ts:111-114, a requisição sempre pede o contexto:
operation: 'audit-detail',
includeEntities: true,
includeReadContext: true,
linhas 124-130:
// Missing clock metadata uses the complete authorized read.
let observedAt = detail.observedAt;
if (!observedAt) {
  const clock = await readClock(scope, controller.signal);
  ...
}
No servidor, server/student-portal/admin/queries-v1.ts:269-272: `if (query.operation === 'audit-detail') { ... return { ...(query.includeReadContext ? { observedAt: now.toISOString() } : {}), ...`
`````

**Problema**

audit-detail-v1.ts:111-114: a requisição sempre leva `operation: 'audit-detail', includeEntities: true, includeReadContext: true`. Linhas 124-130:
// Missing clock metadata uses the complete authorized read.
let observedAt = detail.observedAt;
if (!observedAt) {
  const clock = await readClock(scope, controller.signal);
  ...
}
No servidor, server/student-portal/admin/queries-v1.ts:269-272: `return { ...(query.includeReadContext ? { observedAt: now.toISOString() } : {}), ...`, e api-v1.ts:220-225 repassa o resultado.
Como o cliente sempre envia includeReadContext e o servidor sempre responde com observedAt, o ramo que faz uma segunda consulta 'accounts-read' só para obter um relógio (readClock, linhas 88-95) nunca roda em produção (cliente e Functions são publicados juntos). Só os testes o exercitam, porque o fixture tests/student-portal/ui/overview/fixtures-v1.ts:250-257 responde audit-detail sem observedAt, ao contrário do servidor real. O ramo obriga createAuditDetailV1 a receber `reader` (linha 56) e faz student-audit-v1.tsx:129-132 recriar o leitor quando props.reader muda. É um fallback de compatibilidade para uma resposta que o servidor não produz (C3), e o fixture diverge do servidor.

**Correção necessária (passo a passo, linha a linha)**

1) audit-detail-v1.ts: apagar readClock (linhas 88-95). Linhas 124-130, ANTES:
// Missing clock metadata uses the complete authorized read.
let observedAt = detail.observedAt;
if (!observedAt) {
  const clock = await readClock(scope, controller.signal);
  if (generation !== current || controller.signal.aborted) return;
  observedAt = clock;
}
DEPOIS:
const observedAt = detail.observedAt;
if (!observedAt) throw new PortalClientErrorV1('invalid-response');
2) Linha 56: `props: Pick<OperationsPropsV1, 'client' | 'canWrite'>`.
3) src/features/student-portal-admin/audit/student-audit-v1.tsx:129-132: dependências `[props.client, props.canWrite]`.
4) Fixture tests/student-portal/ui/overview/fixtures-v1.ts:250-257, imitando o servidor. ANTES:
state: 'audit-detail',
event: events.find((e) => e.eventId === query.eventId),
DEPOIS:
state: 'audit-detail',
...(query.includeReadContext ? { observedAt: at() } : {}),
event: events.find((e) => e.eventId === query.eventId),
Sem isso, os casos de audit-detail-v1.test.ts nas linhas 42-72, 92-109 e 139-170 e os detalhes abertos em student-audit-v1.test.ts passam a falhar com estado 'error'.
5) tests/student-portal/ui/audit/audit-detail-v1.test.ts:120-138: reescrever o primeiro trecho para que o `query` sobrescrito responda audit-detail sem observedAt (por exemplo, `source.client.query(q).then(({ observedAt: _omit, ...rest }) => opJsonV1(rest))`). Esperar o estado 'error', nenhum '192.0.2.42' e nenhuma consulta 'accounts-read'. Manter o trecho de canWrite: false.
6) Contrato inalterado: observedAt continua opcional em admin-v1.ts:514-515, porque a resposta sem includeReadContext não o traz. Validar com `npx vitest run tests/student-portal/ui/audit tests/student-portal/ui/overview`, o typecheck e `npm run verify` no head final.

**Ganho**

Menos código e uma dependência a menos (reader) no detalhe de auditoria. Uma falha de contrato passa a fechar de imediato, sem uma requisição extra.

**Risco / cuidados da correção**

Muito baixo: o comportamento de falha continua fechado (erro e nenhum IP exibido).

<details><summary>Notas da verificação</summary>

Verificador: O ramo é de fato inalcançável em produção. O cliente sempre envia includeReadContext: true (audit-detail-v1.ts:114), o contrato permite isso em audit-detail (admin-v1.ts:303-309), e o servidor sempre devolve observedAt nesse caso (queries-v1.ts:269-272, repassado sem filtro em api-v1.ts:220-225). Mas a evidência de testes está errada: não é só 'fails closed without the server clock' que exercita o fallback. O fixture operationsMockV1 responde audit-detail SEM observedAt (tests/student-portal/ui/overview/fixtures-v1.ts:250-257). Por isso 'caps a returned raw IP…' (42-72), 'removes IP at the exact server deadline…' (92-109), 'subtracts request elapsed time…' (139-170) e os casos de detalhe em tests/student-portal/ui/audit/student-audit-v1.test.ts dependem de readClock, que lê o observedAt do accounts-read. Aplicada como proposta, a correção derrubaria esses testes. O fixture precisa imitar o servidor.

</details>

---

### ENX-206 · BAIXA · ClassQrV1 (class-qr-v1.tsx) é inalcançável em produção e concentra a cobertura de QR por turma

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/credentials/class-qr-v1.tsx:1-204`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/class-qr-v1.tsx#L1-L204) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C32 |
| Outros locais | [`src/features/student-portal-admin/credentials/student-credentials-v1.tsx:7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/student-credentials-v1.tsx#L7)<br>[`src/features/student-portal-admin/credentials/student-credentials-v1.tsx:32-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/student-credentials-v1.tsx#L32-L36)<br>[`src/features/student-portal-admin/accounts/account-detail-v1.tsx:49-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L49-L52)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:124-135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L124-L135)<br>[`tests/student-portal/ui/credentials/student-credentials-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/student-credentials-v1.test.ts)<br>[`tests/live-data/credentials-live-v1.test.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/credentials-live-v1.test.tsx)<br>[`tests/student-portal/ui/credentials/fixtures-v1.ts:19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/fixtures-v1.ts#L19) |

**Evidência**

`````tsx
student-credentials-v1.tsx:32-36:
return props.scope.kind === 'account' ? (
  <IndividualQrV1 key={key} {...props} scope={props.scope} />
) : (
  <ClassQrV1 key={key} {...props} />
);
O único ponto que monta StudentCredentialsV1 em produção é o slot da ficha (student-portal-admin-page.tsx:126-135, `scope={context.scope}`), e esse escopo é tipado como conta: account-detail-v1.tsx:52 `scope: Extract<ScopeV1, { kind: 'account' }>;`. A área 'credentials' monta StudentAccountsV1 (student-portal-admin-page.tsx:230-232), cuja emissão por turma usa AccountsQrSectionV1 → QrBatchToolsV1 (student-accounts-v1.tsx:480-529).
ClassQrV1 só é exercido por tests/student-portal/ui/credentials/student-credentials-v1.test.ts e tests/live-data/credentials-live-v1.test.tsx, via qrMockV1, cujo escopo é `QR_CLASS_V1` (tests/student-portal/ui/credentials/fixtures-v1.ts:19,184).
`````

**Problema**

student-credentials-v1.tsx:32-36:
return props.scope.kind === 'account' ? (
  <IndividualQrV1 key={key} {...props} scope={props.scope} />
) : (
  <ClassQrV1 key={key} {...props} />
);
O único ponto que monta StudentCredentialsV1 em produção é o slot da ficha (student-portal-admin-page.tsx:124-133, `scope={context.scope}`), e esse escopo é tipado como conta (account-detail-v1.tsx:52, `scope: Extract<ScopeV1, { kind: 'account' }>;`). A área 'credentials' monta StudentAccountsV1 (student-portal-admin-page.tsx:230-232), cuja emissão por turma usa AccountsQrSectionV1 → QrBatchToolsV1 (student-accounts-v1.tsx:480-529).
São 204 linhas de produção (ClassQrV1 e ClassQrRowsV1, com leitura paginada própria, tabela, seleção e readScopeVersion) que nenhum usuário alcança. Como o import da linha 7 é estático, o componente ainda vai no chunk carregado pela aba QR da ficha. As suítes tests/student-portal/ui/credentials/student-credentials-v1.test.ts (casos de turma) e tests/live-data/credentials-live-v1.test.tsx exercitam esse componente via qrMockV1, cujo escopo padrão é QR_CLASS_V1 (tests/student-portal/ui/credentials/fixtures-v1.ts:19,184), e não a tela real. Por isso a falta de readScopeVersion e o descarte da seleção a cada scopeVersion em student-accounts-v1.tsx passaram sem nenhum teste falhar. É código de produção usado só por testes (C2) e uma implementação paralela da emissão por turma (D1).

**Correção necessária (passo a passo, linha a linha)**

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

**Ganho**

Remove cerca de 205 linhas de produção e uma implementação concorrente da emissão por turma. A cobertura de QR por turma passa a testar a tela real.

**Risco / cuidados da correção**

Baixo para produção (nada monta o componente). O trabalho está em migrar testes sem perder os cenários de turma: blocos, conflito, elegibilidade e atualização ao vivo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado que ClassQrV1 não é alcançável em produção. O único ponto de montagem de StudentCredentialsV1 é o slot da ficha (student-portal-admin-page.tsx:124-133, scope={context.scope}), tipado como conta (account-detail-v1.tsx:52). A área 'credentials' monta StudentAccountsV1 (230-232). Como o import em student-credentials-v1.tsx:7 é estático, o componente vai junto no chunk da aba QR da ficha. Correções: o arquivo tem 204 linhas, não 205. O roteiro de testes também precisa de ajuste. QR_CLASS_V1/classId 755001 não pode ser removido do fixture: é a turma das contas sintéticas, o mock confere `a.classId !== command.classId` no qr-batch (fixtures-v1.ts:147), e tests/student-portal/ui/credentials/qr-operation-v1.test.ts:20 envia comandos com classId 755001 usando qrMockV1. O caso 'mounting a bulk workspace under StrictMode' (student-credentials-v1.test.ts:373-378) também usa a turma.

</details>

---

### ENX-207 · BAIXA · Constantes de layout dos PDFs de QR sem uso (QR_LAYOUT_V1.gap) ou sempre zero (columnGap/rowGap)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/credentials/qr-access-card-pdf-v1.ts:27-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-access-card-pdf-v1.ts#L27-L76) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C33 |
| Outros locais | [`src/features/student-portal-admin/credentials/qr-artifacts-v1.ts:16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-artifacts-v1.ts#L16) |

**Evidência**

`````ts
qr-artifacts-v1.ts:16  gap: 0,  (nenhuma leitura de QR_LAYOUT_V1.gap/layout.gap em src ou tests)
qr-access-card-pdf-v1.ts:27-28  columnGap: 0, rowGap: 0,
qr-access-card-pdf-v1.ts:67-68  const gridWidth = layout.columns * layout.cardWidth + (layout.columns - 1) * layout.columnGap;
  const gridHeight = layout.rows * layout.cardHeight + (layout.rows - 1) * layout.rowGap;
qr-access-card-pdf-v1.ts:74-75  x: left + column * (layout.cardWidth + layout.columnGap), y: top - layout.cardHeight - row * (layout.cardHeight + layout.rowGap),
O JSDoc das linhas 19-21 fixa a decisão: 'Cards ... touch each other, so one knife stroke separates two neighbours.' Nenhum teste referencia columnGap/rowGap (rg em tests/).
`````

**Problema**

Um campo nunca lido e dois 'parâmetros' fixos em zero, que só acrescentam termos nulos às contas da grade. Eles sugerem uma configurabilidade que a decisão documentada (cartões encostados, um corte separa dois) não admite.

**Correção necessária (passo a passo, linha a linha)**

1) qr-artifacts-v1.ts:16: apague `gap: 0,`.
2) qr-access-card-pdf-v1.ts:27-28: apague columnGap e rowGap. Em qrAccessCardSlotV1 (65-77), simplifique: `const gridWidth = layout.columns * layout.cardWidth; const gridHeight = layout.rows * layout.cardHeight; ... return { x: left + column * layout.cardWidth, y: top - (row + 1) * layout.cardHeight };`.
3) Valide com npx vitest run tests/student-portal/qr-print/qr-access-card-pdf-v1.test.ts, que testa qrAccessCardSlotV1 e QR_ACCESS_CARD_PDF_LAYOUT_V1 (as posições devem ficar idênticas), e npm run verify.

**Ganho**

Menos campos mortos e uma grade mais legível.

**Risco / cuidados da correção**

Muito baixo: as coordenadas resultantes não mudam.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. QR_LAYOUT_V1.gap (qr-artifacts-v1.ts:16) não é lido em src nem em tests: renderQrPdfV1 (254+) usa margin, columns, qrSize e quietModules, e qr-access-card-pdf-v1 usa pageWidth, pageHeight e quietModules. columnGap e rowGap são constantes 0 (qr-access-card-pdf-v1.ts:27-28), lidas só em 67-68 e 74-75, e o JSDoc de 19-21 fixa que os cartões se encostam. Nenhum teste referencia esses campos. O teste de posições (qr-access-card-pdf-v1.test.ts:119-130) usa qrAccessCardSlotV1 e cardWidth/cardHeight, e `top - (row + 1) * cardHeight` é algebricamente idêntico. Ganho pequeno, severidade baixa justa.

</details>

---

### ENX-208 · BAIXA · Limpeza de caracteres de controle duplicada entre qr-filename-v1 e qr-artifacts-v1

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/credentials/qr-filename-v1.ts:4-7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-filename-v1.ts#L4-L7) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C33 |
| Outros locais | [`src/features/student-portal-admin/credentials/qr-artifacts-v1.ts:72-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-artifacts-v1.ts#L72-L80) |

**Evidência**

`````ts
qr-filename-v1.ts:4-7
  const normalized = Array.from((label ?? '').normalize('NFC'), (character) => {
    const point = character.codePointAt(0)!;
    return point <= 31 || point === 127 ? ' ' : character;
  }).join('');
qr-artifacts-v1.ts:72-79 (cleanLabelV1)
  return Array.from(value.normalize('NFC'), (character) => {
    const point = character.codePointAt(0)!;
    return point <= 31 || point === 127 ? ' ' : character;
  }).join('').replace(/\s+/gu, ' ').trim();
`````

**Problema**

A mesma regra de saneamento (NFC + troca de C0 0-31 e DEL 127 por espaço) está copiada em qr-filename-v1.ts:4-7 (nome do arquivo do PDF/PNG) e em qr-artifacts-v1.ts:72-80 (cleanLabelV1, rótulos impressos no PDF compacto). Uma correção futura, por exemplo incluir C1 (0x80-0x9F) ou separadores Unicode, pode ser aplicada em um e esquecida no outro.

**Correção necessária (passo a passo, linha a linha)**

1) qr-filename-v1.ts (módulo leve, carregado de imediato): extraia e exporte o helper
   export function replaceControlCharsV1(value: string) {
     return Array.from(value.normalize('NFC'), (character) => {
       const point = character.codePointAt(0)!;
       return point <= 31 || point === 127 ? ' ' : character;
     }).join('');
   }
   e troque as linhas 4-7 por `const normalized = replaceControlCharsV1(label ?? '');`.
2) qr-artifacts-v1.ts: acrescente `import { replaceControlCharsV1 } from './qr-filename-v1';` e reescreva cleanLabelV1 (72-80) como `return replaceControlCharsV1(value).replace(/\s+/gu, ' ').trim();`. A dependência fica do chunk pesado para o leve, nunca ao contrário.
3) NÃO faça qr-filename-v1 importar de qr-artifacts-v1: isso traria pdf-lib e qrcode para o chunk estático de qr-batch-tools-v1 e individual-qr-v1.
4) Não troque por regex /[\u0000-\u001f]/, porque a regra no-control-regex do ESLint a reprova.
5) Validação: tests/student-portal/ui/reconstruction-1101.test.tsx (qrFilenameV1), tests/student-portal/qr-print/qr-artifacts-v1.test.ts e npm run verify. Confira no build que o chunk de qr-batch-tools/individual-qr não passou a incluir pdf-lib.

**Ganho**

Uma única regra de saneamento de rótulos e nomes de arquivo para QR.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe (qr-filename-v1.ts:4-7 e qr-artifacts-v1.ts:72-80). A primeira opção de correção, porém, é prejudicial. qr-filename-v1 é importado estaticamente por qr-batch-tools-v1.tsx:9 e individual-qr-v1.tsx:11, enquanto qr-artifacts-v1 (que importa pdf-lib e qrcode) é carregado só por import() dinâmico (qr-operation-v1.ts:45, qr-batch-tools-v1.tsx:212, qr-handoff-v1.tsx:28). Importar cleanLabelV1 de qr-artifacts-v1 em qr-filename-v1 puxaria pdf-lib e qrcode para o chunk carregado de imediato. A direção correta é inversa: o helper fica no módulo leve e qr-artifacts o importa. Pôr o helper em shared/trim-chars-v1.ts também funciona, mas mistura responsabilidades.

</details>

---

### ENX-209 · BAIXA · createQrOperationV1: expiração automática de 5 min (retainUntilClear=false) e cancel()/'cancelled' só existem para testes

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/credentials/qr-operation-v1.ts:96-340`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-operation-v1.ts#L96-L340) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C33 |
| Outros locais | [`src/features/student-portal-admin/credentials/individual-qr-v1.tsx:112`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/individual-qr-v1.tsx#L112)<br>[`src/features/student-portal-admin/credentials/qr-batch-tools-v1.tsx:225`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-batch-tools-v1.tsx#L225)<br>[`tests/student-portal/ui/credentials/qr-operation-v1.test.ts:174-205`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/qr-operation-v1.test.ts#L174-L205) |

**Evidência**

`````ts
qr-operation-v1.ts:98  retainUntilClear = false,
qr-operation-v1.ts:122  let expires: ReturnType<typeof setTimeout> | undefined;
qr-operation-v1.ts:134-135  clearTimeout(expires); expires = undefined;
qr-operation-v1.ts:222  if (!retainUntilClear) expires = setTimeout(() => clear('expired'), 5 * 60_000);
qr-operation-v1.ts:340  cancel: () => clear('cancelled'),
qr-operation-v1.ts:20  | { state: 'idle' | 'cancelled' | 'expired' }
Os dois chamadores de produção passam sempre `retainUntilClear: true` (individual-qr-v1.tsx:112; qr-batch-tools-v1.tsx:225). Nenhum arquivo de src chama operation.cancel(), nem trata o estado 'cancelled' (rg "'cancelled'" em credentials e shared/qr-handoff-v1.tsx: só a definição). Apenas tests/student-portal/ui/credentials/qr-operation-v1.test.ts:174-187 (op.cancel) e 198-205 (expiração de 5 min) usam esses caminhos.
`````

**Problema**

Uma opção que em produção vale sempre true, um timer e um método público que só os testes usam. Isso aumenta a superfície da máquina de estados (dois estados terminais sem UI) e o custo de entender o ciclo de vida do QR. O estado 'expired' continua necessário para o limite de 23 h (linha 259-261).

**Correção necessária (passo a passo, linha a linha)**

1) qr-operation-v1.ts: remova o parâmetro `retainUntilClear` (linhas 98 e 101), a variável `expires` (122), as linhas 134-135 em clear() e a linha 222. Remova `cancel` (340). Na linha 20, troque `'idle' | 'cancelled' | 'expired'` por `'idle' | 'expired'`, e no parâmetro de clear (linha 130) use `next: 'idle' | 'expired' = 'idle'`.
2) individual-qr-v1.tsx:112 e qr-batch-tools-v1.tsx:225: apague `retainUntilClear: true,`.
3) tests/student-portal/ui/credentials/qr-operation-v1.test.ts: no caso 'cancels requests and late renders...' (174-197), troque `op.cancel()` por `op.clear()` e a expectativa `{ state: 'cancelled' }` por `{ state: 'idle' }`. Remova o trecho de 5 minutos do caso 'clears artifacts after five minutes...' (198-205) e mantenha a parte de readonly (206-214). Remova `retainUntilClear: true` da linha 229.
4) Valide com npx vitest run tests/student-portal/ui/credentials/qr-operation-v1.test.ts e depois npm run verify.

**Ganho**

Menos estados e menos código no ciclo de vida das credenciais (cerca de 10 linhas e um timer), sem mudar o comportamento.

**Risco / cuidados da correção**

Baixo: produção não usa nenhum dos caminhos removidos.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Os dois únicos chamadores de produção passam retainUntilClear: true (individual-qr-v1.tsx:112 e qr-batch-tools-v1.tsx:225), então o timer de 5 min (qr-operation-v1.ts:222) nunca é armado. Nenhum código de src chama operation.cancel() nem trata 'cancelled' (rg). Só tests/student-portal/ui/credentials/qr-operation-v1.test.ts:184-187 e 198-205 usam esses caminhos. O estado 'expired' continua necessário para o limite de 23 h (linhas 259-261). tests/live-data/credentials-live-v1.test.tsx:56, que verifica a ausência de timer de 5 min, continua válido. A correção e os ajustes de teste propostos estão completos.

</details>

---

### ENX-210 · BAIXA · OperationsScopeV1 é um render-prop que só repassa props e calcula um rótulo

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/overview/operations-scope-v1.tsx:9-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/operations-scope-v1.tsx#L9-L29) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C33 |
| Outros locais | [`src/features/student-portal-admin/audit/student-audit-v1.tsx:57-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/audit/student-audit-v1.tsx#L57-L69)<br>[`src/features/student-portal-admin/sessions/student-sessions-v1.tsx:69-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/student-sessions-v1.tsx#L69-L81) |

**Evidência**

`````tsx
operations-scope-v1.tsx:19-27
  const managed = usePanelScopeV1();
  return (<>{children(props.scope, props.scopeLabel ?? managed?.label ?? settingsScopeLabelV1(props.scope), props.onAuthorizationLost ?? (() => {}))}</>);
Consumidores, student-audit-v1.tsx:58-68 e student-sessions-v1.tsx:70-80:
  <OperationsScopeV1 {...props}>{(scope, label, onAuthorizationLost) => (<AuditBodyV1 key={...} {...props} scope={scope} scopeLabel={label} onAuthorizationLost={onAuthorizationLost} />)}</OperationsScopeV1>
`scope` é o próprio props.scope, e onAuthorizationLost é o próprio prop ou um no-op novo a cada render. Além disso, este arquivo é o único importador de student-operations-v1.css (linha 6).
`````

**Problema**

Um componente de 30 linhas com render-prop e fragmento só para calcular `scopeLabel`. A indireção complica a leitura de Auditoria e Sessões, cria uma função no-op nova a cada render e acopla a folha de estilos da Visão geral a esses dois chunks (causa do achado de estilos fora do chunk).

**Correção necessária (passo a passo, linha a linha)**

1) Troque o componente por um hook no mesmo arquivo (ou em operations-values-v1.ts):
  export function useOperationsLabelV1(props: Pick<OperationsPropsV1, 'scope' | 'scopeLabel'>) { const managed = usePanelScopeV1(); return props.scopeLabel ?? managed?.label ?? settingsScopeLabelV1(props.scope); }
2) student-audit-v1.tsx:57-69 vira:
  const label = useOperationsLabelV1(props);
  return <AuditBodyV1 key={props.identityKey + settingsScopeKeyV1(props.scope) + props.canWrite} {...props} scopeLabel={label} />;
Faça o mesmo em student-sessions-v1.tsx:69-81. O onAuthorizationLost opcional já é tratado com `?.` em useOperationalReadV1 (linha 45).
3) Mova `import './student-operations-v1.css'` para student-audit-v1.tsx, student-sessions-v1.tsx e student-overview-v1.tsx (ver o achado de estilos fora do chunk) e apague operations-scope-v1.tsx se ficar vazio.
4) Valide com os testes de audit e sessions (tests/student-portal/ui/...) e npm run verify.

**Ganho**

Menos uma camada, leitura mais direta das áreas de Auditoria e Sessões, e um import de CSS explícito em quem usa os estilos.

**Risco / cuidados da correção**

Baixo: mesmo comportamento. Só some o no-op recriado.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. OperationsScopeV1 (operations-scope-v1.tsx:9-29) só repassa props.scope e calcula o rótulo. Os únicos consumidores são student-audit-v1.tsx:56-70 e student-sessions-v1.tsx:68-82. Todos os usos de onAuthorizationLost nos corpos usam `?.` (student-audit-v1.tsx:136, student-sessions-v1.tsx:143,197, continuous-read-v1.tsx via useOperationalReadV1), então o no-op é dispensável. Em produção, common sempre fornece onAuthorizationLost, então o no-op quase nunca é criado; o ganho principal é a simplificação. A troca por um hook preserva o comportamento, e a coordenação com o achado 1 (import explícito do CSS) está correta. Ganho pequeno, severidade baixa adequada.

</details>

---

### ENX-211 · BAIXA · useOperationalReadV1 mantém um segundo prazo de nova tentativa, redundante com o de useAccountsReadV1

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/overview/operations-values-v1.ts:33-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/operations-values-v1.ts#L33-L63) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C33 |
| Outros locais | [`src/features/student-portal-admin/accounts/accounts-read-v1.ts:34-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/accounts-read-v1.ts#L34-L36)<br>[`src/features/student-portal-admin/accounts/accounts-read-v1.ts:54-75`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/accounts-read-v1.ts#L54-L75)<br>[`src/features/student-portal-admin/shared/continuous-read-v1.tsx:117-142`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/continuous-read-v1.tsx#L117-L142) |

**Evidência**

`````ts
operations-values-v1.ts:33  const retryDeadline = useRef(0);
42-43  if (!signal.aborted && error instanceof PortalClientErrorV1)
          retryDeadline.current = Date.now() + (error.retryAfterSeconds ?? 0) * 1000;
57-63  return { ...read, canReload: read.canReload && Date.now() >= retryDeadline.current, reload: () => { if (Date.now() >= retryDeadline.current) read.reload(); } };
O hook interno já faz o mesmo controle com um prazo maior ou igual, accounts-read-v1.ts:34-36:
  deadline.current = error ? Date.now() + Math.max(5, error.retryAfterSeconds ?? 0) * 1000 : 0;
e os usa em canReload (useRetryReadyV1, linha 54/71) e em reload (73).
`````

**Problema**

O prazo externo é definido no catch, antes de o leitor publicar o erro, e o interno é calculado depois, com mínimo de 5 s. Por isso o externo nunca é mais restritivo e não acrescenta nada. Há ainda um caso em que ele atrapalha: depois de reloadNow() (usado após escrita confirmada, que ignora o prazo), uma leitura bem-sucedida deixa retryDeadline no futuro. Aí `canReload` calculado no render fica false sem nenhum timer que provoque novo render quando o prazo passa. Os botões 'Consultar novamente' e 'Carregar mais' (continuous-read-v1.tsx:137) podem ficar desabilitados até outra renderização qualquer.

**Correção necessária (passo a passo, linha a linha)**

Em operations-values-v1.ts, apague a linha 33 e as linhas 42-43 e reduza o catch a:
  if (!signal.aborted && error instanceof PortalClientErrorV1 && authorizationLostV1(error)) callback.current?.(error);
  throw error;
Troque o retorno (57-63) por `return read;`. Os consumidores (student-overview-v1.tsx:112, personalized-publication-v1.tsx:36, continuous-read-v1.tsx:117) usam os mesmos campos (state, canReload, reload, reloadNow, refreshing, refreshError, clear), sem mudança de tipo. O teste de inventário tests/live-data/live-consumer-inventory-970.test.ts:49 procura só a chamada e continua válido. Valide com os testes de overview, publicação e audit/sessions e depois npm run verify.

**Ganho**

Remove cerca de 8 linhas e um estado duplicado, e elimina o caso de botão desabilitado sem render agendado.

**Risco / cuidados da correção**

Baixo: o comportamento de espera continua garantido pelo hook interno, com mínimo de 5 s.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Toda falha que arma retryDeadline (operations-values-v1.ts:42-43, só com sinal não abortado) é publicada pelo leitor, porque createLatestPortalRequestV1 sempre emite a falha da geração corrente (latest-request-v1.ts:126-129), e o leitor interno grava um prazo com max(5, retryAfter) (accounts-read-v1.ts:34-36). O prazo externo nunca é mais restritivo. Ele, porém, não volta a zero no sucesso: depois de reloadNow() (accounts-read-v1.ts:78-81), canReload pode ficar false sem timer que force novo render (o interno usa useRetryReadyV1). Os consumidores (student-overview-v1.tsx:112, personalized-publication-v1.tsx:36, continuous-read-v1.tsx:117) recebem os mesmos campos com `return read`. O efeito de pagehide (52-56) deve ficar.

</details>

---

### ENX-212 · BAIXA · CSS da Visão geral: regras base de .pa-stat/.pa-dashboard sempre sobrescritas e bloco @container de celular que nunca se aplica

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/overview/student-operations-v1.css:103-343`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/student-operations-v1.css#L103-L343) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C33 |
| Outros locais | [`src/features/student-portal-admin/overview/student-operations-v1.css:305-343`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/student-operations-v1.css#L305-L343)<br>[`src/features/student-portal-admin/overview/overview-dashboard-v1.tsx:61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/overview-dashboard-v1.tsx#L61) |

**Evidência**

`````css
OverviewDashboardV1 só é renderizado dentro de <Card className="pa-operations-card pa-overview"> (student-overview-v1.tsx:149,215). Por isso as regras '.pa-overview ...', de especificidade maior, vencem sempre:
- 136-142 `.pa-stat { border: 1px solid var(--border); ... border-top: 3px solid var(--pa-tone); }` x 308-313 `.pa-overview .pa-stat { border: 0; ... }`: a faixa colorida de 3px nunca aparece.
- 152-158 `.pa-stat > .card__content { gap: 0.5rem; padding: 0.85rem 1rem; background: color-mix(...) }` x 317-321 `.pa-overview .pa-stat > .card__content { gap: 0.6rem; padding: 0.9rem 1rem; background: var(--surface); }`.
- 164-172 `.pa-stat-icon` width/height 2.15rem x 339-343 (2rem). 177-183 `.pa-stat-number` font-size x 335-338. 118-122 `.pa-dashboard { gap: 0.8rem }` x 305-307. 173-176 `.pa-stat-label` font-size x 325-328.
- 223-235 `@container (max-width: 700px) { .pa-stat > .card__content { padding: 0.65rem 0.75rem; gap: 0.3rem; } .pa-stat-icon {...} .pa-stat-number { font-size: 1.6rem; } }`: especificidade (0,2,0)/(0,1,0), contra (0,3,0)/(0,2,0) das regras .pa-overview. Nunca vence, então a compactação para celular não acontece.
- 103-108 `.pa-context-controls`: nenhuma ocorrência em src/ fora deste CSS (rg 'context-controls').
`````

**Problema**

Os cartões de indicadores (overview-dashboard-v1.tsx:61) só existem dentro de <Card className="pa-operations-card pa-overview"> (student-overview-v1.tsx:149). Por isso, as regras '.pa-overview .pa-stat*' e '.pa-overview .pa-dashboard' (305-343), de especificidade maior, sempre vencem as bases. Ficam sem efeito: .pa-dashboard gap (118-122), .pa-stat border e border-top de 3px colorido (136-142, anulado por `border: 0` em 308-313), .pa-stat > .card__content gap/padding/background (152-158), .pa-stat-icon 2.15rem (164-172), .pa-stat-label font-size (173-176) e .pa-stat-number font-size (177-183). O bloco @container (max-width: 700px) de 223-235, que deveria compactar os cartões em telas estreitas, também nunca vence (0,2,0)/(0,1,0 contra 0,3,0)/(0,2,0), então em celular os cartões mantêm padding e ícone de desktop. .pa-context-controls (103-108) não é usada em nenhum componente.

**Correção necessária (passo a passo, linha a linha)**

1) Funda as declarações vencedoras nas regras base e apague as sobrescritas:
   - 136-142 → `.pa-stat { --pa-tone: var(--accent); border: 0; padding: 0; overflow: hidden; transition: transform 160ms ease, box-shadow 160ms ease; }`
   - 152-158 → `.pa-stat > .card__content { display: grid; gap: 0.6rem; padding: 0.9rem 1rem; background: var(--surface); height: 100%; }`
   - 159-163 → acrescente `gap: 0.5rem;` a .pa-stat-top (vem de 322-324).
   - 164-172 → .pa-stat-icon com `width: 2rem; height: 2rem;` (o restante permanece).
   - 173-176 → `.pa-stat-label { font-size: 0.82rem; font-weight: 500; color: var(--muted); }`
   - 177-183 → .pa-stat-number com `font-size: clamp(1.7rem, 2.6vw, 2.1rem); letter-spacing: -0.03em;` (o restante permanece).
   - 118-122 → .pa-dashboard com `gap: 0.75rem`.
   - Depois, apague 305-313, 317-328, 335-343 (as regras '.pa-overview .pa-dashboard', '.pa-overview .pa-stat', '.pa-overview .pa-stat > .card__content', '.pa-overview .pa-stat-top', '.pa-overview .pa-stat-label', '.pa-overview .pa-stat-number', '.pa-overview .pa-stat-icon'). MANTENHA `.pa-overview .pa-stat:hover` (314-316) e `.pa-stat-value` (329-334).
2) Com a especificidade igualada, o @container de 223-235 (que vem depois das bases) volta a valer em contêiner ≤700px. Mantenha-o se a compactação em celular for desejada; se não, apague-o.
3) Apague 103-108 (.pa-context-controls).
4) Se o achado 1 (CSS próprio da Visão geral) for aplicado, faça a fusão no novo arquivo.
5) Validação: a Visão geral em contêiner >1280px, entre 700 e 1280px e <700px, com e sem prefers-reduced-motion. Rode tests/student-portal/ui-quality/layout-819.test.ts, que continua exigindo '@container (min-width: 1280px)' e '.pa-operations-filters' nesse arquivo, e npm run verify.

**Ganho**

Remove cerca de 40 linhas de CSS sem efeito e corrige a compactação dos cartões em telas estreitas.

**Risco / cuidados da correção**

Baixo: as declarações removidas não têm efeito hoje. Reativar o bloco de celular muda (para menor) o padding em telas estreitas, que era a intenção original.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado na essência. OverviewDashboardV1 só é renderizado dentro de .pa-overview (student-overview-v1.tsx:149,215). As regras '.pa-overview .pa-stat…' (0,2,0)/(0,3,0) vencem as bases (0,1,0)/(0,2,0): `border: 0` (308-313) anula o border-top de 3px (139), e o bloco @container de 223-235 nunca vence a especificidade das regras de 317-343. .pa-context-controls não tem uso fora do CSS (rg). Ajuste: o roteiro de fusão estava incompleto. Esquecia `.pa-overview .pa-stat-top { gap: 0.5rem }` (322-324), cuja remoção sem fusão muda o visual, e não deixava claro que .pa-stat-value (329-334) e o :hover (314-316) ficam.

</details>

---

### ENX-213 · BAIXA · Textos de interface com justificativas técnicas internas, contra a regra #846

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/overview/student-overview-v1.tsx:188-283`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/student-overview-v1.tsx#L188-L283) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C33 |
| Outros locais | [`src/features/student-portal-admin/overview/overview-dashboard-v1.tsx:125-128`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/overview-dashboard-v1.tsx#L125-L128)<br>[`src/features/student-portal-admin/publication/personalized-publication-v1.tsx:116-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/personalized-publication-v1.tsx#L116-L118)<br>[`src/features/student-portal-admin/credentials/qr-batch-tools-v1.tsx:73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-batch-tools-v1.tsx#L73)<br>[`tests/student-portal/ui/overview/student-overview-v1.test.ts:59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/overview/student-overview-v1.test.ts#L59) |

**Evidência**

`````tsx
student-overview-v1.tsx:189  <p role="alert">Saúde indisponível para consulta. Nenhum estado foi presumido.</p>
student-overview-v1.tsx:282  <p>Resumo indisponível. Os totais não foram substituídos por zero.</p>
overview-dashboard-v1.tsx:125-128  <InfoV1 label="Sobre cadastro e vínculo">Mostra contas que precisam de conferência do vínculo com o cadastro acadêmico. Valores indisponíveis não são tratados como zero.</InfoV1>  (os dois valores do cartão, counts.unlinked e counts.unresolved, são sempre números)
personalized-publication-v1.tsx:116-118  <p className="text-xs text-muted">A visualização continua sujeita ao acesso, às datas e aos períodos permitidos.</p>  (nota fixa, exibida sempre)
qr-batch-tools-v1.tsx:73  <Input maxLength={240} placeholder="Texto opcional, somente neste navegador" />
`````

**Problema**

A regra #846 (AGENTS.md, 'Textos nas interfaces') proíbe justificativas técnicas e detalhes internos de cálculo ou implementação nas telas. São justificativas de implementação, sem utilidade para o operador: 'Nenhum estado foi presumido.' (student-overview-v1.tsx:189), 'Os totais não foram substituídos por zero.' (282) e, no tooltip de overview-dashboard-v1.tsx:125-128, 'Valores indisponíveis não são tratados como zero.' (este cartão só mostra contagens numéricas, admin-read-v2.ts:244-245, então a frase não corresponde a nenhum estado visível). O placeholder 'Texto opcional, somente neste navegador' (qr-batch-tools-v1.tsx:73) expõe um detalhe de funcionamento (a instrução não vai ao servidor) desnecessário para preencher o campo, que já tem rótulo e checkbox próprios. As mensagens de indisponibilidade ('Saúde indisponível', 'Resumo indisponível') são essenciais e ficam.

**Correção necessária (passo a passo, linha a linha)**

1) student-overview-v1.tsx:189 → `<p role="alert">Saúde indisponível.</p>`. Mantenha o prefixo 'Saúde indisponível' para que tests/live-data/admin-background-read-v1.test.tsx:209 continue verificando algo real.
2) student-overview-v1.tsx:282 → `<p>Resumo indisponível.</p>`. Atualize tests/student-portal/ui/overview/student-overview-v1.test.ts:59 de `/Os totais não foram substituídos por zero/` para `'Resumo indisponível.'`. A linha 60 (ausência de .pa-dashboard-stats/dl) continua garantindo que não há totais falsos. tests/live-data/admin-background-read-v1.test.tsx:208 usa /Resumo indisponível/ e segue válido.
3) overview-dashboard-v1.tsx:126-127: remova a frase 'Valores indisponíveis não são tratados como zero.' e mantenha apenas 'Mostra contas que precisam de conferência do vínculo com o cadastro acadêmico.'.
4) qr-batch-tools-v1.tsx:73: remova o atributo `placeholder` (fica `<Input maxLength={240} />`). Nenhum teste depende dele (rg 'Texto opcional').
5) NÃO remova a nota de personalized-publication-v1.tsx:116-118: ela evita que o operador entenda a personalização como liberação de acesso.
6) Registre a razão (#846) na issue/PR. Rode tests/student-portal/ui/overview/student-overview-v1.test.ts, tests/live-data/admin-background-read-v1.test.tsx e npm run verify.

**Ganho**

Telas mais limpas, de acordo com a orientação da responsável, sem perder avisos de erro ou indisponibilidade.

**Risco / cuidados da correção**

Baixo: só um teste depende do texto (student-overview-v1.test.ts:59).

<details><summary>Notas da verificação</summary>

Verificador: Real quanto às frases que descrevem decisões internas: 'Nenhum estado foi presumido' (student-overview-v1.tsx:189), 'Os totais não foram substituídos por zero' (282) e 'Valores indisponíveis não são tratados como zero' (overview-dashboard-v1.tsx:126-127). Esta última não faz sentido, porque unlinked/unresolved são sempre números (admin-read-v2.ts:244-245). Ajustes: (a) a nota de personalized-publication-v1.tsx:116-118 avisa que a personalização não libera acesso fora das datas e períodos. É um aviso operacional ligado à segurança, que a regra #846 manda preservar, e sai do roteiro de remoção. (b) Trocar 'Saúde indisponível' por 'Funcionamento indisponível' esvaziaria a asserção de tests/live-data/admin-background-read-v1.test.tsx:209, então o texto 'Saúde indisponível.' deve ser mantido.

</details>

---

### ENX-214 · BAIXA · publication-controller repete em 8 linhas a extração de erro que loadErrorV1 já faz

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/publication/publication-controller-v1.ts:50-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/publication-controller-v1.ts#L50-L84) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C33 |
| Outros locais | [`src/features/student-portal-admin/accounts/accounts-read-v1.ts:26-33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/accounts-read-v1.ts#L26-L33)<br>[`src/features/student-portal-admin/accounts/accounts-read-v1.ts:46-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/accounts-read-v1.ts#L46-L53) |

**Evidência**

`````ts
publication-controller-v1.ts:50-53
  function loadErrorV1<T>(load: PortalLoadStateV1<T>) {
    if (load.state === 'error') return load.error;
    return load.state === 'ready' ? load.refreshError : undefined;
  }
publication-controller-v1.ts:77-84 (callback do leitor)
  let error;
  if (next.state === 'error') { error = next.error; } else if (next.state === 'ready') { error = next.refreshError; } else { error = undefined; }
O mesmo bloco aparece duas vezes em accounts-read-v1.ts:26-33 e 46-53.
`````

**Problema**

A mesma lógica aparece em 3 lugares (1 deles no mesmo arquivo da função que a encapsula), com let/if/else onde basta uma expressão.

**Correção necessária (passo a passo, linha a linha)**

1) publication-controller-v1.ts:77-84 → `const error = loadErrorV1(next);` (a função das linhas 50-53 já está no módulo).
2) Para eliminar também a cópia em accounts-read-v1.ts:26-33 e 46-53, exporte a função de um módulo comum já existente, src/features/student-portal/shared/latest-request-v1.ts, onde está PortalLoadStateV1: `export function loadErrorV1<T>(load: PortalLoadStateV1<T>) {...}`. Importe-a nos dois arquivos e apague a cópia local de publication-controller-v1.ts:49-53.
3) Valide com tests/student-portal/ui/publication/publication-controller-v1.test.ts, os testes de accounts-read e npm run verify.

**Ganho**

Cerca de 20 linhas a menos e uma única definição de 'erro atual da leitura'.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. publication-controller-v1.ts:50-53 define loadErrorV1, e o callback do mesmo módulo repete a lógica em let/if/else (77-84). O mesmo bloco aparece duas vezes em accounts-read-v1.ts:26-33 e 46-53 (rg). latest-request-v1.ts já exporta PortalLoadStateV1 e é importado pelos dois arquivos, então exportar ali a função é a menor mudança, sem camada nova. Correção segura, severidade baixa adequada.

</details>

---

### ENX-215 · BAIXA · CSS de publicação: media query de 640px sempre anulada pela de 950px declarada depois, e regra de borda duplicada

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/publication/student-publication-v1.css:111-190`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.css#L111-L190) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C33 |

**Evidência**

`````css
111-115  @media (max-width: 640px) { .pa-publication-periods { grid-template-columns: minmax(0, 1fr); } }
120-124  @media (max-width: 950px) { .pa-publication-periods { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
125-129  @media (max-width: 600px) { .pa-publication-periods { grid-template-columns: minmax(0, 1fr); } }
Mesmo seletor e mesma especificidade: em qualquer largura ≤640px a regra de 950px (posterior) também casa e vence. Entre 601 e 640px valem 2 colunas e, abaixo de 600px, vale a regra de 600px. A regra de 640px nunca é aplicada.
148-150  .pa-publication--embedded .pa-publication-card + .pa-publication-card { border-top: 1px solid var(--border); }
188-190  .pa-publication--embedded .pa-publication-card.pa-grade-period + .pa-publication-card { border-top: 1px solid var(--border); }  ← mesmo valor, sobre um subconjunto dos mesmos elementos.
`````

**Problema**

Há regras que não produzem efeito: a quebra de 640px é anulada pela ordem da cascata, e a borda de 188-190 repete a de 148-150. A primeira sugere um comportamento (uma coluna até 640px) que não acontece.

**Correção necessária (passo a passo, linha a linha)**

1) Apague student-publication-v1.css:111-115. Se a intenção era uma coluna até 640px, troque o 600px das linhas 125-129 por 640px e mantenha só esse bloco depois do de 950px.
2) Apague as linhas 188-190 (a regra das linhas 148-150 já cobre o caso).
3) Valide a aba de publicação (Políticas → Publicação e Notas embutida) em 960px, 620px e 580px de viewport e confira que as colunas são 2, 2 (ou 1, se ajustar para 640) e 1, sem mudança visual além da escolhida.

**Ganho**

Menos CSS morto e uma intenção de layout clara.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Os três @media usam o mesmo seletor .pa-publication-periods com a mesma especificidade. Em largura ≤640px, a regra de 950px (120-124, declarada depois) também casa e vence a de 640px (111-115). Abaixo de 600px vence a de 600px (125-129). A regra de 640px nunca se aplica. A borda de 188-190 repete o valor de 148-150 sobre um subconjunto dos mesmos elementos. Os cartões .pa-grade-period já têm `border: 1px solid` próprio (179-187), e não há regra posterior que zere border-top, então a remoção não muda nada. Severidade baixa e correção segura.

</details>

---

### ENX-216 · BAIXA · Props onOpenSettings/onOpenHealth e texto do modo incorporado sem periodExtra nunca são usados em StudentPublicationV1

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/publication/student-publication-v1.tsx:37-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L37-L38) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/publication/student-publication-v1.tsx:379-383`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L379-L383)<br>[`src/features/student-portal-admin/publication/student-publication-v1.tsx:522-579`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L522-L579)<br>[`src/features/student-portal-admin/publication/student-publication-v1.tsx:765-770`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L765-L770)<br>[`src/features/student-portal-admin/audit/audit-workspace-v1.tsx:24-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/audit/audit-workspace-v1.tsx#L24-L30)<br>[`src/features/student-portal-admin/settings/student-policies-v1.tsx:62-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-policies-v1.tsx#L62-L77) |

**Evidência**

`````tsx
student-publication-v1.tsx:37-38
  readonly onOpenSettings?: () => void;
  readonly onOpenHealth?: () => void;
:379-383 `{onOpenHealth ? (<Button ...>Ver saúde operacional</Button>) : null}`
:565-576 `{onOpenSettings ? (<Card.Footer><Button ... isDisabled={busy || reviewing} onPress={onOpenSettings}>Acesso e datas</Button></Card.Footer>) : null}`
:765-770 `{embedded && !periodExtra ? (<p>Publicar disponibiliza uma versão das notas. A exibição respeita as políticas e o calendário.</p>) : null}`
Grep em src/ e tests/ por onOpenSettings|onOpenHealth fora deste arquivo: nenhuma ocorrência. Únicos chamadores: audit-workspace-v1.tsx:24-30 (sem embedded, sem slots, canWrite={false}) e student-policies-v1.tsx:66-75 (embedded sempre com {...slots}, que inclui periodExtra — student-settings-v1.tsx:575-597).
`````

**Problema**

Duas props públicas do componente nunca são fornecidas por nenhum chamador (nem por testes), mantendo vivos ramos de UI inalcançáveis: o botão 'Acesso e datas' do cartão de política (e os parâmetros busy/reviewing de PublicationPolicyV1, que só servem a esse botão) e o botão 'Ver saúde operacional'. Além disso, `embedded` só é usado junto com `periodExtra`, então o parágrafo explicativo da linha 765-770 nunca é exibido (e seria um texto explicativo vetado pela regra #846). Obs.: no layout não incorporado (auditoria) canWrite é sempre false em produção, então o rodapé de ações das linhas 257-264 só é exercitado pelos testes.

**Correção necessária (passo a passo, linha a linha)**

1) Remover l.37-38 da interface StudentPublicationPropsV1.
2) PublicationAcceptedFeedbackV1: remover o parâmetro onOpenHealth (l.332, 339) e o bloco l.379-383. PublicationFeedbackV1: remover l.395, 403 e a passagem em l.428. PublicationScopeV1: remover a desestruturação l.703-704 e as passagens l.785 e l.798.
3) PublicationPolicyV1: reduzir a assinatura a `{ data }` (remover busy, reviewing, onOpenSettings e o Card.Footer l.565-576); em PublicationReadyV1 remover onOpenSettings (l.590, 599) e passar só `data={load.data}` (l.608-613); em PublicationLoadV1 remover onOpenSettings (l.646, 656, 688).
4) Remover l.765-770 (texto do modo incorporado sem periodExtra).
5) Validar com grep (nenhum uso restante), tsc e tests/student-portal/ui/publication/*.test.ts.

**Ganho**

Menos ~30 linhas e menos parâmetros encadeados por 4 componentes; interface pública do componente reflete o uso real.

**Risco / cuidados da correção**

Nulo em produção: nenhum chamador usa as props removidas.

---

### ENX-217 · BAIXA · Máquina de estado de comando (prepare/execute/retry com mesmos bytes) duplicada em session-mutation, settings-mutation e customization-reset

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/sessions/session-mutation-v1.ts:13-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/session-mutation-v1.ts#L13-L84) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/settings/settings-mutation-v1.ts:15-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-mutation-v1.ts#L15-L82)<br>[`src/features/student-portal-admin/settings/customization-reset-v1.tsx:35-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/customization-reset-v1.tsx#L35-L80)<br>[`src/features/student-portal-admin/accounts/account-mutation-v1.ts:95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-mutation-v1.ts#L95)<br>[`src/features/student-portal-admin/credentials/qr-operation-v1.ts:242`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-operation-v1.ts#L242) |

**Evidência**

`````ts
session-mutation-v1.ts:33-68 (run) e settings-mutation-v1.ts:26-58 (run) são praticamente idênticos: `const result = await command.execute(controller.signal); if (... generation/aborted) return; if (result.state !== 'committed' ...) throw new PortalClientErrorV1('invalid-response'); prepared = undefined; publish({ state: 'committed', version: result.version });` e no catch a mesma lista `['network-error','invalid-response','unavailable','rate-limited'].includes(failure.state)`, `retryAt = now() + (failure.retryAfterSeconds ?? 0) * 1000; if (!retryable) prepared = undefined;`.
Tipos de estado idênticos: session-mutation-v1.ts:8-11 vs settings-mutation-v1.ts:9-12 (só acrescenta 'expired').
Terceira cópia inline: customization-reset-v1.tsx:35-80 (prepared/active/retryAt em refs, mesma lista de retryable em l.45).
`````

**Problema**

A mesma lógica sensível (reenvio idempotente com o mesmo comando preparado, classificação de erros repetíveis, espera Retry-After, descarte em erro definitivo) existe em três implementações independentes. Correções (ex.: incluir um novo estado de erro repetível, mudar a política de expiração de 23 h que só a de sessões tem) precisam ser replicadas manualmente e já há divergências: só a de sessões expira o comando após 23 h e confere `result.version < expected`; a de configurações não tem essa proteção ao repetir após muito tempo.

**Correção necessária (passo a passo, linha a linha)**

1) Em settings-mutation-v1.ts, generalizar a fábrica: `createCommandMutationV1<C extends AdminCommandV1>(client, publish, { accepts: (c) => boolean, maxAgeMs?: number, minVersion?: (c: C) => number, canWrite?: boolean }, now = Date.now)`, mantendo `createSettingsMutationV1 = (client, publish, now) => createCommandMutationV1(client, publish, { accepts: (c) => ['settings-set','settings-inherit','links-close'].includes(c.operation) }, now)`.
2) session-mutation-v1.ts passa a ser: `export function createSessionMutationV1(client, canWrite, publish, now = Date.now) { return createCommandMutationV1<RevokeCommandV1>(client, publish, { canWrite, maxAgeMs: 23 * 3_600_000, minVersion: (c) => c.expectedVersion, accepts: (c) => c.operation === 'sessions-revoke' && c.scope.kind !== 'school' }, now); }` (estado 'expired' publicado quando maxAgeMs vence).
3) customization-reset-v1.tsx: substituir as refs prepared/active/retryAt (l.36-80) por `useMemo(() => createCommandMutationV1(client, setState, { accepts: (c) => ['publication-inherit','settings-inherit','block'].includes(c.operation) }), [client])`, chamando submit(choice.command(uuid)) e retry().
4) Manter os testes existentes (tests/student-portal/ui/sessions/session-mutation-v1.test.ts e testes de settings-mutation) como regressão; rodar ambos e npm run verify.

**Ganho**

Uma única implementação do protocolo de reenvio idempotente (~70 linhas a menos), comportamento uniforme (expiração e checagem de versão) e menos pontos de correção.

**Risco / cuidados da correção**

Médio-baixo: lógica de reenvio é crítica; os testes existentes de session-mutation e settings-mutation cobrem os caminhos e devem continuar passando sem alteração.

---

### ENX-218 · BAIXA · Sessões: ramos de escopo 'turma' e revogação de 'todas as sessões do aluno' pela linha são inalcançáveis

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/sessions/student-sessions-v1.tsx:207-215`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/student-sessions-v1.tsx#L207-L215) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/sessions/student-sessions-v1.tsx:43-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/student-sessions-v1.tsx#L43-L48)<br>[`src/features/student-portal-admin/sessions/student-sessions-v1.tsx:301-317`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/student-sessions-v1.tsx#L301-L317)<br>[`src/features/student-portal-admin/sessions/student-sessions-v1.tsx:398-440`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/student-sessions-v1.tsx#L398-L440)<br>[`src/features/student-portal-admin/sessions/student-sessions-v1.tsx:608-612`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/student-sessions-v1.tsx#L608-L612)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:137-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L137-L143)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:233-235`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L233-L235)<br>[`tests/student-portal/ui/sessions/student-sessions-v1.test.ts:88-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/sessions/student-sessions-v1.test.ts#L88-L160) |

**Evidência**

`````tsx
student-sessions-v1.tsx:207-215
  function accountAction(row: SessionRowV2, individual: boolean) {
    void prepare({ kind: 'account', ... }, individual ? 'Sessão de ' + ... : 'Todas as sessões de ' + ..., individual ? row.sessionId : undefined);
Único disparo: l.614 `onPress={() => onAction(row, true)}` (individual sempre true). Histórico nunca tem linha 'valid' (l.460 lança se houver), logo o botão nunca aparece ali e onAction/busy passados ao histórico (l.341-343, 398-403, 436-440, 492) não têm efeito.
Escopo turma: l.44-47 `parentScope.kind === 'class' && ...`, l.308-316 `props.scope.kind === 'class' ? 'Todas as sessões da turma ...' : ...`, l.611 `scope.kind === 'class' && row.classId !== scope.classId`.
Chamadores reais: student-portal-admin-page.tsx:235 `scope={SCHOOL}` ('Sessions are read for the whole school only') e :137 `scope={context.scope}`, tipado como Extract<ScopeV1,{kind:'account'}> em account-detail-v1.tsx:52.
`````

**Problema**

StudentSessionsV1 só é montado com escopo escola ou conta. Ainda assim o componente mantém lógica e textos para escopo de turma (validação de turma no assertFresh, rótulos 'Encerrar sessões da turma', desabilitar por classId) e um ramo 'Todas as sessões de <aluno>' em accountAction que nunca é chamado com individual=false. O histórico recebe callbacks de ação que nunca podem disparar. Esse código só é exercitado por testes (tests/student-portal/ui/sessions/student-sessions-v1.test.ts:88-160 usam OP_CLASS_V1), aumentando a superfície a manter sem uso em produção.

**Correção necessária (passo a passo, linha a linha)**

1) accountAction (l.207-215): remover o parâmetro individual → `function revokeSession(row) { void prepare({ kind: 'account', academicYear: 2026, accountId: row.accountId }, 'Sessão de ' + (row.name || 'aluno selecionado'), row.sessionId); }`; SessionFeedV1 passa a receber `onRevoke?: (row) => void` e l.614 vira `onPress={() => onRevoke(row)}`.
2) Remover onAction/busy de VisibleSessionHistoryV1/SessionHistoryV1 (l.341-343, 398-403, 436-440, 492) e tornar onRevoke opcional em SessionFeedV1 (histórico não passa).
3) assertFreshSessionsV1 (l.43-48): remover a condição `parentScope.kind === 'class' && ...` e o parâmetro parentScope.
4) l.301-317: o botão só existe para conta → rótulos fixos 'Todas as sessões da conta ' + scopeLabel / 'Encerrar todas do aluno'; l.608-612: remover `(scope.kind === 'class' && row.classId !== scope.classId)`.
5) Ajustar tests/student-portal/ui/sessions/student-sessions-v1.test.ts (casos 'class' em l.88-160) para escola/conta. Validar com o teste ajustado, tsc e npm run verify.

**Ganho**

Remove ~25 linhas e ramos condicionais sem uso, simplifica a assinatura de prepare/assert e deixa os testes focados nos escopos reais.

**Risco / cuidados da correção**

Baixo; se no futuro sessões por turma forem desejadas, a lógica teria de voltar (hoje o comentário da página afirma que sessões são lidas só pela escola).

---

### ENX-219 · BAIXA · Editor do campo 'calendar' (calendar-draft-v1.ts) só é alcançável pelo modo area='all', usado apenas em testes

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/calendar-draft-v1.ts:1-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/calendar-draft-v1.ts#L1-L122) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/settings/settings-draft-v1.ts:2-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-draft-v1.ts#L2-L36)<br>[`src/features/student-portal-admin/settings/settings-editors-v1.tsx:200-315`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L200-L315)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:797-802`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L797-L802)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:856`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L856)<br>[`tests/student-portal/ui/settings/settings-values-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/settings-values-v1.test.ts) |

**Evidência**

`````ts
Únicos consumidores: settings-draft-v1.ts:24 `if (field === 'calendar') return calendarDraftV1(value.calendar);` e :36 `parseCalendarDraftV1(...)`, usados por FieldCardV1 (student-settings-v1.tsx:311) quando renderField('calendar') é chamado.
renderField('calendar') só ocorre em student-settings-v1.tsx:797-800:
  {area !== 'general' && area !== 'policies' ? (<div className="pa-settings-fields">{(Object.keys(SETTINGS_LABELS_V1) as SettingsFieldV1[]).map((name) => renderField(name))}</div>) : null}
O default `area = 'all'` (l.856) só é usado por testes: produção passa area="general" (student-portal-admin-page.tsx:263) ou area="policies" (student-policies-v1.tsx:102). As categorias de PolicyLayoutV1 (policy-layout-v1.tsx:21-89) não incluem 'calendar' em fields.
O próprio editor já não edita a divulgação: settings-editors-v1.tsx:288 `{/* Grade and annual result dates live in the Notas tab (agendas). */}` — os campos mode/singleAt/singleUntil/singlePeriods/periodAt/periodUntil do rascunho (calendar-draft-v1.ts:15-20) só fazem ida e volta.
`````

**Problema**

O rascunho de calendário (decomposição da divulgação em data única/por período e reconstrução em parseCalendarDraftV1) e o CalendarEditorV1 só aparecem no layout area='all', que nenhuma tela de produção usa — as datas do ano são editadas por SchoolCalendarEditorV1 e as agendas de notas por GradeShowV1. São ~120 linhas neste arquivo mais o editor/accordion em settings-editors-v1.tsx mantidos apenas para testes, incluindo a reconstrução lossy da divulgação legada (ex.: endsAt por período é recriado para todos os períodos se qualquer um tiver data, l.88-97). O comentário de l.21 ('carried through untouched when the Calendário is saved') também está obsoleto, pois o Calendário real salva por school-calendar-editor-v1.tsx:324-334.

**Correção necessária (passo a passo, linha a linha)**

1) Confirmar por grep que StudentSettingsV1 não é renderizado com area omitida fora de tests/ (hoje: só page.tsx:258 e student-policies-v1.tsx:99).
2) Remover o modo 'all': student-settings-v1.tsx l.66 e l.629 (tipos → 'policies' | 'general'), default l.856 (tornar area obrigatório), blocos l.797-802.
3) Apagar calendar-draft-v1.ts; em settings-draft-v1.ts remover import l.2, ramo l.24 e l.35-36 e CalendarDraftV1 do union SettingsDraftV1 (l.18); em settings-editors-v1.tsx remover DATE_GROUPS (l.200-215), CalendarSectionV1 (l.216-243), CalendarEditorV1 (l.244-294), o ramo l.308-315 e o import de tipos l.27-31, redefinindo `type CalendarPeriodV1 = (typeof PERIODS_V1)[number]` localmente para PeriodsEditorV1/summary (verificar também se PeriodsEditorV1 e o FieldCard de allowedPeriods/showFinalResult ficam igualmente sem uso e removê-los juntos).
4) Testes: tests/student-portal/ui/settings/settings-values-v1.test.ts (casos de calendarDraftV1/parseCalendarDraftV1) e tests/student-portal/ui/settings/student-settings-v1.test.ts (renders sem area) passam a usar area='policies' ou são removidos se só cobriam o editor legado.
5) Validar com tsc, os testes de settings e npm run verify; conferir visualmente Políticas e Configurações gerais.

**Ganho**

Remove ~250 linhas (rascunho, editor, accordion e testes) que não correspondem a nenhuma tela real e elimina um segundo caminho de gravação do calendário que poderia divergir do SchoolCalendarEditorV1.

**Risco / cuidados da correção**

Médio: exige ajustar uma suíte de testes grande que usa o layout 'all'; nenhum efeito em produção se o passo 1 se confirmar.

---

### ENX-220 · BAIXA · Rótulo de período ('Nº trimestre'/'Recuperação N') reimplementado em 4 lugares, com uma 5ª variante divergente

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/customization-values-v1.tsx:25-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/customization-values-v1.tsx#L25-L26) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/publication/student-publication-v1.tsx:66-67`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L66-L67)<br>[`src/features/student-portal-admin/settings/settings-editors-v1.tsx:84-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L84-L86)<br>[`src/features/student-portal-admin/settings/settings-editors-v1.tsx:404-406`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L404-L406)<br>[`src/features/student-portal-admin/settings/grades-agenda-v1.ts:116-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/grades-agenda-v1.ts#L116-L132)<br>[`src/features/student-portal-admin/settings/settings-values-v1.ts:128-130`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-values-v1.ts#L128-L130) |

**Evidência**

`````tsx
customization-values-v1.tsx:25-26  export const customizationPeriodV1 = (period: string) => period.startsWith('REC') ? `Recuperação ${period.slice(3)}` : `${period.slice(1)}º trimestre`;
student-publication-v1.tsx:66-67  const termLabel = (period: string) => period.startsWith('REC') ? `Recuperação ${period.slice(3)}` : `${period.slice(1)}º trimestre`;
settings-editors-v1.tsx:84-86 e :404-406 (mesma expressão inline).
Variante com outro texto: grades-agenda-v1.ts:116-124 GRADE_LABELS_V1 ('Recuperação do 1º trimestre') e :127-132 gradeOfV1; settings-values-v1.ts:128-130 ('da recuperação 1').
`````

**Problema**

A mesma conversão de código de período em texto existe copiada quatro vezes e há outras duas formas diferentes para o mesmo período. O resultado é inconsistência visível: o cartão de publicação diz 'Recuperação 1' enquanto os cartões do turno na aba Notas dizem 'Recuperação do 1º trimestre'; qualquer ajuste de nomenclatura exige caçar todas as cópias.

**Correção necessária (passo a passo, linha a linha)**

1) Manter um único helper exportado em settings-values-v1.ts (já importado por todos os consumidores): `export const periodLabelV1 = (period: string) => period.startsWith('REC') ? `Recuperação ${period.slice(3)}` : `${period.slice(1)}º trimestre`;` (ou derivar de GRADE_LABELS_V1 se o responsável preferir a forma longa — escolher uma só).
2) customization-values-v1.tsx:25-26: `export const customizationPeriodV1 = periodLabelV1;` ou trocar os usos (customization-values-v1.tsx:32,43; customized-settings-v1.tsx:45) por periodLabelV1 e remover customizationPeriodV1.
3) student-publication-v1.tsx:66-67: remover termLabel e usar periodLabelV1 (usos em l.117,127,138,198,206,225,238,408,421,463).
4) settings-editors-v1.tsx:84-86 e 404-406: usar periodLabelV1.
5) Validar com tsc e testes que buscam rótulos (ex.: student-publication-v1.test.ts:102 monta o mesmo texto; partial-publication-a7.test.ts).

**Ganho**

Uma fonte única de nomenclatura de períodos, menos 4 cópias e textos coerentes entre publicação, personalizações e aba Notas.

**Risco / cuidados da correção**

Baixo se o texto escolhido for o atual 'Recuperação N'; se unificar para a forma longa, ajustar asserções de testes por nome acessível.

---

### ENX-221 · BAIXA · Condicionais aninhadas que cabem em uma expressão (próxima ação, rótulo booleano, ícone do escopo)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/schedule-editor-v1.tsx:183-198`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/schedule-editor-v1.tsx#L183-L198) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/settings/customized-settings-v1.tsx:34-39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/customized-settings-v1.tsx#L34-L39)<br>[`src/features/student-portal-admin/settings/policy-scope-v1.tsx:16-25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/policy-scope-v1.tsx#L16-L25) |

**Evidência**

`````tsx
schedule-editor-v1.tsx:184-197
  const last = rows.at(-1);
  let action: 'close' | 'open';
  if (last) { if (last.action === 'open') { action = 'close'; } else { action = 'open'; } } else if (openNow) { action = 'close'; } else { action = 'open'; }
customized-settings-v1.tsx:34-39
  if (typeof value === 'boolean') { if (value) { return 'Ativado'; } return 'Desativado'; }
policy-scope-v1.tsx:16-25
  let Icon; if (scope.kind === 'school') { Icon = Building2; } else if (scope.kind === 'class') { Icon = GraduationCap; } else if (scope.kind === 'shift') { Icon = Clock3; } else { Icon = UserRound; }
`````

**Problema**

Três trechos usam cadeias de if/else para escolher entre valores fixos, tornando o código mais longo e sujeito a erro sem ganho de clareza.

**Correção necessária (passo a passo, linha a linha)**

schedule-editor-v1.tsx:184-197 → `const last = rows.at(-1); const action = (last ? last.action === 'open' : openNow) ? 'close' : 'open';`
customized-settings-v1.tsx:34-39 → `if (typeof value === 'boolean') return value ? 'Ativado' : 'Desativado';`
policy-scope-v1.tsx:16-25 → fora do componente `const SCOPE_ICONS_V1 = { school: Building2, class: GraduationCap, shift: Clock3, account: UserRound } as const;` e dentro `const Icon = SCOPE_ICONS_V1[scope.kind];`.
Validar com tsc e os testes de settings (comportamento idêntico).

**Ganho**

~20 linhas a menos e lógica de escolha legível em uma linha cada.

**Risco / cuidados da correção**

Nulo; transformações equivalentes.

---

### ENX-222 · BAIXA · Limpezas no editor do calendário: dayLabel e shortDate idênticos, policy.version nunca lido, JSDoc órfão e export sem consumidor

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:83-138`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L83-L138) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C35 |
| Outros locais | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:201`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L201)<br>[`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:230`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L230)<br>[`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:277`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L277)<br>[`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:425-430`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L425-L430)<br>[`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:465`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L465)<br>[`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:781`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L781) |

**Evidência**

`````tsx
Linhas 83-84 e 137-138 são a mesma função:
```ts
const dayLabel = (date: string) => `${date.slice(8)}/${date.slice(5, 7)}${date.startsWith('2026') ? '' : '/' + date.slice(0, 4)}`;
const shortDate = (date: string) => `${date.slice(8)}/${date.slice(5, 7)}${date.startsWith('2026') ? '' : '/' + date.slice(0, 4)}`;
```
425-430/465: `// ... (its version guards the write)` e `version: settings.settings.version` – `policy.version` nunca é lido (saveMarkersV1 usa `current.settings.version`, 332).
201: `/** Nothing saved yet: the official calendar on screen still has to be checked and saved. */` está sobre `DAY_LIMIT_MESSAGE_V1`, não sobre OfficialCalendarNoticeV1; 277: JSDoc antigo `/** Main dates already reached that this save changes: they take effect at once. */` imediatamente antes de outro JSDoc de markerStateV1.
230: `export function paintStepV1` – nenhum import fora do arquivo (rg paintStepV1).
`````

**Problema**

Código duplicado e estado sem uso induzem leitura errada (o comentário diz que a versão guarda a escrita, mas não guarda) e mantêm superfície pública desnecessária.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar 137-138 e trocar `shortDate(date)` por `dayLabel(date)` na linha 781.
2) Remover `version: number;` do tipo de estado (427) e `version: settings.settings.version,` (465); corrigir o comentário 425 para "A política do Calendário como lida e as datas principais".
3) Mover o comentário 201 para cima de `OfficialCalendarNoticeV1` (362) e apagar o JSDoc obsoleto da linha 277.
4) Linha 230: remover `export` de paintStepV1 (ou cobri-lo com teste unitário, se for intenção).
Validação: `npm run verify`; rg 'shortDate|policy.version' sem resultados.

**Ganho**

Menos duplicação e comentários coerentes com o código.

**Risco / cuidados da correção**

Nenhum funcional.

---

### ENX-223 · BAIXA · Rótulos de período e de opções sim/não duplicados em vários arquivos, com textos divergentes

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/settings-editors-v1.tsx:37-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L37-L41) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C35 |
| Outros locais | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:139-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L139-L143)<br>[`src/features/student-portal-admin/settings/settings-editors-v1.tsx:84-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L84-L86)<br>[`src/features/student-portal-admin/settings/settings-editors-v1.tsx:380`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L380)<br>[`src/features/student-portal-admin/settings/settings-editors-v1.tsx:404-406`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L404-L406)<br>[`src/features/student-portal-admin/settings/customization-values-v1.tsx:26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/customization-values-v1.tsx#L26)<br>[`src/features/student-portal-admin/publication/student-publication-v1.tsx:67`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L67)<br>[`src/features/student-portal-admin/settings/grades-agenda-v1.ts:116-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/grades-agenda-v1.ts#L116-L131)<br>[`src/features/student-portal-admin/settings/settings-values-v1.ts:122-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-values-v1.ts#L122-L131) |

**Evidência**

`````tsx
settings-editors-v1.tsx:37-41
```ts
function booleanText(field, value) {
  if (field === 'termClosingConclusive') return value ? 'Trimestre encerrado' : 'Trimestre em andamento';
  return value ? 'Ativado' : 'Desativado';
}
```
student-settings-v1.tsx:139-143 repete: `field === 'termClosingConclusive' ? ['Trimestre encerrado', 'Trimestre em andamento'] : ['Ativado', 'Desativado']`; settings-editors-v1.tsx:380 ainda usa `value ? 'Ativado' : 'Desativado'` ignorando termClosingConclusive.
Período formatado à mão em settings-editors-v1.tsx:84-86 e 404-406 (`period.startsWith('REC') ? `Recuperação ${period.slice(3)}` : `${period.slice(1)}º trimestre``), customization-values-v1.tsx:26 e student-publication-v1.tsx:67 ("Recuperação 1"), enquanto grades-agenda-v1.ts:116-124 tem `GRADE_LABELS_V1` com "Recuperação do 1º trimestre" e settings-values-v1.ts:128-130 outra variação.
`````

**Problema**

A mesma regra de apresentação existe em 5+ lugares, e a recuperação aparece como "Recuperação 1" em umas telas e "Recuperação do 1º trimestre" em outras. O Switch genérico (380) mostraria "Ativado" para o tipo de orientação se usado com esse campo. Qualquer ajuste de texto precisa ser feito em vários arquivos.

**Correção necessária (passo a passo, linha a linha)**

1) settings-values-v1.ts: exportar `export const PERIOD_LABELS_V1: Record<(typeof PERIODS_V1)[number], string> = { T1: '1º trimestre', T2: '2º trimestre', T3: '3º trimestre', REC1: 'Recuperação do 1º trimestre', REC2: 'Recuperação do 2º trimestre', REC3: 'Recuperação do 3º trimestre' };` e `export function booleanLabelsV1(field: SettingsFieldV1) { return field === 'termClosingConclusive' ? ['Trimestre encerrado', 'Trimestre em andamento'] as const : ['Ativado', 'Desativado'] as const; }`.
2) grades-agenda-v1.ts:116-124: `GRADE_LABELS_V1 = { ...PERIOD_LABELS_V1, final: 'Resultado anual' }`.
3) Substituir: settings-editors-v1.tsx:84-86 e 404-406 por `PERIOD_LABELS_V1[period]`; customization-values-v1.tsx:26 e student-publication-v1.tsx:67 idem; settings-editors-v1.tsx:37-41 por `const [on, off] = booleanLabelsV1(field); return value ? on : off;`; student-settings-v1.tsx:139-143 apagar e importar `booleanLabelsV1`; settings-editors-v1.tsx:380 usar `booleanLabelsV1(field)`.
4) Ajustar testes que verificam "Recuperação 1" (rg "Recuperação [123]" tests) para o texto unificado, ou escolher o texto curto se o responsável preferir.
Validação: `npm run verify`; conferir visualmente Notas e Personalizadas.

**Ganho**

Uma fonte por rótulo, textos consistentes entre telas e menos código repetido.

**Risco / cuidados da correção**

Baixo; muda texto visível de "Recuperação 1" para a forma completa (confirmar a forma preferida).

---

### ENX-224 · BAIXA · Área 'general' carrega e faz polling das políticas da escola só para exibir LinkClosureV1

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:803-811`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L803-L811) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C35 |
| Outros locais | [`src/features/student-portal-admin/student-portal-admin-page.tsx:254-266`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L254-L266)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:66`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L66)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:872`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L872)<br>[`src/features/student-portal-admin/settings/student-settings-v1.tsx:970-985`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L970-L985)<br>[`src/features/student-portal-admin/settings/link-closure-v1.tsx:34-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/link-closure-v1.tsx#L34-L58) |

**Evidência**

`````tsx
student-portal-admin-page.tsx:258-264 monta `<StudentSettingsV1 ... area="general" />`. Em SettingsReadyV1, com area 'general' nada de PolicyLayout nem campos é renderizado (757, 797-802); só:
```tsx
{area !== 'policies' && fixedScope.kind === 'school' && canWrite ? (
  <LinkClosureV1 key={data.version} client={client}
    disabled={mutation.state === 'pending' || review !== null || mutation.state === 'error'}
    onClosed={linksClosed} onBusyChange={setClosing} />
) : null}
```
Mesmo assim SettingsScopeV1 executa a consulta 'settings' (884-906), cria writer/review/fieldVersions, e `useLiveRefreshV1(() => reload(true, true), { domains: ['portal', 'gradebook'], ... })` (976-985) repete a leitura a cada 30 s (live-refresh-v1.ts:3) e a cada comando do Portal. `disabled` nunca fica true nessa área porque não há campos para gerar mutation/review.
`````

**Problema**

A área Configurações do Painel do Aluno faz uma leitura completa das políticas e um polling contínuo apenas para usar `data.version` como key de LinkClosureV1 e mostrar o rótulo "Toda a escola · 2026". Para leitores sem escrita, carrega tudo e não mostra nada além do rótulo. É uma camada (estado de mutação, revisão, guarda de navegação, live refresh) sem utilidade nesse uso, e mantém `closing`/`setClosing`/`linksClosed` dentro do componente de políticas, onde nunca são usados (em 'policies' LinkClosureV1 não aparece).

**Correção necessária (passo a passo, linha a linha)**

1) student-portal-admin-page.tsx:254-266: renderizar diretamente um pequeno wrapper com LinkClosureV1 (carregado com o mesmo preloadedSectionV1), por exemplo:
```tsx
function LinkClosureSectionV1({ client, canWrite, onCommitted }) {
  const [round, setRound] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  if (!canWrite) return null;
  return (<>{notice ? <output>{notice}</output> : null}
    <LinkClosureV1 key={round} client={client} disabled={false}
      onClosed={() => { setNotice('Vínculos de 2026 encerrados. O histórico foi preservado.'); setRound((v) => v + 1); onCommitted?.(); }}
      onBusyChange={() => {}} /></>);
}
```
2) student-settings-v1.tsx: remover 'general' do tipo `area` (66), o bloco 803-811, o estado `closing` (872, 950, 984), `linksClosed` (970-974), as props `linksClosed`/`setClosing` de SettingsReadyV1 (622-623, 649-650, 1070-1071) e o import de LinkClosureV1 (32). Combinado com o achado da área 'all', StudentSettingsV1 passa a servir só a 'policies'.
3) Testes: tests/student-portal/ui/settings/link-closure-v1.test.ts continua testando LinkClosureV1; ajustar algum teste que monte StudentSettingsV1 com area 'general' (nenhum encontrado no grep).
Validação: abrir Configurações no ADM e conferir na aba Rede que não há consulta 'settings' nem polling de 30 s; encerrar vínculos continua funcionando com a mesma mensagem.

**Ganho**

Uma consulta a menos por abertura, fim do polling de políticas na área Configurações e menos estado acoplado no componente de políticas.

**Risco / cuidados da correção**

Baixo; o rótulo "Toda a escola · 2026" do cabeçalho deixa de aparecer na área Configurações (se for desejado, manter como texto fixo).

---

### ENX-225 · BAIXA · Efeito de canWrite inalcançável em SettingsScopeV1 e dispose() de createSettingsMutationV1 usado só por testes

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:943-948`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L943-L948) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C35 |
| Outros locais | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:1081-1084`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L1081-L1084)<br>[`src/features/student-portal-admin/settings/settings-mutation-v1.ts:20-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-mutation-v1.ts#L20-L83)<br>[`tests/student-portal/ui/settings/settings-mutation-v1.test.ts:108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/settings-mutation-v1.test.ts#L108) |

**Evidência**

`````tsx
student-settings-v1.tsx:943-948
```ts
useEffect(() => {
  if (!canWrite) {
    writer.clear();
    setReview(null);
  }
}, [canWrite, writer]);
```
mas :1081-1084 remonta o componente quando canWrite muda: `<SettingsScopeV1 key={settingsScopeKeyV1(props.scope) + ':' + props.canWrite} {...props} />` – dentro de uma instância canWrite é constante e, no mount, writer já está 'idle' e review já é null.
settings-mutation-v1.ts:20-22 (`disposed`), 27, 36, 41, 67 e 80-83:
```ts
dispose() {
  disposed = true;
  clear();
},
```
Produção usa só `clear()` no unmount (student-settings-v1.tsx:907; link-closure-v1.tsx:59-66); `dispose` aparece apenas em tests/student-portal/ui/settings/settings-mutation-v1.test.ts:108.
`````

**Problema**

O efeito nunca faz nada útil (no mount só publica um novo objeto `{state:'idle'}`, causando um render extra). `dispose` e a flag `disposed` são API de produção mantida apenas para teste; inclusive adotá-la no unmount quebraria em StrictMode (o writer do useMemo ficaria permanentemente desativado após o ciclo montar-desmontar-montar).

**Correção necessária (passo a passo, linha a linha)**

1) student-settings-v1.tsx: apagar 943-948.
2) settings-mutation-v1.ts: remover `disposed` (21) e seus testes em 27, 36, 41, 67 (`if (!disposed) publish(...)` → `publish(...)`), 71 e o método `dispose` (80-83).
3) tests/student-portal/ui/settings/settings-mutation-v1.test.ts:108: trocar `mutation.dispose()` por `mutation.clear()` e ajustar a expectativa (clear publica 'idle').
Validação: rodar settings-mutation-v1.test.ts e student-settings-v1.test.ts.

**Ganho**

Menos código e estado sem efeito; contrato do writer mais simples.

**Risco / cuidados da correção**

Muito baixo.

---

### ENX-226 · BAIXA · panelCanWriteV1 é sempre verdadeiro: os ramos 'Somente leitura' do Painel e da Conciliação são inalcançáveis e o servidor também não aplica leitura-only

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx:111-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx#L111-L121) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C36 |
| Outros locais | [`server/auth/capabilities.ts:9-24`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/capabilities.ts#L9-L24)<br>[`server/student-portal/admin-client/pages-context-v1.ts:25-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin-client/pages-context-v1.ts#L25-L27)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L35)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:406`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L406)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:458-462`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L458-L462)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:506-510`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L506-L510)<br>[`src/features/student-portal-admin/reconciliation-surface-v1.tsx:13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/reconciliation-surface-v1.tsx#L13)<br>[`src/features/student-portal-admin/reconciliation-surface-v1.tsx:56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/reconciliation-surface-v1.tsx#L56)<br>[`src/features/student-portal-admin/reconciliation-surface-v1.tsx:75-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/reconciliation-surface-v1.tsx#L75-L79) |

**Evidência**

`````tsx
portal-admin-gate-v1.tsx:115-120:
  export function panelCanWriteV1(identity: PortalAdminIdentityV1): boolean {
    return (
      identity.capabilities.includes('platform.settings.write') ||
      (identity.capabilities.includes('area.painel-do-aluno') &&
        !identity.capabilities.includes('platform.settings.read'))
    );

server/auth/capabilities.ts:9-24: só ADMINISTRADOR recebe 'platform.settings.read', e sempre junto com 'platform.settings.write'. PROFESSOR, ALUNO, APOIO e VISITANTE recebem []. capabilitiesForSession (linhas 38-41) acrescenta apenas 'platform.snapshot.read' e 'area.*'.
admin-identity-v1.ts:73-74: o gate só renderiza os filhos quando há 'area.painel-do-aluno'.
server/student-portal/admin-client/pages-context-v1.ts:25-27: `const capability = write ? 'platform.settings.write' : 'platform.settings.read';` e só a área é verificada; a capacidade de escrita nunca é checada.
`````

**Problema**

Não existe hoje identidade com 'platform.settings.read' sem 'platform.settings.write'. Quem passa pelo gate é administrador (write=true) ou pessoa com a área e sem settings.read (segundo termo true). Por isso panelCanWriteV1 sempre retorna true, e os avisos 'Somente leitura' nunca aparecem: student-portal-admin-page.tsx:458-462 e 506-510, reconciliation-surface-v1.tsx:75-79. O comentário das linhas 111-114 promete um perfil 'settings reader without write' que o servidor não aplica: pages-context-v1.ts concede contexto de escrita a qualquer pessoa com a área. É lógica morta no cliente e um contrato cliente/servidor divergente. Se um papel só de leitura for criado no futuro, o cliente esconderá os botões, mas o servidor aceitará as escritas.

**Correção necessária (passo a passo, linha a linha)**

Opção recomendada (menor mudança, sem perfil leitura-only em uso):
1. portal-admin-gate-v1.tsx:111-121: remover panelCanWriteV1 e o comentário.
2. student-portal-admin-page.tsx:35: remover `panelCanWriteV1,` do import. Na linha 406, ANTES `canWrite: panelCanWriteV1(identity),` → DEPOIS `canWrite: true,`. Mantenha o campo, porque audit-workspace-v1.tsx:29 passa canWrite={false} legitimamente.
3. student-portal-admin-page.tsx:458-462 e 506-510: remover os blocos `{!common.canWrite && (<p ...><output ...>Somente leitura</output></p>)}`.
4. reconciliation-surface-v1.tsx:13: remover `panelCanWriteV1,` do import. Remover a linha 56 (`const canWrite = panelCanWriteV1(identity);`) e o bloco 75-79. Na linha 83, passar `canWrite` como literal true.
5. Grep de confirmação: `grep -rn panelCanWriteV1 src tests` deve ficar vazio (hoje só há a definição e esses 2 chamadores; nenhum teste usa).
Opção alternativa, se houver decisão de criar perfil só de leitura: antes de manter o cliente, aplicar a escrita no servidor. Em pages-context-v1.ts:25-27, quando `write` for true, recusar com 'forbidden' quem tem 'platform.settings.read' sem 'platform.settings.write' (mesma regra do cliente), e cobrir isso em tests/ de rotas administrativas.
Validação: npm run verify (tipos e lint), mais os testes de tests/student-portal/ui/accounts, credentials e audit.

**Ganho**

Remove uma função e três ramos de UI inalcançáveis e elimina a falsa impressão de que existe um perfil leitura-only protegido. O contrato de escrita fica num só lugar.

**Risco / cuidados da correção**

Baixo. O valor efetivo de canWrite hoje já é sempre true. Só a opção alternativa muda comportamento do servidor.

---

### ENX-227 · BAIXA · Cliente da Conciliação duplica o transporte do Portal (Retry-After, JSON, init) e o mapa estado→HTTP do servidor, com ramo 'not-authorized' inalcançável

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/shared/reconciliation-client-v1.ts:19-46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/reconciliation-client-v1.ts#L19-L46) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C36 |
| Outros locais | [`src/features/student-portal/shared/transport-v1.ts:45-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shared/transport-v1.ts#L45-L51)<br>[`src/features/student-portal/shared/transport-v1.ts:142-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shared/transport-v1.ts#L142-L147)<br>[`server/student-identity/reconciliation/http-v1.ts:50-60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L50-L60)<br>[`server/student-identity/reconciliation/http-v1.ts:213-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L213-L216)<br>[`server/student-identity/reconciliation/http-v1.ts:231-232`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L231-L232)<br>[`src/features/student-portal-admin/shared/reconciliation-client-v1.ts:99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/reconciliation-client-v1.ts#L99)<br>[`src/features/student-portal-admin/shared/reconciliation-client-v1.ts:146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/reconciliation-client-v1.ts#L146) |

**Evidência**

`````ts
reconciliation-client-v1.ts:20-27 `function retryDelayV1(response)` é cópia de transport-v1.ts:45-51 `function retryDelay(header)`, com a mesma regex /^\d+$/u, Date.parse e limite 1..86400.
reconciliation-client-v1.ts:42-46 `jsonBodyV1` repete transport-v1.ts:145-146 (`Content-Type ... startsWith('application/json')`).
reconciliation-client-v1.ts:29-34 `STATUS_BY_STATE_V1 = { 'invalid-request': 400, unavailable: 503, conflict: 409, expired: 409 }` diverge do servidor em server/student-identity/reconciliation/http-v1.ts:50-57 (`ready/committed/validation-failed: 200, 'invalid-request': 400, 'not-authorized': 403, unavailable: 503`, padrão 409).
reconciliation-client-v1.ts:99 `const seconds = delay && Number.isFinite(delay) ? delay : 60;` (retryDelayV1 já devolve número finito ou undefined).
reconciliation-client-v1.ts:146 `if (response.state === 'not-authorized') return 'Acesso não autorizado.';`. O servidor só envia 'not-authorized' com 401/403 (http-v1.ts:214-216 e 232), e assertAuthorizedV1 (linhas 36-40) lança antes de ler o corpo.
`````

**Problema**

A mesma regra (interpretação de Retry-After, validação de JSON, montagem do RequestInit) existe em dois lugares. O mapa de status por estado existe em duas cópias que já divergem: o cliente lista conflict/expired, o servidor usa padrão 409 e inclui not-authorized→403. Qualquer ajuste num lado (novo estado, novo status) quebra silenciosamente a validação `response.status !== (STATUS_BY_STATE_V1[...] ?? 200)` e vira 'invalid-response'. O ramo 'not-authorized' de reconciliationMessageV1 é código morto, e o Number.isFinite da linha 99 é validação redundante.

**Correção necessária (passo a passo, linha a linha)**

1. transport-v1.ts:45: exportar a função como `export function retryAfterSecondsV1(header: string | null)` e atualizar a chamada da linha 142.
2. reconciliation-client-v1.ts:19-27: apagar retryDelayV1. Na linha 97: `const delay = retryAfterSecondsV1(response.headers.get('Retry-After'));`.
3. reconciliation-client-v1.ts:99: ANTES `const seconds = delay && Number.isFinite(delay) ? delay : 60;` → DEPOIS `const seconds = delay ?? 60;`.
4. Mapa de status único: em shared/student-identity/reconciliation-v1.ts, exportar `RECONCILIATION_STATUS_BY_STATE_V1 = { ready: 200, committed: 200, 'validation-failed': 200, 'invalid-request': 400, 'not-authorized': 403, unavailable: 503 }` mais um helper `reconciliationStatusV1(state) => map[state] ?? 409`. Usar em server/student-identity/reconciliation/http-v1.ts:50-60 e em reconciliation-client-v1.ts:29-34/65 (`response.status !== reconciliationStatusV1(parsed.data.state)`). Por ser contrato compartilhado, registrar a mudança numa issue de contrato, conforme AGENTS.md.
5. reconciliation-client-v1.ts:146: remover a linha do 'not-authorized' (cai no texto padrão, que nunca é alcançado nesse caso).
Validação: os testes existentes de tests/ que usam ReconciliationClientV1 (5 arquivos) e os de http-v1; depois npm run verify.

**Ganho**

Uma única implementação de Retry-After e um único mapa estado→HTTP para cliente e servidor. Elimina divergência de contrato e cerca de 15 linhas.

**Risco / cuidados da correção**

Baixo: comportamento idêntico para todos os estados emitidos hoje.

---

### ENX-228 · BAIXA · Página do Painel repete o mesmo bloco (erro do catálogo + 'Somente leitura' + Suspense/LiveRefresh/ErrorBoundary) em dois ramos, e a Conciliação o copia de novo

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/student-portal-admin-page.tsx:447-521`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L447-L521) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C31 |
| Outros locais | [`src/features/student-portal-admin/reconciliation-surface-v1.tsx:18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/reconciliation-surface-v1.tsx#L18)<br>[`src/features/student-portal-admin/reconciliation-surface-v1.tsx:48-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/reconciliation-surface-v1.tsx#L48-L79)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L172)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:329-334`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L329-L334) |

**Evidência**

`````tsx
student-portal-admin-page.tsx:449-470 (ramo sessions/settings/overview)
  {section === 'overview' && classRead.state.state === 'error' ? (<AccountsErrorV1 error={classRead.state.error} canReload={classRead.canReload} onReload={classRead.reload} />) : null}
  {!common.canWrite && (<p className="text-xs text-muted"><output className="contents">Somente leitura</output></p>)}
  <Suspense fallback={sectionFallback}>
    <LiveRefreshScopeV1 active={!customizationTarget && !openedAccount}>
      <div key={section}>
        <AreaErrorBoundaryV1 label="Área do Painel">{content}</AreaErrorBoundaryV1>
      ...
student-portal-admin-page.tsx:499-517 (dentro de PortalScopeTabsV1): o mesmo trecho, só sem a condição `section === 'overview'`.

reconciliation-surface-v1.tsx:48-54 e 68-79 repetem loadClasses/useAccountsReadV1/classItems, o AccountsErrorV1 do catálogo e o 'Somente leitura' de page.tsx:329-334; SCHOOL é redefinido em reconciliation-surface-v1.tsx:18 e page.tsx:172; a key `identity.identityKey + ':' + identity.capabilities.join(',')` aparece em page.tsx:186, :291 e reconciliation-surface-v1.tsx:29.
`````

**Problema**

~20 linhas de JSX idênticas em dois ramos do mesmo componente: qualquer ajuste (ex.: trocar o fallback, a condição do LiveRefresh ou o rótulo do ErrorBoundary) precisa ser feito duas vezes e é fácil divergir. A leitura do catálogo de turmas e seus avisos também está copiada na superfície da Conciliação.

**Correção necessária (passo a passo, linha a linha)**

1) student-portal-admin-page.tsx, antes da linha 447:
   const plainArea = section === 'sessions' || section === 'settings' || section === 'overview';
   const areaBody = (
     <>
       {(section === 'overview' || !plainArea) && classRead.state.state === 'error' ? (
         <AccountsErrorV1 error={classRead.state.error} canReload={classRead.canReload} onReload={classRead.reload} />
       ) : null}
       {!common.canWrite && (<p className="text-xs text-muted"><output className="contents">Somente leitura</output></p>)}
       <Suspense fallback={sectionFallback}>
         <LiveRefreshScopeV1 active={!customizationTarget && !openedAccount}>
           <div key={section}><AreaErrorBoundaryV1 label="Área do Painel">{content}</AreaErrorBoundaryV1></div>
         </LiveRefreshScopeV1>
       </Suspense>
     </>
   );
   e trocar 447-521 por: `const scopedContent = plainArea ? areaBody : (<PortalScopeTabsV1 ...mesmas props...>{areaBody}</PortalScopeTabsV1>);`
2) Opcional, sem criar arquivo novo: em accounts/class-filter-v1.tsx exportar `useClassOptionsV1(catalog)` que encapsula o useCallback + useAccountsReadV1 + classItems de page.tsx:329-334 e reconciliation-surface-v1.tsx:49-54, e usar nos dois.
3) Validar: testes de tests/student-portal/ui (abas do Painel, overview, sessões) e `npm run verify`; conferir no navegador que cada aba mostra o mesmo conteúdo de antes, inclusive o erro do catálogo só em overview/contas/QR/políticas/auditoria.

**Ganho**

Remove ~20 linhas duplicadas e um ponto de divergência entre ramos; a lógica do catálogo fica em um só lugar.

**Risco / cuidados da correção**

Baixo; atenção à condição do AccountsErrorV1 (no ramo simples só overview mostra o erro).

<details><summary>Notas da verificação</summary>

Verificador: Conferido. As linhas 451-469 e 499-517 de student-portal-admin-page.tsx são o mesmo JSX: AccountsErrorV1 do catálogo, 'Somente leitura' e Suspense, LiveRefreshScopeV1 e AreaErrorBoundaryV1. A única diferença é a condição `section === 'overview'` no ramo simples, que a correção preserva com `(section === 'overview' || !plainArea)`. reconciliation-surface-v1.tsx:18, 48-54 e 68-79 repetem SCHOOL, a leitura do catálogo e os mesmos avisos de page.tsx:172 e 329-334. A refatoração proposta mantém a mesma árvore (o bloco único é usado em um só lugar por render) e não cria arquivo novo. A severidade baixa é adequada.

</details>

---

### ENX-229 · BAIXA · Regras CSS mortas: '.pa-qr-controls[aria-busy]' na entrada do Portal e regras do cabeçalho do ADM que nunca casam

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/student-auth-v1.css:417-425`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.css#L417-L425) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C36 |
| Outros locais | [`src/features/student-portal-admin/shared/admin-page-v1.css:15-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/admin-page-v1.css#L15-L17)<br>[`src/features/student-portal-admin/shared/admin-page-v1.css:23-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/admin-page-v1.css#L23-L27)<br>[`src/features/student-portal/auth/student-auth-v1.tsx:674-676`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L674-L676)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:526-536`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L526-L536) |

**Evidência**

`````css
student-auth-v1.css:417-425:
  .pa-qr-controls[aria-busy] .pa-access-card-qr { box-shadow: ...; transition: box-shadow 0.3s; }
  .pa-qr-controls[aria-busy] .pa-access-card-qr::after { display: none; }
O único elemento com essa classe é student-auth-v1.tsx:676 `<fieldset className="pa-qr-controls">`, sem aria-busy, e ele só é renderizado quando `!state.pending` (linha 675). Durante o pending, CardReadV1 o substitui (linha 674).
admin-page-v1.css:15-17 `.pa-admin-header > :last-child:not(button) { flex-basis: 100%; }`: o único .pa-admin-header (student-portal-admin-page.tsx:526-536) termina num <Button> do HeroUI, que renderiza <button>.
admin-page-v1.css:23-27 `.pa-admin-page > header p {...}`: nenhum <header> filho direto de .pa-admin-page contém <p> (o único header tem h1 + Button; o gate em portal-admin-gate-v1.tsx:50-55 coloca <p> fora de header).
`````

**Problema**

Seletores sobreviventes de uma versão anterior, em que o fieldset recebia aria-busy e o cabeçalho tinha descrição, não se aplicam a nenhum elemento atual. Aumentam o CSS e confundem quem lê, sugerindo estados visuais que não existem.

**Correção necessária (passo a passo, linha a linha)**

1. student-auth-v1.css: remover as linhas 417-425 (as duas regras `.pa-qr-controls[aria-busy] ...`).
2. admin-page-v1.css: remover as linhas 15-17 (`.pa-admin-header > :last-child:not(button)`) e 23-27 (`.pa-admin-page > header p`).
3. Confirmar com `grep -rn "pa-qr-controls\|pa-admin-header" src` que não há outro elemento com essas classes. tests/student-portal/ui-quality/layout-819.test.ts:20-24 só verifica 'container-type: inline-size' em admin-page-v1.css e continua passando.
Validação: npm run verify, mais inspeção visual da tela de leitura de QR e do cabeçalho do Painel.

**Ganho**

CSS menor e fiel aos estados reais da interface.

**Risco / cuidados da correção**

Nulo: os seletores não casam com nenhum elemento.

---

### ENX-230 · BAIXA · Recuo para servidor "antigo" sem renovação no canal de segurança do Portal é compatibilidade obsoleta: o servidor atual sempre oferece renovação

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/student-security-v1.ts:39-289`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-security-v1.ts#L39-L289) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C37 |
| Outros locais | [`server/student-portal/live/live-updates-v1.ts:180-182`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L180-L182)<br>[`server/student-portal/composition/self-v1.ts:230-236`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/self-v1.ts#L230-L236)<br>[`server/student-portal/live/live-connect-v1.ts:52-60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-connect-v1.ts#L52-L60)<br>[`tests/student-portal/ui/auth/student-security-v1.test.ts:74-135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-security-v1.test.ts#L74-L135)<br>[`tests/student-portal/ui/auth/student-security-v1.test.ts:210-218`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-security-v1.test.ts#L210-L218)<br>[`tests/student-portal/ui/auth/student-security-v1.test.ts:403-415`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-security-v1.test.ts#L403-L415) |

**Evidência**

`````ts
64 /** Closes in a row before any handshake, while renewal is offered, before the legacy URL is used:
66 const RENEWAL_MISSES_V1 = 2;
68 const RENEWAL_PROBE_AFTER_V1 = 10;
87   let attemptRenewal = true;
88   let renewalMisses = 0,
89     legacyConnections = 0;
222     if (!attemptRenewal && ++legacyConnections > RENEWAL_PROBE_AFTER_V1) {
228     const offered = attemptRenewal;
230       connectionId = offered ? crypto.randomUUID() : undefined;
242       if (offered) renewalMisses = 0;
283         // Older deployments can reject unknown query parameters before acknowledging.
285         if (!acknowledged && offered && ++renewalMisses >= RENEWAL_MISSES_V1)
286           attemptRenewal = false;
45     supportsRenewal ? keys !== 4 || !expiry.success : keys !== 2 && (keys !== 3 || !expiry.success)
56   return (keys === 3 || supportsRenewal) &&

Servidor atual: server/student-portal/composition/self-v1.ts:230 `...(connectionId === null ? {} : { connectionId, sessionId: session.id })` e 236 `effectiveExpiresAt: purpose === 'security' ? session.expiresAt : undefined`; server/student-portal/live/live-updates-v1.ts:180 `...(parsed.data.connectionId && parsed.data.sessionId ? { renewable: true } : {})` e 182 `// Older callers provide only the short lease` `...(effectiveHeader === null ? {} : { expiresAt: effectiveExpiresAt })`.
`````

**Problema**

O Portal e a API são publicados juntos no Worker student-portal. O servidor em produção aceita `connectionId` em /api/student/live (server/student-portal/runtime/http-v1.ts:59-72; composition/self-v1.ts:65-74 e 230). Para o propósito 'security', ele sempre envia `x-live-effective-expires-at` (self-v1.ts:236; live-connect-v1.ts:59-60). Por isso, com connectionId, o handshake é sempre `{contractVersion,type,renewable:true,expiresAt}`, com 4 chaves (live-updates-v1.ts:176-183, confirmado por tests/student-portal/frontend-integration/composition.postgres.ts:192-197). O handshake de 2 chaves (linha 45) não ocorre mais. O de 3 chaves (linha 56) só ocorre porque o próprio cliente, no modo de recuo, omite connectionId. A rejeição de parâmetro desconhecido que motivou o recuo (comentário 283-284) também não existe mais. Hoje a única entrada no modo "legado" são duas quedas seguidas antes do handshake (285-286), por exemplo em rede móvel instável. Nesse caso o cliente faz até 10 conexões sem connectionId (222-227). Como o socket não é renovável, a rotação de 45 s não é cancelada (245, 255-258), e o canal reconecta a cada 45 s (≈7,5 min). Cada reconexão faz upgrade, checa a sessão no Postgres e consulta a turma (self-v1.ts:212-241). Depois disso o cliente sonda de novo e volta ao recuo na primeira falha (226). São cerca de 25 linhas de estado (64-68, 87-89, 222-230, 242, 283-286), além de ramos em securityHandshakeV1/handshakeLeaseV1, mantidos para uma versão de servidor que não existe mais.

**Correção necessária (passo a passo, linha a linha)**

1) student-security-v1.ts: remover RENEWAL_MISSES_V1 e RENEWAL_PROBE_AFTER_V1 com seus comentários (64-68).
2) Remover `attemptRenewal`, `renewalMisses` e `legacyConnections` (87-89).
3) connect(): apagar o bloco 222-227 e `const offered = attemptRenewal;` (228). ANTES `connectionId = offered ? crypto.randomUUID() : undefined;`; DEPOIS `connectionId = crypto.randomUUID();`.
4) acceptHandshake: apagar `if (offered) renewalMisses = 0;` (242).
5) onclose/onerror (281-289): ANTES o comentário e o `if` das linhas 283-286 seguidos de `schedule()`; DEPOIS `if (!disposed && socket === current) schedule();`.
6) securityHandshakeV1 (40-49): ANTES a condição dupla da linha 45; DEPOIS `const expiry = instantV1.safeParse(value.expiresAt); if (value.renewable !== true || Object.keys(value).length !== 4 || !expiry.success) return null; return { expiry };`. handshakeLeaseV1 (52-62) passa a receber `{ expiry }` e perde `(keys === 3 || supportsRenewal) &&`. Em acceptHandshake, trocar `if (handshake.supportsRenewal) {` por um bloco incondicional (`renewable = true; clearTimeout(rotation);`).
7) Manter a rotação de 45 s (254-258), que protege contra handshake travado e é cancelada no handshake, e manter o `void authorize()` da linha 252 (lease vencido ou handshake atrasado). Ajustar só o comentário "Older servers…".
8) Opcional no servidor: o ramo `effectiveHeader === null` de live-updates-v1.ts:182 continua necessário para o propósito 'academic'; só o comentário "Older callers" pode ser revisto. Não mexer em tests/student-portal/runtime/live-security-1102.workerd.ts (servidor).
9) Testes em tests/student-portal/ui/auth/student-security-v1.test.ts:
- Remover 'falls back to legacy connection URL…' (74-103), 'offers renewal again after a while on the legacy URL…' (104-135) e 'supports old confirmations with one HTTP check…' (210-218). Este último pode ser trocado por um caso que confirme que handshakes de 2 ou 3 chaves são ignorados.
- Remover ou reescrever 'keeps eight healthy rotations free of duplicate HTTP and academic reads' (192-209). Ele mede as rotações do modo legado; o equivalente renovável já está em 'renews a supported socket eight times…' (136-155).
- Converter para handshake de 4 chaves (`renewable: true`) 'uses handshake start for the deadline…' (219-245), 'applies effective expiry from the handshake…' (266-300, trecho `fresh`) e 'uses confirmed handshakes without HTTP…' (365-402). Revisar os tempos esperados: um socket renovável agenda o lease em 45 s, não em 60 s (renew, linha 136).
- 'honors session Retry-After…' (621-639): o handshake de 2 chaves era o gatilho do primeiro authorize. Trocar por um 'reauthorize' ou por um handshake de 4 chaves com lease vencido.
- 'pings every 20 seconds and rotates after 45 seconds…' (403-415) não envia handshake e continua válido sem mudança.
10) Validar com `npx vitest run tests/student-portal/ui/auth/student-security-v1.test.ts tests/student-portal/ui/auth/student-security-hidden-v1.test.ts` e depois `npm run verify`, que inclui os testes workerd live-security-1102 e live-close-1207, inalterados.

**Ganho**

Cerca de 25 linhas e dois testes a menos num módulo de segurança sensível, menos estados para raciocinar e o fim do modo degradado que reconecta o WebSocket a cada 45 s após instabilidade.

**Risco / cuidados da correção**

Baixo. Uma aba aberta com um bundle muito antigo não é afetada, porque é o cliente que muda. Depois de quedas seguidas, o cliente continua tentando a mesma URL renovável com o backoff existente (1 s → 15 s).

<details><summary>Notas da verificação</summary>

Verificador: O núcleo procede. O servidor atual sempre aceita connectionId (http-v1.ts:59-72, self-v1.ts:65-74) e, com connectionId, sempre responde ao canal de segurança com o handshake de 4 chaves (live-updates-v1.ts:176-183). O teste de integração composition.postgres.ts:192-197 confirma isso. O recuo "para servidor antigo" só é atingido por instabilidade de rede, e nele o socket roda a cada 45 s por até cerca de 10 conexões. Há duas correções. (1) O handshake de 3 chaves continua acontecendo em produção, mas só porque o próprio cliente, no modo de recuo, omite connectionId. O servidor responde então sem `renewable`. Ele deixa de existir com a correção, e não é que "nunca aconteça" hoje. (2) A lista de testes do fix está incompleta e parcialmente errada. Além de 74-135 e 210-218, usam handshake de 2 ou 3 chaves os casos 'keeps eight healthy rotations…' (192-209), 'uses handshake start for the deadline…' (219-245), 'applies effective expiry from the handshake…' (266-300, parte `fresh`), 'uses confirmed handshakes without HTTP…' (365-402) e 'honors session Retry-After…' (621-639). Já 'pings every 20 seconds and rotates after 45 seconds…' (403-415) não envia handshake e não precisa mudar.

</details>

---

### ENX-231 · BAIXA · Atualização "em segundo plano" da sessão (refresh(true), preserve, pending) só é usada por testes

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/student-session-v1.ts:22-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-session-v1.ts#L22-L148) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C37 |
| Outros locais | [`tests/student-portal/ui/auth/student-session-v1.test.ts:40-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-session-v1.test.ts#L40-L62)<br>[`tests/student-portal/ui/auth/student-security-v1.test.ts:302-340`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/student-security-v1.test.ts#L302-L340)<br>[`src/student-portal/app.tsx:182`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/app.tsx#L182)<br>[`src/student-portal/app.tsx:296`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/app.tsx#L296) |

**Evidência**

`````ts
22   let preserve = false;
23   let pending: Promise<boolean | undefined> | undefined;
37     if (preserve && (load.state === 'loading' || (load.state === 'ready' && load.refreshing)))
38       return;
47     pending = undefined;
109   const refresh = async (background = false) => {
111     if (background && pending) return pending;
112     preserve = background && lastLoad.state === 'ready' && expiresAt > now();
114     if (!preserve) clearTimeout(timer);
131       { background: preserve },
133     pending = request;
134     try {
135       return await request;
136     } finally {
137       if (pending === request) pending = undefined;
148       preserve = false;
251     refresh: () => session.current?.refresh(),

Chamadores em produção: student-session-v1.ts:157, 163 e 221 (`refresh()` sem argumento); src/student-portal/app.tsx:182 e 296 (`session.refresh()`). `refresh(true)` aparece só em tests/student-portal/ui/auth/student-session-v1.test.ts:40, 41 e 62 e em student-security-v1.test.ts:309 e 324.
`````

**Problema**

Nenhum código de produção chama refresh com background=true, e o hook (251) nem repassa argumento. Com background sempre false, `preserve` é sempre false, então o filtro das linhas 37-38 nunca descarta nada e `{ background: preserve }` vale sempre false. Pelo mesmo motivo `pending` nunca é reaproveitado (111) e só existe para ser limpo (47, 133-138). São cinco pontos de estado mutável num módulo de autenticação mantidos apenas pelos testes (critério C2), o que dificulta entender a ordem real de publicação dos estados de sessão.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar as linhas 22 (`let preserve`) e 23 (`let pending`).
2) Callback do createLatestPortalRequestV1 (35-44): apagar as linhas 37-38.
3) clear() (45-50): apagar `pending = undefined;` (47).
4) refresh (109-139): ANTES `const refresh = async (background = false) => { … if (background && pending) return pending; preserve = …; … if (!preserve) clearTimeout(timer); const request = latest.run(async (signal) => {…}, { background: preserve }); pending = request; try { return await request; } finally { … } };`. DEPOIS:
```ts
const refresh = async () => {
  if (blocked || disposed) return;
  const previousAccount = lastLoad.state === 'ready' ? lastLoad.data.profile.accountId : null;
  clearTimeout(timer);
  return latest.run(async (signal) => { /* corpo atual das linhas 117-129 */ });
};
```
5) invalidateAuthorization: apagar `preserve = false;` (148).
6) Testes: em tests/student-portal/ui/auth/student-session-v1.test.ts, remover o caso de deduplicação em segundo plano (≈linhas 30-50) e trocar `refresh(true)` por `refresh()` no caso de troca de conta (62). Em student-security-v1.test.ts:302-340, trocar `refresh(true)` por `refresh()` e ajustar a expectativa de estado intermediário ('loading' em vez de manter 'ready').
7) `createLatestPortalRequestV1` continua com a opção `background`, que é usada pelo ADM (publication-controller-v1.ts, accounts-read-v1.ts).
8) Validar com `npx vitest run tests/student-portal/ui/auth` e depois `npm run verify`.

**Ganho**

Cerca de 15 linhas e dois estados mutáveis a menos no núcleo da sessão do aluno, com um fluxo de publicação mais simples de auditar.

**Risco / cuidados da correção**

Baixo. O comportamento em produção não muda. Se no futuro for preciso atualizar em segundo plano, a opção continua no leitor compartilhado.

<details><summary>Notas da verificação</summary>

Verificador: Verificado. Em produção, refresh só é chamado sem argumento: student-session-v1.ts:157, 163 e 221; o hook em 251 (`refresh: () => session.current?.refresh()`); e src/student-portal/app.tsx:182 e 296. createStudentSessionV1 só é usado por useStudentSessionV1 (Grep em src/). `refresh(true)` aparece apenas nos testes (student-session-v1.test.ts:40, 41 e 62; student-security-v1.test.ts:309 e 324). Com background sempre false, `preserve` é sempre false, o filtro 37-38 nunca descarta nada, `{ background: preserve }` vale false, e `pending` só é lido no ramo `background && pending` (111). É código de produção mantido só pelos testes (C2). A opção `background` de createLatestPortalRequestV1 continua útil para outros chamadores. O roteiro de ajuste dos testes (remover o caso de deduplicação e trocar refresh(true) por refresh(), revisando o estado 'loading') é correto e completo.

</details>

---

### ENX-232 · BAIXA · Resposta anual da Frequência transporta e valida campos que o Portal nunca lê; a rota ?month= não tem consumidor em produção

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/frequency/client-v2.ts:87-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/frequency/client-v2.ts#L87-L160) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C37 |
| Outros locais | [`src/features/student-portal/redesign/frequency-page-v3.tsx:850-871`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L850-L871)<br>[`server/attendance/service-v2.ts:382-393`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L382-L393)<br>[`server/attendance/service-v2.ts:485-531`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L485-L531)<br>[`server/attendance/service-v2.ts:552-575`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L552-L575)<br>[`server/student-portal/composition/frequency-v2.ts:102-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L102-L111)<br>[`server/student-portal/composition/frequency-v2.ts:148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L148)<br>[`server/student-portal/runtime/http-v1.ts:36-39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/http-v1.ts#L36-L39)<br>[`shared/attendance-contracts/frequency-v2.ts:641-662`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L641-L662)<br>[`src/student-portal/demo-data-v3.ts:190-215`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L190-L215)<br>[`tests/student-portal/ui/frequency/portal-expiry-v2.test.ts:73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/frequency/portal-expiry-v2.test.ts#L73) |

**Evidência**

`````ts
92     absences: count,
93     justified: count,
94     denominator: count,
95     percentage: z.number().finite().min(0).max(100).nullable(),
96     coverage: z.enum(['reliable', 'incomplete', 'unavailable']),
97     observedAt: timestamp,
98     receivedAt: timestamp,
107            classLabels: z.array(z.string().min(1).max(300)).max(32),
113     // Smecel lesson days (attendance 0008); accepted before any screen uses them.
130     today: z.iso.date().optional(),
131     year: z.object({ lessons: ..., absences: ... }).strict().refine(...).nullable().optional(),   (duplica yearCounts, 144-150)
157     year: yearCounts.nullable(),
231   await frequencyJsonV2(fetcher, '/api/student/frequency?year=2026', { signal })

frequency-page-v3.tsx:866-871: `...month, today: year.today, year: year.year, lastReadAt: year.lastReadAt` (today e year do mês não são lidos por ninguém).
Grep de `.percentage|.denominator|.coverage|.observedAt|.receivedAt|.classLabels` em src/features/student-portal e src/student-portal: nenhum uso (só demo-data-v3.ts:202 os monta). `year.year`/`.year?.lessons` também não são lidos.
Servidor: server/attendance/service-v2.ts:382-393 calcula absences/justified/denominator/percentage/coverage por mês, 559 ordena classLabels com Collator, 526 calcula o `year` anual; rota de mês em server/student-portal/composition/frequency-v2.ts:106-109 e 148, service-v2.ts:489-502 (portalFrequencySummaryV2) e runtime/http-v1.ts:38. `?month=` só aparece em testes (tests/student-portal/ui/frequency/portal-expiry-v2.test.ts:73 e 240; tests/public-demo/public-demo.workerd.ts:181 espera 404).
`````

**Problema**

A página de Frequência usa de cada mês apenas `month`, `marks` (date/slot/shift/mark), `conflicts` e `days`, e da resposta anual usa `today`, `lastReadAt`, `comment`, `schoolYear`, `serverNow`, `daysOff`, `bells`, `bellsValidFrom` e `grid`. Mesmo assim, a cada abertura do Portal e a cada releitura após 10 min, o servidor calcula e serializa vários dados sem leitor: totais por mês (absences, justified, denominator, percentage, coverage), observedAt/receivedAt, a lista ordenada de turmas por marca (classLabels, até 32×300 caracteres por falta) e o `year` anual. O cliente valida tudo isso com `.strict()` como obrigatório. Além disso, a rota `?month=` e portalFrequencySummaryV2 existem só para testes, já que o único cliente pede `?year=2026`. O comentário da linha 113 está desatualizado (a página usa `days`) e o esquema `year` das linhas 131-139 repete `yearCounts`. Como o esquema é estrito e os campos são obrigatórios, o servidor não pode deixar de enviá-los sem antes publicar um cliente tolerante.

**Correção necessária (passo a passo, linha a linha)**

Como FrequencySummaryV2 é contrato compartilhado (shared/attendance-contracts/frequency-v2.ts:641-662), registrar a mudança de contrato antes, conforme o AGENTS.md, e fazê-la em duas publicações.
Publicação 1 (cliente tolerante):
- client-v2.ts:92-98: ANTES `absences: count,` … `receivedAt: timestamp,`; DEPOIS `absences: count.optional(),` … `receivedAt: timestamp.optional(),`.
- client-v2.ts:107: `classLabels: z.array(z.string().min(1).max(300)).max(32).optional(),`.
- client-v2.ts:131-139: mover a declaração de `yearCounts` (144-150) para antes de `summary` e usar `year: yearCounts.nullable().optional(),`. Trocar o comentário da linha 113 por um que reflita o uso atual.
- frequency-page-v3.tsx:866-871: ANTES `...(find ?? emptyMonthV3(month)), today: year.today, year: year.year, lastReadAt: year.lastReadAt`; DEPOIS `...(find ?? emptyMonthV3(month)), lastReadAt: year.lastReadAt`. Em emptyMonthV3 (850-864), retirar os campos opcionais.
Publicação 2 (servidor enxuto, só a resposta do Portal):
- service-v2.ts:507-531 (portalFrequencyYearV2): devolver em `months` apenas `{contractVersion, state, month, marks (sem classLabels), conflicts, days}`. Isso exige um tipo próprio `PortalFrequencyMonthV2` no contrato, para não afetar a operação 'monthly-summary' (service-v2.ts:2321 e 2383-2403), que usa o mesmo resumo. Antes de mexer nela, verificar quem a chama: o Grep não encontrou consumidor em src/.
- Retirar `year: yearOfMonthsV2(...)` (526) da resposta anual, já que frequencyCommentV2 recebe `months` e não esse campo.
- Remover a rota de mês: frequency-v2.ts:106-109 (asMonth) e 148, service-v2.ts:485-502 (portalFrequencySummaryV2) e o ramo `month` de runtime/http-v1.ts:38. Trocar `?month=2026-10` por `?year=2026` em portal-expiry-v2.test.ts:73 e 240 e manter o 404 do teste da demo.
Publicação 3: remover os opcionais do esquema do cliente, do tipo compartilhado e de demo-data-v3.ts:190-215.
Validar com `npx vitest run tests/student-portal/ui/frequency tests/student-portal/ui/redesign/frequency-page-v3.test.tsx tests/attendance/postgres-v2.test.ts` e depois `npm run verify`.

**Ganho**

Menos CPU no Worker a cada leitura (sem ordenação Intl das turmas por falta e sem totais mensais descartados), resposta menor no celular e remoção de uma rota inteira, de uma função de serviço e de validações sem leitor.

**Risco / cuidados da correção**

Médio-baixo. A ordem cliente → servidor é obrigatória por causa do `.strict()`. A operação 'monthly-summary' precisa continuar com o tipo completo se tiver consumidor.

<details><summary>Notas da verificação</summary>

Verificador: Verificado. Na página, de cada mês só são lidos month, marks (date/slot/shift/mark), conflicts e days. O Grep de percentage, denominator, coverage, observedAt, receivedAt e classLabels em src/features/student-portal e src/student-portal não encontra leitores; só a demo os monta. frequencyCommentV2 recebe apenas Pick<'marks'|'days'> (frequency-comment-v2.ts:59). `today` e `year`, que monthDataV3 copia (868-869), não são lidos (data.today e data.year não aparecem na página). A rota `?month=` (frequency-v2.ts:108 e 148, http-v1.ts:38) e portalFrequencySummaryV2 só são exercidas por testes (tests/attendance/native-stack-v2.integration.test.ts:334 e portal-expiry-v2), porque o único cliente pede `?year=2026` (client-v2.ts:231). O comentário da linha 113 está desatualizado e o esquema `year` (131-139) repete `yearCounts`. A ordem cliente tolerante → servidor está correta por causa do `.strict()` e das abas abertas com bundles antigos. A operação 'monthly-summary' usa outro caminho (summaryInTx), o que está corretamente ressalvado. A severidade baixa é justa: o ganho em CPU e payload é pequeno, e o principal valor está na remoção da rota e da função sem consumidor.

</details>

---

### ENX-233 · BAIXA · useId().replaceAll(':', '') é inócuo no React 19.2 (ids no formato _r_N_)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/grades/brilliant-seal-badge-v1.tsx:25-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/grades/brilliant-seal-badge-v1.tsx#L25-L28) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C37 |
| Outros locais | [`src/features/gradebook/performance/performance-analytics-charts-v6.tsx:143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-charts-v6.tsx#L143) |

**Evidência**

`````tsx
25   const id = useId().replaceAll(':', '');
26   const gold = `${id}-gold`;

package.json: "react": "^19.2.8"; node_modules/react-dom/cjs/react-dom-client.development.js:9055 `identifierPrefix = "_" + identifierPrefix + "R_" + treeId;` e 9062 `"_" + identifierPrefix + "r_" + treeId.toString(32) + "_"`.
`````

**Problema**

A remoção de ':' existia para ids do React 18 (":r0:"), que quebravam `url(#…)` em fill/clipPath. No React 19.2 (versão mínima do projeto) o useId não produz mais ':' e gera ids já válidos em url(#…) e em seletores. A chamada percorre a string a cada render sem efeito e sugere uma restrição que não existe mais.

**Correção necessária (passo a passo, linha a linha)**

Linha 25: ANTES `const id = useId().replaceAll(':', '');`; DEPOIS `const id = useId();`. Fazer o mesmo em src/features/gradebook/performance/performance-analytics-charts-v6.tsx:143 (`const gradient = useId().replaceAll(':', '');` → `const gradient = useId();`). Não há outros usos (Grep de "replaceAll(':'" em src). Para validar, abrir o boletim com Selo Brilhante e o gráfico de desempenho e conferir que gradiente e recorte continuam renderizando; depois rodar `npm run verify`.

**Ganho**

Limpeza pequena: remove código sem efeito e um falso indício de restrição.

**Risco / cuidados da correção**

Nulo enquanto o React for ≥19.2, garantido pelo ^19.2.8 do package.json.

<details><summary>Notas da verificação</summary>

Verificador: Verificado. A versão instalada é react/react-dom 19.2.8, e o package.json exige ^19.2.8. O useId do React 19.2 gera ids no formato `_r_N_` no cliente e `_R_..._` no servidor (react-dom-client.production.js:5634), sem ':'. O formato com ':' (":r0:") era do React 18. Não há identifierPrefix customizado no projeto (Grep sem resultados em src/ e workers/), então `replaceAll(':', '')` em brilliant-seal-badge-v1.tsx:25 e em performance-analytics-charts-v6.tsx:143 não tem efeito. É código morto de compatibilidade (C3), com remoção trivial e segura. Severidade baixa adequada.

</details>

---
