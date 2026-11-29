# Bugs e lógica

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 126 achados — CRÍTICA: 0 · ALTA: 2 · MÉDIA: 48 · BAIXA: 73 · INFO: 3

Parte 2 de 2.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [BUG-064](02-bugs-e-logica-parte-2.md#bug-064--baixa--texto-que-o-excel-converte-em-número-data-hora-notação-científica-vira-valor-em-vez-de-não-suportado) | BAIXA | Texto que o Excel converte em número (data, hora, notação científica) vira #VALOR! em vez de 'não suportado' | [`server/gradebook/onedrive-sync/links/recalc/values-v1.ts:104-112`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/values-v1.ts#L104-L112) |
| [BUG-065](02-bugs-e-logica-parte-2.md#bug-065--baixa--busca-de-conta-por-e-mail-duplicada-entre-grupos-e-acessos-em-grupos-um-400-do-graph-vira-503-em-vez-de-cair-no-filtro-por-mail) | BAIXA | Busca de conta por e-mail duplicada entre Grupos e Acessos: em Grupos, um 400 do Graph vira 503 em vez de cair no filtro por `mail` | [`server/platform/groups/groups-graph-v1.ts:146-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-graph-v1.ts#L146-L162) |
| [BUG-066](02-bugs-e-logica-parte-2.md#bug-066--baixa--falhas-da-rota-da-conciliação-são-engolidas-sem-nenhum-log-no-servidor) | BAIXA | Falhas da rota da Conciliação são engolidas sem nenhum log no servidor | [`server/student-identity/reconciliation/http-v1.ts:244-250`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L244-L250) |
| [BUG-067](02-bugs-e-logica-parte-2.md#bug-067--baixa--detalhe-da-conciliação-candidatos-casam-turma-nula-com-aluno-sem-turma-repetem-alunos-e-carregam-o-domínio-inteiro) | BAIXA | Detalhe da Conciliação: candidatos casam turma nula com aluno sem turma, repetem alunos e carregam o domínio inteiro | [`server/student-identity/reconciliation/queries-v1.ts:215-256`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L215-L256) |
| [BUG-068](02-bugs-e-logica-parte-2.md#bug-068--baixa--coordenador-de-gravação-de-fotos-engole-falhas-de-upload-commit-publicação-e-limpeza-sem-registrar-nada) | BAIXA | Coordenador de gravação de fotos engole falhas de upload, commit, publicação e limpeza sem registrar nada | [`server/student-photos/write-coordinator-v1.ts:153-247`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/write-coordinator-v1.ts#L153-L247) |
| [BUG-069](02-bugs-e-logica-parte-2.md#bug-069--baixa--portal-usa-o-máximo-próprio-da-prova-paralela-quando-existir-motor-e-bn-usam-sempre-av1av2-comentário-diz-o-contrário-do-código) | BAIXA | Portal usa o máximo próprio da prova paralela quando existir; motor e BN usam sempre AV1+AV2 (comentário diz o contrário do código) | [`server/student-portal/academic/academic-reader-v1.ts:426-435`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L426-L435) |
| [BUG-070](02-bugs-e-logica-parte-2.md#bug-070--baixa--population-start-valida-o-número-de-campos-da-escola-com-7-a-9-fixos-divergindo-da-regra-canônica-7-a-13-do-policy-service) | BAIXA | population-start valida o número de campos da escola com '7 a 9' fixos, divergindo da regra canônica (7 a 13) do policy-service | [`server/student-portal/admin/population-v1.ts:88-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/population-v1.ts#L88-L100) |
| [BUG-071](02-bugs-e-logica-parte-2.md#bug-071--baixa--sessions-read-v2-conta-só-alunos-matriculados-mas-encerrar-sessões-da-turma-revoga-também-as-sessões-de-alunos-assistido-status-2-da-turma-o-total-da-confirmação-fica-menor-que-o-efeito-real-e-o-comentário-afirma-uma-equivalência-falsa) | BAIXA | sessions-read-v2 conta só alunos matriculados, mas 'Encerrar sessões da turma' revoga também as sessões de alunos 'assistido' (status 2) da turma: o total da confirmação fica menor que o efeito real, e o comentário afirma uma equivalência falsa | [`server/student-portal/admin/sessions-read-v2.ts:24-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/sessions-read-v2.ts#L24-L37) |
| [BUG-072](02-bugs-e-logica-parte-2.md#bug-072--baixa--frequência-horário-e-ocorrências-devolvem-429-também-quando-o-limitador-está-indisponível-e-nunca-enviam-retry-after-esqueleto-de-rota-triplicado) | BAIXA | Frequência, Horário e Ocorrências devolvem 429 também quando o limitador está indisponível e nunca enviam Retry-After; esqueleto de rota triplicado | [`server/student-portal/composition/frequency-v2.ts:196-200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L196-L200) |
| [BUG-073](02-bugs-e-logica-parte-2.md#bug-073--baixa--frequência-horário-e-ocorrências-devolvem-429-quando-falta-o-binding-de-rate-limit-sem-retry-after-e-com-estado-errado) | BAIXA | Frequência, Horário e Ocorrências devolvem 429 quando falta o binding de rate limit, sem Retry-After e com estado errado | [`server/student-portal/composition/frequency-v2.ts:196-200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L196-L200) |
| [BUG-074](02-bugs-e-logica-parte-2.md#bug-074--baixa--janela-de-leitura-do-onedrive-trata-como-letivo-um-dia-legado-no-dia-da-semana-errado-que-o-portal-não-conta) | BAIXA | Janela de leitura do OneDrive trata como letivo um dia legado no dia da semana errado, que o Portal não conta | [`server/student-portal/composition/poll-window-v1.ts:85-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/poll-window-v1.ts#L85-L93) |
| [BUG-075](02-bugs-e-logica-parte-2.md#bug-075--baixa--outbox-ao-vivo-sem-limite-de-tentativas-nem-descarte-um-evento-rejeitado-é-retentado-para-sempre-e-linhas-não-entregues-nunca-são-apagadas) | BAIXA | Outbox ao vivo sem limite de tentativas nem descarte: um evento rejeitado é retentado para sempre e linhas não entregues nunca são apagadas | [`server/student-portal/live/live-outbox-v1.ts:62-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-outbox-v1.ts#L62-L125) |
| [BUG-076](02-bugs-e-logica-parte-2.md#bug-076--baixa--uma-única-linha-com-código-de-diagnóstico-desconhecido-derruba-toda-a-listagem-da-auditoria-o-texto-de-reserva-para-códigos-antigos-é-inalcançável) | BAIXA | Uma única linha com código de diagnóstico desconhecido derruba toda a listagem da Auditoria; o texto de reserva para códigos antigos é inalcançável | [`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:158-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L158-L249) |
| [BUG-077](02-bugs-e-logica-parte-2.md#bug-077--baixa--busca-por-nome-aceita-caractere-nul-e-o-postgresql-responde-com-erro-503-unavailable-em-vez-de-pedido-inválido) | BAIXA | Busca por nome aceita caractere NUL e o PostgreSQL responde com erro (503 'unavailable') em vez de pedido inválido | [`shared/student-portal-contracts/admin-read-v2.ts:70-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-read-v2.ts#L70-L116) |
| [BUG-078](02-bugs-e-logica-parte-2.md#bug-078--baixa--endereço-antigo-da-conciliação-restaurado-da-conta-não-é-migrado-a-migração-roda-antes-da-restauração) | BAIXA | Endereço antigo da Conciliação restaurado da conta não é migrado: a migração roda antes da restauração | [`src/App.tsx:63-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L63-L88) |
| [BUG-079](02-bugs-e-logica-parte-2.md#bug-079--baixa--endereço-não-permitido-é-corrigido-num-efeito-do-pai-a-página-proibida-monta-e-dispara-leituras-antes-do-redirecionamento) | BAIXA | Endereço não permitido é corrigido num efeito do pai: a página proibida monta e dispara leituras antes do redirecionamento | [`src/App.tsx:419-428`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L419-L428) |
| [BUG-080](02-bugs-e-logica-parte-2.md#bug-080--baixa--menu-de-perfil-chama-de-administrador-qualquer-pessoa-que-entra-no-centro-inclusive-quem-só-tem-área-delegada-1513) | BAIXA | Menu de perfil chama de "Administrador" qualquer pessoa que entra no Centro, inclusive quem só tem área delegada (#1513) | [`src/App.tsx:442-473`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L442-L473) |
| [BUG-081](02-bugs-e-logica-parte-2.md#bug-081--baixa--telas-do-adm-mostram-datas-no-fuso-do-computador-conselho-desempenho-coletor-prazo-do-relatório-conciliação-enquanto-o-pdf-e-o-portal-usam-o-fuso-da-escola) | BAIXA | Telas do ADM mostram datas no fuso do computador (Conselho, Desempenho, Coletor, prazo do relatório, Conciliação) enquanto o PDF e o Portal usam o fuso da escola | [`src/features/gradebook/council/relational-council-page-v3.tsx:816-853`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L816-L853) |
| [BUG-082](02-bugs-e-logica-parte-2.md#bug-082--baixa--auditoria-valores-de-soma-exibidos-com-ruído-de-ponto-flutuante-ex-33000000000000003) | BAIXA | Auditoria: valores de soma exibidos com ruído de ponto flutuante (ex.: '3.3000000000000003') | [`src/features/gradebook/import/audit-rules-v1.ts:340-402`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/audit-rules-v1.ts#L340-L402) |
| [BUG-083](02-bugs-e-logica-parte-2.md#bug-083--baixa--horários-do-painel-de-frequência-saem-no-fuso-do-computador-não-no-fuso-da-escola) | BAIXA | Horários do painel de Frequência saem no fuso do computador, não no fuso da escola | [`src/features/gradebook/import/frequency-panel-v2.tsx:117-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/frequency-panel-v2.tsx#L117-L118) |
| [BUG-084](02-bugs-e-logica-parte-2.md#bug-084--baixa--importação-manual-lê-inteiro-na-memória-um-arquivo-de-qualquer-tamanho-antes-de-recusá-lo) | BAIXA | Importação manual lê inteiro na memória um arquivo de qualquer tamanho antes de recusá-lo | [`src/features/gradebook/import/import-batch.ts:353-376`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L353-L376) |
| [BUG-085](02-bugs-e-logica-parte-2.md#bug-085--baixa--post-da-auditoria-sem-prazo-pode-prender-a-faixa-de-gravação-do-lote-se-a-conexão-parar) | BAIXA | POST da Auditoria sem prazo pode prender a faixa de gravação do lote se a conexão parar | [`src/features/gradebook/import/import-diagnostics-client-v1.ts:20-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-client-v1.ts#L20-L29) |
| [BUG-086](02-bugs-e-logica-parte-2.md#bug-086--baixa--relação-com-turma-repetida-ou-textos-acima-dos-limites-do-transporte-falha-com-mensagem-genérica) | BAIXA | Relação com turma repetida ou textos acima dos limites do transporte falha com mensagem genérica | [`src/features/gradebook/import/master-relation-v9.ts:123-141`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/master-relation-v9.ts#L123-L141) |
| [BUG-087](02-bugs-e-logica-parte-2.md#bug-087--baixa--regra-10-nota-sem-aluno-roda-na-aba-vg-com-o-layout-de-trimestre-e-só-no-caminho-de-leitura-completo-o-mesmo-arquivo-gera-avisos-diferentes-em-xlsb-e-xlsx) | BAIXA | Regra 10 ('nota sem aluno') roda na aba VG com o layout de trimestre e só no caminho de leitura completo: o mesmo arquivo gera avisos diferentes em .xlsb e .xlsx | [`src/features/gradebook/import/spreadsheet-recognizer.ts:701-735`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L701-L735) |
| [BUG-088](02-bugs-e-logica-parte-2.md#bug-088--baixa--isstudentreportworkbookv1-é-um-detector-que-pode-lançar-coluna-repetida-na-importação-de-planilhas-de-notas) | BAIXA | isStudentReportWorkbookV1 é um detector que pode lançar 'Coluna repetida' na importação de planilhas de notas | [`src/features/gradebook/import/student-report-reader-v1.ts:100-106`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-reader-v1.ts#L100-L106) |
| [BUG-089](02-bugs-e-logica-parte-2.md#bug-089--baixa--canonicalbuildms-sai-sempre-nulo-para-planilhas-bloqueadas-o-return-do-catch-é-avaliado-antes-do-finally) | BAIXA | canonicalBuildMs sai sempre nulo para planilhas bloqueadas: o return do catch é avaliado antes do finally | [`src/features/gradebook/import/use-import-batch.ts:194-210`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L194-L210) |
| [BUG-090](02-bugs-e-logica-parte-2.md#bug-090--baixa--cliente-da-sincronização-onedrive-transforma-cancelamento-durante-a-leitura-do-corpo-em-unavailable-e-a-tela-aplica-o-resultado-obsoleto) | BAIXA | Cliente da sincronização OneDrive transforma cancelamento durante a leitura do corpo em 'unavailable' e a tela aplica o resultado obsoleto | [`src/features/gradebook/onedrive-sync/onedrive-sync-client-v1.ts:32-44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-client-v1.ts#L32-L44) |
| [BUG-091](02-bugs-e-logica-parte-2.md#bug-091--baixa--o-seletor-de-fonte-ou-vínculo-fecha-mesmo-quando-o-comando-falha-e-a-prévia-já-feita-se-perde) | BAIXA | O seletor de fonte ou vínculo fecha mesmo quando o comando falha, e a prévia já feita se perde | [`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:626-635`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L626-L635) |
| [BUG-092](02-bugs-e-logica-parte-2.md#bug-092--baixa--no-pdf-do-professor-uma-variação-negativa-menor-que-01-pp-sai-como-01-pp-u2212-fora-da-fonte-helvetica) | BAIXA | No PDF do professor, uma variação negativa menor que 0,1 p.p. sai como "?<0,1 p.p." (U+2212 fora da fonte Helvetica) | [`src/features/gradebook/performance/analytics-format-v6.ts:7-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/analytics-format-v6.ts#L7-L15) |
| [BUG-093](02-bugs-e-logica-parte-2.md#bug-093--baixa--a-quebra-de-linha-do-pdf-do-professor-corta-palavras-no-meio-nomes-instrumentos-componentes) | BAIXA | A quebra de linha do PDF do professor corta palavras no meio (nomes, instrumentos, componentes) | [`src/features/gradebook/performance/performance-analytics-pdf-v6.ts:41-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-pdf-v6.ts#L41-L58) |
| [BUG-094](02-bugs-e-logica-parte-2.md#bug-094--baixa--horário-da-leitura-na-tela-usa-o-fuso-do-aparelho-enquanto-o-pdf-usa-o-fuso-da-escola) | BAIXA | Horário da leitura na tela usa o fuso do aparelho, enquanto o PDF usa o fuso da escola | [`src/features/gradebook/performance/performance-analytics-workspace-v6.tsx:441-443`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-workspace-v6.tsx#L441-L443) |
| [BUG-095](02-bugs-e-logica-parte-2.md#bug-095--baixa--onde-olhar-primeiro-mostra-o-mesmo-componente-como-melhor-e-menor-resultado-quando-há-um-só-resultado-ou-todos-empatam) | BAIXA | 'Onde olhar primeiro' mostra o mesmo componente como 'Melhor' e 'Menor' resultado quando há um só resultado ou todos empatam | [`src/features/gradebook/performance/performance-student-learning-v1.tsx:97-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-student-learning-v1.tsx#L97-L140) |
| [BUG-096](02-bugs-e-logica-parte-2.md#bug-096--baixa--media-queries-de-desempenho-anuladas-por-regras-posteriores-o-3º-cartão-do-resumo-ganha-borda-direita-dupla-no-desktop) | BAIXA | Media queries de Desempenho anuladas por regras posteriores; o 3º cartão do resumo ganha borda direita dupla no desktop | [`src/features/gradebook/performance/performance-v2.css:403-808`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L403-L808) |
| [BUG-097](02-bugs-e-logica-parte-2.md#bug-097--baixa--falha-da-releitura-automática-dos-nomes-de-avaliação-aparece-como-não-foi-possível-salvar-e-o-botão-tentar-novamente-não-faz-nada) | BAIXA | Falha da releitura automática dos nomes de avaliação aparece como 'Não foi possível salvar' e o botão 'Tentar novamente' não faz nada | [`src/features/gradebook/settings/assessment-names-editor-v1.ts:59-92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/assessment-names-editor-v1.ts#L59-L92) |
| [BUG-098](02-bugs-e-logica-parte-2.md#bug-098--baixa--ajustar-avatar-recodifica-e-valida-um-retrato-que-será-descartado-e-mostra-controles-do-retrato-sem-efeito) | BAIXA | 'Ajustar avatar' recodifica e valida um retrato que será descartado e mostra controles do retrato sem efeito | [`src/features/student-photos/student-photo-panel-v1.tsx:243-267`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-panel-v1.tsx#L243-L267) |
| [BUG-099](02-bugs-e-logica-parte-2.md#bug-099--baixa--por-que-está-sem-turma-diz-tem-1-matrículas-e-usa-o-próprio-texto-como-key-pode-repetir-com-homônimos-na-mesma-turma) | BAIXA | 'Por que está sem turma' diz 'Tem 1 matrículas' e usa o próprio texto como key (pode repetir com homônimos na mesma turma) | [`src/features/student-portal-admin/accounts/record-origin-v1.tsx:22-107`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/record-origin-v1.tsx#L22-L107) |
| [BUG-100](02-bugs-e-logica-parte-2.md#bug-100--baixa--datas-da-conciliação-formatadas-no-fuso-do-navegador-fora-do-fuso-oficial-da-escola) | BAIXA | Datas da Conciliação formatadas no fuso do navegador, fora do fuso oficial da escola | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:50-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L50-L53) |
| [BUG-101](02-bugs-e-logica-parte-2.md#bug-101--baixa--avatar-de-políticas-personalizadas-usa-a-chave-composta-da-linha-em-vez-do-accountid-foto-nunca-carrega) | BAIXA | Avatar de 'Políticas personalizadas' usa a chave composta da linha em vez do accountId: foto nunca carrega | [`src/features/student-portal-admin/settings/customized-settings-v1.tsx:144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/customized-settings-v1.tsx#L144) |
| [BUG-102](02-bugs-e-logica-parte-2.md#bug-102--baixa--validade-da-prévia-rotulada-são-paulo-embora-formatada-no-fuso-americabahia) | BAIXA | Validade da prévia rotulada '(São Paulo)' embora formatada no fuso America/Bahia | [`src/features/student-portal-admin/settings/link-closure-v1.tsx:169-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/link-closure-v1.tsx#L169-L172) |
| [BUG-103](02-bugs-e-logica-parte-2.md#bug-103--baixa--rascunhos-do-calendário-escolar-e-dos-horários-não-registram-a-guarda-de-navegação-saem-sem-aviso-ao-trocar-de-área-ou-recarregar) | BAIXA | Rascunhos do calendário escolar e dos horários não registram a guarda de navegação: saem sem aviso ao trocar de área ou recarregar | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:497-506`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L497-L506) |
| [BUG-104](02-bugs-e-logica-parte-2.md#bug-104--baixa--desfazer-alterações-do-calendário-apaga-o-calendário-oficial-pré-carregado-quando-nada-foi-salvo-o-editor-de-horários-evita-isso) | BAIXA | "Desfazer alterações" do calendário apaga o calendário oficial pré-carregado quando nada foi salvo (o editor de horários evita isso) | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:896-907`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L896-L907) |
| [BUG-105](02-bugs-e-logica-parte-2.md#bug-105--baixa--catálogo-de-turmas-do-painel-ignora-o-fetch-com-autorização-sessão-expirada-401-aparece-como-acesso-indisponível-em-vez-de-abrir-o-login) | BAIXA | Catálogo de turmas do Painel ignora o fetch com autorização: sessão expirada (401) aparece como 'acesso indisponível' em vez de abrir o login | [`src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx:87-108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx#L87-L108) |
| [BUG-106](02-bugs-e-logica-parte-2.md#bug-106--baixa--ouvinte-de-permissionstatus-é-registrado-depois-da-desmontagem-e-nunca-removido) | BAIXA | Ouvinte de PermissionStatus é registrado depois da desmontagem e nunca removido | [`src/features/student-portal/auth/qr-reader-v1.tsx:348-363`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/qr-reader-v1.tsx#L348-L363) |
| [BUG-107](02-bugs-e-logica-parte-2.md#bug-107--baixa--animações-da-lista-do-boletim-anulam-o-retorno-de-toque-e-de-hover-das-linhas-e-das-setas) | BAIXA | Animações da lista do Boletim anulam o retorno de toque e de hover das linhas e das setas | [`src/features/student-portal/workspace/student-workspace-v1.css:144-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L144-L216) |
| [BUG-108](02-bugs-e-logica-parte-2.md#bug-108--baixa--esmaecimento-das-bordas-dos-cartões-de-período-nunca-aparece-quando-há-rolagem-para-os-dois-lados) | BAIXA | Esmaecimento das bordas dos cartões de período nunca aparece quando há rolagem para os dois lados | [`src/features/student-portal/workspace/student-workspace-v1.css:1537-1558`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1537-L1558) |
| [BUG-109](02-bugs-e-logica-parte-2.md#bug-109--baixa--disciplina-sem-nenhum-período-aparece-na-barra-de-disciplinas-e-abre-uma-página-vazia) | BAIXA | Disciplina sem nenhum período aparece na barra de disciplinas e abre uma página vazia | [`src/features/student-portal/workspace/student-workspace-v1.tsx:1856-1860`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1856-L1860) |
| [BUG-110](02-bugs-e-logica-parte-2.md#bug-110--baixa--contador-da-auditoria-na-lateral-faz-duas-leituras-idênticas-na-primeira-abertura-e-relê-a-cada-troca-de-seção-sem-intervalo-mínimo) | BAIXA | Contador da Auditoria na lateral faz duas leituras idênticas na primeira abertura e relê a cada troca de seção, sem intervalo mínimo | [`src/platform/audit-pending-v1.ts:61-101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L61-L101) |
| [BUG-111](02-bugs-e-logica-parte-2.md#bug-111--baixa--formatdate-do-centro-usa-o-fuso-do-dispositivo-e-a-saúde-usa-o-fuso-da-escola) | BAIXA | formatDate do Centro usa o fuso do dispositivo, e a Saúde usa o fuso da escola | [`src/platform/presentation.tsx:64-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/presentation.tsx#L64-L68) |
| [BUG-112](02-bugs-e-logica-parte-2.md#bug-112--baixa--leitura-cancelada-por-navegação-consome-a-janela-de-30-s-e-deixa-a-contagem-da-conciliação-desatualizada-ou-ausente) | BAIXA | Leitura cancelada por navegação consome a janela de 30 s e deixa a contagem da Conciliação desatualizada ou ausente | [`src/platform/reconciliation-pending-v1.ts:53-99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/reconciliation-pending-v1.ts#L53-L99) |
| [BUG-113](02-bugs-e-logica-parte-2.md#bug-113--baixa--ctrlcmdclique-abrir-em-nova-aba-nas-abas-de-seção-fica-bloqueado-com-edição-aberta-ao-contrário-da-regra-global) | BAIXA | Ctrl/Cmd+clique (abrir em nova aba) nas abas de seção fica bloqueado com edição aberta, ao contrário da regra global | [`src/platform/section-links-v1.tsx:79-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/section-links-v1.tsx#L79-L81) |
| [BUG-114](02-bugs-e-logica-parte-2.md#bug-114--baixa--estado-geral-crítico-por-ip-vencido-não-tem-indicador-correspondente-e-o-painel-recalcula-regras-do-servidor) | BAIXA | Estado geral 'Crítico' por IP vencido não tem indicador correspondente, e o painel recalcula regras do servidor | [`src/platform/system-health-page-v1.tsx:419-434`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L419-L434) |
| [BUG-115](02-bugs-e-logica-parte-2.md#bug-115--baixa--recusa-de-avançar-do-navegador-com-rascunho-chama-historyforward-de-novo-avança-mais-ainda-pergunta-de-novo-e-sobrescreve-entradas) | BAIXA | Recusa de 'Avançar' do navegador com rascunho chama history.forward() de novo: avança mais ainda, pergunta de novo e sobrescreve entradas | [`src/shared/forms/draft-navigation-v1.ts:69-95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L69-L95) |
| [BUG-116](02-bugs-e-logica-parte-2.md#bug-116--baixa--o-próprio-salvamento-do-formulário-dispara-há-atualizações-a-conferir-revise-os-dados-antes-de-salvar-na-mesma-aba) | BAIXA | O próprio salvamento do formulário dispara 'Há atualizações a conferir… revise os dados antes de salvar' na mesma aba | [`src/shared/forms/draft-navigation-v1.ts:125-135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L125-L135) |
| [BUG-117](02-bugs-e-logica-parte-2.md#bug-117--baixa--duas-listas-de-regex-diferentes-para-módulo-ausente-css-ausente-após-deploy-mostra-a-mensagem-de-recarregar-mas-nunca-recarrega-sozinho) | BAIXA | Duas listas de regex diferentes para 'módulo ausente': CSS ausente após deploy mostra a mensagem de recarregar, mas nunca recarrega sozinho | [`src/shared/live-data/route-load-failure-v1.ts:4-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/route-load-failure-v1.ts#L4-L42) |
| [BUG-118](02-bugs-e-logica-parte-2.md#bug-118--baixa--preferência-de-visão-marcada-como-já-salva-na-conta-antes-do-put-falha-ou-resposta-não-ok-nunca-é-reenviada) | BAIXA | Preferência de visão marcada como 'já salva na conta' antes do PUT; falha ou resposta não-OK nunca é reenviada | [`src/shared/ui/session-view-v1.ts:52-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/session-view-v1.ts#L52-L89) |
| [BUG-119](02-bugs-e-logica-parte-2.md#bug-119--baixa--relógio-do-preview-aceita-data-inválida-data2026-13-01-e-transforma-todo-date-em-invalid-date) | BAIXA | Relógio do preview aceita data inválida (?data=2026-13-01) e transforma todo Date em Invalid Date | [`src/student-portal/preview-clock-v1.ts:7-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/preview-clock-v1.ts#L7-L15) |
| [BUG-120](02-bugs-e-logica-parte-2.md#bug-120--baixa--simulador-de-toque-do-preview-quebra-no-safarifirefox-de-desktop-e-deixa-a-seleção-de-texto-travada) | BAIXA | Simulador de toque do preview quebra no Safari/Firefox de desktop e deixa a seleção de texto travada | [`src/student-portal/preview-mouse-swipe-v1.ts:12-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/preview-mouse-swipe-v1.ts#L12-L28) |
| [BUG-121](02-bugs-e-logica-parte-2.md#bug-121--baixa--css-global-fora-de-layer-anula-os-utilitários-tailwind-dos-mesmos-elementos-min-h-svh-vira-100vh-borda-do-login-ignorada) | BAIXA | CSS global fora de @layer anula os utilitários Tailwind dos mesmos elementos (min-h-svh vira 100vh; borda do login ignorada) | [`src/styles.css:110-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L110-L122) |
| [BUG-122](02-bugs-e-logica-parte-2.md#bug-122--baixa--teste-de-webhook-da-prévia-informa-recusado-quando-só-a-exclusão-falhou-e-deixa-assinatura-órfã-por-1-hora) | BAIXA | Teste de webhook da prévia informa 'recusado' quando só a exclusão falhou e deixa assinatura órfã por 1 hora | [`workers/notas-onedrive-sync/index.ts:226-240`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L226-L240) |
| [BUG-123](02-bugs-e-logica-parte-2.md#bug-123--baixa--erros-do-painel-do-onedrive-pastas-prévia-status-comandos-viram-unavailable-sem-log-em-nenhum-dos-dois-lados) | BAIXA | Erros do painel do OneDrive (pastas, prévia, status, comandos) viram 'unavailable' sem log em nenhum dos dois lados | [`workers/notas-onedrive-sync/index.ts:337-339`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L337-L339) |
| [BUG-124](02-bugs-e-logica-parte-2.md#bug-124--info--o-limite-de-tamanho-do-valor-de-preferência-diverge-entre-o-contrato-2048-caracteres-utf-16-e-o-check-do-banco-4096-bytes-do-texto-jsonb) | INFO | O limite de tamanho do valor de preferência diverge entre o contrato (2048 caracteres UTF-16) e o CHECK do banco (4096 bytes do texto jsonb) | [`server/gradebook/application/settings/view-preferences-v1.ts:54-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/view-preferences-v1.ts#L54-L62) |
| [BUG-125](02-bugs-e-logica-parte-2.md#bug-125--info--leituras-de-frequência-status-monthly-summary-são-contadas-na-cota-de-escrita-do-centro) | INFO | Leituras de Frequência ('status', 'monthly-summary') são contadas na cota de escrita do Centro | [`server/http/admin-rate-limit-v1.ts:58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L58) |
| [BUG-126](02-bugs-e-logica-parte-2.md#bug-126--info--termclosingsummaryv1-não-valida-que-o-modo-da-mensagem-bate-com-mode-ao-contrário-de-termclosingv1) | INFO | termClosingSummaryV1 não valida que o modo da mensagem bate com 'mode', ao contrário de termClosingV1 | [`shared/student-portal-contracts/term-closing-v1.ts:73-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/term-closing-v1.ts#L73-L82) |

## Achados

### BUG-064 · BAIXA · Texto que o Excel converte em número (data, hora, notação científica) vira #VALOR! em vez de 'não suportado'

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

### BUG-065 · BAIXA · Busca de conta por e-mail duplicada entre Grupos e Acessos: em Grupos, um 400 do Graph vira 503 em vez de cair no filtro por `mail`

| Campo | Valor |
|---|---|
| Local | [`server/platform/groups/groups-graph-v1.ts:146-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-graph-v1.ts#L146-L162) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C15 |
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

<details><summary>Notas da verificação</summary>

Verificador: A duplicação e a divergência existem, mas a descrição exagera em um ponto e a severidade é alta demais. Para texto com `$` (ou `/`, `?`, `#`, `%`, `\`), Acessos NÃO encontra a conta: `UNSAFE_LOOKUP_V1` (access-http-v1.ts:66 e 70) devolve null sem chamar o Graph, e a resposta é 404 'account-not-found'. Só no caso de um 400 do Graph para um texto sem esses caracteres (o apóstrofo é o exemplo plausível) Acessos cai no filtro por `mail` enquanto Grupos responde 503. O efeito real em Grupos é responder 'indisponível, tente de novo' (em vez de 'pessoa não encontrada' ou de buscar pelo e-mail) para endereços incomuns, que são raros na escola. Por isso a severidade passa para baixa. A correção proposta continua válida, com o helper no módulo de Graph de usuários já existente, sem camada nova.

</details>

---

### BUG-066 · BAIXA · Falhas da rota da Conciliação são engolidas sem nenhum log no servidor

| Campo | Valor |
|---|---|
| Local | [`server/student-identity/reconciliation/http-v1.ts:244-250`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L244-L250) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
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

### BUG-067 · BAIXA · Detalhe da Conciliação: candidatos casam turma nula com aluno sem turma, repetem alunos e carregam o domínio inteiro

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

### BUG-068 · BAIXA · Coordenador de gravação de fotos engole falhas de upload, commit, publicação e limpeza sem registrar nada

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

### BUG-069 · BAIXA · Portal usa o máximo próprio da prova paralela quando existir; motor e BN usam sempre AV1+AV2 (comentário diz o contrário do código)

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

### BUG-070 · BAIXA · population-start valida o número de campos da escola com '7 a 9' fixos, divergindo da regra canônica (7 a 13) do policy-service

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

### BUG-071 · BAIXA · sessions-read-v2 conta só alunos matriculados, mas 'Encerrar sessões da turma' revoga também as sessões de alunos 'assistido' (status 2) da turma: o total da confirmação fica menor que o efeito real, e o comentário afirma uma equivalência falsa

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

### BUG-072 · BAIXA · Frequência, Horário e Ocorrências devolvem 429 também quando o limitador está indisponível e nunca enviam Retry-After; esqueleto de rota triplicado

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/composition/frequency-v2.ts:196-200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L196-L200) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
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

---

### BUG-073 · BAIXA · Frequência, Horário e Ocorrências devolvem 429 quando falta o binding de rate limit, sem Retry-After e com estado errado

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/composition/frequency-v2.ts:196-200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L196-L200) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X4 |
| Outros locais | [`server/student-portal/composition/schedule-v1.ts:152-156`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/schedule-v1.ts#L152-L156)<br>[`server/student-portal/composition/incidents-v1.ts:149-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/incidents-v1.ts#L149-L153)<br>[`server/student-portal/observability/operation-burst-v1.ts:103-117`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/operation-burst-v1.ts#L103-L117) |

**Evidência**

`````ts
frequency-v2.ts:196-200: `return error instanceof PortalRateLimitErrorV1 ? fail('unavailable', 429) : fail('unavailable', 503);`. O mesmo aparece em schedule-v1.ts:353-356 e incidents-v1.ts:149-153. PortalRateLimitErrorV1 tem dois estados (operation-burst-v1.ts:9-14): 'rate-limited' e 'unavailable' (binding ausente ou resposta inválida). Isso contradiz docs/student-portal/SECURITY_1249.md: 'Binding ausente, erro ou resposta inválida: 503/unavailable, nunca 429 fictício' e 'Excedente: HTTP429 e Retry-After60'. As outras rotas usam portalRateLimitResponseV1 (operation-burst-v1.ts:103-117), que separa os dois casos e envia o header.
`````

**Problema**

Com binding ausente ou falha do limitador, as três abas respondem 429 (sugere 'espere e tente') em vez de 503. Quando o limite é de fato excedido, respondem 'unavailable' sem Retry-After. O contrato documentado fica divergente entre as rotas do mesmo Portal.

**Correção necessária (passo a passo, linha a linha)**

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
Locais: frequency-v2.ts:196-200, schedule-v1.ts:353-356 e incidents-v1.ts:149-153. Os clientes (src/features/student-portal/frequency/client-v2.ts:81, schedule/client-v1.ts, incidents/client-v1.ts) tratam qualquer resposta !ok como indisponível, então nada muda no front. Testes: em cada teste de rota, um caso 'binding ausente → 503' e outro 'limiter success:false → 429 com Retry-After: 60'.

**Ganho**

Respostas coerentes com SECURITY_1249 e com as demais rotas do Portal, e diagnóstico correto de falha de configuração (503) separado de excesso de uso (429).

**Risco / cuidados da correção**

Baixo.

---

### BUG-074 · BAIXA · Janela de leitura do OneDrive trata como letivo um dia legado no dia da semana errado, que o Portal não conta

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

### BUG-075 · BAIXA · Outbox ao vivo sem limite de tentativas nem descarte: um evento rejeitado é retentado para sempre e linhas não entregues nunca são apagadas

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/live/live-outbox-v1.ts:62-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-outbox-v1.ts#L62-L125) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`migrations/student-portal/0011_live_event_outbox_v1.sql:5-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0011_live_event_outbox_v1.sql#L5-L30)<br>[`shared/student-portal-contracts/live-v1.ts:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/live-v1.ts#L28)<br>[`server/student-portal/live/live-outbox-v1.ts:197-201`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-outbox-v1.ts#L197-L201) |

**Evidência**

`````ts
A limpeza só apaga linhas entregues, em live-outbox-v1.ts:66: `WHERE delivered_at<statement_timestamp()-interval '7 days'`. A falha só adia, em live-outbox-v1.ts:120-121: `next_attempt_at=statement_timestamp()+ make_interval(secs=>LEAST(300,power(2,LEAST(attempts,8))::integer))`, sem teto de `attempts`; a migration 0011 tem só `CHECK (attempts >= 0)`. O esquema da linha aceita no máximo 1000 alunos, em live-outbox-v1.ts:20 `student_ids: z.array(...).max(1000)` (e livePublishEventV1 `.max(1000)`), mas a coluna é `student_ids integer[]` sem limite (0011) e `record_gradebook_change_v1` (0006) aceita qualquer cardinalidade. Snapshot: 117251 updates para 9714 inserts (cerca de 12 UPDATEs por evento, quando uma entrega limpa custa 2), o que indica reivindicações repetidas.
`````

**Problema**

Qualquer linha que falhe de forma permanente vira um evento envenenado: mais de 1000 student_ids, uma versão fora do contrato ou um erro determinístico no DO. Ela é reivindicada a cada ~5 min indefinidamente. Cada vez, a drenagem lança erro, registra `outcome: 'unavailable'` (linhas 199-200 e 206-218) e incrementa `live_retrying` no painel. A linha nunca é removida, porque a retenção só considera `delivered_at`. A migration 0017 já reconhece que avisos antigos não precisam ser reenviados ("every new security connection reauthorizes"), então guardar pendências velhas não tem valor.

**Correção necessária (passo a passo, linha a linha)**

1) live-outbox-v1.ts:62-71, inclua pendências velhas na retenção. ANTES: `WHERE delivered_at<statement_timestamp()-interval '7 days'`. DEPOIS: `WHERE (delivered_at<statement_timestamp()-interval '7 days') OR (delivered_at IS NULL AND occurred_at<statement_timestamp()-interval '1 day' AND (lease_until IS NULL OR lease_until<statement_timestamp()))`. O índice parcial `student_portal_live_event_pending_v1` já cobre as pendentes; a tabela é pequena. 2) live-outbox-v1.ts:117-125, no UPDATE de `failed`, pare de reagendar depois de N tentativas (por exemplo, 12): `next_attempt_at=CASE WHEN attempts>=12 THEN 'infinity'::timestamptz ELSE statement_timestamp()+make_interval(...) END` (a limpeza do item 1 remove depois). 3) live-outbox-v1.ts:20 e 46-58, alinhe o contrato ao banco sem perder o aviso: quando `student_ids.length > 1000`, publique como difusão (`studentIds: []`, que em `matches()` já significa todos). Isso é seguro para reautorização. Por exemplo: `student_ids: z.array(...).transform((ids) => (ids.length > 1000 ? [] : ids))`. 4) Testes: em tests/student-portal (testes de outbox postgres/workerd existentes), acrescente uma linha com 1001 ids que deve ser entregue como difusão e uma pendência com occurred_at de 2 dias que deve ser apagada pela limpeza. Validação: `npm run verify`. Depois do deploy, acompanhe `live_retrying` no painel de saúde e a razão upd/ins da tabela.

**Ganho**

Tira a possibilidade de laço de retentativa infinito e de linhas órfãs crescendo, e reduz ruído de 'unavailable' na triagem.

**Risco / cuidados da correção**

Baixo: só descarta pendências com mais de 1 dia, que não têm valor para a reautorização, e amplia a difusão no caso raro de mais de 1000 ids.

---

### BUG-076 · BAIXA · Uma única linha com código de diagnóstico desconhecido derruba toda a listagem da Auditoria; o texto de reserva para códigos antigos é inalcançável

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:158-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L158-L249) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

O servidor foi escrito para tolerar códigos fora da lista atual: `gradebookImportDiagnosticTextV1` tem um texto genérico para 'contrato mais antigo ou mais novo', e `auditRecord` faz `String(row.codigo)` e `String(row.campo)`. O validador da resposta no navegador, porém, exige que todo item tenha `code` e `fieldKind` da lista atual, e um único item inválido faz a resposta inteira ser tratada como 'unavailable'. Retirar ou renomear um código em GRADEBOOK_IMPORT_DIAGNOSTIC_CODES_V1, como já aconteceu na história do contrato, ou ter uma linha legada com `campo` NULL (que vira o texto 'null'), torna a Auditoria indisponível até que todas as fotografias com o código antigo sejam regravadas. Além disso, a busca `[code]` em objeto literal devolve funções de Object.prototype para códigos como 'constructor', e o `??` não cai na reserva.

**Correção necessária (passo a passo, linha a linha)**

1) shared/gradebook-contracts/imports/import-diagnostics-v1.ts: na validação da leitura (`isAuditRecord`, linha 216), aceite `code` como texto não vazio até 64 caracteres em vez de exigir a lista atual, e aceite `fieldKind` desconhecido, normalizado para 'file' no servidor. Exemplo: crie `isDiagnosticItem(value, { strictCode })` e chame com `strictCode: true` só na escrita (linha 213). O tipo de `GradebookImportDiagnosticsAuditRecordV1.code` passa a ser `GradebookImportDiagnosticCodeV1 | (string & {})`.
2) shared/gradebook-contracts/imports/import-diagnostic-texts-v1.ts:116-124. ANTES:
  (GRADEBOOK_IMPORT_DIAGNOSTIC_TEXTS_V1 as Readonly<Record<string, ...>>)[code] ?? {...}
DEPOIS:
  Object.hasOwn(GRADEBOOK_IMPORT_DIAGNOSTIC_TEXTS_V1, code)
    ? GRADEBOOK_IMPORT_DIAGNOSTIC_TEXTS_V1[code as GradebookImportDiagnosticCodeV1]
    : { message: 'Problema na planilha.', action: 'Confira a planilha e importe novamente.' }
3) functions/api/gradebook/import-diagnostics.ts:85: troque `String(row.campo)` por `row.campo === null ? 'file' : String(row.campo)`.
4) Teste sintético: listagem com um item de código 'codigo-retirado' deve ser aceita e exibir o texto genérico.
5) Validar: testes do cliente de diagnósticos e `npm run verify`. A mudança toca contrato compartilhado, então registre na issue [BN][CONTRATO].

**Ganho**

A Auditoria continua disponível quando o catálogo de códigos evolui. A reserva de texto passa a funcionar como documentada.

**Risco / cuidados da correção**

Baixo. Afrouxa só a leitura; a escrita continua estrita.

---

### BUG-077 · BAIXA · Busca por nome aceita caractere NUL e o PostgreSQL responde com erro (503 'unavailable') em vez de pedido inválido

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/admin-read-v2.ts:70-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-read-v2.ts#L70-L116) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-078 · BAIXA · Endereço antigo da Conciliação restaurado da conta não é migrado: a migração roda antes da restauração

| Campo | Valor |
|---|---|
| Local | [`src/App.tsx:63-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L63-L88) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-079 · BAIXA · Endereço não permitido é corrigido num efeito do pai: a página proibida monta e dispara leituras antes do redirecionamento

| Campo | Valor |
|---|---|
| Local | [`src/App.tsx:419-428`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L419-L428) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-080 · BAIXA · Menu de perfil chama de "Administrador" qualquer pessoa que entra no Centro, inclusive quem só tem área delegada (#1513)

| Campo | Valor |
|---|---|
| Local | [`src/App.tsx:442-473`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L442-L473) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

Desde a #1513, quem não é ADMINISTRADOR (PROFESSOR, APOIO) recebe 'platform.snapshot.read' quando um administrador lhe abre uma área, e passa a ver o AdminShell. O gatilho do menu (linha 447) e o item de identidade (linha 472) mostram "Administrador" para essa pessoa, independentemente do papel. Isso informa um privilégio que ela não tem. O papel real já chega ao cliente em `identity.roles` (/api/me: functions/[[path]].ts:380 `roles: session.roles`; tipo em platform-identity-v1.ts:9) e não é usado. As iniciais de reserva 'AD' (presentation.tsx:71) partem da mesma suposição.

**Correção necessária (passo a passo, linha a linha)**

1) src/App.tsx, dentro de AdminShell (perto da linha 329): `const isAdministrator = identity.roles?.includes('ADMINISTRADOR') === true;`
2) Linhas 444 e 470: `identity.name || 'Administrador'` → `identity.name || 'Conta institucional'`.
3) Linhas 446-448: troque o span fixo por `{isAdministrator && (<span className="block max-w-40 truncate text-xs font-normal text-muted">Administrador</span>)}`.
4) Linhas 471-473: troque por `{isAdministrator && <Description className="max-w-52 truncate">Administrador</Description>}`. Isso também retira "· sessão institucional", que é texto dispensável pela regra #846.
5) Opcional: em presentation.tsx:71, a reserva 'AD' de initials() pode passar a '' ou a um ícone.
6) Teste: em tests/platform-session-entry.test.tsx, use a identidade {roles:['PROFESSOR'], capabilities:['platform.snapshot.read','area.desempenho']}. Abra o menu de perfil e verifique que 'Administrador' não aparece; repita com roles:['ADMINISTRADOR'] e verifique que aparece. tests/ui-hardening.test.ts:32 só confere o aria-label e continua válido. Feche com `npm run verify`.

**Ganho**

O rótulo passa a dizer o perfil real e acaba a confusão sobre privilégios dos acessos delegados.

**Risco / cuidados da correção**

Baixo. Muda só texto visível, sem efeito em autorização.

---

### BUG-081 · BAIXA · Telas do ADM mostram datas no fuso do computador (Conselho, Desempenho, Coletor, prazo do relatório, Conciliação) enquanto o PDF e o Portal usam o fuso da escola

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/council/relational-council-page-v3.tsx:816-853`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L816-L853) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X9 |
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

<details><summary>Notas da verificação</summary>

Verificador: As linhas conferem e o problema existe: o Conselho (816-817, 851-852), a leitura do Desempenho (442), o detalhe (90), o Coletor (118), o prazo (117) e a conciliação (52) usam toLocale*String sem timeZone, enquanto o PDF (performance-analytics-pdf-v6.ts:234) usa schoolDateTimeTextV1, que existe para isso (locale-format-v1.ts:63-71). O impacto prático é pequeno, porque os computadores do ADM ficam na escola (UTC−3), daí a severidade baixa. Ajuste: retirei o item de student-entry-layout-v1.tsx:8 ('Ano letivo' pelo ano do aparelho). O ganho é desprezível (só três horas de 31/12 em aparelhos fora do fuso) e o item toca a exibição do ano letivo corrente, área que o escopo pede para não mexer.

</details>

---

### BUG-082 · BAIXA · Auditoria: valores de soma exibidos com ruído de ponto flutuante (ex.: '3.3000000000000003')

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

### BUG-083 · BAIXA · Horários do painel de Frequência saem no fuso do computador, não no fuso da escola

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/frequency-panel-v2.tsx:117-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/frequency-panel-v2.tsx#L117-L118) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`shared/locale-format-v1.ts:67-70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/locale-format-v1.ts#L67-L70)<br>[`shared/school-time-zone-v1.ts:1-7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/school-time-zone-v1.ts#L1-L7) |

**Evidência**

`````tsx
frequency-panel-v2.tsx:117-118 `const time = (value: string | null) => value ? new Date(value).toLocaleString('pt-BR') : 'Sem comunicação';` — usado em 174, 178, 498-499, 579 e 588 (última comunicação, última coleta, coletado/sincronizado em, falhas). O projeto define shared/school-time-zone-v1.ts:2-7 'The school's time zone: the only source for every date and time in the code' e já oferece shared/locale-format-v1.ts:67-70 `export function schoolDateTimeTextV1(value) // Same text as new Date(value).toLocaleString('pt-BR', { timeZone: SCHOOL_TIME_ZONE_V1 })`.
`````

**Problema**

Se o computador da secretaria/direção estiver com fuso diferente de America/Bahia (configuração errada, notebook em UTC, acesso remoto), os horários de coleta, sincronização e falhas aparecem deslocados, levando a conclusões erradas sobre quando o Coletor funcionou. Além disso, toLocaleString cria um formatador novo a cada chamada (até 100 falhas + coletas por render).

**Correção necessária (passo a passo, linha a linha)**

Em src/features/gradebook/import/frequency-panel-v2.tsx: acrescentar `import { schoolDateTimeTextV1 } from '../../../../shared/locale-format-v1';` e trocar 117-118. ANTES: `const time = (value: string | null) =>
  value ? new Date(value).toLocaleString('pt-BR') : 'Sem comunicação';` DEPOIS: `const time = (value: string | null) => (value ? schoolDateTimeTextV1(value) : 'Sem comunicação');`. Manter a linha 446 ('Consultado às ... (neste navegador)'), que é propositalmente o horário local da leitura. O formato do texto é o mesmo (documentado em locale-format-v1.ts:67). Testes: tests/gradebook/frequency-ui-v2.test.tsx — conferir se alguma asserção de horário depende do TZ do processo; validar com `npx vitest run tests/gradebook/frequency-ui-v2.test.tsx`.

**Ganho**

Horários coerentes com o restante do sistema e com o fuso oficial da escola, independentemente da configuração da máquina; formatador reutilizado.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: frequency-panel-v2.tsx:117-118 usa `new Date(value).toLocaleString('pt-BR')` sem timeZone, ou seja, o fuso da máquina. Esse helper é usado nas linhas 174, 178, 498-499, 579 e 588. Já shared/school-time-zone-v1.ts:1-7 declara America/Bahia como fonte única, e shared/locale-format-v1.ts:67-70 oferece schoolDateTimeTextV1 com o mesmo formato e um formatador reaproveitado. A correção é trivial e mantém de propósito a l.446 ('neste navegador'). Os testes de frequency-ui-v2 não verificam o texto desses horários. A severidade baixa é adequada.

</details>

---

### BUG-084 · BAIXA · Importação manual lê inteiro na memória um arquivo de qualquer tamanho antes de recusá-lo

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

### BUG-085 · BAIXA · POST da Auditoria sem prazo pode prender a faixa de gravação do lote se a conexão parar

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

### BUG-086 · BAIXA · Relação com turma repetida ou textos acima dos limites do transporte falha com mensagem genérica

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

### BUG-087 · BAIXA · Regra 10 ('nota sem aluno') roda na aba VG com o layout de trimestre e só no caminho de leitura completo: o mesmo arquivo gera avisos diferentes em .xlsb e .xlsx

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

### BUG-088 · BAIXA · isStudentReportWorkbookV1 é um detector que pode lançar 'Coluna repetida' na importação de planilhas de notas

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

### BUG-089 · BAIXA · canonicalBuildMs sai sempre nulo para planilhas bloqueadas: o return do catch é avaliado antes do finally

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

### BUG-090 · BAIXA · Cliente da sincronização OneDrive transforma cancelamento durante a leitura do corpo em 'unavailable' e a tela aplica o resultado obsoleto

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

### BUG-091 · BAIXA · O seletor de fonte ou vínculo fecha mesmo quando o comando falha, e a prévia já feita se perde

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

### BUG-092 · BAIXA · No PDF do professor, uma variação negativa menor que 0,1 p.p. sai como "?<0,1 p.p." (U+2212 fora da fonte Helvetica)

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

### BUG-093 · BAIXA · A quebra de linha do PDF do professor corta palavras no meio (nomes, instrumentos, componentes)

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

### BUG-094 · BAIXA · Horário da leitura na tela usa o fuso do aparelho, enquanto o PDF usa o fuso da escola

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-analytics-workspace-v6.tsx:441-443`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-workspace-v6.tsx#L441-L443) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C28 |
| Outros locais | [`src/features/gradebook/performance/performance-analytics-pdf-v6.ts:234`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-pdf-v6.ts#L234)<br>[`shared/locale-format-v1.ts:35-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/locale-format-v1.ts#L35-L43) |

**Evidência**

`````tsx
performance-analytics-workspace-v6.tsx:441-443
            <span className="ml-auto">
              Leitura {new Date(value.readAt).toLocaleTimeString('pt-BR')}
            </span>
performance-analytics-pdf-v6.ts:234 `const readAt = schoolDateTimeTextV1(value.readAt);` (fuso America/Bahia, shared/locale-format-v1.ts:35-43, 68-70).
`````

**Problema**

O mesmo instante `readAt` aparece com fusos diferentes na tela (fuso do dispositivo) e no PDF exportado da mesma tela (fuso da escola). Num aparelho com fuso diferente de America/Bahia (viagem, configuração errada, navegador com fuso forçado), o horário mostrado no rodapé não bate com o do relatório. Além disso, `toLocaleTimeString` cria um Intl.DateTimeFormat novo a cada render, o que shared/locale-format-v1.ts:3-8 manda evitar.

**Correção necessária (passo a passo, linha a linha)**

performance-analytics-workspace-v6.tsx:442
  ANTES: Leitura {new Date(value.readAt).toLocaleTimeString('pt-BR')}
  DEPOIS: Leitura {schoolDateTimeTextV1(value.readAt)}
  com `import { schoolDateTimeTextV1 } from '../../../../shared/locale-format-v1';`
Se for preciso mostrar só a hora, acrescentar em shared/locale-format-v1.ts um `SCHOOL_TIME_V1 = new Intl.DateTimeFormat('pt-BR', { timeZone: SCHOOL_TIME_ZONE_V1, hour: '2-digit', minute: '2-digit', second: '2-digit' })` com `schoolTimeTextV1(value)` e usar nas duas telas.
Validação: `npx vitest run tests/gradebook/performance/performance-count-proof-852-ui.test.tsx` (nenhum teste usa o texto "Leitura HH:MM").

**Ganho**

Tela e PDF passam a mostrar o mesmo horário de referência (fuso da escola).

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: performance-analytics-workspace-v6.tsx:442 usa `new Date(value.readAt).toLocaleTimeString('pt-BR')` (fuso do aparelho), enquanto o PDF da mesma tela usa schoolDateTimeTextV1 (fuso America/Bahia, performance-analytics-pdf-v6.ts:234; shared/locale-format-v1.ts:35-43 e 68-70). A divergência só aparece em aparelhos fora do fuso da escola, por isso o impacto é pequeno e a severidade baixa é adequada. A correção está correta; a troca direta por schoolDateTimeTextV1 passa a mostrar data e hora, e a variante só com a hora fica como opção. Nenhum teste procura o texto 'Leitura HH:MM'.

</details>

---

### BUG-095 · BAIXA · 'Onde olhar primeiro' mostra o mesmo componente como 'Melhor' e 'Menor' resultado quando há um só resultado ou todos empatam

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

### BUG-096 · BAIXA · Media queries de Desempenho anuladas por regras posteriores; o 3º cartão do resumo ganha borda direita dupla no desktop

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

### BUG-097 · BAIXA · Falha da releitura automática dos nomes de avaliação aparece como 'Não foi possível salvar' e o botão 'Tentar novamente' não faz nada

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

### BUG-098 · BAIXA · 'Ajustar avatar' recodifica e valida um retrato que será descartado e mostra controles do retrato sem efeito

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

### BUG-099 · BAIXA · 'Por que está sem turma' diz 'Tem 1 matrículas' e usa o próprio texto como key (pode repetir com homônimos na mesma turma)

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

### BUG-100 · BAIXA · Datas da Conciliação formatadas no fuso do navegador, fora do fuso oficial da escola

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:50-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L50-L53) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C32 |
| Outros locais | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L132)<br>[`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:931`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L931)<br>[`src/features/student-portal-admin/overview/operations-values-v1.ts:18-24`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/operations-values-v1.ts#L18-L24)<br>[`shared/school-time-zone-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/school-time-zone-v1.ts) |

**Evidência**

`````tsx
student-reconciliation-v1.tsx:50-53:
const dateLabelV1 = (value: string) =>
  value.includes('T')
    ? new Date(value).toLocaleString('pt-BR')
    : value.split('-').reverse().join('/');
É usado nos prazos dos lotes (linha 132) e no histórico de decisões (linha 931).
shared/school-time-zone-v1.ts: "The school's time zone: the only source for every date and time in the code." Formatador existente: overview/operations-values-v1.ts:18-24 (`timeZone: SCHOOL_TIME_ZONE_V1`).
`````

**Problema**

toLocaleString sem timeZone usa o fuso do computador. Em uma máquina fora de America/Bahia (operador remoto, VM ou navegador com fuso errado), o prazo 'Até …' de um lote pendente e os horários do histórico de decisões aparecem deslocados em relação ao restante do painel, que usa SCHOOL_TIME_ZONE_V1. Isso viola a regra do próprio repositório, que define esse fuso como fonte única.

**Correção necessária (passo a passo, linha a linha)**

1) Importar `operationDateV1` de '../overview/operations-values-v1'. Ele usa SCHOOL_TIME_ZONE_V1, dateStyle 'short' e timeStyle 'medium', equivalente ao formato atual com segundos.
2) Linhas 50-53. ANTES `? new Date(value).toLocaleString('pt-BR')` → DEPOIS `? operationDateV1(value)`. O ramo de data pura (nascimento 'AAAA-MM-DD') segue igual.
3) Teste: em tests/student-identity/reconciliation-ui-v1.test.tsx, com `process.env.TZ` diferente (ou um instante perto da meia-noite UTC), verificar o texto do histórico no fuso da escola.
4) Validar com vitest nesse arquivo.

**Ganho**

Horários coerentes em todo o painel, independentemente da configuração da máquina, e menos uma formatação paralela.

**Risco / cuidados da correção**

Muito baixo: muda só a apresentação.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. dateLabelV1 (student-reconciliation-v1.tsx:50-53) usa `new Date(value).toLocaleString('pt-BR')` sem timeZone para instantes ISO. Esses instantes aparecem no prazo dos lotes pendentes (linha 132) e no histórico de decisões (linha 931). Em máquina fora de America/Bahia, os horários aparecem deslocados em relação ao restante do painel. Isso contraria shared/school-time-zone-v1.ts ('the only source for every date and time'). operationDateV1 (overview/operations-values-v1.ts:18-24) usa SCHOOL_TIME_ZONE_V1 com dateStyle 'short' e timeStyle 'medium' e serve de substituto direto. O ramo de data pura (nascimento na linha 849, 'AAAA-MM-DD') continua igual e correto. Para evitar importar o módulo de overview, também é aceitável criar ali um Intl.DateTimeFormat local com SCHOOL_TIME_ZONE_V1. Severidade baixa adequada (só apresentação).

</details>

---

### BUG-101 · BAIXA · Avatar de 'Políticas personalizadas' usa a chave composta da linha em vez do accountId: foto nunca carrega

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/customized-settings-v1.tsx:144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/customized-settings-v1.tsx#L144) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-102 · BAIXA · Validade da prévia rotulada '(São Paulo)' embora formatada no fuso America/Bahia

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/link-closure-v1.tsx:169-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/link-closure-v1.tsx#L169-L172) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/settings/schedule-editor-v1.tsx:11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/schedule-editor-v1.tsx#L11)<br>[`shared/school-time-zone-v1.ts:1-7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/school-time-zone-v1.ts#L1-L7) |

**Evidência**

`````tsx
link-closure-v1.tsx:17-21 `const dateFormatter = new Intl.DateTimeFormat('pt-BR', { timeZone: SCHOOL_TIME_ZONE_V1, ... })`
:171 `{dateFormatter.format(new Date(load.data.expiresAt))} (São Paulo).`
shared/school-time-zone-v1.ts:1-7: SCHOOL_TIME_ZONE_V1 = 'America/Bahia' — 'if Brazil brings daylight saving back, the school follows Bahia's rule'.
Comentário equivalente em schedule-editor-v1.tsx:11 ('a São Paulo date'). Demais telas usam 'Horário de Brasília' (access-plan-v1.tsx:403, grades-tab-v1.tsx:312, settings-editors-v1.tsx:260).
`````

**Problema**

O texto afirma que o horário é de São Paulo, mas a data é formatada em America/Bahia, que o código declara como fuso único da escola justamente porque pode divergir de São Paulo se o horário de verão voltar. Hoje os dois fusos coincidem (UTC−3), mas o rótulo contradiz a regra documentada e destoa das demais telas ('Horário de Brasília').

**Correção necessária (passo a passo, linha a linha)**

link-closure-v1.tsx:171: ANTES `… (São Paulo).` → DEPOIS remover o sufixo ou usar o mesmo rótulo das outras telas (`… (horário de Brasília).`). schedule-editor-v1.tsx:11: corrigir o comentário para 'a date in the school's time zone (SCHOOL_TIME_ZONE_V1)'. Validar com o teste tests/student-portal/ui/settings/link-closure-v1.test.ts (ajustar se buscar o texto).

**Ganho**

Rótulo coerente com o fuso efetivamente usado e com o restante do Painel.

**Risco / cuidados da correção**

Muito baixo; apenas texto.

---

### BUG-103 · BAIXA · Rascunhos do calendário escolar e dos horários não registram a guarda de navegação: saem sem aviso ao trocar de área ou recarregar

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:497-506`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L497-L506) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-104 · BAIXA · "Desfazer alterações" do calendário apaga o calendário oficial pré-carregado quando nada foi salvo (o editor de horários evita isso)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:896-907`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L896-L907) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-105 · BAIXA · Catálogo de turmas do Painel ignora o fetch com autorização: sessão expirada (401) aparece como 'acesso indisponível' em vez de abrir o login

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx:87-108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx#L87-L108) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

Os outros três clientes (client, reconciliation, reader) usam `send`, que chama onLost('unauthenticated') no 401; o gate então redireciona para /auth/login (linhas 39-41). O catálogo de turmas usa o fetch global, que funde 401 e 403 em 'not-authorized', e o wrapper só repassa 'forbidden'. Quando a sessão é revogada ou expira e o primeiro pedido a falhar é o do catálogo (abrir o filtro de turmas, buscar turma na Conciliação), o gate mostra 'Acesso administrativo indisponível' com 'Tentar novamente', em vez de abrir a entrada institucional. Se houver leituras paralelas, o resultado depende de qual onLost chega por último. Além disso, o `fetcher` injetado no gate (testes e preview) não alcança o catálogo.

**Correção necessária (passo a passo, linha a linha)**

1. operational-workspace-client-v2.ts:11-25: acrescentar um terceiro parâmetro opcional `fetcher: (path: string, init: RequestInit) => Promise<Response> = (path, init) => fetch(path, init)` e usar `await fetcher(ENDPOINT, {...})` no lugar de `fetch(ENDPOINT, {...})` (mudança aditiva; os chamadores atuais não mudam).
2. portal-admin-gate-v1.tsx:89 e 94-106: ANTES
   const catalog = createPortalClassCatalogV2();
   ... catalog: (async (...args) => { try {...} catch {... onLost(error) ...} }) as typeof catalog,
   DEPOIS
   const catalog = createPortalClassCatalogV2((input, signal) => requestOperationalWorkspaceV2(input, signal, send));
   ... catalog,
   O `send` (authorizationAwareFetchV1) já chama onLost com 'unauthenticated' no 401 e 'forbidden' no 403 quando o sinal não foi abortado, então o wrapper de 13 linhas e o cast `as typeof catalog` deixam de ser necessários. Importar requestOperationalWorkspaceV2 de '../../gradebook/operational-workspace/operational-workspace-client-v2'.
3. Teste pontual: com um fetcher que responde 401 a '/api/gradebook/operational-workspace', o onLogin do PortalAdminGateV1 deve ser chamado.
Validação: npm run verify.

**Ganho**

Sessão expirada no catálogo leva direto ao login, como nas demais leituras. Remove um wrapper ad hoc e faz o fetcher injetado valer para todas as leituras do Painel.

**Risco / cuidados da correção**

Baixo: a assinatura nova é opcional e o comportamento 403 continua 'forbidden'.

---

### BUG-106 · BAIXA · Ouvinte de PermissionStatus é registrado depois da desmontagem e nunca removido

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/qr-reader-v1.tsx:348-363`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/qr-reader-v1.tsx#L348-L363) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-107 · BAIXA · Animações da lista do Boletim anulam o retorno de toque e de hover das linhas e das setas

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:144-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L144-L216) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

Valores de animação ficam acima de qualquer declaração normal na cascata, inclusive das regras em camada do HeroUI.
(1) O `both` da linha 145 inclui fill-mode forwards. Assim, depois da entrada, a linha fica presa em `opacity: 1; transform: none` para sempre. Com isso, o `.list-box-item[data-pressed="true"] { transform: scale(0.98) }` do HeroUI (list-box-item.css:47–48) nunca aparece nas linhas do Boletim quando ele é aberto. O `pa-list-enter` é a classe sempre que listMotion é null (TSX 437/510), ou seja, toda vez que o aluno entra no Boletim.
(2) O hover e o toque da seta (212–216: cor e translateX(2px)) são anulados pela animação infinita `pa-workspace-chevron-repeat`. Os quadros-chave dela definem `color` e `transform` no ciclo inteiro (0%, 1,45%, 2,9% e 100%). Depois do atraso (`--chevron-delay` + 15 s, entre ~15,4 s e ~16,2 s), passar o mouse ou tocar não muda mais a seta até a lista ser remontada.
(3) Antes disso, o hover pinta a seta de azul #1d4ed8 até nas linhas douradas e vermelhas. Isso ignora a `--chevron-peak` definida em 1277–1286 e contradiz o comentário da linha 202.

**Correção necessária (passo a passo, linha a linha)**

1) Linha 145: `... 60ms both;` → `... 60ms backwards;`. A linha continua invisível durante o atraso e, ao terminar, volta aos estilos normais (mesmos valores finais), liberando o scale(0.98) do HeroUI.
2) Quadros-chave 1222–1251: trocar `transform` pelas propriedades individuais, que se compõem com o `transform` do hover, e tirar `color` da animação infinita (mantendo-a só na ênfase de entrada, de 430 ms). ANTES (1246–1250):
  1.45% { color: var(--chevron-peak); transform: translateX(5px) scale(1.22); filter: drop-shadow(...); }
DEPOIS:
  1.45% { translate: 5px 0; scale: 1.22; filter: drop-shadow(0 0 3px var(--chevron-glow)); }
e nos quadros de repouso (1239–1244): `translate: 0 0; scale: 1; filter: none;` (sem color). Fazer o mesmo em pa-workspace-chevron-emphasis (1222–1234) para translate/scale.
3) Linha 214: `color: #1d4ed8;` → `color: var(--chevron-peak);`.
Nada muda no TSX, contratos ou testes (o jsdom não aplica CSS).
Validação: com mouse, abrir o Boletim, esperar 20 s e passar o mouse nas linhas (incluindo uma vermelha e uma dourada): a seta deve andar 2px e assumir a cor da própria linha. Logo após entrar no Boletim, pressionar e segurar uma linha: ela deve encolher (0,98). Com prefers-reduced-motion nada deve se mover.

**Ganho**

O retorno visual de interação volta a funcionar nas linhas e setas do Boletim e fica coerente com a cor de cada linha. Junto com o achado de desempenho, tira `color` de uma animação infinita.

**Risco / cuidados da correção**

Baixo: só a interação muda. Conferir visualmente que a onda periódica continua com o mesmo movimento.

---

### BUG-108 · BAIXA · Esmaecimento das bordas dos cartões de período nunca aparece quando há rolagem para os dois lados

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:1537-1558`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1537-L1558) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-109 · BAIXA · Disciplina sem nenhum período aparece na barra de disciplinas e abre uma página vazia

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.tsx:1856-1860`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1856-L1860) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C41 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.tsx:1441`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1441)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:1787`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1787)<br>[`server/student-portal/publication/term-closing-self-v1.ts:107-130`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/term-closing-self-v1.ts#L107-L130)<br>[`server/student-portal/publication/scoped-self-v2.ts:341-357`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/scoped-self-v2.ts#L341-L357)<br>[`docs/student-portal/TRIMESTER_CLOSING_SPEC.md:74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/student-portal/TRIMESTER_CLOSING_SPEC.md#L74)<br>[`src/features/student-portal/shell/student-shell-v1.tsx:476`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L476) |

**Evidência**

`````tsx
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

`attachTermClosingsV1` ainda acrescenta à resposta uma disciplina com `periods: []` quando a fonte mais recente tem relatório para uma disciplina que não está na edição publicada. Isso acontece, por exemplo, com uma disciplina importada depois da publicação do trimestre (scoped-self-v2.ts:341-357 lê `sources.latest`). É resto da antiga R2, substituída em 24/09/2026 (TRIMESTER_CLOSING_SPEC.md:74: "o relatório só aparece junto com a nota"). No Boletim a disciplina some, porque BulletinListV1 filtra por período. Já a barra "Trocar disciplina" (1441) lista `subjects` sem filtro, e `firstSubjectId` (1860) pode cair nela pela ordem alfabética. Ao tocar, SubjectV1View calcula `available = []` e `active = 'T1'`, e o painel fica em branco: sem cartão, porque `period` é undefined, e sem relatório, porque 1787 exige `period`. O aluno vê uma disciplina "fantasma" sem conteúdo. A resposta também carrega um relatório calculado sobre notas ainda não publicadas.

**Correção necessária (passo a passo, linha a linha)**

1) UI, student-workspace-v1.tsx:1856-1859: ANTES `() => [...data.subjects].sort((a, b) => a.order - b.order)`, DEPOIS `() => data.subjects.filter((subject) => subject.periods.length > 0).sort((a, b) => a.order - b.order)`. Passar esse `subjects` a SummaryV1 em vez de reordenar `data.subjects` em 421-424, para que Boletim, barra e nomes do resumo usem a mesma lista.
2) Shell, src/features/student-portal/shell/student-shell-v1.tsx:476: trocar `data.subjects.length === 0` por `data.subjects.every((s) => s.periods.length === 0)`, para mostrar o estado vazio.
3) Causa raiz, no servidor (outro lote, mesma entrega se o escopo permitir): em term-closing-self-v1.ts:121-128, apagar o bloco que cria disciplina com `periods: []` e descartar de `closings` as disciplinas ausentes da projeção. Ajustar tests/student-portal/academic/term-closing-v1.test.ts:446-483 para esperar que nenhuma disciplina seja acrescentada e `state` fique 'no-publication'.
4) Teste de UI: num fixture sintético, acrescentar `{ subjectId: 999, label: 'SINTÉTICA', order: 0, periods: [], closings: [...] }` e verificar que a tablist "Trocar disciplina" não tem a aba 'SINTÉTICA'.
Validação: npm run verify.

**Ganho**

Elimina a disciplina vazia na navegação e a página em branco. Junto com o item 3, garante a regra R2 vigente (relatório só com nota) e evita enviar ao aluno uma leitura de notas ainda não publicadas.

**Risco / cuidados da correção**

Baixo. O filtro na UI só remove disciplinas que nada exibem. A mudança no servidor altera um teste existente.

---

### BUG-110 · BAIXA · Contador da Auditoria na lateral faz duas leituras idênticas na primeira abertura e relê a cada troca de seção, sem intervalo mínimo

| Campo | Valor |
|---|---|
| Local | [`src/platform/audit-pending-v1.ts:61-101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L61-L101) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C42 |
| Outros locais | [`src/platform/reconciliation-pending-v1.ts:55-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/reconciliation-pending-v1.ts#L55-L91)<br>[`functions/api/gradebook/import-diagnostics.ts:107-145`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts#L107-L145)<br>[`src/platform/navigation.tsx:219-221`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L219-L221) |

**Evidência**

`````ts
31: export function publishAuditPendingV1(year: number, count: number): void {
32:   if (year === state.year || state.year === null) setState({ year, count });
...
62:   const current = useSyncExternalStore(
63:     subscribe,
64:     () => state,
65:     () => state,
66:   );
...
69:     const year = state.year ?? CURRENT_SCHOOL_YEAR_V1;
...
74:       const response = await listGradebookImportDiagnosticsAuditV1(
75:         { academicYear: year, limit: 1 },
...
78:       if (response.state === 'ready' && response.total !== undefined)
79:         publishAuditPendingV1(year, response.total);
...
99:   }, [enabled, read, visit, current.year]);
`````

**Problema**

Quando o Centro abre em qualquer área (state.year ainda null), o efeito dispara read() para o ano padrão. Ao terminar, publishAuditPendingV1 grava {year: 2026, count: N}, e `current.year` passa de null para 2026. Como `current.year` está nas dependências do efeito (linha 99), o efeito roda de novo, e read() dispara uma segunda requisição GET /api/gradebook/import-diagnostics idêntica à primeira. Se o provedor do Banco publicar o ano antes, publishAuditYearV1 muda o ano e aborta a leitura em andamento, que é descartada. Nos dois casos sobra uma requisição desperdiçada.

Além disso, `visit` (route:section) também está nas dependências. Cada troca de aba ou área do Centro dispara uma leitura imediata, sem nenhum intervalo mínimo. O leitor irmão da Conciliação (reconciliation-pending-v1.ts:55-61) já respeita READ_AFTER_VISIT_MS_V1 = 30 s e um atraso inicial de 3 s, e os dois leitores divergem.

Cada leitura também pede uma página completa (limit 1). O servidor (functions/api/gradebook/import-diagnostics.ts:107-131) executa DISTINCT ON + count(*) OVER () + JOIN em turma/vinculo/aluno e devolve um registro inteiro, com studentName, quando a lateral só usa `total`. Por fim, o estado inteiro é assinado (`() => state`), então a lateral redesenha também a cada mudança de contagem que o próprio hook não usa.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/audit-pending-v1.ts:62-66: assinar só o ano efetivo, que já resolve o null para o mesmo valor:
ANTES:
  const current = useSyncExternalStore(subscribe, () => state, () => state);
DEPOIS:
  const readYear = () => state.year ?? CURRENT_SCHOOL_YEAR_V1;
  const year = useSyncExternalStore(subscribe, readYear, readYear);
2) Linha 99: `}, [enabled, read, visit, current.year]);` → `}, [enabled, read, visit, year]);`. A passagem null→2026 deixa de mudar a dependência e a segunda leitura some. A constante do ano não muda.
3) (Recomendado) Alinhar com reconciliation-pending-v1.ts:43-99. Guardar `const last = useRef(-Infinity)` e, na leitura disparada por `visit`, pular se `Date.now() - last.current < 30_000` e o ano não mudou. O intervalo de 5 min e o visibilitychange continuam como estão.
4) (Opcional, exige issue [BN][CONTRATO] porque muda shared/gradebook-contracts/imports/import-diagnostics-v1.ts) Aceitar no GET um modo só de contagem (ex.: `?contagem=1`) que use a função já existente countDiagnostics (import-diagnostics.ts:133-145), e chamar esse modo no leitor da lateral. Assim a lateral deixa de receber um registro com nome de aluno só para ler `total`.
5) Teste novo em tests/gradebook/audit-workspace-ui/audit-pending-reader-v1.test.tsx: renderHook(() => useAuditPendingReaderV1(true, 'a:b')) com vi.mock de import-diagnostics-client-v1 contando chamadas; esperar exatamente 1 chamada depois que o total é publicado; rerender com outro `visit` dentro de 30 s → sem nova chamada (se aplicar o passo 3).
Validação: no DevTools, abrir #/painel-do-aluno e conferir que sai uma única requisição import-diagnostics?ano=2026&limit=1.

**Ganho**

Elimina uma requisição duplicada a cada abertura do Centro e uma por troca de seção. Deixa os dois leitores de pendência com o mesmo comportamento e evita trafegar o nome de um aluno só para obter um número.

**Risco / cuidados da correção**

Baixo. Os passos 1 e 2 só mudam a dependência do efeito. O passo 3 atrasa até 30 s a atualização do número depois de uma navegação, mas a própria Auditoria publica a contagem exata quando é aberta (publishAuditPendingV1).

---

### BUG-111 · BAIXA · formatDate do Centro usa o fuso do dispositivo, e a Saúde usa o fuso da escola

| Campo | Valor |
|---|---|
| Local | [`src/platform/presentation.tsx:64-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/presentation.tsx#L64-L68) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

formatDate mostra no fuso do aparelho: a data de alteração de acessos (access-grants-setting-v1.tsx:252 e 345), o histórico e a revisão de regras e grupos (group-rules-setting-v1.tsx:192 e 346, groups-setting-v1.tsx:708), a expiração da sessão (pages.tsx:196) e o rodapé 'Atualizado em' (App.tsx PlatformCheckedAtV2). Os painéis da Saúde no mesmo Centro usam schoolShortDateTimeTextV1 (fuso America/Bahia). Num computador com fuso diferente (máquina em UTC, viagem, VM), o mesmo instante aparece com horas diferentes em telas vizinhas, e as trilhas de auditoria de acessos e grupos ficam com hora que não é a da escola. O fuso local veio de um refactor de desempenho (commit 86583b7) que só reproduziu o antigo toLocaleString, sem decisão registrada.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/presentation.tsx:3 e 64-68:
ANTES:
  import { PT_BR_LOCAL_SHORT_DATE_TIME_V1 } from '../../shared/locale-format-v1';
  ...return Number.isNaN(date.getTime()) ? '—' : PT_BR_LOCAL_SHORT_DATE_TIME_V1.format(date);
DEPOIS:
  import { schoolShortDateTimeTextV1 } from '../../shared/locale-format-v1';
  export function formatDate(value: string): string {
    if (!value || Number.isNaN(Date.parse(value))) return '—';
    return schoolShortDateTimeTextV1(value);
  }
2) shared/locale-format-v1.ts:49-53: PT_BR_LOCAL_SHORT_DATE_TIME_V1 fica sem consumidores (grep confirma o único uso em presentation.tsx); remover.
3) Teste novo (ex.: tests/platform-format-date-v1.test.ts) com `process.env.TZ = 'UTC'` antes do import: formatDate('2026-11-25T12:00:00Z') deve conter '09:00'; formatDate('') e formatDate('x') → '—'.
Validação: no navegador com o fuso do SO alterado para UTC, abrir Configurações › Acessos e Saúde e conferir que as horas coincidem.

**Ganho**

Um único fuso (o da escola) em todo o Centro e trilhas de alteração com horário coerente, independente do aparelho.

**Risco / cuidados da correção**

Baixo. Para quem já está em America/Bahia o texto não muda; só muda para dispositivos em outro fuso.

---

### BUG-112 · BAIXA · Leitura cancelada por navegação consome a janela de 30 s e deixa a contagem da Conciliação desatualizada ou ausente

| Campo | Valor |
|---|---|
| Local | [`src/platform/reconciliation-pending-v1.ts:53-99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/reconciliation-pending-v1.ts#L53-L99) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-113 · BAIXA · Ctrl/Cmd+clique (abrir em nova aba) nas abas de seção fica bloqueado com edição aberta, ao contrário da regra global

| Campo | Valor |
|---|---|
| Local | [`src/platform/section-links-v1.tsx:79-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/section-links-v1.tsx#L79-L81) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C43 |
| Outros locais | [`src/platform/navigation.tsx:141-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L141-L143)<br>[`src/platform/navigation.tsx:249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L249)<br>[`src/shared/forms/draft-navigation-v1.ts:141-155`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L141-L155) |

**Evidência**

`````tsx
section-links-v1.tsx:79-81 `onClick={(event) => {\n  if (!allowDraftNavigationV1()) event.preventDefault();\n}}`. A proteção global registrada junto com o único ouvinte do evento (draft-navigation-v1.ts:141-155) faz `if (anchor && anchor.href !== window.location.href && !event.ctrlKey && !event.metaKey && anchor.target !== '_blank') { event.preventDefault(); }` em captura no document, e `window.addEventListener(EVENT, prevent)`.
`````

**Problema**

allowDraftNavigationV1() só retorna false quando useDraftNavigationGuardV1 está ativo (é o único ouvinte de EVENT). Nesse caso, a captura global do clique já cancela a navegação de qualquer âncora, então o onClick das abas é redundante para cliques comuns. Para Ctrl/Cmd+clique, porém, a regra global deixa passar de propósito, porque abrir em nova aba não destrói o rascunho. O onClick da aba cancela mesmo assim. Com uma edição pendente, Ctrl+clique, Cmd+clique ou Ctrl+Enter numa aba de seção (a linha 31 deixa Ctrl+Enter seguir para o navegador) não faz nada. O mesmo padrão existe no guardDraft da coluna lateral.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/section-links-v1.tsx: remover as linhas 79-81 (o onClick) e o import da linha 2 (`import { allowDraftNavigationV1 } from '../shared/forms/draft-navigation-v1';`). O Enter da linha 42 (`event.currentTarget.click()`) gera um clique que passa pela captura global, então a proteção continua.
2) Fazer o mesmo em src/platform/navigation.tsx: remover guardDraft (linhas 141-143) e `onClick={guardDraft}` (linha 249). O import da linha 19 continua sendo usado em navigation.tsx? Conferir com Grep antes de removê-lo.
3) Teste: em tests/live-data/administrative-shell-839.test.tsx (ou num novo caso em tests/platform-navigation-v2.test.ts), com useDraftNavigationGuardV1(true) ativo, `fireEvent.click(link)` deve resultar em defaultPrevented e `fireEvent.click(link, { ctrlKey: true })` não. Validar com `npx vitest run tests/live-data`.

**Ganho**

Remove código redundante e restaura o 'abrir em nova aba' durante uma edição, coerente com a exceção da proteção global.

**Risco / cuidados da correção**

Baixo: a proteção para cliques comuns continua na captura global.

---

### BUG-114 · BAIXA · Estado geral 'Crítico' por IP vencido não tem indicador correspondente, e o painel recalcula regras do servidor

| Campo | Valor |
|---|---|
| Local | [`src/platform/system-health-page-v1.tsx:419-434`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L419-L434) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-115 · BAIXA · Recusa de 'Avançar' do navegador com rascunho chama history.forward() de novo: avança mais ainda, pergunta de novo e sobrescreve entradas

| Campo | Valor |
|---|---|
| Local | [`src/shared/forms/draft-navigation-v1.ts:69-95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L69-L95) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

O popstate não informa a direção da travessia, e o código supõe que toda recusa veio de um 'Voltar'. Se o usuário aperta 'Avançar' (botão do mouse, Alt+→, menu do Chrome) com uma edição pendente e responde 'Cancelar', history.forward() avança ainda mais. Se existir outra entrada adiante, o popstate dela pede a confirmação de novo, e a cada recusa avança mais. Se não existir, o timer de 350 ms faz location.replace(shownHash) sobre a entrada para a qual o usuário avançou, o que destrói essa entrada (vira duplicata da atual e o próximo 'Voltar' fica sem efeito visível). Em history-step-v1 a recusa de um passo ('apply' devolve false) tem o mesmo defeito: o histórico fica numa entrada cujo estado não é o que a tela mostra.

**Correção necessária (passo a passo, linha a linha)**

Volte para a entrada exibida pelo índice dela, não com forward() fixo, quando a Navigation API estiver disponível (Chrome e Edge no Android e no desktop). Sem ela, mantenha o comportamento atual.
1) draft-navigation-v1.ts, perto da linha 42:
```ts
const entryIndexV1 = () => (window as Window & { navigation?: { currentEntry?: { index: number } | null } }).navigation?.currentEntry?.index ?? null;
let shownIndex: number | null = typeof window === 'undefined' ? null : entryIndexV1();
```
Atualize `shownIndex = entryIndexV1()` onde shownHash é atualizado (linhas 63, 82, 117 e 128).
2) Linha 88. ANTES: `window.history.forward();`. DEPOIS: `const here = entryIndexV1(); if (here !== null && shownIndex !== null && here !== shownIndex) window.history.go(shownIndex - here); else window.history.forward();`.
3) history-step-v1.ts: mantenha um índice da entrada exibida. Inclua um ref `shownEntry = useRef<number | null>(null)`, atualizado com entryIndexV1() depois de replaceState/pushStepV1 (linhas 138 e 142) e depois de um apply aceito (linha 166). Na linha 163 use a mesma lógica go(delta) com fallback para forward(). Extraia entryIndexV1 para um único lugar (por exemplo, exportado de history-step-v1.ts) para não duplicar.
4) Testes: em tests/draft-back-guard-v1.test.tsx, acrescente um caso de 'avançar' recusado. Faça back() com o guard desligado, ligue o guard e chame forward() com confirm=false. Espere confirm chamado 1 vez e o hash igual ao exibido. Em jsdom, simule window.navigation.currentEntry.index.

**Ganho**

A recusa de navegação passa a funcionar nas duas direções, sem pedir duas vezes nem estragar o histórico do navegador.

**Risco / cuidados da correção**

Baixo. history.go(delta) é uma travessia normal. Sem Navigation API (Safari antigo), nada muda.

---

### BUG-116 · BAIXA · O próprio salvamento do formulário dispara 'Há atualizações a conferir… revise os dados antes de salvar' na mesma aba

| Campo | Valor |
|---|---|
| Local | [`src/shared/forms/draft-navigation-v1.ts:125-135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L125-L135) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

O guard marca 'há atualizações' para qualquer invalidação de domínio, sem distinguir um commit feito na própria aba de uma mudança vinda de outra aba. Ao salvar em Painel > Configurações, o comando chama notifyLiveChangeV1('portal') enquanto o guard ainda está bloqueado (mutation 'pending'). O token entra em `pending`, e DraftUpdatesNoticeV1 (renderizado globalmente em App.tsx:599) mostra 'Há atualizações a conferir. Sua edição foi preservada; revise os dados antes de salvar.' ao lado de 'Salvo.'. O aviso fica na tela até o reload terminar e os campos deixarem de estar sujos. Se o reload falhar, fica indefinidamente. A mensagem é falsa: a única mudança foi a do próprio operador. O mesmo acontece no editor de nomes de avaliação do Banco (assessment-names-v1.tsx:56 e 66-69).

**Correção necessária (passo a passo, linha a linha)**

Notifique os observadores de rascunho só para mudanças externas (outra aba ou aviso remoto), não para commits locais.
1) src/shared/live-data/live-refresh-v1.ts:73-84. ANTES: `function invalidate(domain: LiveDomainV1) { for (const listener of changeListeners) {...} ... }`. DEPOIS: `function invalidate(domain: LiveDomainV1, external: boolean) { if (external) for (const listener of changeListeners) { try { listener(domain); } catch {} } for (const entry of subscriptions) ...; wake(); }`.
2) Mesmo arquivo, :147: `invalidate(value.domain, true)` (mensagem do BroadcastChannel = outra aba).
3) :170-173: `invalidate(domain, options.broadcast === false);` (broadcast:false já significa 'aviso remoto', conforme o comentário das linhas 167-169).
4) draft-navigation-v1.ts não muda.
5) Testes: os casos de tests/live-data/draft-and-cadence-839.test.tsx (linhas 50, 72, 84, 97) usam broadcast:false e continuam válidos. Acrescente um caso: Draft bloqueado + `await act(async () => notifyLiveChangeV1('portal'))` (local) e espere `queryByText(/Há atualizações a conferir/)` nulo.
6) Validação: no ADM, edite e salve uma configuração do Painel. Não deve aparecer o aviso. Com duas abas, salve na aba A enquanto a aba B tem rascunho: o aviso aparece só na B.

**Ganho**

Remove uma mensagem falsa e contraditória ('Salvo.' junto de 'revise os dados antes de salvar') exibida a cada salvamento nos formulários com guard.

**Risco / cuidados da correção**

Um commit de outro componente na mesma aba, com um rascunho aberto, deixa de gerar o aviso. Hoje a navegação entre áreas já fica bloqueada enquanto há rascunho, então o cenário é raro. As leituras automáticas (subscriptions) continuam sendo invalidadas como antes.

---

### BUG-117 · BAIXA · Duas listas de regex diferentes para 'módulo ausente': CSS ausente após deploy mostra a mensagem de recarregar, mas nunca recarrega sozinho

| Campo | Valor |
|---|---|
| Local | [`src/shared/live-data/route-load-failure-v1.ts:4-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/route-load-failure-v1.ts#L4-L42) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-118 · BAIXA · Preferência de visão marcada como 'já salva na conta' antes do PUT; falha ou resposta não-OK nunca é reenviada

| Campo | Valor |
|---|---|
| Local | [`src/shared/ui/session-view-v1.ts:52-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/session-view-v1.ts#L52-L89) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-119 · BAIXA · Relógio do preview aceita data inválida (?data=2026-13-01) e transforma todo Date em Invalid Date

| Campo | Valor |
|---|---|
| Local | [`src/student-portal/preview-clock-v1.ts:7-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/preview-clock-v1.ts#L7-L15) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C45 |
| Outros locais | [`src/student-portal/ui-preview-main.tsx:1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/ui-preview-main.tsx#L1) |

**Evidência**

`````ts
preview-clock-v1.ts:7-9:
  const date = /^\d{4}-\d{2}-\d{2}$/u.test(params.get('data') ?? '')
    ? params.get('data')
    : '2026-11-03';
:15: const offset = RealDate.parse(`${date}T${time}:00-03:00`) - RealDate.now();
:19 e :23: super(RealDate.now() + offset) / return RealDate.now() + offset;
No node (mesmo motor V8): Date.parse('2026-13-01T14:00:00-03:00') → NaN; Date.parse('2026-02-31T14:00:00-03:00') → 1772557200000 (vira 3/mar).
`````

**Problema**

A regex só confere o formato e aceita mês 00, 13 a 99 e dia 00 ou 32 a 99. Com um desses valores na URL, Date.parse devolve NaN, `offset` vira NaN, e a partir daí todo `new Date()` sem argumentos é Invalid Date e `Date.now()` retorna NaN. Qualquer `toISOString()` lança RangeError e o preview quebra inteiro, sem indicar a causa. Datas impossíveis como 31/02 são aceitas e roladas silenciosamente para o mês seguinte. O efeito se limita ao preview local.

**Correção necessária (passo a passo, linha a linha)**

1) src/student-portal/preview-clock-v1.ts:15 — use o padrão quando o instante for inválido:
   ANTES:  const offset = RealDate.parse(`${date}T${time}:00-03:00`) - RealDate.now();
   DEPOIS:
   const chosen = RealDate.parse(`${date}T${time}:00-03:00`);
   const at = Number.isFinite(chosen) && new RealDate(chosen - 3 * 3_600_000).toISOString().startsWith(date!) ? chosen : RealDate.parse('2026-11-03T14:00:00-03:00');
   const offset = at - RealDate.now();
   (O `startsWith(date)` descarta datas roladas como 2026-02-31. Se preferir, basta Number.isFinite.)
2) Não há outros consumidores: só ui-preview-main.tsx:1 importa o arquivo.
3) Validação: abra /ui-preview.html?data=2026-13-01 e /ui-preview.html?data=2026-02-31. Nos dois casos a página deve renderizar com a data padrão (terça 03/11/2026 14:00), e ?data=2026-11-10&hora=08:00 deve continuar funcionando.

**Ganho**

Um parâmetro de URL digitado errado deixa de derrubar o preview com um erro opaco.

**Risco / cuidados da correção**

Muito baixo: só afeta o preview local.

---

### BUG-120 · BAIXA · Simulador de toque do preview quebra no Safari/Firefox de desktop e deixa a seleção de texto travada

| Campo | Valor |
|---|---|
| Local | [`src/student-portal/preview-mouse-swipe-v1.ts:12-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/preview-mouse-swipe-v1.ts#L12-L28) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-121 · BAIXA · CSS global fora de @layer anula os utilitários Tailwind dos mesmos elementos (min-h-svh vira 100vh; borda do login ignorada)

| Campo | Valor |
|---|---|
| Local | [`src/styles.css:110-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L110-L122) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-122 · BAIXA · Teste de webhook da prévia informa 'recusado' quando só a exclusão falhou e deixa assinatura órfã por 1 hora

| Campo | Valor |
|---|---|
| Local | [`workers/notas-onedrive-sync/index.ts:226-240`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L226-L240) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-123 · BAIXA · Erros do painel do OneDrive (pastas, prévia, status, comandos) viram 'unavailable' sem log em nenhum dos dois lados

| Campo | Valor |
|---|---|
| Local | [`workers/notas-onedrive-sync/index.ts:337-339`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L337-L339) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-124 · INFO · O limite de tamanho do valor de preferência diverge entre o contrato (2048 caracteres UTF-16) e o CHECK do banco (4096 bytes do texto jsonb)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/settings/view-preferences-v1.ts:54-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/view-preferences-v1.ts#L54-L62) |
| Categoria | logica |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C11 |
| Outros locais | [`shared/gradebook-contracts/settings/view-preferences-v1.ts:9-21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/settings/view-preferences-v1.ts#L9-L21)<br>[`migrations/admin-preferences/0001_view_preferences_v1.sql:20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/admin-preferences/0001_view_preferences_v1.sql#L20) |

**Evidência**

`````ts
view-preferences-v1.ts:55-62 grava todas as chaves numa única instrução: `INSERT INTO admin_preferences.view_state_v1 (actor_id, view_key, view_value) SELECT $1::uuid, entry.key, entry.value FROM jsonb_each($2::jsonb) AS entry ON CONFLICT ...`.
O contrato, em shared/gradebook-contracts/settings/view-preferences-v1.ts:9 e 16-21, define `VIEW_PREFERENCE_MAX_VALUE_CHARS_V1 = 2048` e `JSON.stringify(value).length <= VIEW_PREFERENCE_MAX_VALUE_CHARS_V1`, contando unidades UTF-16.
A migration migrations/admin-preferences/0001_view_preferences_v1.sql:20 define `view_value jsonb NOT NULL CHECK (octet_length(view_value::text) <= 4096)`, contando bytes UTF-8 do texto jsonb, que ainda insere espaço após ':' e ','.
`````

**Problema**

Um valor aceito pelo zod pode violar o CHECK. Por exemplo, um filtro de texto com cerca de 1400 caracteres de 3 bytes, como '–' ou '€', soma mais de 4096 bytes. Como o INSERT é uma instrução única para todas as chaves, uma única chave fora do limite faz o PUT inteiro falhar e o serviço devolver 'unavailable' (linhas 78-80), sem salvar nenhuma das outras visões. Em uso normal, com identificadores curtos, isso dificilmente ocorre; o achado é de contrato divergente.

**Correção necessária (passo a passo, linha a linha)**

Opção preferida, na issue [BN][CONTRATO]: medir bytes no contrato em vez de caracteres, em shared/gradebook-contracts/settings/view-preferences-v1.ts:18. ANTES: `return JSON.stringify(value).length <= VIEW_PREFERENCE_MAX_VALUE_CHARS_V1;`. DEPOIS: `return new TextEncoder().encode(JSON.stringify(value)).length <= VIEW_PREFERENCE_MAX_VALUE_CHARS_V1;`. Com 2048 bytes e o acréscimo de espaços do jsonb (no máximo cerca de 1,34×), o valor fica abaixo de 4096 bytes. Não é preciso migration. Validar com tests/gradebook/settings/view-preferences-v1.test.ts, acrescentando um caso com caracteres multibyte.

**Ganho**

O cliente, o servidor e o banco passam a recusar exatamente os mesmos valores, e um valor grande deixa de derrubar o salvamento das outras visões.

**Risco / cuidados da correção**

Baixo; exige issue de contrato.

---

### BUG-125 · INFO · Leituras de Frequência ('status', 'monthly-summary') são contadas na cota de escrita do Centro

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

### BUG-126 · INFO · termClosingSummaryV1 não valida que o modo da mensagem bate com 'mode', ao contrário de termClosingV1

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/term-closing-v1.ts:73-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/term-closing-v1.ts#L73-L82) |
| Categoria | logica |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---
