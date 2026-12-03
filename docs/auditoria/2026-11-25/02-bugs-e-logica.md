# Bugs e lógica

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 118 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 46 · BAIXA: 69 · INFO: 3

Parte 1 de 2.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [BUG-001](02-bugs-e-logica.md#bug-001--média--a-revisão-usada-como-prova-de-concorrência-da-conciliação-inclui-reset_counter-que-toda-escrita-da-frequência-incrementa-decisões-da-conciliação-e-a-conferência-de-movimentações-da-relação-dão-dados-alterados-sem-mudança-real) | MÉDIA | A revisão usada como prova de concorrência da Conciliação inclui reset_counter, que toda escrita da Frequência incrementa: decisões da Conciliação e a conferência de movimentações da Relação dão 'Dados alterados' sem mudança real | [`migrations/student-portal/0025_reconciliation_credentials_v1.sql:421-425`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0025_reconciliation_credentials_v1.sql#L421-L425) |
| [BUG-002](02-bugs-e-logica.md#bug-002--média--a-poda-de-publication_source_v2-sobe-os-alvos-até-o-pino-da-atualização-automática-sem-conferir-a-turma-atual-e-apaga-a-edição-liberada-de-um-aluno-que-voltou-à-turma-de-origem) | MÉDIA | A poda de publication_source_v2 sobe os alvos até o pino da atualização automática sem conferir a turma atual e apaga a edição liberada de um aluno que voltou à turma de origem | [`migrations/student-portal/0026_publication_source_retention_v1.sql:35-46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0026_publication_source_retention_v1.sql#L35-L46) |
| [BUG-003](02-bugs-e-logica.md#bug-003--média--falhas-transitórias-de-banco-no-acesso-e-no-pareamento-do-coletor-viram-400403-pedido-inválido-ou-acesso-exigido-e-não-deixam-log) | MÉDIA | Falhas transitórias de banco no acesso e no pareamento do coletor viram 400/403 ('pedido inválido' ou 'acesso exigido') e não deixam log | [`server/collector/http-v1.ts:110-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/http-v1.ts#L110-L122) |
| [BUG-004](02-bugs-e-logica.md#bug-004--média--conselho-reviewreference-deriva-só-da-versão-da-sessão-e-não-detecta-mudança-da-fila-calculada-antes-do-fechamento) | MÉDIA | Conselho: reviewReference deriva só da versão da sessão e não detecta mudança da fila calculada antes do fechamento | [`server/gradebook/application/council/relational-council-v3.ts:79-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L79-L81) |
| [BUG-005](02-bugs-e-logica.md#bug-005--média--portão-legado-gradebook_production_enabled-repetido-em-8-handlers-e-ausente-em-4-rotas-que-também-escrevem-no-banco) | MÉDIA | Portão legado GRADEBOOK_PRODUCTION_ENABLED repetido em 8 handlers e ausente em 4 rotas que também escrevem no Banco | [`server/gradebook/http/view-preferences-routes-v1.ts:58-65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/view-preferences-routes-v1.ts#L58-L65) |
| [BUG-006](02-bugs-e-logica.md#bug-006--média--planilha-ainda-aberta-sonda-de-bloqueio-apaga-a-lista-de-origens-e-os-vínculos-indisponíveis-do-registro) | MÉDIA | Planilha ainda aberta (sonda de bloqueio) apaga a lista de origens e os vínculos indisponíveis do registro | [`server/gradebook/onedrive-sync/links/link-rules-v1.ts:222-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L222-L249) |
| [BUG-007](02-bugs-e-logica.md#bug-007--média--contador-único-de-tentativas-mistura-esperas-e-falhas-uma-falha-depois-de-3-esperas-desiste-do-vínculo) | MÉDIA | Contador único de tentativas mistura esperas e falhas: uma falha depois de 3 esperas desiste do vínculo | [`server/gradebook/onedrive-sync/links/link-rules-v1.ts:275-318`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L275-L318) |
| [BUG-008](02-bugs-e-logica.md#bug-008--média--classe-de-token-de-matriz-é-lida-e-ignorada-somarprodutofaixa61-vira-interseção-implícita) | MÉDIA | Classe de token de matriz é lida e ignorada: SOMARPRODUTO((faixa>=6)*1) vira interseção implícita | [`server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts:143-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts#L143-L148) |
| [BUG-009](02-bugs-e-logica.md#bug-009--média--índice-de-uma-faixa-de-uma-linha-com-índice-único-devolve-ref-em-vez-da-célula) | MÉDIA | ÍNDICE de uma faixa de uma linha com índice único devolve #REF! em vez da célula | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:694-708`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L694-L708) |
| [BUG-010](02-bugs-e-logica.md#bug-010--média--recálculo-grava-resultado-errado-sem-aviso-quando-uma-fórmula-da-cadeia-não-pode-ser-decodificada) | MÉDIA | Recálculo grava resultado errado, sem aviso, quando uma fórmula da cadeia não pode ser decodificada | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:455-474`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L455-L474) |
| [BUG-011](02-bugs-e-logica.md#bug-011--média--recálculo-parcial-zera-os-valores-pendentes-e-a-gravação-seguinte-pode-calcular-sobre-uma-célula-deixada-como-estava) | MÉDIA | Recálculo parcial zera os valores pendentes e a gravação seguinte pode calcular sobre uma célula deixada como estava | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:533-546`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L533-L546) |
| [BUG-012](02-bugs-e-logica.md#bug-012--média--laço-de-alarmes-imediatos-no-coordenador-quando-há-arquivo-pendente-que-não-pode-iniciar-disjuntor-aberto-ou-arquivo-removido) | MÉDIA | Laço de alarmes imediatos no coordenador quando há arquivo pendente que não pode iniciar (disjuntor aberto ou arquivo removido) | [`server/gradebook/onedrive-sync/sync-rules-v1.ts:405-421`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-rules-v1.ts#L405-L421) |
| [BUG-013](02-bugs-e-logica.md#bug-013--média--trava-das-regras-de-grupos-espera-no-máximo-5-s-lock_timeout-da-conexão-não-os-15-s-declarados) | MÉDIA | Trava das regras de grupos espera no máximo 5 s (lock_timeout da conexão), não os 15 s declarados | [`server/platform/groups/groups-store-v1.ts:115-136`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L115-L136) |
| [BUG-014](02-bugs-e-logica.md#bug-014--média--estado-público-dos-fornecedores-sempre-status-não-confirmado-redirect-error-é-recusado-pelo-workerd) | MÉDIA | Estado público dos fornecedores sempre 'Status não confirmado': `redirect: 'error'` é recusado pelo workerd | [`server/platform/system-health-providers-v1.ts:58-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-providers-v1.ts#L58-L80) |
| [BUG-015](02-bugs-e-logica.md#bug-015--média--excluir-aluno-falha-depois-do-encerramento-da-conta-deixa-o-aluno-sem-turma-escondido-da-lista-e-sem-como-concluir) | MÉDIA | Excluir aluno: falha depois do encerramento da conta deixa o aluno sem turma, escondido da lista e sem como concluir | [`server/student-identity/reconciliation/http-v1.ts:177-191`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L177-L191) |
| [BUG-016](02-bugs-e-logica.md#bug-016--média--diferenças-do-relatório-recontam-origens-e-turmas-que-já-tinham-saído-em-relatórios-anteriores) | MÉDIA | Diferenças do relatório recontam origens e turmas que já tinham saído em relatórios anteriores | [`server/student-identity/reconciliation/prepare-v1.ts:259-279`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/prepare-v1.ts#L259-L279) |
| [BUG-017](02-bugs-e-logica.md#bug-017--média--abrir-o-editor-de-foto-cria-em-student_photosphoto_family_v1-uma-linha-vazia-que-impede-para-sempre-excluir-aluno-lançado-por-engano) | MÉDIA | Abrir o editor de foto cria em student_photos.photo_family_v1 uma linha vazia que impede para sempre 'Excluir aluno lançado por engano' | [`server/student-identity/reconciliation/remove-v1.ts:37-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L37-L51) |
| [BUG-018](02-bugs-e-logica.md#bug-018--média--fechamento-do-trimestre-mede-as-atividades-contra-o-teto-teórico-55-e-as-avaliações-contra-o-máximo-lançado-aluno-com-90-das-atividades-lê-que-as-atividades-foram-um-desafio) | MÉDIA | Fechamento do trimestre mede as atividades contra o teto teórico (55%) e as avaliações contra o máximo lançado: aluno com ~90% das atividades lê que 'as atividades foram um desafio' | [`server/student-portal/academic/term-closing-v1.ts:85-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L85-L96) |
| [BUG-019](02-bugs-e-logica.md#bug-019--média--encerrar-sessões-conta-e-revoga-sessões-já-expiradas-contagem-inflada-versões-e-auditoria-espúrias) | MÉDIA | 'Encerrar sessões' conta e 'revoga' sessões já expiradas (contagem inflada, versões e auditoria espúrias) | [`server/student-portal/admin/sessions-read-v2.ts:175-181`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/sessions-read-v2.ts#L175-L181) |
| [BUG-020](02-bugs-e-logica.md#bug-020--média--caches-single-flight-de-capacidade-e-revisão-de-saúde-aguardam-sem-limite-uma-promise-de-outra-requisição-e-podem-travar-o-isolate) | MÉDIA | Caches single-flight de capacidade e revisão de saúde aguardam sem limite uma promise de outra requisição e podem travar o isolate | [`server/student-portal/composition/capacity-v1.ts:15-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/capacity-v1.ts#L15-L53) |
| [BUG-021](02-bugs-e-logica.md#bug-021--média--auditoria-conta-contra-os-limites-de-5000-itens-e-15-mb-avisos-técnicos-que-o-servidor-descarta-no-onedrive-estourar-o-limite-recusa-a-planilha-inteira-audit-invalid) | MÉDIA | Auditoria conta contra os limites de 5.000 itens e 1,5 MB avisos técnicos que o servidor descarta; no OneDrive, estourar o limite recusa a planilha inteira (AUDIT-INVALID) | [`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:124-213`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L124-L213) |
| [BUG-022](02-bugs-e-logica.md#bug-022--média--nome-de-atividade-entre-121-e-512-caracteres-passa-na-importação-e-derruba-a-leitura-de-notas-do-portal-acima-de-500-derruba-também-o-detalhe-e-as-análises-do-banco) | MÉDIA | Nome de atividade entre 121 e 512 caracteres passa na importação e derruba a leitura de notas do Portal; acima de 500 derruba também o detalhe e as análises do Banco | [`shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts:27-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts#L27-L58) |
| [BUG-023](02-bugs-e-logica.md#bug-023--média--plano-combinado-escola--turmaaluno-pode-passar-de-40-ações-e-quebrar-a-resolução-da-política-login-e-leituras-do-aluno) | MÉDIA | Plano combinado escola + turma/aluno pode passar de 40 ações e quebrar a resolução da política (login e leituras do aluno) | [`shared/student-portal-contracts/access-schedule-v1.ts:16-90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/access-schedule-v1.ts#L16-L90) |
| [BUG-024](02-bugs-e-logica.md#bug-024--média--conselho-não-protege-o-rascunho-trocar-de-turma-de-aluno-ou-de-ano-ou-sair-da-página-descarta-a-justificativa-digitada-sem-aviso) | MÉDIA | Conselho não protege o rascunho: trocar de turma, de aluno ou de ano, ou sair da página, descarta a justificativa digitada sem aviso | [`src/features/gradebook/council/relational-council-page-v3.tsx:883-1037`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L883-L1037) |
| [BUG-025](02-bugs-e-logica.md#bug-025--média--número-de-aluno-repetido-só-na-guia-rec-bloqueia-a-planilha-inteira-do-professor-não-só-a-turmadisciplina) | MÉDIA | Número de aluno repetido só na guia REC bloqueia a planilha inteira do professor, não só a turma/disciplina | [`src/features/gradebook/import/canonical-import-v9.ts:527-565`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L527-L565) |
| [BUG-026](02-bugs-e-logica.md#bug-026--média--aluno-retido-em-duas-ofertas-da-mesma-turma-gera-chaves-duplicadas-e-a-auditoria-recusa-o-arquivo-inteiro) | MÉDIA | Aluno retido em duas ofertas da mesma turma gera chaves duplicadas e a Auditoria recusa o arquivo inteiro | [`src/features/gradebook/import/import-diagnostics-v1.ts:91-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L91-L122) |
| [BUG-027](02-bugs-e-logica.md#bug-027--média--falha-no-catálogo-do-relatório-mostra-ao-usuário-o-código-técnico-em-inglês-forbidden-unauthenticated-network-error) | MÉDIA | Falha no catálogo do Relatório mostra ao usuário o código técnico em inglês ('forbidden', 'unauthenticated', 'network-error') | [`src/features/gradebook/import/student-report-import-v1.tsx:222-224`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-import-v1.tsx#L222-L224) |
| [BUG-028](02-bugs-e-logica.md#bug-028--média--visão-salva-do-desempenho-é-regravada-com-yearnull-na-montagem-e-a-seleção-do-alunoofertaprofessor-nunca-é-restaurada-após-recarregar) | MÉDIA | Visão salva do Desempenho é regravada com year:null na montagem e a seleção do aluno/oferta/professor nunca é restaurada após recarregar | [`src/features/gradebook/performance/relational-performance-page-v2.tsx:513-530`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/relational-performance-page-v2.tsx#L513-L530) |
| [BUG-029](02-bugs-e-logica.md#bug-029--média--falha-de-rede-no-reset-do-ano-deixa-a-tela-presa-em-executando-transação-protegida-rejeição-do-fetch-sem-tratamento) | MÉDIA | Falha de rede no reset do ano deixa a tela presa em 'Executando transação protegida…' (rejeição do fetch sem tratamento) | [`src/features/gradebook/settings/gradebook-settings-page-v1.tsx:73-134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/gradebook-settings-page-v1.tsx#L73-L134) |
| [BUG-030](02-bugs-e-logica.md#bug-030--média--confirmação-de-sucesso-do-reset-do-ano-some-logo-após-a-execução-página-é-remontada-pelo-epoch) | MÉDIA | Confirmação de sucesso do reset do ano some logo após a execução (página é remontada pelo epoch) | [`src/features/gradebook/settings/gradebook-settings-page-v1.tsx:128-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/gradebook-settings-page-v1.tsx#L128-L133) |
| [BUG-031](02-bugs-e-logica.md#bug-031--média--falha-ao-salvar-a-foto-reabre-o-editor-modal-sem-mostrar-o-motivo-em-conflito-novo-salvar-foto-repete-a-mesma-revisão-obsoleta) | MÉDIA | Falha ao salvar a foto reabre o editor modal sem mostrar o motivo; em conflito, novo 'Salvar foto' repete a mesma revisão obsoleta | [`src/features/student-photos/student-photo-panel-v1.tsx:243-294`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-panel-v1.tsx#L243-L294) |
| [BUG-032](02-bugs-e-logica.md#bug-032--média--encerrar-conta-na-conciliação-fica-desabilitado-sem-saída-após-falha-não-repetível-some-sem-aviso-quando-a-leitura-falha-e-mostra-mensagens-que-não-valem-fora-da-ficha) | MÉDIA | 'Encerrar conta' na Conciliação fica desabilitado sem saída após falha não repetível, some sem aviso quando a leitura falha e mostra mensagens que não valem fora da ficha | [`src/features/student-portal-admin/accounts/account-close-v1.tsx:47-95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-close-v1.tsx#L47-L95) |
| [BUG-033](02-bugs-e-logica.md#bug-033--média--pdf-de-qr-da-tela-alunos-falha-quando-qualquer-conta-da-escola-muda-entre-os-lotes-de-4-alunos) | MÉDIA | PDF de QR da tela Alunos falha quando qualquer conta da escola muda entre os lotes de 4 alunos | [`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:507-521`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L507-L521) |
| [BUG-034](02-bugs-e-logica.md#bug-034--média--a-seleção-de-qr-e-de-operações-em-massa-é-descartada-a-cada-mudança-de-versão-da-escola-inclusive-após-o-próprio-lote) | MÉDIA | A seleção de QR e de operações em massa é descartada a cada mudança de versão da escola, inclusive após o próprio lote | [`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:782-784`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L782-L784) |
| [BUG-035](02-bugs-e-logica.md#bug-035--média--validade-da-prévia-em-massa-comparada-com-o-relógio-local-relógio-adiantado-bloqueia-as-operações-e-relógio-atrasado-envia-fora-do-prazo) | MÉDIA | Validade da prévia em massa comparada com o relógio local: relógio adiantado bloqueia as operações e relógio atrasado envia fora do prazo | [`src/features/student-portal-admin/accounts/student-bulk-controller-v1.ts:35-55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-bulk-controller-v1.ts#L35-L55) |
| [BUG-036](02-bugs-e-logica.md#bug-036--média--trocar-de-turma-ou-buscar-durante-uma-decisão-da-conciliação-aborta-a-gravação-em-andamento) | MÉDIA | Trocar de turma ou buscar durante uma decisão da Conciliação aborta a gravação em andamento | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:398-416`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L398-L416) |
| [BUG-037](02-bugs-e-logica.md#bug-037--média--notas-publicadas-auditoria-e-modal-de-publicação-descrevem-regras-de-divulgação-legadas-que-o-servidor-ignora-no-modo-agenda) | MÉDIA | Notas publicadas (Auditoria) e modal de publicação descrevem regras de divulgação legadas que o servidor ignora no modo agenda | [`src/features/student-portal-admin/publication/student-publication-v1.tsx:177-254`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L177-L254) |
| [BUG-038](02-bugs-e-logica.md#bug-038--média--entrada-no-portal-agendamento-já-ocorrido-com-a-página-aberta-continua-nas-linhas-e-impede-salvar) | MÉDIA | Entrada no Portal: agendamento já ocorrido com a página aberta continua nas linhas e impede salvar | [`src/features/student-portal-admin/settings/access-plan-v1.tsx:253-292`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/access-plan-v1.tsx#L253-L292) |
| [BUG-039](02-bugs-e-logica.md#bug-039--média--grade-dos-meses-com-touch-action-none-bloqueia-a-rolagem-em-tela-de-toque-e-o-arrasto-para-pintar-não-funciona-captura-implícita-do-ponteiro) | MÉDIA | Grade dos meses com touch-action: none bloqueia a rolagem em tela de toque e o arrasto para pintar não funciona (captura implícita do ponteiro) | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.css:159-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.css#L159-L165) |
| [BUG-040](02-bugs-e-logica.md#bug-040--média--calendário-escolar-não-pede-confirmação-ao-apagar-ou-ao-marcar-pela-primeira-vez-uma-data-principal-embora-o-servidor-trate-isso-como-efeito-imediato-e-o-cliente-envie-acknowledgeimmediateeffect-true) | MÉDIA | Calendário escolar não pede confirmação ao apagar ou ao marcar pela primeira vez uma data principal, embora o servidor trate isso como efeito imediato e o cliente envie acknowledgeImmediateEffect: true | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:298-336`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L298-L336) |
| [BUG-041](02-bugs-e-logica.md#bug-041--média--frequência-do-portal-falta-registrada-numa-posição-ausente-da-última-cobertura-lida-do-dia-some-do-calendário-e-do-anel-e-o-dia-aparece-como-sem-falta) | MÉDIA | Frequência do Portal: falta registrada numa posição ausente da última cobertura lida do dia some do calendário e do anel, e o dia aparece como "Sem falta" | [`src/features/student-portal/redesign/frequency-page-v3.tsx:179-191`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L179-L191) |
| [BUG-042](02-bugs-e-logica.md#bug-042--média--transporte-do-portal-sessão-me-login-desafio-ativação-saída-status-não-tem-prazo-rede-travada-deixa-a-tela-presa-indefinidamente) | MÉDIA | Transporte do Portal (sessão, me, login, desafio, ativação, saída, status) não tem prazo: rede travada deixa a tela presa indefinidamente | [`src/features/student-portal/shared/transport-v1.ts:130-139`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shared/transport-v1.ts#L130-L139) |
| [BUG-043](02-bugs-e-logica.md#bug-043--média--falha-ao-baixar-frequênciahorárioocorrências-derruba-o-portal-inteiro-inclusive-as-notas) | MÉDIA | Falha ao baixar Frequência/Horário/Ocorrências derruba o Portal inteiro, inclusive as Notas | [`src/features/student-portal/shell/student-shell-v1.tsx:27-523`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L27-L523) |
| [BUG-044](02-bugs-e-logica.md#bug-044--média--prefers-reduced-motion-não-para-o-brilho-infinito-do-ícone-de-pontos-fortes-pa-closing-sparkles) | MÉDIA | prefers-reduced-motion não para o brilho infinito do ícone de pontos fortes (.pa-closing-sparkles) | [`src/features/student-portal/workspace/student-workspace-v1.css:1096-1260`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1096-L1260) |
| [BUG-045](02-bugs-e-logica.md#bug-045--média--demo-pública-do-portal-quebra-inteira-tela-branca-com-exemplo-completo-e-usar-termos-de-conclusão-desligado) | MÉDIA | Demo pública do Portal quebra inteira (tela branca) com 'Exemplo completo' e 'Usar termos de conclusão' desligado | [`src/student-portal/portal-demo-app-v1.tsx:714`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/portal-demo-app-v1.tsx#L714) |
| [BUG-046](02-bugs-e-logica.md#bug-046--média--a-reserva-do-cron-do-portal-conta-a-própria-amostra-como-sinal-de-vida-com-o-notas-onedrive-sync-parado-roda-a-cada-10-min-e-em-uma-das-fases-nunca-executa-a-retenção-nem-a-poda-da-meia-noite) | MÉDIA | A reserva do cron do Portal conta a própria amostra como sinal de vida: com o notas-onedrive-sync parado, roda a cada 10 min e, em uma das fases, nunca executa a retenção nem a poda da meia-noite | [`workers/student-portal/index.ts:174-210`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/index.ts#L174-L210) |
| [BUG-047](02-bugs-e-logica.md#bug-047--baixa--repair-orphan-infere-a-gravação-do-secret-pages-por-deploys-manuais-e-pode-remover-o-certificado-já-gravado-e-publicado) | BAIXA | repair-orphan infere a gravação do secret Pages por deploys manuais e pode remover o certificado já gravado e publicado | [`.github/workflows/entra-maintenance.yml:503-510`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L503-L510) |
| [BUG-048](02-bugs-e-logica.md#bug-048--baixa--browserboundaryv1-testa-o-caminho-absoluto-clonar-o-repo-sob-uma-pasta-workers-server-ou-functions-quebra-todo-build) | BAIXA | browserBoundaryV1 testa o caminho absoluto: clonar o repo sob uma pasta /workers/, /server/ ou /functions/ quebra todo build | [`build/browser-boundary-v1.ts:7-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/build/browser-boundary-v1.ts#L7-L15) |
| [BUG-049](02-bugs-e-logica.md#bug-049--baixa--avisos-da-checagem-noturna-da-poda-evidence_-duplicam-no-painel-uma-linha-nova-por-noite-em-vez-de-contar-repetições) | BAIXA | Avisos da checagem noturna da poda (EVIDENCE_*) duplicam no painel: uma linha nova por noite em vez de contar repetições | [`migrations/attendance/0028_evidence_check_stored_absences_v2.sql:168-175`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0028_evidence_check_stored_absences_v2.sql#L168-L175) |
| [BUG-050](02-bugs-e-logica.md#bug-050--baixa--public404html-usa-style-embutido-que-a-csp-do-próprio-site-bloqueia-a-página-de-erro-aparece-sem-estilo) | BAIXA | public/404.html usa <style> embutido que a CSP do próprio site bloqueia: a página de erro aparece sem estilo | [`public/404.html:9-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/public/404.html#L9-L17) |
| [BUG-051](02-bugs-e-logica.md#bug-051--baixa--parser-de-argumentos-do-operador-cloudflare-não-trata-indexof---1-o-default-capabilities-fica-inalcançável-e-um---output-ausente-vira-nome-de-arquivo) | BAIXA | Parser de argumentos do operador Cloudflare não trata indexOf = -1: o default 'capabilities' fica inalcançável e um --output ausente vira nome de arquivo | [`scripts/cloudflare-operator-v1.ts:508-524`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L508-L524) |

## Achados

### BUG-001 · MÉDIA · A revisão usada como prova de concorrência da Conciliação inclui reset_counter, que toda escrita da Frequência incrementa: decisões da Conciliação e a conferência de movimentações da Relação dão 'Dados alterados' sem mudança real

| Campo | Valor |
|---|---|
| Local | [`migrations/student-portal/0025_reconciliation_credentials_v1.sql:421-425`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0025_reconciliation_credentials_v1.sql#L421-L425) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X1 |
| Outros locais | [`migrations/student-portal/0025_reconciliation_credentials_v1.sql:150-170`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0025_reconciliation_credentials_v1.sql#L150-L170)<br>[`migrations/attendance/0002_runtime_bridges_v2.sql:24-33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0002_runtime_bridges_v2.sql#L24-L33)<br>[`server/attendance/service-v2.ts:2292`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2292)<br>[`server/attendance/service-v2.ts:115-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L115-L122)<br>[`server/student-portal/integration/year-reset/writer-v1.ts:30-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/integration/year-reset/writer-v1.ts#L30-L42)<br>[`server/student-identity/reconciliation/storage-v1.ts:74-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/storage-v1.ts#L74-L81)<br>[`server/student-identity/reconciliation/apply-v1.ts:143-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/apply-v1.ts#L143-L148)<br>[`server/student-identity/reconciliation/service-v1.ts:42-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/service-v1.ts#L42-L47)<br>[`server/student-identity/reconciliation/prepare-v1.ts:374`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/prepare-v1.ts#L374)<br>[`server/student-identity/reconciliation/decisions-v1.ts:415`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/decisions-v1.ts#L415)<br>[`server/gradebook/application/import/relation-movement-review-v9.ts:13-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relation-movement-review-v9.ts#L13-L18)<br>[`server/gradebook/application/import/relational-import-writer.ts:586-591`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L586-L591)<br>[`server/attendance/student-report-v2.ts:35-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/student-report-v2.ts#L35-L36)<br>[`server/attendance/student-report-v2.ts:298-304`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/student-report-v2.ts#L298-L304) |

**Evidência**

`````sql
0025:421-425 (corpo vigente):
  CREATE FUNCTION student_portal.reconciliation_revision_v1(p_year smallint) RETURNS text ... AS $$
    SELECT concat(academic_generation,':',academic_counter,':',portal_link_generation,':',portal_link_counter,':',reset_generation,':',reset_counter)
      FROM student_portal.academic_revision WHERE academic_year=p_year $$;
0025:156-157 (assert_reconciliation_batch_v1) monta a mesma string, com reset_counter, e em 0025:163 lança 'student-reconciliation-credential-conflict' se b.base_academic_revision IS DISTINCT FROM v_academic.
migrations/attendance/0002_runtime_bridges_v2.sql:29: `UPDATE student_portal.academic_revision SET reset_counter=reset_counter+1,updated_at=clock_timestamp()` (record_reset_write_v2).
server/attendance/service-v2.ts:2292: `if (!UNLEASED.has(input.operation)) await recordFrequencyResetWriteV2(tx, input.academicYear);`. Com UNLEASED = heartbeat/lease/release (:137), entram nesse caminho 'collect', 'collect-unchanged', 'schedule-collect', 'incident-collect', 'student-report-collect' e 'student-report-unchanged' (:115-122).
server/student-portal/integration/year-reset/writer-v1.ts:30-42: cada gravação 'diagnostics'/'audit-treatment' (leitura do OneDrive) chama record_gradebook_change_v1, que soma 1 ao reset_counter sempre (0006:41-46).
Comparações que falham: apply-v1.ts:143-148 e service-v1.ts:42-47 (`batch.base_academic_revision !== (await academicRevisionV1(...))`), storage-v1.ts:74-81 (a revisão do escopo sobe quando academic_revision muda), relation-movement-review-v9.ts:13-18 (digest da conferência inclui reconciliation_revision_v1) e relational-import-writer.ts:588-591 ('A conferência mudou. Confira novamente as movimentações deste arquivo.').
Snapshot: academic_revision com 2 linhas e 16.290 UPDATEs; revision_event soma ~2.200 inserções (2.146 vivas + 56 apagadas). Sobram ~14 mil incrementos vindos só da Frequência, em ~6 semanas: centenas por dia letivo. student_reconciliation_scope_v1 tem 315 UPDATEs para 1 linha.
`````

**Problema**

student_portal.reconciliation_revision_v1 (0025:421-425) monta a revisão da Conciliação assim: `concat(academic_generation,':',academic_counter,':',portal_link_generation,':',portal_link_counter,':',reset_generation,':',reset_counter)`. assert_reconciliation_batch_v1 repete a mesma string em 0025:156-157. O reset_counter não representa dado da Conciliação: existe para invalidar a prévia do reset anual e sobe em toda escrita da Frequência. finishMutation chama `recordFrequencyResetWriteV2` para toda operação fora de UNLEASED (server/attendance/service-v2.ts:2292; UNLEASED = heartbeat/lease/release em :137): collect, collect-unchanged, schedule-collect, incident-collect, student-report-* e as operações administrativas. Essa chamada executa `UPDATE student_portal.academic_revision SET reset_counter=reset_counter+1` (migrations/attendance/0002_runtime_bridges_v2.sql:29). O contador também sobe em toda chamada de record_gradebook_change_v1 (0006:41-44), inclusive nas causas 'diagnostics' e 'audit-treatment'.
Efeitos concretos:
(1) Tela da Conciliação. contextV1(lock=true) soma 1 à revisão do escopo sempre que essa string muda (server/student-identity/reconciliation/storage-v1.ts:68-81), e assertContextV1 (:123-127) a compara com o expectedRevision do cliente. Se houver uma coleta entre a última leitura ou gravação da tela e a próxima decisão, a resposta é 'Dados alterados. Confira novamente.' (service-v1.ts:219-228). A tela então recarrega (src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:391-394) e o operador precisa refazer a ação.
(2) Importação da Relação com movimentações. O digest da prévia inclui reconciliation_revision_v1 (server/gradebook/application/import/relation-movement-review-v9.ts:13-18). Uma coleta entre a prévia e a confirmação gera 'A conferência mudou. Confira novamente as movimentações deste arquivo.' (relational-import-writer.ts:586-591).
(3) Lotes preparados pela tela (prepare-v1.ts:374 grava base_academic_revision; stage/apply comparam em service-v1.ts:42-47 e apply-v1.ts:143-148) ficam obsoletos com qualquer coleta durante o preparo das credenciais.
O fluxo automático do Relatório de alunos quase não é afetado: o Coletor não executa o relatório junto com uma coleta (shared/attendance-contracts/frequency-v2.ts:186-190). Os números confirmam: 5.865 linhas pendentes e 5.745 estágios correspondem a cerca de 15 lotes para 14 aplicações. academic_revision teve 16.290 UPDATEs, dos quais só ~2.200 vieram de revision_event; o restante, cerca de 14 mil, vem sobretudo da Frequência, concentrado nas janelas de coleta. O reset anual continua detectado sem o reset_counter, porque complete_year_reset apaga a linha e as gerações são recriadas.

**Correção necessária (passo a passo, linha a linha)**

1) Nova migration migrations/student-portal/0036_reconciliation_revision_without_reset_v1.sql (próximo número livre). As duas funções pertencem a student_reconciliation_bridge_v1 (0025:512-518), então use o mesmo empréstimo de papel da 0033:10-14 e 0033:53-56:
BEGIN;
SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s';
GRANT student_reconciliation_bridge_v1 TO CURRENT_USER WITH SET TRUE, INHERIT FALSE;
GRANT CREATE ON SCHEMA student_portal TO student_reconciliation_bridge_v1;
DO $$ DECLARE migrator name := current_user; BEGIN
  SET LOCAL ROLE student_reconciliation_bridge_v1;
  CREATE OR REPLACE FUNCTION student_portal.reconciliation_revision_v1(p_year smallint)
  RETURNS text LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
    SELECT concat(academic_generation,':',academic_counter,':',portal_link_generation,':',portal_link_counter)
      FROM student_portal.academic_revision WHERE academic_year=p_year
  $fn$;
  -- assert_reconciliation_batch_v1: copiar 0025:150-170 inteiro, trocando só 0025:156-157
  EXECUTE format('SET LOCAL ROLE %I', migrator);
END $$;
REVOKE CREATE ON SCHEMA student_portal FROM student_reconciliation_bridge_v1;
REVOKE student_reconciliation_bridge_v1 FROM CURRENT_USER;
COMMIT;
No corpo de assert_reconciliation_batch_v1:
ANTES (0025:156-157): `SELECT concat(academic_generation,':',academic_counter,':',portal_link_generation,':',portal_link_counter,':',reset_generation,':',reset_counter) INTO v_academic FROM student_portal.academic_revision WHERE academic_year=2026;`
DEPOIS: `v_academic := student_portal.reconciliation_revision_v1(2026::smallint);`
CREATE OR REPLACE preserva dono e ACL, como na 0033. Não mexa na prova do reset anual (gradebook-simplified/0016:54-105), que continua usando reset_counter. Se o achado de reconciliation_birth_v1 também for corrigido, as duas funções podem ir na mesma migration, com um único empréstimo de papel.
2) Código: nenhuma mudança funcional. storage-v1.ts:129-135, prepare-v1.ts:374, decisions-v1.ts:415, service-v1.ts:45, apply-v1.ts:146 e relation-movement-review-v9.ts:14 leem a função. Atualize dois comentários: storage-v1.ts:75 ('A Relação/account/reset write' → 'A Relação/account write') e student-report-v2.ts:35.
3) Registro da migration, no padrão das 0033-0035 (não use GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1, que não recebeu a 0033):
- incluir a leitura do arquivo depois da 0035 em tests/student-portal/runtime/migrations.postgres.ts:254;
- incluir nas listas de tests/student-portal/runtime/reconciliation-credentials.postgres.ts:67, tests/student-portal/runtime/reconciliation-pending.postgres.ts:84 e tests/attendance/native-stack-v2.integration.test.ts:143;
- declarar a constante candidata em tests/gradebook/integration/current-project-state-v1.test.ts (junto de :77-81) e incluí-la no conjunto de exclusões do teste do Portal (:124-137); sem isso, o teste de 'latest migration' quebra;
- tests/gradebook/import/relation-movement-review-v9.test.ts:47-50 extrai o corpo da função de 0025 por regex: passar a extrair da nova migration.
4) Regressão em tests/student-portal/runtime/reconciliation-credentials.postgres.ts, que já lê a função em :132: preparar um lote sintético, incrementar só o reset_counter (`SELECT attendance.record_reset_write_v2(2026)` com os locks, ou o UPDATE equivalente na fixture) e confirmar que stage e apply passam. Depois, incrementar academic_counter via record_gradebook_change_v1 com affects_academic e confirmar 'student-reconciliation-credential-conflict'.
5) Validação: aplicar fora da janela de coleta. Lotes abertos no formato antigo dão um conflito único, e a revisão do escopo sobe uma vez. Depois disso, uma decisão tomada após uma coleta deve gravar sem conflito, e uma conferência de Relação confirmada após uma coleta não deve dar 'A conferência mudou'. Rodar npm run verify no head final.

**Ganho**

Acaba com os conflitos espúrios na Conciliação, no relatório automático do Coletor e na conferência de movimentações da Relação: hoje são cerca de 14 mil invalidações em seis semanas. Evita também refazer lotes completos (centenas de linhas pendentes e de estágio de credenciais, além de KDFs) a cada tentativa.

**Risco / cuidados da correção**

Médio-baixo. Na mudança de formato, os lotes e cursores abertos ficam inválidos uma única vez. Uma escrita que só mexe no reset_counter e mesmo assim importe para a identidade deixaria de invalidar: confirmar que contas usam portal_link_counter (bumpPortalLinkRevision e synchronize_profiles_v1) e que Relação e nomes usam academic_counter (advanceV1 com publish=true). Os testes com as versões das contas (expected_account_version) continuam no estágio.

<details><summary>Notas da verificação</summary>

Verificador: O mecanismo existe: reconciliation_revision_v1 (0025:421-425) e assert_reconciliation_batch_v1 (0025:156-157) incluem reset_counter, e toda mutação da Frequência fora de UNLEASED chama recordFrequencyResetWriteV2 (service-v2.ts:2292), que soma 1 ao reset_counter (attendance/0002:29). A tela trata o conflito recarregando e pedindo que o operador refaça a ação (student-reconciliation-v1.tsx:391-394), e a conferência de movimentações da Relação compara o digest (relational-import-writer.ts:586-591). Dois pontos do achado estão errados. (1) O Coletor não roda o relatório junto com uma coleta (frequency-v2.ts:186-190). (2) Os números citados não mostram retrabalho: 5.865 linhas pendentes e 5.745 estágios dão cerca de 15 lotes de ~390 linhas para 14 aplicações (5.362 = 14 × 383). Por isso o efeito (a) e a severidade 'alta' não se sustentam: o impacto real são conflitos falsos na tela e na conferência da Relação. Faltou também, na correção, registrar a migration como as 0033-0035 (lista em migrations.postgres.ts e candidata em current-project-state-v1.test.ts), em vez de colocá-la no plano de reconciliação, que nem recebeu a 0033.

</details>

---

### BUG-002 · MÉDIA · A poda de publication_source_v2 sobe os alvos até o pino da atualização automática sem conferir a turma atual e apaga a edição liberada de um aluno que voltou à turma de origem

| Campo | Valor |
|---|---|
| Local | [`migrations/student-portal/0026_publication_source_retention_v1.sql:35-46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0026_publication_source_retention_v1.sql#L35-L46) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C05 |
| Outros locais | [`server/student-portal/publication/scoped-source-v2.ts:50-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/scoped-source-v2.ts#L50-L51)<br>[`server/student-portal/publication/scoped-source-v2.ts:62-66`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/scoped-source-v2.ts#L62-L66)<br>[`server/student-portal/admin/customizations-read-v1.ts:185-186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/customizations-read-v1.ts#L185-L186)<br>[`migrations/student-portal/0022_shift_policy_v1.sql:57-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0022_shift_policy_v1.sql#L57-L58)<br>[`server/student-portal/composition/scheduled-v1.ts:46-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/scheduled-v1.ts#L46-L52) |

**Evidência**

`````sql
0026:35-39:
  ), caps AS (
    SELECT t.student_id, GREATEST(t.revision, COALESCE(pin.revision,0)) AS cap
    FROM targets t CROSS JOIN h
    LEFT JOIN student_portal.publication_auto_approval_v2 pin ON pin.academic_year=2026
      AND pin.student_id=t.student_id AND pin.generation=h.generation

O leitor real (server/student-portal/publication/scoped-source-v2.ts:50-51 e :62) só usa o pino quando a turma é a mesma:
  LEFT JOIN student_portal.publication_auto_approval_v2 automatic ON automatic.academic_year=2026
    AND automatic.student_id=t.student_id AND automatic.class_id=t.class_id AND automatic.generation=h.generation
  ... GREATEST(split_part(base.revision,':',2)::numeric, COALESCE(automatic.revision,0), ...)
O resumo do ADM faz o mesmo (customizations-read-v1.ts:186: AND automatic.class_id=t.class_id).

O pino só é regravado quando a atualização automática efetiva está ligada (0022_shift_policy_v1.sql:57-58):
    AND COALESCE(sa.value_json,sh.value_json,sc.value_json,ss.value_json,'false'::jsonb)='true'::jsonb
  ON CONFLICT(academic_year,student_id) DO UPDATE SET class_id=EXCLUDED.class_id,
O comentário da 0026 (linhas 4-5) promete o contrário: "each raised to the pin exactly as SCOPED_SELECTION_V2 does".
`````

**Problema**

Em 0026:35-39, cada alvo da poda sobe até o pino sem filtro de turma:
  caps AS (SELECT t.student_id, GREATEST(t.revision, COALESCE(pin.revision,0)) AS cap ... LEFT JOIN student_portal.publication_auto_approval_v2 pin ON pin.academic_year=2026 AND pin.student_id=t.student_id AND pin.generation=h.generation)
O leitor só usa o pino quando a turma dele é a turma atual. A turma atual vem da única ligação em academic_binding_v1: scoped-source-v2.ts:31-38 (TARGETS_V2) e :50-51 (`automatic.class_id=t.class_id`); o resumo do ADM faz o mesmo em customizations-read-v1.ts:185-186. O comentário da própria 0026 (linhas 4-5) promete seguir 'exactly as SCOPED_SELECTION_V2 does'. O pino só é regravado quando a atualização automática da turma da edição mais nova está ligada (0022_shift_policy_v1.sql:57-58). Depois de uma transferência para uma turma sem atualização automática, ele fica com a turma antiga.
Cenário que perde dados: o aluno está na turma B (atualização automática desligada) e há uma liberação T1 com alvo T. A edição ≤ T é da turma B. Ele passa para a turma A (atualização automática ligada por turma ou turno), e o pino sobe até R_pin com class_id=A. Depois volta para B, e o pino fica (A, R_pin). O leitor em B ignora o pino e lê a edição ≤ T, que é da turma B e é exibida. A poda calcula cap = GREATEST(T, R_pin) = R_pin e keep_from = edição mais nova ≤ R_pin, que é de A. Assim apaga a edição ≤ T na rodada de 00:00 (server/student-portal/composition/scheduled-v1.ts:50). O T1 liberado some do Portal (edition NULL), o resumo do ADM passa a mostrar 'update-pending' (scoped-source-v2.ts:196), e a fotografia aprovada se perde. Uma nova liberação mostra as notas atuais, não as aprovadas. Uma transferência única (A→B) não causa dano visível, porque scoped-self-v2.ts:96-101 já descarta edições de outra turma. O teste atual da poda (tests/student-portal/admin/atomic-publication-v2.postgres.ts:580-602) não cobre pino de outra turma.

**Correção necessária (passo a passo, linha a linha)**

1) Criar migrations/student-portal/0036_publication_source_retention_class_v1.sql com BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='30s'; CREATE OR REPLACE FUNCTION student_portal.prune_publication_source_v1() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$ ... $$; COMMIT;. O corpo é igual ao de 0026:12-54, com os mesmos locks (613,0)/(613,2026), e muda só o trecho abaixo. Aplicar com o mesmo dono da 0026. CREATE OR REPLACE preserva dono e ACL (REVOKE/GRANT de 0026:56-67), e a função não tem work_mem próprio (0034 não a altera).
ANTES (0026:34-39):
    SELECT st.student_id, h.revision FROM students st, h
  ), caps AS (
    SELECT t.student_id, GREATEST(t.revision, COALESCE(pin.revision,0)) AS cap
    FROM targets t CROSS JOIN h
    LEFT JOIN student_portal.publication_auto_approval_v2 pin ON pin.academic_year=2026
      AND pin.student_id=t.student_id AND pin.generation=h.generation
DEPOIS:
    SELECT st.student_id, h.revision FROM students st, h
  ), current_class AS (
    SELECT st.student_id, min(b.class_id) AS class_id
    FROM students st JOIN student_portal.academic_binding_v1 b
      ON b.academic_year=2026 AND b.student_id=st.student_id AND b.status IS DISTINCT FROM 6
    GROUP BY st.student_id HAVING count(*)=1
  ), caps AS (
    SELECT t.student_id, GREATEST(t.revision, COALESCE(pin.revision,0)) AS cap
    FROM targets t CROSS JOIN h
    LEFT JOIN current_class cc ON cc.student_id=t.student_id
    LEFT JOIN student_portal.publication_auto_approval_v2 pin ON pin.academic_year=2026
      AND pin.student_id=t.student_id AND pin.generation=h.generation AND pin.class_id=cc.class_id
keep_from e o DELETE ficam iguais. Atualizar o comentário do cabeçalho para 'raised to the pin of the student's current class, exactly as SCOPED_SELECTION_V2 does'. Por que é seguro: a condição de turma é a mesma de TARGETS_V2 e de scoped-source-v2.ts:50-51. Sem ligação única, a poda não sobe o alvo, o que é conservador. Com o pino na mesma turma, a poda segue como hoje, e a retenção dos alunos com atualização automática não muda. NÃO adotar 'pino como alvo separado sem subir os demais': com 356 pinos em produção, a poda deixaria de remover quase tudo.
2) Teste em tests/student-portal/admin/atomic-publication-v2.postgres.ts, logo após o teste da linha 593: preparedChange(8100); release(); preparedChange(8200); como owner, gravar o pino do aluno usado por score() com class_id diferente da turma dele e revision = head (INSERT ... ON CONFLICT(academic_year,student_id) DO UPDATE SET class_id=EXCLUDED.class_id, generation=EXCLUDED.generation, revision=EXCLUDED.revision; a tabela não tem FK em class_id, 0008:24-31); prune(); expect(await score()).toMatchObject({ value: 8.1 }). Hoje esse teste falha. O teste existente 'keeps the frozen automatic edition after auto-update is turned off when pruning' (linhas 593-603) deve continuar passando, o que prova que a retenção com pino da mesma turma não mudou.
3) Incluir '0036_publication_source_retention_class_v1.sql' depois de 0026 na lista de migrations em atomic-publication-v2.postgres.ts:213-223 e em tests/attendance/native-stack-v2.integration.test.ts:133-145. Conferir as constantes de candidatas em tests/gradebook/integration/current-project-state-v1.test.ts:55-75 e acrescentar a linha 0036 ao ledger de migrations/student-portal/README.md, depois da linha 43.
4) Validar: rodar o arquivo de teste PostgreSQL acima e npm run verify. Antes de aplicar, medir a exposição em produção com uma consulta só de leitura: quantos pinos têm class_id diferente da turma da ligação única atual em academic_binding_v1.

**Ganho**

Elimina a perda silenciosa de edições ainda alcançáveis, que faz um período liberado sumir para alunos transferidos de turma. O código fica mais simples (sai um CTE) e a poda passa a seguir exatamente a regra do leitor.

**Risco / cuidados da correção**

Baixo. A poda passa a guardar algumas edições a mais quando o pino está acima da liberação (crescimento marginal de publication_source_v2). Nenhuma publicação, política ou nota é alterada.

<details><summary>Notas da verificação</summary>

Verificador: O defeito existe, mas o cenário e a correção do achado estão errados. (1) O cenário de uma única transferência A→B não causa perda visível. O leitor do aluno descarta qualquer edição de turma diferente da atual (server/student-portal/publication/scoped-self-v2.ts:96-101: `row.edition_class_id !== context.policy.classId` → available []). Se T < R_pin < mudança para B, a edição ≤ T é da turma A, então já não seria exibida. O dano real só aparece quando o aluno volta à turma de origem (B→A→B), com atualização automática ligada em A e desligada em B, e uma liberação anterior à primeira mudança ainda vale para B. Esse caso é raro, mas a perda é definitiva. (2) A correção proposta (o pino vira um alvo separado e os demais alvos deixam de subir até ele) desfaria a maior parte da 0026. Em produção há 356 pinos em publication_auto_approval_v2, com 665.610 updates, ou seja, a atualização automática está ligada para quase todos os alunos. Com essa correção, o keep_from desses alunos cairia na edição ≤ liberação mais antiga, e todas as edições desde a liberação seriam mantidas. publication_source_v2 já é a maior tabela (76 MB). O fix_risk 'crescimento marginal' está errado. A correção certa é exigir na poda a mesma condição de turma que o leitor usa.

</details>

---

### BUG-003 · MÉDIA · Falhas transitórias de banco no acesso e no pareamento do coletor viram 400/403 ('pedido inválido' ou 'acesso exigido') e não deixam log

| Campo | Valor |
|---|---|
| Local | [`server/collector/http-v1.ts:110-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/http-v1.ts#L110-L122) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C09 |
| Outros locais | [`server/collector/routes-v1.ts:524-527`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L524-L527)<br>[`server/collector/routes-v1.ts:206-207`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L206-L207)<br>[`server/collector/access-service-v1.ts:115-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/access-service-v1.ts#L115-L131)<br>[`server/collector/frequency-http-v2.ts:46-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/frequency-http-v2.ts#L46-L61) |

**Evidência**

`````ts
http-v1.ts:110-113
function accessFailure(error: unknown): Response {
  // No input, provider errors or server-private values are returned or logged.
  if (!(error instanceof CollectorAccessErrorV1))
    return json({ error: 'Collector access denied', code: 'INVALID_ACCESS_REQUEST' }, 400);

routes-v1.ts:526-527
  } catch {
    return json({ error: 'Collector access denied', code: 'ACCESS_REQUIRED' }, 403);
routes-v1.ts:206-207
  } catch {
    return json({ error: 'Collector withdrawal denied' }, 403);

access-service-v1.ts:117 `await this.store.snapshot(...)`, :146 saveChallenge, :164/:275/:346 store.challenge, :309/:383 consumeAndAuthorize: nenhuma dessas chamadas tem try/catch (só renew, em 259-266, converte para 'unavailable').
runtime-v1.ts:36-37 statement_timeout: 10_000, lock_timeout: 3000
`````

**Problema**

As stores do coletor (CollectorAuthorizationStoreV1 e CollectorPairingStoreV1) propagam erros crus do driver: conexão perdida, statement_timeout de 10 s, lock_timeout de 3 s no `FOR UPDATE OF d, g` de consumeAndAuthorize (authorization-store-v1.ts:81) e erros do Hyperdrive. Em CollectorAccessServiceV1, só o bloco try de renew (access-service-v1.ts:240-266) converte esses erros em 'unavailable'. Ficam de fora snapshot (117), saveChallenge (146), challenge (164, 275, 346), consumeAndRevoke (191), consumeAndAuthorize (309, 383), claimRefresh (238, fora do try) e releaseRefresh (268, no finally, que pode substituir o erro original). Resultado: em /challenge, /access e /revoke, accessFailure (http-v1.ts:112-113) responde 400 INVALID_ACCESS_REQUEST. Nas rotas de pareamento (create 421, poll 451, cancel 460, claim 464) e no GET de /frequency-collector/connect (browserView 249), o catch de routes-v1.ts:526-527 responde JSON 403 ACCESS_REQUIRED; no navegador, a pessoa vê JSON cru. No POST de /frequency-collector/connect, uma falha em runtime.pairings.authorize (372) cai em connectRefusal (300-319), que só reconhece CollectorDirectoryErrorV1, e mostra 'Este pedido não vale mais... inicie uma nova autorização' (403). O catch do vínculo, em routes-v1.ts:206-207, também devolve 403 sem log. O coletor recebe 'pedido inválido' ou 'acesso exigido' por uma queda passageira e pode descartar o pareamento ou pedir nova autorização, e nada disso aparece na telemetria. Hoje uma queda total do banco ainda é pega na primeira consulta da criação do runtime (runtime-v1.ts:115 → 503 ACCESS_NOT_CONFIGURED com log). Se a limpeza por requisição for removida (índice 1), todas as falhas de banco passam por esses caminhos. A rota de frequência já mapeia erro desconhecido para 503 (frequency-http-v2.ts:60).

**Correção necessária (passo a passo, linha a linha)**

1) server/collector/runtime-v1.ts: um único adaptador em volta do banco do coletor, aplicado em createCollectorRuntimeV1 (linha 99) e em createCollectorWithdrawalStoreV1 (linha 63), cobre todas as chamadas das duas stores, inclusive as que dependências de teste injetam:
```ts
import { CollectorAccessErrorV1, CollectorAccessServiceV1 } from './access-service-v1';
function guardedV1(db: CollectorDatabaseV1): CollectorDatabaseV1 {
  return {
    close: () => db.close(),
    query: async (text, parameters) => {
      try { return await db.query(text, parameters); }
      catch (error) {
        const code = (error as { code?: unknown })?.code;
        console.error(JSON.stringify({ message: 'collector_storage_failed',
          errorType: error instanceof Error ? error.name : 'unknown',
          ...(typeof code === 'string' && /^[0-9A-Z]{5}$/u.test(code) ? { sqlState: code } : {}) }));
        throw new CollectorAccessErrorV1('unavailable');
      }
    },
  };
}
```
ANTES (99): `db = await (dependencies.database ?? database)(connection.connectionString);` DEPOIS: `db = guardedV1(await (dependencies.database ?? database)(connection.connectionString));`. Fazer o mesmo na linha 63. Registrar só o nome do erro e o SQLSTATE, nunca o texto da consulta, parâmetros, ids ou a mensagem.
2) access-service-v1.ts:267-269: o finally não pode substituir o erro original. ANTES: `await this.store.releaseRefresh(...)` DEPOIS: `await this.store.releaseRefresh(source.grantId, source.generation, source.version, owner).catch(() => undefined);`. O refresh_until vence sozinho em 20 s (authorization-store-v1.ts:196).
3) http-v1.ts: nada muda. accessFailure já mapeia 'unavailable' para 503 ACCESS_UNAVAILABLE (114-121), e frequency-http-v2 `failed` também (53 e 60).
4) routes-v1.ts:526-527. ANTES: `} catch {\n    return json({ error: 'Collector access denied', code: 'ACCESS_REQUIRED' }, 403);` DEPOIS: `} catch (error) {\n    if (error instanceof CollectorAccessErrorV1 && error.reason === 'unavailable') return url.pathname === '/frequency-collector/connect' ? connectRefusal(error) : json({ error: 'Collector access unavailable', code: 'ACCESS_UNAVAILABLE' }, 503);\n    return json({ error: 'Collector access denied', code: 'ACCESS_REQUIRED' }, 403);`. Importar CollectorAccessErrorV1.
5) routes-v1.ts:300-301, em connectRefusal: `const reason = error instanceof CollectorDirectoryErrorV1 || error instanceof CollectorAccessErrorV1 ? error.reason : 'denied';`. Assim, uma falha de banco no POST de connect mostra a página 503 de indisponível, e não 'Este pedido não vale mais'.
6) routes-v1.ts:206-207: `} catch (error) { if (error instanceof CollectorAccessErrorV1 && error.reason === 'unavailable') return json({ error: 'Collector withdrawal unavailable' }, 503); return json({ error: 'Collector withdrawal denied' }, 403); }`.
Testes: em tests/collector/routes-v1.test.ts, um `dependencies.database` cujo `query` rejeita quando o texto contém 'FROM collector_auth.pairings WHERE id=$1 AND poll_hash' deve levar pairings/poll a 503 ACCESS_UNAVAILABLE, e um que rejeita em 'FROM collector_auth.devices d JOIN' deve levar /challenge a 503. Os testes de http-v1.test.ts que esperam 400 para corpo inválido continuam iguais. Rodar `npx vitest run tests/collector/routes-v1.test.ts tests/collector/http-v1.test.ts tests/collector/access-service-v1.test.ts`. Conferir também como o coletor desktop (fora do repositório) trata 503 em /challenge e /access.

**Ganho**

O coletor passa a receber semântica de retentativa correta (503 em vez de 400/403), as quedas aparecem na telemetria, e a pessoa no navegador vê a página adequada.

**Risco / cuidados da correção**

Conferir como o coletor desktop (fora deste repositório) trata 503 em /challenge e /access. Os testes de http-v1.test.ts que esperam 400 para ZodError continuam iguais.

<details><summary>Notas da verificação</summary>

Verificador: O problema é real. accessFailure (http-v1.ts:112-113) transforma qualquer erro que não seja CollectorAccessErrorV1 em 400 INVALID_ACCESS_REQUEST. O catch de routes-v1.ts:526-527 devolve JSON 403 ACCESS_REQUIRED para pareamento e para o GET de /frequency-collector/connect (browserView, linha 249). Nenhum dos dois registra log. A rota de frequência já devolve 503 (frequency-http-v2.ts:60). O achado precisa de três complementos. (a) Hoje uma queda total do banco é pega antes, na primeira consulta da criação do runtime (retireExpiredUnclaimed), e vira 503 ACCESS_NOT_CONFIGURED com log. O defeito atual atinge falhas transitórias no meio da requisição (lock_timeout de 3 s no FOR UPDATE OF d,g, statement_timeout, conexão perdida), mas passa a ser o caminho principal se o índice 1 for aplicado. (b) Faltam chamadas na lista: claimRefresh (access-service-v1.ts:238) está fora do try do renew, e releaseRefresh (268), no finally, pode substituir o erro original. (c) No POST de /frequency-collector/connect, uma falha de banco em runtime.pairings.authorize (routes-v1.ts:372) mostra a página 'Este pedido não vale mais' (403), porque connectRefusal só reconhece CollectorDirectoryErrorV1. Há também uma correção mais simples que envolver cada `this.store.*`: um único adaptador no `query` do banco do coletor em runtime-v1.ts, por onde passam todas as stores.

</details>

---

### BUG-004 · MÉDIA · Conselho: reviewReference deriva só da versão da sessão e não detecta mudança da fila calculada antes do fechamento

> **PR #1559 (Conselho, rascunho):** esta PR já remove ou corrige este trecho. Não aplicar esta correção se a #1559 for integrada. A #1559 reescreve relational-council-v3.ts e o contrato. Somem reviewReference, closeSessionV3, conselho_fechamento/conselho_fechamento_item e as operações close/reopen/decision/vote; a única escrita que fica é 'open'. A checagem 'review-conflict' e o snapshot de fechamento deixam de existir.

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/council/relational-council-v3.ts:79-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L79-L81) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | resolvido/removido pela #1559 |
| Lote(s) de origem | C10 |
| Outros locais | [`server/gradebook/application/council/relational-council-v3.ts:353`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L353)<br>[`server/gradebook/application/council/relational-council-v3.ts:681-682`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L681-L682)<br>[`src/features/gradebook/council/relational-council-page-v3.tsx:54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L54)<br>[`src/features/gradebook/council/relational-council-page-v3.tsx:906`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L906)<br>[`src/features/gradebook/council/use-relational-council-v3.ts:241`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/use-relational-council-v3.ts#L241)<br>[`tests/gradebook/council-v3/relational-council-service-v3.test.ts:303-314`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-service-v3.test.ts#L303-L314) |

**Evidência**

`````ts
relational-council-v3.ts:79-81
  function reviewReference(year: number, classId: number, version: number): string {
    return `council-review:${year}:${classId}:${version}`;
  }
:353  reviewReference: reviewReference(year, classId, version),
:760  if (currentVersion !== request.expectedVersion) return fail('version-conflict', currentVersion);
:681-682  if (workspace.session.reviewReference !== request.reviewReference)
    return fail('review-conflict', currentVersion);
UI: use-relational-council-v3.ts:241 `expectedVersion: workspace.session.version`; relational-council-page-v3.tsx:906 `reviewReference: workspace.session.reviewReference`; relational-council-page-v3.tsx:54 `'review-conflict': 'A revisão mudou. Confira a fila atual antes de fechar.'`. O único teste de review-conflict (tests/gradebook/council-v3/relational-council-service-v3.test.ts:303-314) usa uma referência forjada com versão antiga (5) e expectedVersion 6, combinação que a UI nunca envia.
`````

**Problema**

A referência de revisão é uma função pura de (ano, turma, versão): `return \`council-review:${year}:${classId}:${version}\`` (linhas 79-81, usada na 353). O mutate já recusa expectedVersion diferente da versão atual (linha 760), e a UI envia versão e referência tiradas do mesmo workspace (use-relational-council-v3.ts:241; relational-council-page-v3.tsx:906). Por isso a checagem `if (workspace.session.reviewReference !== request.reviewReference) return fail('review-conflict', ...)` (681-682) nunca dispara no fluxo real. Só o teste com referência forjada (relational-council-service-v3.test.ts:303-314) chega a ela. A versão da sessão só muda com comandos do Conselho. Importações manuais e a sincronização do OneDrive alteram notas, AM/REC, R/R e N/C, e com isso a elegibilidade e o resultado calculado, sem tocar em conselho_sessao. A tela suspende o refresh ao vivo justamente enquanto o operador digita a justificativa ou confirma o fechamento (page:883 `protectDrafts = ... sessionReason.length > 0 || confirmClose`; hook:192 retorna cedo com draftProtected). O closeSessionV3 relê o workspace e grava conselho_fechamento e conselho_fechamento_item (elegível, motivo, decisão, votos) com o estado atual, que pode diferir do que o Conselho conferiu: um aluno que perdeu a elegibilidade, ou motivo ou resultado trocados. Só o surgimento de um elegível pendente é barrado ('closure-blocked'). A mensagem existente 'A revisão mudou. Confira a fila atual antes de fechar.' (page:54) e o TEST_MATRIX F3-648-004 ('fechamento exige referência de revisão corrente') prometem uma proteção que não existe.

**Correção necessária (passo a passo, linha a linha)**

1) server/gradebook/application/council/relational-council-v3.ts, bloco de imports (linhas 1-28): acrescentar `import { yearResetDigestV1 } from '../../../student-portal/integration/year-reset/proof-v1';`. É o mesmo helper SHA-256 já usado em server/gradebook/application/import/relation-movement-review-v9.ts:3,19, sem serviço novo.
2) relational-council-v3.ts:79-81
ANTES:
function reviewReference(year: number, classId: number, version: number): string {
  return `council-review:${year}:${classId}:${version}`;
}
DEPOIS:
async function reviewReference(year: number, classId: number, version: number, students: readonly RelationalCouncilStudentV3[]): Promise<string> {
  const reviewed = students.map((s) => [s.id, s.eligibility.eligible, s.eligibility.code, s.eligibility.label, s.calculatedResult, s.decision?.code ?? null, s.vote?.favoraveis ?? null, s.vote?.contrarios ?? null]);
  const digest = await yearResetDigestV1(JSON.stringify(reviewed));
  return `council-review:${year}:${classId}:${version}:${digest.slice(0, 32)}`;
}
O rótulo entra no digest porque é o que closeSessionV3 grava em motivo_elegibilidade (linha 713).
3) relational-council-v3.ts:353 ANTES `reviewReference: reviewReference(year, classId, version),` DEPOIS `reviewReference: await reviewReference(year, classId, version, students),`. readWorkspace já é async e `students` está montado nas linhas 270-333.
4) Manter 681-682, que passam a recusar quando a fila calculada mudou. A UI já trata o caso: use-relational-council-v3.ts:254-258 relê o workspace em 'review-conflict', e page:54 mostra a mensagem existente. Nenhum texto de interface novo (regra #846).
5) Contrato: a forma não muda (shared/gradebook-contracts/council/relational-council-v3.ts:89 e :192, string trim de 8 a 200 caracteres; a nova referência tem cerca de 60). Como muda o significado de um campo compartilhado, registrar na issue e no TEST_MATRIX F3-648-004 que a referência passa a cobrir a fila calculada.
6) Testes: em tests/gradebook/council-v3/relational-council-service-v3.test.ts, acrescentar um caso: abrir, decidir os elegíveis, ler o workspace e alterar diretamente um fato sintético da turma (ex.: UPDATE gradebook.fechamento para um elegível passar a aprovado ou receber rec_rr_mask). Depois, 'close' com expectedVersion correto e a referência antiga deve retornar 'review-conflict'; reler e fechar com a nova referência deve retornar 'ready'. O caso 303-314 continua válido sem mudança. Os literais das suítes de UI (relational-council-review-fixes-v3.test.ts, relational-council-ui-v3.test.ts) são mocks e podem ficar.
7) Validar com npm run verify. No ambiente real: abrir o Conselho de uma turma, digitar a justificativa de fechamento (o refresh fica suspenso), importar uma planilha que altere AM/REC da turma e confirmar. Deve aparecer 'A revisão mudou...' e, após a releitura automática, o fechamento deve passar.

**Ganho**

O fechamento do Conselho, registro acadêmico permanente, passa a exigir que o snapshot gravado seja exatamente o que foi conferido. O código de conflito existente deixa de ser inalcançável.

**Risco / cuidados da correção**

Baixo. Muda apenas o valor opaco da referência. Fechamentos simultâneos a importações passam a pedir nova conferência, que é o comportamento prometido pela mensagem.

<details><summary>Notas da verificação</summary>

Verificador: Conferi no código atual (o HEAD a878a7e só acrescenta docs/auditoria em relação a f0b1f6c). O achado procede: reviewReference (linhas 79-81) depende só de (ano, turma, versão). O mutate recusa expectedVersion diferente da versão atual (760), e a UI tira os dois valores do mesmo workspace (use-relational-council-v3.ts:241 e page:906). Por isso o ramo 681-682 só é alcançado com um par forjado, como no teste 303-314. Encontrei uma evidência que reforça o achado: durante o fechamento o refresh ao vivo fica suspenso. Em relational-council-page-v3.tsx:883 temos `protectDrafts = studentDirty || sessionReason.length > 0 || confirmClose`, e em use-relational-council-v3.ts:192, `if (busy.command || draftProtected.current ...) return;`. Assim, uma importação manual ou do OneDrive feita enquanto a justificativa é digitada muda a fila sem aviso, e o closeSessionV3 grava o estado novo. O impacto residual é limitado, mas real: um aluno elegível novo sem decisão já é barrado por 'closure-blocked'. Escapam a perda de elegibilidade e a troca de motivo ou resultado, que vão para conselho_fechamento_item. Mantenho a severidade media. Ajustei o texto do problema e acrescentei ao digest o rótulo de elegibilidade, que é o valor gravado em motivo_elegibilidade (linha 713).

</details>

---

### BUG-005 · MÉDIA · Portão legado GRADEBOOK_PRODUCTION_ENABLED repetido em 8 handlers e ausente em 4 rotas que também escrevem no Banco

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 mantém o portão GRADEBOOK_PRODUCTION_ENABLED em council-routes-v1.ts e só remove o afterCommit. Com isso o portão fica nas linhas 65-73 (na base estava em 75-83; a referência 177-185 do achado não existe nem na base). Os outros handlers, server/env.ts e official-gradebook-database-v1.ts não mudam. Os arquivos de teste que definem a flag são os mesmos antes e depois: o teste do serviço do Conselho foi reescrito, mas continua definindo a flag.

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/http/view-preferences-routes-v1.ts:58-65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/view-preferences-routes-v1.ts#L58-L65) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | X3, C11 |
| Outros locais | [`server/gradebook/http/assessment-names-routes-v1.ts:73-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/assessment-names-routes-v1.ts#L73-L81)<br>[`server/gradebook/http/council-routes-v1.ts:177-185`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/council-routes-v1.ts#L177-L185)<br>[`server/gradebook/http/year-reset-routes-v1.ts:74-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/year-reset-routes-v1.ts#L74-L82)<br>[`server/gradebook/http/import-diagnostic-treatment-routes-v1.ts:85-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/import-diagnostic-treatment-routes-v1.ts#L85-L93)<br>[`server/gradebook/http/performance-routes-v1.ts:89-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L89-L96)<br>[`server/gradebook/http/operational-workspace-routes-v1.ts:40-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/operational-workspace-routes-v1.ts#L40-L43)<br>[`server/student-identity/reconciliation/http-v1.ts:64-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L64-L72)<br>[`server/env.ts:17-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L17-L32)<br>[`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L59) |

**Evidência**

`````ts
view-preferences-routes-v1.ts:58-65 (igual em assessment-names-routes-v1.ts:73-81, council-routes-v1.ts:177-185, year-reset-routes-v1.ts:74-82, import-diagnostic-treatment-routes-v1.ts:85-93, performance-routes-v1.ts:89-96, operational-workspace-routes-v1.ts:40-43, student-identity/reconciliation/http-v1.ts:64-72):
  const environment = env.RUNTIME_ENVIRONMENT ?? 'production';
  if (
    env.GRADEBOOK_STORAGE_PROVIDER !== 'postgres' ||
    !['production', 'local', 'preview'].includes(environment) ||
    (environment === 'production' && env.GRADEBOOK_PRODUCTION_ENABLED !== 'true') ||
    !env.GRADEBOOK_DATABASE
  )
    return failure('unavailable', 503);
Ausente em functions/api/gradebook/import-persistence.ts:148, import-diagnostics.ts:154, server/collector/frequency-http-v2.ts:62-66 e server/gradebook/http/onedrive-sync-routes-v1.ts.
official-gradebook-database-v1.ts:56-60 sempre define GRADEBOOK_DATABASE (objeto lazy, nunca falsy) e GRADEBOOK_D1: undefined; server/env.ts:55 já restringe RUNTIME_ENVIRONMENT ao enum; wrangler.jsonc não define GRADEBOOK_PRODUCTION_ENABLED (vem do painel).
GRADEBOOK_D1 só aparece em server/env.ts:17,32,73 e official-gradebook-database-v1.ts:59.
`````

**Problema**

Das quatro condições, três são sempre falsas dentro de withOfficialGradebookDatabaseV1 (provider já tratado pelo wrapper, ambiente já validado, GRADEBOOK_DATABASE sempre presente). A única efetiva é a flag de 'janela de produção' da era D1, aplicada de forma inconsistente: se alguém removê-la ou pô-la em 'false' para fechar o Banco, Desempenho, Conselho, nomes de avaliação, virada de ano e Conciliação ficam 503, mas Importação, Diagnósticos, Frequência e OneDrive continuam gravando. São ~60 linhas duplicadas e um interruptor que não faz o que aparenta.

**Correção necessária (passo a passo, linha a linha)**

Opção recomendada (enxugar): o Banco já está em produção (snapshot mostra escritas em view_state_v1 e conselho_*), então remover a flag.
1) Em cada handler listado, apagar o bloco environment/if e usar diretamente env.GRADEBOOK_DATABASE. Ex.: view-preferences-routes-v1.ts:58-65 → remover; linha 67 fica createViewPreferencesServiceV1(env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1). performance-routes-v1.ts:89-96 → currentPerformanceDatabaseV1 devolve env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1 (ou some). reconciliation/http-v1.ts:64-72 coreAvailableV1 → Boolean(env.GRADEBOOK_DATABASE) ou removida.
2) server/env.ts: remover GRADEBOOK_PRODUCTION_ENABLED e GRADEBOOK_D1 do Omit (linhas 17-18), do tipo (30, 32) e do schema (71, 73). official-gradebook-database-v1.ts:59 remover GRADEBOOK_D1.
3) Remover a variável GRADEBOOK_PRODUCTION_ENABLED do painel das Pages depois do deploy (configuração Cloudflare — fazer só com autorização).
4) Docs: docs/gradebook/D1_RUNTIME.md:23 e LEGACY_RUNTIME_970.md:201 passam a histórico.
Opção alternativa (manter o interruptor): mover o teste uma única vez para withOfficialGradebookDatabaseV1 (official-gradebook-database-v1.ts:48-49: configured = provider === 'postgres' && (env.RUNTIME_ENVIRONMENT !== 'production' || env.GRADEBOOK_PRODUCTION_ENABLED === 'true')), o que passa a cobrir também import, diagnósticos, frequência e tratamento, e apagar os 8 blocos.
5) Testes: os 11 arquivos de tests que setam GRADEBOOK_PRODUCTION_ENABLED (ex.: tests/gradebook/http/legacy-retirement-1079.test.ts, tests/gradebook/performance-http/performance-routes-v1.test.ts) — remover o campo do env de teste e os casos 'flag ausente → 503'.
6) Validação: npm run verify; em produção, Desempenho/Conselho/Importação respondem como antes.

**Ganho**

Remove ~60 linhas duplicadas, um gate morto em 3 de 4 condições e uma inconsistência que tornaria um 'fechamento' do Banco parcial.

**Risco / cuidados da correção**

Baixo; na opção alternativa, conferir que a flag está 'true' no painel antes do deploy, senão Importação e Frequência passam a responder 503.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C11** — A checagem de disponibilidade do armazenamento está copiada em 8 rotas, com condições redundantes e uma flag de ativação que não cobre a importação ([`server/gradebook/http/assessment-names-routes-v1.ts:73-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/assessment-names-routes-v1.ts#L73-L81))

  Correção proposta por esse lote:

  1) Confirmar em modo somente leitura (operador /cloudflare) que GRADEBOOK_PRODUCTION_ENABLED='true' em produção. A variável não está em wrangler.jsonc. Alterar ou apagar a variável no painel exige autorização e não faz parte desta correção.
  2) Escolher uma opção.
  Opção A, retirar a flag. Apagar o bloco em cada rota e chamar o serviço direto: assessment-names-routes-v1.ts:73-81, council-routes-v1.ts:75-83, import-diagnostic-treatment-routes-v1.ts:85-93, view-preferences-routes-v1.ts:58-65 e year-reset-routes-v1.ts:74-82. Em operational-workspace-routes-v1.ts, apagar relationalStorageReadyV2 (linhas 36-45) e o uso nas linhas 49-50. Em performance-routes-v1.ts:89-96, `currentPerformanceDatabaseV1` vira `return (env.GRADEBOOK_DATABASE ?? null) as GradebookPostgresWritePortV1 | null;`. Em server/student-identity/reconciliation/http-v1.ts:64-71, coreAvailableV1 vira `Boolean(env.GRADEBOOK_DATABASE)`. Remover GRADEBOOK_PRODUCTION_ENABLED de server/env.ts:18, 30 e 71. Nos testes, apagar as asserções do gate, e não só a propriedade, porque elas passariam a falhar: tests/gradebook/performance/relational-performance-v2.test.ts:494-501, 773-780 e por volta da 954; tests/gradebook/settings/year-reset-http-ui-v1.test.ts:97-104; tests/gradebook/operational-workspace/relational-workspace-v2.test.ts:435; tests/gradebook/audit-treatment/import-diagnostic-treatment-service-v1.test.ts:278; tests/gradebook/student-experience/names-http-v1.test.ts:65; tests/gradebook/council-v3/relational-council-service-v3.test.ts:478. Nos demais (legacy-retirement-1079.test.ts:76, live-after-commit-http-v1.test.ts:113, 138 e 159, teacher-assignment-maintenance-http-v1.test.ts:84, tests/student-portal/frontend-integration/admin-worker.ts:75), basta remover a propriedade.
  Opção B, manter a flag como interruptor real. Centralizá-la em official-gradebook-database-v1.ts:48-49: `const configured = provider === 'postgres' && (env.RUNTIME_ENVIRONMENT !== 'production' || env.GRADEBOOK_PRODUCTION_ENABLED === 'true');`. O banco preguiçoso passa a falhar no primeiro uso, cada handler devolve seu DTO 'unavailable', e o wrapper converte respostas ok em 503 (linhas 64-71). Assim a importação e a reconciliação também ficam cobertas. Apagar as oito cópias como na opção A. Reescrever os testes de gate listados acima para passarem por withOfficialGradebookDatabaseV1 e acrescentar um teste de que import-persistence responde 503 com a flag em 'false'. Efeito colateral: com a flag desligada, uma requisição inválida passa a devolver 400 em vez de 503.
  3) Trocar os helpers locais `response(value, status)` por `noStoreJsonV1(value, status)` (security.ts:33) em assessment-names, import-diagnostic-treatment, operational-workspace (noStoreJson), view-preferences, year-reset e onedrive-sync. Opcional: em operational-workspace-routes-v1.ts:31 e 34, usar `contractVersion: 2`, ajustando tests/gradebook/operational-workspace/operational-workspace-http-v1.test.ts:76 e 86, que hoje esperam `contractVersion: 1`.
  4) Validar com os testes HTTP de cada rota (tests/gradebook/http/*, tests/gradebook/performance-http/*, tests/gradebook/settings/*, tests/gradebook/operational-workspace/*, tests/gradebook/council-v3/*) e depois com `npm run verify`.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Conferido. Os blocos idênticos existem nos 8 handlers citados (ex.: view-preferences-routes-v1.ts:58-65; performance-routes-v1.ts:89-96; reconciliation/http-v1.ts:64-72). Todos rodam dentro de withOfficialGradebookDatabaseV1 (functions/[[path]].ts:497-510). Lá GRADEBOOK_DATABASE é sempre um objeto lazy, portanto truthy (official-gradebook-database-v1.ts:50-60), o provider é tratado pelo próprio wrapper (linhas 48-49 e 64-71), e validateEnv (server/env.ts:55) já limita RUNTIME_ENVIRONMENT ao enum com padrão 'production'. A única condição efetiva é GRADEBOOK_PRODUCTION_ENABLED. Ela falta em import-persistence.ts, import-diagnostics.ts, frequency-http-v2.ts e onedrive-sync-routes-v1.ts (o grep confirma), o que torna um 'fechamento' do Banco parcial. A correção oferece as duas saídas (remover, ou mover para o wrapper), lista os testes que setam a flag e condiciona a mudança no painel à autorização. Severidade média aceitável como dívida que causa risco operacional num interruptor inconsistente.

</details>

---

### BUG-006 · MÉDIA · Planilha ainda aberta (sonda de bloqueio) apaga a lista de origens e os vínculos indisponíveis do registro

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/link-rules-v1.ts:222-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L222-L249) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts:255-268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts#L255-L268)<br>[`server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts:283-299`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts#L283-L299)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:652-671`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L652-L671)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:711`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L711) |

**Evidência**

`````ts
link-rules-v1.ts:223-229 e 246-249. 'locked' conta como desfecho em que os vínculos foram lidos:
```ts
223 const READ_LINKS_V1: ReadonlySet<LinkRefreshOutcomeV1> = new Set([
227   'locked',
246    sources: READ_LINKS_V1.has(result.outcome) ? result.sources : file.sources,
247    unavailableLinks: READ_LINKS_V1.has(result.outcome)
```
run-link-refresh-v1.ts:313-314. A sonda devolve 'locked' antes de baixar ou ler qualquer vínculo, e por isso `sources: [...loader.sources]` (linha 293) vai vazio:
```ts
313    const blocked = await blockedBeforeDownloadV1(input, ports, destination);
314    if (blocked) return result(...blocked);
```
Simulação no commit atual: um arquivo com sources ['relacao','simulado1'] que termina uma tentativa 'locked' pela sonda fica com `sources= [] state= pending`.
`````

**Problema**

Da segunda tentativa de um arquivo aberto em diante, probeLockFirst é true (sync-coordinator-v1.ts:711). Se a sonda responde 'locked', finishLinkRefreshV1 troca `file.sources` por [] e `unavailableLinks` por 0. O coordenador decide quem atualizar quando uma origem é salva olhando `file.sources` (observeLinkSources, sync-coordinator-v1.ts:657-670). Assim, enquanto o professor mantém o arquivo aberto, os salvamentos da Relação e dos simulados não entram em `changed`. Quando o arquivo fecha, a atualização roda com `onlySources: file.changed`, pula como 'skip' as origens novas e não guarda o hash delas. Essas mudanças só chegam na conferência noturna ou num salvamento futuro. Durante a espera, o painel também mostra 0 origens e 0 vínculos indisponíveis.

**Correção necessária (passo a passo, linha a linha)**

1) run-link-refresh-v1.ts:59-82 (LinkRefreshResultV1). Acrescentar `/** The links were read: sources and unavailable links are complete. */ readonly linksRead?: boolean;`. É um tipo interno entre o coordenador e a própria rota /vinculos do mesmo Worker, não o contrato compartilhado.
2) run-link-refresh-v1.ts:278-299 e 320-326. Declarar `let linksRead = false;` antes do try, fazer `linksRead = true;` logo depois que refreshDestinationLinksV1 retornar e incluir `linksRead` no objeto montado por `result(...)`.
3) link-rules-v1.ts:246-249. Trocar `READ_LINKS_V1.has(result.outcome)` por `result.linksRead === true` e apagar READ_LINKS_V1 (222-229), que fica sem uso. expiredLinkResultV1 (322-334) não precisa mudar, porque ausente vale como não lido.
4) Testes. Em links-v1.test.ts, no caso 'asks first whether a file left open is still open', acrescentar `expect(result.linksRead).toBeFalsy()`. Novo teste de regra: finishLinkRefreshV1 com {outcome:'locked', sources:[], linksRead:false} mantém `sources` e `unavailableLinks` do arquivo; com linksRead:true, troca os dois.
5) Validar com `npx vitest run tests/gradebook/onedrive-sync/links-v1.test.ts`.

**Ganho**

Uma origem salva enquanto o professor está com a planilha aberta continua disparando a atualização. O painel mostra os números certos durante a espera.

**Risco / cuidados da correção**

Baixo. Arquivos antigos no armazenamento não têm o campo, e o código o trata como opcional.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. READ_LINKS_V1 (link-rules-v1.ts:223-229) inclui 'locked'. A sonda (run-link-refresh-v1.ts:264-270 e 313-314) devolve 'locked' antes de qualquer loader.load, e por isso result() leva sources [] e unavailable 0. Reproduzi: um arquivo com sources ['relacao','simulado1'] fica com []. O efeito é real. As 18 planilhas usam as mesmas origens, então a origem salva continua 'relevante' por causa das outras planilhas, e o hash conhecido é atualizado em sync-coordinator-v1.ts:666. Mas a planilha aberta não é marcada, porque file.sources está vazio (668-670), e perde a mudança. O campo linksRead passa no JSON de /vinculos, que não tem validação estrita (sync-coordinator-v1.ts:131-143). Um resultado sem o campo vale como não lido. A correção é correta e pequena.

</details>

---

### BUG-007 · MÉDIA · Contador único de tentativas mistura esperas e falhas: uma falha depois de 3 esperas desiste do vínculo

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/link-rules-v1.ts:275-318`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L275-L318) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/link-rules-v1.ts:44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L44)<br>[`server/gradebook/onedrive-sync/links/link-rules-v1.ts:84-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L84-L87)<br>[`server/gradebook/onedrive-sync/links/link-rules-v1.ts:169-181`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L169-L181)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:756-757`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L756-L757) |

**Evidência**

`````ts
link-rules-v1.ts:44 traz o comentário `Consecutive waits (open file) or failures, for the back-off.`, e todos os desfechos usam o mesmo `attempts`:
```ts
276    case 'locked':
277      return retry(backoffV1(LOCKED_BACKOFF_MS_V1, file.attempts), file.attempts + 1);
278    case 'changed-meanwhile':
279    case 'settling':
280      return retry(LINK_DESTINATION_SETTLE_MS_V1, file.attempts + 1);
281    case 'failed':
282      if (file.attempts + 1 < MAX_FAILURES_V1)
```
Na desistência, o estado volta a idle e as origens pendentes se perdem:
```ts
315    changed: [],
317    attempts: result.outcome === 'failed' ? file.attempts + 1 : 0,
```
Simulação no commit atual: locked, locked, locked e depois failed (GRAPH-503) terminou em `idle/att=4/due=null`. Settling três vezes e depois failed deu o mesmo resultado. Uma falha isolada vai para `pending/att=1/due=5min`.
`````

**Problema**

MAX_FAILURES_V1=4 deveria contar falhas seguidas. Como `attempts` também sobe a cada espera (arquivo aberto, salvamentos em sequência, arquivo alterado durante a gravação), basta uma falha passageira (503 da Graph, LEASE-EXPIRED, LINKS-UNREACHABLE) depois de 3 esperas para o vínculo ser abandonado. O Histórico registra 'links-failed' (sync-coordinator-v1.ts:756) e a planilha só volta a ser atualizada na próxima mudança de origem ou na conferência noturna. Professores deixam planilhas abertas por muito tempo, então 'locked' repetido é comum. Há dois efeitos a mais. O back-off de falha (5/15/60 min) e o de arquivo aberto (2/4/8/15 min) começam no degrau errado, porque herdam o contador do outro tipo. E a desistência grava `changed: []`. Quando uma origem é salva depois disso, requestLinkRefreshV1 (170) usa só a origem nova (`: sourceIds`), e as origens que tinham mudado antes da desistência ficam com valores velhos até a noite.

**Correção necessária (passo a passo, linha a linha)**

1) link-rules-v1.ts:275-284. Contar cada tipo de desfecho em sequência a partir de `file.lastOutcome`, que é o desfecho da tentativa anterior:
```ts
const streak = (kind: LinkRefreshOutcomeV1) => (file.lastOutcome === kind ? file.attempts : 0);
switch (result.outcome) {
  case 'locked': {
    const waits = streak('locked');
    return retry(backoffV1(LOCKED_BACKOFF_MS_V1, waits), waits + 1);
  }
  case 'changed-meanwhile':
  case 'settling':
    return retry(LINK_DESTINATION_SETTLE_MS_V1, streak(result.outcome) + 1);
  case 'failed': {
    const failures = streak('failed');
    if (failures + 1 < MAX_FAILURES_V1)
      return retry(backoffV1(FAILED_BACKOFF_MS_V1, failures), failures + 1);
    break;
  }
```
2) link-rules-v1.ts:310-318 (saída idle). Trocar `changed: [],` por `changed: result.outcome === 'failed' ? file.changed : [],` e trocar `attempts: result.outcome === 'failed' ? file.attempts + 1 : 0` por `attempts: result.outcome === 'failed' ? streak('failed') + 1 : 0`.
3) link-rules-v1.ts:169-170 (requestLinkRefreshV1). Sempre juntar com o que estava pendente. O caminho de sucesso deixa `changed: []`, e juntar [] com a lista nova dá a própria lista nova.
ANTES: `const changed = pending ? mergeChangedV1(file.changed, sourceIds) : sourceIds;`
DEPOIS: `const changed = mergeChangedV1(file.changed, sourceIds);`
A linha 171 continua certa, porque só usa `attempts` quando `lastOutcome === 'locked'`.
4) Testes em tests/gradebook/onedrive-sync/links-v1.test.ts, no describe das regras. (a) Três vezes 'locked' e depois 'failed' resultam em state 'pending', dueAt = NOW + 5 min e attempts 1. (b) Três vezes 'settling' e depois 'failed' dão o mesmo. (c) Quatro 'failed' seguidos resultam em idle com `changed` preservado, e um requestLinkRefreshV1 seguinte junta as origens. O teste atual 'an open file waits 2, 4, 8 and then 15 minutes' continua válido.
5) Validar com `npx vitest run tests/gradebook/onedrive-sync/links-v1.test.ts`.

**Ganho**

Uma falha passageira deixa de abandonar a atualização das planilhas abertas por muito tempo, e as mudanças anteriores não se perdem até a conferência noturna.

**Risco / cuidados da correção**

Baixo. Só a contagem por tipo e a preservação de `changed` mudam. O teto continua sendo 4 falhas seguidas.

<details><summary>Notas da verificação</summary>

Verificador: Reproduzi no commit atual. locked×3 seguido de failed termina em idle/att=4/due=null, e settling×3 seguido de failed dá o mesmo resultado. Um failed isolado vai para pending/5min. O comentário de MAX_FAILURES_V1 (link-rules-v1.ts:86-87) fala em 'failures in a row', mas attempts também sobe nas esperas (277 e 280). Os efeitos secundários também conferem. A desistência grava `changed: []` (315). requestLinkRefreshV1 (170), quando o estado é idle, não junta com o que estava pendente. O back-off também herda o contador do outro tipo de desfecho. A correção usa file.lastOutcome, que é o desfecho da tentativa anterior, e os testes atuais de links-v1.test.ts:1303-1321 e 1368-1394 continuam válidos. A severidade média é justa.

</details>

---

### BUG-008 · MÉDIA · Classe de token de matriz é lida e ignorada: SOMARPRODUTO((faixa>=6)*1) vira interseção implícita

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts:143-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts#L143-L148) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts:263-272`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts#L263-L272)<br>[`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:107-113`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L107-L113)<br>[`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:755-771`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L755-L771)<br>[`server/gradebook/onedrive-sync/links/recalc/formula-tokens-v1.ts:118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/formula-tokens-v1.ts#L118)<br>[`server/gradebook/onedrive-sync/links/recalc/formula-tokens-v1.ts:385`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/formula-tokens-v1.ts#L385) |

**Evidência**

`````ts
evaluate-v1.ts:143-148. A área só vira matriz em fórmula de matriz:
```ts
144 function operandV1(ctx: EvalContextV1, value: EvalValueV1): ScalarV1 | ArrayV1 {
146  if (isRefV1(value) && ctx.array && refSizeV1(value) > 1) return arrayOfRefV1(ctx, value);
147  return scalarOfV1(ctx, value);
```
formula-tokens-v1.ts:385 decodifica a classe (`const cls = ptg >= 0x20 ? CLASS_V1[ptg >> 5]! : null;`), mas um Grep por `cls` mostra que nenhum arquivo de avaliação a lê, e referenceOfTokenV1 (evaluate-v1.ts:265-272) a descarta. functions-v1.ts:111 repete a mesma regra em valueArgV1.
Execução no commit atual: SUMPRODUCT((A1:A3>5)*1), com a área de classe 'A' numa célula comum e A1:A3 = 10, 1, 10, deu `{"code":15}` (#VALOR!). O Excel dá 2. Na fixture FUNCOES (Calc!B41), SOMARPRODUTO só aparece com áreas puras, sem operador, então este caso não é coberto.
`````

**Problema**

No Excel, os argumentos de SOMARPRODUTO e as áreas de classe A são avaliados como matriz mesmo numa célula comum. É assim que funciona a forma de contar aprovados =SOMARPRODUTO((B2:B40>=6)*1), comum em planilhas de notas. O motor ignora a classe e aplica interseção implícita, o que dá #VALOR! ou um único valor da linha. Na maioria dos casos a prova com os valores antigos acusa divergência, e essas fórmulas e tudo que depende delas nunca são recalculados, além de gerarem notas 'não bateram com o Excel' no Histórico. Quando a interseção coincide com o valor salvo, por exemplo uma contagem 0 ou 1, a prova passa e o motor grava um resultado errado com os valores novos.

**Correção necessária (passo a passo, linha a linha)**

1) values-v1.ts:11-21 (RefV1). Acrescentar `/** An array-class operand (PtgAreaA…): read whole even outside an array formula. */ readonly forceArray?: boolean;`.
2) evaluate-v1.ts:265-272:
```ts
function referenceOfTokenV1(ctx: EvalContextV1, token: ReferenceTokenV1): RefV1 {
  const ref: RefV1 = token.k === 'area3d'
    ? refFromXtiV1(ctx, token.ixti, token)
    : { kind: 'ref', book: 'self', sheet: ctx.sheet, ...(token.k === 'area' ? { r1: token.r1, r2: token.r2, c1: token.c1, c2: token.c2 } : resolveAreaNV1(ctx, token)) };
  return token.cls === 'A' ? { ...ref, forceArray: true } : ref;
}
```
3) evaluate-v1.ts:146 e functions-v1.ts:111. Trocar `ctx.array` por `(ctx.array || value.forceArray === true)` em operandV1 e por `(ctx.array || arg.forceArray === true)` em valueArgV1.
4) Teste em tests/gradebook/onedrive-sync/recalc-v1.test.ts, no mesmo formato do teste do INDIRECT. Trocar Turma!J1, cujo valor salvo é 5, por `numberFormula(Uint8Array.from([0x65,0,0,0,0,5,0,0,0,3,0,3,0, 0x1e,6,0, 0x0c, 0x1e,1,0, 0x05, 0x42,1,0xe4,0]))`, que é SUMPRODUCT((D1:D6>=6)*1). Com os valores antigos de D1:D6 (9,5; 8; 5; 7,5; 10; 6) a conta dá 5, igual ao salvo. Esperar `mismatches` 0 e Turma!J1 = 4 depois da atualização (10; 8,5; 9; 7,5; 5; 5,5). Hoje esse caso sai como divergência.
5) Rodar de novo o teste 'one formula per function', que tem de continuar com 0 divergências, e depois `npm run verify`.

**Ganho**

Fórmulas de contagem e soma condicional com SOMARPRODUTO passam a ser recalculadas em vez de ficar sempre como estavam, e some o ruído de divergências no Histórico.

**Risco / cuidados da correção**

Uma área de classe A num contexto em que hoje dá certo por interseção passaria a ser lida como matriz. A prova com os valores antigos continua barrando qualquer diferença em relação ao Excel.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. A classe é decodificada (formula-tokens-v1.ts:385), mas é descartada em referenceOfTokenV1 (evaluate-v1.ts:265-272). operandV1 (146) e valueArgV1 (functions-v1.ts:111) só tratam a área como matriz quando ctx.array é verdadeiro. Executei SUMPRODUCT((A1:A3>5)*1) numa célula comum e o resultado foi #VALOR!; o Excel dá 2. Conferi os bytes do teste proposto: PtgAreaA 0x65 sobre D1:D6, PtgInt 6, '>=', PtgInt 1, '*', PtgFuncVar 228. O valor salvo de Turma!J1 na fixture é 5, e depois da atualização a conta dá 4. A abordagem pela classe preserva o comportamento do SE dentro de SOMARPRODUTO, cujos argumentos são de classe V. A severidade média é justa: a prova barra a maioria dos casos, mas há gravação errada quando a interseção coincide com o valor salvo.

</details>

---

### BUG-009 · MÉDIA · ÍNDICE de uma faixa de uma linha com índice único devolve #REF! em vez da célula

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:694-708`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L694-L708) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:710-732`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L710-L732) |

**Evidência**

`````ts
functions-v1.ts:697 e 703-704. O limite é testado antes da regra da faixa de uma linha, e com isso essa regra só vale para r=1:
```ts
697  if (r < 0 || c < 0 || r > rows || c > cols) return errorV1(ERR_V1.REF);
...
703  if (rr !== null && cc === null && rows === 1)
704    return { ...source, c1: source.c1 + r - 1, c2: source.c1 + r - 1 };
```
Execução no commit atual com B1:E1 = a, b, c, d: INDEX(B1:E1,3) deu `{"code":23}` (#REF!) e INDEX(B1:E1,1) deu "a". O Excel devolve "c" no primeiro caso. Em indexOfArrayV1 (711-720), a troca de linha por coluna é feita antes do teste de limite, como deve ser.
`````

**Problema**

=ÍNDICE($B$1:$M$1;CORRESP(...)) é a forma usual de busca horizontal, por exemplo para pegar o título de uma coluna ou o valor de um bimestre. O motor devolve #REF! sempre que o índice é maior que 1. Se, com os valores antigos, o CORRESP dava 1, a prova passa. Com os valores novos, o índice passa de 1, e o motor grava #REF! na célula e nas que dependem dela. Esse erro pode ser lido como nota até o Excel recalcular.

**Correção necessária (passo a passo, linha a linha)**

functions-v1.ts:694-708. Tratar a faixa de uma linha antes de testar os limites e apagar o ramo que fica inalcançável:
```ts
function indexOfRefV1(source: RefV1, r: number, c: number): EvalValueV1 {
  const rows = source.r2 - source.r1 + 1;
  const cols = source.c2 - source.c1 + 1;
  // A one-row reference takes a lone index as its column (INDEX(B1:M1, 3) is D1).
  if (rows === 1 && c === 0 && r > 0) return indexOfRefV1(source, 1, r);
  if (r < 0 || c < 0 || r > rows || c > cols) return errorV1(ERR_V1.REF);
  if (r === 0 && c === 0) return source;
  if (r === 0 && cols === 1) return source;
  const rr = r === 0 ? null : source.r1 + r - 1;
  let cc: number | null = source.c1 + c - 1;
  if (c === 0) cc = cols === 1 ? source.c1 : null;
  if (rr === null || cc === null) return unsupportedV1('INDEX of a whole row or column');
  return { ...source, r1: rr, r2: rr, c1: cc, c2: cc };
}
```
As linhas 703-704 saem. A linha 699 (`{ ...source, c1: source.c1, c2: source.c1 }`) é uma cópia sem efeito e vira `return source`.
Teste: criar tests/gradebook/onedrive-sync/recalc-functions-v1.test.ts, ou um bloco em recalc-v1.test.ts, que chame `functionByNameV1('INDEX')!` com um EvalContextV1 mínimo (cellValue, cellsIn, model vazio), como no script de verificação. Casos: INDEX(B1:E1,3) dá a ref de D1, INDEX(B1:E1,5) dá #REF! e INDEX(A1:A10,2) continua como hoje. Validar com vitest desse arquivo.

**Ganho**

Buscas horizontais com ÍNDICE/CORRESP passam a ser recalculadas corretamente, e acaba o risco de gravar #REF! numa nota.

**Risco / cuidados da correção**

Baixo. Só muda o caso de faixa de uma linha com índice maior que 1, que hoje está errado.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. A linha 697 testa r > rows antes do ramo de 703-704, que por isso só vale para r=1. Executei INDEX(B1:E1,3) e o resultado foi #REF!, enquanto INDEX(B1:E1,1) deu "a". indexOfArrayV1 (714-717) faz a troca de linha por coluna antes do teste de limite, como deve ser. A reescrita proposta mantém os demais casos: INDEX(A1:A10,2), r=0/c=0 e uma coluna. Mantém também o comportamento atual para c=0 explícito, que já era tratado igual a omitido. A severidade média é justa, porque o #REF! é gravado quando o CORRESP passa de 1 só com os valores novos.

</details>

---

### BUG-010 · MÉDIA · Recálculo grava resultado errado, sem aviso, quando uma fórmula da cadeia não pode ser decodificada

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:455-474`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L455-L474) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial; reconfirmado por 2ª verificação independente (impacto real) |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:240-243`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L240-L243)<br>[`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:396-406`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L396-L406)<br>[`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:409-420`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L409-L420)<br>[`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:1038-1047`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L1038-L1047)<br>[`server/gradebook/onedrive-sync/links/recalc/formula-tokens-v1.ts:368-373`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/formula-tokens-v1.ts#L368-L373)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:778-779`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L778-L779) |

**Evidência**

`````ts
recalc-v1.ts:463-471. Quando o decodificador recusa a fórmula, a unidade fica sem nenhum precedente:
```ts
463  if (unit.problem) return;
465  try {
466    tokens = unitTokensV1(model, unit);
467  } catch (cause) {
468    unit.problem =
469      cause instanceof UnsupportedFormulaError ? cause.reason : 'formula could not be read';
470    return;
471  }
```
recalc-v1.ts:1030-1031. Só entra na cadeia a unidade que lê um vínculo conhecido:
```ts
1030  const starts = units
1031    .filter((unit) => input.proveAll || (unit.external && readsChange(unit)))
```
recalc-v1.ts:1039-1042. Fora da cadeia, só INDIRECT e OFFSET bloqueiam o recálculo:
```ts
1041      !inChain.has(u.id) && (u.problem?.startsWith('INDIRECT') || u.problem?.startsWith('OFFSET')),
```
formula-tokens-v1.ts:368-373 recusa qualquer token fora da lista. Entre eles estão PtgArray 0x20/0x40/0x60, que é a constante de matriz {…}, e PtgList 0x18, que é a referência estruturada de tabela.
Verificação no commit atual: rodei um script no scratchpad, sem alterar o repositório. Na planilha sintética RECALC_DESTINO_V1, troquei a fórmula de Turma!C1 por uma que contém PtgArray e chamei refreshDestinationLinksV1 com recalculate=true. O relatório veio {dependent:32, writtenCells:32, skipped:0, mismatches:0, blocked:null}. O motor gravou Turma!H1=7,5, mas o Excel daria 7,5833: D1 deveria virar 10 com o vínculo novo e ficou em 9,5.
`````

**Problema**

Uma fórmula que o motor não decodifica fica com `problem` preenchido, mas sem precedentes e com `external=false`. Isso vale para constantes de matriz como =SE(OU(B5={"F";"FT"});0;B5), referências a tabela, atributos desconhecidos, 'array or shared formula without its group' (linhas 240-243) e nomes definidos que não decodificam (linhas 400-405). Por isso ela nunca entra na cadeia, já que chainV1 só alcança unidades pelos precedentes, e também não conta como 'unknowable'. Outra fórmula que leia essa célula e também leia uma célula da cadeia é recalculada com o valor salvo ANTIGO dela. O motivo é que dependsOnV1 (862-896) só conhece donos que estão na cadeia, e contextV1.cellValue (551-555) cai no valor guardado no arquivo. A prova com os valores antigos não percebe nada, porque o valor salvo bate com os valores antigos. Resultado: o motor grava um número que o Excel não daria, e o relatório não traz motivo nem divergência. A gravação com recálculo é relida pela leitura automática (acknowledgeLinkWrite em sync-coordinator-v1.ts:779 ignora gravações com recalc.cells>0), então uma nota errada pode chegar ao Banco antes de alguém abrir e salvar a planilha. Há uma variante na linha 419: como o problema é gravado com `unit.problem ??=`, um INDIRECT com endereço calculado que vem depois de outro problema não é registrado, e a unidade escapa do bloqueio das linhas 1039-1047.

**Correção necessária (passo a passo, linha a linha)**

1) recalc-v1.ts:1027-1032. Fazer de toda unidade com problema de leitura um ponto de partida da cadeia. INDIRECT e OFFSET ficam de fora e continuam bloqueando como hoje.
ANTES:
```ts
const starts = units
  .filter((unit) => input.proveAll || (unit.external && readsChange(unit)))
  .map((unit) => unit.id);
```
DEPOIS:
```ts
/** What it reads is not known (not decoded): left as it is, and so is everything that reads it. */
const unreadable = (unit: UnitV1) => unit.problem !== null && !unit.computedAddress;
const starts = units
  .filter((unit) => input.proveAll || unreadable(unit) || (unit.external && readsChange(unit)))
  .map((unit) => unit.id);
```
Com isso a unidade entra na cadeia e skipReasonV1 (653) devolve o próprio `problem`. Todos os leitores, diretos e indiretos, recebem 'depends on a cell left as it is' (650-651), porque runPassV1 percorre a ordem topológica.
2) recalc-v1.ts:86-103, 268-282, 414-419 e 1039-1042. Acrescentar `computedAddress: boolean` em UnitV1 e em newUnitV1, com valor inicial false. Em functionReferenceV1, trocar `unit.problem ??= 'OFFSET …'` e `unit.problem ??= 'INDIRECT with a computed address'` por `unit.computedAddress = true; unit.problem ??= …`. O filtro de 1039-1042 passa a ser `!inChain.has(u.id) && u.computedAddress`. Isso acaba com o mascaramento pelo `??=`.
3) run-link-refresh-v1.ts:93-112 (REASONS_PT_V1). Acrescentar uma tradução para os motivos de leitura ('token 0x…', 'truncated tokens', 'attribute …', 'relative 3D reference', 'array or shared formula without its group', 'formula could not be read', 'name could not be read'), por exemplo 'fórmula que o motor não lê'. Assim o Histórico não mostra texto em inglês.
4) Teste em tests/gradebook/onedrive-sync/recalc-v1.test.ts, reaproveitando editFormulaCell e numberFormula: `const broken = await editFormulaCell(RECALC_DESTINO_V1, TURMA, 0, 2, numberFormula(Uint8Array.of(0x40)))` e depois `const result = await refresh(broken, true)`. Esperar que after.get('Turma!H1') continue igual ao valor anterior, que `result.recalc.reasons['token 0x40']` seja 1 e que `reasons['depends on a cell left as it is']` seja maior ou igual a 1. O teste 'a computed INDIRECT' tem de continuar passando sem mudança.
5) Validar com `npx vitest run tests/gradebook/onedrive-sync/recalc-v1.test.ts` e, no head final, com `npm run verify`.

**Ganho**

Fecha a única via encontrada em que o motor grava, sem aviso, um resultado diferente do Excel, que pode virar nota errada importada para o Banco. Além disso, a fórmula não lida passa a aparecer no Histórico com o motivo.

**Risco / cuidados da correção**

Planilhas com fórmulas que o motor não lê terão mais células 'deixadas como estavam', e os números dependent/skipped do painel sobem. O comportamento fica mais conservador e nunca grava valor errado.

<details><summary>Notas da verificação</summary>

Verificador: Reproduzi no commit atual com um script no scratchpad, sem tocar no repositório. Troquei Turma!C1 por uma fórmula com PtgArray (0x40). O relatório veio {dependent:32, writtenCells:32, skipped:0, mismatches:0, blocked:null}. O motor gravou H1=7,5, enquanto o Excel dá 7,5833, e D1 ficou em 9,5, quando deveria ser 10. No código, dependenciesV1 (recalc-v1.ts:463-471) sai sem precedentes e com external=false. Por isso a unidade não entra em starts (1030-1032) e não é pega pelo bloqueio de 1039-1047, que só olha INDIRECT/OFFSET. contextV1.cellValue (551-555) então usa o valor salvo. Como acknowledgeLinkWrite (sync-coordinator-v1.ts:779) ignora gravações com recalc.cells>0, a gravação com recálculo é relida e o valor errado chega à leitura de notas. A correção proposta está certa: skipReasonV1 (653) devolve o próprio problem e os leitores recebem 'depends on a cell left as it is'. O teste do INDIRECT continua valendo. A severidade alta é justa, porque uma nota errada é gravada sem aviso. Vale notar que a validação documentada ('446.415 fórmulas… nenhuma deixada de lado') não teria como enxergar essas fórmulas, já que elas nunca entram na cadeia.

2ª verificação: O defeito existe e eu o reproduzi. A severidade justa é média, não alta: o recurso é opcional e está desligado por padrão, e a validação nas planilhas reais indica que o caso não ocorre hoje.

**Onde o código falha** (HEAD 3eead67; o diff para f0b1f6c em server/gradebook/onedrive-sync/ é vazio):

- **Fórmula não decodificada fica sem precedentes.** Em recalc-v1.ts:463-471, quando o decodificador recusa a fórmula, a unidade recebe `problem`, fica sem precedentes e com `external=false`. O decodificador recusa, por exemplo, PtgArray (0x20/0x40/0x60) e PtgList (0x18): formula-tokens-v1.ts:368-373 cai em binaryReaderV1 e lança 'token 0x…'.
- **Ela nunca entra na cadeia.** Os pontos de partida exigem `unit.external && readsChange(unit)` (recalc-v1.ts:1030-1031). Além disso, chainV1 (840-859) só alcança uma unidade pelos precedentes que ela lê.
- **Não bloqueia o recálculo.** O bloqueio de 1039-1042 só vale para problemas que começam com 'INDIRECT' ou 'OFFSET'.
- **O leitor usa o valor antigo.** dependsOnV1 (867-870) só conhece donos que estão na cadeia, e contextV1.cellValue (551-555) cai no valor salvo no arquivo. Uma fórmula da cadeia que lê essa célula é calculada com um valor velho misturado a valores novos.
- **A prova não percebe.** proofV1 (935-958) calcula com os valores antigos do vínculo, e com eles o valor salvo é coerente.
- **Nada é reportado.** O relatório sai sem motivo e sem divergência.

**Reprodução** (script no scratchpad, repositório intocado):

- Montagem: na planilha sintética RECALC_DESTINO_V1, Turma!C1 é MÍNIMO(10;SOMA(B1;5)). Acrescentei um byte 0x40 ao rgce original dessa fórmula. D1 arredonda C1 com MOD/INT, e H1 é MÉDIA(D1:D6).
- Relatório: {dependent:32, writtenCells:32, skipped:0, mismatches:0, blocked:null}.
- C1 e D1 ficaram em 9,5, o valor salvo antigo; o recálculo normal dá 10. G1 continuou "Ana - 9,5".
- H1 foi gravado como 7,5. O Excel daria 7,5833, e o valor salvo era 7,6667. Ou seja, o motor gravou um número que não é nem o antigo nem o correto, sem nenhum aviso.
- Rodei recalculateLinkedCellsV1 com proveAll nos fixtures DESTINO e FUNCOES: nenhum tem fórmula que o decodificador recuse. Por isso a correção proposta não altera as expectativas dos testes atuais.

**Impacto:**

- Isso viola a condição expressa da BN-DEC-048: fórmula da cadeia que não pode ser calculada com certeza não deve ser gravada, e deve aparecer no painel.
- A gravação com recálculo é relida pela leitura automática: acknowledgeLinkWrite retorna cedo quando recalc.cells>0 (sync-coordinator-v1.ts:779). Assim, uma nota calculada errada pode entrar no Banco.
- O erro dura até alguém abrir e salvar a planilha no Excel. A marca "recalcular ao abrir" é mantida.

**Por que não é alta:**

1. O "Recalcular células" começa desligado e está em teste. Ele só roda com settings.recalc === true (link-rules-v1.ts:96-100). Ver também a BN-DEC-048 ("Começa desligado") e NOTAS_ONEDRIVE_SYNC.md:178.
2. Só vale para .xlsb (recalc-v1.ts:1014-1015).
3. Exige ao mesmo tempo:
   - uma fórmula que o decodificador recuse (constante de matriz como {"F";"FT"}, referência estruturada de tabela, referência 3D relativa em fórmula compartilhada, atributo desconhecido) no caminho de uma célula de vínculo que mudou;
   - outra fórmula que leia essa célula e também leia uma célula da cadeia.
4. A validação de 19/11/2026 (NOTAS_ONEDRIVE_SYNC.md:189-190) é evidência de que o caso não ocorre hoje. Nela houve mudança simulada nos vínculos das 18 planilhas reais dos professores e comparação com o recálculo completo do Excel em 1.027.856 células. A única diferença foi HOJE(). Se houvesse uma fórmula não decodificada dependendo dos vínculos, ela teria ficado com o valor antigo e apareceria como diferença. Portanto, a observação do verificador de que a validação "não teria como enxergar" esse caso vale para a prova das 446.415 fórmulas, mas não para essa comparação com o Excel.
5. Não há exploração por atacante externo. Só quem já edita a planilha do professor cria a condição, e essa pessoa pode digitar qualquer valor.

**Variante da linha 419:** é real, mas rara. Ela exige um nome com referência relativa e, na mesma fórmula, um INDIRECT com endereço calculado, porque o `??=` mascara o problema do INDIRECT. Com o passo 1 da correção, essa unidade passa a ser ponto de partida e o risco desaparece.

**Correção proposta:** está correta e completa. Tornar ponto de partida toda unidade com problema que não seja de endereço calculado coloca na cadeia todo leitor dela, direto ou transitivo. skipReasonV1 (647-653) devolve o próprio `problem` para a unidade, e os leitores recebem 'depends on a cell left as it is'. INDIRECT e OFFSET fora da cadeia continuam bloqueando como hoje. O custo é mais ruído: entradas "deixadas como estavam" no Histórico em planilhas com fórmulas que o motor não lê, mesmo quando elas não dependem do vínculo. É conservador e não grava valor errado. Uma alternativa "mais precisa", que só puxasse a unidade não lida quando um leitor direto estivesse na cadeia, deixaria escapar leitores indiretos. Por isso a versão proposta é a adequada.

</details>

---

### BUG-011 · MÉDIA · Recálculo parcial zera os valores pendentes e a gravação seguinte pode calcular sobre uma célula deixada como estava

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:533-546`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L533-L546) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C13 |
| Outros locais | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:74-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L74-L85)<br>[`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:640-654`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L640-L654)<br>[`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:862-896`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L862-L896)<br>[`server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts:36-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts#L36-L45) |

**Evidência**

`````ts
refresh-links-v1.ts:542-543:
```ts
542  // Results brought up to date: nothing pending any more.
543  if (report?.blocked === null) return null;
```
`blocked === null` também vale quando o relatório tem `skipped > 0`, ou seja, unidades da cadeia deixadas como estavam: TEXTO, função volátil, divergência na prova, referência circular (recalc-v1.ts:1057-1075). recalc-v1.ts:867-870. dependsOnV1 só conhece donos que estão na cadeia:
```ts
868  for (const id of inChain)
869    for (const cell of units[id]!.cells)
870      owner.set(cellIdV1(units[id]!.sheet, cell.row, cell.col), id);
```
O comentário de 74-80 diz que os valores pendentes deixam de existir quando 'a recalculation brings the results up to date'. Um recálculo parcial não faz isso.
`````

**Problema**

Exemplo com a fixture.
Gravação 1: o vínculo L muda. K1=TEXTO(D1;"0,0") fica como estava, pelo motivo 'function TEXT'. U'=K1&M, que lê K1, também fica, com 'depends on a cell left as it is'. Como o relatório não está bloqueado, pendingAfterWriteV1 (refresh-links-v1.ts:542-543) zera os pendentes. O comentário de 74-80, porém, só prevê isso quando 'a recalculation brings the results up to date'.
Gravação 2: só o vínculo M muda. starts (recalc-v1.ts:1030-1032) contém só quem lê M, então U' entra na cadeia e K1 não. dependsOnV1 (862-896) só conhece donos que estão na cadeia, e contextV1.cellValue (551-555) usa o K1 salvo, calculado pelo Excel com o L antigo. A prova passa, porque o Excel salvou U' com esse mesmo K1 e com o M antigo. O motor grava U' = K1 antigo & M novo, um valor que o Excel não daria.
Isso vale para qualquer unidade deixada de lado numa gravação (TEXTO, VALOR, PROCX, MÁXIMOSES, função volátil, divergência na prova, referência circular) cujos leitores também dependam de outro vínculo, desde que ninguém salve a planilha entre as duas gravações. Se alguém salvar, pendingForVersionV1 descarta os pendentes pela versão.
A solução de cair em nextPendingV1 quando skipped>0 não serve. Ela restaura os valores antigos de L, e as células que o motor já regravou corretamente com o L novo passam a divergir na prova. Isso gera avisos falsos de 'não bateram com o Excel' e deixa de lado trechos que estavam certos.

**Correção necessária (passo a passo, linha a linha)**

Correção recomendada: precisa e sem divergências falsas.
1) refresh-links-v1.ts:81-85 (PendingLinkValuesV1). Acrescentar `/** Formulas a recalculation left as they are ('ABA\u0000linha\u0000coluna'): their saved results still follow older values. */ readonly stale?: readonly string[];`.
2) recalc-v1.ts:1005-1013. Acrescentar `readonly stale?: ReadonlySet<string>` à entrada. Logo depois de unitsV1 (1018):
```ts
const staleKey = (u: UnitV1) => `${model.sheets[u.sheet]!.name.toLocaleUpperCase('pt-BR')}\u0000${u.row}\u0000${u.col}`;
const staleIds = input.stale?.size ? units.filter((u) => input.stale!.has(staleKey(u))).map((u) => u.id) : [];
```
Em 1030-1032, incluir staleIds em `starts`. Trocar a linha 1050 por:
```ts
const circular = new Map<number, string>([
  ...[...cyclic].map((id) => [id, 'circular reference'] as const),
  ...staleIds.map((id) => [id, 'left as it is in an earlier update'] as const),
]);
```
Assim a unidade fica fora da prova (1051) e da gravação (1057), e quem a lê recebe 'depends on a cell left as it is' nas duas passadas.
3) recalc-v1.ts:49-64 (RecalcReportV1). Acrescentar `readonly leftAside: readonly string[]`, preenchido com `[...result.failed.keys()].map((id) => staleKey(units[id]!))`. Em blockedRecalcReportV1 (821-832), usar `leftAside: []`.
4) refresh-links-v1.ts:542-543.
ANTES: `if (report?.blocked === null) return null;`
DEPOIS:
```ts
if (report?.blocked === null) {
  if (report.leftAside.length === 0) return null;
  if (report.leftAside.length > PENDING_MAX_CELLS_V1) return { overflow: true, cells: [] };
  return { overflow: false, cells: [], stale: report.leftAside };
}
```
5) refresh-links-v1.ts:139-161 (nextPendingV1, recálculo desligado ou bloqueado). Preservar `pending?.stale` no retorno, também quando `kept.size === 0`. Em 567-570, passar `stale: new Set(pending?.stale ?? [])` a recalculateLinkedCellsV1.
6) run-link-refresh-v1.ts:39-45 (pendingForVersionV1). Devolver também `stale`.
7) workers/notas-onedrive-sync/index.ts (pendingLinksInputV1, ≈398-407). Aceitar `stale` ausente ou array de strings.
8) run-link-refresh-v1.ts:93-112. Acrescentar `[/^left as it is in an earlier update$/u, 'deixada como estava numa atualização anterior']`.
9) Testes em tests/gradebook/onedrive-sync/recalc-v1.test.ts.
- A linha 439 passa a esperar `second.pending?.stale` contendo as chaves de Turma!K1 e L1.
- Teste novo: gravação 1 com recálculo; gravação 2 com `pending: first.pending` e uma origem que muda só outra célula. Esperar `mismatches: 0` e Turma!K1/L1 iguais aos de antes.
10) Atualizar docs/gradebook/NOTAS_ONEDRIVE_SYNC.md, seção 'Valores pendentes' (≈203-209).
Alternativa mínima, de uma linha: `if (report?.blocked === null) return report.skipped === 0 ? null : { overflow: true, cells: [] };`. Com ela, a gravação seguinte mostra 'a planilha espera o Excel recalcular uma atualização anterior' (tradução já existe na linha 105) até alguém salvar, e a linha 439 do teste passa a esperar `{ overflow: true, cells: [] }`. É segura e não gera divergências falsas. Porém, se a correção do índice 0 também for aplicada, planilhas com fórmula não lida passariam a recalcular só uma vez por salvamento.
Validar com `npx vitest run tests/gradebook/onedrive-sync/recalc-v1.test.ts` e, no head final, com `npm run verify`.

**Ganho**

Mantém a promessa do recálculo de só gravar o que o Excel daria igual também em gravações seguidas.

**Risco / cuidados da correção**

A correção mínima deixa mais células como estavam depois de um recálculo parcial, até alguém abrir a planilha. A alternativa precisa muda o formato de pendingLinks, que é armazenamento interno do coordenador.

<details><summary>Notas da verificação</summary>

Verificador: O defeito existe. pendingAfterWriteV1 (refresh-links-v1.ts:542-543) zera os pendentes mesmo com skipped>0. Na gravação seguinte, quem lê uma unidade deixada de lado é calculado com o valor salvo dela, que está velho, porque dependsOnV1 só conhece donos dentro da cadeia. A correção mínima proposta, porém, é inadequada. Ela cai em nextPendingV1, que devolve os valores antigos do vínculo L. Na gravação seguinte, as células que o motor já regravou corretamente com o L novo (D1, E1…) passam a divergir na prova, e volta o aviso 'N fórmula(s) não bateram com o Excel', exatamente o que pendingLinks foi criado para eliminar (NOTAS_ONEDRIVE_SYNC.md, 'Caso que motivou'). Além disso, ela quebraria o teste recalc-v1.test.ts:439 (`expect(second.pending).toBeNull()`), porque RECALC_DESTINO_V1 tem Turma!K1 =TEXTO (skipped 2), e a correção não cita isso. Mantenho a severidade média: nas 18 planilhas reais nenhuma fórmula ficou de lado (docs:189), então o caso é menos comum.

</details>

---

### BUG-012 · MÉDIA · Laço de alarmes imediatos no coordenador quando há arquivo pendente que não pode iniciar (disjuntor aberto ou arquivo removido)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/sync-rules-v1.ts:405-421`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-rules-v1.ts#L405-L421) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C12 |
| Outros locais | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:487-495`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L487-L495)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1380-1409`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1380-L1409)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1393-1396`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1393-L1396)<br>[`server/gradebook/onedrive-sync/sync-rules-v1.ts:194-210`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-rules-v1.ts#L194-L210)<br>[`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:206`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L206) |

**Evidência**

`````ts
sync-rules-v1.ts:200-201 `if (!settings.enabled || settings.paused || (breakerUntil !== null && breakerUntil > now)) return [];` e :207 `.filter((file) => file.state === 'pending' && !file.removed && (file.dueAt ?? 0) <= now)` — filesToStartV1 não inicia nada com disjuntor aberto nem arquivo removido.
sync-rules-v1.ts:406-409 `function wakeMomentsV1(file) { if (file.state === 'pending' && file.dueAt !== null) return [file.dueAt]; ...` e :418-420 `const moments = files.flatMap(wakeMomentsV1); if (breakerUntil !== null && breakerUntil > now) moments.push(breakerUntil); return ... Math.max(now, Math.min(...moments));` — nextWakeV1 conta todo pendente vencido, sem os mesmos filtros.
sync-coordinator-v1.ts:1386-1387 `const files = active ? this.files() : ...; const next = nextWakeV1(files, this.meta('breakerUntil', null), now);` e :1408 `await this.wakeAt(Math.min(...candidates));`; alarm() termina sempre em scheduleNext (:968).
sync-coordinator-v1.ts:487-495 'read-now': `if (file && file.state !== 'reading') this.saveFile({ ...file, state: 'pending', dueAt: Date.now(), processedHash: null, memory: null });` — não verifica file.removed (o botão só fica desabilitado pelo último status, onedrive-sync-page-v1.tsx:206, atualizado a cada 10–60 s).
sync-coordinator-v1.ts:1393-1396 `pollAt = ... Math.max(now + 1_000, (lastDeltaAt ?? 0) + POLL_MS)` ignora graphBackoffUntil/breakerUntil, que bloqueiam lookAtOneDrive (:1006-1009).
Execução (node --experimental-strip-types sobre o módulo puro): disjuntor aberto por mais 14 min + 1 arquivo pendente vencido → filesToStartV1 = 0 e nextWakeV1 − now = 0; arquivo removido pendente → 0 e 0.
`````

**Problema**

O agendamento do próximo alarme e a decisão de iniciar leituras usam regras diferentes. (1) Disjuntor: após 5 falhas transitórias seguidas (ex.: banco indisponível — DATABASE-UNAVAILABLE é 'failed'), os arquivos que falharam ficam 'pending' com dueAt = +60 s. Passado esse minuto, nextWakeV1 devolve `now`; alarm() não faz nada (lookAtOneDrive bloqueado pelo disjuntor, startReads não inicia nada) e scheduleNext chama wakeAt(now). Como getAlarm() devolve null durante a execução do alarme, setAlarm(now) é sempre gravado e o alarme dispara de novo imediatamente, sem pausa, até o fim do disjuntor (~14 min). (2) Arquivo removido: 'Ler agora' num arquivo que acabou de ser apagado/movido (painel com status defasado, ou chamada direta à API) deixa o registro 'pending' + removed; filesToStartV1 nunca o inicia, a conferência noturna não o corrige (:1162 só trata `!file.removed`) e rereadFileV1 devolve arquivos removidos sem mudança — o laço dura indefinidamente enquanto a leitura estiver ligada e não pausada. (3) Variante leve: durante backoff da Graph ou disjuntor com 'editPollUntil' ativo (até 25 min), pollAt = now+1 s e o coordenador acorda a cada segundo sem conseguir consultar nada. Consequência: milhares a dezenas de milhares de invocações de alarme do Durable Object (cobradas como requisições, objeto nunca ocioso, leituras SQLite e JSON.parse de todos os arquivos a cada volta) sem nenhum progresso, justamente durante incidentes.

**Correção necessária (passo a passo, linha a linha)**

1) sync-rules-v1.ts:405-421 — alinhar o despertar aos mesmos portões de filesToStartV1.
ANTES:
```ts
function wakeMomentsV1(file: SyncFileV1): number[] {
  if (file.state === 'pending' && file.dueAt !== null) return [file.dueAt];
  if (file.state === 'reading' && file.leaseUntil !== null) return [file.leaseUntil];
  return [];
}
...
  const moments = files.flatMap(wakeMomentsV1);
  if (breakerUntil !== null && breakerUntil > now) moments.push(breakerUntil);
```
DEPOIS:
```ts
function wakeMomentsV1(file: SyncFileV1, trippedUntil: number | null): number[] {
  if (file.state === 'reading' && file.leaseUntil !== null) return [file.leaseUntil];
  if (file.state !== 'pending' || file.removed || file.dueAt === null) return [];
  return [trippedUntil === null ? file.dueAt : Math.max(file.dueAt, trippedUntil)];
}
export function nextWakeV1(files, breakerUntil, now) {
  const tripped = breakerUntil !== null && breakerUntil > now ? breakerUntil : null;
  const moments = files.flatMap((file) => wakeMomentsV1(file, tripped));
  if (tripped !== null) moments.push(tripped);
  return moments.length === 0 ? null : Math.max(now, Math.min(...moments));
}
```
2) sync-coordinator-v1.ts:488 — `if (file && file.state !== 'reading')` → `if (file && !file.removed && file.state !== 'reading')`.
3) sync-coordinator-v1.ts:1386 — usar o mesmo filtro de fonte de startReads (:1200-1203): extrair um `private readableFiles(sources)` e usá-lo nos dois pontos, para que pendentes de fonte inexistente também não acordem o objeto.
4) sync-coordinator-v1.ts:1393-1396 — `Math.max(now + 1_000, (lastDeltaAt ?? 0) + POLL_MS, this.meta('graphBackoffUntil', 0), this.meta<number | null>('breakerUntil', null) ?? 0)`.
5) Estado já existente: na conferência noturna (resyncSources, :1161-1171) normalizar `file.removed && file.state === 'pending'` para `state: 'idle', dueAt: null`.
Chamadores: nextWakeV1 só é usado em sync-coordinator-v1.ts:1387 e em tests/gradebook/onedrive-sync/sync-rules-v1.test.ts:178-180 (as expectativas atuais continuam válidas). Testes a acrescentar em sync-rules-v1.test.ts: `nextWakeV1([pendenteVencido], now + 14*60_000, now)` === now + 14*60_000; `nextWakeV1([{ ...pendenteVencido, removed: true }], null, now)` === null. Validar com `npx vitest run tests/gradebook/onedrive-sync/sync-rules-v1.test.ts` e, em produção, acompanhar o gráfico de requisições do Durable Object NotasSyncCoordinatorV1 no próximo episódio de disjuntor.

**Ganho**

Elimina laços de alarmes sem progresso (até ~14 min por episódio de disjuntor e indefinidamente no caso do arquivo removido), reduzindo requisições cobradas e CPU do Durable Object e deixando-o livre para status/beginWrite durante incidentes.

**Risco / cuidados da correção**

Baixo: só muda quando o objeto acorda; leituras e retentativas continuam acontecendo no fim do disjuntor ou no dueAt. Conferir que nenhum fluxo dependia do despertar imediato com disjuntor aberto (lookAtOneDrive também está bloqueado nesse período).

<details><summary>Notas da verificação</summary>

Verificador: Conferi o código e o achado se sustenta. Em sync-rules-v1.ts:200-201 e :207, filesToStartV1 não inicia nada com o disjuntor aberto nem arquivo com `removed`. Já nextWakeV1/wakeMomentsV1 (:406-420) conta todo arquivo 'pending' com dueAt vencido e devolve `Math.max(now, Math.min(...))` = now, mesmo com breakerUntil no futuro. Em sync-coordinator-v1.ts:1380-1408, scheduleNext passa esse `next` para wakeAt(now). O alarm() (:939-968) não faz nada nesse estado: lookAtOneDrive retorna cedo (:1006-1009) e startReads não inicia leituras. Como o alarme em execução não conta como agendado, setAlarm(now) é regravado e dispara de novo logo em seguida. O caso mais provável é mais comum do que o exemplo do autor: durante 'Conferir tudo' ou releitura em massa com 6 leituras em paralelo e o banco fora do ar, 5 falhas abrem o disjuntor (nextBreakerV1, :393-403) enquanto dezenas de arquivos já estão 'pending' com dueAt vencido. O laço começa na hora e dura os 15 min do disjuntor. O caso do arquivo removido também existe: 'read-now' (:486-495) não confere `removed`, o botão do painel só fica desabilitado pelo status em cache (onedrive-sync-page-v1.tsx:206, atualizado a cada 10–60 s) e rereadFileV1/observeFileV1 nunca corrigem o registro 'pending'+removed. pollAt (:1393-1396) ignora graphBackoffUntil e breakerUntil, como o autor diz. A correção proposta é correta e segura: o despertar fica nos mesmos portões de filesToStartV1, o único chamador é :1387 e os testes atuais (sync-rules-v1.test.ts:178-180) continuam válidos. Severidade média é justa: há desperdício relevante de requisições e CPU do Durable Object durante incidentes, sem perda de dados.

</details>

---

### BUG-013 · MÉDIA · Trava das regras de grupos espera no máximo 5 s (lock_timeout da conexão), não os 15 s declarados

| Campo | Valor |
|---|---|
| Local | [`server/platform/groups/groups-store-v1.ts:115-136`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L115-L136) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`server/gradebook/persistence/postgres/postgres-database-v1.ts:287-288`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/postgres-database-v1.ts#L287-L288)<br>[`server/platform/groups/group-rules-v1.ts:60-87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/group-rules-v1.ts#L60-L87)<br>[`server/platform/groups/groups-delete-v1.ts:163-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-delete-v1.ts#L163-L165)<br>[`tests/admin-group-rules-v1.test.ts:123-127`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/admin-group-rules-v1.test.ts#L123-L127) |

**Evidência**

`````ts
groups-store-v1.ts:52-56 cria a conexão só com `maximumConnections: 1, connectTimeoutSeconds: 3, statementTimeoutMilliseconds: 3000`. Em postgres-database-v1.ts:287, `lock_timeout: options.lockTimeoutMilliseconds ?? 5000` é o padrão da sessão.
Linhas 121-126:
```
// Waiting for another save may take longer than one statement usually does.
await transaction.executeNative("SET LOCAL statement_timeout = '15s'", []);
await transaction.executeNative(
  "SELECT pg_advisory_xact_lock(hashtext('admin_access.group-rules'))",
```
Prova em PostgreSQL 16 temporário: com a sessão em `lock_timeout=5000` e `statement_timeout=3000`, a transação `SET LOCAL statement_timeout='15s'; SELECT pg_advisory_xact_lock(...)` falhou em 5,04 s com "canceling statement due to lock timeout" enquanto outra sessão segurava a trava.
`````

**Problema**

A intenção, segundo o comentário e a doc de `withRulesLockV1` (group-rules-v1.ts:60-64), é que uma gravação de regra ou a exclusão de grupo aguarde até 15 s pela anterior. Na prática, o `lock_timeout` de 5 s da conexão aborta a espera antes disso. O erro chega com `reached = true`, é relançado (linhas 130-134), e `withRulesLockV1` (group-rules-v1.ts:76) responde 'unavailable' (503). No callback de exclusão vira `finishV1('falhou','rules-lock')` (groups-delete-v1.ts:165). A operação anterior faz várias chamadas ao Graph e ao SharePoint (rules(), PATCH, GET, record), e com latência ou novas tentativas (orçamento de 20 s por chamada em request-policy-v1.ts:112) passa facilmente de 5 s. Os testes simulam `serializeRuleSaves` em memória (tests/admin-group-rules-v1.test.ts:123-127) e não detectam o problema.

**Correção necessária (passo a passo, linha a linha)**

1) server/platform/groups/groups-store-v1.ts:122
   ANTES: `await transaction.executeNative("SET LOCAL statement_timeout = '15s'", []);`
   DEPOIS (uma ida ao banco):
   ```
   await transaction.executeNative(
     "SELECT set_config('statement_timeout', '15s', true), set_config('lock_timeout', '15s', true)",
     [],
   );
   ```
2) Ainda no mesmo ponto: `run()` roda dentro da transação enquanto chama o Graph, e a sessão fica 'idle in transaction'. O padrão `idle_in_transaction_session_timeout` de 30 s (postgres-database-v1.ts:288) pode encerrar a sessão em uma gravação lenta. `withRulesLockV1` (group-rules-v1.ts:74-75) já preserva o resultado nesse caso. Se quiser evitar o encerramento, passe `idleInTransactionTimeoutMilliseconds: 60_000` só nesse `withDatabase` (por exemplo, um parâmetro de opções em `withDatabase` usado apenas por `serializeRuleSaves`).
3) Teste: crie um teste `.postgres.ts` (mesmo padrão de tests/student-portal/admin/photo-fetch-runtime-1119.postgres.ts) com duas chamadas concorrentes a `postgresGroupsStoreV1(...).serializeRuleSaves`, em que a primeira segura por cerca de 7 s. A segunda deve concluir depois de esperar, e não falhar aos 5 s.
4) Validação: `npm run verify` e a suíte postgres.

**Ganho**

A serialização de regras passa a se comportar como foi projetada (#1530 S1): menos 503 espúrios em gravações concorrentes e menos exclusões de grupo abortadas com 'rules-lock'.

**Risco / cuidados da correção**

Baixo: amplia a espera somente dentro dessa transação curta.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. `withDatabase` (groups-store-v1.ts:52-56) não passa `lockTimeoutMilliseconds`, então a conexão abre com `lock_timeout: 5000` (postgres-database-v1.ts:287). A linha 122 só altera `statement_timeout` com SET LOCAL. `pg_advisory_xact_lock` é um lock pesado e respeita `lock_timeout`, logo a espera aborta em cerca de 5 s, e não em 15 s como pretendem o comentário da linha 121 e a doc de withRulesLockV1 (group-rules-v1.ts:60-64). Como `reached = true`, o erro é relançado (linhas 130-134). withRulesLockV1 o repassa (linha 76 → 503 'unavailable' via failureV1), e no callback de exclusão ele vira `finishV1('falhou','rules-lock')` (groups-delete-v1.ts:163-165). O projeto já usa o padrão `set_config('lock_timeout',...,true)` em server/student-photos/catalog-repository-v1.ts:40, de modo que a correção segue um uso existente. A ressalva é que o efeito depende do Hyperdrive repassar os parâmetros de inicialização, premissa em que todo o código de conexão do repositório já se apoia. A severidade média é adequada: só ocorre com gravações concorrentes de regras ou exclusões de grupo, e o usuário consegue repetir a operação.

</details>

---

### BUG-014 · MÉDIA · Estado público dos fornecedores sempre 'Status não confirmado': `redirect: 'error'` é recusado pelo workerd

| Campo | Valor |
|---|---|
| Local | [`server/platform/system-health-providers-v1.ts:58-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-providers-v1.ts#L58-L80) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial; reconfirmado por 2ª verificação independente (impacto real) |
| Lote(s) de origem | C15 |
| Outros locais | [`tests/observability/public-provider-health-v1.test.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/public-provider-health-v1.test.ts#L30)<br>[`server/graph/client.ts:138`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/graph/client.ts#L138)<br>[`server/graph/request-policy-v1.ts:76-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/graph/request-policy-v1.ts#L76-L79)<br>[`src/platform/system-health-providers-panel-v1.tsx:16-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-providers-panel-v1.tsx#L16-L17)<br>[`server/platform/system-health-http-v1.ts:174-177`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-http-v1.ts#L174-L177) |

**Evidência**

`````ts
system-health-providers-v1.ts:58-62:
```
return await healthDeadlineV1(async (signal) => {
  const response = await fetcher(URLS[provider], {
    method: 'GET',
    redirect: 'error',
```
linhas 79-80: `} catch { return absent('unavailable'); }`.
O próprio repositório registra a limitação em server/graph/client.ts:138: "Workers intentionally rejects `redirect: \"error\"` before issuing the subrequest", e em request-policy-v1.ts:76: "Cloudflare Workers only accepts follow/manual".
Prova no workerd do projeto (Miniflare 5.20261102, compatibility_date 2026-08-24): `new Request(url, { method:'GET', redirect:'error', credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store' })` lança "Invalid redirect value, must be one of \"follow\" or \"manual\" (\"error\" won't be implemented since it does not make sense at the edge; use \"manual\" and check the response status code)." O mesmo init com `redirect:'manual'` é aceito.
O teste tests/observability/public-provider-health-v1.test.ts:1 roda em `@vitest-environment node` com fetch simulado e ainda exige `redirect: 'error'` (linha 30). Por isso o defeito não aparece no CI.
`````

**Problema**

No Pages Functions (workerd), cada chamada a `fetcher(..., { redirect: 'error' })` falha antes de qualquer subrequest. O catch transforma a falha em `absent('unavailable')` para Cloudflare e Supabase. A rota /api/platform/system-health/providers (handler em system-health-http-v1.ts:174-177, painel em src/platform/system-health-providers-panel-v1.tsx) devolve sempre os dois fornecedores como 'unavailable', e a tela Saúde mostra "Status não confirmado" o tempo todo. A funcionalidade inteira fica inútil em produção e, sem nenhum aviso, pode levar a crer que os fornecedores estão com problema.

**Correção necessária (passo a passo, linha a linha)**

1) server/platform/system-health-providers-v1.ts:61
   ANTES: `redirect: 'error',`
   DEPOIS: `redirect: 'manual',`
   Nada mais muda: a linha 72 (`if (response.status !== 200)`) já trata qualquer 3xx como 'unavailable' e cancela o corpo, sem seguir a URL do fornecedor. Mantenha `credentials`, `referrerPolicy` e `cache`, que o workerd aceita (comprovado na sondagem e em tests/student-portal/admin/photo-fetch-runtime-1119.postgres.ts).
2) tests/observability/public-provider-health-v1.test.ts:30: troque a expectativa para `redirect: 'manual'`.
3) Regressão no runtime real, no mesmo molde de tests/student-portal/runtime/system-health-public-entry.workerd.ts: faça o bundle de `collectPublicProviderHealthV1` com esbuild e rode no Miniflare com `compatibilityDate`/`compatibilityFlags` lidos do wrangler.jsonc. O `outboundService` deve devolver `{page:{updated_at},status:{indicator:'none'}}`. Verifique `providers.every(p => p.state === 'ok')` e acrescente um caso em que o fixture responde 302 e o estado esperado é 'unavailable'.
4) Validação: `npm run verify`. Depois do deploy, abra Saúde › "Consultar fornecedores": deve aparecer "Sem incidente global informado" ou o indicador real.

**Ganho**

O painel de fornecedores volta a funcionar em produção, e o CI ganha uma regressão em workerd para essa incompatibilidade.

**Risco / cuidados da correção**

Baixo: muda só o modo de redirect para o mesmo usado em system-health-source-v1.ts:52, já testado em workerd.

<details><summary>Notas da verificação</summary>

Verificador: Reproduzi o defeito no workerd do próprio projeto (Miniflare 5.20261102 via convertV4MiniflareOptions, compatibility_date 2026-08-24 e nodejs_compat lidos do wrangler.jsonc). `fetch(URL, { method:'GET', redirect:'error', credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store' })` lança "Invalid redirect value, must be one of \"follow\" or \"manual\"...". O mesmo init com `redirect:'manual'` devolve 200. A rota é atendida por functions/[[path]].ts → handleSystemHealthRequestV1 → currentReplyV1 (system-health-http-v1.ts:174-177) → readPublicProviderHealthV1, que usa o `fetch` global como padrão (system-health-providers-v1.ts:45). A exceção cai no catch das linhas 79-80 e vira `absent('unavailable')`. O painel (src/platform/system-health-providers-panel-v1.tsx:16-17) mostra então 'Status não confirmado' para os dois fornecedores. O teste tests/observability/public-provider-health-v1.test.ts roda em `@vitest-environment node` com fetch simulado e ainda exige `redirect: 'error'` (linha 30), por isso o CI não pega o erro. O próprio repositório já registra a limitação (server/graph/client.ts:138-140, request-policy-v1.ts:76-78, system-health-source-v1.ts:49-52). A correção (`'manual'`) está certa: a linha 72 já trata qualquer 3xx como indisponível e cancela o corpo. Nada aqui está fora de escopo. A severidade alta é aceitável, porque a funcionalidade inteira não funciona em produção.

2ª verificação: O defeito existe e se reproduz. A severidade justa é média, não alta.

O que verifiquei: o HEAD local é 3eead67, mas `git diff f0b1f6c -- server/platform/ tests/observability/` vem vazio, então o código é o mesmo do commit auditado.

Fluxo completo:
- A rota `/api/platform/system-health/providers` (PROVIDER_HEALTH_ROUTE_V1, shared/public-provider-health-v1.ts:2) está em `snapshotPaths` (system-health-http-v1.ts:42-46).
- `currentReplyV1` (linhas 174-177) chama `readPublicProviderHealthV1()`, que usa `collectPublicProviderHealthV1()` com o `fetch` global como padrão (system-health-providers-v1.ts:45 e 101).
- Esse fetch passa `redirect: 'error'` (linha 61). O `catch {}` sem distinção (linhas 79-80) devolve `absent('unavailable')`.
- O painel (src/platform/system-health-providers-panel-v1.tsx:16-17 e 39), montado em src/platform/system-health-analysis-v1.tsx:7 e 23, mostra então "Status não confirmado".

Reprodução no runtime real do projeto: fiz o bundle com esbuild do `collectPublicProviderHealthV1` verdadeiro e rodei no Miniflare 5.20261102 com `compatibility_date` 2026-08-24 e `nodejs_compat`, lidos do wrangler.jsonc. O `outboundService` devolvia um JSON válido com `indicator: 'none'`.
- O coletor devolveu `cloudflare` e `supabase` com `state: 'unavailable'` e não fez nenhuma subrequest. O único acesso registrado no outbound foi o da sondagem com 'manual'.
- `fetch(url, {method:'GET', redirect:'error', credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store'})` lança "TypeError: Invalid redirect value, must be one of \"follow\" or \"manual\" (\"error\" won't be implemented...)".
- O mesmo init com `redirect:'manual'` devolve 200. Logo, `credentials`, `referrerPolicy` e `cache` são aceitos.

O próprio repositório já registra essa limitação em server/graph/client.ts:138-140, server/graph/request-policy-v1.ts:76-78 e server/platform/system-health-source-v1.ts:49-52, que usa 'manual' pelo mesmo motivo. Nenhuma outra camada neutraliza a falha.

O CI não pega o erro: tests/observability/public-provider-health-v1.test.ts roda em `@vitest-environment node` (linha 1), com fetch simulado, e ainda exige `redirect: 'error'` (linha 30).

Por que média e não alta:
- O efeito é só funcional, em um painel informativo e sob demanda da tela Saúde do Centro, restrito a administradores autenticados.
- O painel só repete o status global público da Cloudflare e da Supabase. O próprio texto da tela diz "não são métricas da conta da escola".
- Não há impacto em segurança, autorização, dados acadêmicos, persistência ou nos demais sinais de saúde. Portal, banco e entrada pública são coletados por outro caminho, em system-health-source-v1.ts.
- A perda real é de sinal operacional: em um incidente global de fornecedor, o painel não o mostra e exibe o mesmo "Status não confirmado" de sempre. Isso confunde, mas a informação continua disponível nas páginas públicas de status dos fornecedores.
- A funcionalidade fica inteiramente inútil em produção, mas é uma funcionalidade secundária. Por isso, média.

A correção proposta está certa e completa:
- Trocar a linha 61 para `redirect: 'manual'`. A linha 72 (`response.status !== 200`) já trata qualquer 3xx como 'unavailable' e cancela o corpo, sem seguir o Location.
- Ajustar a expectativa da linha 30 do teste.
- A regressão em workerd é opcional. Se for criada, deve seguir o molde de tests/student-portal/runtime/system-health-public-entry.workerd.ts.

</details>

---

### BUG-015 · MÉDIA · Excluir aluno: falha depois do encerramento da conta deixa o aluno sem turma, escondido da lista e sem como concluir

| Campo | Valor |
|---|---|
| Local | [`server/student-identity/reconciliation/http-v1.ts:177-191`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L177-L191) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | C16 |
| Outros locais | [`server/student-identity/reconciliation/queries-v1.ts:84-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L84-L86)<br>[`server/student-identity/reconciliation/remove-v1.ts:152-170`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L152-L170)<br>[`server/student-identity/reconciliation/remove-v1.ts:206-236`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L206-L236)<br>[`server/student-portal/admin/account-closure-v1.ts:52-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/account-closure-v1.ts#L52-L57)<br>[`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:371-378`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L371-L378) |

**Evidência**

`````ts
http-v1.ts:177-191:
  const after = await accountOriginV1(portal, context, input.accountId).catch(() => null);
  const closed = after?.closable
    ? await portal
        .command(context, { ... operation: 'account-close', ... })
        .catch(() => null)
    : null;
  if (closed?.state !== 'committed') return { ...unlinked, accountClosed: false };
  return finish(true);

server/student-portal/admin/account-closure-v1.ts:52-57: `const closable = row.closed_at === null && row.gradebook_student_id !== null && row.auth_state === 'pending-activation' && classes === 0 && !everAccessed;`
queries-v1.ts:85-86: `-- A record without a class whose Portal account the school closed (Encerrar conta) is settled.
      AND NOT (v.turma_id IS NULL AND ac.closed_at IS NOT NULL)`
`````

**Problema**

removeStudentWithPortalV1 tem três passos: a etapa 'class' apaga os vínculos (remove-v1.ts:171), o Portal encerra a conta e a etapa 'student' apaga o aluno (remove-v1.ts:233). Dois casos deixam o processo pela metade. (a) A conta é encerrada, mas `finish(true)` falha: conflito em removeStudentRecordV1 (remove-v1.ts:227-232), lock_timeout no lock do ano ou erro transitório. (b) O Portal encerra a conta, mas o RPC falha no retorno. `.catch(() => null)` engole o erro e a resposta é `accountClosed:false`, com a mensagem "Exclua de novo" (student-reconciliation-v1.tsx:375-377). Nos dois casos sobra um gradebook.aluno sem vínculo e com a conta encerrada. A lista o esconde como "resolvido" (queries-v1.ts:85-86), então o botão some. Repetir o pedido não resolve. Com a mesma chave, a etapa 'class' devolve o recibo, account-origin dá closable=false porque a conta já está encerrada (account-closure-v1.ts:52-57) e o código responde accountClosed:false sem chamar finish. Com outra chave, a tela envia `accountId: current.accountId` (student-reconciliation-v1.tsx:528), que continua apontando para a conta encerrada, porque a lista devolve ac.account_id sem olhar closed_at. Aí openAccountV1 não acha conta aberta e a comparação em remove-v1.ts:166-170 dá conflito. O registro que a função deveria apagar fica no banco, inerte e invisível.

**Correção necessária (passo a passo, linha a linha)**

1) http-v1.ts:177-191: depois da etapa 'class', tente sempre a etapa final. Ela já recusa com segurança enquanto houver conta aberta (remove-v1.ts:227-232, via openAccountV1).
   ANTES:
     const closed = after?.closable
       ? await portal.command(context, {...}).catch(() => null)
       : null;
     if (closed?.state !== 'committed') return { ...unlinked, accountClosed: false };
     return finish(true);
   DEPOIS:
     if (after?.closable)
       await portal.command(context, { ...mesmos campos... }).catch(() => null);
     const removed = await finish(true).catch(() => null);
     return removed?.state === 'committed' ? removed : { ...unlinked, accountClosed: false };
   (O `.catch` é necessário porque service.execute relança erros que não são de conflito, em service-v1.ts:229.)
2) src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:528: envie o id da conta só quando ela estiver aberta, com o mesmo critério de `closable` (linhas 489-497):
   ANTES: `accountId: current.accountId,`
   DEPOIS: `accountId: current.portal === 'with-portal' ? current.accountId : null,`
   ('with-portal' quer dizer `ac.closed_at IS NULL`, em queries-v1.ts:75.) Com conta encerrada, o pedido segue o caminho `!input.accountId` (http-v1.ts:156-159): etapa 'class' (openAccountV1 nulo bate com null) e depois finish. O servidor continua recusando se existir conta aberta.
3) queries-v1.ts:86: mantenha visível quem tem exclusão iniciada e não concluída, para o operador chegar ao botão:
   ANTES: `AND NOT (v.turma_id IS NULL AND ac.closed_at IS NOT NULL)`
   DEPOIS: `AND NOT (v.turma_id IS NULL AND ac.closed_at IS NOT NULL AND NOT EXISTS(SELECT 1 FROM gradebook.student_reconciliation_decision_v1 d WHERE d.academic_year=a.ano AND d.action='remove-student' AND d.before_state->>'studentUid'=a.student_uid::text))`
   (A decisão guarda o uid em before_state, em remove-v1.ts:184-191; a ação existe desde gradebook-simplified/0020.) Isso também alcança registros órfãos que já existam.
4) Testes em tests/student-identity/reconciliation-http-v1.test.ts:
   - ajustar "stops after the class place when the account could not be closed" (linhas 219-227): `execute` passa a ser chamado duas vezes; a 2ª chamada devolve `{contractVersion:1,state:'conflict'}` e o esperado é `accountClosed:false`;
   - novo: `command` rejeita depois de encerrar e a 2ª chamada a execute devolve committed; esperar `state:'committed'`;
   - novo: a 2ª chamada a execute lança erro; esperar `accountClosed:false` e não 503.
   Em tests/student-portal/runtime/reconciliation-remove.postgres.ts: encerrar a conta, falhar a etapa 'student' e então repetir com accountId null; esperar que o aluno seja apagado. Na lista, esperar que o registro continue visível até a exclusão terminar.
5) `npm run verify`.

**Ganho**

A exclusão converge: repetir o pedido ou a falha do retorno do Portal não deixa mais aluno órfão escondido, e não é preciso corrigir o banco à mão.

**Risco / cuidados da correção**

Baixo: a etapa 'student' já verifica a conta aberta, a turma e se algo mantém o aluno antes do DELETE. O custo extra é uma transação a mais quando a conta não pôde ser encerrada.

<details><summary>Notas da verificação</summary>

Verificador: O defeito é real. Em http-v1.ts:177-191, se a conta for encerrada e finish falhar, ou se o Portal encerrar a conta mas o retorno do RPC se perder (`.catch(() => null)` responde accountClosed:false), o aluno fica sem turma e com a conta encerrada, e queries-v1.ts:86 o esconde da lista. Uma nova tentativa com a mesma chave cai em `after.closable=false` (account-closure-v1.ts:52-57 exige closed_at null) e nunca chama finish. Uma nova tentativa com outra chave falha em remove-v1.ts:166-170. A correção proposta, porém, está incompleta. (1) Ela só resolve o caso do retorno perdido e a repetição com a mesma chave. Se finish falhar depois do encerramento, o operador volta a tentar com um pedido novo, e a tela (student-reconciliation-v1.tsx:524-529) envia `accountId: current.accountId` mesmo para conta encerrada, porque a lista devolve ac.account_id sem olhar closed_at. A etapa 'class' então compara openAccountV1 = null com o id da conta encerrada e dá conflito de novo. Por isso o passo opcional de visibilidade não basta: a tela precisa mandar accountId só quando a conta está aberta, como já faz a variável `closable` (linhas 489-497). (2) service.execute relança erros que não são de conflito (service-v1.ts:229), então `finish(true)` precisa de `.catch`, senão vira 503. (3) O teste de http-v1 citado está nas linhas 219-227.

</details>

---

### BUG-016 · MÉDIA · Diferenças do relatório recontam origens e turmas que já tinham saído em relatórios anteriores

| Campo | Valor |
|---|---|
| Local | [`server/student-identity/reconciliation/prepare-v1.ts:259-279`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/prepare-v1.ts#L259-L279) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C16 |
| Outros locais | [`server/student-identity/reconciliation/storage-v1.ts:196-206`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/storage-v1.ts#L196-L206)<br>[`server/student-identity/reconciliation/apply-v1.ts:73-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/apply-v1.ts#L73-L81)<br>[`server/student-identity/reconciliation/apply-v1.ts:149-150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/apply-v1.ts#L149-L150)<br>[`server/attendance/student-report-v2.ts:261`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/student-report-v2.ts#L261)<br>[`server/student-identity/reconciliation/queries-v1.ts:74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L74) |

**Evidência**

`````ts
prepare-v1.ts:267-275:
  if (!current || current.digest === contentDigest) return [];
  const differences: string[] = [];
  const missing = domain.sources.filter(
    (s) => !rows.some((r) => r.targetSourceId === s.sourceId),
  ).length;
  if (missing) differences.push(`${missing} origem(ns) não encontrada(s) no relatório.`);
  const oldClasses = new Set(domain.sources.map((s) => s.current.classKey));

storage-v1.ts:196-204 (loadDomainV1): `SELECT o.*, ... FROM gradebook.student_source_observation_v1 o ... WHERE o.academic_year=$1` traz todas as origens do ano.
apply-v1.ts:73-77: só as linhas do lote aplicado recebem `last_batch_id=EXCLUDED.last_batch_id`.
`````

**Problema**

A função deveria comparar o relatório novo com o relatório vigente (`current`, o lote em scope.current_batch_id). Ela compara com `domain.sources`, que reúne todas as origens já vistas no ano. Nenhum código apaga student_source_record_v1 durante o ano (não existe DELETE nessa tabela). Exemplo: o relatório A tem S1 e S2. O relatório B sai sem S2, e a diferença aparece corretamente; o operador confirma e B vira o vigente. O relatório C muda só um nome de S1, e mesmo assim volta a mensagem "1 origem(ns) não encontrada(s) no relatório.", porque S2 continua em domain.sources. O mesmo vale para `oldClasses`: uma turma extinta conta como "ausente ou alterada" em todo relatório seguinte. Efeitos: (1) depois da primeira saída de uma origem, toda importação manual alterada no ADM nasce `review_required` (batchStateV1, linha 281-284) e só aplica com `confirmDifferences` (apply-v1.ts:149-150), sem que nada novo tenha sumido; (2) o Coletor copia essas diferenças para as notas do relatório automático (server/attendance/student-report-v2.ts:261), e o painel "Relatório automático" mostra a mensagem sempre; (3) os números ficam inflados e deixam de servir como alerta. A própria Conciliação já marca "ausente do relatório vigente" com `r.last_batch_id IS DISTINCT FROM s.current_batch_id` (queries-v1.ts:74), e esse é o critério correto.

**Correção necessária (passo a passo, linha a linha)**

1) storage-v1.ts:198, no SELECT de observações de loadDomainV1, acrescente a coluna do registro:
   ANTES: `c.label AS class_label,c.class_key,c.stage,c.gradebook_class_id,r.current_observation_id::text,r.review_required AS source_review,r.smecel_only,`
   DEPOIS: `c.label AS class_label,c.class_key,c.stage,c.gradebook_class_id,r.current_observation_id::text,r.last_batch_id::text AS last_batch_id,r.review_required AS source_review,r.smecel_only,`
   O campo fica só em `domain.observations` (DbRow) e não entra no tipo de domínio. O nome não casa com JSON_COLUMNS nem com NUMERIC_COLUMNS do driver.
2) prepare-v1.ts:269-274, limite a comparação às origens do relatório vigente:
   ANTES:
     const missing = domain.sources.filter((s) => !rows.some((r) => r.targetSourceId === s.sourceId)).length;
     ...
     const oldClasses = new Set(domain.sources.map((s) => s.current.classKey));
   DEPOIS:
     const currentId = scalarTextV1(current.id);
     const inCurrent = new Set(domain.observations
       .filter((o) => o.id === o.current_observation_id && o.last_batch_id === currentId)
       .map((o) => String(o.source_id)));
     const previous = domain.sources.filter((s) => inCurrent.has(s.sourceId));
     const targeted = new Set(rows.map((r) => r.targetSourceId));
     const missing = previous.filter((s) => !targeted.has(s.sourceId)).length;
     ...
     const oldClasses = new Set(previous.map((s) => s.current.classKey));
   (o Set também troca o O(n²) do `rows.some` por O(n)).
3) Os chamadores não mudam. reportDifferencesV1 é chamada só em prepare-v1.ts:352. Nenhum contrato muda e não há migration.
4) Teste em tests/student-portal/runtime/reconciliation-pending.postgres.ts (ou reconciliation-core.postgres.ts): aplicar A com duas linhas; preparar e aplicar B sem uma delas (esperar a diferença "1 origem(ns)…"); preparar C alterando só o nome da linha restante, com sourceGeneratedAt posterior; esperar `differences` sem "origem(ns) não encontrada(s)" e `batchState: 'preparing'`.
5) Validar com `npm run verify` e os testes postgres da Conciliação.

**Ganho**

A confirmação manual e o aviso voltam a aparecer só quando algo some de fato em relação ao relatório vigente. As importações do ADM deixam de exigir confirmação sem motivo, o painel do relatório automático deixa de repetir um alerta antigo e o contador volta a ter valor operacional.

**Risco / cuidados da correção**

Baixo: muda só o conjunto comparado. Um relatório que perde uma origem do vigente continua exigindo confirmação.

<details><summary>Notas da verificação</summary>

Verificador: Conferi o código e o achado se sustenta. Em prepare-v1.ts:269-273, reportDifferencesV1 compara o relatório novo com domain.sources. Esse conjunto vem de loadDomainV1 (storage-v1.ts:196-224), que traz todas as observações do ano, sem filtrar pelo lote vigente. Nenhum código do runtime apaga linhas de gradebook.student_source_record_v1: o grep só encontra INSERT/UPDATE e, no reset do ano, `SET current_observation_id=NULL` em year-reset-v1.ts:208. last_batch_id só muda no upsert de activateReportRowsV1 (apply-v1.ts:73-77), e somente nas linhas do lote aplicado. Os lotes de decisão não alteram esse campo. Por isso, uma origem que saiu de um relatório continua sendo contada como "não encontrada" em todos os relatórios seguintes que tenham digest diferente, e o mesmo vale para a classKey dela. O critério certo já existe em queries-v1.ts:74 (`r.last_batch_id IS DISTINCT FROM s.current_batch_id`), e docs/attendance/README.md:52 descreve as origens ausentes em relação ao "relatório vigente". Os efeitos citados também estão no código: batchStateV1 devolve review_required (prepare-v1.ts:281-284), apply-v1.ts:149-150 exige confirmDifferences e o Coletor copia as diferenças em student-report-v2.ts:261. A correção funciona: `o.*` não tem coluna last_batch_id (a observação tem batch_id), os ids são uuid em texto dos dois lados e o nome novo não casa com NUMERIC_COLUMNS nem com JSON_COLUMNS (postgres-database-v1.ts:22-24). O teste existente de "older/unknown" (reconciliation-pending.postgres.ts:397-416) usa toContain para a frase de data e continua passando. A severidade média é justa, porque o efeito é um alerta permanente e uma confirmação obrigatória sem motivo.

</details>

---

### BUG-017 · MÉDIA · Abrir o editor de foto cria em student_photos.photo_family_v1 uma linha vazia que impede para sempre 'Excluir aluno lançado por engano'

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 só tira de BY_STUDENT_ID_V1, em remove-v1.ts, quatro tabelas do Conselho; a lógica de fotos e as cinco entradas student_photos ficam intactas, então o bug continua. As linhas da correção se deslocam 4 posições: BY_STUDENT_UID_V1 37-51→33-47, student_photos 46-50→42-46, const relations 79→75, checks 89-98→85-94, KEPT_REASON_V1 112→108 e DELETE do aluno 233→229.

| Campo | Valor |
|---|---|
| Local | [`server/student-identity/reconciliation/remove-v1.ts:37-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/remove-v1.ts#L37-L51) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | X2 |
| Outros locais | [`server/student-photos/catalog-service-v1.ts:27-33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/catalog-service-v1.ts#L27-L33)<br>[`server/student-photos/catalog-repository-v1.ts:111-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/catalog-repository-v1.ts#L111-L121)<br>[`migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql:22-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql#L22-L28)<br>[`migrations/student-photos/0002_write_journal_v1.sql:60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-photos/0002_write_journal_v1.sql#L60)<br>[`src/features/student-photos/student-photo-panel-v1.tsx:207-241`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-panel-v1.tsx#L207-L241)<br>[`server/student-photos/http/runtime-v1.ts:326-329`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L326-L329)<br>[`server/student-identity/reconciliation/queries-v1.ts:264-268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/queries-v1.ts#L264-L268) |

**Evidência**

`````ts
remove-v1.ts:46-50 inclui na lista de 'dados que mantêm o aluno':
  ['student_photos.photo_family_v1', 'student_uid'],
  ['student_photos.asset_delivery_v1', 'student_uid'],
  ['student_photos.write_operation_v1', 'student_uid'],
  ['student_photos.write_audit_v1', 'student_uid'],
  ['student_photos.recovery_audit_v1', 'student_uid'],
e monta em :95-97 `EXISTS(SELECT 1 FROM ${relation} WHERE ${column}=$2::uuid)`.
server/student-photos/catalog-service-v1.ts:27-33 (rota /api/student-photos/admin/open, http/runtime-v1.ts:326-328):
  let family = await this.repository.family(context.studentUid);
  if (!family) { ... await this.repository.initialize(context, null); ... }
migrations/student-photos/0006_drop_legacy_profile_photo_v1.sql:27-28 (initialize_family_v1): `INSERT INTO student_photos.photo_family_v1(student_uid,assets) VALUES(p_uid,jsonb_build_object('portrait',NULL,'avatar',NULL));`, sem revision.
src/features/student-photos/student-photo-panel-v1.tsx:209 e :229: `const current = await refresh(signal, true);` (open=true). Isso roda ao clicar para abrir o editor ou escolher o arquivo, antes de salvar.
migrations/student-photos/0002_write_journal_v1.sql:60: `GRANT SELECT,INSERT,UPDATE ON student_photos.photo_family_v1,student_photos.write_operation_v1 TO gradebook_app;`. Não há DELETE.
queries-v1.ts:264-268 também chama removableStudentV1 em cada detalhe da Conciliação. Snapshot: write_audit_v1 com seq_scan 12 e idx_scan 0 (não há índice em student_uid).
`````

**Problema**

Basta abrir o seletor de foto de um aluno sem foto e cancelar sem salvar para que fique gravada uma photo_family_v1 vazia (assets nulos, revision NULL, pending_request NULL). removableStudentV1 conta qualquer linha dessa tabela como prova de 'aluno real'. O botão 'Excluir aluno lançado por engano' passa a responder 'O aluno tem dados no sistema e não pode ser excluído.' (remove-v1.ts:112) e o operador não tem como sair disso: o gradebook_app não pode apagar a linha. O bloqueio é desnecessário, porque a photo_family_v1 aponta para gradebook.student_identity (identidade permanente) e não para gradebook.aluno; o DELETE do aluno (remove-v1.ts:233) não fere nenhuma FK. As outras quatro relações de fotos já são consequência da família por FK RESTRICT: write_operation_v1 e asset_delivery_v1 apontam para photo_family_v1 (0002:19, 0003:30), e write_audit_v1 e recovery_audit_v1 apontam para write_operation_v1 (0002:33, 0004:14). Hoje elas custam 4 EXISTS a mais, dois deles em tabelas sem índice em student_uid, a cada abertura de detalhe da Conciliação.

**Correção necessária (passo a passo, linha a linha)**

1) server/student-identity/reconciliation/remove-v1.ts:46-50: retirar as cinco linhas de student_photos de BY_STUDENT_UID_V1.
2) Logo abaixo da lista, criar uma checagem própria:
   ANTES: (nenhuma)
   DEPOIS:
   /** A saved photo, or one being saved, keeps the student; the empty family the editor opens with does not. */
   const PHOTO_FAMILY_V1 = 'student_photos.photo_family_v1';
3) remove-v1.ts:79: ANTES `const relations = [...BY_STUDENT_ID_V1, ...BY_STUDENT_UID_V1.map(([relation]) => relation)];` → DEPOIS `const relations = [...BY_STUDENT_ID_V1, ...BY_STUDENT_UID_V1.map(([relation]) => relation), PHOTO_FAMILY_V1];`
4) remove-v1.ts:89-98: acrescentar ao final do array `checks`:
   ...(present.has(PHOTO_FAMILY_V1) ? [`EXISTS(SELECT 1 FROM ${PHOTO_FAMILY_V1} WHERE student_uid=$2::uuid AND (revision IS NOT NULL OR pending_request IS NOT NULL))`] : []),
   Por que basta: claim() sempre grava pending_request (write-repository-v1.ts:170-179); commit e remoção gravam revision (:171-177, :218-221); complete só limpa pending depois que revision já existe (:276-279); a adoção legada gravou revision (0005:122-123). Qualquer foto salva, em andamento ou removida continua mantendo o aluno, como hoje.
5) Não precisa de migration nem de mudança de contrato. O texto KEPT_REASON_V1 fica como está.
6) Teste: em tests/student-portal/runtime/reconciliation-remove.postgres.ts, aplicar também migrations/student-photos/0001–0006 no setup (dependem do student-portal ≤0018, que o teste já carrega). Inserir `INSERT INTO student_photos.photo_family_v1(student_uid) SELECT student_uid FROM gradebook.aluno WHERE id=720001` e verificar que o aluno sintético 'SYNTHETIC MISTAKE' continua removível. Depois, `UPDATE ... SET revision=gen_random_uuid()` e verificar que deixa de ser. Rodar `npx vitest run tests/student-portal/runtime/reconciliation-remove.postgres.ts`.
7) Medir o impacto em produção só com leitura: `SELECT count(*) FROM student_photos.photo_family_v1 WHERE revision IS NULL AND pending_request IS NULL;`.

**Ganho**

O operador volta a conseguir excluir um aluno lançado por engano depois de apenas abrir o editor de foto. São 4 subconsultas a menos, duas delas varreduras sequenciais, em cada detalhe da Conciliação, e uma regra só para fotos no lugar de cinco entradas redundantes.

**Risco / cuidados da correção**

Baixo. O critério só deixa de bloquear quando não há nenhuma foto salva, pendente ou removida. A família vazia continua presa à identidade permanente e não fere FK com a exclusão de gradebook.aluno.

<details><summary>Notas da verificação</summary>

Verificador: Conferi no HEAD d1778f8. Entre f0b1f6c e o HEAD só mudaram AGENTS.md, .claude/settings.json e docs/auditoria, então o código é o mesmo. (1) catalog-service-v1.ts:27-33 chama repository.initialize quando não existe família. A rota /open (runtime-v1.ts:326-328) é usada por student-photo-panel-v1.tsx:209 e :229 (refresh(signal, true)) ao abrir o editor ou escolher o arquivo, antes de qualquer gravação. initialize_family_v1 (0006:22-28) insere a família com revision e pending_request NULL. (2) remove-v1.ts:46 inclui photo_family_v1 sem condição, e o EXISTS de :95-97 passa a manter o aluno, que recebe KEPT_REASON_V1 (:112, :164). (3) O gradebook_app não tem DELETE em photo_family_v1 (0002:60). (4) photo_family_v1 aponta para gradebook.student_identity (0002:7), não para gradebook.aluno, e o DELETE de :233 não fere nenhuma FK. (5) O critério proposto se sustenta. claim sempre grava pending_request (write-repository-v1.ts:170-179), commit grava revision (:217-221), complete só zera pending (:277), e nenhum código volta revision a NULL (Grep). A adoção grava revision (0005:122-123), e publish_storage_asset_v1 recusa uma família com revision NULL (0005:67). Por isso asset_delivery, write_operation, write_audit e recovery_audit, que dependem da família pela cadeia de FKs RESTRICT, implicam revision ou pending não nulos. Uma ressalva: o ganho de desempenho é mínimo, porque write_audit_v1 tem cerca de 1 mil linhas e seq_scan 12 (execução rara). Isso não muda o bug principal. No teste, a lista de migrations de fotos pode seguir tests/student-portal/admin/photo-runtime-catalog-1119.postgres.ts:113-121. A severidade média é justa: o operador fica bloqueado sem saída, mas não há perda de dados.

</details>

---

### BUG-018 · MÉDIA · Fechamento do trimestre mede as atividades contra o teto teórico (55%) e as avaliações contra o máximo lançado: aluno com ~90% das atividades lê que 'as atividades foram um desafio'

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/academic/term-closing-v1.ts:85-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L85-L96) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X9 |
| Outros locais | [`server/student-portal/academic/term-closing-v1.ts:176-183`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L176-L183)<br>[`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:71-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L71-L74)<br>[`src/features/gradebook/import/audit-rules-v1.ts:340-356`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/audit-rules-v1.ts#L340-L356) |

**Evidência**

`````ts
85  const assessmentRatio =
86    ratio(outcome.quantitativeOriginalMilli, outcome.quantitativeMaximumMilli) ?? 0;
87  const hasQualitative = input.instruments.some((item) => item.slot >= 11);
88  const qualitativeRatio = hasQualitative
89    ? ratio(outcome.qualitativeOperationalMilli, outcome.expectedQualitativeMaximumMilli)
90    : null;
...
95  const weakAssessments = assessmentRatio < minimumRatio;
96  const weakActivities = qualitativeRatio !== null && qualitativeRatio < minimumRatio;

Modo progresso do mesmo arquivo (linhas 180-183):
  const assessmentRatio = sum(assessments, 'value') / sum(assessments, 'maximum');
  const qualitativeRatio = qualitative.length ? sum(qualitative, 'value') / sum(qualitative, 'maximum') : null;

Desempenho (performance-analysis-v3.ts:71-74) usa a soma dos máximos lançados:
  : factsByTerm.flat().map((fact) => fact.maximumMilli);
`````

**Problema**

No modo conclusão (evaluateTermClosingV1), term-closing-v1.ts:85-90 calcula:
  assessmentRatio = quantitativeOriginalMilli / quantitativeMaximumMilli   (máximo LANÇADO de AV1+AV2)
  qualitativeRatio = qualitativeOperationalMilli / expectedQualitativeMaximumMilli   (teto TEÓRICO: 55% de 30/30/40 = 16,5/16,5/22)
O modo acompanhamento do mesmo arquivo (linhas 180-183) e a lente qualitativa do Desempenho do BN (performance-analysis-v3.ts:71-74) dividem pela soma dos máximos lançados. A auditoria de planilhas só bloqueia soma de máximos ACIMA do teto (audit-rules-v1.ts:340-353, código 'qualitative-maxima-over-ceiling'). Quando o professor distribui menos que o teto, o motor emite apenas o aviso 'qualitative-maximum-mismatch' (motor linhas 240-247) e a nota é aceita.

Caso concreto (T1, mínimo 60000, igual à forma de produção dos testes): AV1 máx 8,5 + AV2 máx 5 (13,5), atividades lançadas com máximos 4,5 + 3 + 3 = 10,5. O professor não distribuiu 6 dos 16,5 pontos. Aluno: AV 7,5 + 4,5 = 12/13,5 (88,9%), atividades 4,5 + 2,5 + 2,5 = 9,5/10,5 (90,5%), total 21,5/30 (71,7%).
- Fechamento: qualitativeRatio = 9500/16500 = 0,576 < 0,6, então weakActivities = true. O nível vira 'point' em vez de 'good', a conclusão vira 'conclusion.good-with-point' e o peso 'weight.activities' ('As atividades do dia a dia foram um desafio para você.', term-closing-catalog-v1.ts:39-43). O reconhecimento 'strength.activities' fica impossível.
- Acompanhamento com a mesma entrada: 9,5/10,5 = 0,905, sem ponto fraco; nível 'good'.
- Desempenho do BN: 90,5% na lente qualitativa.
A mesma nota gera leituras opostas, e a do fechamento atribui ao aluno uma distribuição do professor. Isso contraria a decisão 6 da spec (sinais relativos ao próprio aluno) e a 14 (o tom nunca culpa o aluno). O recurso está implementado e desligado por padrão (TRIMESTER_CLOSING_SPEC.md, Status). O efeito aparece quando a escola liga a política, inclusive de forma retroativa (D15).

**Correção necessária (passo a passo, linha a linha)**

1) server/student-portal/academic/term-closing-v1.ts:87-90. Manter o numerador oficial do motor e trocar só o denominador pelo máximo lançado quando todos os máximos qualitativos forem conhecidos. Se algum faltar, cai no teto de 55%, como hoje.
ANTES:
  const hasQualitative = input.instruments.some((item) => item.slot >= 11);
  const qualitativeRatio = hasQualitative
    ? ratio(outcome.qualitativeOperationalMilli, outcome.expectedQualitativeMaximumMilli)
    : null;
DEPOIS:
  const qualitativeItems = input.instruments.filter((item) => item.slot >= 11);
  const hasQualitative = qualitativeItems.length > 0;
  const recordedQualitativeMaximum = qualitativeItems.every((item) => (item.maximum ?? 0) > 0)
    ? qualitativeItems.reduce((total, item) => total + item.maximum!, 0)
    : null;
  const qualitativeRatio = hasQualitative
    ? ratio(outcome.qualitativeOperationalMilli, recordedQualitativeMaximum ?? outcome.expectedQualitativeMaximumMilli)
    : null;
O chamador academic-reader-v1.ts:470 já passa offer.instruments com `maximum`, sem mudança.
2) term-closing-v1.ts:34: atualizar o comentário do campo `maximum`, que deixa de ser usado só pelo acompanhamento.
3) Cabeçalho (linhas 14-22) e docs/student-portal/TRIMESTER_CLOSING_SPEC.md: registrar que o denominador das atividades no fechamento é a soma dos máximos lançados. A calibração 'qualitative below it 5.8%' muda levemente. É regra de mensagem calibrada com o responsável, então registrar a ciência dele na issue antes do merge.
4) Testes em tests/student-portal/academic/term-closing-v1.test.ts:
   a) O helper term1 (linhas 44-48) descarta o máximo. Passar a mapear `facts.map(([slot, maximum, value, observed]) => ({ slot, maximum, value, observed: observed ?? true }))`. Os casos atuais usam máximos qualitativos 4500+3000+6000+3000 = 16500, então nenhuma expectativa muda.
   b) Novo caso: [[1, 8500, 7500], [2, 5000, 4500], [11, 4500, 4500], [12, 3000, 2500], [13, 3000, 2500]]. Esperar `{ level: 'good', conclusion: 'line.good' }`. Hoje o resultado é 'point' com 'weight.activities'. Para a mesma entrada, evaluateTermProgressV1 também dá 'progress.line.good'.
   c) Caso com um máximo qualitativo nulo, mantendo o comportamento atual com o teto de 55%.
5) Validar: `npx vitest run tests/student-portal/academic/term-closing-v1.test.ts`. Depois, conferir na prévia da ficha (closing-preview-v2) de um aluno sintético que fechamento e acompanhamento indicam o mesmo peso.

**Ganho**

Uma única definição de 'atividades abaixo do mínimo' entre Portal (fechamento e acompanhamento) e BN; elimina mensagem enganosa para a família em planilhas com soma de máximos qualitativos diferente do teto.

**Risco / cuidados da correção**

Muda o texto exibido para parte dos alunos (os de planilhas com máximos qualitativos fora de 55%); requer ciência do responsável por alterar a regra de mensagem calibrada.

<details><summary>Notas da verificação</summary>

Verificador: O problema existe: em evaluateTermClosingV1 (term-closing-v1.ts:85-90) as avaliações são divididas pelo máximo lançado (outcome.quantitativeMaximumMilli = AV1+AV2, motor linha 210) e as atividades pelo teto teórico de 55% (outcome.expectedQualitativeMaximumMilli, motor linhas 132-134 e 278), enquanto o modo de acompanhamento (180-183) e a lente qualitativa do Desempenho (performance-analysis-v3.ts:71-74) usam a soma dos máximos lançados. A auditoria (audit-rules-v1.ts:340-353) bloqueia somente soma acima do teto, então soma abaixo do teto entra no banco. Ajustes: o exemplo original usa AV1+AV2 = 20, valor incomum que dispara 'quantitative-maximum-mismatch'. Troquei por um caso realista com AV de 13,5. Também registrei que o recurso está desligado por padrão (TRIMESTER_CLOSING_SPEC.md, Status). A correção proposta descartava o numerador do motor e as atividades sem máximo. A nova versão mantém o numerador oficial e só troca o denominador quando todos os máximos são conhecidos. O helper de teste term1 não repassa o máximo e precisa ser ajustado.

</details>

---

### BUG-019 · MÉDIA · 'Encerrar sessões' conta e 'revoga' sessões já expiradas (contagem inflada, versões e auditoria espúrias)

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/sessions-read-v2.ts:175-181`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/sessions-read-v2.ts#L175-L181) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | X4 |
| Outros locais | [`server/student-portal/persistence/postgres-persistence-v1.ts:362-393`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/persistence/postgres-persistence-v1.ts#L362-L393)<br>[`server/student-portal/auth/session-service-v1.ts:150-169`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/session-service-v1.ts#L150-L169)<br>[`src/features/student-portal-admin/sessions/student-sessions-v1.tsx:49`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/student-sessions-v1.tsx#L49)<br>[`src/features/student-portal-admin/sessions/student-sessions-v1.tsx:181`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/student-sessions-v1.tsx#L181)<br>[`src/features/student-portal-admin/sessions/student-sessions-v1.tsx:304`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/student-sessions-v1.tsx#L304) |

**Evidência**

`````ts
sessions-read-v2.ts:176: `SELECT count(ss.id) FILTER (WHERE ss.revoked_at IS NULL)::integer AS revocable_count`, sem filtrar expires_at. postgres-persistence-v1.ts:387-389: `UPDATE student_portal.session s SET revoked_at=$1::timestamptz WHERE ${predicate} AND s.revoked_at IS NULL RETURNING s.id`, também sem filtrar expiradas. session-service-v1.ts:157-168: quando `changed !== 0`, incrementa a versão da conta e grava auditoria 'session-revoked' (que gera evento live security_relevant, migration 0017:50-55). A UI usa a contagem na confirmação e para habilitar o botão: student-sessions-v1.tsx:181 `count: sessionId ? 1 : fresh.revocableCount` e :304 `isDisabled={... data.revocableCount === 0}`. Produção (consulta agregada somente leitura, 25/11/2026): 1724 sessões, das quais 1232 expiradas e não revogadas e só 57 abertas.
`````

**Problema**

Para a escola inteira, a confirmação 'Encerrar N sessões' mostra cerca de 1289 quando só 57 estão ativas. O botão fica habilitado mesmo quando não há nenhuma sessão ativa. A revogação grava revoked_at em sessões mortas, incrementa a versão de contas cujos alunos não tinham sessão válida (o que gera conflitos de versão em operações paralelas do Painel) e cria eventos de auditoria 'session-revoked' falsos, mais eventos live de segurança. Também apaga a distinção 'Expirou' × 'Encerrada' no histórico (sessionValidityV2 devolve 'revoked' antes de checar expiração, linhas 149-150).

**Correção necessária (passo a passo, linha a linha)**

1) sessions-read-v2.ts:175-181: acrescentar o instante como parâmetro:
```ts
const totals = await tx.unsafe(
  `SELECT count(ss.id) FILTER (WHERE ss.revoked_at IS NULL
      AND ss.expires_at > $${values.length + 1}::timestamptz)::integer AS revocable_count,
    COALESCE(max(a.version),0)::text AS account_version
    FROM student_portal.account a LEFT JOIN student_portal.session ss ON ss.account_id=a.id
    WHERE ${predicate}`,
  [...values, now.toISOString()],
);
```
2) postgres-persistence-v1.ts:387-389: trocar `AND s.revoked_at IS NULL` por `AND s.revoked_at IS NULL AND s.expires_at > $1::timestamptz`. O $1 já é `revokedAt`, o instante da revogação. Chamadores afetados, todos compatíveis porque sessão expirada já é recusada em withSession (session-service-v1.ts:229-236): SessionServiceV1.revoke (157), logout (314), qr-service-v1.ts:266 (reset/bloqueio) e link-closure via closeAcademicLinks. Este último usa SQL próprio em 770-775 e pode ganhar o mesmo filtro.
3) Opcional, para exatidão: a validade real também é limitada por `created_at + ttl` da política (session-service-v1.ts:229-235). Se quiser que a contagem bata com 'Ativa', aplicar o mesmo cálculo em SQL. A aproximação por expires_at já corrige mais de 95% da distorção.
4) Testes: em tests/student-portal (sessions-read-v2 e session-service revoke), acrescentar uma sessão com expires_at no passado e conferir que (a) não entra em revocableCount, (b) não recebe revoked_at, (c) a versão da conta não muda quando só há sessões expiradas.
5) Validação: depois do deploy, Painel › Sessões › escola mostra revocableCount próximo do número de sessões 'Ativa'.

**Ganho**

A confirmação passa a mostrar o número real de sessões que serão encerradas, e acabam as escritas, versões e auditorias falsas em contas sem sessão ativa.

**Risco / cuidados da correção**

Baixo.

<details><summary>Notas da verificação</summary>

Verificador: Conferido no código atual. sessions-read-v2.ts:175-181 conta `count(ss.id) FILTER (WHERE ss.revoked_at IS NULL)`, sem filtrar expires_at. postgres-persistence-v1.ts:385-389 revoga com `AND s.revoked_at IS NULL`, também sem filtrar expiradas. session-service-v1.ts:157-168 incrementa a versão da conta e grava auditoria 'session-revoked' sempre que changed é diferente de zero, o que gera evento live de segurança pela trigger de 0017:50-55. A interface usa a contagem na confirmação e para habilitar o botão (student-sessions-v1.tsx:49, :181 e :304). sessionValidityV2 (149-150) devolve 'revoked' antes de verificar a expiração, o que apaga a distinção entre 'Expirou' e 'Encerrada'. A correção é segura: expires_at é um limite superior da validade efetiva (session-service-v1.ts:232-236 usa o mínimo entre expires_at e created_at+ttl), então uma sessão com expires_at no passado nunca autentica. Os chamadores de revokeSessions (qr-service-v1.ts:266, logout em session-service-v1.ts:314 e revoke em :157) continuam corretos com o filtro. closeOneLink (postgres-persistence-v1.ts:770-775) pode receber o mesmo filtro. Os números de produção citados (1232 expiradas não revogadas) não podem ser verificados aqui, mas o snapshot confirma 1724 sessões e nenhum delete.

</details>

---

### BUG-020 · MÉDIA · Caches single-flight de capacidade e revisão de saúde aguardam sem limite uma promise de outra requisição e podem travar o isolate

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/composition/capacity-v1.ts:15-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/capacity-v1.ts#L15-L53) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C19 |
| Outros locais | [`server/student-portal/composition/health-review-v1.ts:10-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/health-review-v1.ts#L10-L52)<br>[`server/http/shared-flight-v1.ts:1-25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/shared-flight-v1.ts#L1-L25)<br>[`server/platform/system-health-providers-v1.ts:95-129`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-providers-v1.ts#L95-L129) |

**Evidência**

`````ts
capacity-v1.ts:19-20: `if (cached && capacitySampleFreshV1(...)) return cached; if (pending) return pending;` e health-review-v1.ts:15-16: `if (sample && age >= 0 && age < 60_000) return sample; if (pending) return pending;`. O próprio repositório documenta o risco em server/http/shared-flight-v1.ts:1-6: "In Workers and Pages Functions the I/O belongs to the request that started it: when that request is cancelled, the promise never settles in the others ('A hanging Promise was canceled')". Os outros caches resolvem isso com `joinFlightV1` e espera limitada (system-health-providers-v1.ts:104-105, session-revocation-v1.ts:130-133, access-grants-v1.ts).
`````

**Problema**

Cada chamada RPC `monitoringCapacity`/`monitoringReview` do ADM é uma requisição própria no Worker do Portal, e o cache fica no escopo do módulo, compartilhado pelo isolate. Se a chamada que iniciou a leitura for cancelada (o ADM desiste por `healthDeadlineV1` ou o usuário fecha a tela), a conexão PostgreSQL dela é cancelada e `task` pode nunca resolver. Então o `finally { if (pending === task) pending = null; }` nunca roda e todas as chamadas seguintes no mesmo isolate retornam a mesma promise pendurada. Os cartões 'Capacidade' e 'Revisão' do painel de saúde ficam indisponíveis até o isolate ser reciclado. Além disso, a lógica de cache (single-flight, validação e mapa por binding com `group.size >= 4`) está duplicada linha a linha nos dois arquivos.

**Correção necessária (passo a passo, linha a linha)**

1) Crie uma única fábrica, por exemplo em capacity-v1.ts (sem arquivo novo), reutilizando `joinFlightV1` de server/http/shared-flight-v1.ts: `export function createSampleCacheV1<T>(valid: (v: unknown) => v is T, fresh: (v: T, now: number) => boolean, now = Date.now) { let cached: T | null = null, pending: Promise<T> | null = null, since = 0; const read = (load: () => Promise<T>) => Promise.resolve().then(load).then((v) => { if (!valid(v)) throw new Error('sample-invalid'); if (fresh(v, now())) cached = v; return v; }); return async (load: () => Promise<T>) => { if (cached && fresh(cached, now())) return cached; if (pending && now() - since < 3_000) return joinFlightV1(pending, 3_000 - (now() - since), () => read(load)); cached = null; since = now(); const task = read(load); pending = task; try { return await task; } finally { if (pending === task) pending = null; } }; }`. 2) capacity-v1.ts:15-37: `createCapacityCacheV1 = (now = Date.now) => createSampleCacheV1(isPortalCapacitySampleV1, (s, t) => s.state === 'ok' && capacitySampleFreshV1(s, t, CAPACITY_CACHE_MS_V1), now)`. 3) health-review-v1.ts:10-33: `createHealthReviewCacheV1 = (now = Date.now) => createSampleCacheV1(isHealthReviewV1, (s, t) => { const age = t - Date.parse(s.generatedAt); return s.state === 'ok' && age >= 0 && age < 60_000; }, now)`. 4) Leve o bloco `WeakMap`/`group`/`key` (capacity-v1.ts:38-53 e health-review-v1.ts:34-52) para uma função `cacheForV1(caches, env, binding, create)` usada pelos dois. 5) Testes: em tests/observability/portal-capacity-v1.test.ts e health-review-v1.test.ts, acrescente um caso com `load` que nunca resolve: uma segunda chamada depois de 3 s (relógio injetado) deve fazer a própria leitura e devolver a amostra. Validação: `npm run verify` e abertura do painel de saúde no ADM.

**Ganho**

Evita o travamento persistente do monitoramento de capacidade e revisão num isolate e remove cerca de 40 linhas duplicadas.

**Risco / cuidados da correção**

Baixo: mantém a API pública (`createCapacityCacheV1`, `createHealthReviewCacheV1`) e o comportamento de frescor.

<details><summary>Notas da verificação</summary>

Verificador: Código conferido. capacity-v1.ts:19-20 e health-review-v1.ts:83-85 devolvem `pending` sem limite de espera, e o cache fica no escopo do módulo (WeakMap por binding). O próprio repositório documenta o risco em server/http/shared-flight-v1.ts:1-6 e usa joinFlightV1 com espera limitada nos caches equivalentes (system-health-providers-v1.ts:104-106, session-revocation-v1.ts:131, access-grants-v1.ts:272, graph/client.ts:92). Cada RPC monitoringCapacity/monitoringReview é uma requisição própria; quando o ADM devolve a resposta antes por prazo, a chamada pendente é cancelada e o `finally` nunca roda. A duplicação linha a linha entre os dois arquivos também é real. A correção segue o padrão já usado, mantém a API e aponta os testes certos: tests/observability/portal-capacity-v1.test.ts e health-review-v1.test.ts são os que testam as fábricas. A severidade média é justa: bug persistente por isolate, restrito ao monitoramento.

</details>

---

### BUG-021 · MÉDIA · Auditoria conta contra os limites de 5.000 itens e 1,5 MB avisos técnicos que o servidor descarta; no OneDrive, estourar o limite recusa a planilha inteira (AUDIT-INVALID)

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:124-213`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L124-L213) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C21, C26 |
| Outros locais | [`src/features/gradebook/import/import-diagnostics-v1.ts:741`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L741)<br>[`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L59)<br>[`server/gradebook/onedrive-sync/write-prepared-v1.ts:316`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/write-prepared-v1.ts#L316)<br>[`server/gradebook/onedrive-sync/write-prepared-v1.ts:402`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/write-prepared-v1.ts#L402)<br>[`server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts:84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts#L84)<br>[`functions/api/gradebook/import-diagnostics.ts:76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts#L76) |

**Evidência**

`````ts
124: const GRADEBOOK_IMPORT_DIAGNOSTICS_MAX_ITEMS_V1 = 5000;
125: export const GRADEBOOK_IMPORT_DIAGNOSTICS_BODY_BYTES_V1 = 1_500_000;
164:  if (!stringWithin(value.message, 300) || !stringWithin(value.recommendedAction, 500)) {
186:  if (value.slot !== undefined && !safeIntegerWithin(value.slot, 0, 999)) return false;
207:  if (
208:    !Array.isArray(value.diagnostics) ||
209:    value.diagnostics.length > GRADEBOOK_IMPORT_DIAGNOSTICS_MAX_ITEMS_V1

O servidor descarta tudo isso (server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:59-83):
  .filter((item) => item.severity === 'blocking-error' || GRADEBOOK_IMPORT_ACTIONABLE_WARNING_CODES_V1.has(item.code))
  .map((item) => ({ ano, origem, arquivo, hash_hex, chave, nivel, codigo, turma_codigo, ..., celula }))  // sem message, recommendedAction nem slot

O cliente envia todos os diagnósticos (src/features/gradebook/import/import-diagnostics-v1.ts:741-744):
  diagnostics: diagnostics.map(({ studentName: _studentName, ...value }) => ({ ...value, message: value.message.slice(0, 300), recommendedAction: ... }))

No OneDrive (server/gradebook/onedrive-sync/write-prepared-v1.ts:402-404):
  if (cause instanceof InvalidImportDiagnosticsSnapshotV1)
    return context.done('rejected', 'AUDIT-INVALID', null, null);
`````

**Problema**

O contrato de escrita da Auditoria conta todos os itens contra GRADEBOOK_IMPORT_DIAGNOSTICS_MAX_ITEMS_V1 = 5000 (linhas 124 e 207-213) e, na rota HTTP, contra o corpo de 1,5 MB (linha 125; functions/api/gradebook/import-diagnostics.ts:54). Também exige `message` e `recommendedAction` em cada item (linha 164). Porém o escritor guarda só os bloqueantes e os três avisos acionáveis, sem textos e sem slot (server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:60-84). A leitura recompõe os textos pelo código (import-diagnostics.ts:77-78). Enquanto isso, o navegador e o worker enviam todos os diagnósticos (src/features/gradebook/import/import-diagnostics-v1.ts:741-755), incluindo um `source-unavailable` por célula de fórmula sem resultado salvo: o AM de cada trimestre e R/S/T/U da recuperação (linhas 188-202 e 570-631). Cada item desses tem cerca de 600 bytes de JSON, valor medido.
Consequências:
(a) OneDrive: em writeNotesV1, a Auditoria é gravada antes das notas (server/gradebook/onedrive-sync/write-prepared-v1.ts:316-322). Mais de 5.000 itens fazem replaceGradebookImportDiagnosticsSnapshotV1 lançar InvalidImportDiagnosticsSnapshotV1, que vira 'rejected' 'AUDIT-INVALID' com memória nula (linhas 402-404). As notas da planilha não são gravadas, e a recusa se repete a cada sincronização, porque é determinística.
(b) Importação manual: o limite de corpo de 1,5 MB estoura com cerca de 2.500 itens. A tela mostra 'A Auditoria não confirmou a atualização dos problemas desta planilha.', e os achados bloqueantes daquele arquivo não chegam à Auditoria; as notas seguem por outra rota.
O cenário exige uma planilha com milhares de fórmulas sem resultado salvo. O próprio servidor trata fórmulas de REC sem cache como caso esperado (snapshot-v1.ts:54-59).

**Correção necessária (passo a passo, linha a linha)**

1) Correção mínima, sem mudar o contrato. Em src/features/gradebook/import/import-diagnostics-v1.ts:741 (gradebookImportDiagnosticsAuditRequestV1), aplique o mesmo filtro do servidor antes de serializar.
ANTES:
    diagnostics: diagnostics.map(({ studentName: _studentName, ...value }) => ({
DEPOIS:
    diagnostics: actionableGradebookImportDiagnosticsV1(diagnostics).map(({ studentName: _studentName, ...value }) => ({
A função já existe no mesmo arquivo, na linha 710, com a mesma regra de import-diagnostics-snapshot-v1.ts:61-65.
- Mantenha o filtro do servidor como defesa. Os itens que o worker acrescenta depois (server/gradebook/onedrive-sync/server-audit-v1.ts, review da Relação em write-prepared-v1.ts:288-293 e wrongYearAuditV1) continuam passando pelo filtro do servidor, como hoje.
- As linhas gravadas ficam idênticas. A comparação 'unchanged' (snapshot-v1.ts:147-169) continua valendo. A impressão digital do OneDrive (write-prepared-v1.ts:217-222) muda uma vez e causa uma regravação por planilha, o que é aceitável.
- `local.diagnostics`, que o painel de importação usa, não muda, porque o filtro se aplica só à requisição (use-import-batch.ts:190 e 631).
2) Opcional, só com issue [BN][CONTRATO] (regra do AGENTS.md): retirar `message`, `recommendedAction` e `slot` da escrita. Para isso: criar um tipo de item de escrita sem esses campos, usá-lo em GradebookImportDiagnosticsAuditRequestV1.diagnostics (linha 83), validar textos só na leitura (isAuditRecord, linha 216) e remover os textos em server-audit-v1.ts e wrongYearAuditV1. Navegador, Pages Function e worker notas-onedrive-sync precisam ser publicados juntos.
3) Testes:
- em tests/gradebook/import/import-diagnostics-v1.test.ts, revise o caso da linha 291-296, que espera um diagnóstico com studentNumber 17: confirme que é acionável ou ajuste a expectativa;
- acrescente um caso sintético com 6.000 avisos `source-unavailable` e 1 bloqueante, esperando `request.diagnostics.length === 1` e `isGradebookImportDiagnosticsAuditRequestV1(request) === true`;
- em tests/gradebook/onedrive-sync, um caso em que a preparação gera mais de 5.000 avisos técnicos e o resultado não é 'AUDIT-INVALID'.
4) Validar com `npx vitest run tests/gradebook/import/import-diagnostics-v1.test.ts tests/gradebook/onedrive-sync` e com `npm run verify` no head final.

**Ganho**

Elimina a recusa determinística de planilhas grandes no OneDrive e a perda de achados na importação manual. Reduz o corpo da requisição em boa parte, porque textos e avisos técnicos deixam de viajar.

**Risco / cuidados da correção**

Médio. Muda contrato compartilhado entre navegador, Pages Function e worker do OneDrive, que precisam ser publicados juntos. Requer issue [BN][CONTRATO].

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C26** — Pedido da Auditoria envia diagnósticos técnicos e textos que o servidor descarta ([`src/features/gradebook/import/import-diagnostics-v1.ts:730-757`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L730-L757))

  Correção proposta por esse lote:

  1) src/features/gradebook/import/import-diagnostics-v1.ts:742. Aplicar no cliente o mesmo filtro do servidor, com a função que já existe na l.710, e proteger o número do aluno. ANTES: `diagnostics: diagnostics.map(({ studentName: _studentName, ...value }) => ({
        ...value,` DEPOIS: `diagnostics: actionableGradebookImportDiagnosticsV1(diagnostics).map(({ studentName: _studentName, studentNumber, ...value }) => ({
        ...value,
        ...(studentNumber !== undefined && studentNumber <= 9999 ? { studentNumber } : {}),`. Se a correção de chaves repetidas (achado 0) for aplicada junto, a remoção de repetições por `key` deve vir antes do filtro. Os demais campos (l.744-755) ficam iguais.
  2) Mesmo arquivo, l.706-709: reescrever o comentário para dizer que só os bloqueantes e os avisos de GRADEBOOK_IMPORT_ACTIONABLE_WARNING_CODES_V1 vão para a Auditoria.
  3) Chamadores: nenhum precisa mudar. São use-import-batch.ts:190 (o pedido local), :631/:701 (o acompanhamento) e server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts:84. Os contadores locais (blocking, unavailableCells em use-import-batch.ts:188-189) continuam lendo `diagnostics`, não o pedido. No OneDrive, a impressão comparada em write-prepared-v1.ts:216-224 muda uma única vez depois do deploy e regrava o snapshot uma vez, sem efeito prático.
  4) Opcional, só com issue [BN][CONTRATO] própria (o AGENTS.md proíbe ampliar contrato dentro de outra tarefa): tornar message/recommendedAction opcionais em isDiagnosticItem (shared/gradebook-contracts/imports/import-diagnostics-v1.ts:162-164) e deixar de enviá-los.
  Testes: tests/gradebook/import/import-diagnostics-v1.test.ts:288-297 continua válido, porque o item do aluno 17 é bloqueante. Acrescentar um caso garantindo que um 'source-unavailable' não entra em request.diagnostics e que studentNumber 12345 é omitido. tests/gradebook/import/workbook-fast-read-v1.test.ts:115-133 compara os dois leitores e continua válido. Validar com `npx vitest run tests/gradebook/import/import-diagnostics-v1.test.ts tests/gradebook/import/workbook-fast-read-v1.test.ts` e conferir no DevTools que o POST /api/gradebook/import-diagnostics de uma planilha só com avisos técnicos vai com `diagnostics: []`.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O mecanismo está correto. isGradebookImportDiagnosticsAuditRequestV1 (linhas 207-213) conta e exige texto de todos os itens. O escritor (import-diagnostics-snapshot-v1.ts:60-84) descarta os avisos não acionáveis e os campos message, recommendedAction e slot. No OneDrive, writeAuditV1 roda antes de persist em writeNotesV1 (write-prepared-v1.ts:316-322), e InvalidImportDiagnosticsSnapshotV1 vira 'rejected'/'AUDIT-INVALID' sem memória (linhas 402-404), então a recusa se repete a cada leitura. Medi um item source-unavailable típico em cerca de 600 bytes de JSON, o que dá cerca de 2.490 itens até 1,5 MB, e não cerca de 3.000. Há dois ajustes. (1) A correção mínima não precisa mudar o contrato: basta o navegador e o worker aplicarem o mesmo filtro do servidor (actionableGradebookImportDiagnosticsV1, que já existe na linha 710) antes de montar a requisição. As linhas gravadas ficam idênticas, e a retirada dos textos vira etapa opcional com issue [BN][CONTRATO]. (2) A probabilidade depende de uma planilha com milhares de células de fórmula sem resultado salvo. O próprio código trata 'REC formulas without a saved cache' como caso esperado (snapshot-v1.ts:54-59), então a severidade média se mantém como bug em caso menos comum.

</details>

---

### BUG-022 · MÉDIA · Nome de atividade entre 121 e 512 caracteres passa na importação e derruba a leitura de notas do Portal; acima de 500 derruba também o detalhe e as análises do Banco

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts:27-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts#L27-L58) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C22 |
| Outros locais | [`server/student-portal/academic/academic-reader-v1.ts:86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L86)<br>[`server/student-portal/academic/academic-reader-v1.ts:426`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L426)<br>[`server/student-portal/academic/academic-reader-v1.ts:533`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L533)<br>[`shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:427`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-persistence-transport-v9.ts#L427)<br>[`shared/gradebook-contracts/performance/relational-performance-v2.ts:31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/relational-performance-v2.ts#L31)<br>[`shared/gradebook-contracts/performance/relational-performance-v2.ts:215`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/relational-performance-v2.ts#L215)<br>[`shared/gradebook-contracts/performance/performance-analytics-v6.ts:141`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-analytics-v6.ts#L141)<br>[`shared/student-portal-contracts/self-v1.ts:37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/self-v1.ts#L37)<br>[`migrations/gradebook-simplified/0001_current_schema.sql:116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L116) |

**Evidência**

`````ts
academic-student-reader-v1.ts:27 `const label = z.string().min(1).max(120);`, usado no rótulo de cada parcial (linha 44, `label,`).
A importação aceita até 512: import-persistence-transport-v9.ts:427 `if (value[2] !== undefined && !nonEmptyText(value[2], 512)) return false;`. A coluna gradebook.instrumento.descricao é `text` sem CHECK (migrations/gradebook-simplified/0001_current_schema.sql:116).
O leitor do Portal lê a descrição sem limite (server/student-portal/academic/academic-reader-v1.ts:86 `label: z.string().nullable(),`), repassa a descrição aparada (academic-reader-v1.ts:426 `label: assessmentLabelV1(item.slot, term, names, item.label)`; assessment-names-v1.ts:80 `if (sourceLabel?.trim()) return sourceLabel.trim();`) e depois chama `academicStudentSchemaV1.parse({...})` (academic-reader-v1.ts:533), que lança ZodError.
Prova executada (script descartável no scratchpad): `label length 121 parse ok? false periods.0.partials.0.label:too_big`.
No Banco: relational-performance-v2.ts:31-36 (`label` com `.max(500)`, usado em termDetail.instruments, linha 215) e performance-analytics-v6.ts:141 (`label: z.string().min(1).max(500)`) recusam descrições de 501 a 512 caracteres, que vêm do mesmo assessmentLabelV1 (server/.../relational-performance-v2.ts:340).
`````

**Problema**

O limite do nome de atividade não é o mesmo nas pontas. A importação V9 e o banco aceitam até 512 caracteres, mas o contrato do Portal recusa mais de 120, e os contratos de detalhe e analytics do Banco recusam mais de 500. Basta um professor escrever um cabeçalho de atividade (AA4:AJ4) com mais de 120 caracteres para que a importação seja aceita. Depois disso, o parse do Portal lança exceção em projectPreparedSourceV2/snapshot para todos os alunos da turma que cursam a oferta, que deixam de ver as notas. Se o texto passar de 500 caracteres, o detalhe de célula (cell-detail) e o Analytics V6 da turma inteira passam a responder 'unavailable'. Nenhuma tela avisa a causa.

**Correção necessária (passo a passo, linha a linha)**

Unificar o limite numa constante e fazer cada leitor respeitá-la. Isso altera contrato compartilhado: abrir issue [BN][CONTRATO].
1) shared/gradebook-contracts/imports/import-persistence-transport-v9.ts: exportar `export const INSTRUMENT_DESCRIPTION_MAX_CHARS_V9 = 512;` e trocar a linha 427 de `nonEmptyText(value[2], 512)` para `nonEmptyText(value[2], INSTRUMENT_DESCRIPTION_MAX_CHARS_V9)`.
2) Banco: em relational-performance-v2.ts, criar `const instrumentLabel = z.string().trim().min(1).max(INSTRUMENT_DESCRIPTION_MAX_CHARS_V9)` e usá-lo em termDetail.instruments (linha 215: `label,` → `label: instrumentLabel,`). Em performance-analytics-v6.ts:141, `label: z.string().min(1).max(500)` → `label: z.string().min(1).max(INSTRUMENT_DESCRIPTION_MAX_CHARS_V9)`. Em analysis-v3.ts:101, `.max(600)` já comporta `T1 · ` + 512.
3) Portal (sem mudar o contrato visível): em server/student-portal/academic/academic-reader-v1.ts:426, encurtar o rótulo antes do parse: `label: portalLabelV1(assessmentLabelV1(item.slot, term, names, item.label))`, com `const portalLabelV1 = (v: string) => v.length <= 120 ? v : `${Array.from(v).slice(0, 119).join('').slice(0, 119)}…`;`. Alternativa: subir academic-student-reader-v1.ts:27 e shared/student-portal-contracts/self-v1.ts:37 para 512 e truncar por CSS na tela.
4) Testes: um caso em tests/student-portal/bn-contract com descrição de 200 caracteres (o leitor deve devolver o aluno com o rótulo encurtado) e um caso de analytics/cell-detail com descrição de 512 caracteres.
5) Validação: `npm run verify`. Para medir a exposição atual, rodar em produção uma consulta só de leitura que não expõe conteúdo: `SELECT count(*) FROM gradebook.instrumento WHERE length(descricao) > 120`.

**Ganho**

Remove uma falha silenciosa que pode esconder as notas de uma turma inteira no Portal e derrubar painéis do Banco por causa de um texto de cabeçalho. Os limites passam a ter uma única fonte.

**Risco / cuidados da correção**

Baixo. Encurtar só o rótulo exibido não altera identidade nem cálculo (assessment-names-v1.ts:71). Subir o max no contrato do Portal exige atualizar o schema do cliente na mesma entrega.

<details><summary>Notas da verificação</summary>

Verificador: Conferi no código atual (o HEAD a878a7e só acrescenta docs/auditoria em relação a f0b1f6c). O contrato do Portal limita o rótulo em academic-student-reader-v1.ts:27 (`z.string().min(1).max(120)`), e esse limite é aplicado a cada parcial na linha 44. O self-v1.ts:23/37 repete o mesmo `.max(120)`. A importação aceita até 512 caracteres (import-persistence-transport-v9.ts:427 com `nonEmptyText(value[2], 512)`), e o servidor da importação não aplica outro limite: import-relational-instrument-decisions-v9.ts:62 grava `sourceDescription` direto. A view student_portal.academic_instrument_v1 (migrations/student-portal/0002:190-192) repassa `i.descricao AS label`. O leitor aceita qualquer comprimento (academic-reader-v1.ts:86, `label: z.string().nullable()`), monta o rótulo com assessmentLabelV1, que só aplica trim (assessment-names-v1.ts:80), e chama `academicStudentSchemaV1.parse` na linha 533, que lança exceção. No Banco, o rótulo de relational-performance-v2.ts:31-36 (`.max(500)`) é usado em termDetail.instruments (linha 215), o servidor monta esse rótulo com assessmentLabelV1 (relational-performance-v2.ts:340) e faz `performanceResponseSchemaV2.parse` (linha 564). O Analytics V6 limita em 500 na linha 141 e inclui as descrições porque `includeInstrumentDescriptions: includeLearning === true` (performance-analytics-v6.ts:581). A análise V3 aceita até 600 (linha 101). O defeito é real e as linhas citadas estão corretas. A severidade média é justa: o cenário é plausível (cabeçalho de atividade longo) e esconde as notas da oferta inteira. A correção proposta é coerente, cita a issue [BN][CONTRATO] e não toca CSP nem a trava de ano.

</details>

---

### BUG-023 · MÉDIA · Plano combinado escola + turma/aluno pode passar de 40 ações e quebrar a resolução da política (login e leituras do aluno)

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/access-schedule-v1.ts:16-90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/access-schedule-v1.ts#L16-L90) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C23 |
| Outros locais | [`server/student-portal/policies/school-access-v1.ts:60-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/school-access-v1.ts#L60-L68)<br>[`server/student-portal/policies/policy-service-v1.ts:307`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L307)<br>[`shared/student-portal-contracts/policy-v1.ts:47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/policy-v1.ts#L47)<br>[`shared/student-portal-contracts/policy-v1.ts:159`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/policy-v1.ts#L159)<br>[`shared/student-portal-contracts/admin-v1.ts:125-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L125-L133)<br>[`src/features/student-portal-admin/settings/schedule-editor-v1.tsx:57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/schedule-editor-v1.tsx#L57) |

**Evidência**

`````ts
access-schedule-v1.ts:16-18
  export const accessScheduleV1 = z
    .array(accessEventV1)
    .max(40)
access-schedule-v1.ts:74-89 (combineAccessPlansV1 junta os horários das duas origens e gera uma ação a cada mudança real, sem limite):
  const times = [...new Set([...left.schedule, ...right.schedule].map(...))]
  ...
  schedule.push({ at: new Date(time).toISOString(), action: next ? 'open' : 'close' });
server/student-portal/policies/school-access-v1.ts:60-68:
  const combined = combineAccessPlansV1(planOfV1(school), planOfV1(localValue));
  ...
  return settingsValueV1.parse({ ...localValue, accessEnabled: combined.enabled, accessSchedule: combined.schedule, calendar });
policy-v1.ts:159: accessSchedule: accessScheduleV1.nullable(),
Reprodução (script empacotado com esbuild chamando o código real): escola com 40 ações (abre 07:00 / fecha 18:00 em 20 dias) e turma com 2 ações (fecha 12:00 / abre 13:00 no dia 1) -> 'school 40 true class true / combined 42 valid false'. Caso intercalado 40+40 -> 80 eventos.
`````

**Problema**

Cada nível pode salvar até 40 ações (a UI também limita: schedule-editor-v1.tsx:57 'Use no máximo 40 agendamentos.'), mas o plano derivado 'escola E turma/aluno' pode ter até 80 (+2 da janela antiga do Calendário). enforceSchoolAccessV1 valida esse plano derivado com settingsValueV1.parse, que aplica o limite de entrada .max(40) e lança ZodError. A função é chamada em resolvePolicyValuesRowsV1 (policy-service-v1.ts:307) em toda resolução de política: login e desafio (auth-service-v1.ts usa enforcedValue.risk), sessão (session-service-v1.ts:42/239), leituras do Portal (scoped-self-v2.ts:372, que ainda reparseia com settingsValueV1) e leituras administrativas (queries-v2.ts:183, account-read-context-v2.ts:111). Resultado: basta a escola usar agendamentos diários perto do máximo e uma turma ou aluno ter 1-2 ações próprias para todos os alunos daquele nível receberem 'unavailable' e não conseguirem entrar, sem nenhuma validação no momento de salvar que avise o administrador.

**Correção necessária (passo a passo, linha a linha)**

1) shared/student-portal-contracts/access-schedule-v1.ts:16-25 — separe o limite de ENTRADA (o que o ADM salva por nível) do limite do schema que também valida planos DERIVADOS:
   ANTES: export const accessScheduleV1 = z.array(accessEventV1).max(40).refine(...)
   DEPOIS:
   export const ACCESS_SCHEDULE_INPUT_MAX_V1 = 40;
   // Plano derivado (escola ∩ turma/aluno): no máximo as ações das duas origens + a janela antiga.
   export const accessScheduleV1 = z.array(accessEventV1).max(2 * ACCESS_SCHEDULE_INPUT_MAX_V1 + 2).refine(...)
2) shared/student-portal-contracts/admin-v1.ts:217-236 (superRefine do adminCommandV1) — aplique o limite de 40 só na escrita:
   if (v.operation === 'settings-set' && (v.value.accessSchedule?.length ?? 0) > ACCESS_SCHEDULE_INPUT_MAX_V1) ctx.addIssue({ code: 'custom', path: ['value','accessSchedule'], message: 'Too many scheduled actions' });
   e o mesmo para v.value.calendar?.finalAgenda?.schedule e para cada período de v.value.calendar?.disclosure quando mode === 'agenda' (agendaPlanV1 reutiliza accessScheduleV1, policy-v1.ts:47).
3) Não é preciso mudar school-access-v1.ts:64-68 nem os reparses em calendar-v1.ts:112-352, scoped-self-v2.ts:372 e term-closing-self-v1.ts:46/77: com o novo teto eles passam a aceitar o plano combinado. Valores já armazenados (≤40) continuam válidos.
4) A UI (schedule-editor-v1.tsx:57 e :182) já limita a 40; mantenha a mensagem.
5) Contrato compartilhado: registre a alteração do limite em issue de contrato própria, conforme AGENTS.md.
6) Teste de regressão em tests/student-portal/policies/access-schedule-v1.test.ts: escola com 40 ações diárias + turma com [fecha 12:00, abre 13:00] -> combineAccessPlansV1 retorna 42 eventos, accessScheduleV1.safeParse(...).success === true e, para instantes de amostra, accessOpenAtV1(combinado, t) === accessOpenAtV1(escola, t) && accessOpenAtV1(turma, t). Em admin-v1 (contracts-v1.test.ts): 'settings-set' com 41 ações -> invalid. Validar com npm run verify.

**Ganho**

Elimina falha total de acesso ao Portal para uma turma/aluno quando a escola usa muitos agendamentos; a configuração válida em cada nível deixa de produzir uma política impossível de resolver.

**Risco / cuidados da correção**

Baixo: só o teto do schema aumenta para planos derivados; a escrita continua limitada a 40 pelo comando e pela UI. Conferir se algum cliente usa accessScheduleV1 para validar entrada fora do 'settings-set' (Grep: accessScheduleV1, agendaPlanV1).

<details><summary>Notas da verificação</summary>

Verificador: Conferi o código no commit auditado (shared/, server/ e src/ não mudaram entre f0b1f6c e o HEAD). accessScheduleV1 tem .max(40) (access-schedule-v1.ts:16-18). combineAccessPlansV1 (74-90) gera uma ação para cada mudança real na união dos horários das duas origens, sem limite. enforceSchoolAccessV1 valida o plano combinado com settingsValueV1.parse (school-access-v1.ts:65-70), que usa accessScheduleV1 (policy-v1.ts:159). A função roda em toda resolução de política (policy-service-v1.ts:307). Teto real: 80 ações quando os dois níveis têm agenda própria (40+40) e 42 quando um deles cai na janela antiga (legacyAccessPlanV1, 2 eventos), então o novo teto 2*40+2 cobre os dois casos. Ações já passadas continuam contando, porque settleAccessPlanV1 só poda ao salvar. A UI limita a entrada a 40 (schedule-editor-v1.tsx:57 e :182), e nada no salvamento avisa que a combinação passa do teto. A correção também está certa num ponto que poderia escapar: settingsOverrideV1 é settingsValueV1.partial() (policy-v1.ts:222), então subir o teto afrouxaria a escrita. A correção trata isso com o superRefine do 'settings-set' (admin-v1.ts:217-236), inclusive para agendaPlanV1 (policy-v1.ts:47, 68-73 e 85). Os reparses posteriores (calendar-v1.ts:112-352) passam a aceitar o plano combinado. Severidade média é justa: o efeito é negar acesso a um nível inteiro, mas exige uma configuração perto do máximo.

</details>

---

### BUG-024 · MÉDIA · Conselho não protege o rascunho: trocar de turma, de aluno ou de ano, ou sair da página, descarta a justificativa digitada sem aviso

> **PR #1559 (Conselho, rascunho):** esta PR já remove ou corrige este trecho. Não aplicar esta correção se a #1559 for integrada. A página da #1559 não tem mais campo de justificativa, decisão, contagem ou motivo da sessão: o único comando é o botão 'Abrir reunião'. protectDrafts e o estado sessionReason também saem da página e do hook. Sem rascunho, não há o que proteger.

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/council/relational-council-page-v3.tsx:883-1037`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L883-L1037) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | resolvido/removido pela #1559 |
| Lote(s) de origem | C25 |
| Outros locais | [`src/features/gradebook/council/use-relational-council-v3.ts:205-229`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/use-relational-council-v3.ts#L205-L229)<br>[`src/shared/forms/draft-navigation-v1.ts:125-163`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L125-L163)<br>[`src/platform/gradebook-year-provider.tsx:65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-year-provider.tsx#L65)<br>[`src/platform/gradebook-workspace-shell.tsx:257-264`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L257-L264)<br>[`src/platform/navigation.tsx:141-142`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L141-L142)<br>[`src/features/gradebook/settings/assessment-names-v1.tsx:56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/assessment-names-v1.tsx#L56) |

**Evidência**

`````tsx
// relational-council-page-v3.tsx:883-884
const protectDrafts = studentDirty || sessionReason.length > 0 || confirmClose;
state.protectDrafts(protectDrafts);
// :932-937 — a troca de turma não consulta o rascunho
<CouncilClassSelect
  value={state.classId}
  disabled={state.busy.classes || state.busy.command}
  classes={state.classes}
  onChange={(value) => void state.selectClass(value)}
/>
// :1014 e :1037 — a troca de aluno também não
onSelect={() => setSelectedStudentId(student.id)}
// :1046-1047 — o painel é remontado por aluno
<StudentPanel key={selected.id} ...
// use-relational-council-v3.ts:211-213 — só o botão Voltar do celular protege, e o comentário afirma algo que não existe
// A deliberation being typed stays, as it does when another class is tapped.
if (draftProtected.current || !allowDraftNavigationV1()) return false;
// Grep: useDraftNavigationGuardV1 só é usado em student-settings-v1.tsx:949, student-bulk-v1.tsx:304 e assessment-names-v1.tsx:56; não no Conselho.
`````

**Problema**

O Conselho calcula `protectDrafts`, mas só o usa no ref do hook, ou seja, no refresh em segundo plano e no Voltar do celular. Ele não registra o guarda global `useDraftNavigationGuardV1`, de que dependem as outras saídas do Centro. Consequências: (a) escolher outra turma no Select chama selectClass (hook 220-229), que zera o workspace; o StudentPanel desmonta e o efeito das linhas 885-898 apaga `sessionReason`; a justificativa da decisão, da contagem ou da sessão (até 2.000 caracteres, digitada durante a reunião) some sem confirmação; (b) clicar outro aluno na fila remonta o StudentPanel (key={selected.id}) e perde o texto; (c) trocar o ano: gradebook-year-provider.tsx:65 pergunta `allowDraftNavigationV1()`, ninguém cancela o evento, o epoch muda e gradebook-workspace-shell.tsx:257-264 desmonta as áreas; (d) links do menu lateral (navigation.tsx:142) e recarregar ou fechar a aba também não perguntam, pois não há beforeunload. O comentário do hook (linha 211) diz que o rascunho 'fica, como quando outra turma é tocada', o que não acontece. As telas de Configurações (assessment-names-v1.tsx:56) já seguem o padrão correto.

**Correção necessária (passo a passo, linha a linha)**

1) relational-council-page-v3.tsx, imports (linhas 30-38): acrescentar
  import { DISCARD_DRAFT_PROMPT_V1, useDraftNavigationGuardV1 } from '../../../shared/forms/draft-navigation-v1';
2) Logo após a linha 884:
  useDraftNavigationGuardV1(protectDrafts);
  const keepDraft = (dirty: boolean) => dirty && !window.confirm(DISCARD_DRAFT_PROMPT_V1);
Isso bloqueia ano, abas, links e beforeunload, como nas demais telas, e liga o aviso 'Há atualizações a conferir'.
3) Linha 936, ANTES: onChange={(value) => void state.selectClass(value)}
   DEPOIS: onChange={(value) => { if (value !== state.classId && keepDraft(protectDrafts)) return; void state.selectClass(value); }}
   O Select é controlado (selectedKey vem de state.classId), então recusar mantém a turma atual na tela.
4) Linhas 1014 e 1037, ANTES: onSelect={() => setSelectedStudentId(student.id)}
   DEPOIS: onSelect={() => { if (student.id !== selected?.id && keepDraft(studentDirty)) return; setSelectedStudentId(student.id); }}
5) use-relational-council-v3.ts:211: corrigir o comentário. A condição pode ficar como está; com o guarda registrado, `allowDraftNavigationV1()` já devolve false enquanto houver rascunho.
6) Opcional, junto: a escrita em ref durante o render (linha 884, `state.protectDrafts(...)`) pode virar `useEffect(() => state.protectDrafts(protectDrafts))` ou um parâmetro do hook, como recomenda o React.
7) Testes em tests/gradebook/council-v3/relational-council-review-fixes-v3.test.ts: (a) depois de digitar em #decision-reason-<id>, `window.dispatchEvent(new Event('ecossistema-before-navigation', { cancelable: true }))` deve devolver false; (b) com `vi.spyOn(window, 'confirm').mockReturnValue(false)`, escolher outra turma não dispara POST 'workspace' e o textarea mantém o texto; com true, troca normalmente.
8) Validar com `npx vitest run tests/gradebook/council-v3/relational-council-review-fixes-v3.test.ts` e `npm run verify` no head final.

**Ganho**

Evita perder a justificativa digitada durante a reunião do Conselho e deixa o comportamento igual ao das outras telas com edição.

**Risco / cuidados da correção**

Baixo: usa o mecanismo existente. A única mudança visível é a confirmação ao trocar de turma ou aluno com texto não gravado (mensagem de perda de dados permitida pela regra #846).

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. relational-council-page-v3.tsx:883-884 calcula protectDrafts e só o grava no ref do hook. Grep confirma que useDraftNavigationGuardV1 é usado apenas em student-settings-v1.tsx:949, student-bulk-v1.tsx:304 e assessment-names-v1.tsx:56, e nunca no Conselho. Sem o guarda, allowDraftNavigationV1() devolve true: a troca de ano (gradebook-year-provider.tsx:65) e os links do menu (navigation.tsx:142) passam, e não há beforeunload. Ao trocar de turma, a linha 936 chama selectClass, que zera o workspace (use-relational-council-v3.ts:220-229). O efeito das linhas 885-898 então limpa sessionReason, e o StudentPanel, com key={selected.id} na linha 1047, desmonta e perde a justificativa digitada (textarea decision-reason/vote-reason). O comentário de use-relational-council-v3.ts:211 afirma um comportamento que não existe. Os testes atuais escolhem a turma antes de digitar, então a correção não os quebra. O Select é controlado por state.classId, logo recusar a troca mantém a turma na tela. A confirmação ao descartar rascunho é uma mensagem de perda de dados, permitida pela regra #846.

</details>

---

### BUG-025 · MÉDIA · Número de aluno repetido só na guia REC bloqueia a planilha inteira do professor, não só a turma/disciplina

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/canonical-import-v9.ts:527-565`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L527-L565) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C25 |
| Outros locais | [`shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:484-507`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-persistence-transport-v9.ts#L484-L507)<br>[`src/features/gradebook/import/use-import-batch.ts:196-207`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L196-L207)<br>[`server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts:85-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/teacher-workbook-preparation-v1.ts#L85-L98)<br>[`src/features/gradebook/import/import-diagnostics-v1.ts:484-514`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L484-L514)<br>[`src/features/gradebook/import/spreadsheet-recognizer.ts:639-651`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L639-L651) |

**Evidência**

`````ts
// canonical-import-v9.ts:408-412 — nos trimestres a duplicidade lança erro DENTRO de offer() (a oferta é segurada):
const seen = new Set<number>();
const alunos = templateStudentsV9(sheet).map((student) => {
  const numero = studentNumber(student, sheet);
  if (seen.has(numero)) throw new Error(`Número de aluno duplicado em ${sheet.name}: ${numero}.`);

// canonical-import-v9.ts:527-533 — na REC não há verificação:
const recovery = sheets.find((sheet) => sheet.stage === 'recovery') ?? null;
const recuperacao = recovery
  ? templateStudentsV9(recovery)
      .filter((student) => student.recovery !== null)
      .map((student) => {
        const numero = studentNumber(student, recovery);

// shared/gradebook-contracts/imports/import-persistence-transport-v9.ts:487-495 — o validador recusa número repetido em recuperacao:
const numbers = new Set<number>();
for (const aluno of value) {
  if (... || numbers.has(aluno[0])) return false;

// canonical-import-v9.ts:667-668 — e a recusa derruba o pacote inteiro:
if (!isGradebookImportPersistenceRequestV9(request))
  throw new Error('Pacote acadêmico canônico não passou na validação local.');
`````

**Problema**

Pela regra BN-DEC-045 (comentário em canonical-import-v9.ts:41-47), um problema que torna uma turma/disciplina ilegível, inclusive 'duplicate number', deve segurar só aquela oferta. O texto da Auditoria promete o mesmo: import-diagnostics-v1.ts:501-502 diz 'Esta turma e disciplina não foram lançadas; as demais foram.'. Nos trimestres isso funciona: term() lança o erro dentro de offer() e readableOffersV9 (linhas 606-613) captura e segura só a oferta. Na guia REC o construtor não verifica duplicidade. O reconhecedor também não remove repetidos (spreadsheet-recognizer.ts:639-651 aceita qualquer linha com nome e número). Assim, duas linhas da REC com o mesmo número em J passam pelo construtor e geram duas entradas com o mesmo numero em `recuperacao`. Na linha 667, validRecovery recusa o pacote e createGradebookCanonicalImportRequestV9 lança erro para o ARQUIVO INTEIRO. Resultado: (a) na importação manual, use-import-batch.ts:196-207 devolve kind 'blocked' com '1 problema(s) impedem lançar qualquer turma desta planilha'; (b) na sincronização automática do OneDrive, teacher-workbook-preparation-v1.ts:85-98 devolve outcome 'blocked', e nenhuma turma desse professor é atualizada até a REC ser corrigida, enquanto a Auditoria diz que 'as demais foram'. Basta um erro de digitação ou uma fórmula quebrada na coluna J da REC. O mesmo efeito de 'arquivo inteiro' ocorre com qualquer outra restrição por oferta que só o validador final verifica, por exemplo descrição de atividade com mais de 512 caracteres (transport-v9.ts:426).

**Correção necessária (passo a passo, linha a linha)**

1) canonical-import-v9.ts:527-534: verificar a duplicidade na REC do mesmo jeito que em term(), lançando o erro dentro de offer() para que readableOffersV9 segure só esta oferta. Aproveitar para tirar `heldRecovery` de dentro do laço.
ANTES:
  const recovery = sheets.find((sheet) => sheet.stage === 'recovery') ?? null;
  const recuperacao = recovery
    ? templateStudentsV9(recovery)
        .filter((student) => student.recovery !== null)
        .map((student) => {
          const numero = studentNumber(student, recovery);
          const observations = student.recovery!.resultObservations;
          const heldRecovery = holds.recoveryCells.get(recovery.name);
DEPOIS:
  const recovery = sheets.find((sheet) => sheet.stage === 'recovery') ?? null;
  const heldRecovery = recovery ? holds.recoveryCells.get(recovery.name) : undefined;
  const recoveryNumbers = new Set<number>();
  const recuperacao = recovery
    ? templateStudentsV9(recovery)
        .filter((student) => student.recovery !== null)
        .map((student) => {
          const numero = studentNumber(student, recovery);
          if (recoveryNumbers.has(numero))
            throw new Error(`Número de aluno duplicado em ${recovery.name}: ${numero}.`);
          recoveryNumbers.add(numero);
          const observations = student.recovery!.resultObservations;
(o restante do map continua igual).
2) Opcional, para fechar a classe inteira do problema: em readableOffersV9 (linhas 606-614), validar cada oferta isoladamente depois de construí-la. Isso exige exportar um validador por oferta do contrato (`validOffer` em import-persistence-transport-v9.ts:509), o que é mudança de contrato compartilhado e pede uma issue [BN][CONTRATO] própria. O passo 1 não altera contrato nenhum.
3) Teste em tests/gradebook/import/canonical-partial-hold-v1.test.ts: usar `teacher((wb) => { withSecondOffer(wb); wb.Sheets['6AREC']!.J6 = structuredClone(wb.Sheets['6AREC']!.J5); wb.Sheets['6AREC']!.K6 = { t: 's', v: 'Estudante sintético repetido' }; })` e verificar que `build()` devolve request.ofertas só com a oferta D2 e que `held` contém { kind: 'offer', sheetNames: [...'6AREC'...] } com reason contendo 'duplicado'.
4) Validar: `npx vitest run tests/gradebook/import/canonical-partial-hold-v1.test.ts`, depois `npm run verify` no head final.

**Ganho**

Um erro pontual na guia de recuperação passa a segurar só a turma/disciplina afetada, como a BN-DEC-045 determina e a Auditoria já informa. As demais turmas do professor continuam sendo lançadas, inclusive na sincronização automática do OneDrive.

**Risco / cuidados da correção**

Baixo: muda só o caminho de erro de uma oferta com REC duplicada. Ofertas válidas produzem o mesmo pacote.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no commit f0b1f6c. Em term() (canonical-import-v9.ts:408-412) um número repetido lança erro dentro de offer(), e readableOffersV9 (606-613) segura só aquela oferta. Na guia REC (527-565) não há essa verificação. O reconhecedor (spreadsheet-recognizer.ts:639-651) aceita qualquer linha com nome e número, sem tirar repetidos. Já validRecovery (import-persistence-transport-v9.ts:484-507) recusa número repetido, e a recusa na linha 667 derruba o pacote inteiro. O próprio diagnóstico da REC (import-diagnostics-v1.ts:586-589, que chama inspectDuplicateStudentNumbers) avisa que só 'Esta turma e disciplina não foram lançadas; as demais foram.', o que contradiz o que o construtor faz. Na importação manual, use-import-batch.ts:196-207 devolve 'blocked' porque há diagnóstico bloqueante. No OneDrive, teacher-workbook-preparation-v1.ts:85-98 devolve outcome 'blocked'. A correção é local, não muda contrato e repete o padrão de term(). O teste proposto funciona com o helper withSecondOffer do arquivo canonical-partial-hold-v1.test.ts: a 6AREC pertence à primeira oferta, e a oferta D2 continua sendo lançada. A severidade média é justa: a probabilidade depende de a coluna J da REC ser digitada à mão, mas quando acontece bloqueia todas as turmas do professor, inclusive na sincronização automática.

</details>

---

### BUG-026 · MÉDIA · Aluno retido em duas ofertas da mesma turma gera chaves duplicadas e a Auditoria recusa o arquivo inteiro

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-diagnostics-v1.ts:91-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L91-L122) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C26 |
| Outros locais | [`server/gradebook/application/import/unbound-students-v1.ts:25-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/unbound-students-v1.ts#L25-L35)<br>[`server/gradebook/application/import/unbound-students-v1.ts:67-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/unbound-students-v1.ts#L67-L72)<br>[`server/gradebook/onedrive-sync/server-audit-v1.ts:157-194`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/server-audit-v1.ts#L157-L194)<br>[`src/features/gradebook/import/use-import-batch.ts:808-826`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L808-L826)<br>[`server/gradebook/application/import/import-diagnostics-snapshot-v1.ts:35-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-diagnostics-snapshot-v1.ts#L35-L41)<br>[`functions/api/gradebook/import-diagnostics.ts:203-206`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts#L203-L206)<br>[`src/features/gradebook/import/import-panel.tsx:607-617`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L607-L617) |

**Evidência**

`````ts
import-diagnostics-v1.ts:91-104 `export function studentNotInRelationDiagnosticV1(classCode: string, number: number) { ... return diagnostic({ severity: 'blocking-error', code: 'student-not-in-relation', ..., classCode, studentNumber: number, fieldKind: 'student' }); }` (o mesmo em 108-122 para 'student-name-mismatch'). A chave vem de stableKey (67-81): `[value.code, value.classCode ?? '', value.subject ?? '', value.period ?? '', value.studentNumber ?? '', value.fieldKind, ...]` — sem disciplina, então duas chamadas com (7C, 2) geram a MESMA chave. O servidor emite um aviso por OFERTA: server/gradebook/application/import/unbound-students-v1.ts:25-35 `const ofertas = request.ofertas.map((offer) => { ... for (const numero of [...missing].sort(...)) warnings.push({ code: 'student-not-in-relation', classCode, number: numero });` (idem 67-72 para nome divergente, que vem de holdNameMismatchesV1 também iterando por oferta). O cliente não deduplica: use-import-batch.ts:808-826 `const unbound = (response.warnings ?? []).filter(...); await auditDiagnostics(result, [...local.diagnostics, ...unbound.map((warning) => ... studentNotInRelationDiagnosticV1(warning.classCode, warning.number))], ...)`. E o gravador recusa chaves repetidas: import-diagnostics-snapshot-v1.ts:35-41 `new Set(request.diagnostics.map((item) => item.key)).size !== request.diagnostics.length` → `throw new InvalidImportDiagnosticsSnapshotV1()` → functions/api/gradebook/import-diagnostics.ts:205-206 devolve 400.
`````

**Problema**

Uma planilha de professor pode ter duas ou mais ofertas da mesma turma (ex.: 7C ARTE e 7C CIÊNCIAS; assertNoDuplicateOfferV9 só proíbe turma+disciplina repetida). Se um aluno dessa turma não está na Relação, ou tem nome divergente (regra 14), o servidor devolve um aviso por oferta, o cliente transforma cada aviso num diagnóstico com chave idêntica e o POST de acompanhamento da Auditoria é recusado com 400 ('invalid-request'). Resultado: as notas do aluno ficam de fora do Banco (comportamento correto), mas a Auditoria NÃO registra a retenção — o snapshot anterior (sem o aluno retido) permanece — e a tela mostra apenas 'N problemas · Auditoria indisponível', sem explicar o motivo. Além disso, import-panel.tsx:607-617 (auditedProblemsV1) conta os avisos repetidos e infla o número de problemas exibido. É exatamente o fluxo que a BN-DEC-046 manda registrar na Auditoria.

**Correção necessária (passo a passo, linha a linha)**

Corrigir na origem e proteger o cliente:
1) server/gradebook/application/import/unbound-students-v1.ts:24-35 (dropUnboundStudentsV1) — deduplicar por turma+número entre ofertas. ANTES (l.24 e 33-35): `const warnings: GradebookRelationWarningV9[] = [];` ... `for (const numero of [...missing].sort((a, b) => a - b))
      warnings.push({ code: 'student-not-in-relation', classCode, number: numero });` DEPOIS: `const warnings: GradebookRelationWarningV9[] = [];
  const reported = new Set<string>();` ... `for (const numero of [...missing].sort((a, b) => a - b)) {
      const key = keyV1(classCode, numero);
      if (reported.has(key)) continue;
      reported.add(key);
      warnings.push({ code: 'student-not-in-relation', classCode, number: numero });
    }` (a remoção do aluno das alunos/recuperacao de cada oferta continua igual).
2) Mesmo arquivo, l.67-72 (holdManualNameMismatchesV1): após o `.map(...)`, deduplicar: `const warnings = [...new Map(checked.items.filter(...).map((item) => [`${item.classCode!.trim().toUpperCase()}:${item.studentNumber!}`, { code: 'student-name-mismatch', classCode: item.classCode!.trim().toUpperCase(), number: item.studentNumber! } as GradebookRelationWarningV9])).values()];`.
3) Defesa no cliente, src/features/gradebook/import/import-diagnostics-v1.ts:742 (gradebookImportDiagnosticsAuditRequestV1). ANTES: `diagnostics: diagnostics.map(({ studentName: _studentName, ...value }) => ({` DEPOIS: `diagnostics: [...new Map(diagnostics.map((item) => [item.key, item])).values()].map(({ studentName: _studentName, ...value }) => ({` — garante que nenhuma fonte (local, servidor, regras) volte a derrubar o snapshot inteiro por repetição.
4) src/features/gradebook/import/import-panel.tsx:607-614 (auditedProblemsV1): contar avisos únicos. ANTES: `relationWarningsV1(state.response).filter((warning) => AUDITED_WARNING_CODES_V1.has(warning.code)).length` DEPOIS: `new Set(relationWarningsV1(state.response).filter((warning) => AUDITED_WARNING_CODES_V1.has(warning.code)).map((warning) => `${warning.code}:${warning.classCode}:${warning.number}`)).size`.
Testes: em tests/gradebook/import/relational-v10-current-class-filter.test.ts acrescentar caso com duas ofertas da turma 7C (ex.: 'ARTE' e 'CIENCIAS') e aluno 2 ausente → `warnings` com 1 item; em tests/gradebook/import/manual-name-check-v1.test.ts caso equivalente para nome divergente; em tests/gradebook/import/import-diagnostics-v1.test.ts verificar que o pedido montado com dois `studentNotInRelationDiagnosticV1('7C', 2)` contém uma única chave. Sem migration nem mudança de contrato. Validar com `npx vitest run` desses três arquivos e, no ambiente real, importar uma planilha com duas disciplinas da mesma turma e um aluno fora da Relação: o chip deve indicar '1 problema · ver na Auditoria' e a Auditoria deve listar o aluno.

**Ganho**

A retenção de notas por aluno fora da Relação/nome divergente passa a ser registrada na Auditoria também em planilhas com várias disciplinas da mesma turma; a contagem de problemas fica correta.

**Risco / cuidados da correção**

Baixo: a deduplicação só remove avisos idênticos; a remoção dos alunos do pedido acadêmico não muda.

<details><summary>Notas da verificação</summary>

Verificador: Conferi no commit f0b1f6c e o defeito existe. O stableKey (import-diagnostics-v1.ts:67-81) não leva a disciplina. Por isso studentNotInRelationDiagnosticV1 e studentNameMismatchDiagnosticV1 (l.91-122) geram a mesma chave para o mesmo par turma+número. No servidor, dropUnboundStudentsV1 (unbound-students-v1.ts:25-35) emite um aviso por oferta, e holdManualNameMismatchesV1 (l.67-73) faz o mesmo, porque holdNameMismatchesV1 (server-audit-v1.ts:157-196) percorre as ofertas. As duas funções são chamadas em functions/api/gradebook/import-persistence.ts:166-169. No cliente, auditUnboundStudents (use-import-batch.ts:808-829) não remove repetições. O gravador recusa chaves repetidas (import-diagnostics-snapshot-v1.ts:35-41) e o endpoint devolve 400 'invalid-request' (import-diagnostics.ts:205-219). A tela então mostra 'Auditoria indisponível'. Uma mesma planilha pode ter várias disciplinas da mesma turma, porque assertNoDuplicateOfferV9 (canonical-import-v9.ts:624-638) só proíbe turma+disciplina repetida. Isso é comum em turmas de anos iniciais com professor polivalente. O caminho OneDrive não tem o problema porque põe a disciplina na chave (server-audit-v1.ts:180-183). A correção proposta remove repetições na origem, protege o cliente e acerta a contagem, sem mudar contrato. A severidade média é justa.

</details>

---

### BUG-027 · MÉDIA · Falha no catálogo do Relatório mostra ao usuário o código técnico em inglês ('forbidden', 'unauthenticated', 'network-error')

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/student-report-import-v1.tsx:222-224`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-import-v1.tsx#L222-L224) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:289`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L289)<br>[`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:362`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L362)<br>[`src/features/student-portal-admin/shared/reconciliation-client-v1.ts:36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/reconciliation-client-v1.ts#L36)<br>[`src/features/student-portal/shared/transport-v1.ts:11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shared/transport-v1.ts#L11) |

**Evidência**

`````tsx
student-report-import-v1.tsx:222-224:
      } catch (cause) {
        if (!current.signal.aborted)
          setError(cause instanceof Error ? cause.message : 'Não foi possível ler o relatório.');
:425  {error ? <p role="alert">{error}</p> : null}
reconciliation-client-v1.ts:36-40 assertAuthorizedV1 lança `new PortalClientErrorV1(status === 401 ? 'unauthenticated' : 'forbidden', status)`; :91-93 lança `new PortalClientErrorV1('network-error')`; :101 'rate-limited'; :63-65 'invalid-response'.
transport-v1.ts:12-19: `constructor(readonly state, ...) { super(state); ... }` — a mensagem do erro é o próprio código.
`````

**Problema**

O mesmo catch trata erros do leitor (mensagens em português, ex.: 'Colunas ausentes: ...') e erros do cliente de conciliação. Como PortalClientErrorV1 usa o estado como message, quando a sessão expira (401), falta permissão (403), a rede cai, há limite de taxa ou a resposta é inválida, o alerta da tela exibe literalmente 'unauthenticated', 'forbidden', 'network-error', 'rate-limited' ou 'invalid-response'. O usuário não entende o que fazer (por exemplo, entrar de novo). O mesmo padrão existe na tela de conciliação do Portal.

**Correção necessária (passo a passo, linha a linha)**

1) Em src/features/student-portal-admin/shared/reconciliation-client-v1.ts, ao lado de reconciliationMessageV1 (143-149), acrescentar:
```ts
export function reconciliationFailureMessageV1(cause: unknown, fallback: string): string {
  if (!(cause instanceof PortalClientErrorV1)) return cause instanceof Error ? cause.message : fallback;
  if (cause.state === 'unauthenticated') return 'Sessão expirada. Entre novamente.';
  if (cause.state === 'forbidden') return 'Acesso não autorizado.';
  if (cause.state === 'rate-limited') return 'Muitas tentativas. Aguarde e tente novamente.';
  return 'Consulta indisponível. Tente novamente.';
}
```
2) student-report-import-v1.tsx:224 ANTES: `setError(cause instanceof Error ? cause.message : 'Não foi possível ler o relatório.');` DEPOIS: `setError(reconciliationFailureMessageV1(cause, 'Não foi possível ler o relatório.'));` (os erros do leitor continuam aparecendo porque são Error comuns).
3) Aplicar o mesmo helper em src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:289 e :362, que hoje fazem `cause instanceof Error ? cause.message : 'Consulta indisponível.'`.
4) Teste em tests/student-identity/student-report-import-v1.test.tsx: cliente cujo request rejeita com `new PortalClientErrorV1('forbidden', 403)` → esperar o texto 'Acesso não autorizado.' e ausência de 'forbidden'; outro com 'unauthenticated'. As mensagens novas são avisos essenciais de erro/acesso (permitidos pela regra #846).

**Ganho**

Mensagens compreensíveis nos casos de sessão expirada, falta de permissão e indisponibilidade, com um único ponto de tradução para as duas telas de conciliação.

**Risco / cuidados da correção**

Baixo: só muda o texto exibido; conferir que mensagens do leitor (Error comum) continuam iguais.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no código. PortalClientErrorV1 chama super(state) (transport-v1.ts:12-19), então error.message é o próprio código. reconciliation-client-v1.ts lança 'unauthenticated'/'forbidden' (36-40), 'network-error' (91-93), 'rate-limited' (75-77 e 101) e 'invalid-response' (57-66). O catch de student-report-import-v1.tsx:222-224 mostra cause.message em <p role="alert"> (linha 425). O cliente padrão (linha 25) é criado sem onUnauthorized, então nada intercepta o 401. O mesmo padrão aparece em student-reconciliation-v1.tsx:289 e :362. Já existem mapeamentos equivalentes em outras telas (accounts-presentation-v1.tsx:55-75, frequency-panel-v2.tsx:47-60), o que confirma que o texto cru não é intencional. A severidade média é justa (bug de mensagem em caso menos comum). A correção está correta: os erros do leitor são Error comuns e continuam iguais, e as novas mensagens são avisos essenciais de erro/acesso permitidos pela regra #846.

</details>

---

### BUG-028 · MÉDIA · Visão salva do Desempenho é regravada com year:null na montagem e a seleção do aluno/oferta/professor nunca é restaurada após recarregar

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/relational-performance-page-v2.tsx:513-530`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/relational-performance-page-v2.tsx#L513-L530) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | C30 |
| Outros locais | [`src/features/gradebook/performance/use-relational-performance-v2.ts:329`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/use-relational-performance-v2.ts#L329)<br>[`src/platform/gradebook-year-provider.tsx:60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-year-provider.tsx#L60)<br>[`src/platform/gradebook-workspace-shell.tsx:409`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L409)<br>[`src/shared/ui/session-view-v1.ts:72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/session-view-v1.ts#L72) |

**Evidência**

`````tsx
513:  const [storedView] = useState(readStoredViewV2);
520:  const state = useRelationalPerformanceV2(perspective === 'notes', isActive);
522:  const viewYear = state.year;
523:  useEffect(() => {
524:    // What was picked belongs to its year: another year starts clean.
525:    if (viewYear !== null && storedView && storedView.year !== viewYear)
526:      setSelection({ studentId: null, offerId: null, teacherId: null });
527:  }, [viewYear, storedView]);
528:  useEffect(() => {
529:    writeSessionViewV1(VIEW_KEY_V2, { perspective, selection, year: viewYear });
530:  }, [perspective, selection, viewYear]);

Comparar com use-relational-performance-v2.ts:329-331:
  useEffect(() => {
    if (year !== null) writeSessionViewV1(filtersKeyV2(year), filters);
  }, [year, filters]);
`````

**Problema**

O GradebookYearProvider sempre começa com `year = null` e só depois do bootstrap aplica o ano, incrementando o `epoch`; o shell monta a página antes disso (o chunk é pré-carregado) e a remonta com `key={scopeKey}`. Na primeira montagem (year null) os efeitos rodam antes do `return <YearPendingV2/>` e a linha 529 grava `{ perspective, selection, year: null }` no sessionStorage — e, via writeSessionViewV1, também na cópia da conta (PUT /api/gradebook/view-preferences). Na remontagem com o ano real, `readStoredViewV2` lê `year: null`, a condição da linha 525 (`null !== 2026`) é verdadeira e a seleção é zerada. Resultado: o recurso documentado na linha 35 ("kept for the tab across a reload") nunca restaura aluno/oferta/professor escolhidos, em recarga ou ao voltar ao Banco vindo de outro módulo, e a perda é propagada para outros dispositivos. O hook de filtros já protege a gravação com `year !== null`; a página não.

**Correção necessária (passo a passo, linha a linha)**

1) relational-performance-page-v2.tsx:528-530 — ANTES:
   `useEffect(() => {\n    writeSessionViewV1(VIEW_KEY_V2, { perspective, selection, year: viewYear });\n  }, [perspective, selection, viewYear]);`
   DEPOIS:
   `useEffect(() => {\n    if (viewYear !== null)\n      writeSessionViewV1(VIEW_KEY_V2, { perspective, selection, year: viewYear });\n  }, [perspective, selection, viewYear]);`
2) Nenhum chamador, contrato ou migration muda (VIEW_PREFERENCE_KEY_PATTERN_V1 e o formato salvo continuam iguais). Valores já gravados com year:null na conta se corrigem na próxima escolha.
3) Teste novo (tests/gradebook/performance/…): gravar em sessionStorage `ecossistema-view-v1:gradebook-performance-view` = `{ perspective: 'students', selection: { studentId: 5, offerId: null, teacherId: null }, year: 2026 }`; renderizar a página com um provider de teste cujo ano começa null e depois vira 2026 trocando a `key` (como o shell); verificar que o sessionStorage não passa a conter `year: null` e que a seleção 5 chega ao PerformanceAnalyticsWorkspaceV6. Validar com o arquivo de teste e `npm run verify`.

**Ganho**

A restauração da visão (perspectiva + seleção) passa a funcionar em recargas e entre dispositivos, sem requisição extra.

**Risco / cuidados da correção**

Muito baixo: apenas deixa de gravar uma visão sem ano, igual ao que já faz o hook de filtros.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O GradebookYearProvider começa com `year = null` (gradebook-year-provider.tsx:25) e só aplica o ano depois do bootstrap, incrementando o `epoch` (linha 60). O shell monta as áreas sem esperar o ano (gradebook-workspace-shell.tsx:361-372). Com o chunk já carregado, `preloadedSectionV1` renderiza de forma síncrona (preloaded-section-v1.tsx:19), e isso sempre acontece quando se volta de outro módulo. Na montagem com o ano ainda null, o efeito das linhas 528-530 grava `{..., year: null}`. `writeSessionViewV1` envia essa visão também para a conta, porque a chave casa com `VIEW_PREFERENCE_KEY_PATTERN_V1`. Na remontagem, `parseViewV2` lê `year: null` e a condição da linha 525 zera a seleção. O hook de filtros já faz a guarda `year !== null` (use-relational-performance-v2.ts:329-331). A correção é mínima e correta, sem contrato ou migration.

</details>

---

### BUG-029 · MÉDIA · Falha de rede no reset do ano deixa a tela presa em 'Executando transação protegida…' (rejeição do fetch sem tratamento)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/settings/gradebook-settings-page-v1.tsx:73-134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/gradebook-settings-page-v1.tsx#L73-L134) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C30 |
| Outros locais | [`src/features/gradebook/settings/year-reset-client-v1.ts:22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/year-reset-client-v1.ts#L22) |

**Evidência**

`````tsx
75:    const ticket = ++sequence.current;
76:    setBusy('preview');
79:    const response = await requestYearResetV1({ contractVersion: 1, operation: 'preview', year });
...
103:    setBusy('execute');
105:    const response = await requestYearResetV1({
...
189:                onPress={() => void prepareReset()}
263:                  onPress={() => void executeReset()}

src/features/gradebook/settings/year-reset-client-v1.ts:22-29:
  const response = await fetch(ENDPOINT, {
    method: 'POST', ... signal,
  });   // sem try/catch
`````

**Problema**

`requestYearResetV1` (src/features/gradebook/settings/year-reset-client-v1.ts:22-29) chama `await fetch(ENDPOINT, {...})` sem try/catch. Só a leitura do JSON (linhas 31-35) converte falhas em `fallback('unavailable')`. Na página, `prepareReset` (linhas 73-90) e `executeReset` (linhas 92-134) chamam esse cliente sem try/catch/finally, e os botões o disparam com `void` (linhas 189, 213 e 263). Uma queda de rede, aba offline ou conexão cortada pelo proxy faz o `fetch` rejeitar. A promise vira unhandled rejection e `setBusy(null)` (linhas 81, 115 e 133) nunca é executado. `busy` fica 'preview' ou 'execute' até a área ser desmontada. Todos os botões ficam `isDisabled={busy !== null}`, e no execute o spinner 'Executando transação protegida…' (linhas 274-280) continua na tela sem mensagem. Como o servidor pode ter concluído a transação antes da queda, o operador não sabe se o ano foi apagado e não tem nenhuma ação disponível. O padrão do lote é diferente: no editor de nomes de avaliação, o cliente também não captura o fetch, mas o chamador trata a exceção (assessment-names-editor-v1.ts:83-87 e 144-146). A página de reset não tem esse tratamento.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/gradebook/settings/year-reset-client-v1.ts:22-29. ANTES: `const response = await fetch(ENDPOINT, {\n    method: 'POST',\n    credentials: 'same-origin',\n    cache: 'no-store',\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify(request),\n    signal,\n  });` → DEPOIS: `let response: Response;\n  try {\n    response = await fetch(ENDPOINT, {\n      method: 'POST',\n      credentials: 'same-origin',\n      cache: 'no-store',\n      headers: { 'Content-Type': 'application/json' },\n      body: JSON.stringify(request),\n      signal,\n    });\n  } catch {\n    return fallback('unavailable');\n  }`. O estado 'unavailable' já existe no contrato (shared/gradebook-contracts/settings/year-reset-contract-v1.ts:75); nada muda em shared/.
2) A página já trata 'unavailable'. Na prévia, as linhas 82-85 limpam a prévia e mostram a mensagem padrão. No execute, as linhas 114-126 mostram 'Não foi possível concluir a operação com segurança. Nenhum reset foi confirmado.' e mantêm a prévia. Se o servidor tiver concluído, a próxima tentativa recebe 'not-found' ou 'preview-changed', que já limpam a prévia (linhas 117-125). Recomendado, sem texto novo: no ramo de falha do execute (após a linha 116), quando `response.state === 'unavailable'`, chamar `void scope?.refreshYears();` para o seletor refletir o estado real do catálogo.
3) Não há outros chamadores de `requestYearResetV1` (Grep: só gradebook-settings-page-v1.tsx:79 e :105 e o teste).
4) Teste em tests/gradebook/settings/year-reset-http-ui-v1.test.ts, que já faz `vi.stubGlobal('fetch', fetchMock)` na linha 109: novo caso `fetchMock.mockRejectedValueOnce(new TypeError('offline'))` → `await requestYearResetV1({ contractVersion: 1, operation: 'preview', year: 2025 })` deve resolver `{ contractVersion: 1, state: 'unavailable' }`. Validar com `npx vitest run tests/gradebook/settings/year-reset-http-ui-v1.test.ts` e com `npm run verify` no head final.

**Ganho**

A tela nunca fica presa em operação destrutiva; o operador recebe mensagem e pode reconferir.

**Risco / cuidados da correção**

Baixo: só converte exceção de transporte em estado já previsto pelo contrato; a confirmação continua exigindo nova prévia quando os dados mudaram.

<details><summary>Notas da verificação</summary>

Verificador: O bug existe: `requestYearResetV1` (year-reset-client-v1.ts:22-29) não captura a rejeição do `fetch`, e `prepareReset`/`executeReset` não têm try/finally. A promise disparada com `void` (linhas 189/213/263) rejeita e `setBusy(null)` nunca roda. Corrigi uma afirmação falsa do problema: `assessment-names-client-v1.ts:14` também não captura a rejeição do fetch; quem a trata é o chamador (`assessment-names-editor-v1.ts:83-87` e `:144-146`, com try/catch). A correção proposta continua correta e completa: o contrato já tem o estado 'unavailable' (year-reset-contract-v1.ts:75).

</details>

---

### BUG-030 · MÉDIA · Confirmação de sucesso do reset do ano some logo após a execução (página é remontada pelo epoch)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/settings/gradebook-settings-page-v1.tsx:128-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/gradebook-settings-page-v1.tsx#L128-L133) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | C30 |
| Outros locais | [`src/platform/gradebook-year-provider.tsx:60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-year-provider.tsx#L60)<br>[`src/platform/gradebook-workspace-shell.tsx:411`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L411) |

**Evidência**

`````tsx
61: const [completed, setCompleted] = useState<{ year: number; deletedRows: number } | null>(null);
128:    setPreview(null);
131:    setCompleted({ year: response.year, deletedRows: response.deletedRows });
132:    await scope?.refreshYears();
133:    if (ticket === sequence.current) setBusy(null);

src/platform/gradebook-year-provider.tsx:60:    if (nextYear !== previous) setEpoch((value) => value + 1);
src/platform/gradebook-workspace-shell.tsx:411:                  return <SettingsPage key={scopeKey} isActive={active} />;
`````

**Problema**

Depois de um reset bem-sucedido o componente grava o resultado em estado local (`completed`) e chama `refreshYears()`. O reset remove o ano do catálogo (a própria tela avisa: "O ano sairá do seletor"), então `applyYear` escolhe outro ano (ou null), incrementa o `epoch` e o shell remonta `<SettingsPage key={scopeKey}>`. A instância nova nasce com `completed = null`: o alerta "Ano X limpo — N registros foram removidos" aparece só durante a requisição do bootstrap (ao mesmo tempo que o spinner "Executando transação protegida…", pois `busy` ainda é 'execute') e desaparece. O operador termina uma operação irreversível sem confirmação visível e a tela passa a oferecer "Conferir dados de <outro ano>", o que induz a dúvida se o reset ocorreu. Não há teste comportamental cobrindo a exibição do sucesso (year-reset-http-ui-v1.test.ts só verifica strings do fonte).

**Correção necessária (passo a passo, linha a linha)**

1) src/features/gradebook/settings/gradebook-settings-page-v1.tsx, acima do componente (após COUNT_ITEMS), guardar o último resultado na memória da visita, no mesmo padrão de `chosenYearV1` em gradebook-year-provider.tsx:17 (sem storage):
   DEPOIS: `let lastResetV1: { year: number; deletedRows: number } | null = null;`
2) Linha 61 — ANTES: `const [completed, setCompleted] = useState<{ year: number; deletedRows: number } | null>(null);` → DEPOIS: `const [completed, setCompleted] = useState(() => lastResetV1);`
3) Linha 78 (prepareReset) — ANTES: `setCompleted(null);` → DEPOIS: `lastResetV1 = null;\n    setCompleted(null);`
4) Linhas 131-132 — ANTES: `setCompleted({ year: response.year, deletedRows: response.deletedRows });\n    await scope?.refreshYears();` → DEPOIS: `lastResetV1 = { year: response.year, deletedRows: response.deletedRows };\n    setCompleted(lastResetV1);\n    setBusy(null);\n    await scope?.refreshYears();` (o `setBusy(null)` antes do refresh evita o spinner simultâneo ao alerta de sucesso; a linha 133 pode ser removida).
5) Nenhum contrato, migration ou chamador muda. Teste: em tests/gradebook/settings/, renderizar GradebookSettingsPageV1 dentro de um GradebookYearContext.Provider de teste cujo `refreshYears` troca `year` e a `key` do componente (simulando o epoch), mockar `fetch` para preview+execute 'ready' e verificar que o texto "registros foram removidos" continua visível após a remontagem. Validar com `npx vitest run tests/gradebook/settings` e `npm run verify` no head final.

**Ganho**

O operador passa a ver a confirmação de uma operação destrutiva e irreversível; elimina dúvida e tentativas repetidas.

**Risco / cuidados da correção**

Baixo: estado só de apresentação, mantido apenas na memória da aba; limpo ao iniciar nova prévia.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no código. Depois do execute, a linha 131 grava `completed` em estado local e a 132 chama `scope.refreshYears()`. O reset tira o ano do catálogo, então `applyYear` (gradebook-year-provider.tsx:52-61) escolhe outro ano ou null; como `nextYear !== previous`, o `epoch` é incrementado. O shell (gradebook-workspace-shell.tsx:411) remonta `<SettingsPage key={scopeKey}>` e a instância nova nasce com `completed = null` (linha 61). O alerta de sucesso só aparece durante a requisição do bootstrap, junto com o spinner, porque `busy` ainda é 'execute'. O único teste (year-reset-http-ui-v1.test.ts:129-135) compara strings do fonte e não verifica o comportamento. A correção é coerente: memória da visita no mesmo padrão de `chosenYearV1`, limpa em `prepareReset`, sem texto novo, contrato ou migration. Severidade média é justa para a falta de confirmação de uma operação irreversível. Ressalva: antecipar `setBusy(null)` reabilita por instantes o botão 'Conferir dados de <ano removido>' durante o refresh. O risco é pequeno; manter o `setBusy(null)` depois do refresh também funciona.

</details>

---

### BUG-031 · MÉDIA · Falha ao salvar a foto reabre o editor modal sem mostrar o motivo; em conflito, novo 'Salvar foto' repete a mesma revisão obsoleta

| Campo | Valor |
|---|---|
| Local | [`src/features/student-photos/student-photo-panel-v1.tsx:243-294`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-panel-v1.tsx#L243-L294) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C30 |
| Outros locais | [`src/features/student-photos/student-photo-editor-v1.tsx:58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-editor-v1.tsx#L58)<br>[`src/features/student-photos/student-photo-editor-v1.tsx:92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-editor-v1.tsx#L92) |

**Evidência**

`````tsx
246:      setEditing(false);
247:      setInitialPhoto(draft.portrait.blob);
258:        const command: PhotoWriteCommandV1 = {
259:          requestId: crypto.randomUUID(),
260:          expectedRevision: catalog.revision,
...
287:      } catch (error) {
288:        if (candidate !== ownedConfirmation.current) dispose(candidate);
289:        clearPhotoBytesV1(source);
290:        if (!signal.aborted) setEditing(true);
291:        throw error;

195:      setMessage(messageFor(error));
197-201: if (... error.code === 'conflict' || error.code === 'busy') setReadFailed(true);
452-456: {message ? (<p className="student-photo-panel__message"><output ...>{message}</output></p>) : null}

student-photo-editor-v1.tsx:58-62: <Modal.Backdrop isOpen isDismissable={false} ...>
student-photo-editor-v1.tsx:92: {state.error ? <p role="alert">{errorText[state.error]}</p> : null}
`````

**Problema**

Quando preview ou save falham (rede, 'unavailable', 'too-large', 'conflict', 'busy'), o catch reabre o editor (`setEditing(true)`) e `run` grava a mensagem no painel. O editor é um Modal do HeroUI (ModalOverlay em portal, não dispensável) que cobre a página e torna o restante inerte/aria-hidden: a mensagem ("A foto não foi salva…", "A foto mudou ou existe uma operação pendente…") e o botão "Tentar de novo" ficam atrás do modal, invisíveis e inacessíveis a leitor de tela. O editor só exibe erros de preparação local (`state.error`). Para o operador, o editor simplesmente reaparece sem explicação. Em 'conflict'/'busy' o `catalog` não é relido, então clicar "Salvar foto" envia de novo `expectedRevision: catalog.revision` obsoleta e recebe o mesmo 409, em laço, até o operador cancelar o modal, clicar "Tentar de novo" e escolher o arquivo outra vez. Além disso, a linha 247 troca a foto original pelo retrato já recortado/recomprimido, de modo que a nova tentativa trabalha sobre uma imagem degradada.

**Correção necessária (passo a passo, linha a linha)**

1) student-photo-panel-v1.tsx:287-291 — ANTES: `if (!signal.aborted) setEditing(true);` → DEPOIS:
   `if (!signal.aborted) {\n          const stale = error instanceof PhotoAdminClientErrorV1 && (error.code === 'conflict' || error.code === 'busy');\n          // Stale data: close so the message and "Tentar de novo" are reachable.\n          setEditing(!stale);\n          if (stale) setInitialPhoto(undefined);\n        }`
2) Para os demais erros (editor reaberto), mostrar a mensagem dentro do modal reutilizando o texto já existente: em student-photo-editor-v1.tsx acrescentar a prop opcional `failure?: string` em StudentPhotoEditorPropsV1 (linha 9-16) e renderizar em Modal.Body, junto da linha 92: `{failure && !state.error ? <p role="alert">{failure}</p> : null}`; no painel (linha 468-476) passar `failure={message || undefined}`. Nenhum texto novo é criado (regra #846).
3) Opcional, avaliar com o responsável: remover a linha 247 (`setInitialPhoto(draft.portrait.blob)`) para que a nova tentativa reabra com o arquivo original em vez do retrato recomprimido.
4) Testes em tests/student-photos/panel-retry-v1.test.tsx: (a) `spies.save` rejeitando com `new PhotoAdminClientErrorV1('conflict')` → o diálogo "Editar foto do aluno" fecha e o botão "Tentar de novo" fica acessível; (b) rejeitando com 'unavailable' → o diálogo reabre e contém "A foto não foi salva. A anterior continua valendo.". Validar com `npx vitest run tests/student-photos/panel-retry-v1.test.tsx` e `npm run verify`.

**Ganho**

O operador vê por que a foto não foi salva e não fica preso em um laço de 409 com revisão obsoleta.

**Risco / cuidados da correção**

Baixo: muda apenas o fluxo de UI após falha; o protocolo de escrita (CAS por revisão, requestId) não é alterado.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. No catch de `prepared` (linhas 287-291), `setEditing(true)` remonta o Editor, um Modal do HeroUI/React Aria em portal e não dispensável (student-photo-editor-v1.tsx:58-62). `run` grava a mensagem no painel (linha 195), que fica atrás do modal (linhas 452-456). O editor só exibe `state.error` local (linha 92). Há uma prova direta de que a mensagem deveria ser lida com o editor aberto: o texto de 'too-large' (linha 58) diz 'Escolha 600 px ou outra qualidade no editor', mas fica escondido justamente quando o editor reabre. Em conflict/busy, `catalog` não é relido e `prepared` reenvia `expectedRevision: catalog.revision` (linha 260), que já está obsoleta. A linha 247 de fato troca a fonte pelo retrato recortado e recomprimido; a correção trata isso como opcional, com razão, porque a troca pode ter sido intencional para preservar o enquadramento. A correção proposta não cria texto novo e não mexe no protocolo CAS. Severidade média é justa: 'too-large' é plausível porque o servidor recodifica com libwebp.

</details>

---

### BUG-032 · MÉDIA · 'Encerrar conta' na Conciliação fica desabilitado sem saída após falha não repetível, some sem aviso quando a leitura falha e mostra mensagens que não valem fora da ficha

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/account-close-v1.tsx:47-95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-close-v1.tsx#L47-L95) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C31 |
| Outros locais | [`src/features/student-portal-admin/accounts/accounts-values-v1.ts:159-166`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/accounts-values-v1.ts#L159-L166)<br>[`src/features/student-portal-admin/accounts/account-detail-v1.tsx:344-350`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L344-L350)<br>[`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:510-518`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L510-L518) |

**Evidência**

`````tsx
account-close-v1.tsx:47-48
  const read = useAccountsReadV1(load);
  const account = read.state.state === 'ready' ? read.state.data : null;
:54  useEffect(() => () => writer.clear(), [writer]);
:64-67
      <RecordOriginV1
        reader={reader}
        account={account}
        canWrite={canWrite && !pending && !failed}
:80-95
      {failed && (
        <div role="alert" className="pa-account-notice">
          <p>
            {failureText(
              mutation.error.state === 'conflict',
              ['unauthenticated', 'forbidden'].includes(mutation.error.state),
              mutation.retryable,
            )}
          </p>
          {mutation.retryable && (
            <Button variant="secondary" onPress={() => void writer.retry()}>
              Repetir mesma solicitação
            </Button>
          )}
        </div>
      )}

accounts-values-v1.ts:160 / :165 (textos exibidos):
  'A conta mudou. Recarregue e revise uma nova ação.'
  'A ação foi recusada. Recarregue a ficha antes de decidir novamente.'

Comparação: account-detail-v1.tsx:429-431 oferece `<Button ... onPress={refresh}>Recarregar ficha</Button>` e refresh() (344-350) chama writer.clear() + read.reload().
`````

**Problema**

Depois de uma falha NÃO repetível ao encerrar a conta (conflict porque a versão mudou, forbidden ou invalid-request), o componente mostra failureText e 'Recarregue...' (accounts-values-v1.ts:160 e :165), mas não oferece controle de recarga. O botão 'Repetir' só aparece se a falha for repetível, e writer.clear() só roda na desmontagem ou troca de accountId (linha 54). Como canWrite recebe `!failed` (linha 67), o botão 'Encerrar conta' fica desabilitado até o operador sair da linha com 'Voltar aos alunos', mesmo depois que a leitura em segundo plano já trouxe a versão nova. A mensagem manda 'Recarregue a ficha', mas na Conciliação não há ficha. Numa falha protegida, o texto diz 'Os dados desta ficha foram removidos' (accounts-values-v1.ts:162), o que é falso aqui: o cartão continua visível, porque só a ficha limpa os dados (account-detail-v1.tsx:331). O botão 'Repetir mesma solicitação' (89-93) não respeita o Retry-After: writer.retry() não faz nada em silêncio enquanto now()<retryAt (account-mutation-v1.ts:66), ao contrário da ficha (account-detail-v1.tsx:421). Por fim, se a leitura da conta falhar (read.state 'error'), account fica null, RecordOriginV1 devolve null (record-origin-v1.tsx:55-59) e a área fica vazia, sem erro nem 'Tentar novamente'.

**Correção necessária (passo a passo, linha a linha)**

Em src/features/student-portal-admin/accounts/account-close-v1.tsx:
1) Imports: `import { AccountsErrorV1 } from './accounts-presentation-v1';` e `import { useRetryReadyV1 } from '../shared/use-retry-ready-v1';`.
2) Depois da linha 57:
   `const retryReady = useRetryReadyV1(failed ? mutation.retryAt : 0);`
   `const protectedFailure = failed && ['unauthenticated', 'forbidden'].includes(mutation.error.state);`
   `const reload = () => { writer.clear(); setReview(null); read.reloadNow(); };`
3) Linhas 64-67: passar `account={protectedFailure ? null : account}`, para a tela ficar coerente com 'Os dados ... foram removidos', como na ficha. Antes do RecordOriginV1, acrescentar `{!protectedFailure && read.state.state === 'error' ? <AccountsErrorV1 error={read.state.error} canReload={read.canReload} onReload={read.reload} /> : null}`.
4) Bloco 80-95. ANTES: `{mutation.retryable && (<Button variant="secondary" onPress={() => void writer.retry()}>Repetir mesma solicitação</Button>)}`. DEPOIS: `{mutation.retryable && (<Button variant="secondary" isDisabled={!retryReady} onPress={() => void writer.retry()}>Repetir mesma solicitação</Button>)}` seguido de `{!protectedFailure && (<Button variant="secondary" isDisabled={!retryReady} onPress={reload}>Recarregar</Button>)}`. 'Recarregar' é o único texto novo e é necessário para a operação (#846).
5) Texto: em accounts-values-v1.ts:165, 'Recarregue a ficha antes de decidir novamente.' pode virar 'Recarregue antes de decidir novamente.'. Isso vale para a ficha e para a Conciliação, e nenhum teste usa essa frase (grep: só tests/student-portal/ui/accounts/student-accounts-v1.test.ts:375 cita a frase de conflito, que não muda).
6) Teste em tests/student-identity/reconciliation-account-close-v1.test.tsx, com dados sintéticos: (a) responder 'conflict' ao comando account-close, clicar 'Recarregar' e verificar que 'Encerrar conta' volta a ficar habilitado depois da nova leitura; (b) fazer accounts-read falhar e verificar o alerta com o botão de recarregar.
7) Validar com `npm run verify` e, no ambiente real, na Conciliação com uma conta sem turma.

**Ganho**

Remove um estado sem saída na Conciliação e torna visível a falha de leitura, evitando que o operador conclua erradamente que a conta não pode ser encerrada.

**Risco / cuidados da correção**

Baixo; reutiliza componentes e o mesmo padrão já usado na ficha.

<details><summary>Notas da verificação</summary>

Verificador: O beco sem saída é real. Em account-close-v1.tsx:67, `canWrite && !pending && !failed` deixa 'Encerrar conta' desabilitado enquanto `mutation.state==='error'`. writer.clear() só roda na desmontagem (linha 54). Não há botão de recarregar, e com read.state 'error' o RecordOriginV1 recebe null e não mostra nada (record-origin-v1.tsx:55-59). Há dois problemas que o achado não cita. (1) Numa falha protegida (unauthenticated ou forbidden), failureText (accounts-values-v1.ts:162) diz 'Os dados desta ficha foram removidos', mas aqui os dados continuam na tela: só a ficha (account-detail-v1.tsx:331) os remove. (2) O botão 'Repetir' (linhas 89-93) não espera retryAt. writer.retry() retorna em silêncio enquanto now()<retryAt (account-mutation-v1.ts:66), enquanto a ficha usa retryReady (account-detail-v1.tsx:421). O caminho de teste também está errado: o teste existente é tests/student-identity/reconciliation-account-close-v1.test.tsx. A severidade média segue a definição (bug em caso menos comum): existe saída por 'Voltar aos alunos', mas ela não é óbvia.

</details>

---

### BUG-033 · MÉDIA · PDF de QR da tela Alunos falha quando qualquer conta da escola muda entre os lotes de 4 alunos

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:507-521`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L507-L521) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C33, C32 |
| Outros locais | [`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:480-526`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L480-L526)<br>[`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:936-950`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L936-L950)<br>[`src/features/student-portal-admin/credentials/qr-operation-v1.ts:148-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-operation-v1.ts#L148-L160)<br>[`src/features/student-portal-admin/credentials/qr-operation-v1.ts:240-246`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-operation-v1.ts#L240-L246)<br>[`src/features/student-portal-admin/credentials/qr-operation-v1.ts:285-297`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-operation-v1.ts#L285-L297)<br>[`src/features/student-portal-admin/credentials/class-qr-v1.tsx:63-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/class-qr-v1.tsx#L63-L73)<br>[`server/student-portal/admin/common-v1.ts:17-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/common-v1.ts#L17-L23)<br>[`server/student-portal/admin/batches-v1.ts:124-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/batches-v1.ts#L124-L125)<br>[`server/student-portal/auth/auth-service-v1.ts:605-614`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/auth-service-v1.ts#L605-L614) |

**Evidência**

`````tsx
qr-batch-tools-v1.tsx:157-158
  /** Reads the current scope version again, for a later chunk that meets a conflict. */
  readScopeVersion?: (signal: AbortSignal) => Promise<number>;
qr-batch-tools-v1.tsx:226  readVersion: readScopeVersion,
qr-operation-v1.ts:155-156
  const conflict = error instanceof PortalClientErrorV1 && error.state === 'conflict';
  if (!conflict || !readVersion || !cards?.length || refreshed === captured) throw error;
qr-operation-v1.ts:291-296: o pedido é dividido em lotes de 4 contas (accountIds.slice(offset, offset + 4)).
Caminho real de produção, student-accounts-v1.tsx:507-521: <QrBatchToolsV1 key={qrClass.classId} client={client} accounts={accounts} ... onAuthorizationLost={onAuthorizationLost} /> SEM readScopeVersion.
O único chamador que passa readScopeVersion é class-qr-v1.tsx:63-73/120, um caminho que não é renderizado em produção (ver o achado sobre ClassQrV1).
O servidor compara uma versão da ESCOLA INTEIRA, common-v1.ts:18-19: SELECT (academic_counter+portal_link_counter+ COALESCE((SELECT sum(version) FROM student_portal.account WHERE academic_year=2026),0)).
O primeiro acesso de qualquer aluno incrementa account.version, auth-service-v1.ts:605-614: version: expectedVersion + 1 ... compareAndSetAccount.
`````

**Problema**

O PDF em lote é pedido em comandos sequenciais de no máximo 4 contas (qr-operation-v1.ts:291-296). Cada comando seguinte usa a versão devolvida pelo anterior (linha 190). O servidor compara essa versão com accountsScopeVersionV1 (batches-v1.ts:124-125), que soma account.version de todas as contas de 2026 (common-v1.ts:18-19). Por isso, qualquer mudança em outra turma durante os segundos da geração gera 'conflict' no 2º lote ou nos seguintes: primeiro acesso de um aluno (auth-service-v1.ts:608-614), outro operador gerando QR (batches-v1.ts:192-196), bloqueio etc. O mecanismo feito para esse caso, retryWithNewVersion (qr-operation-v1.ts:148-160), só age quando readVersion foi passado. Na tela onde os cartões são de fato gerados, AccountsQrSectionV1 (student-accounts-v1.tsx:507-521) não passa readScopeVersion ao QrBatchToolsV1, e o erro é lançado. handleFailure (qr-operation-v1.ts:240-246) marca 'conflict' como não repetível e descarta os cartões já emitidos. O operador vê 'A turma mudou. Recarregue a lista…' (qr-batch-tools-v1.tsx:16-19), embora a mudança tenha sido em outra turma. Os lotes já confirmados ficam registrados na auditoria sem PDF, e a nova tentativa os registra de novo. A falha é mais provável justamente na semana de distribuição dos cartões, quando os primeiros acessos se concentram. A cobertura existente (student-credentials-v1.test.ts:150-170) passa por ClassQrV1, que a produção não renderiza.

**Correção necessária (passo a passo, linha a linha)**

1) qr-batch-tools-v1.tsx: monte a releitura dentro do componente, com dependências primitivas.
   - Linha 10: troque `import type { PortalClientErrorV1 }` por `import { PortalClientErrorV1 }` (passa a ser usado como valor).
   - Acrescente `import type { PortalAdminReadClientV2 } from '../accounts/accounts-client-v2';`.
   - Nas props (143-159), troque `readScopeVersion?: (signal: AbortSignal) => Promise<number>;` (157-158) por `reader: PortalAdminReadClientV2;`.
   - Antes do useMemo de 218-230, acrescente:
     const readScopeVersion = useCallback(async (signal: AbortSignal) => {
       const result = await reader.query({ contractVersion: 2, operation: 'accounts-read', scope: { kind: 'class', academicYear, classId }, page: { limit: 1 } }, signal);
       if (result.state !== 'accounts-read') throw new PortalClientErrorV1('invalid-response');
       return result.scopeVersion;
     }, [reader, academicYear, classId]);
   - As dependências devem ser `reader` (estável: usePanelClientsV1 usa useMemo, portal-admin-gate-v1.tsx:87-93), `academicYear` e `classId` (números). NÃO use um objeto de escopo recriado a cada render: o useMemo de 218-230 recriaria a operação, e o efeito de 236-244 chamaria operation.clear(), abortando a geração em curso.
2) student-accounts-v1.tsx:
   - Em AccountsQrSectionV1 (480-502), acrescente `reader: PortalAdminReadClientV2` às props (o tipo já é importado no arquivo, linha 76) e passe `reader={reader}` ao QrBatchToolsV1 (507-521).
   - Na chamada de 938-949, acrescente `reader={props.reader}`.
3) class-qr-v1.tsx:64-74 e 120: apague o readScopeVersion local e passe `reader={props.reader}`. Se o achado de remoção do ClassQrV1 for aplicado antes, este passo deixa de existir.
4) Opcional, mesma PR: em qr-batch-tools-v1.tsx:18, troque 'A turma mudou.' por 'Os dados dos alunos mudaram.'. Nesse caso, atualize as expectativas /A turma mudou/ em tests/student-portal/ui/credentials/student-credentials-v1.test.ts:166 e 178 (ou nas versões migradas desses testes).
5) Teste de regressão: em tests/student-portal/ui/credentials/, renderize o caminho real (StudentAccountsV1 com escopo de turma e qrMount, ou QrBatchToolsV1 direto com mock.client e mock.reader de qrMockV1). Use count: 8 e um `write` que chama mock.setScopeVersion(756) no 2º comando, como no teste atual das linhas 150-170. Verifique expectedVersion [755, 755, 756], que o 3º comando repete os accountIds do 2º com outro idempotencyKey, e que o download acontece uma vez. Mantenha o caso 'still stops when the first chunk meets a conflict'.
6) Validação: npx vitest run no arquivo de teste novo ou alterado e npm run verify no head final. Na validação real, gere o PDF de uma turma inteira enquanto ocorre outra alteração de conta na escola.

**Ganho**

Na tela onde os cartões são gerados de verdade, o PDF deixa de falhar de forma intermitente nos períodos de ativação. Acabam as reemissões duplicadas na auditoria e a mensagem enganosa.

**Risco / cuidados da correção**

Baixo: a lógica de releitura já existe e está testada em qr-operation-v1.test.ts. O primeiro lote continua exigindo a versão revisada pelo operador (`!cards?.length` lança).

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C32** — Lote de QR por turma em produção não relê a versão quando um bloco posterior dá conflito ([`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:480-529`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L480-L529))

  Correção proposta por esse lote:

  1) student-accounts-v1.tsx, dentro de AccountsResultsV1, logo após `load` (linha 770), criar uma leitura estável da versão:
  const readQrScopeVersion = useCallback(
    async (signal: AbortSignal) => {
      const result = await props.reader.query(
        { contractVersion: 2, operation: 'accounts-read', scope: props.query.scope, page: { limit: 1 } },
        signal,
      );
      if (result.state !== 'accounts-read') throw new PortalClientErrorV1('invalid-response');
      return result.scopeVersion;
    },
    [props.reader, props.query.scope],
  );
  A versão é a da escola, então a leitura da própria lista com limit 1 basta. É a mesma função de class-qr-v1.tsx:64-74.
  2) AccountsQrSectionV1 (linhas 480-502): acrescentar a prop `readScopeVersion: (signal: AbortSignal) => Promise<number>` e repassá-la ao QrBatchToolsV1 (linhas 507-521): ANTES `onAuthorizationLost={onAuthorizationLost}\n/>` → DEPOIS `onAuthorizationLost={onAuthorizationLost}\nreadScopeVersion={readScopeVersion}\n/>`.
  3) No createPortal (linhas 938-949), passar `readScopeVersion={readQrScopeVersion}`. O useCallback é obrigatório: qr-batch-tools-v1.tsx:229 recria a operação quando readScopeVersion muda.
  4) Testes: portar o caso de tests/student-portal/ui/credentials/student-credentials-v1.test.ts:150-170 para tests/student-portal/ui/accounts/student-accounts-v1.test.ts, com accountsMockV1 em ACCOUNT_CLASS_V1, pelo menos 5 contas elegíveis e mudança de scopeVersion entre o 1º e o 2º bloco. Esperar expectedVersion [v, v, v+1] e o download feito. Manter o caso 'still stops when the first chunk meets a conflict'.
  5) Nenhum contrato ou migration muda. Validar com `npx vitest run tests/student-portal/ui/accounts/student-accounts-v1.test.ts` e, no head final, `npm run verify`.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O problema existe. A versão de escopo é a da escola inteira (common-v1.ts:17-23 soma version de todas as contas de 2026), a ativação incrementa account.version (auth-service-v1.ts:608-614) e o próprio qr-batch também incrementa (batches-v1.ts:192-196). createQrOperationV1 só relê a versão quando readVersion existe (qr-operation-v1.ts:155-156). Na produção, AccountsQrSectionV1 (student-accounts-v1.tsx:507-521) monta QrBatchToolsV1 sem readScopeVersion. O único chamador que passa a prop é ClassQrV1 (class-qr-v1.tsx:64-74 e 120), que nunca é renderizado. O teste 'repeats a later chunk once…' (student-credentials-v1.test.ts:150-170) passa por esse caminho morto. Ajustes: o ponto exato da omissão é student-accounts-v1.tsx:507-521, e o passo opcional de troca de texto quebra testes que procuram /A turma mudou/ (linhas 166 e 178). Também é preciso avisar que as dependências do useCallback têm de ser primitivas; caso contrário, o useMemo de 218-230 recria a operação e o efeito de 236-244 chama operation.clear() no meio da geração.

</details>

---

### BUG-034 · MÉDIA · A seleção de QR e de operações em massa é descartada a cada mudança de versão da escola, inclusive após o próprio lote

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:782-784`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L782-L784) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C32 |
| Outros locais | [`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:408-415`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L408-L415)<br>[`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:895-900`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L895-L900)<br>[`src/features/student-portal-admin/credentials/qr-batch-tools-v1.tsx:261-279`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-batch-tools-v1.tsx#L261-L279)<br>[`src/features/student-portal-admin/credentials/class-qr-v1.tsx:80-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/class-qr-v1.tsx#L80-L83)<br>[`server/student-portal/admin/batches-v1.ts:193`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/batches-v1.ts#L193) |

**Evidência**

`````tsx
student-accounts-v1.tsx:782-784:
// A row hidden by a filter never stays selected for a QR or bulk operation.
const selectionOwner = (current?.scopeVersion ?? '') + '|' + narrowed;
const [selectedQr, setSelectedQr] = useOwnedSelectionV1(selectionOwner);
useOwnedSelectionV1 (linhas 408-415) zera as chaves sempre que o dono muda.
scopeVersion = soma das versões de todas as contas da escola (server/student-portal/admin/common-v1.ts:18-19, devolvida em queries-v2.ts:98-113).
Linhas 896-899: `const onQrCommitted = () => { ...; read.reloadNow(); };`
qr-batch-tools-v1.tsx:264-279: `const wholeList = selected.size === 0 && !hasMore;` ... `const readyForSelection = state.state === 'ready' && capture.current.selectionKey === selectionKey;`
Intenção documentada no componente equivalente, class-qr-v1.tsx:80-82: "The scope version counts every account of the school, so a live refresh keeps the ticks".
`````

**Problema**

student-accounts-v1.tsx:782-784:
// A row hidden by a filter never stays selected for a QR or bulk operation.
const selectionOwner = (current?.scopeVersion ?? '') + '|' + narrowed;
const [selectedQr, setSelectedQr] = useOwnedSelectionV1(selectionOwner);
O comentário justifica descartar a seleção só quando um filtro esconde a linha. Mas o dono também inclui current.scopeVersion, que soma os contadores acadêmicos e as versões de todas as contas de 2026 (server/student-portal/admin/common-v1.ts:17-23). useOwnedSelectionV1 (linhas 408-415) zera as marcações sempre que o dono muda.
Consequências:
(1) A lista é relida ao vivo (LIVE_REFRESH_INTERVAL_V1 = 30 s em src/shared/live-data/live-refresh-v1.ts:3, além de cada notifyLiveChangeV1). Qualquer gravação em outra conta da escola, como um aluno que ativa o primeiro acesso (auth-service-v1.ts:608-615) ou outro operador que grava algo, muda o scopeVersion e apaga a seleção que o operador está montando na turma.
(2) Quando o lote de QR emite credenciais novas, batches-v1.ts:192-195 incrementa a versão das contas. onQrCommitted (linhas 896-900) relê a lista, a seleção é zerada e QrBatchToolsV1 passa a 'Lista inteira · N' (qr-batch-tools-v1.tsx:264-268). O selectionKey muda (270-277), 'Baixar PDF pronto' vira 'Baixar PDF', e um novo clique gera e emite QR para a turma inteira, não para os alunos escolhidos. Isso contradiz o comentário da linha 895 ('its tools stay mounted with the PDF ready') e a intenção registrada em class-qr-v1.tsx:80-83 ('a live refresh keeps the ticks'). Reimpressões sem credencial nova não mudam a versão e não disparam o efeito (2).

**Correção necessária (passo a passo, linha a linha)**

1) student-accounts-v1.tsx:782-784. ANTES:
// A row hidden by a filter never stays selected for a QR or bulk operation.
const selectionOwner = (current?.scopeVersion ?? '') + '|' + narrowed;
const [selectedQr, setSelectedQr] = useOwnedSelectionV1(selectionOwner);
DEPOIS:
// A row hidden by a filter never stays selected; a live re-read keeps the ticks, a lost list drops them.
const selectionOwner = (current ? 'lista|' : 'sem-lista|') + narrowed;
const [ticked, setSelectedQr] = useOwnedSelectionV1(selectionOwner);
O prefixo garante que a perda de autorização (current = null na linha 781), o erro de leitura e o 'reload' manual (read.clear() na linha 929) continuem descartando as marcações, que assim não voltam quando a lista reaparece.
2) Logo após eligibleQr (linhas 868-874), derivar a seleção efetiva como em class-qr-v1.tsx:83:
const selectedQr = useMemo(
  () => new Set([...ticked].filter((id) => eligibleQr.has(id))),
  [ticked, eligibleQr],
);
Uma conta que perdeu a elegibilidade sai da seleção sem zerar as demais.
3) Os usos de selectedQr seguem iguais: linha 943 (QR), 963 (StudentBulkV1) e 1009 (selectedKeys). onSelectionChange (1012) continua chamando setSelectedQr(qrSelectionV1(keys, eligibleQr)).
4) Testes em tests/student-portal/ui/accounts/student-accounts-v1.test.ts, usando a opção `query` de accountsMockV1 para variar o scopeVersion (o padrão é fixo em 4, fixtures-v1.ts:70):
(a) marcar uma conta em ACCOUNT_CLASS_V1, responder à próxima leitura com outro scopeVersion, disparar act(() => notifyLiveChangeV1('portal')) e avançar os timers; esperar que '1 selecionados' permaneça;
(b) com a opção `write` respondendo ao qr-batch com cards e version+1, gerar o PDF da seleção e esperar 'Baixar PDF pronto' depois da releitura;
(c) provocar perda de autorização (leitura 403) e depois 'reload'; esperar 'Lista inteira · N' e nenhuma caixa marcada.
Os testes atuais de busca, filtro e troca de turma (linhas 138-158, 525-575) precisam continuar passando: `narrowed` muda nesses casos.
5) Nenhum contrato, migration ou CSP muda. Validar com `npx vitest run tests/student-portal/ui/accounts/student-accounts-v1.test.ts tests/student-portal/ui/accounts/student-bulk-v1.test.tsx` e `npm run verify` no head final.

**Ganho**

As marcações sobrevivem às atualizações ao vivo, e o PDF pronto continua disponível depois do lote. Elimina a armadilha de gerar o lote da turma inteira sem querer.

**Risco / cuidados da correção**

Baixo. A segurança não depende da seleção: o servidor confere scopeVersion no qr-batch e a versão de cada conta no bulk. Revise apenas se alguém conta com a seleção ser zerada após operações em massa (a confirmação digitada continua obrigatória).

<details><summary>Notas da verificação</summary>

Verificador: O problema existe: o dono da seleção inclui o scopeVersion da escola (linha 783), e useOwnedSelectionV1 zera as marcações sempre que o dono muda (408-415). A lista é relida ao vivo a cada ~30 s (live-refresh-v1.ts:3) e depois de cada lote de QR (896-900). Ressalva factual: o lote só incrementa a versão quando cria credencial nova (batches-v1.ts:192-195 com created.length); reimpressões não a alteram. A correção proposta tem uma regressão. Com o dono reduzido a `narrowed`, perder a autorização (current = null) só esconde as marcações via eligibleQr vazio, mas as mantém no estado. Depois do 'reload' (923-931), que limpa o erro de autorização e relê a lista, as marcações antigas voltariam. O código atual as descarta porque o dono muda quando current vira null. Ajustei o dono para depender também da presença da lista.

</details>

---

### BUG-035 · MÉDIA · Validade da prévia em massa comparada com o relógio local: relógio adiantado bloqueia as operações e relógio atrasado envia fora do prazo

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/student-bulk-controller-v1.ts:35-55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-bulk-controller-v1.ts#L35-L55) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C32 |
| Outros locais | [`src/features/student-portal-admin/accounts/student-bulk-controller-v1.ts:150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-bulk-controller-v1.ts#L150)<br>[`src/features/student-portal-admin/accounts/student-bulk-controller-v1.ts:196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-bulk-controller-v1.ts#L196)<br>[`src/features/student-portal-admin/accounts/student-bulk-controller-v1.ts:216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-bulk-controller-v1.ts#L216)<br>[`server/student-portal/admin/bulk-v1.ts:25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/bulk-v1.ts#L25)<br>[`server/student-portal/admin/bulk-v1.ts:114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/bulk-v1.ts#L114)<br>[`src/features/student-portal-admin/audit/audit-detail-v1.ts:131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/audit/audit-detail-v1.ts#L131) |

**Evidência**

`````ts
student-bulk-controller-v1.ts:46-53:
if (
  response.scopeVersion !== base.scopeVersion ||
  ...
  response.expiresAt !== base.expiresAt ||
  Date.parse(response.expiresAt) <= Date.now()
)
  throw new PortalClientErrorV1('conflict');
linha 150: `expiresAt = Date.parse(first.expiresAt);`
linha 196: `if (!unconfirmed && Date.now() >= expiresAt) {`
linha 216: `const resumable = Date.now() >= expiresAt ? ['unknown'] : ['pending', 'unknown'];`
No servidor, server/student-portal/admin/bulk-v1.ts:25 `const TTL = 300_000;` e linha 215 `expiresAt: new Date(expires).toISOString()` (relógio do servidor).
`````

**Problema**

student-bulk-controller-v1.ts:46-53:
if (
  response.scopeVersion !== base.scopeVersion ||
  ...
  response.expiresAt !== base.expiresAt ||
  Date.parse(response.expiresAt) <= Date.now()
)
  throw new PortalClientErrorV1('conflict');
linha 150: `expiresAt = Date.parse(first.expiresAt);`
linha 196: `if (!unconfirmed && Date.now() >= expiresAt) {`
linha 216: `const resumable = Date.now() >= expiresAt ? ['unknown'] : ['pending', 'unknown'];`
No servidor, server/student-portal/admin/bulk-v1.ts:25 `const TTL = 300_000;`, com created = authNowV1(tx) (relógio do banco) e `expiresAt: new Date(expires).toISOString()` (linha 215).
O prazo da prévia vale 5 minutos no relógio do SERVIDOR, mas o cliente compara esse instante absoluto com o relógio da máquina do operador. Com o relógio local adiantado em 5 minutos ou mais, toda prévia chega 'expirada' e é recusada como 'conflict' (mensagem de conflito, embora nada tenha mudado). Com 1 a 4 minutos de adiantamento, a janela encolhe e a execução para de enviar os pendentes ('expired') enquanto o servidor ainda aceitaria. Com o relógio atrasado, o cliente continua enviando depois do prazo real e os itens voltam como falha. O próprio módulo de auditoria já evita depender do relógio local (audit-detail-v1.ts:131 usa o observedAt do servidor mais um relógio monotônico).

**Correção necessária (passo a passo, linha a linha)**

1) student-bulk-controller-v1.ts, em preview(), logo antes do `do {` (linha 134): `const requestedAt = Date.now();`.
2) checkPreviewPageV1 (linhas 46-53): remover `|| Date.parse(response.expiresAt) <= Date.now()` da condição. As comparações de consistência entre páginas (scopeVersion, totalCount, createdAt, expiresAt) continuam.
3) Linha 150. ANTES:
expiresAt = Date.parse(first.expiresAt);
DEPOIS:
const ttl = Date.parse(first.expiresAt) - Date.parse(first.createdAt);
if (!(ttl > 0)) throw new PortalClientErrorV1('invalid-response');
// Relative deadline: requestedAt precedes the server's createdAt, so it never passes the server's.
expiresAt = requestedAt + ttl;
if (Date.now() >= expiresAt) throw new PortalClientErrorV1('conflict');
As linhas 196 e 216 continuam iguais, agora comparando com um prazo relativo.
4) Testes em tests/student-portal/ui/accounts/student-bulk-v1.test.tsx:
(a) Nos três casos de expiração (linhas 259-312), gerar os instantes DENTRO do handler da prévia, para que fiquem depois de requestedAt. Exemplo: `const at = Date.now(); expiresAt = new Date(at + 300_000).toISOString(); return opJsonV1(preview([1, 2], 2, { createdAt: new Date(at).toISOString(), expiresAt }));`. Manter `vi.spyOn(Date, 'now').mockReturnValue(Date.parse(expiresAt) + 1)`. Sem createdAt atual, o createdAt fixo do fixture ('2026-09-22T12:00:00Z', linha 36) daria um TTL de meses e os casos não expirariam.
(b) Novo caso de relógio local adiantado: responder com createdAt = agora − 10 min e expiresAt = agora − 5 min; esperar phase 'review' e que run() envie as gravações.
(c) Novo caso de relógio local atrasado: createdAt = agora + 10 min e expiresAt = agora + 15 min; com Date.now simulado em requestedAt + 300_001, run() deve terminar em 'expired' sem enviar.
Os demais casos usam o fixture padrão (TTL enorme até 2099) e seguem válidos.
5) Contrato sem mudança: bulkPreviewResponseV1 já traz createdAt e expiresAt (shared/student-portal-contracts/bulk-v1.ts:57-58). O servidor continua validando prova e prazo. Validar com `npx vitest run tests/student-portal/ui/accounts/student-bulk-v1.test.tsx tests/student-portal/ui/accounts/student-accounts-v1.test.ts` e `npm run verify` no head final.

**Ganho**

As operações em massa deixam de depender do acerto do relógio do computador da secretaria. Somem as recusas e paradas falsas, e não há mais envio fora do prazo.

**Risco / cuidados da correção**

Baixo. O servidor continua validando a prova e o prazo; o cliente só deixa de usar uma hora absoluta de outra máquina.

<details><summary>Notas da verificação</summary>

Verificador: O defeito é real. O servidor fixa TTL = 300_000 com o relógio dele (bulk-v1.ts:25, 112-114, 214-215). O cliente compara o instante absoluto com o próprio Date.now() em checkPreviewPageV1 (linha 51) e nas linhas 150, 196 e 216. O contrato já traz createdAt e expiresAt. A lógica da correção (prazo relativo a partir de requestedAt) está certa e é conservadora. As instruções de teste, porém, quebrariam os casos existentes. O fixture `preview` de tests/student-portal/ui/accounts/student-bulk-v1.test.tsx:27-40 fixa createdAt '2026-09-22T12:00:00Z'. Os três casos de expiração (259-312) sobrescrevem só expiresAt = agora + 300 s, o que daria um TTL de cerca de 2 meses no cálculo novo, e eles deixariam de expirar. Além disso, se createdAt/expiresAt forem calculados antes da chamada, requestedAt fica alguns ms depois e `Date.parse(expiresAt) + 1` não ultrapassa o prazo local. Os instantes precisam ser gerados dentro do handler da prévia. Corrigi esses passos.

</details>

---

### BUG-036 · MÉDIA · Trocar de turma ou buscar durante uma decisão da Conciliação aborta a gravação em andamento

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:398-416`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L398-L416) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C32 |
| Outros locais | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:238`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L238)<br>[`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:297-325`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L297-L325)<br>[`src/features/student-portal-admin/reconciliation-surface-v1.tsx:59-65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/reconciliation-surface-v1.tsx#L59-L65)<br>[`src/features/student-portal-admin/shared/reconciliation-client-v1.ts:106-121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/reconciliation-client-v1.ts#L106-L121) |

**Evidência**

`````tsx
student-reconciliation-v1.tsx:405: `const result = await client.request(request, active.current?.signal);`
linhas 409-414:
} catch {
  if (!active.current?.signal.aborted) {
    setFocusFeedback(true);
    setError('Resposta não confirmada. Tente novamente.');
  }
} finally {
  if (!active.current?.signal.aborted) setBusy(false);
}
`active` é o controlador da LISTA, recriado no efeito das linhas 297-325 (`active.current = controller;` ... `return () => { controller.abort(); ... }`), que depende de `load`. `load` depende de `[client, classId, query]` (linha 295).
reconciliation-surface-v1.tsx:63-65: `onChange={(id) => { if (allowDraftNavigationV1()) setClassId(id); }}`. StudentReconciliationV1 não registra useDraftNavigationGuardV1, e o SearchField (linhas 592-603) nunca fica desabilitado.
`````

**Problema**

student-reconciliation-v1.tsx:405: `const result = await client.request(request, active.current?.signal);`, com o catch e o finally das linhas 408-415 conferindo `active.current?.signal.aborted`.
`active` é o controlador da LISTA, recriado no efeito das linhas 297-325 (`active.current = controller;` ... `return () => { controller.abort(); ... }`), que depende de `load`. `load` depende de `[client, classId, query]` (linha 295), e `query` muda 250 ms depois de cada termo digitado (linhas 243-246). A aba de turma (reconciliation-surface-v1.tsx:63-65) só consulta allowDraftNavigationV1(), e StudentReconciliationV1 não registra nenhum guard. O SearchField (592-603) nunca fica desabilitado.
Toda gravação (vincular, rejeitar, separar, liberar, ligar turma, fonte do nome, excluir aluno) usa o mesmo AbortSignal da leitura da lista. Se, com a requisição em voo, o operador digita na busca ou troca a turma, o cleanup do efeito aborta o controlador antigo e a gravação é cancelada no cliente (o servidor pode já tê-la aplicado). O catch confere `active.current`, que já é o controlador novo, não abortado. Por isso a tela mostra 'Resposta não confirmada. Tente novamente.', mantém mutationRetry e trava os controles (`locked = busy || Boolean(mutationRetry)`, linha 242) até o operador repetir. O mesmo efeito também fecha a ficha aberta (setDetail/setSelected null, linhas 303-304). A repetição usa a mesma idempotencyKey e não duplica a gravação, mas o operador vê um erro falso e precisa repetir sem contexto.

**Correção necessária (passo a passo, linha a linha)**

1) student-reconciliation-v1.tsx, perto das linhas 238-242, criar um controlador próprio para gravações, abortado apenas ao desmontar:
const mutationAbort = useRef<AbortController | null>(null);
useEffect(() => {
  const controller = new AbortController();
  mutationAbort.current = controller;
  return () => controller.abort();
}, []);
(Em StrictMode o primeiro controlador é abortado e o segundo fica em vigor, como hoje.)
2) mutate (linhas 398-416). ANTES:
const result = await client.request(request, active.current?.signal);
...
} catch {
  if (!active.current?.signal.aborted) {
...
} finally {
  if (!active.current?.signal.aborted) setBusy(false);
}
DEPOIS:
const signal = mutationAbort.current?.signal;
const result = await client.request(request, signal);
...
} catch {
  if (!signal?.aborted) {
    setFocusFeedback(true);
    setError('Resposta não confirmada. Tente novamente.');
  }
} finally {
  if (!signal?.aborted) setBusy(false);
}
3) NÃO usar useDraftNavigationGuardV1(locked): o cliente chama notifyLiveChangeV1 no 'committed' (reconciliation-client-v1.ts:121-124) enquanto locked ainda é true, e isso exibe o aviso global 'Há atualizações a conferir…' (draft-navigation-v1.ts:18-29, 130-135; App.tsx:599) e liga o beforeunload. NÃO usar `isDisabled={locked}` na busca: busy também é ligado por cada leitura da lista (linha 256) e desabilitaria o campo durante a digitação. Se quiser evitar que a ficha feche durante a gravação, use somente `isDisabled={Boolean(mutationRetry)}` no SearchField (linha 592). mutationRetry só existe durante a gravação ou à espera de repetição.
4) Teste em tests/student-identity/reconciliation-ui-v1.test.tsx: no handler do cliente, responder a uma mutação (ex.: 'name-source') com uma promise controlada e guardar o signal recebido; digitar na busca e avançar 250 ms; verificar que o signal guardado não foi abortado; resolver com 'committed' e verificar que não aparece 'Resposta não confirmada' e que a lista é relida. Os casos existentes devem continuar passando.
5) Nenhum contrato, migration ou CSP muda. Validar com `npx vitest run tests/student-identity/reconciliation-ui-v1.test.tsx tests/student-identity/reconciliation-remove-ui-v1.test.tsx tests/student-identity/reconciliation-pending-ui-v1.test.tsx` e `npm run verify` no head final.

**Ganho**

Decisões de conciliação não são canceladas por ações paralelas na mesma tela. Evita falsos 'Resposta não confirmada', travamentos e repetições na turma errada.

**Risco / cuidados da correção**

Baixo. A chave de idempotência continua a mesma (reconciliationMutationV1 gera idempotencyKey por requisição), e o abort no desmonte é mantido.

<details><summary>Notas da verificação</summary>

Verificador: O defeito é real. mutate (398-416) usa active.current?.signal, o controlador da lista. O efeito das linhas 297-325 depende de load, que depende de [client, classId, query]. Digitar na busca (debounce de 250 ms) ou trocar a turma (reconciliation-surface-v1.tsx:63-65; o componente não tem key e nenhum guard bloqueia allowDraftNavigationV1) aborta a gravação em voo. O catch confere o controlador novo, exibe 'Resposta não confirmada' e mantém mutationRetry/locked. Nuance: a repetição reenvia o mesmo objeto de requisição com a mesma idempotencyKey (reconciliationMutationV1 em reconciliation-client-v1.ts:134-142), então não há gravação duplicada, apenas falso erro, controles travados e a ficha fechada. Dois pontos da correção proposta estão errados. (a) useDraftNavigationGuardV1(locked) assina subscribeLiveChangesV1 (draft-navigation-v1.ts:125-135), e o próprio cliente chama notifyLiveChangeV1 ao receber 'committed' (reconciliation-client-v1.ts:121-124) enquanto locked ainda é true. Isso registra um token pendente e faz o DraftUpdatesNoticeV1 de App.tsx:599 anunciar 'Há atualizações a conferir. Sua edição foi preservada…' sem existir edição, além de ligar o aviso de beforeunload. (b) `<SearchField isDisabled={locked}>` desabilitaria a busca a cada leitura da lista, porque load() faz setBusy(true) (linha 256), inclusive na leitura disparada pela digitação: o campo perderia o foco no meio da digitação. A correção mínima é o controlador próprio para gravações.

</details>

---

### BUG-037 · MÉDIA · Notas publicadas (Auditoria) e modal de publicação descrevem regras de divulgação legadas que o servidor ignora no modo agenda

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/publication/student-publication-v1.tsx:177-254`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L177-L254) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/publication/student-publication-v1.tsx:48-60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L48-L60)<br>[`src/features/student-portal-admin/publication/student-publication-v1.tsx:488-491`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L488-L491)<br>[`src/features/student-portal-admin/publication/student-publication-v1.tsx:548-555`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L548-L555)<br>[`src/features/student-portal-admin/publication/publication-values-v1.ts:100-123`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/publication-values-v1.ts#L100-L123)<br>[`src/features/student-portal-admin/audit/audit-workspace-v1.tsx:24-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/audit/audit-workspace-v1.tsx#L24-L30)<br>[`server/student-portal/policies/calendar-v1.ts:188-193`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/calendar-v1.ts#L188-L193)<br>[`server/student-portal/policies/calendar-v1.ts:324-330`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/calendar-v1.ts#L324-L330)<br>[`tests/student-portal/ui/publication/publication-values-v1.test.ts:7-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/publication/publication-values-v1.test.ts#L7-L32) |

**Evidência**

`````tsx
student-publication-v1.tsx:177-178
  const disclosure = disclosureAtV1(data.settings, item.period);
  const restriction = publicationRestrictionV1(data.settings, item.period);
:245-253
  <dt>Liberar a partir de</dt><dd>{releaseText(restriction, disclosure)}</dd>
  <dt>Regra de exibição</dt><dd>{ruleText(restriction)}</dd>
publication-values-v1.ts:103 `if (disclosure.mode === 'agenda') return null;` e :118 `if (disclosure.mode === 'agenda') return null;` → releaseText(null,null) = 'Sem data definida' (l.54) e ruleText(null) = 'Incluído' (l.59).
student-publication-v1.tsx:549-555
  <dt>Divulgação de resultado final</dt><dd>{data.settings.value.showFinalResult ? 'Ligada' : 'Desligada'}</dd>
  <dt>Resultado final a partir de</dt><dd>{dateLabel(data.settings.value.calendar.finalDisclosureAt)}</dd>
:488-491 (modal, usado também na aba Notas): 'Datas futuras adiam a exibição. Sem data definida, a publicação manual libera as notas conforme as permissões de acesso.'
Servidor: server/student-portal/policies/calendar-v1.ts:188-193 (modo agenda: 'only the period's own switch and schedule decide', ignora allowedPeriods e datas) e :324-330 (finalAgenda substitui showFinalResult e finalDisclosureAt).
A aba Notas sempre grava modo agenda: grades-agenda-v1.ts:101-111 (`disclosure: { mode: 'agenda', ... }`) e :98 (`finalAgenda`).
`````

**Problema**

Assim que alguém usa a aba Notas (chave ou agendamento de qualquer período), o calendário passa para disclosure.mode='agenda' (e finalAgenda para o Resultado anual). A partir daí o servidor decide a exibição só pela agenda de cada período. Porém a tela Auditoria › Notas publicadas (StudentPublicationV1 não incorporado, chamado por audit-workspace-v1.tsx:24-30) continua lendo os campos legados: todo período aparece como 'Liberar a partir de: Sem data definida' e 'Regra de exibição: Incluído', mesmo que a agenda o mantenha oculto; e o cartão 'Exibição no Portal' mostra 'Divulgação de resultado final Ligada/Desligada' e a data finalDisclosureAt, que o servidor já não usa quando há finalAgenda. Além disso, o modal de confirmação (mostrado na aba Notas, o fluxo real de publicação) afirma que 'sem data definida, a publicação manual libera as notas', o que é falso no modo agenda: um período com a chave desligada e sem 'Mostrar' continua oculto após publicar. O administrador recebe informação incorreta sobre o que os alunos veem, podendo publicar achando que as notas aparecerão (ou auditar achando que estão liberadas).

**Correção necessária (passo a passo, linha a linha)**

1) student-publication-v1.tsx: no ramo não incorporado de PublicationPeriodV1 (l.234-266) trocar o <dl> legado pelo núcleo único de exibição já usado na aba Notas:
   ANTES (l.245-254): <dl className="pa-publication-details">…Liberar a partir de…Regra de exibição…</dl>
   DEPOIS: <GradeStatusChipV1 settings={data.settings} period={item.period} state={item.state} partial={publicationPartialV1(item)} />
   (import { GradeStatusChipV1 } from '../settings/grades-tab-v1'; não há ciclo de import: grades-tab-v1 não importa publication).
2) Remover l.50-60 (type RestrictionV1, releaseText, ruleText), as linhas 177-178 e os imports disclosureAtV1/publicationRestrictionV1 (l.21-22). Em publication-values-v1.ts remover disclosureAtV1 e publicationRestrictionV1 (l.100-123) e os casos correspondentes em tests/student-portal/ui/publication/publication-values-v1.test.ts (imports l.7-8 e asserções l.23-32 e l.113-125). Grep confirma que não há outros consumidores.
3) PublicationPolicyV1 (l.548-555): substituir as duas linhas de resultado final por uma linha 'Resultado anual' derivada de gradePlanOfV1(data.settings.value, 'final') (grades-agenda-v1.ts:60-71) com accessOpenAtV1/nextAccessChangeV1 e scheduleWhenV1 (ex.: 'Visível agora' / 'Aparece em …' / 'Oculto'), reaproveitando a mesma lógica do GradeStatusChipV1 em vez de reler showFinalResult/finalDisclosureAt.
4) Modal (l.488-491): trocar o parágrafo por texto coerente com a agenda, ex.: 'A exibição para os alunos segue “Mostrar para os alunos” deste período.' — ou removê-lo (regra #846), já que a aba Notas mostra o estado ao lado.
5) Validar: teste de componente com settings em modo agenda (T1 {enabled:false, schedule:[]}, finalAgenda {enabled:true, schedule:[]}, showFinalResult:false) renderizando StudentPublicationV1 sem embedded: esperar 'Oculto para os alunos' em T1 e resultado anual visível; rodar tests/student-portal/ui/publication/*.test.ts e npm run verify.

**Ganho**

O administrador vê, na auditoria e na confirmação de publicação, exatamente a regra que o servidor aplica; elimina duas funções legadas e seus testes, mantendo uma única regra de exibição no cliente.

**Risco / cuidados da correção**

Baixo: nenhuma asserção de teste usa os textos legados (grep sem ocorrências); muda apenas apresentação. A tela de auditoria passa a carregar o módulo grades-tab-v1 (pequeno aumento do chunk).

<details><summary>Notas da verificação</summary>

Verificador: Conferido no commit atual (HEAD 3eead67, sem diferença em relação a f0b1f6c nesses caminhos). A aba Notas grava `disclosure.mode: 'agenda'` (grades-agenda-v1.ts:96-112) e `finalAgenda` (l.98). No modo agenda, `disclosureAtV1` e `publicationRestrictionV1` devolvem null (publication-values-v1.ts:103 e :118). Com isso, a tela Auditoria › Notas publicadas (PersonalizedPublicationV1 sem `embedded`, audit-workspace-v1.tsx:24-30 → student-publication-v1.tsx:234-266) mostra sempre 'Sem data definida' e 'Incluído'. O servidor, por sua vez, decide só pela agenda de cada período (calendar-v1.ts:188-193), e `finalAgenda` substitui `showFinalResult`/`finalDisclosureAt` (calendar-v1.ts:324-331), campos que PublicationPolicyV1 ainda exibe (l.548-555). O texto do modal (l.488-491) é falso no modo agenda: publicar não mostra o período enquanto a chave 'Mostrar' estiver desligada. A correção é segura. `GradeStatusChipV1` (grades-tab-v1.tsx:58-105) já trata os modos legado e agenda via `gradePlanOfV1`, e grades-tab-v1 não importa nada de publication, então não cria ciclo. Os únicos consumidores das duas funções legadas são o componente e publication-values-v1.test.ts (l.7-8, 19-32, 111-126). Nenhum teste procura os textos legados. A severidade média é justa: é informação errada sobre o que o aluno vê, num fluxo comum (o modo agenda passa a valer assim que a aba Notas é usada).

</details>

---

### BUG-038 · MÉDIA · Entrada no Portal: agendamento já ocorrido com a página aberta continua nas linhas e impede salvar

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/access-plan-v1.tsx:253-292`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/access-plan-v1.tsx#L253-L292) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C34 |
| Outros locais | [`src/features/student-portal-admin/settings/grades-tab-v1.tsx:144-166`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/grades-tab-v1.tsx#L144-L166)<br>[`src/features/student-portal-admin/settings/grades-tab-v1.tsx:196-212`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/grades-tab-v1.tsx#L196-L212)<br>[`src/features/student-portal-admin/settings/schedule-editor-v1.tsx:46-59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/schedule-editor-v1.tsx#L46-L59) |

**Evidência**

`````tsx
access-plan-v1.tsx:253-260
  const now = useScheduleClockV1();
  ...
  const saved = useMemo(() => settleAccessPlanV1(plan, Date.now()), [plan]);
  const sourceRows = useMemo(() => scheduleRowsOfV1(saved.schedule), [saved]);
  const [rows, setRows] = useState(sourceRows);
:284-288
  const schedule = parseScheduleRowsV1(rows, Date.now());
  ...submit(accessOpenAtV1(plan, Date.now()), schedule);
schedule-editor-v1.tsx:51 `if (Date.parse(at) <= now) throw new Error('Cada agendamento precisa estar no futuro.');`
Comparação — grades-tab-v1.tsx:145-150 já trata o caso:
  const happened = plan.schedule.filter((event) => Date.parse(event.at) <= now).length;
  const saved = useMemo(() => settleAccessPlanV1(plan, happened ? Date.parse(plan.schedule[happened - 1]!.at) : Date.now()), [plan, happened]);
e grades-tab-v1.tsx:200-206 remove das linhas as ações já ocorridas antes de validar.
latest-request-v1.ts:64-72: refresh silencioso com os mesmos dados não publica novo estado, logo `settings`/`plan` não mudam de identidade e `saved` nunca é recalculado.
`````

**Problema**

No cartão 'Entrada no Portal', as linhas de agendamento são calculadas uma única vez a partir de Date.now() quando o plano chega (useMemo com dependência só em [plan]). O relógio (useScheduleClockV1) atualiza o estado 'aberto/fechado agora', mas não reacomoda as linhas. Se o administrador deixa a tela aberta e um 'Fechar 10:00' acontece, a linha continua listada como pendente; ao acrescentar/alterar outra linha e clicar 'Salvar agendamentos' (ou 'Personalizar' em turma/aluno), parseScheduleRowsV1 rejeita com 'Cada agendamento precisa estar no futuro.', obrigando a apagar manualmente uma linha que ele não tocou. Como a releitura silenciosa sem mudança não gera novo objeto de settings, a lista não se corrige sozinha. O mesmo componente irmão (GradeShowV1) já resolve o problema com a contagem `happened` e o filtro `done`, ou seja, as duas implementações divergiram.

**Correção necessária (passo a passo, linha a linha)**

Extrair a lógica que já funciona em GradeShowV1 para um hook único em schedule-editor-v1.tsx e usá-lo nos dois cartões (sem criar camada nova; o arquivo já é o editor compartilhado):

// schedule-editor-v1.tsx (novo export)
export function useScheduleRowsV1(plan: AccessPlanV1, now: number) {
  const happened = plan.schedule.filter((e) => Date.parse(e.at) <= now).length;
  const saved = useMemo(() => settleAccessPlanV1(plan, happened ? Date.parse(plan.schedule[happened - 1]!.at) : Date.now()), [plan, happened]);
  const sourceRows = useMemo(() => scheduleRowsOfV1(saved.schedule), [saved]);
  const [rows, setRows] = useState(sourceRows);
  const sourceKey = scheduleRowsKeyV1(sourceRows);
  const preceding = useRef(sourceKey);
  useEffect(() => { const wasDirty = scheduleRowsKeyV1(rows) !== preceding.current; preceding.current = sourceKey; if (!wasDirty) setRows(sourceRows); }, [sourceRows, sourceKey]);
  const dirty = scheduleRowsKeyV1(rows) !== sourceKey;
  const pending = (current: number) => { const done = scheduleRowsOfV1(plan.schedule.filter((e) => Date.parse(e.at) <= current)); return rows.filter((r) => !done.some((d) => d.at === r.at && d.action === r.action)); };
  return { saved, rows, setRows, dirty, pending };
}

access-plan-v1.tsx: ANTES l.258-269 (saved/sourceRows/rows/precedingSource/useEffect/dirty) → DEPOIS `const { saved, rows, setRows, dirty, pending } = useScheduleRowsV1(plan, now);`; e l.286 `parseScheduleRowsV1(rows, Date.now())` → `const current = Date.now(); parseScheduleRowsV1(pending(current), current)`.
grades-tab-v1.tsx: substituir l.145-161 e l.198-206 pela mesma chamada (pending(current)). Remover imports não usados (useRef/useEffect/settleAccessPlanV1/scheduleRowsKeyV1) onde ficarem sobrando.
Validar: teste com vi.useFakeTimers em AccessPlanCardV1 com schedule [{close, T+1min},{open, T+10min}], avançar 2 min (dispara o relógio de 15 s), adicionar linha futura e salvar → review chamado sem erro e sem a ação passada; rodar tests/student-portal/ui/settings/grades-tab-v1.test.tsx e testes de políticas.

**Ganho**

Remove erro falso ao salvar agendamentos com a tela aberta, deixa a lista coerente com o estado mostrado e elimina ~25 linhas duplicadas entre os dois cartões.

**Risco / cuidados da correção**

Baixo: o comportamento de GradeShowV1 é preservado (mesma lógica movida); AccessPlanCardV1 passa a re-acomodar as linhas quando uma ação acontece, como já faz a aba Notas.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Em AccessPlanCardV1, `saved = useMemo(() => settleAccessPlanV1(plan, Date.now()), [plan])` (access-plan-v1.tsx:258) só é recalculado quando muda a identidade de `plan`. O relógio (`useScheduleClockV1`, l.253) atualiza apenas openNow/nextChange. A releitura automática é silenciosa (student-settings-v1.tsx:976, `reload(true, true)`) e, quando a resposta é igual, não publica estado novo (latest-request-v1.ts:66-73). Além disso, ela fica suspensa enquanto houver rascunho (`dirtyFields.size === 0`). Por isso uma ação que já aconteceu continua nas linhas, e `parseScheduleRowsV1(rows, Date.now())` (l.286) rejeita com 'Cada agendamento precisa estar no futuro.' (schedule-editor-v1.tsx:51), inclusive pelo botão de personalizar quando o nível não é dono da regra (`showSave = !owns || …`, l.360). GradeShowV1 já resolve o mesmo caso com `happened` (grades-tab-v1.tsx:145-150) e o filtro `done/pending` (l.200-206), o que comprova a divergência. A correção proposta transfere essa mesma lógica para um hook no editor compartilhado, sem criar camada nova, e preserva o comportamento da aba Notas. Severidade média é adequada: o bug ocorre num caso menos comum, mas bloqueia o salvamento.

</details>

---

### BUG-039 · MÉDIA · Grade dos meses com touch-action: none bloqueia a rolagem em tela de toque e o arrasto para pintar não funciona (captura implícita do ponteiro)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.css:159-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.css#L159-L165) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C35 |
| Outros locais | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:489-495`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L489-L495)<br>[`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:641`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L641)<br>[`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:672-679`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L672-L679)<br>[`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:724-727`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L724-L727) |

**Evidência**

`````css
school-calendar-editor-v1.css:159-165
```css
.pa-school-month__grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.2rem;
  user-select: none;
  touch-action: none;
}
```
school-calendar-editor-v1.tsx:672-679
```tsx
onPointerDown={(event) => {
  event.preventDefault();
  painting.current = !armed;
  paint(date);
}}
onPointerEnter={() => {
  if (painting.current) paint(date, true);
}}
```
school-calendar-editor-v1.tsx:489-495 só escuta 'pointerup' (não 'pointercancel'). Não há releasePointerCapture no arquivo.
`````

**Problema**

1) `touch-action: none` vale sempre, inclusive no modo leitura (antes de "Editar") e para quem não pode escrever: em celular/tablet, tocar sobre qualquer uma das 13 grades de mês (que ocupam quase toda a aba Calendário) não rola a página. 2) Em toque/caneta o navegador captura implicitamente o ponteiro no elemento do pointerdown (Pointer Events, "implicit pointer capture"); enquanto capturado, `pointerenter` não dispara nos outros botões, então o "arraste para marcar vários" anunciado na descrição só funciona com mouse. 3) Sem ouvir 'pointercancel', um ponteiro cancelado deixa `painting.current = true` e o próximo hover pinta dias sem botão pressionado. Os testes jsdom não cobrem esse comportamento.

**Correção necessária (passo a passo, linha a linha)**

1) CSS (159-165): tirar `touch-action: none` da regra base e aplicá-lo só no modo de edição:
```css
.pa-school-month__grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 0.2rem; user-select: none; }
.pa-school-month__grid.is-editable { touch-action: none; }
```
2) TSX linha 641: `<div className={'pa-school-month__grid' + (canWrite && state === 'ready' ? ' is-editable' : '')}>`.
3) TSX 672-676: liberar a captura implícita para que o arrasto funcione no toque:
```tsx
onPointerDown={(event) => {
  event.preventDefault();
  if (event.currentTarget.hasPointerCapture(event.pointerId))
    event.currentTarget.releasePointerCapture(event.pointerId);
  painting.current = !armed;
  paint(date);
}}
```
4) TSX 489-495: registrar também `window.addEventListener('pointercancel', stop)` e removê-lo no cleanup.
Validação: no Chrome DevTools (modo dispositivo com toque) e num tablet real: em modo leitura, rolar a página tocando sobre os meses; em modo edição, arrastar o dedo sobre vários dias e confirmar que todos são pintados; com mouse, comportamento inalterado. Os testes existentes de school-calendar-editor-v1 devem continuar passando.

**Ganho**

Aba Calendário utilizável em telas de toque (rolagem e pintura por arrasto), sem mudar o comportamento no desktop.

**Risco / cuidados da correção**

Baixo; no modo edição a rolagem sobre a grade continua bloqueada (necessário para pintar arrastando).

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no CSS (159-165): `touch-action: none` fica na regra base da grade, independente do modo. O valor efetivo do toque é a interseção com os ancestrais, então tocar em qualquer dia, mesmo desabilitado no modo leitura, não rola a página. Em toque, o ponteiro é capturado implicitamente no alvo do pointerdown, e o código não chama releasePointerCapture (o grep não encontra nenhuma chamada em src). Assim, onPointerEnter (677-679) não dispara nos outros dias e o arrasto anunciado na descrição (724-727) só funciona com mouse. O efeito das linhas 489-495 só ouve 'pointerup'. O ADM é pensado também para celular (policy-layout-v1.tsx:135, botão voltar do telefone). A correção (classe só em edição, liberar a captura no pointerdown, ouvir pointercancel) está certa e não muda o desktop. A severidade média é aceitável: a aba fica praticamente inutilizável em tela de toque.

</details>

---

### BUG-040 · MÉDIA · Calendário escolar não pede confirmação ao apagar ou ao marcar pela primeira vez uma data principal, embora o servidor trate isso como efeito imediato e o cliente envie acknowledgeImmediateEffect: true

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:298-336`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L298-L336) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C35 |
| Outros locais | [`src/features/student-portal-admin/settings/settings-values-v1.ts:133-171`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-values-v1.ts#L133-L171)<br>[`server/student-portal/policies/policy-service-v1.ts:144-193`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L144-L193)<br>[`server/student-portal/policies/policy-service-v1.ts:434-437`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/policies/policy-service-v1.ts#L434-L437)<br>[`server/student-portal/admin/common-v1.ts:48-60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/common-v1.ts#L48-L60)<br>[`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:784-791`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L784-L791)<br>[`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:857-864`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L857-L864)<br>[`docs/student-portal/MASTER_SPEC.md:47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/student-portal/MASTER_SPEC.md#L47) |

**Evidência**

`````tsx
school-calendar-editor-v1.tsx:298-302
```ts
function pastMarkersV1(policy, markers) {
  return changedPastDatesV1(policy.calendar, movedCalendarV1(policy, markers), Date.now()).map(...)
```
settings-values-v1.ts:166-170 (a regra usada no cliente)
```ts
left[key] !== right[key] &&
  [left[key], right[key]].some((value) => value != null && Date.parse(value) <= now),
```
school-calendar-editor-v1.tsx:546-549 só pede confirmação se `pastMarkers.length`; e :328-336 sempre envia
```ts
value: { calendar },
acknowledgeImmediateEffect: true,
```
Regra do servidor, server/student-portal/policies/policy-service-v1.ts:148-152
```ts
// A blank date is not "later": ... adding or clearing one can change what students see right away.
const settled = (value) => value === null || past(value);
const changedDate = (left, right) => left !== right && (settled(left) || settled(right));
```
e :436-437 só recusa `if (!command.acknowledgeImmediateEffect && immediate)`. MASTER_SPEC.md:47: "Datas passadas/efeito imediato exigem confirmação."
`````

**Problema**

Cliente e servidor usam regras diferentes para "efeito imediato" das datas principais.

Servidor (server/student-portal/policies/policy-service-v1.ts:148-152):
```ts
const settled = (value: string | null) => value === null || past(value);
const changedDate = (left, right) => left !== right && (settled(left) || settled(right));
```
Uma data vazia conta como vigente, porque um início vazio recai numa data anterior. Assim, apagar uma data futura (futura → null) ou marcar pela primeira vez uma data pendente (null → futura) é mudança imediata. Pela linha 436, o servidor só recusa `if (!command.acknowledgeImmediateEffect && immediate)`.

Cliente (school-calendar-editor-v1.tsx:298-302) usa changedPastDatesV1 (settings-values-v1.ts:166-170):
```ts
left[key] !== right[key] && [left[key], right[key]].some((value) => value != null && Date.parse(value) <= now)
```
Nesses dois casos, `pastMarkers` fica vazio. save() (546-549) não mostra o aviso "Estas datas já chegaram e mudam no Portal assim que você salvar", e saveMarkersV1 envia mesmo assim `acknowledgeImmediateEffect: true` (335). A salvaguarda do servidor é dispensada sem que o operador tenha visto aviso algum, contrariando docs/student-portal/MASTER_SPEC.md:47 ("Datas passadas/efeito imediato exigem confirmação").

Exemplos: apagar 'Fim do ano letivo' ou 'Início das recuperações' (ainda futuras) pelo botão "Apagar <data>" (784-791), ou preencher uma data de trimestre pendente. O Portal muda na hora para todos os alunos.

O cliente não consegue usar a recusa do servidor como sinal: 'student-portal-policy-immediate-confirmation-required' vira 'unavailable' em adminFailureStateV1 (server/student-portal/admin/common-v1.ts:48-60). A regra precisa estar no cliente.

O fluxo genérico (student-settings-v1.tsx:447-515) sempre mostra um diálogo de confirmação antes de enviar o mesmo flag. O editor do calendário é o único caminho sem confirmação nesses casos.

Hoje os testes fixam o comportamento errado: school-calendar-editor-v1.test.tsx:62-84, 99-125 e 127-149 marcam a data pendente 'Fim do 3º trimestre' (null → 15/12, futura em relação ao Date.now simulado) e esperam o comando direto, sem confirmação.

**Correção necessária (passo a passo, linha a linha)**

1) school-calendar-editor-v1.tsx:298-302: aplicar a mesma regra do servidor.
ANTES:
```ts
function pastMarkersV1(policy: { calendar: CalendarV1; markers: MarkersV1 }, markers: MarkersV1) {
  return changedPastDatesV1(policy.calendar, movedCalendarV1(policy, markers), Date.now()).map(
    (key) => MARKERS.find((marker) => marker.key === key)?.label ?? calendarChangeLabelV1(key),
  );
}
```
DEPOIS:
```ts
/** Mesma regra de immediateCalendarChange (servidor): data vazia conta como vigente. */
function pastMarkersV1(policy: { calendar: CalendarV1; markers: MarkersV1 }, markers: MarkersV1) {
  const now = Date.now();
  const after = movedCalendarV1(policy, markers);
  const settled = (value: string | null) => value === null || Date.parse(value) <= now;
  return MARKERS.filter(({ key }) => {
    const left = policy.calendar[key] ?? null;
    const right = after[key] ?? null;
    return left !== right && (settled(left) || settled(right));
  }).map(({ label }) => label);
}
```
movedCalendarV1 só altera as chaves de MARKERS cuja data mudou. Por isso basta comparar essas chaves; as demais mantêm a string original.

2) Linha 26: `import { calendarChangeLabelV1, changedPastDatesV1, type CalendarV1 } from './settings-values-v1';` → `import type { CalendarV1 } from './settings-values-v1';`. Não apagar as duas funções de settings-values-v1.ts, que continuam em uso em student-settings-v1.tsx:24 e 464/495.

3) saveMarkersV1 (309-337) fica como está. save() (546-549) já interrompe e pede 'Salvar mesmo assim' quando pastMarkers não está vazio, então `acknowledgeImmediateEffect: true` só sai depois da confirmação ou quando nada é imediato.

4) Linha 862: 'Estas datas já chegaram e mudam no Portal assim que você salvar:' → 'Estas datas mudam no Portal assim que você salvar:'. Isso cobre datas apagadas ou recém-preenchidas sem acrescentar texto (regra #846).

5) Testes em tests/student-portal/admin/school-calendar-editor-v1.test.tsx:
- linha 159: `/Estas datas já chegaram/u` → `/Estas datas mudam no Portal/u`;
- nos testes das linhas 62, 99 e 127, logo após cada `fireEvent.click(screen.getByRole('button', { name: 'Salvar calendário' }))`, acrescentar `await screen.findByText(/Estas datas mudam no Portal/u); fireEvent.click(screen.getByRole('button', { name: 'Salvar mesmo assim' }));`. No teste da linha 99, isso vale para os dois salvamentos. As expectativas sobre os comandos não mudam.
- tests/student-portal/admin/school-calendar-marker-state-v1.test.ts: acrescentar casos com `vi.spyOn(Date, 'now')`: (a) marcador futuro → null retorna `past` com o rótulo; (b) null → data futura retorna `past` com o rótulo; (c) data futura → outra futura retorna `past` vazio.

6) Opcional, para cumprir "uma regra em um único núcleo": extrair immediateCalendarChange (policy-service-v1.ts:144-193) para shared/student-portal-contracts e usá-la no servidor e no cliente. Isso mexe em contrato compartilhado e exige issue própria.

Validação: rodar os dois arquivos de teste acima. No ADM, entrar em Editar, apagar uma data principal futura e clicar Salvar calendário: o aviso deve aparecer antes de qualquer envio.

**Ganho**

Restaura a confirmação obrigatória de efeito imediato exigida pela especificação e pelo servidor, evitando que o Portal mude para todos os alunos sem o operador perceber.

**Risco / cuidados da correção**

Baixo: só passa a pedir confirmação em mais casos (apagar/preencher data). Em um ano novo com todas as datas pendentes, o primeiro salvamento pedirá confirmação, o que é o comportamento correto do servidor.

<details><summary>Notas da verificação</summary>

Verificador: A divergência é real: o servidor trata data vazia como já vigente (policy-service-v1.ts:148-152). O cliente usa changedPastDatesV1, que só conta valores não nulos já passados (settings-values-v1.ts:166-170). Por isso, apagar uma data futura ou marcar pela primeira vez uma data pendente não abre o aviso (save, 546-549), e o comando sai com acknowledgeImmediateEffect: true (335). Ajustei a correção. O passo 3 original é incoerente: `confirmedPast || !pastMarkers.length` é sempre verdadeiro quando o fluxo chega a saveMarkersV1, então a nova checagem nunca dispararia. Ele também é desnecessário, porque save() já bloqueia até 'Salvar mesmo assim'. Faltava ainda prever a quebra de 3 testes existentes que marcam a data pendente 'Fim do 3º trimestre' e esperam salvar sem confirmação (school-calendar-editor-v1.test.tsx:62, 99 e 127), além da regex da linha 159. Mantenho a severidade média: o caso é menos comum, mas o Portal muda na hora para todos os alunos.

</details>

---

### BUG-041 · MÉDIA · Frequência do Portal: falta registrada numa posição ausente da última cobertura lida do dia some do calendário e do anel, e o dia aparece como "Sem falta"

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/frequency-page-v3.tsx:179-191`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L179-L191) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C37 |
| Outros locais | [`src/features/student-portal/redesign/frequency-page-v3.tsx:317-343`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L317-L343)<br>[`src/features/student-portal/redesign/frequency-page-v3.tsx:960-1004`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L960-L1004)<br>[`shared/attendance-contracts/frequency-v2.ts:754-764`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L754-L764)<br>[`server/attendance/service-v2.ts:287`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L287)<br>[`server/attendance/service-v2.ts:319`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L319) |

**Evidência**

`````tsx
179 function dayOf(lessons: readonly ShiftLessonsV3[], marks: readonly MarkV3[]): DayV3 {
180   const order = lessons.flatMap((group) => group.slots.map((slot) => lessonKey(group.shift, slot)));
181   const missedAt = new Map(marks.map((mark) => [lessonKey(mark.shift, mark.slot), mark]));
182   const missed = order.map((key) => missedAt.has(key));
183   const count = missed.filter(Boolean).length;
185     kind: count === 0 ? 'clear' : 'missed',
186     justified: count > 0 && marks.every((mark) => mark.mark === 'J'),
187     missed: [...marks],

lessonsAt só usa as marcas quando NÃO existe dia de aula (964-968):
965   const lessons = lessonsByDay.get(date);
966   if (lessons) return lessons;

stateOf (999-1003): const day = dayOf(...); if (day.kind !== 'clear') return day.kind; return settledV3(lessons) ? 'clear' : 'pending';

Regra do servidor (shared/attendance-contracts/frequency-v2.ts:759-764): absences conta toda marca X do dia; reliable exige marks.every((mark) => lessons.has(`${mark.date}|${mark.shift}:${mark.slot}`)).
Origem dos turnos (server/attendance/service-v2.ts:287 e 319): a marca usa o.shift (occurrence_v2) e o dia de aula usa b.shift (batch_v2), duas colunas diferentes.
`````

**Problema**

dayOf (179-191) monta `order` só com as posições de `lessons` e conta como faltas apenas as marcas que caem nessas posições (`missed = order.map((key) => missedAt.has(key))`). Já `missed: [...marks]` e `justified` consideram todas as marcas do dia. Suponha uma data com dia de aula lido (complete=true) e um X numa posição que não está em `slots`, por exemplo a 6ª aula de um dia cuja última leitura trouxe 5 posições. Nesse caso count=0, kind='clear', e stateOf (999-1003) devolve 'clear'. O calendário mostra o check "nenhuma falta registrada", o anel conta o dia como "sem nenhuma falta" (ringTotalsOf, 332-341), daySentence(day,false) diz "Nenhuma falta neste dia." e o detalhe lista só as aulas 1-5 como "Sem falta". Com uma marca casada e outra não, a frase fala em 2 faltas, mas só uma aula aparece como "Faltou" e o tom (share) reflete uma. O fallback de lessonsAt (964-979), que transforma marca sem aula em "leitura incompleta", só vale para datas sem nenhum dia de aula. Como o caso acontece: a ingestão rejeita marca sem cobertura apenas dentro do mesmo lote (service-v2.ts:791, `mark-without-coverage`). O Portal exibe a cobertura mais recente por turma/ficha/data (migrations/attendance/0030_portal_frequency_pending_v2.sql:48-54), enquanto occurrence_v2 conserva marcas vindas de lotes anteriores (followLatestReading só altera ocorrências com conflito aberto, service-v2.ts:851-877). Uma leitura posterior que traga menos posições para o mesmo dia (aula apagada ou renumerada no Smecel) deixa o X antigo sem aula. Uma mudança do shift_key da turma entre leituras teria o mesmo efeito, embora marca e lote usem a mesma variável `shift` na ingestão (service-v2.ts:1262/1297/1339). O núcleo frequencyCountV2 (frequency-v2.ts:754-764) conta esse X nas faltas e marca o mês como não confiável. O servidor também já trata dia duvidoso como "leitura incompleta, nunca sem falta" (service-v2.ts:428-434). Só a página contradiz o núcleo e esconde a falta da família.

**Correção necessária (passo a passo, linha a linha)**

1) frequency-page-v3.tsx, logo após mergeShiftV3 (linha 144): criar um único ajudante que inclui no dia toda posição marcada e, quando a posição não estava na leitura, deixa o turno incompleto, como frequencyCountV2 (reliable=false) e monthOfReadV2 (service-v2.ts:428-434):
```ts
function withMarkedSlotsV3(lessons: readonly ShiftLessonsV3[], marks: readonly MarkV3[]): ShiftLessonsV3[] {
  const groups = lessons.map((group) => ({ ...group, slots: [...group.slots] }));
  for (const mark of marks) {
    let group = groups.find((item) => item.shift === mark.shift);
    if (!group) groups.push((group = { shift: mark.shift, slots: [], complete: false, pending: [] }));
    if (group.slots.includes(mark.slot)) continue;
    group.slots = [...group.slots, mark.slot].sort((a, b) => a - b);
    group.complete = false;
  }
  return groups.sort((a, b) => a.shift.localeCompare(b.shift));
}
```
2) useMonthDaysV3 (934-1006): mover o useMemo de marksByDay (953-959) para antes de lessonsByDay (941-952). No fim de lessonsByDay, antes do `return map`, acrescentar `for (const [date, list] of map) { const marks = marksByDay.get(date); if (marks) map.set(date, withMarkedSlotsV3(list, marks)); }` e incluir marksByDay nas dependências do useMemo.
3) lessonsAt (964-979): ANTES `if (lessons) return lessons; const marks = marksByDay.get(date); if (!marks) return undefined; const shifts = [...new Set(...)]...; return shifts.map(...)`. DEPOIS `if (lessons) return lessons; const marks = marksByDay.get(date); return marks ? withMarkedSlotsV3([], marks) : undefined;`. O resultado é igual ao fallback atual (turnos das marcas em ordem, posições ordenadas, complete:false, pending:[]), com menos código.
4) ringTotalsOf (317-343): na linha 332, trocar `[...lessonsByDay.entries()]` por `[...lessonsByDay.entries()].map(([date, lessons]) => [date, withMarkedSlotsV3(lessons, marksByDay.get(date) ?? [])] as const)`. Assim o dia com marca órfã deixa de estar "settled" e sai do anel, como o mês sai do total do servidor.
5) dayOf não muda: toda marca passa a ter a sua aula, e count coincide com missed.length.
6) Teste em tests/student-portal/ui/redesign/frequency-page-v3.test.tsx, só com dados sintéticos e os ajudantes existentes (lessonDay/summary/clientOf): mês '2026-10' com `[lessonDay('2026-10-20', 5)]` e a marca `{ date: '2026-10-20', slot: 6, mark: 'X' }` (turno padrão 'MATUTINO'). Verificar que o aria-label do botão do dia 20 contém "leitura incompleta" e não "nenhuma falta registrada", que ao abrir o dia a "6ª aula" aparece como "Faltou" e que o anel não soma o dia em "sem nenhuma falta". Manter os casos existentes sem marcas órfãs, que devem ficar idênticos.
7) Validar com `npx vitest run tests/student-portal/ui/redesign/frequency-page-v3.test.tsx tests/student-portal/ui/redesign/frequency-year-end-v3.test.tsx` e depois `npm run verify` no head final.
Se o achado de simplificação do agrupamento (índice 1) for aplicado, chamar withMarkedSlotsV3 dentro do ajudante único de agrupamento, para haver um só ponto de construção. Não há mudança de contrato nem de migration.

**Ganho**

Nenhuma falta registrada deixa de aparecer para a família. O Portal passa a seguir a mesma regra do núcleo frequencyCountV2 (marca sem aula = leitura incompleta), e o caminho de exceção de lessonsAt fica mais curto.

**Risco / cuidados da correção**

Baixo. Só muda a exibição de dias em que a página e o servidor já divergem. Dias consistentes produzem exatamente os mesmos grupos.

<details><summary>Notas da verificação</summary>

Verificador: O defeito existe. Em frequency-page-v3.tsx:179-191, dayOf decide kind e share só com as marcas cujo par (turno, posição) está em `lessons`, enquanto `missed` e `justified` usam todas as marcas. lessonsAt (964-979) só cria o caminho de "leitura incompleta" quando a data não tem nenhum dia de aula. stateOf (999-1003) devolve então 'clear' para um dia lido por completo que tem um X fora das posições lidas. O núcleo frequencyCountV2 (shared/attendance-contracts/frequency-v2.ts:754-764) trata esse X como falta e deixa o mês não confiável. Um exemplo do auditor está incorreto: occurrence_v2.shift e batch_v2.shift não são "duas colunas diferentes" na prática. As duas recebem a mesma variável `shift` de matchCollectionClass (service-v2.ts:1262, gravada em 1297 e passada a addOccurrences em 1339), e só divergiriam se o shift_key da turma mudasse entre leituras. O caminho realista é outro. A validação `mark-without-coverage` (service-v2.ts:791) só compara marca e cobertura do mesmo lote. O Portal mostra a cobertura mais recente por turma/ficha/data (DISTINCT ON ... received_at DESC em migrations/attendance/0030_portal_frequency_pending_v2.sql:48-54). occurrence_v2, por sua vez, mantém marcas de lotes anteriores, e followLatestReading só atua sobre conflitos abertos (service-v2.ts:851-877). A severidade média é adequada: o caso é raro, mas esconde uma falta oficial. O servidor já segue a regra "na dúvida, leitura incompleta, nunca sem falta" (service-v2.ts:428-434). A correção foi mantida, com ordenação dos turnos e evidência corrigida.

</details>

---

### BUG-042 · MÉDIA · Transporte do Portal (sessão, me, login, desafio, ativação, saída, status) não tem prazo: rede travada deixa a tela presa indefinidamente

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/shared/transport-v1.ts:130-139`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shared/transport-v1.ts#L130-L139) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C38 |
| Outros locais | [`src/features/student-portal/shared/self-client-v1.ts:21-25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shared/self-client-v1.ts#L21-L25)<br>[`src/features/student-portal/shell/portal-notices-v1.tsx:16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/portal-notices-v1.tsx#L16)<br>[`src/features/student-portal/auth/student-security-v1.ts:184-191`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-security-v1.ts#L184-L191)<br>[`src/features/student-portal/auth/auth-flow-v1.ts:100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L100)<br>[`src/features/student-portal/auth/student-session-v1.ts:110`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-session-v1.ts#L110)<br>[`src/student-portal/app.tsx:94-95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/app.tsx#L94-L95) |

**Evidência**

`````ts
transport-v1.ts:130-135
    let response: Response;
    try {
      response = await fetcher(
        path,
        requestInitV1(body, signal, acceptsAccessClosedV1(path, options.acceptAccessClosed)),
      );
(requestInitV1, linha 102: `signal,` — o sinal do chamador vai direto ao fetch, sem prazo).

Comparação no mesmo Portal: schedule/client-v1.ts:69 `signal: requestSignalV1(signal),`, incidents/client-v1.ts:69 e frequency/client-v2.ts:46 usam o prazo de 15 s de request-signal-v1.ts, cujo comentário (linhas 1-5) diz que sem isso "a página nunca carregaria". O próprio student-security-v1.ts:184-191 precisou criar um prazo manual (`Promise.race([... options.authorize(...), new Promise((_, reject) => { requestTimeout = setTimeout(() => { controller.abort(); reject(new Error('security-verification-timeout')); }, 10_000); })])`) porque o transporte não tem.

Consequências verificadas: auth-flow-v1.ts:100 `if (disposed || state.pending || ...) return;` (uma tentativa de login/desafio pendurada bloqueia novas tentativas); student-session-v1.ts:110 `if (background && pending) return pending;` (uma verificação de sessão pendurada é devolvida a todas as atualizações em segundo plano); app.tsx:94-95 mostra a tela de verificação enquanto `load.state` for 'idle'|'loading', sem botão de nova tentativa; o logout fica em 'Encerrando sua sessão…' (app.tsx LogoutNoticeV1) sem opção de repetir enquanto o pedido não termina.
`````

**Problema**

Todas as chamadas feitas por createPortalTransportV1 (GET /api/student/session, /api/student/me, /api/student/status e POST de challenge/activate/login/logout) dependem apenas do AbortSignal do chamador, e nenhum chamador do Portal do aluno impõe prazo (exceto o módulo de segurança, que duplicou a lógica). Em rede móvel instável (conexão aceita e resposta que nunca chega), o fetch fica pendente por minutos ou indefinidamente: a abertura do Portal fica na tela de verificação de acesso, o botão de entrar fica em estado pendente (novas tentativas são ignoradas por state.pending) e a saída fica em 'Encerrando sua sessão…'. A única saída para o usuário é recarregar a página. As leituras de Frequência, Horário e Ocorrências já têm o prazo de 15 s; a camada de autenticação, mais crítica, não tem.

**Correção necessária (passo a passo, linha a linha)**

1. src/features/student-portal/shared/transport-v1.ts:31-36 — acrescentar à interface `PortalTransportOptionsV1` o campo opcional `timeoutMs?: number;`.
2. transport-v1.ts:1-7 — importar `import { requestSignalV1 } from './request-signal-v1';`.
3. transport-v1.ts:130-135 ANTES:
    response = await fetcher(
      path,
      requestInitV1(body, signal, acceptsAccessClosedV1(path, options.acceptAccessClosed)),
    );
   DEPOIS:
    const requestSignal = options.timeoutMs ? requestSignalV1(signal, options.timeoutMs) : signal;
    response = await fetcher(
      path,
      requestInitV1(body, requestSignal, acceptsAccessClosedV1(path, options.acceptAccessClosed)),
    );
   Manter as verificações `signal?.throwIfAborted()` das linhas 123, 137, 140, 149 e 152 sobre o sinal do CHAMADOR: assim o estouro do prazo vira `PortalClientErrorV1('network-error')` (ou 'invalid-response' com status 200 se estourar durante `response.json()`), ambos classificados como ambíguos por `isAmbiguousPortalResponseV1` (linhas 22-30); o login já trata ambiguidade confirmando a sessão antes de repetir (self-client-v1.ts:47-62) e a ativação idem (auth-flow-v1.ts:259-310).
4. src/features/student-portal/shared/self-client-v1.ts:21-25 — `createPortalTransportV1({ ...options, respectRetryAfter: true, acceptAccessClosed: true, timeoutMs: 15_000 })`.
5. src/features/student-portal/shell/portal-notices-v1.tsx:16 — `const send = createPortalTransportV1({ timeoutMs: 15_000, ...options });`.
6. NÃO aplicar o prazo por padrão aos clientes do ADM que reutilizam o transporte (src/features/student-portal-admin/shared/admin-client-v1.ts:27 e accounts/accounts-client-v2.ts:26), para não interromper comandos administrativos longos; se desejado, passar um prazo maior explícito.
7. Opcional (simplificação): src/features/student-portal/auth/student-security-v1.ts:184-191 pode deixar de usar `Promise.race` manual se o prazo do transporte for aceito; se os 10 s forem necessários, manter.
8. Testes: em tests/student-portal/frontend-foundation/transport-v1.test.ts acrescentar (a) caso com `fetch: (_p, init) => new Promise((_, reject) => init.signal!.addEventListener('abort', () => reject(init.signal!.reason)))`, `vi.useFakeTimers()`, criar o transporte com `timeoutMs: 15_000`, avançar 15 s e esperar `PortalClientErrorV1` com `state === 'network-error'`; (b) abort do chamador continua rejeitando com o AbortError do chamador.
Validação: `npx vitest run tests/student-portal/frontend-foundation/transport-v1.test.ts`; no navegador, iniciar o login e ativar 'Offline' no DevTools após o envio: em até 15 s o botão deve sair do estado pendente com a mensagem de falha de rede, permitindo nova tentativa.

**Ganho**

Remove travamentos indefinidos nas telas de abertura, login e saída do Portal em redes instáveis; unifica o comportamento com as demais leituras do Portal e permite eliminar o prazo manual duplicado do módulo de segurança.

**Risco / cuidados da correção**

Baixo: o prazo só vale para os clientes que passarem timeoutMs; a ambiguidade de login/ativação já é tratada. Um prazo curto demais poderia cortar respostas legítimas lentas — 15 s é o mesmo valor já usado nas demais leituras.

<details><summary>Notas da verificação</summary>

Verificador: Conferi no commit f0b1f6c. Em transport-v1.ts:130-135, o fetch recebe só o signal do chamador, repassado sem prazo por requestInitV1 (linha 102). Nenhum chamador do Portal define prazo: self-client-v1.ts:21-25 e portal-notices-v1.tsx:16 chamam createPortalTransportV1 sem timeout. As consequências citadas estão corretas: auth-flow-v1.ts:100 ignora novas tentativas enquanto state.pending for verdadeiro; student-session-v1.ts:110 devolve o mesmo pending a todas as atualizações em segundo plano; app.tsx:167/289 mostra o StudentSplashV1 enquanto o load estiver em 'idle'/'loading', e só o ramo da linha 212 (network-error/invalid-response/unavailable) oferece nova tentativa. Com o prazo, o estouro cai exatamente nesse ramo. O Promise.race manual de 10 s em student-security-v1.ts:184-191 mostra que a falta já foi sentida em outro ponto. A correção funciona: o estouro vira 'network-error', ou 'invalid-response' com status 200 se ocorrer durante response.json(). Os dois casos são ambíguos para isAmbiguousPortalResponseV1, e confirmOnce e o login (que confirma a sessão antes de repetir, self-client-v1.ts:47-62) já os tratam. Duas observações que não mudam o veredito. Primeira: requestSignalV1 mantém o timer vivo por até 15 s depois da resposta, o que é inofensivo. Segunda: no pior caso, o login passa a esperar cerca de 45 s (pedido, confirmação e repetição), um tempo ainda finito. Manter os clientes do ADM sem prazo padrão está correto. Severidade média é justa: o problema exige rede instável, mas trava telas críticas de autenticação.

</details>

---

### BUG-043 · MÉDIA · Falha ao baixar Frequência/Horário/Ocorrências derruba o Portal inteiro, inclusive as Notas

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/shell/student-shell-v1.tsx:27-523`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L27-L523) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C39 |
| Outros locais | [`src/student-portal/diagnostics-v1.ts:57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/diagnostics-v1.ts#L57)<br>[`src/student-portal/diagnostic-boundary-v1.tsx:17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/diagnostic-boundary-v1.tsx#L17)<br>[`src/student-portal/main.tsx:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/main.tsx#L30)<br>[`src/features/student-portal/redesign/portal-pages-v3.tsx:381`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/portal-pages-v3.tsx#L381) |

**Evidência**

`````tsx
27-29: // Frequência, Horário and Ocorrências arrive on demand ... Notas never waits for them. Every page is mounted behind the menu ..., so a page that is on starts downloading as soon as the portal opens.
30-34: const FrequencyPageV3 = lazy(() => import('../redesign/frequency-page-v3').then(...).catch(markStudentModuleFailureV1));
489-498: data.showFrequency === true ? (<Suspense fallback={<PageLoadingV3 page="frequency" />}><FrequencyPageV3 .../></Suspense>) : undefined
diagnostics-v1.ts:57-60: export function markStudentModuleFailureV1(error: unknown): never { ... throw error; }
portal-pages-v3.tsx:381-397: todas as páginas habilitadas são montadas ao mesmo tempo ({contentOf[id]} em cada <section>).
main.tsx:30: <StudentDiagnosticBoundaryV1> é o único error boundary do Portal.
`````

**Problema**

As três páginas carregadas sob demanda ficam só dentro de `<Suspense>`, sem error boundary local. `markStudentModuleFailureV1` registra o diagnóstico e relança o erro. Como PortalPagesV3 monta todas as páginas habilitadas logo que o Portal abre, um chunk que falha no download (rede móvel instável, ou deploy entre a abertura da página e o login, quando o hash antigo some) faz o React.lazy lançar o erro na renderização. O erro sobe até o único boundary, em main.tsx, e a tela inteira, incluindo Notas, vira "Não foi possível carregar esta área.". Isso contradiz o comentário das linhas 27-29 e acontece mesmo que o aluno nunca abra a página que falhou. Nenhum teste cobre esse caso.

**Correção necessária (passo a passo, linha a linha)**

1) Em src/student-portal/diagnostic-boundary-v1.tsx, acrescentar a prop opcional `inline` para não aninhar `<main>` dentro do `<main>` do shell. ANTES: `return (<main className="pa-access-check"><Alert status="warning">…</Alert></main>);` → DEPOIS: `const alert = (<Alert status="warning">…</Alert>); return this.props.inline ? alert : <main className="pa-access-check">{alert}</main>;`, com o tipo das props `Readonly<{ children: ReactNode; inline?: boolean }>`. O texto e o botão continuam os mesmos, sem texto novo de interface (regra #846). O `componentDidCatch` já evita reportar de novo quando `isStudentModuleFailureV1(error)`.
2) Em student-shell-v1.tsx, importar `StudentDiagnosticBoundaryV1` de '../../../student-portal/diagnostic-boundary-v1' (o arquivo já importa '../../../student-portal/diagnostics-v1') e envolver cada Suspense das linhas 490, 503 e 515. ANTES: `<Suspense fallback={<PageLoadingV3 page="frequency" />}><FrequencyPageV3 key={data.profile.accountId} … /></Suspense>` → DEPOIS: `<StudentDiagnosticBoundaryV1 inline key={data.profile.accountId}><Suspense fallback={<PageLoadingV3 page="frequency" />}><FrequencyPageV3 … /></Suspense></StudentDiagnosticBoundaryV1>`. Mover o `key` para o boundary também reinicia o estado de erro quando a conta muda. Fazer o mesmo para SchedulePageV3 e IncidentsPageV3.
3) Teste: em tests/student-portal/ui/shell/student-shell-v1.test.ts, usar `vi.doMock('../../../../src/features/student-portal/redesign/frequency-page-v3', () => { throw new Error('chunk'); })` com `vi.resetModules()` e import dinâmico do shell. Renderizar com `showFrequency: true` e verificar que a aba 'Boletim'/'Minhas notas' continua presente e que o alerta aparece só no painel 'Frequência'.
4) Validar com esse arquivo de teste e com `npm run verify` no head final.

**Ganho**

Uma falha de download de uma página secundária fica restrita a essa página, e as notas, que são o conteúdo principal, continuam visíveis.

**Risco / cuidados da correção**

Baixo: o boundary existente só ganha a variante inline. É preciso conferir visualmente o alerta dentro do painel.

<details><summary>Notas da verificação</summary>

Verificador: Conferido no código atual. As três páginas lazy (student-shell-v1.tsx:30-44) usam `.catch(markStudentModuleFailureV1)`, que registra o diagnóstico e relança o erro (diagnostics-v1.ts:57-61). Elas ficam só dentro de `<Suspense>` (l.490, 503, 515). PortalPagesV3 monta todas as páginas habilitadas ao mesmo tempo (portal-pages-v3.tsx:381-397, `{contentOf[id]}` em cada section, com as inativas marcadas como `inert`), então o chunk é pedido logo depois do 'ready'. Não há outro error boundary em src/student-portal ou src/features/student-portal (o Grep por getDerivedStateFromError/componentDidCatch acha só diagnostic-boundary-v1.tsx), nem tratamento de `vite:preloadError`. Uma falha de rede, ou um chunk antigo que sumiu após um deploy, sobe até o boundary raiz (main.tsx:30), e a tela inteira, inclusive Notas, vira 'Não foi possível carregar esta área.'. Isso contradiz o comentário das linhas 27-29. Nenhum teste em tests/student-portal/ui/shell cobre o caso. Severidade média é justa. A correção é segura: o boundary ganha a variante inline sem texto novo, e o `key` no boundary reinicia o erro quando a conta muda. O componentDidCatch já evita relatar de novo as falhas de módulo.

</details>

---

### BUG-044 · MÉDIA · prefers-reduced-motion não para o brilho infinito do ícone de pontos fortes (.pa-closing-sparkles)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:1096-1260`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1096-L1260) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C40 |
| Outros locais | [`src/features/student-portal/workspace/term-closing-v1.tsx:124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/term-closing-v1.tsx#L124)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:2619-2620`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L2619-L2620) |

**Evidência**

`````css
1096 .pa-closing-sparkles > path:first-child,
1097 .pa-closing-sparkles > path:nth-child(2),
1098 .pa-closing-sparkles > path:nth-child(3),
1099 .pa-closing-sparkles > circle {
1100   animation: pa-workspace-twinkle 3s ease-in-out infinite;
1101 }
...
1252 @media (prefers-reduced-motion: reduce) {
...
1255   .pa-closing-flag-cloth,
1256   .pa-closing-sparkles > *,
1257   .pa-closing-compass > path {
1258     animation: none;

lucide-react sparkles.mjs: filhos = path, path, path, circle.
`````

**Problema**

No bloco de movimento reduzido, o seletor `.pa-closing-sparkles > *` tem especificidade (0,1,0). As regras que iniciam a animação têm (0,2,1) (`> path:first-child`, `> path:nth-child(2|3)`) e (0,1,1) (`> circle`). Como a especificidade é comparada antes da ordem, o `animation: none` perde nos 4 filhos do ícone Sparkles do lucide (3 paths e 1 circle, conferido em node_modules/lucide-react/dist/esm/icons/sparkles.mjs). Resultado: para quem pediu movimento reduzido ao sistema, o ícone de "pontos fortes" do cartão de fechamento (term-closing-v1.tsx:124) continua piscando a cada 3 s, sem fim (opacidade 0,6→1 e drop-shadow). O próprio arquivo alerta para essa armadilha nas linhas 2619–2620 ("a reduced-motion rule with a less specific selector would lose to them"). A bandeira (1092/1255) e a bússola (1112/1257) usam seletores idênticos e funcionam.

**Correção necessária (passo a passo, linha a linha)**

1) student-workspace-v1.css:1096–1101. ANTES:
.pa-closing-sparkles > path:first-child,
.pa-closing-sparkles > path:nth-child(2),
.pa-closing-sparkles > path:nth-child(3),
.pa-closing-sparkles > circle {
  animation: pa-workspace-twinkle 3s ease-in-out infinite;
}
DEPOIS:
.pa-closing-sparkles > * {
  animation: pa-workspace-twinkle 3s ease-in-out infinite;
}
Com a mesma especificidade (0,1,0), a regra de 1256 vem depois e vence. As regras de atraso (1103–1110) podem ficar, porque só definem animation-delay e, com `animation: none`, o nome fica none.
2) Nada muda em term-closing-v1.tsx, contratos ou migrations.
3) Validação: no Chrome DevTools > Rendering > "Emulate CSS prefers-reduced-motion: reduce", abrir uma disciplina cujo fechamento tenha `strength`; o ícone deve ficar parado. Sem a emulação, o brilho continua igual. Regressão opcional e pontual, no padrão de tests/student-portal/ui-quality/layout-964.test.ts (que lê o CSS): `expect(css).toMatch(/\.pa-closing-sparkles > \* \{\s*animation: pa-workspace-twinkle/)`.

**Ganho**

A preferência de movimento reduzido passa a ser respeitada em todo o Boletim (acessibilidade, WCAG 2.3.3) e 3 seletores redundantes saem.

**Risco / cuidados da correção**

Mínimo: `> *` casa exatamente os mesmos 4 filhos do ícone.

<details><summary>Notas da verificação</summary>

Verificador: Conferi no commit atual (o arquivo é idêntico entre f0b1f6c e HEAD). As regras 1096–1099 têm especificidade (0,2,1) para `> path:first-child` e `> path:nth-child(2|3)` e (0,1,1) para `> circle`. Já `.pa-closing-sparkles > *` (1256), no bloco de movimento reduzido, tem (0,1,0). Como a especificidade é comparada antes da ordem, o `animation: none` perde. O ícone Sparkles do lucide-react 1.34.0 tem exatamente path, path, path e circle (node_modules/lucide-react/dist/esm/icons/sparkles.mjs). Ele é renderizado em term-closing-v1.tsx:124 quando `closing.strength` existe. term-closing-v1.css não tem regra própria para o ícone, e não existe regra global `* { animation: none }` para movimento reduzido no Portal: a única com !important, em src/styles.css:568–577, vale só para `.route-stage`/`.stagger-item`. A bandeira (1092 contra 1255, ambas (0,1,0)) e a bússola (1112 contra 1257, ambas (0,1,1)) funcionam porque a regra de movimento reduzido vem depois. A correção (`.pa-closing-sparkles > *` na regra que inicia a animação) é correta: as regras de atraso 1103–1110 só definem animation-delay e não reativam nada com `animation-name: none`. Nenhum teste referencia essas classes. A severidade média cabe na definição de bug em caso menos comum, embora o impacto visual seja pequeno (ícone de 16 px).

</details>

---

### BUG-045 · MÉDIA · Demo pública do Portal quebra inteira (tela branca) com 'Exemplo completo' e 'Usar termos de conclusão' desligado

| Campo | Valor |
|---|---|
| Local | [`src/student-portal/portal-demo-app-v1.tsx:714`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/portal-demo-app-v1.tsx#L714) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C45 |
| Outros locais | [`src/student-portal/portal-demo-app-v1.tsx:613-628`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/portal-demo-app-v1.tsx#L613-L628)<br>[`src/student-portal/portal-demo-app-v1.tsx:917-919`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/portal-demo-app-v1.tsx#L917-L919)<br>[`src/student-portal/portal-demo-app-v1.tsx:1202-1209`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/portal-demo-app-v1.tsx#L1202-L1209)<br>[`shared/student-portal-contracts/term-closing-catalog-v1.ts:74-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/term-closing-catalog-v1.ts#L74-L78)<br>[`server/student-portal/academic/term-closing-v1.ts:159-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L159-L162)<br>[`src/public-portal-demo/main.tsx:10-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/public-portal-demo/main.tsx#L10-L19) |

**Evidência**

`````tsx
portal-demo-app-v1.tsx:713-714:
  900005: [
    reading('T1', 'point', 2, 'weight.activities', 'action.keep', 'strength.assessments'),
:613-620 (asProgressV1):
  .replace('conclusion.good-with-point', 'conclusion.point')
  .replace(/^(conclusion|weight|strength|action|line)\./u, 'progress.$1.');
  ...
  return selfResponseV1.shape.subjects.element.shape.closings.unwrap().element.parse({ ...closing, mode: 'progress', ... action: message(closing.action) })
:917-919: closings: released.map((closing) => admin.termClosingConclusive ? closing : asProgressV1(closing)),
:1202-1209: const data = useMemo(() => simulateAdminV1(datasetOfV1(admin), ...), [admin]);
O catálogo shared/student-portal-contracts/term-closing-catalog-v1.ts tem 'action.keep' (linha 74), mas não tem 'progress.action.keep'. Os únicos códigos progress.action.* são catch-up e assessments (linhas 167-176). A reprodução isolada do mesmo parse (esbuild e node no scratchpad) retorna: progress FAILED: [{"code":"invalid_value",...}]. src/public-portal-demo/main.tsx:10-19 monta <PortalDemoAppV1 /> sem error boundary.
`````

**Problema**

Na demo pública (e no preview local ui-preview.html), basta escolher Dados = "Exemplo completo (T1–T3)" e desmarcar "Usar termos de conclusão", em qualquer ordem, para a página quebrar. Isso vale com os demais controles no padrão: Acesso liberado, Relatório do trimestre ligado, estado Regular e 'Só 1 disciplina' desmarcado. simulateAdminV1 (linhas 916-919) passa então o fechamento T1 de Geografia (subjectId 900005, linha 714) por asProgressV1 (linhas 613-628). Essa função troca 'action.keep' por 'progress.action.keep', código que não existe no z.enum de termClosingMessageV1 (shared/student-portal-contracts/term-closing-v1.ts:16, montado a partir das chaves de TERM_CLOSING_CATALOG_V1, onde os únicos progress.action.* são catch-up e assessments, linhas 167-176). O .parse da linha 621 lança ZodError dentro do useMemo de PortalDemoAppV1 (linhas 1202-1209), durante o render. Nenhum error boundary envolve <PortalDemoAppV1 /> em src/public-portal-demo/main.tsx:10-19, então o React desmonta a raiz inteira. A página fica em branco, sem o aviso de demonstração, até ser recarregada. A causa é um dado inventado que o motor real nunca produz: server/student-portal/academic/term-closing-v1.ts:159-162 só emite 'action.assessments' ou 'action.catch-up' em T1/T2, e 'action.recovery' na linha 126. Assim, no modo conclusão a demo também mostra uma frase ('Agora: siga do mesmo jeito no próximo trimestre.', variante 2 de 'action.keep') que nenhum aluno verá em produção. Nenhum teste executa as combinações do simulador: one-preview-v3.test.ts só confere chaves por texto.

**Correção necessária (passo a passo, linha a linha)**

1) src/student-portal/portal-demo-app-v1.tsx:714: use o código que o motor real emite quando o peso é de atividades (term-closing-v1.ts:161: weight !== 'weight.assessments' → 'action.catch-up'):
   ANTES:  reading('T1', 'point', 2, 'weight.activities', 'action.keep', 'strength.assessments'),
   DEPOIS: reading('T1', 'point', 2, 'weight.activities', 'action.catch-up', 'strength.assessments'),
   O código 'progress.action.catch-up' tem 3 variantes no catálogo, então a variante 2 continua válida.
2) Não altere o catálogo nesta correção. Depois do passo 1, o Grep por "action.keep" em server/, shared/ e src/ só encontra shared/student-portal-contracts/term-closing-catalog-v1.ts:74-78, além do rascunho docs/student-portal/TRIMESTER_CLOSING_PHRASES_DRAFT.md:104. A entrada fica sem produtor, mas é contrato compartilhado e frase aprovada pela escola (D6). Uma eventual remoção cabe a uma issue [CONTRATO] própria.
3) Regressão pontual, sem novo serviço: em tests/student-portal/ui/redesign/one-preview-v3.test.ts, que já lê o fonte da demo em `preview` (linha 7), acrescente:
   import { TERM_CLOSING_CATALOG_V1 } from '../../../../shared/student-portal-contracts/term-closing-catalog-v1';
   it('every closing code of the preview has its Acompanhamento form', () => {
     const codes = [...preview.matchAll(/'((?:conclusion|weight|strength|action|line)\.[a-z-]+)'/gu)].map((m) => m[1]!);
     const progress = (c: string) => `progress.${c.replace('conclusion.good-with-point', 'conclusion.point')}`;
     expect(codes.filter((c) => !(progress(c) in TERM_CLOSING_CATALOG_V1))).toEqual([]);
   });
   Conferi o regex sobre o fonte atual: ele encontra 14 códigos distintos e só 'action.keep' não tem forma progress.*. O teste falha hoje e passa depois do passo 1.
4) Validação: npx vitest run tests/student-portal/ui/redesign/one-preview-v3.test.ts. Depois, em npm run dev:student-portal, abra /ui-preview.html, vá em Simular admin, escolha Dados = Exemplo completo e desmarque "Usar termos de conclusão". A página deve continuar renderizando, e Geografia / 1º tri deve mostrar a frase de Acompanhamento de catch-up ('Agora: mantenha as próximas atividades em dia.'). Repita na demo pública (npm run build:public-demo e vite preview).

**Ganho**

Elimina um travamento total da demo pública alcançável com dois cliques. A demo volta a mostrar apenas combinações que o motor real produz, e a entrada 'action.keep' fica identificada como código morto do catálogo.

**Risco / cuidados da correção**

Baixo: muda só um dado inventado da demo. Nenhum contrato ou código de produção do Portal é alterado.

<details><summary>Notas da verificação</summary>

Verificador: O defeito existe e foi reproduzido. Executei o mesmo termClosingV1.safeParse com esbuild e node sobre o contrato real, e o objeto que asProgressV1 gera para 900005/T1 falha com ["invalid_value",["action","code"]]. Com 'progress.action.catch-up' o parse passa. Só o conjunto 'example' usa os subjectIds 9000xx: showcase usa 940001+, trend 930001+ e recovery 950001+. O caminho é este: Dados=Exemplo completo, com os padrões accessEnabled, showTermClosing e regular, mais 'Usar termos de conclusão' desligado. O ZodError é lançado no useMemo de PortalDemoAppV1 (linhas 1202-1209), e src/public-portal-demo/main.tsx não tem error boundary. O DiagnosticBoundary de src/student-portal/diagnostic-boundary-v1.tsx não envolve esse ponto. O motor real (server/student-portal/academic/term-closing-v1.ts:126 e 159-162) nunca emite 'action.keep', e o Grep só encontra esse código no catálogo (linha 74), na demo (linha 714) e no rascunho docs/student-portal/TRIMESTER_CLOSING_PHRASES_DRAFT.md:104. A correção e o teste propostos estão certos: rodei o regex do teste sobre o fonte, e ele só acusa 'action.keep'. Um ajuste no texto: a função reading() usa variant 2, então no modo conclusão a demo mostra 'Agora: siga do mesmo jeito no próximo trimestre.', e não 'Agora: continue nesse ritmo.' (essa é a variante 0). A severidade média é adequada: a página pública cai inteira com dois cliques, sem perda de dados.

</details>

---

### BUG-046 · MÉDIA · A reserva do cron do Portal conta a própria amostra como sinal de vida: com o notas-onedrive-sync parado, roda a cada 10 min e, em uma das fases, nunca executa a retenção nem a poda da meia-noite

| Campo | Valor |
|---|---|
| Local | [`workers/student-portal/index.ts:174-210`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/index.ts#L174-L210) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C46 |
| Outros locais | [`server/student-portal/observability/health-history-v1.ts:46-47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/health-history-v1.ts#L46-L47)<br>[`migrations/observability/0001_portal_health_history_v1.sql:9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/observability/0001_portal_health_history_v1.sql#L9)<br>[`server/student-portal/composition/health-history-v1.ts:31-60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/health-history-v1.ts#L31-L60)<br>[`wrangler.student-portal.jsonc:72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal.jsonc#L72)<br>[`workers/notas-onedrive-sync/index.ts:488-520`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L488-L520) |

**Evidência**

`````ts
index.ts:183-184:
  await sql.unsafe(`SELECT coalesce(max(bucket_at) < now() - interval '12 minutes', true) AS late
        FROM system_health.portal_sample_v1`);
index.ts:202-208: if (env.PORTAL_SCHEDULER === 'notas-onedrive-sync') { if (!(await schedulerStalledV1(env))) return; ... await scheduledWorkV1(env, Math.floor(controller.scheduledTime / 300_000) * 300_000); }
wrangler.student-portal.jsonc:72: "triggers": { "crons": ["2-59/5 * * * *"] }
server/student-portal/observability/health-history-v1.ts:46-47 e a migration 0001_portal_health_history_v1.sql:9: bucket_at = date_bin(interval '5 minutes', statement_timestamp(), ...). Ou seja, o balde vem do horário em que a amostra é gravada, não de quem a grava.
scheduledWorkV1 (index.ts:44) chama portalHistoryScheduledV1, e é essa função que grava a amostra.
`````

**Problema**

schedulerStalledV1 (index.ts:179-190) decide se o agendador principal (notas-onedrive-sync, que chama PortalSchedulerEntrypoint.run a cada minuto) parou. O critério é a amostra de saúde mais recente: `SELECT coalesce(max(bucket_at) < now() - interval '12 minutes', true) AS late FROM system_health.portal_sample_v1` (linhas 183-184). Só que a própria reserva também grava essa amostra. scheduledWorkV1 (linhas 40-46) inclui portalHistoryScheduledV1, que recebe o horário arredondado para múltiplo de 5 min (linha 208) e por isso passa no filtro `Math.floor(scheduledTime / 60_000) % 5 !== 0` (server/student-portal/composition/health-history-v1.ts:39). O bucket_at vem do horário real do INSERT: date_bin de 5 min sobre statement_timestamp() (migrations/observability/0001_portal_health_history_v1.sql:9). O cron é '2-59/5' (wrangler.student-portal.jsonc:74).

Simulação, com o principal parado:
- Fase A, último balde do principal :10. Em :12 e :17 pula. Em :22 (:10 < :10:0x) roda com horário :20 e grava o balde :20. Em :27 pula (:20 < :15 é falso) por causa da amostra que acabou de gravar. Em :32 roda (:30), em :37 pula, e assim por diante. Retenção e poda rodam (minuto arredondado múltiplo de 10), mas histórico e sinais ficam só nos baldes :x0, com lacuna em todo :x5.
- Fase B, último balde do principal :15. A reserva roda em :27, :37, :47... com horário arredondado :25, :35, :45... Histórico e sinais ficam só em :x5. portalScheduledV1 (server/student-portal/composition/scheduled-v1.ts:27-31) só trabalha quando o minuto é múltiplo de 10 ou quando o horário formatado em America/Bahia é '00:00', e um horário :x5 nunca satisfaz nenhuma das duas condições. Assim, as limpezas de cleanupPortalLiveEventsV1, cleanupPortalV1, cleanup_reconciliation_credentials_v1 e cleanup_reconciliation_pending_v1 (scheduled-v1.ts:36-43) e a poda diária prune_publication_source_v1 (47-55) nunca rodam enquanto o principal estiver parado.

Consequências durante a falha: (1) a reserva roda a cada 10 min, e não a cada 5 como dizem os comentários das linhas 175-177 e 203; (2) o histórico de saúde e os sinais (portalSignalsScheduledV1, signals-v1.ts:39-40) ficam com um balde vazio a cada dois; (3) a drenagem agendada da outbox de live (dispatchPortalLiveEventsV1) passa a ocorrer a cada 10 min (comandos, drainLive e logout ainda disparam drenagens próprias, então isso afeta só as sobras); (4) na fase B, a retenção de privacidade e a poda diária param totalmente. Nenhum teste cobre esse caminho: grep por 'portal-scheduler-fallback' ou 'schedulerStalled' em tests/ não encontra nada.

**Correção necessária (passo a passo, linha a linha)**

Opção A, recomendada: considerar apenas as amostras gravadas no próprio minuto do balde. O principal grava em :x0/:x5, com observed_at poucos segundos depois de bucket_at. A reserva grava em :x2/:x7, com observed_at >= bucket_at + 2 min.

1) server/student-portal/observability/health-history-v1.ts, logo após recordPortalHistoryV1 (linha 69): exportar a decisão para poder testá-la.
```ts
/** Late when the last sample written in its own bucket minute (the main scheduler's) is older than 12 min. */
export async function portalSchedulerLateV1(sql: StudentPortalPostgresSqlV1): Promise<boolean> {
  const [row] = await sql.unsafe(`SELECT coalesce(max(bucket_at) < now() - interval '12 minutes', true) AS late
    FROM system_health.portal_sample_v1
    WHERE observed_at < bucket_at + interval '2 minutes'`);
  return (row as { late?: unknown } | undefined)?.late !== false;
}
```
Se só houver amostras da reserva, max() devolve NULL, o coalesce dá true e a reserva continua rodando a cada 5 min até o principal gravar de novo. A tabela tem no máximo 30 dias × 288 linhas, então a varredura é desprezível.

2) workers/student-portal/index.ts:181-185. ANTES:
```ts
return await portalDatabaseV1(env, 'cleanup', async (sql) => {
  const [row] =
    await sql.unsafe(`SELECT coalesce(max(bucket_at) < now() - interval '12 minutes', true) AS late
    FROM system_health.portal_sample_v1`);
  return (row as { late?: unknown } | undefined)?.late !== false;
});
```
DEPOIS:
```ts
return await portalDatabaseV1(env, 'cleanup', (sql) => portalSchedulerLateV1(sql));
```
com `import { portalSchedulerLateV1 } from '../../server/student-portal/observability/health-history-v1';`.

3) index.ts:174-178: atualizar o comentário. A verificação considera só as amostras gravadas no minuto do próprio balde (as do principal), porque as da reserva (:x2/:x7) não podem contar como sinal de vida.

4) Teste em tests/student-portal/admin/history-1091.postgres.ts, que já cria a tabela pela migration e usa o owner para gravar bucket_at/observed_at (constante `insert`, linhas 40-42). Chamar portalSchedulerLateV1(adapter(portal)) com a role student_portal_app, que tem SELECT:
(a) tabela vazia: true;
(b) amostra do principal com bucket_at = date_bin('5 minutes', now() - interval '15 minutes', '2000-01-01Z') e observed_at = bucket_at + interval '10 seconds', mais uma da reserva com bucket_at = date_bin(... now() - interval '5 minutes' ...) e observed_at = bucket_at + interval '150 seconds': espera-se true (o código atual devolve false, o que reproduz o defeito);
(c) só uma amostra do principal com bucket_at = date_bin(... now() - interval '5 minutes' ...) e observed_at = bucket_at + interval '10 seconds': espera-se false.
O CHECK da tabela (observed_at >= bucket_at e < bucket_at + 5 min) aceita esses valores.

Opção B, mais simples e menos tolerante: trocar `interval '12 minutes'` por `interval '6 minutes'` na linha 183. A reserva passa a rodar a cada 5 min, mas também dispara quando o principal perde uma única amostra (hoje tolera duas). O trabalho é idempotente: ON CONFLICT e advisory lock em recordPortalHistoryV1, limpezas idempotentes.

Validação: rodar só o history-1091.postgres.ts com PORTAL_TEST_DATABASE_URL local e depois `npm run verify`/CI no head final. Em produção, numa falha do notas-onedrive-sync, o evento 'portal-scheduler-fallback' deve aparecer a cada 5 min, o histórico de saúde não deve ter baldes alternados vazios e a retenção deve rodar nos minutos múltiplos de 10.

**Ganho**

A reserva cumpre o que promete: o minuto do Portal roda a cada 5 min durante uma falha do agendador principal, sem lacunas alternadas no histórico de saúde e nos sinais e sem dobrar o atraso da outbox de live.

**Risco / cuidados da correção**

Baixo. Muda só a consulta de decisão. Se o principal voltar com atraso de mais de 2 min no minuto :x0/:x5, a amostra dele seria ignorada uma vez, o que causa no máximo uma execução extra da reserva. O trabalho é idempotente: amostra com ON CONFLICT e advisory lock, limpezas idempotentes.

<details><summary>Notas da verificação</summary>

Verificador: O defeito existe e a simulação do auditor está certa. O bucket_at vem de date_bin(statement_timestamp()) no INSERT (migration 0001:9 e health-history-v1.ts:46-47). A execução de reserva grava a amostra porque scheduledWorkV1 (index.ts:40-46) chama portalHistoryScheduledV1, e o arredondamento para múltiplo de 5 (index.ts:208) faz passar o filtro de minuto %5 (composition/health-history-v1.ts:39). A própria amostra da reserva passa então a contar como sinal de vida (index.ts:183-184), e a reserva só roda a cada 10 min. Não há teste do caminho (grep sem resultado em tests/). Ajuste necessário: a afirmação de que a limpeza não é afetada está errada em metade dos casos. A fase depende do último balde gravado pelo agendador principal. Se ele parou depois de gravar :15, a reserva roda em :27, :37... com horário arredondado para :25, :35... Como portalScheduledV1 exige minuto %10 === 0 ou pruneDue (scheduled-v1.ts:28-31), a retenção de privacidade e a poda da meia-noite (prune_publication_source_v1) deixam de rodar enquanto a falha durar. Corrijo também a linha do cron (wrangler.student-portal.jsonc:74, não 72) e sugiro um local de teste que já existe e no qual o owner grava bucket_at/observed_at (history-1091.postgres.ts). A severidade média se mantém: o efeito só aparece quando o agendador principal falha, mas nesse cenário a reserva não cumpre seu papel.

</details>

---

### BUG-047 · BAIXA · repair-orphan infere a gravação do secret Pages por deploys manuais e pode remover o certificado já gravado e publicado

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/entra-maintenance.yml:503-510`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L503-L510) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`docs/infra/ENTRA_MAINTENANCE_OIDC.md:131-141`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/ENTRA_MAINTENANCE_OIDC.md#L131-L141)<br>[`.github/workflows/entra-maintenance.yml:435-436`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L435-L436) |

**Evidência**

`````yaml
Linhas 503-510:
```bash
          response="$(gh api --method GET "repos/${GITHUB_REPOSITORY}/actions/workflows/deploy-cloudflare-pages.yml/runs?event=workflow_dispatch&branch=main&per_page=50")"
          post_candidate_success="$(jq -r --arg started "$candidate_start" '
            [.workflow_runs[] | select(.conclusion == "success" and .created_at > $started)] | length
          ' <<<"$response")"
```
O secret Pages é gravado antes do deploy (435-436). Qualquer deploy posterior, inclusive os disparados por push à main (deploy-cloudflare-pages.yml:4-6), publica esse secret. Com `cancel-in-progress: true` (deploy-cloudflare-pages.yml:13), um push durante a rotação cancela o deploy disparado (534-544) e o deploy do push publica o certificado novo.
`````

**Problema**

O guard do `repair-orphan` decide se o certificado candidato pode estar em uso olhando só deploys manuais:
```bash
          response="$(gh api --method GET "repos/${GITHUB_REPOSITORY}/actions/workflows/deploy-cloudflare-pages.yml/runs?event=workflow_dispatch&branch=main&per_page=50")"
          post_candidate_success="$(jq -r --arg started "$candidate_start" '
            [.workflow_runs[] | select(.conclusion == "success" and .created_at > $started)] | length
```
O secret Pages é gravado no passo de rotate (linhas 435-436, `secret_written=true`) antes do deploy. Qualquer deploy posterior publica esse secret, inclusive os de push (deploy-cloudflare-pages.yml:4-6).

Cenário plausível: `rotate` grava o slot X; o deploy disparado (531-544) é cancelado por um push (`cancel-in-progress: true`, deploy-cloudflare-pages.yml:13; já aconteceu no run 43633032173); o deploy do push publica o slot X novo; `gh run watch --exit-status` (544) falha. O `finalize` também recusa, porque só aceita deploy manual do mesmo SHA (565-567). Se o operador então rodar `repair-orphan`, que a documentação reserva a falhas antes da gravação, mas o workflow não impede, o guard passa e o reparo remove do Entra exatamente o certificado gravado e publicado. O runtime sobrevive pelo outro slot, mas o slot X fica quebrado até nova rotação.

Há um segundo caminho que nenhuma heurística por deploy distingue: no alvo `graph`, se o `wrangler secret put` do Worker notas (437-444) falhar depois da gravação no Pages, o passo falha com o secret já gravado, sem rollback e sem deploy. A raiz do problema é que a gravação do secret não fica registrada de forma verificável.

**Correção necessária (passo a passo, linha a linha)**

1) Registrar a gravação. Em .github/workflows/entra-maintenance.yml, logo depois de `secret_written=true` (linha 436), acrescente:
```bash
          printf '%s-%s\n' "$TARGET" "$SLOT" > "$RUNNER_TEMP/pages-secret-written"
```
No `rollback()` (linhas 372-389), antes de `rm -rf "$dir"`, acrescente:
```bash
            if [ "$status" -ne 0 ] && [ "$secret_written" = "true" ]; then
              echo "::error::Pages secret $SECRET_NAME was already written; do not run repair-orphan. Re-run the official deploy, then finalize."
            fi
```

2) Depois do passo "Deploy the exact trusted main through the official production workflow" (528-544), acrescente um passo que publica o marcador mesmo em falha ou cancelamento:
```yaml
      - name: Record Pages secret write marker
        if: always() && inputs.action == 'rotate'
        uses: actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02
        with:
          name: entra-pages-secret-written-${{ inputs.target }}-${{ inputs.slot }}
          path: ${{ runner.temp }}/pages-secret-written
          if-no-files-found: ignore
          retention-days: 3
```
É a mesma action fixada por SHA de frequency-postgres-v2.yml:60.

3) No `repair-orphan`, antes da linha 503, acrescente a recusa por marcador e mantenha a checagem atual (503-510) como está:
```bash
          marker="$(gh api --method GET "repos/${GITHUB_REPOSITORY}/actions/artifacts?name=entra-pages-secret-written-${TARGET}-${SLOT}&per_page=20")"
          written_after="$(jq -r --arg started "$candidate_start" '[.artifacts[] | select(.created_at > $started)] | length' <<<"$marker")"
          test "$written_after" = "0" || {
            echo "::error::Refusing orphan repair because the Pages secret for this slot was written after the candidate certificate; run the official deploy and finalize instead."
            exit 1
          }
```
O job write já tem `actions: write` (linha 195), que cobre a listagem de artefatos; não é preciso mudar permissões.

4) NÃO estender o filtro para deploys de push, como propunha a versão original. Isso recusaria quase todo reparo pré-secret legítimo, e o `finalize` sugerido como saída removeria o certificado antigo, que nesse caso ainda é o do secret (scripts/entra/maintenance-rotate.ts:433-452).

5) docs/infra/ENTRA_MAINTENANCE_OIDC.md:131-141: acrescente o critério "não existe marcador `entra-pages-secret-written-<alvo>-<slot>` posterior ao candidato" e a orientação "se o secret já foi gravado, rodar o deploy oficial e depois `finalize`". A correção do índice 0 (`cancel-in-progress: false`) reduz o caminho principal do cenário, mas não cobre a falha no Worker notas.

6) Validação: `bash infra/validation/run-actionlint.sh`. Rode o jq localmente com JSON sintético (`{"artifacts":[{"created_at":"2026-11-20T10:05:00Z"}]}` e candidate_start `2026-11-20T10:00:00Z`, que deve dar 1, ou seja, recusa). Um `repair-orphan` em estado limpo deve terminar `already-clean`, e a próxima rotação real deve deixar o artefato no run.

**Ganho**

O reparo deixa de remover o certificado ativo por não enxergar deploys de push, mantendo a regra declarada de 'falhar fechado'.

**Risco / cuidados da correção**

Baixo. Pode recusar mais vezes; nesses casos o caminho correto é `finalize` ou uma nova rotação.

<details><summary>Notas da verificação</summary>

Verificador: A lacuna existe. O guard (503-510) só olha deploys `event=workflow_dispatch`, mas deploys de push também publicam o secret gravado em 435-436. O cancelamento por push está comprovado no run 43633032173. Porém a correção proposta era insegura. A main tem deploys de push quase diários (98 sucessos nos últimos 100 runs); incluir push no filtro recusaria quase todo reparo legítimo de falha pré-secret. E a alternativa sugerida no fix_risk (`finalize`) removeria o certificado antigo do slot (maintenance-rotate.ts:433-452), justamente o que o secret ainda usa quando a gravação não aconteceu. O sinal correto é registrar se o secret foi gravado, o que também cobre a falha no `wrangler secret put` do Worker notas (437-444), que acontece depois da gravação no Pages.

</details>

---

### BUG-048 · BAIXA · browserBoundaryV1 testa o caminho absoluto: clonar o repo sob uma pasta /workers/, /server/ ou /functions/ quebra todo build

| Campo | Valor |
|---|---|
| Local | [`build/browser-boundary-v1.ts:7-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/build/browser-boundary-v1.ts#L7-L15) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`build/public-demo-boundary-v1.ts:36-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/build/public-demo-boundary-v1.ts#L36-L43)<br>[`tests/student-portal/frontend-security/browser-boundary.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-security/browser-boundary.test.ts) |

**Evidência**

`````ts
Linhas 8-15:
```ts
      const id = info.id.replaceAll('\\', '/');
      const server =
        /\/(?:server|functions|workers)\//u.test(id) || /\/node_modules\/postgres\//u.test(id);
      const administrative =
        /\/node_modules\/@azure\//u.test(id) ||
        /\/src\/(?:auth|features\/(?:gradebook|student-portal-admin))\//u.test(id);
      if (server || (surface === 'student' && administrative))
        this.error(`Forbidden server or restricted module in ${surface} browser bundle`);
```
`info.id` é absoluto. Prova no scratchpad: um módulo inofensivo `.../c01-demo-probe/workers/app/entry.js` (`export const ok = 1;`) derrubou o build com `RolldownError: Forbidden server or restricted module in admin browser bundle`. O mesmo padrão aparece em build/public-demo-boundary-v1.ts:37-41 (`/\/local-test\//u`).
`````

**Problema**

Se o repositório for clonado num caminho como ~/workers/ecossistema, /srv/server/ecossistema ou C:\functions\ecossistema, todos os módulos casam a regex. Os builds do Centro (vite.config.ts:8), do Portal (vite.student-portal.config.ts:10) e da demo falham com uma mensagem enganosa de "módulo de servidor proibido". O CI não é afetado (/home/runner/work/...), então o defeito só aparece no ambiente de quem desenvolve.

**Correção necessária (passo a passo, linha a linha)**

1) build/browser-boundary-v1.ts, linhas 1-8:
ANTES:
```ts
import type { Plugin } from 'vite';
...
      const id = info.id.replaceAll('\\', '/');
```
DEPOIS:
```ts
import path from 'node:path';
import type { Plugin } from 'vite';

const REPOSITORY_ROOT_V1 = path.resolve(import.meta.dirname, '..').replaceAll('\\', '/');

/** Id relative to the repository ("/server/x.ts"); ids outside it stay unchanged. */
export function repositoryModuleIdV1(id: string, root = REPOSITORY_ROOT_V1): string {
  const normalized = id.replaceAll('\\', '/');
  return normalized.startsWith(`${root}/`) ? normalized.slice(root.length) : normalized;
}
...
      const id = repositoryModuleIdV1(info.id);
```
As regexes existentes continuam iguais: o id relativo começa com '/', então '/server/x.ts' ainda casa e o prefixo do clone deixa de interferir. O uso de `import.meta.dirname` em build/ já funciona no carregamento de config do Vite (build/adm-preview-gradebook-v1.ts:11 usa o mesmo recurso).
2) build/public-demo-boundary-v1.ts:37: troque `const file = info.id.replaceAll('\\', '/');` por `const file = repositoryModuleIdV1(info.id);` e importe `repositoryModuleIdV1` de './browser-boundary-v1.ts' (o mesmo especificador com .ts que vite.public-demo.config.ts:5 usa).
3) Testes: os casos de tests/student-portal/frontend-security/browser-boundary.test.ts usam ids `/synthetic/...`, fora da raiz, e continuam passando sem alteração. Acrescente um teste puro: `expect(repositoryModuleIdV1('/home/u/workers/eco/src/main.tsx', '/home/u/workers/eco')).toBe('/src/main.tsx')` e `expect(repositoryModuleIdV1('/home/u/workers/eco/server/a.ts', '/home/u/workers/eco')).toBe('/server/a.ts')`.
4) Validação: `npx vitest run tests/student-portal/frontend-security/browser-boundary.test.ts`, `npm run build:admin`, `npm run build:student-portal-ui:bundle` e `npm run build:public-demo:bundle`.

**Ganho**

O build deixa de depender do nome das pastas acima do clone e a barreira de bundle continua igualmente rígida dentro do repositório.

**Risco / cuidados da correção**

Baixo. Para ids dentro da raiz o comportamento é idêntico, exceto pela remoção do falso positivo.

<details><summary>Notas da verificação</summary>

Verificador: Reproduzido de novo: o build de `.../c01-demo-probe/workers/app/entry.js` (`export const ok = 1;`) falhou com `RolldownError: Forbidden server or restricted module in admin browser bundle`. A causa é que `info.id` é absoluto e a regex `/\/(?:server|functions|workers)\//u` (browser-boundary-v1.ts:10) casa com pastas acima do clone. O mesmo padrão aparece em public-demo-boundary-v1.ts:37-41. A correção é correta. Os testes usam ids `/synthetic/...`, fora da raiz, e continuam iguais. `import.meta.dirname` já é usado por arquivos de build/ carregados pela config do Vite (build/adm-preview-gradebook-v1.ts:11). O plugin também é usado em vite.admin-preview.config.ts:51, que se beneficia. Afeta só o ambiente de quem desenvolve, então a severidade baixa é adequada.

</details>

---

### BUG-049 · BAIXA · Avisos da checagem noturna da poda (EVIDENCE_*) duplicam no painel: uma linha nova por noite em vez de contar repetições

| Campo | Valor |
|---|---|
| Local | [`migrations/attendance/0028_evidence_check_stored_absences_v2.sql:168-175`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0028_evidence_check_stored_absences_v2.sql#L168-L175) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X2 |
| Outros locais | [`server/attendance/failure-log-v2.ts:73-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/failure-log-v2.ts#L73-L91)<br>[`server/attendance/service-v2.ts:659-664`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L659-L664)<br>[`src/features/gradebook/import/frequency-panel-v2.tsx:570-591`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/frequency-panel-v2.tsx#L570-L591)<br>[`tests/attendance/postgres-v2.test.ts:888-920`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/postgres-v2.test.ts#L888-L920) |

**Evidência**

`````sql
0028:169-175 (corpo atual de prune_superseded_evidence_v2):
  IF NOT p_dry_run THEN
    INSERT INTO attendance.failure_v2(origin,operation,code,detail,fingerprint)
    SELECT 'admin','evidence-pruning',v.code,format('Revisar %s registro(s) no banco.',v.n),'admin|evidence-pruning|'||v.code
    FROM (VALUES('EVIDENCE_WITHOUT_ORIGIN',...),('EVIDENCE_UNPROVEN',...)) v(code,n) WHERE v.n>0;
O agrupamento do app só junta repetições em 10 minutos (failure-log-v2.ts:73-77: `WHERE fingerprint=$1 AND last_at>clock_timestamp()-interval '10 minutes'`), e a função noturna nem passa por ele.
service-v2.ts:659-664 lista cada linha dos 7 dias (`ORDER BY last_at DESC LIMIT 100`), e frequency-panel-v2.tsx:570-591 mostra uma <li> por linha, com suporte a ' · N vezes desde …' que aqui nunca é usado.
`````

**Problema**

A versão vigente de attendance.prune_superseded_evidence_v2 (0028:169-175) grava o aviso com um INSERT direto em attendance.failure_v2 a cada execução real, uma vez por noite às 03:00 UTC (collector/0010:8-12):
  INSERT INTO attendance.failure_v2(origin,operation,code,detail,fingerprint)
  SELECT 'admin','evidence-pruning',v.code,format('Revisar %s registro(s) no banco.',v.n),'admin|evidence-pruning|'||v.code
  FROM (VALUES(...)) v(code,n) WHERE v.n>0;
O agrupamento de repetições só existe no caminho do app (server/attendance/failure-log-v2.ts:73-77, `WHERE fingerprint=$1 AND last_at>clock_timestamp()-interval '10 minutes'`), e a função noturna não passa por ele. Enquanto a anomalia persistir, cada noite cria outra linha com o mesmo fingerprint. A lista 'Falhas dos últimos 7 dias' lê cada linha (service-v2.ts:659-664, `ORDER BY last_at DESC LIMIT 100`) e o painel desenha uma <li> por linha (frequency-panel-v2.tsx:570-591). O resultado são até 7 linhas iguais de 'Falta sem registro de origem' e outras 7 de 'Falta só em ficha sem aula', quando deveria haver uma linha com ' · N vezes desde …', que o painel já sabe exibir (:577-580). O ruído empurra para baixo as falhas reais do Coletor. O rule_version fixo em '0009-record-without-lesson' não é defeito: identifica a regra de poda, que a 0028 manteve, como já fizeram 0021 e 0023.

**Correção necessária (passo a passo, linha a linha)**

1) Criar migrations/attendance/0031_evidence_check_notice_once_v2.sql (ajustar o número se outro achado usar 0031) com BEGIN; SET LOCAL lock_timeout='5s'; SET LOCAL statement_timeout='60s'; e `CREATE OR REPLACE FUNCTION attendance.prune_superseded_evidence_v2(p_dry_run boolean DEFAULT false, p_note text DEFAULT NULL)`, copiando literalmente 0028:12-177 e alterando só o bloco 0028:169-175.
   ANTES:
   IF NOT p_dry_run THEN
     INSERT INTO attendance.failure_v2(origin,operation,code,detail,fingerprint)
     SELECT 'admin','evidence-pruning',v.code,format('Revisar %s registro(s) no banco.',v.n),'admin|evidence-pruning|'||v.code
     FROM (VALUES('EVIDENCE_WITHOUT_ORIGIN',(v_checks->>'occurrencesWithoutEvidence')::bigint),
                 ('EVIDENCE_UNPROVEN',(v_checks->>'unprovenRecordWithoutLesson')::bigint)) v(code,n)
     WHERE v.n>0;
   END IF;
   DEPOIS:
   IF NOT p_dry_run THEN
     WITH v(code,n) AS (VALUES('EVIDENCE_WITHOUT_ORIGIN',(v_checks->>'occurrencesWithoutEvidence')::bigint),
                              ('EVIDENCE_UNPROVEN',(v_checks->>'unprovenRecordWithoutLesson')::bigint)),
     repeated AS (
       UPDATE attendance.failure_v2 f SET last_at=clock_timestamp(),occurrences=f.occurrences+1,
         detail=format('Revisar %s registro(s) no banco.',v.n)
       FROM v WHERE v.n>0 AND f.fingerprint='admin|evidence-pruning|'||v.code
         AND f.last_at>clock_timestamp()-interval '36 hours'
       RETURNING v.code)
     INSERT INTO attendance.failure_v2(origin,operation,code,detail,fingerprint)
     SELECT 'admin','evidence-pruning',v.code,format('Revisar %s registro(s) no banco.',v.n),'admin|evidence-pruning|'||v.code
     FROM v WHERE v.n>0 AND v.code NOT IN (SELECT code FROM repeated);
   END IF;
   Manter `VALUES('0009-record-without-lesson',p_dry_run,p_note)` (0028:82) como está. O UPDATE usa o índice frequency_failure_repeat_v2(fingerprint,last_at DESC) da 0005:20. CREATE OR REPLACE preserva dono e ACL, e a 0009:205-212 continua valendo. Conferir com diff contra a 0028 que nenhuma outra linha mudou.
2) Nenhuma mudança em TypeScript nem no painel, que já exibe occurrences > 1 (frequency-panel-v2.tsx:577-580; service-v2.ts:610 já mapeia occurrences).
3) tests/attendance/synthetic-fixture-v2.ts: acrescentar `readFileSync('migrations/attendance/0031_evidence_check_notice_once_v2.sql', 'utf8'),` logo depois da linha 46 (0029). tests/attendance/native-stack-v2.integration.test.ts já lê a pasta inteira com readdirSync e não muda.
4) tests/attendance/postgres-v2.test.ts, caso 'pruning never removes evidence it cannot prove elsewhere…' (:888-918): depois das asserções atuais, chamar de novo `await pg.query('SELECT attendance.prune_superseded_evidence_v2()')` e verificar que `(await status()).failures` continua com 2 itens (EVIDENCE_UNPROVEN e EVIDENCE_WITHOUT_ORIGIN) e que `failures.every((f) => f.occurrences === 2)`. Rodar `npx vitest run tests/attendance/postgres-v2.test.ts`.
5) Validar em produção, só com leitura, depois de duas noites: `SELECT code,count(*),max(occurrences) FROM attendance.failure_v2 WHERE operation='evidence-pruning' GROUP BY code;` deve dar no máximo 1 linha por código.

**Ganho**

O painel de Frequência para de repetir o mesmo aviso até 7 vezes, e as falhas reais do Coletor ficam visíveis. A trilha prune_run_v2 volta a indicar qual versão das checagens gerou cada execução.

**Risco / cuidados da correção**

Baixo. Só muda a forma de registrar o aviso, e a poda continua igual. A migration copia o corpo inteiro da função, então é preciso conferir o diff contra a 0028 para não alterar outra linha.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe: o INSERT direto em 0028:169-175 não agrupa repetições, e o agrupamento de failure-log-v2.ts:73-77 só vale para o caminho do app, com janela de 10 minutos. Já a segunda parte do achado (rule_version fixo) não procede. 0021:78, 0023:80 e 0028:82 mantêm '0009-record-without-lesson' de propósito, porque o campo identifica a regra de poda, e o próprio cabeçalho da 0028 (linhas 6-7) diz que as regras de poda não mudaram. Também corrigi o roteiro de testes: synthetic-fixture-v2.ts enumera as migrations explicitamente (linhas 32-46), mas native-stack-v2.integration.test.ts lê a pasta com readdirSync e não precisa de mudança.

</details>

---

### BUG-050 · BAIXA · public/404.html usa <style> embutido que a CSP do próprio site bloqueia: a página de erro aparece sem estilo

| Campo | Valor |
|---|---|
| Local | [`public/404.html:9-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/public/404.html#L9-L17) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C05, X3 |
| Outros locais | [`public/`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d/public)_headers:1-2<br>[`AGENTS.md:23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/AGENTS.md#L23) |

**Evidência**

`````
public/404.html:9-17:
    <style>
      :root { font-family: system-ui, sans-serif; color: #18181b; background: #f4f4f5; }
      ...
    </style>
public/_headers:1-2 aplica a todo caminho:
/*
  Content-Security-Policy: ... style-src 'self' 'sha256-38RhXrc7EdReTKsOm23ZPOCUgniTUUcjky8QOOrQx6o='; ...
A hash do conteúdo desse <style> é 'sha256-g5H/MzQmtaznrlUJOD6iYLyYqoKmgqM2mu0esbRUDsU=' (calculada sobre o arquivo), diferente da única hash permitida (a do React Aria).
`````

**Problema**

Com um 404.html no topo, o Cloudflare Pages o serve com status 404 para qualquer caminho inexistente. A regra /* de _headers vale para essas respostas, e o navegador bloqueia o <style> por não estar na lista de hashes. A página aparece com o estilo padrão do navegador e gera violação de CSP no console. O AGENTS.md:23 manda copiar estilos embutidos para um CSS do próprio módulo, e o 404 é o único HTML estático do Centro que não segue essa regra.

**Correção necessária (passo a passo, linha a linha)**

1) Criar public/404.css com exatamente as regras das linhas 10-16.
2) Em public/404.html:9-17, ANTES: <style> ... </style> → DEPOIS: <link rel="stylesheet" href="/404.css" />. O Vite copia public/ para dist/; /404.css é 'self' e passa pela CSP.
3) Opcional: proteger contra regressão em tests/frontend-security/react-aria-style-csp.test.ts com it('static HTML has no inline style', () => expect(readFileSync('public/404.html','utf8')).not.toMatch(/<style|\sstyle=/u)).
4) Validar: npm run build:admin; conferir dist/404.css; após o deploy, abrir https://admin.escolaieda.com/caminho-inexistente e confirmar o estilo aplicado, sem 'Refused to apply inline style' no console.

**Ganho**

A página 404 passa a ser exibida como projetada, sem violação de CSP e sem criar exceção na política.

**Risco / cuidados da correção**

Muito baixo: arquivo estático novo, sem alterar a CSP.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X3** — Página 404 do Centro usa <style> embutido, bloqueado pela CSP de produção (abre sem estilo) ([`public/404.html:9-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/public/404.html#L9-L17))

  Correção proposta por esse lote:

  1) Criar public/404.css com as regras das linhas 10-16 (sem alteração).
  2) public/404.html:9-17: trocar o bloco <style> por <link rel="stylesheet" href="/404.css" />.
  3) Nenhuma mudança de CSP nos 4 locais (style-src 'self' já cobre o arquivo).
  4) Validação: em preview/produção abrir um caminho inexistente (ex.: /nao-existe.txt) e conferir no DevTools que não há violação de CSP e que a página está estilizada.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Conferido: public/404.html:9-17 tem um <style> embutido, e a hash SHA-256 do conteúdo, calculada sobre o arquivo, é 'g5H/MzQmtaznrlUJOD6iYLyYqoKmgqM2mu0esbRUDsU=', diferente da única hash permitida em public/_headers:2. public/_routes.json só envia /auth/*, /api/* e /frequency-collector/* às Functions, então o 404 é resposta estática do Pages e recebe a regra /* do _headers. O navegador bloqueia o estilo, e a página aparece sem formatação e com violação de CSP. vite.config.ts não define publicDir:false (só a demo define), então um public/404.css é copiado para dist. A correção segue AGENTS.md:23 (copiar a regra para um CSS próprio, sem afrouxar a CSP), é completa e tem risco mínimo. A severidade baixa é justa.

</details>

---

### BUG-051 · BAIXA · Parser de argumentos do operador Cloudflare não trata indexOf = -1: o default 'capabilities' fica inalcançável e um --output ausente vira nome de arquivo

| Campo | Valor |
|---|---|
| Local | [`scripts/cloudflare-operator-v1.ts:508-524`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L508-L524) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C06 |
| Outros locais | [`.github/workflows/cloudflare-on-demand.yml:143-189`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/cloudflare-on-demand.yml#L143-L189) |

**Evidência**

`````ts
scripts/cloudflare-operator-v1.ts:509-514
```ts
  const kindIndex = argv.indexOf('--token-kind');
  const outputIndex = argv.indexOf('--output');
  const operationIndex = argv.indexOf('--operation');
  const tokenKind = argv[kindIndex + 1];
  const output = argv[outputIndex + 1];
  const operation = (argv[operationIndex + 1] ?? 'capabilities') as CliOperationV1;
```
Reproduzido (somente leitura, no scratchpad): `node --experimental-strip-types scripts/cloudflare-operator-v1.ts --token-kind deploy --output ./out.json` lança `Unsupported Cloudflare operator operation`. Já `... --operation capabilities --token-kind deploy` (sem --output) passa no parse com output='--operation' e só para depois em validateAccountV1.
`````

**Problema**

scripts/cloudflare-operator-v1.ts:509-514:
```ts
  const kindIndex = argv.indexOf('--token-kind');
  const outputIndex = argv.indexOf('--output');
  const operationIndex = argv.indexOf('--operation');
  const tokenKind = argv[kindIndex + 1];
  const output = argv[outputIndex + 1];
  const operation = (argv[operationIndex + 1] ?? 'capabilities') as CliOperationV1;
```
Quando uma flag falta, indexOf devolve -1 e o código lê argv[0]. (a) Sem --operation, operation recebe o primeiro token (por exemplo '--token-kind'), que não é nullish. O default 'capabilities' só entra em uso se '--operation' for o último token sem valor, e a chamada `--token-kind deploy --output ./out.json` termina em 'Unsupported Cloudflare operator operation'. (b) Sem --output, output recebe o primeiro token. Com `--operation capabilities --token-kind deploy`, output vira '--operation', a validação da linha 515 passa e, com conta e token válidos, writeFile (535) grava o diagnóstico num arquivo chamado '--operation' no diretório corrente. O workflow (.github/workflows/cloudflare-on-demand.yml:143-189) sempre passa as três flags, então não há impacto em produção. O defeito aparece só no uso manual e é uma armadilha de manutenção, porque o default declarado não funciona.

**Correção necessária (passo a passo, linha a linha)**

scripts/cloudflare-operator-v1.ts:1-3 e 508-524. Usar o parser embutido do Node, sem dependência nova.
ANTES:
```ts
function parseArgsV1(argv: readonly string[]) {
  const kindIndex = argv.indexOf('--token-kind');
  const outputIndex = argv.indexOf('--output');
  const operationIndex = argv.indexOf('--operation');
  const tokenKind = argv[kindIndex + 1];
  const output = argv[outputIndex + 1];
  const operation = (argv[operationIndex + 1] ?? 'capabilities') as CliOperationV1;
```
DEPOIS:
```ts
import { parseArgs } from 'node:util';
...
function parseArgsV1(argv: readonly string[]) {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      'token-kind': { type: 'string' },
      output: { type: 'string' },
      operation: { type: 'string', default: 'capabilities' },
    },
    strict: true,
  });
  const tokenKind = values['token-kind'];
  const output = values.output;
  const operation = values.operation as CliOperationV1;
```
As validações seguintes (515-523) continuam iguais. No modo strict, flag desconhecida ou valor ambíguo ('--output --operation') lançam erro antes de qualquer leitura. O workflow (cloudflare-on-demand.yml:143-189) não muda, porque passa as três flags com valores. Opcional: exportar parseArgsV1 e acrescentar em tests/cloudflare-operator-v1.test.ts (a) sem --operation → operation 'capabilities'; (b) sem --output → erro 'Expected --token-kind ... --output <path>'; (c) '--output --operation capabilities --token-kind deploy' → erro.
Validação: `npm test -- tests/cloudflare-operator-v1.test.ts`, e conferir no job validate-definition do cloudflare-on-demand.yml que os testes focados continuam verdes.

**Ganho**

O default documentado passa a funcionar e acaba a gravação acidental de diagnóstico num arquivo com nome de flag.

**Risco / cuidados da correção**

Muito baixo: as invocações do workflow, que passam todas as flags, mantêm o mesmo resultado.

<details><summary>Notas da verificação</summary>

Verificador: O bug é real: indexOf devolve -1 e o código lê argv[0]. Sem --operation, operation vira '--token-kind' e o script lança 'Unsupported Cloudflare operator operation'. Sem --output, output vira o primeiro token (por exemplo '--operation') e o JSON é gravado num arquivo com esse nome. Um ponto do texto original está errado: não existe 'invocação documentada' sem --operation. docs/infra/CLOUDFLARE_OPERATOR.md só nomeia o executor, e o workflow sempre passa as três flags (cloudflare-on-demand.yml:143-189). Também há solução mais simples e padrão que um helper novo: `parseArgs` de node:util, já embutido no Node usado pelo workflow. Testei em Node 22 que ele aplica o default e rejeita '--output --operation' como ambíguo.

</details>

---
