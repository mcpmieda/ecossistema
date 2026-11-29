# Bugs e lógica

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 126 achados — CRÍTICA: 0 · ALTA: 2 · MÉDIA: 48 · BAIXA: 73 · INFO: 3

Parte 1 de 2.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [BUG-001](02-bugs-e-logica.md#bug-001--alta--recálculo-grava-resultado-errado-sem-aviso-quando-uma-fórmula-da-cadeia-não-pode-ser-decodificada) | ALTA | Recálculo grava resultado errado, sem aviso, quando uma fórmula da cadeia não pode ser decodificada | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:455-474`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L455-L474) |
| [BUG-002](02-bugs-e-logica.md#bug-002--alta--estado-público-dos-fornecedores-sempre-status-não-confirmado-redirect-error-é-recusado-pelo-workerd) | ALTA | Estado público dos fornecedores sempre 'Status não confirmado': `redirect: 'error'` é recusado pelo workerd | [`server/platform/system-health-providers-v1.ts:58-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-providers-v1.ts#L58-L80) |
| [BUG-003](02-bugs-e-logica.md#bug-003--média--a-poda-de-publication_source_v2-sobe-os-alvos-até-o-pino-da-atualização-automática-sem-conferir-a-turma-atual-e-apaga-a-edição-liberada-de-um-aluno-que-voltou-à-turma-de-origem) | MÉDIA | A poda de publication_source_v2 sobe os alvos até o pino da atualização automática sem conferir a turma atual e apaga a edição liberada de um aluno que voltou à turma de origem | [`migrations/student-portal/0026_publication_source_retention_v1.sql:35-46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/student-portal/0026_publication_source_retention_v1.sql#L35-L46) |
| [BUG-004](02-bugs-e-logica.md#bug-004--média--falhas-transitórias-de-banco-no-acesso-e-no-pareamento-do-coletor-viram-400403-pedido-inválido-ou-acesso-exigido-e-não-deixam-log) | MÉDIA | Falhas transitórias de banco no acesso e no pareamento do coletor viram 400/403 ('pedido inválido' ou 'acesso exigido') e não deixam log | [`server/collector/http-v1.ts:110-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/http-v1.ts#L110-L122) |
| [BUG-005](02-bugs-e-logica.md#bug-005--média--conselho-reviewreference-deriva-só-da-versão-da-sessão-e-não-detecta-mudança-da-fila-revisada-antes-do-fechamento) | MÉDIA | Conselho: reviewReference deriva só da versão da sessão e não detecta mudança da fila revisada antes do fechamento | [`server/gradebook/application/council/relational-council-v3.ts:79-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L79-L81) |
| [BUG-006](02-bugs-e-logica.md#bug-006--média--portão-legado-gradebook_production_enabled-repetido-em-8-handlers-e-ausente-em-4-rotas-que-também-escrevem-no-banco) | MÉDIA | Portão legado GRADEBOOK_PRODUCTION_ENABLED repetido em 8 handlers e ausente em 4 rotas que também escrevem no Banco | [`server/gradebook/http/view-preferences-routes-v1.ts:58-65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/view-preferences-routes-v1.ts#L58-L65) |
| [BUG-007](02-bugs-e-logica.md#bug-007--média--planilha-ainda-aberta-sonda-de-bloqueio-apaga-a-lista-de-origens-e-os-vínculos-indisponíveis-do-registro) | MÉDIA | Planilha ainda aberta (sonda de bloqueio) apaga a lista de origens e os vínculos indisponíveis do registro | [`server/gradebook/onedrive-sync/links/link-rules-v1.ts:222-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L222-L249) |
| [BUG-008](02-bugs-e-logica.md#bug-008--média--contador-único-de-tentativas-mistura-esperas-e-falhas-uma-falha-depois-de-3-esperas-desiste-do-vínculo) | MÉDIA | Contador único de tentativas mistura esperas e falhas: uma falha depois de 3 esperas desiste do vínculo | [`server/gradebook/onedrive-sync/links/link-rules-v1.ts:275-318`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L275-L318) |
| [BUG-009](02-bugs-e-logica.md#bug-009--média--classe-de-token-de-matriz-é-lida-e-ignorada-somarprodutofaixa61-vira-interseção-implícita) | MÉDIA | Classe de token de matriz é lida e ignorada: SOMARPRODUTO((faixa>=6)*1) vira interseção implícita | [`server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts:143-148`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/evaluate-v1.ts#L143-L148) |
| [BUG-010](02-bugs-e-logica.md#bug-010--média--índice-de-uma-faixa-de-uma-linha-com-índice-único-devolve-ref-em-vez-da-célula) | MÉDIA | ÍNDICE de uma faixa de uma linha com índice único devolve #REF! em vez da célula | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:694-708`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L694-L708) |
| [BUG-011](02-bugs-e-logica.md#bug-011--média--recálculo-parcial-zera-os-valores-pendentes-e-a-gravação-seguinte-pode-calcular-sobre-uma-célula-deixada-como-estava) | MÉDIA | Recálculo parcial zera os valores pendentes e a gravação seguinte pode calcular sobre uma célula deixada como estava | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:533-546`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L533-L546) |
| [BUG-012](02-bugs-e-logica.md#bug-012--média--achados-da-relação-gerados-no-servidor-não-limitam-classcodesubject-ao-contrato-da-auditoria-turma-com-rótulo-longo-faz-a-planilha-inteira-virar-audit-invalid) | MÉDIA | Achados da Relação gerados no servidor não limitam classCode/subject ao contrato da Auditoria: turma com rótulo longo faz a planilha inteira virar AUDIT-INVALID | [`server/gradebook/onedrive-sync/server-audit-v1.ts:180-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/server-audit-v1.ts#L180-L249) |
| [BUG-013](02-bugs-e-logica.md#bug-013--média--laço-de-alarmes-imediatos-no-coordenador-quando-há-arquivo-pendente-que-não-pode-iniciar-disjuntor-aberto-ou-arquivo-removido) | MÉDIA | Laço de alarmes imediatos no coordenador quando há arquivo pendente que não pode iniciar (disjuntor aberto ou arquivo removido) | [`server/gradebook/onedrive-sync/sync-rules-v1.ts:405-421`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-rules-v1.ts#L405-L421) |
| [BUG-014](02-bugs-e-logica.md#bug-014--média--trava-das-regras-de-grupos-espera-no-máximo-5-s-lock_timeout-da-conexão-não-os-15-s-declarados) | MÉDIA | Trava das regras de grupos espera no máximo 5 s (lock_timeout da conexão), não os 15 s declarados | [`server/platform/groups/groups-store-v1.ts:115-136`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-store-v1.ts#L115-L136) |
| [BUG-015](02-bugs-e-logica.md#bug-015--média--excluir-aluno-falha-depois-do-encerramento-da-conta-deixa-o-aluno-sem-turma-escondido-da-lista-e-sem-como-concluir) | MÉDIA | Excluir aluno: falha depois do encerramento da conta deixa o aluno sem turma, escondido da lista e sem como concluir | [`server/student-identity/reconciliation/http-v1.ts:177-191`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L177-L191) |
| [BUG-016](02-bugs-e-logica.md#bug-016--média--diferenças-do-relatório-recontam-origens-e-turmas-que-já-tinham-saído-em-relatórios-anteriores) | MÉDIA | Diferenças do relatório recontam origens e turmas que já tinham saído em relatórios anteriores | [`server/student-identity/reconciliation/prepare-v1.ts:259-279`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/prepare-v1.ts#L259-L279) |
| [BUG-017](02-bugs-e-logica.md#bug-017--média--fechamento-do-trimestre-mede-as-atividades-contra-o-teto-teórico-55-e-as-avaliações-contra-o-máximo-lançado-aluno-com-90-das-atividades-lê-que-as-atividades-foram-um-desafio) | MÉDIA | Fechamento do trimestre mede as atividades contra o teto teórico (55%) e as avaliações contra o máximo lançado: aluno com ~90% das atividades lê que 'as atividades foram um desafio' | [`server/student-portal/academic/term-closing-v1.ts:85-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L85-L96) |
| [BUG-018](02-bugs-e-logica.md#bug-018--média--encerrar-sessões-conta-e-revoga-sessões-já-expiradas-contagem-inflada-versões-e-auditoria-espúrias) | MÉDIA | 'Encerrar sessões' conta e 'revoga' sessões já expiradas (contagem inflada, versões e auditoria espúrias) | [`server/student-portal/admin/sessions-read-v2.ts:175-181`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/sessions-read-v2.ts#L175-L181) |
| [BUG-019](02-bugs-e-logica.md#bug-019--média--caches-single-flight-de-capacidade-e-revisão-de-saúde-aguardam-sem-limite-uma-promise-de-outra-requisição-e-podem-travar-o-isolate) | MÉDIA | Caches single-flight de capacidade e revisão de saúde aguardam sem limite uma promise de outra requisição e podem travar o isolate | [`server/student-portal/composition/capacity-v1.ts:15-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/capacity-v1.ts#L15-L53) |
| [BUG-020](02-bugs-e-logica.md#bug-020--média--comentário-de-frequência-mostra-já-faltou-cerca-de-0-dias-faltando-assim-pode-reprovar-por-falta-com-poucos-dias-de-histórico) | MÉDIA | Comentário de frequência mostra "Já faltou cerca de 0 dias. Faltando assim, pode reprovar por falta." com poucos dias de histórico | [`shared/attendance-contracts/frequency-comment-v2.ts:118-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-comment-v2.ts#L118-L160) |
| [BUG-021](02-bugs-e-logica.md#bug-021--média--gravação-da-auditoria-exige-e-conta-itens-que-o-servidor-descarta-no-onedrive-ultrapassar-5000-itens-recusa-a-planilha-inteira-audit-invalid) | MÉDIA | Gravação da Auditoria exige e conta itens que o servidor descarta; no OneDrive, ultrapassar 5000 itens recusa a planilha inteira (AUDIT-INVALID) | [`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:124-213`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L124-L213) |
| [BUG-022](02-bugs-e-logica.md#bug-022--média--nome-de-atividade-entre-121-e-512-caracteres-passa-na-importação-e-derruba-a-leitura-de-notas-do-portal-acima-de-500-derruba-também-o-detalhe-e-as-análises-do-banco) | MÉDIA | Nome de atividade entre 121 e 512 caracteres passa na importação e derruba a leitura de notas do Portal; acima de 500 derruba também o detalhe e as análises do Banco | [`shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts:27-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts#L27-L58) |
| [BUG-023](02-bugs-e-logica.md#bug-023--média--plano-combinado-escola--turmaaluno-pode-passar-de-40-ações-e-quebrar-a-resolução-da-política-login-e-leituras-do-aluno) | MÉDIA | Plano combinado escola + turma/aluno pode passar de 40 ações e quebrar a resolução da política (login e leituras do aluno) | [`shared/student-portal-contracts/access-schedule-v1.ts:16-90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/access-schedule-v1.ts#L16-L90) |
| [BUG-024](02-bugs-e-logica.md#bug-024--média--regra-brilhante--90-implementada-em-dois-núcleos-isbrilliantmarkv1-e-markbandv1-do-portal) | MÉDIA | Regra 'Brilhante' (≥ 90%) implementada em dois núcleos: isBrilliantMarkV1 e markBandV1 do Portal | [`shared/student-portal-contracts/brilliant-seal-v1.ts:31-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/brilliant-seal-v1.ts#L31-L35) |
| [BUG-025](02-bugs-e-logica.md#bug-025--média--conselho-não-protege-o-rascunho-trocar-de-turma-de-aluno-ou-de-ano-ou-sair-da-página-descarta-a-justificativa-digitada-sem-aviso) | MÉDIA | Conselho não protege o rascunho: trocar de turma, de aluno ou de ano, ou sair da página, descarta a justificativa digitada sem aviso | [`src/features/gradebook/council/relational-council-page-v3.tsx:883-1037`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L883-L1037) |
| [BUG-026](02-bugs-e-logica.md#bug-026--média--número-de-aluno-repetido-só-na-guia-rec-bloqueia-a-planilha-inteira-do-professor-não-só-a-turmadisciplina) | MÉDIA | Número de aluno repetido só na guia REC bloqueia a planilha inteira do professor, não só a turma/disciplina | [`src/features/gradebook/import/canonical-import-v9.ts:527-565`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/canonical-import-v9.ts#L527-L565) |
| [BUG-027](02-bugs-e-logica.md#bug-027--média--aluno-retido-em-duas-ofertas-da-mesma-turma-gera-chaves-duplicadas-e-a-auditoria-recusa-o-arquivo-inteiro) | MÉDIA | Aluno retido em duas ofertas da mesma turma gera chaves duplicadas e a Auditoria recusa o arquivo inteiro | [`src/features/gradebook/import/import-diagnostics-v1.ts:91-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-diagnostics-v1.ts#L91-L122) |
| [BUG-028](02-bugs-e-logica.md#bug-028--média--falha-no-catálogo-do-relatório-mostra-ao-usuário-o-código-técnico-em-inglês-forbidden-unauthenticated-network-error) | MÉDIA | Falha no catálogo do Relatório mostra ao usuário o código técnico em inglês ('forbidden', 'unauthenticated', 'network-error') | [`src/features/gradebook/import/student-report-import-v1.tsx:222-224`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-import-v1.tsx#L222-L224) |
| [BUG-029](02-bugs-e-logica.md#bug-029--média--visão-salva-do-desempenho-é-regravada-com-yearnull-na-montagem-e-a-seleção-do-alunoofertaprofessor-nunca-é-restaurada-após-recarregar) | MÉDIA | Visão salva do Desempenho é regravada com year:null na montagem e a seleção do aluno/oferta/professor nunca é restaurada após recarregar | [`src/features/gradebook/performance/relational-performance-page-v2.tsx:513-530`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/relational-performance-page-v2.tsx#L513-L530) |
| [BUG-030](02-bugs-e-logica.md#bug-030--média--falha-de-rede-no-reset-do-ano-deixa-a-tela-presa-em-executando-transação-protegida-rejeição-do-fetch-sem-tratamento) | MÉDIA | Falha de rede no reset do ano deixa a tela presa em 'Executando transação protegida…' (rejeição do fetch sem tratamento) | [`src/features/gradebook/settings/gradebook-settings-page-v1.tsx:73-134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/gradebook-settings-page-v1.tsx#L73-L134) |
| [BUG-031](02-bugs-e-logica.md#bug-031--média--confirmação-de-sucesso-do-reset-do-ano-some-logo-após-a-execução-página-é-remontada-pelo-epoch) | MÉDIA | Confirmação de sucesso do reset do ano some logo após a execução (página é remontada pelo epoch) | [`src/features/gradebook/settings/gradebook-settings-page-v1.tsx:128-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/gradebook-settings-page-v1.tsx#L128-L133) |
| [BUG-032](02-bugs-e-logica.md#bug-032--média--falha-ao-salvar-a-foto-reabre-o-editor-modal-sem-mostrar-o-motivo-em-conflito-novo-salvar-foto-repete-a-mesma-revisão-obsoleta) | MÉDIA | Falha ao salvar a foto reabre o editor modal sem mostrar o motivo; em conflito, novo 'Salvar foto' repete a mesma revisão obsoleta | [`src/features/student-photos/student-photo-panel-v1.tsx:243-294`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/student-photo-panel-v1.tsx#L243-L294) |
| [BUG-033](02-bugs-e-logica.md#bug-033--média--encerrar-conta-na-conciliação-fica-desabilitado-sem-saída-após-falha-não-repetível-some-sem-aviso-quando-a-leitura-falha-e-mostra-mensagens-que-não-valem-fora-da-ficha) | MÉDIA | 'Encerrar conta' na Conciliação fica desabilitado sem saída após falha não repetível, some sem aviso quando a leitura falha e mostra mensagens que não valem fora da ficha | [`src/features/student-portal-admin/accounts/account-close-v1.tsx:47-95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-close-v1.tsx#L47-L95) |
| [BUG-034](02-bugs-e-logica.md#bug-034--média--lote-de-qr-por-turma-em-produção-não-relê-a-versão-quando-um-bloco-posterior-dá-conflito) | MÉDIA | Lote de QR por turma em produção não relê a versão quando um bloco posterior dá conflito | [`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:480-529`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L480-L529) |
| [BUG-035](02-bugs-e-logica.md#bug-035--média--pdf-de-qr-da-tela-alunos-falha-quando-qualquer-conta-da-escola-muda-entre-os-lotes-de-4-alunos) | MÉDIA | PDF de QR da tela Alunos falha quando qualquer conta da escola muda entre os lotes de 4 alunos | [`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:507-521`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L507-L521) |
| [BUG-036](02-bugs-e-logica.md#bug-036--média--a-seleção-de-qr-e-de-operações-em-massa-é-descartada-a-cada-mudança-de-versão-da-escola-inclusive-após-o-próprio-lote) | MÉDIA | A seleção de QR e de operações em massa é descartada a cada mudança de versão da escola, inclusive após o próprio lote | [`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:782-784`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L782-L784) |
| [BUG-037](02-bugs-e-logica.md#bug-037--média--validade-da-prévia-em-massa-comparada-com-o-relógio-local-relógio-adiantado-bloqueia-as-operações-e-relógio-atrasado-envia-fora-do-prazo) | MÉDIA | Validade da prévia em massa comparada com o relógio local: relógio adiantado bloqueia as operações e relógio atrasado envia fora do prazo | [`src/features/student-portal-admin/accounts/student-bulk-controller-v1.ts:35-55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-bulk-controller-v1.ts#L35-L55) |
| [BUG-038](02-bugs-e-logica.md#bug-038--média--trocar-de-turma-ou-buscar-durante-uma-decisão-da-conciliação-aborta-a-gravação-em-andamento) | MÉDIA | Trocar de turma ou buscar durante uma decisão da Conciliação aborta a gravação em andamento | [`src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:398-416`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx#L398-L416) |
| [BUG-039](02-bugs-e-logica.md#bug-039--média--notas-publicadas-auditoria-e-modal-de-publicação-descrevem-regras-de-divulgação-legadas-que-o-servidor-ignora-no-modo-agenda) | MÉDIA | Notas publicadas (Auditoria) e modal de publicação descrevem regras de divulgação legadas que o servidor ignora no modo agenda | [`src/features/student-portal-admin/publication/student-publication-v1.tsx:177-254`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L177-L254) |
| [BUG-040](02-bugs-e-logica.md#bug-040--média--entrada-no-portal-agendamento-já-ocorrido-com-a-página-aberta-continua-nas-linhas-e-impede-salvar) | MÉDIA | Entrada no Portal: agendamento já ocorrido com a página aberta continua nas linhas e impede salvar | [`src/features/student-portal-admin/settings/access-plan-v1.tsx:253-292`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/access-plan-v1.tsx#L253-L292) |
| [BUG-041](02-bugs-e-logica.md#bug-041--média--grade-dos-meses-com-touch-action-none-bloqueia-a-rolagem-em-tela-de-toque-e-o-arrasto-para-pintar-não-funciona-captura-implícita-do-ponteiro) | MÉDIA | Grade dos meses com touch-action: none bloqueia a rolagem em tela de toque e o arrasto para pintar não funciona (captura implícita do ponteiro) | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.css:159-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.css#L159-L165) |
| [BUG-042](02-bugs-e-logica.md#bug-042--média--calendário-escolar-envia-acknowledgeimmediateeffect-true-sem-pedir-confirmação-quando-apaga-ou-marca-pela-primeira-vez-uma-data-principal-futura) | MÉDIA | Calendário escolar envia acknowledgeImmediateEffect: true sem pedir confirmação quando apaga ou marca pela primeira vez uma data principal futura | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:298-336`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L298-L336) |
| [BUG-043](02-bugs-e-logica.md#bug-043--média--frequência-do-portal-falta-registrada-numa-posição-ausente-da-última-cobertura-lida-do-dia-some-do-calendário-e-do-anel-e-o-dia-aparece-como-sem-falta) | MÉDIA | Frequência do Portal: falta registrada numa posição ausente da última cobertura lida do dia some do calendário e do anel, e o dia aparece como "Sem falta" | [`src/features/student-portal/redesign/frequency-page-v3.tsx:179-191`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L179-L191) |
| [BUG-044](02-bugs-e-logica.md#bug-044--média--transporte-do-portal-sessão-me-login-desafio-ativação-saída-status-não-tem-prazo-rede-travada-deixa-a-tela-presa-indefinidamente) | MÉDIA | Transporte do Portal (sessão, me, login, desafio, ativação, saída, status) não tem prazo: rede travada deixa a tela presa indefinidamente | [`src/features/student-portal/shared/transport-v1.ts:130-139`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shared/transport-v1.ts#L130-L139) |
| [BUG-045](02-bugs-e-logica.md#bug-045--média--falha-ao-baixar-frequênciahorárioocorrências-derruba-o-portal-inteiro-inclusive-as-notas) | MÉDIA | Falha ao baixar Frequência/Horário/Ocorrências derruba o Portal inteiro, inclusive as Notas | [`src/features/student-portal/shell/student-shell-v1.tsx:27-523`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L27-L523) |
| [BUG-046](02-bugs-e-logica.md#bug-046--média--a-meta-do-ano-refaz-no-navegador-a-regra-de-aprovação-com-mínimo-fixo-de-60-e-não-percebe-outro-mínimo-configurado) | MÉDIA | A Meta do ano refaz no navegador a regra de aprovação com mínimo fixo de 60 e não percebe outro mínimo configurado | [`src/features/student-portal/workspace/annual-goal-v1.tsx:8-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/annual-goal-v1.tsx#L8-L78) |
| [BUG-047](02-bugs-e-logica.md#bug-047--média--prefers-reduced-motion-não-para-o-brilho-infinito-do-ícone-de-pontos-fortes-pa-closing-sparkles) | MÉDIA | prefers-reduced-motion não para o brilho infinito do ícone de pontos fortes (.pa-closing-sparkles) | [`src/features/student-portal/workspace/student-workspace-v1.css:1096-1260`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1096-L1260) |
| [BUG-048](02-bugs-e-logica.md#bug-048--média--portal-fixa-o-mínimo-em-60-no-navegador-e-o-deduz-das-notas-contrariando-o-contrato-de-apresentação) | MÉDIA | Portal fixa o mínimo em 60% no navegador e o deduz das notas, contrariando o contrato de apresentação | [`src/features/student-portal/workspace/student-workspace-v1.tsx:63-108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L63-L108) |
| [BUG-049](02-bugs-e-logica.md#bug-049--média--portal-do-aluno-não-se-recupera-de-módulo-ausente-após-deploy-a-tela-inteira-vira-erro-sem-a-recarga-única-que-o-adm-já-faz) | MÉDIA | Portal do Aluno não se recupera de módulo ausente após deploy: a tela inteira vira erro, sem a recarga única que o ADM já faz | [`src/student-portal/diagnostic-boundary-v1.tsx:14-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/diagnostic-boundary-v1.tsx#L14-L29) |
| [BUG-050](02-bugs-e-logica.md#bug-050--média--demo-pública-do-portal-quebra-inteira-tela-branca-com-exemplo-completo-e-usar-termos-de-conclusão-desligado) | MÉDIA | Demo pública do Portal quebra inteira (tela branca) com 'Exemplo completo' e 'Usar termos de conclusão' desligado | [`src/student-portal/portal-demo-app-v1.tsx:714`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/portal-demo-app-v1.tsx#L714) |
| [BUG-051](02-bugs-e-logica.md#bug-051--baixa--repair-orphan-infere-a-gravação-do-secret-pages-por-deploys-manuais-e-pode-remover-o-certificado-já-gravado-e-publicado) | BAIXA | repair-orphan infere a gravação do secret Pages por deploys manuais e pode remover o certificado já gravado e publicado | [`.github/workflows/entra-maintenance.yml:503-510`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L503-L510) |
| [BUG-052](02-bugs-e-logica.md#bug-052--baixa--browserboundaryv1-testa-o-caminho-absoluto-clonar-o-repo-sob-uma-pasta-workers-server-ou-functions-quebra-todo-build) | BAIXA | browserBoundaryV1 testa o caminho absoluto: clonar o repo sob uma pasta /workers/, /server/ ou /functions/ quebra todo build | [`build/browser-boundary-v1.ts:7-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/build/browser-boundary-v1.ts#L7-L15) |
| [BUG-053](02-bugs-e-logica.md#bug-053--baixa--public404html-usa-style-embutido-que-a-csp-do-próprio-site-bloqueia-a-página-de-erro-aparece-sem-estilo) | BAIXA | public/404.html usa <style> embutido que a CSP do próprio site bloqueia: a página de erro aparece sem estilo | [`public/404.html:9-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/public/404.html#L9-L17) |
| [BUG-054](02-bugs-e-logica.md#bug-054--baixa--página-404-do-centro-usa-style-embutido-bloqueado-pela-csp-de-produção-abre-sem-estilo) | BAIXA | Página 404 do Centro usa <style> embutido, bloqueado pela CSP de produção (abre sem estilo) | [`public/404.html:9-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/public/404.html#L9-L17) |
| [BUG-055](02-bugs-e-logica.md#bug-055--baixa--parser-de-argumentos-do-operador-cloudflare-não-trata-indexof---1-o-default-capabilities-fica-inalcançável-e-um---output-ausente-vira-nome-de-arquivo) | BAIXA | Parser de argumentos do operador Cloudflare não trata indexOf = -1: o default 'capabilities' fica inalcançável e um --output ausente vira nome de arquivo | [`scripts/cloudflare-operator-v1.ts:508-524`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-operator-v1.ts#L508-L524) |
| [BUG-056](02-bugs-e-logica.md#bug-056--baixa--pós-condição-do-add-espera-só-5-s-sem-pause-injetável-se-falhar-o-rollback-não-roda-e-fica-um-certificado-órfão) | BAIXA | Pós-condição do add espera só ~5 s, sem pause injetável; se falhar, o rollback não roda e fica um certificado órfão | [`scripts/entra/maintenance-rotate.ts:332-350`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-rotate.ts#L332-L350) |
| [BUG-057](02-bugs-e-logica.md#bug-057--baixa--maintenance-rotate-devolve-keyids-de-antes-do-patch-que-o-próprio-graph-já-reatribuiu) | BAIXA | maintenance-rotate devolve keyIds de antes do PATCH, que o próprio Graph já reatribuiu | [`scripts/entra/maintenance-rotate.ts:352-360`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/entra/maintenance-rotate.ts#L352-L360) |
| [BUG-058](02-bugs-e-logica.md#bug-058--baixa--hoje-da-frequência-e-o-corte-de-datas-do-coletor-seguem-o-fuso-da-agenda-do-coletor-e-não-school_time_zone_v1) | BAIXA | 'Hoje' da Frequência e o corte de datas do Coletor seguem o fuso da agenda do Coletor, e não SCHOOL_TIME_ZONE_V1 | [`server/attendance/service-v2.ts:884-890`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L884-L890) |
| [BUG-059](02-bugs-e-logica.md#bug-059--baixa--markpreferredwait-grava-em-device_status_v2-numa-transação-sem-o-lock-do-reset-anual-e-uma-falha-dela-troca-o-lease-busy-por-erro-503) | BAIXA | markPreferredWait grava em device_status_v2 numa transação sem o lock do reset anual, e uma falha dela troca o 'lease-busy' por erro 503 | [`server/attendance/service-v2.ts:1473-1481`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1473-L1481) |
| [BUG-060](02-bugs-e-logica.md#bug-060--baixa--conselho-recalcula-o-motivo-de-inelegibilidade-com-precedência-diferente-do-núcleo-nc-antes-de-rr-e-grava-o-motivo-errado-no-fechamento) | BAIXA | Conselho recalcula o motivo de inelegibilidade com precedência diferente do núcleo (N/C antes de R/R) e grava o motivo errado no fechamento | [`server/gradebook/application/council/relational-council-v3.ts:153-173`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L153-L173) |
| [BUG-061](02-bugs-e-logica.md#bug-061--baixa--resumo-da-importação-notas-novas-n-soma-histórico-cadastro-e-relação-demais-campos-do-resumo-são-constantes-legadas) | BAIXA | Resumo da importação: 'Notas novas (N)' soma histórico, cadastro e Relação; demais campos do resumo são constantes legadas | [`server/gradebook/application/import/relational-import-writer.ts:129-146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L129-L146) |
| [BUG-062](02-bugs-e-logica.md#bug-062--baixa--contsesomase-com-critério-numérico-não-conta-número-guardado-como-texto-ao-contrário-do-mesmo-critério-escrito-como-texto) | BAIXA | CONT.SE/SOMASE com critério numérico não conta número guardado como texto, ao contrário do mesmo critério escrito como texto | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:222-238`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L222-L238) |
| [BUG-063](02-bugs-e-logica.md#bug-063--baixa--procv-ignora-erro-no-4º-argumento-e-0-1-dá-núm-em-vez-de-div0) | BAIXA | PROCV ignora erro no 4º argumento e 0^-1 dá #NÚM! em vez de #DIV/0! | [`server/gradebook/onedrive-sync/links/recalc/functions-v1.ts:672`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/functions-v1.ts#L672) |

## Achados

### BUG-001 · ALTA · Recálculo grava resultado errado, sem aviso, quando uma fórmula da cadeia não pode ser decodificada

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:455-474`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L455-L474) |
| Categoria | bug |
| Severidade | ALTA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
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

</details>

---

### BUG-002 · ALTA · Estado público dos fornecedores sempre 'Status não confirmado': `redirect: 'error'` é recusado pelo workerd

| Campo | Valor |
|---|---|
| Local | [`server/platform/system-health-providers-v1.ts:58-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-providers-v1.ts#L58-L80) |
| Categoria | bug |
| Severidade | ALTA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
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

</details>

---

### BUG-003 · MÉDIA · A poda de publication_source_v2 sobe os alvos até o pino da atualização automática sem conferir a turma atual e apaga a edição liberada de um aluno que voltou à turma de origem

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

### BUG-004 · MÉDIA · Falhas transitórias de banco no acesso e no pareamento do coletor viram 400/403 ('pedido inválido' ou 'acesso exigido') e não deixam log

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

### BUG-005 · MÉDIA · Conselho: reviewReference deriva só da versão da sessão e não detecta mudança da fila revisada antes do fechamento

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/council/relational-council-v3.ts:79-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L79-L81) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

A referência de revisão é função pura de (ano, turma, versão). Como mutate já recusa expectedVersion diferente da versão atual (linha 760) e a UI envia versão e referência tiradas do mesmo workspace, o ramo 'review-conflict' (681-682) é inalcançável no fluxo real. A versão da sessão só muda com comandos do Conselho; importações manuais e a sincronização automática do OneDrive alteram notas, AM/REC, elegibilidade e resultado calculado sem tocar em conselho_sessao. No fechamento, closeSessionV3 relê o workspace e grava conselho_fechamento e conselho_fechamento_item (elegível, motivo, decisão, votos) com o estado atual, que pode diferir do que o Conselho conferiu. A mensagem da UI promete detectar 'a fila mudou', mas isso não acontece.

**Correção necessária (passo a passo, linha a linha)**

1) relational-council-v3.ts:1-4: importar `yearResetDigestV1` de '../../../student-portal/integration/year-reset/proof-v1' (já usado por relation-movement-review-v9.ts).
2) relational-council-v3.ts:79-81 ANTES:
  function reviewReference(year, classId, version): string { return `council-review:${year}:${classId}:${version}`; }
DEPOIS:
  async function reviewReference(year: number, classId: number, version: number, students: readonly RelationalCouncilStudentV3[]): Promise<string> {
    const reviewed = students.map((s) => [s.id, s.eligibility.code, s.calculatedResult, s.decision?.code ?? null, s.vote?.favoraveis ?? null, s.vote?.contrarios ?? null]);
    const digest = await yearResetDigestV1(JSON.stringify(reviewed));
    return `council-review:${year}:${classId}:${version}:${digest.slice(0, 32)}`;
  }
3) relational-council-v3.ts:353 ANTES `reviewReference: reviewReference(year, classId, version),` DEPOIS `reviewReference: await reviewReference(year, classId, version, students),` (readWorkspace já é async e `students` é montado nas linhas 270-333, antes do return).
4) Manter a checagem 681-682, que passa a ser significativa.
5) Contrato: sem mudança de forma (z.string().trim().min(8).max(200) em shared/gradebook-contracts/council/relational-council-v3.ts:89 e :192; a nova referência tem cerca de 70 caracteres). A UI só ecoa o valor recebido.
6) Testes: em relational-council-service-v3.test.ts acrescentar caso em que, entre a leitura do workspace e o 'close', uma nota/fechamento sintético muda a elegibilidade ou o resultado e o fechamento com a referência antiga retorna 'review-conflict'; trocar o literal 'council-review:2026:10:5' (linha 306) pela referência obtida de um workspace anterior. Os literais em relational-council-review-fixes-v3.test.ts (66,157,178,214,392) e relational-council-ui-v3.test.ts (68,159,180,216) são mocks de UI e podem permanecer.
7) Validar com npm run verify e, no ambiente real, abrir o Conselho de uma turma, alterar um AM pela importação e tentar fechar: deve aparecer 'A revisão mudou...'.

**Ganho**

O fechamento do Conselho, registro acadêmico permanente, passa a exigir que o snapshot gravado seja exatamente o que foi conferido. O código de conflito existente deixa de ser inalcançável.

**Risco / cuidados da correção**

Baixo. Muda apenas o valor opaco da referência. Fechamentos simultâneos a importações passam a pedir nova conferência, que é o comportamento prometido pela mensagem.

---

### BUG-006 · MÉDIA · Portão legado GRADEBOOK_PRODUCTION_ENABLED repetido em 8 handlers e ausente em 4 rotas que também escrevem no Banco

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/http/view-preferences-routes-v1.ts:58-65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/view-preferences-routes-v1.ts#L58-L65) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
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

---

### BUG-007 · MÉDIA · Planilha ainda aberta (sonda de bloqueio) apaga a lista de origens e os vínculos indisponíveis do registro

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

### BUG-008 · MÉDIA · Contador único de tentativas mistura esperas e falhas: uma falha depois de 3 esperas desiste do vínculo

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

### BUG-009 · MÉDIA · Classe de token de matriz é lida e ignorada: SOMARPRODUTO((faixa>=6)*1) vira interseção implícita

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

### BUG-010 · MÉDIA · ÍNDICE de uma faixa de uma linha com índice único devolve #REF! em vez da célula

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

### BUG-012 · MÉDIA · Achados da Relação gerados no servidor não limitam classCode/subject ao contrato da Auditoria: turma com rótulo longo faz a planilha inteira virar AUDIT-INVALID

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/server-audit-v1.ts:180-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/server-audit-v1.ts#L180-L249) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

Quando uma oferta tem turma com 25–32 caracteres (rótulo livre em K3, sem código de turma reconhecível — exatamente o caso de 'turma não está na Relação') ou disciplina com mais de 160 caracteres, o item acrescentado pelo servidor viola o contrato da Auditoria. writeAuditV1 grava o snapshot antes das notas; o snapshot é recusado e a leitura inteira termina como 'rejected/AUDIT-INVALID': nenhuma nota de nenhuma turma da planilha é gravada, a memória é apagada e a Auditoria não mostra o achado que explicaria o problema (o operador só vê o código técnico no painel). A leitura manual não sofre isso porque o cliente corta os campos.

**Correção necessária (passo a passo, linha a linha)**

Aplicar no servidor o mesmo corte do cliente, no ponto em que o snapshot é montado (e não nos itens, porque unbound-students-v1.ts:68-73 reaproveita item.classCode para os avisos da importação manual, que aceitam 32 caracteres):
1) write-prepared-v1.ts:216-217 — ANTES:
```ts
const audit = context.input.origin === undefined ? base : { ...base, origin: context.input.origin };
```
DEPOIS:
```ts
const bounded = { ...base, diagnostics: base.diagnostics.map(boundAuditLocationV1) };
const audit = context.input.origin === undefined ? bounded : { ...bounded, origin: context.input.origin };
```
2) Para não duplicar a regra, extrair de src/features/gradebook/import/import-diagnostics-v1.ts:741-753 o mapeamento de limites para uma função exportada (ex.: `boundAuditLocationV1(item)`, mantendo `bounded(value, max)`) e usá-la tanto em gradebookImportDiagnosticsAuditRequestV1 quanto em writeAuditV1 (o servidor já importa src/features/gradebook/import em teacher-workbook-preparation-v1.ts).
3) Opcional: remover o `.slice(0, 24)` redundante de server-audit-v1.ts:325.
Testes: tests/gradebook/onedrive-sync/process-workbook-v1.test.ts (ou server-audit-v1.test.ts) com turmaCodigo de 30 caracteres ausente da Relação: recordAudit recebe classCode com 24 caracteres, o resultado não é AUDIT-INVALID e o pedido segue para o banco (que recusa a turma como na importação manual). Validar com vitest no arquivo alterado.

**Ganho**

A planilha com rótulo de turma incomum passa a ter o achado correto na Auditoria e as demais regras seguem como na importação manual, em vez de falhar silenciosamente como AUDIT-INVALID.

**Risco / cuidados da correção**

Baixo: só trunca campos de exibição da Auditoria; chaves (key) continuam completas e únicas.

---

### BUG-013 · MÉDIA · Laço de alarmes imediatos no coordenador quando há arquivo pendente que não pode iniciar (disjuntor aberto ou arquivo removido)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/sync-rules-v1.ts:405-421`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-rules-v1.ts#L405-L421) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-014 · MÉDIA · Trava das regras de grupos espera no máximo 5 s (lock_timeout da conexão), não os 15 s declarados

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

### BUG-015 · MÉDIA · Excluir aluno: falha depois do encerramento da conta deixa o aluno sem turma, escondido da lista e sem como concluir

| Campo | Valor |
|---|---|
| Local | [`server/student-identity/reconciliation/http-v1.ts:177-191`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L177-L191) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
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

### BUG-017 · MÉDIA · Fechamento do trimestre mede as atividades contra o teto teórico (55%) e as avaliações contra o máximo lançado: aluno com ~90% das atividades lê que 'as atividades foram um desafio'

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

### BUG-018 · MÉDIA · 'Encerrar sessões' conta e 'revoga' sessões já expiradas (contagem inflada, versões e auditoria espúrias)

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/sessions-read-v2.ts:175-181`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/sessions-read-v2.ts#L175-L181) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-019 · MÉDIA · Caches single-flight de capacidade e revisão de saúde aguardam sem limite uma promise de outra requisição e podem travar o isolate

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/composition/capacity-v1.ts:15-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/capacity-v1.ts#L15-L53) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-020 · MÉDIA · Comentário de frequência mostra "Já faltou cerca de 0 dias. Faltando assim, pode reprovar por falta." com poucos dias de histórico

| Campo | Valor |
|---|---|
| Local | [`shared/attendance-contracts/frequency-comment-v2.ts:118-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-comment-v2.ts#L118-L160) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

A frase 'will-pass' projeta a taxa recente (`recentRate`) sobre todos os dias letivos restantes sem exigir uma amostra mínima. No início do ano letivo (ou nas primeiras semanas de um aluno), um único dia com 2 faltas em 5 aulas gera recentRate = 0,4, e 0,4 × 199 ≈ 80 dias ultrapassa o limite de 50. Como `shown = Math.round(0,4) = 0`, a família lê no Portal 'Já faltou cerca de 0 dias. Faltando assim, pode reprovar por falta.'. A frase é contraditória e alarmista, sai de um cálculo sobre um único dia e aparece no topo da Frequência para pais e alunos. Os testes atuais (tests/attendance/frequency-comment-v2.test.ts) só cobrem um ano com 20 ou mais dias úteis passados, por isso o caso não é detectado.

**Correção necessária (passo a passo, linha a linha)**

1) shared/attendance-contracts/frequency-comment-v2.ts:156. Só projete quando houver amostra suficiente e pelo menos 1 dia arredondado de falta. ANTES:
  if (absenceDays + recentRate * remainingSchoolDays > limit)
DEPOIS:
  if (
    shown >= 1 &&
    recent.length >= RECENT_WEEKDAYS &&
    absenceDays + recentRate * remainingSchoolDays > limit
  )
O número mínimo de dias (aqui RECENT_WEEKDAYS = 20, ou seja, as 4 semanas que o próprio comentário usa como 'recentes') é uma regra de produto ligada às decisões do responsável de 22/10/2026. Confirme o número na issue antes de integrar; a guarda `shown >= 1` é a correção mínima indiscutível.
2) Por coerência, as frases 'over-limit' (linha 154) e 'near-limit' (linha 163) já exigem absenceDays ≥ 12,5 ou ≥ 30 e não precisam de ajuste.
3) Teste: em tests/attendance/frequency-comment-v2.test.ts, adicione um caso sintético com um único dia útil passado (5 aulas, 2 X), schoolDays 200 e remainingSchoolDays 199, esperando `null` (ou uma frase sem '0 dias'). Adicione outro com 20 dias úteis em que a projeção ainda dispare 'will-pass'.
4) Validar: `npx vitest run tests/attendance/frequency-comment-v2.test.ts tests/attendance/frequency-comment-open-day-v2.test.ts`. O núcleo é único (o servidor em server/attendance/service-v2.ts:516 e a demo em src/student-portal/demo-data-v3.ts:245 usam a mesma função), então não há segundo cálculo a ajustar.

**Ganho**

Evita mensagem enganosa e alarmista para famílias no começo do ano ou com histórico curto. Mantém a regra num único núcleo.

**Risco / cuidados da correção**

Baixo. Muda só quando a frase aparece. Exige confirmar com o responsável o tamanho mínimo da amostra.

---

### BUG-021 · MÉDIA · Gravação da Auditoria exige e conta itens que o servidor descarta; no OneDrive, ultrapassar 5000 itens recusa a planilha inteira (AUDIT-INVALID)

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/imports/import-diagnostics-v1.ts:124-213`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-diagnostics-v1.ts#L124-L213) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C21 |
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

O contrato de escrita da Auditoria obriga cada item a trazer `message` e `recommendedAction` e conta todos os itens contra os limites de 5000 itens e 1,5 MB. Entram na conta também os avisos técnicos, como `source-unavailable`, gerados por célula de fórmula sem resultado salvo, cada um com textos de cerca de 100 a 200 caracteres. O servidor joga fora os avisos não acionáveis e todos os textos (a leitura recompõe os textos pelo código, em import-diagnostics.ts:76-77) e também ignora `slot`. Consequências: (a) a fotografia pode ser recusada inteira por itens e bytes que nunca seriam gravados. Uma planilha de professor salva sem cache de fórmulas gera cerca de 7 avisos por aluno e oferta (AM nos 3 trimestres e R/S/T/U da recuperação); um professor com cerca de 18 ofertas de 40 alunos passa de 5000. (b) No fluxo do OneDrive, `writeAuditV1` roda antes de `persist` (write-prepared-v1.ts:316-322), então a recusa da Auditoria vira 'rejected AUDIT-INVALID' e as notas da planilha não são gravadas. A recusa se repete a cada sincronização, porque é determinística. (c) Na importação manual, o corpo de 1,5 MB é atingido antes, cerca de 3000 itens de aproximadamente 500 bytes, e os achados bloqueantes daquele arquivo não chegam à Auditoria. Além disso, o tráfego e a validação incluem texto redundante a cada importação.

**Correção necessária (passo a passo, linha a linha)**

Abrir issue [BN][CONTRATO], porque o contrato é compartilhado (regra do AGENTS.md).
1) src/features/gradebook/import/import-diagnostics-v1.ts:741 (gradebookImportDiagnosticsAuditRequestV1): filtre antes de serializar, com a mesma regra do servidor. ANTES:
    diagnostics: diagnostics.map(({ studentName: _studentName, ...value }) => ({
DEPOIS:
    diagnostics: actionableGradebookImportDiagnosticsV1(diagnostics).map(({ studentName: _studentName, message: _m, recommendedAction: _a, slot: _s, ...value }) => ({
A função `actionableGradebookImportDiagnosticsV1` já existe no mesmo arquivo, na linha 710. Mantenha o filtro do servidor (import-diagnostics-snapshot-v1.ts:59-65) como defesa.
2) shared/gradebook-contracts/imports/import-diagnostics-v1.ts: separe o item de escrita do item de leitura. Crie `GradebookImportDiagnosticWriteItemV1 = Omit<GradebookImportDiagnosticAuditItemV1, 'message' | 'recommendedAction' | 'slot'>`, use-o em `GradebookImportDiagnosticsAuditRequestV1.diagnostics` (linha 83) e faça `isDiagnosticItem` aceitar `message`/`recommendedAction` opcionais na escrita, por exemplo com um parâmetro `forWrite` (validação nas linhas 164-166 só quando `!forWrite`). `isAuditRecord` (linha 216) continua exigindo os textos, que o servidor preenche na leitura.
3) Ajuste quem monta itens com texto: server/gradebook/onedrive-sync/server-audit-v1.ts:27-35, 183-197, 205-215 e 238-245 e `wrongYearAuditV1` (src/features/gradebook/import/import-diagnostics-v1.ts:758-773), removendo `message`/`recommendedAction`. O texto personalizado com `${expectedYear}` já não é gravado hoje.
4) A impressão digital do OneDrive (write-prepared-v1.ts:217-222) muda uma vez após o deploy e causa uma regravação por planilha, o que é aceitável.
5) Testes: atualize os testes de contrato e snapshot (tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts e testes de import-diagnostics). Inclua um caso sintético com mais de 5000 avisos `source-unavailable` e 1 bloqueante, esperando que a requisição contenha só o bloqueante e seja aceita.
6) Validar: `npm run verify` no head final. Em produção, uma planilha sem cache de fórmulas deixa de resultar em AUDIT-INVALID.

**Ganho**

Elimina a recusa determinística de planilhas grandes no OneDrive e a perda de achados na importação manual. Reduz o corpo da requisição em boa parte, porque textos e avisos técnicos deixam de viajar.

**Risco / cuidados da correção**

Médio. Muda contrato compartilhado entre navegador, Pages Function e worker do OneDrive, que precisam ser publicados juntos. Requer issue [BN][CONTRATO].

---

### BUG-022 · MÉDIA · Nome de atividade entre 121 e 512 caracteres passa na importação e derruba a leitura de notas do Portal; acima de 500 derruba também o detalhe e as análises do Banco

| Campo | Valor |
|---|---|
| Local | [`shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts:27-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts#L27-L58) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-023 · MÉDIA · Plano combinado escola + turma/aluno pode passar de 40 ações e quebrar a resolução da política (login e leituras do aluno)

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/access-schedule-v1.ts:16-90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/access-schedule-v1.ts#L16-L90) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-024 · MÉDIA · Regra 'Brilhante' (≥ 90%) implementada em dois núcleos: isBrilliantMarkV1 e markBandV1 do Portal

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/brilliant-seal-v1.ts:31-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/brilliant-seal-v1.ts#L31-L35) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C23 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.tsx:709-723`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L709-L723)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:870`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L870) |

**Evidência**

`````ts
brilliant-seal-v1.ts:31-35
  export function isBrilliantMarkV1(mark: MarkV1 | undefined): boolean {
    if (mark?.kind !== 'score' || mark.meetsMinimum !== true || !mark.maximum) return false;
    // ≥ 90% ⇔ 10·value ≥ 9·maximum, in milli units to stay exact.
    return Math.round(mark.value * 1000) * 10 >= Math.round(mark.maximum * 1000) * 9;
  }
src/features/student-portal/workspace/student-workspace-v1.tsx:713-716
  const milli = (amount: number) => Math.round(amount * 1000);
  // ≥ 90% ⇔ 10·value ≥ 9·maximum; ...
  if (meetsMinimum && brilliantAllowed && milli(value) * 10 >= milli(maximum) * 9)
    return 'brilliant';
Grep: isBrilliantMarkV1 não é importado por nenhum arquivo fora de brilliant-seal-v1.ts (0 em produção, 0 em testes).
`````

**Problema**

O comentário do próprio núcleo diz que o selo segue 'the same rule as the Brilhante band', mas a faixa 'Brilhante' das atividades e do trimestre (markBandV1/partialBandV1, usados em student-workspace-v1.tsx:748 e :870) recalcula o limiar de 90% por conta própria em vez de chamar isBrilliantMarkV1. Hoje as fórmulas coincidem; qualquer ajuste futuro (limiar, arredondamento, tratamento de maximum) feito em um só lugar fará o aluno ver a etiqueta 'Brilhante' sem o selo correspondente (ou o contrário). AGENTS.md exige que uma regra acadêmica exista em um único núcleo e que a interface não crie cálculo concorrente.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/student-portal/workspace/student-workspace-v1.tsx: importar isBrilliantMarkV1 de '../../../../shared/student-portal-contracts/brilliant-seal-v1' (o arquivo já importa earnsSealV1/earnsAssessmentSealV1 desse módulo, linhas 38-39).
2) Em markBandV1 (linhas 709-718):
   ANTES:
     if (meetsMinimum && brilliantAllowed && milli(value) * 10 >= milli(maximum) * 9)
       return 'brilliant';
   DEPOIS:
     if (brilliantAllowed && isBrilliantMarkV1(mark)) return 'brilliant';
   O tipo é compatível: earnsAssessmentSealV1 já passa partial.mark para isBrilliantMarkV1 (brilliant-seal-v1.ts:78).
3) Atualizar o comentário das linhas 711-714 para citar o núcleo em vez de repetir a fórmula de 90% (as faixas de 80% e 40% continuam locais, pois são só apresentação).
4) Testes: os testes de faixas/selos existentes (tests/student-portal/** que cobrem brilliantSealCountV1) devem continuar verdes; acrescentar um caso pontual em que a etiqueta e o selo de uma AV com 9,0/10 e meetsMinimum true coincidam. Validar com npm run verify.

**Ganho**

Uma única definição do limiar Brilhante para selo e etiqueta, conforme a regra do projeto; elimina o risco de divergência visível ao aluno.

**Risco / cuidados da correção**

Muito baixo: substituição por função equivalente já exportada.

---

### BUG-025 · MÉDIA · Conselho não protege o rascunho: trocar de turma, de aluno ou de ano, ou sair da página, descarta a justificativa digitada sem aviso

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/council/relational-council-page-v3.tsx:883-1037`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-page-v3.tsx#L883-L1037) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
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

### BUG-026 · MÉDIA · Número de aluno repetido só na guia REC bloqueia a planilha inteira do professor, não só a turma/disciplina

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

### BUG-027 · MÉDIA · Aluno retido em duas ofertas da mesma turma gera chaves duplicadas e a Auditoria recusa o arquivo inteiro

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

### BUG-028 · MÉDIA · Falha no catálogo do Relatório mostra ao usuário o código técnico em inglês ('forbidden', 'unauthenticated', 'network-error')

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

### BUG-029 · MÉDIA · Visão salva do Desempenho é regravada com year:null na montagem e a seleção do aluno/oferta/professor nunca é restaurada após recarregar

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/relational-performance-page-v2.tsx:513-530`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/relational-performance-page-v2.tsx#L513-L530) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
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

### BUG-030 · MÉDIA · Falha de rede no reset do ano deixa a tela presa em 'Executando transação protegida…' (rejeição do fetch sem tratamento)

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

### BUG-031 · MÉDIA · Confirmação de sucesso do reset do ano some logo após a execução (página é remontada pelo epoch)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/settings/gradebook-settings-page-v1.tsx:128-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/gradebook-settings-page-v1.tsx#L128-L133) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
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

### BUG-032 · MÉDIA · Falha ao salvar a foto reabre o editor modal sem mostrar o motivo; em conflito, novo 'Salvar foto' repete a mesma revisão obsoleta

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

### BUG-033 · MÉDIA · 'Encerrar conta' na Conciliação fica desabilitado sem saída após falha não repetível, some sem aviso quando a leitura falha e mostra mensagens que não valem fora da ficha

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

### BUG-034 · MÉDIA · Lote de QR por turma em produção não relê a versão quando um bloco posterior dá conflito

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:480-529`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L480-L529) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C32 |
| Outros locais | [`src/features/student-portal-admin/credentials/class-qr-v1.tsx:64-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/class-qr-v1.tsx#L64-L74)<br>[`src/features/student-portal-admin/credentials/class-qr-v1.tsx:120`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/class-qr-v1.tsx#L120)<br>[`src/features/student-portal-admin/credentials/qr-batch-tools-v1.tsx:157-158`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-batch-tools-v1.tsx#L157-L158)<br>[`src/features/student-portal-admin/credentials/qr-batch-tools-v1.tsx:226-229`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-batch-tools-v1.tsx#L226-L229)<br>[`src/features/student-portal-admin/credentials/qr-operation-v1.ts:144-158`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-operation-v1.ts#L144-L158)<br>[`src/features/student-portal-admin/credentials/qr-operation-v1.ts:290-295`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-operation-v1.ts#L290-L295)<br>[`server/student-portal/admin/common-v1.ts:17-23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/common-v1.ts#L17-L23)<br>[`server/student-portal/admin/batches-v1.ts:124-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/batches-v1.ts#L124-L125)<br>[`tests/student-portal/ui/credentials/student-credentials-v1.test.ts:150-170`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/student-credentials-v1.test.ts#L150-L170) |

**Evidência**

`````tsx
student-accounts-v1.tsx:507-521 (único caminho de produção da emissão de QR por turma):
<QrBatchToolsV1
  key={qrClass.classId}
  client={client}
  accounts={accounts}
  selected={selected}
  academicYear={qrClass.academicYear}
  classId={qrClass.classId}
  scopeVersion={current.scopeVersion}
  label={label}
  canWrite={canWrite}
  pendingBirth={pendingBirth}
  hasMore={Boolean(current.nextCursor)}
  onCommitted={onCommitted}
  onAuthorizationLost={onAuthorizationLost}
/>
Aqui não se passa readScopeVersion. Já class-qr-v1.tsx:120 passa `readScopeVersion={readScopeVersion}`.
qr-operation-v1.ts:290-295 divide o lote em blocos de 4 (`offset += 4`), e qr-operation-v1.ts:156 diz `if (!conflict || !readVersion || !cards?.length || refreshed === captured) throw error;`.
No servidor, common-v1.ts:18-19 soma `version` de TODAS as contas de 2026, e batches-v1.ts:124 exige `accountsScopeVersionV1(tx) === command.expectedVersion`. A ativação do primeiro acesso de qualquer aluno incrementa a versão da conta (auth-service-v1.ts:608-615).
`````

**Problema**

A versão enviada em cada bloco do qr-batch é a da escola inteira. Se qualquer conta de outra turma mudar entre dois blocos (um aluno ativa o primeiro acesso, outro operador grava algo), o bloco seguinte recebe 'conflict'. O mecanismo que relê a versão e repete o bloco uma vez (retryWithNewVersion) só funciona com `readVersion`, e só ClassQrV1 o fornece. ClassQrV1 não é alcançável em produção (ver achado próprio). O teste que comprova a recuperação ('repeats a later chunk once with the version read again after a school-wide change', student-credentials-v1.test.ts:150) cobre esse componente morto. Na tela real (Alunos → turma → QR code), uma turma de 40 alunos vira 10 requisições sequenciais. Durante campanhas de primeiro acesso, o PDF falha no meio com 'A turma mudou', embora a recuperação tenha sido projetada e testada.

**Correção necessária (passo a passo, linha a linha)**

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

**Ganho**

A emissão de QR por turma em produção passa a tolerar mudanças em outras turmas durante o lote, como já foi projetado. Evita PDFs interrompidos e repetições manuais em períodos de primeiro acesso.

**Risco / cuidados da correção**

Baixo: reaproveita o mecanismo existente (uma única releitura, o servidor ainda confere cada conta). A única dependência nova é a leitura com limit 1, que já é usada em ClassQrV1.

<details><summary>Notas da verificação</summary>

Verificador: Conferi no commit atual. student-accounts-v1.tsx:507-521 monta QrBatchToolsV1 sem readScopeVersion, e esse é o único caminho de produção: a área 'credentials' monta StudentAccountsV1 (student-portal-admin-page.tsx:230-232). Só class-qr-v1.tsx:120 passa a prop. Em qr-operation-v1.ts:156, retryWithNewVersion relança o erro quando readVersion não existe. O lote é dividido em blocos de 4 (291-296), e cada bloco seguinte usa a versão devolvida pelo anterior (190). O servidor compara a versão da escola inteira (common-v1.ts:17-23; batches-v1.ts:124-125), e a ativação do primeiro acesso incrementa account.version (auth-service-v1.ts:608-615). A janela de conflito existe entre um bloco e outro, não durante todo o lote. Mesmo assim, em campanhas de primeiro acesso, a falha 'A turma mudou' no meio do lote é plausível, e o mecanismo de recuperação, já testado, nunca é usado em produção. A severidade média é justa: a falha é recuperável e não corrompe dados. A correção está correta: a leitura com limit 1 do escopo props.query.scope (escola) devolve o mesmo scopeVersion, e o useCallback é necessário porque qr-batch-tools-v1.tsx:229 recria a operação quando a função muda. Detalhe do teste: accountsMockV1 (tests/student-portal/ui/accounts/fixtures-v1.ts:61-75, 157-160) tem scopeVersion fixo em 4 e não trata qr-batch. O teste portado precisa das opções `query` (para variar o scopeVersion) e `write` (para responder ao qr-batch com cards e version).

</details>

---

### BUG-035 · MÉDIA · PDF de QR da tela Alunos falha quando qualquer conta da escola muda entre os lotes de 4 alunos

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:507-521`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L507-L521) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C33 |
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

<details><summary>Notas da verificação</summary>

Verificador: O problema existe. A versão de escopo é a da escola inteira (common-v1.ts:17-23 soma version de todas as contas de 2026), a ativação incrementa account.version (auth-service-v1.ts:608-614) e o próprio qr-batch também incrementa (batches-v1.ts:192-196). createQrOperationV1 só relê a versão quando readVersion existe (qr-operation-v1.ts:155-156). Na produção, AccountsQrSectionV1 (student-accounts-v1.tsx:507-521) monta QrBatchToolsV1 sem readScopeVersion. O único chamador que passa a prop é ClassQrV1 (class-qr-v1.tsx:64-74 e 120), que nunca é renderizado. O teste 'repeats a later chunk once…' (student-credentials-v1.test.ts:150-170) passa por esse caminho morto. Ajustes: o ponto exato da omissão é student-accounts-v1.tsx:507-521, e o passo opcional de troca de texto quebra testes que procuram /A turma mudou/ (linhas 166 e 178). Também é preciso avisar que as dependências do useCallback têm de ser primitivas; caso contrário, o useMemo de 218-230 recria a operação e o efeito de 236-244 chama operation.clear() no meio da geração.

</details>

---

### BUG-036 · MÉDIA · A seleção de QR e de operações em massa é descartada a cada mudança de versão da escola, inclusive após o próprio lote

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

### BUG-037 · MÉDIA · Validade da prévia em massa comparada com o relógio local: relógio adiantado bloqueia as operações e relógio atrasado envia fora do prazo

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

### BUG-038 · MÉDIA · Trocar de turma ou buscar durante uma decisão da Conciliação aborta a gravação em andamento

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

### BUG-039 · MÉDIA · Notas publicadas (Auditoria) e modal de publicação descrevem regras de divulgação legadas que o servidor ignora no modo agenda

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/publication/student-publication-v1.tsx:177-254`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/student-publication-v1.tsx#L177-L254) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-040 · MÉDIA · Entrada no Portal: agendamento já ocorrido com a página aberta continua nas linhas e impede salvar

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/access-plan-v1.tsx:253-292`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/access-plan-v1.tsx#L253-L292) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-041 · MÉDIA · Grade dos meses com touch-action: none bloqueia a rolagem em tela de toque e o arrasto para pintar não funciona (captura implícita do ponteiro)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.css:159-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.css#L159-L165) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-042 · MÉDIA · Calendário escolar envia acknowledgeImmediateEffect: true sem pedir confirmação quando apaga ou marca pela primeira vez uma data principal futura

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx:298-336`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/school-calendar-editor-v1.tsx#L298-L336) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

O cliente e o servidor usam regras diferentes para "efeito imediato". No servidor, uma data vazia (null) conta como já vigente; portanto apagar uma data futura (botão "Apagar <data>", linhas 784-791) ou marcar pela primeira vez uma data pendente (null → data futura) é mudança imediata e exige confirmação. No cliente, `changedPastDatesV1` só considera valores não nulos já passados, então nesses dois casos `pastMarkers` fica vazio, o diálogo "Estas datas já chegaram e mudam no Portal assim que você salvar" não aparece, e mesmo assim o comando vai com `acknowledgeImmediateEffect: true`. A salvaguarda do servidor é anulada sem que o operador tenha confirmado nada, contrariando a especificação. Ex.: apagar "Início das recuperações" (futura) faz o início das recuperações deixar de existir e o Portal muda na hora; preencher uma data pendente de um trimestre troca o fallback de início (grades-agenda-v1.ts:25-28) e pode ocultar/mostrar notas imediatamente. Observação: o servidor converte o erro 'student-portal-policy-immediate-confirmation-required' em 'unavailable' (common-v1.ts:48-60), então o cliente não consegue usar a recusa do servidor como sinal – a regra precisa ser igual no cliente.

**Correção necessária (passo a passo, linha a linha)**

1) school-calendar-editor-v1.tsx:298-302 – trocar a regra pela mesma do servidor (data vazia = vigente). ANTES:
```ts
function pastMarkersV1(policy, markers) {
  return changedPastDatesV1(policy.calendar, movedCalendarV1(policy, markers), Date.now()).map(
    (key) => MARKERS.find((marker) => marker.key === key)?.label ?? calendarChangeLabelV1(key),
  );
}
```
DEPOIS:
```ts
/** Mesma regra do servidor (immediateCalendarChange): data vazia conta como vigente. */
function pastMarkersV1(policy: { calendar: CalendarV1; markers: MarkersV1 }, markers: MarkersV1, now = Date.now()) {
  const after = movedCalendarV1(policy, markers);
  const settled = (value?: string | null) => value == null || Date.parse(value) <= now;
  return MARKERS.filter(({ key }) => {
    const left = policy.calendar[key] ?? null, right = after[key] ?? null;
    return left !== right && (settled(left) || settled(right));
  }).map(({ label }) => label);
}
```
2) Linha 26: remover `calendarChangeLabelV1, changedPastDatesV1` do import (ficam sem uso neste arquivo; continuam usados em student-settings-v1.tsx).
3) saveMarkersV1 (309-337): receber `acknowledged: boolean` e enviar `acknowledgeImmediateEffect: acknowledged`; após reler `current`, recalcular a lista com `pastMarkersV1({ calendar: current.settings.value.calendar, markers: read }, markers)` e, se não vazia e `!acknowledged`, lançar `new PortalClientErrorV1('conflict')` (força recarregar). Em save() (572) passar `confirmedPast || !pastMarkers.length`.
4) Linha 862: ajustar o título para cobrir datas apagadas/pendentes: 'Estas datas mudam no Portal assim que você salvar:' (sem acrescentar outro texto – regra #846).
5) Testes: em tests/student-portal/admin/school-calendar-marker-state-v1.test.ts acrescentar casos: (a) marcador futuro → null retorna `past` com o rótulo; (b) null → data futura retorna `past`; (c) futuro → outro futuro continua sem confirmação.
6) Opcional e preferível pela regra "uma regra em um único núcleo": mover `immediateCalendarChange` de server/student-portal/policies/policy-service-v1.ts:144-193 para shared/student-portal-contracts e usá-la no servidor e no cliente (exige issue de contrato própria).
Validação: rodar o arquivo de teste acima e o tests/student-portal/admin/school-calendar-editor-v1.test.tsx; no ADM, apagar uma data principal futura e salvar – o aviso de confirmação deve aparecer antes do envio.

**Ganho**

Restaura a confirmação obrigatória de efeito imediato exigida pela especificação e pelo servidor, evitando que o Portal mude para todos os alunos sem o operador perceber.

**Risco / cuidados da correção**

Baixo: só passa a pedir confirmação em mais casos (apagar/preencher data). Em um ano novo com todas as datas pendentes, o primeiro salvamento pedirá confirmação, o que é o comportamento correto do servidor.

---

### BUG-043 · MÉDIA · Frequência do Portal: falta registrada numa posição ausente da última cobertura lida do dia some do calendário e do anel, e o dia aparece como "Sem falta"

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

### BUG-044 · MÉDIA · Transporte do Portal (sessão, me, login, desafio, ativação, saída, status) não tem prazo: rede travada deixa a tela presa indefinidamente

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/shared/transport-v1.ts:130-139`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shared/transport-v1.ts#L130-L139) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-045 · MÉDIA · Falha ao baixar Frequência/Horário/Ocorrências derruba o Portal inteiro, inclusive as Notas

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/shell/student-shell-v1.tsx:27-523`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L27-L523) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-046 · MÉDIA · A Meta do ano refaz no navegador a regra de aprovação com mínimo fixo de 60 e não percebe outro mínimo configurado

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/annual-goal-v1.tsx:8-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/annual-goal-v1.tsx#L8-L78) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C39 |
| Outros locais | [`src/features/student-portal/workspace/annual-goal-v1.css:133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/annual-goal-v1.css#L133)<br>[`src/features/student-portal/workspace/annual-goal-v1.css:199`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/annual-goal-v1.css#L199)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:1704`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1704)<br>[`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:3`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L3)<br>[`server/student-portal/academic/academic-reader-v1.ts:367`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L367)<br>[`migrations/gradebook-simplified/0001_current_schema.sql:207`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0001_current_schema.sql#L207)<br>[`tests/student-portal/ui/workspace/annual-goal-v1.test.ts:87`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/workspace/annual-goal-v1.test.ts#L87) |

**Evidência**

`````tsx
14: const ANNUAL_MINIMUM_MILLI_V1 = 60_000;
15: const TERM_MAXIMUM_MILLI_V1 = { T1: 30_000, T2: 30_000, T3: 40_000 } as const;
22-25: const agreesWithAnnualMinimumV1 = (mark: ScoreMarkV1) =>
  mark.meetsMinimum === null ||
  mark.maximum === null ||
  mark.value * 100_000 >= mark.maximum * ANNUAL_MINIMUM_MILLI_V1 - 1e-6 === mark.meetsMinimum;
69-72: const neededMilli = ANNUAL_MINIMUM_MILLI_V1 - soFarMilli; ... state: neededMilli <= TERM_MAXIMUM_MILLI_V1.T3 ? 'reachable' : 'beyond'
115: <p className="pa-annual-goal-eyebrow">Meta do ano · 60 pontos</p>
annual-goal-v1.css:133 e :199: left: 60%;
No servidor o mínimo vem do ano letivo: academic-reader-v1.ts:367 `const minimum = minimumApprovalSchema.parse(row.minimum_approval);`. Ele é configurável e tem histórico (migrations/gradebook-simplified/0001_current_schema.sql:207-212, coluna gradebook.ano_letivo.minimo_aprovacao).
`````

**Problema**

O card "Meta do ano" (student-workspace-v1.tsx:1704, aba do 2º tri) calcula no cliente quanto falta para a aprovação direta. Usa um mínimo fixo de 60/100 e máximos 30/30/40 copiados do motor (SIMPLIFIED_TERM_MAXIMUM_MILLI_V1 em resolve-simplified-academic-engine-v1.ts:3-7). Isso cria um cálculo acadêmico concorrente na interface, o que o AGENTS.md proíbe ("Uma regra acadêmica existe em um único núcleo"). O mínimo real do ano é configurável e o servidor já o conhece, mas não o envia. O cliente tenta adivinhar se o mínimo é outro comparando `meetsMinimum` com 60%. A heurística só percebe a diferença quando alguma nota de T1/T2 cai entre 60% e o mínimo real. Nos demais casos ela concorda e mostra números errados. Testei a fórmula: com mínimo de 70, T1 = 25/30 dá meetsMinimum verdadeiro (servidor) e verdadeiro (cliente), e T2 = 15/30 dá falso e falso. O card mostra então "Faltam 20 pontos… 20 pontos é o que você precisa no 3º trimestre", quando o necessário é 30. O aluno é induzido a mirar abaixo do mínimo e pode acabar em recuperação. Com mínimo de 50, T1 = 20 e T2 = 12 dá "Faltam 28", quando bastam 18. O próprio comentário das linhas 16-21 promete "hidden rather than wrong", e essa garantia não se cumpre. O marcador e o rótulo "60" também estão fixos no CSS.

**Correção necessária (passo a passo, linha a linha)**

1) Abrir uma issue [BN][CONTRATO], porque mudar o contrato compartilhado exige issue própria. Em shared/student-portal-contracts/self-v1.ts, dentro de `subjectV1` (por volta da linha 72, junto de `closings`), acrescentar um campo opcional calculado pelo servidor:
   `annualGoal: z.object({ state: z.enum(['reached','reachable','beyond']), soFar: z.number().finite().nonnegative(), needed: z.number().finite(), minimum: z.number().finite().positive() }).strict().optional(),`
   O campo é aceito antes e emitido em deploy posterior, como já se faz com `endedPeriods`.
2) Pôr a regra no núcleo. Em src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts, exportar uma função pura `resolveSimplifiedAnnualGoalV1({ t1Milli, t2Milli, minimumApprovalMilli })` com: needed = minimumApprovalMilli - (t1+t2); 'reached' se needed <= 0; 'beyond' se needed > SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[3].
3) Em server/student-portal/academic/academic-reader-v1.ts, onde já existem `minimum` (l.367) e os fechamentos am1/am2 (l.410-417), chamar essa função com as mesmas condições de elegibilidade de hoje (academicState regular, sem annualSituation/officialOutcome da disciplina, result 'in-progress', annualSituation do perfil ausente ou 'in-recovery') e preencher `annualGoal`.
4) No cliente (annual-goal-v1.tsx), apagar as linhas 14-25 (constantes e `agreesWithAnnualMinimumV1`) e 38-78 (`milli`, `scoreOf`, `annualGoalV1`). Em student-workspace-v1.tsx:1704: ANTES `const annualGoal = active === 'T2' ? annualGoalV1(subject, profile) : null;` → DEPOIS `const annualGoal = active === 'T2' ? (subject.annualGoal ?? null) : null;`. No card: ANTES `Meta do ano · 60 pontos` → DEPOIS `` `Meta do ano · ${number.format(goal.minimum)} pontos` ``; ANTES `<b>60</b>` → DEPOIS `<b>{number.format(goal.minimum)}</b>`; o texto 'Você já alcançou os 60 pontos' passa a usar goal.minimum. Trocar o `left: 60%` de annual-goal-v1.css:133 e :199 por `style={{ left: `${goal.minimum}%` }}` no marcador e no rótulo da meta. Enquanto o servidor não emitir o campo, o card simplesmente não aparece. Não há correção confiável feita só no cliente.
5) Testes: levar os casos de tests/student-portal/ui/workspace/annual-goal-v1.test.ts para tests/gradebook/engine/simplified/ (função pura) e acrescentar os contraexemplos com mínimo 50 e 70 (T1 25 e T2 15 com mínimo 70 → needed 30). Atualizar SYNTHETIC_SELF_V1 (shared/student-portal-contracts/fixtures-v1.ts) e a demo (src/student-portal/portal-demo-app-v1.tsx) para emitir `annualGoal`. Validar com `npm run verify` e conferir no Portal que o card reflete o minimo_aprovacao do ano.

**Ganho**

A informação acadêmica mostrada ao aluno fica correta para qualquer mínimo configurado. A regra passa a existir em um só lugar, como exige o AGENTS.md, e a interface perde cerca de 40 linhas de cálculo e a heurística frágil.

**Risco / cuidados da correção**

Exige mudança de contrato (issue [BN][CONTRATO]) e deploy em duas etapas: o campo opcional é aceito primeiro e emitido depois. Os bundles antigos continuam funcionando porque o campo é opcional.

---

### BUG-047 · MÉDIA · prefers-reduced-motion não para o brilho infinito do ícone de pontos fortes (.pa-closing-sparkles)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:1096-1260`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1096-L1260) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-048 · MÉDIA · Portal fixa o mínimo em 60% no navegador e o deduz das notas, contrariando o contrato de apresentação

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.tsx:63-108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L63-L108) |
| Categoria | logica |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C41 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.tsx:810-857`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L810-L857)<br>[`src/features/student-portal/workspace/annual-goal-v1.tsx:15-25`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/annual-goal-v1.tsx#L15-L25)<br>[`docs/gradebook/CONTRACTS.md:26-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/CONTRACTS.md#L26-L29)<br>[`docs/gradebook/CONTRACTS.md:50-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/CONTRACTS.md#L50-L53)<br>[`shared/student-portal-contracts/self-v1.ts:6-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/self-v1.ts#L6-L19)<br>[`server/student-portal/academic/academic-reader-v1.ts:155-172`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L155-L172)<br>[`tests/student-portal/ui/workspace/term-value-v1.test.tsx:9-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/workspace/term-value-v1.test.tsx#L9-L40) |

**Evidência**

`````tsx
69: const TERM_VALUE_V1: Partial<Record<PeriodIdV1, number>> = { T1: 30, T2: 30, T3: 40 };
84: function agreesWithSixtyPercentV1(final: PeriodV1['final'] | undefined): boolean {
85:   if (final?.kind !== 'score' || !final.maximum || final.meetsMinimum === null) return true;
86:   const reaches = final.value * 100 >= final.maximum * METER_MINIMUM_PERCENT_V1 - 1e-9;
87:   return reaches === final.meetsMinimum;
102:   const passing = (value * METER_MINIMUM_PERCENT_V1) / 100;
105:       {`${minimumIsSixtyPercentV1(subjects, period) ? 'Mín. ' + number.format(passing) + ' · ' : ''}Máx. ${number.format(value)}`}
811: const METER_MINIMUM_PERCENT_V1 = 60;
825:   const minimum = agreesWithSixtyPercentV1(mark)
826:     ? trimesterNumber.format((mark.maximum * METER_MINIMUM_PERCENT_V1) / 100)
847:               mínimo {minimum}
Contrato (docs/gradebook/CONTRACTS.md:28-29): "nunca arredondar o limiar, usar tolerância, limitar a 100% ou fixar 60%"; e (:50-52): "Frontend #750 apenas mapeia true/false/null [...] nenhum cálculo ou política acadêmica no browser".
`````

**Problema**

O mínimo anual é configurável: gradebook.ano_letivo.minimo_aprovacao, com CHECK >= 0 e uma tabela ano_letivo_historico só para suas mudanças. O servidor envia somente `meetsMinimum`. A tela assume 60% e escreve "Mín. 18" na aba do trimestre e "mínimo 18,0" no medidor. Para tentar perceber outro mínimo, compara cada nota com 60% e usa uma tolerância de 1e-9, que o contrato proíbe. Essa heurística só detecta um mínimo diferente quando alguma nota cai entre 60% e o mínimo real. Nos demais casos, todas as notas "concordam" e o número mostrado fica errado. Cenário: minimo_aprovacao = 50.000. No T1 o aluno tem 12/30 (meetsMinimum=false, abaixo de 60%, então concorda) e 24/30 (true/true, concorda). A aba mostra "Mín. 18 · Máx. 30" e o medidor "mínimo 18,0", mas o mínimo real é 15,0: o aluno com 12 lê que precisava de 18. Com 70.000, uma nota de 25/30 mostra "mínimo 18,0" em vez de 21,0. A mesma heurística está duplicada em annual-goal-v1.tsx (ANNUAL_MINIMUM_MILLI_V1 = 60_000 e agreesWithAnnualMinimumV1, com tolerância 1e-6). A constante de máximos também está duplicada (TERM_VALUE_V1 e TERM_MAXIMUM_MILLI_V1).

**Correção necessária (passo a passo, linha a linha)**

Solução recomendada, que exige uma issue [BN][CONTRATO] própria porque markV1 é contrato compartilhado:
1) shared/student-portal-contracts/self-v1.ts:7-13: acrescentar ao ramo `score` o campo opcional `minimum: z.number().finite().nonnegative().nullable().optional()`, com o limiar em pontos daquela nota.
2) src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts: acrescentar uma função pura irmã `resolveStudentMarkThresholdV1({ maximumMilli, minimumApprovalMilli })` que devolve, em BigInt, `ceil(maximumMilli * minimumApprovalMilli / annualMaximum)`, ou null quando o máximo for <= 0 ou o mínimo for null. A regra de arredondamento é decidida na issue.
3) server/student-portal/academic/academic-reader-v1.ts:155-172 (`mark()`): preencher `minimumMilli` com a função nova. Em `academicToSelfV1` (:236-245), converter para `minimum: minimumMilli / 1000`.
4) UI, student-workspace-v1.tsx: apagar `agreesWithSixtyPercentV1`/`minimumIsSixtyPercentV1` (79-93) e `METER_MINIMUM_PERCENT_V1` (810-811). `termValueV1` passa a devolver `{ maximum, minimum }` da primeira nota `score` do período. Em TermValueV1 (102-105): ANTES `const passing = (value * METER_MINIMUM_PERCENT_V1) / 100;`, DEPOIS `const passing = term.minimum;` e mostrar "Mín." só quando `passing != null`. No ScoreMeterV1 (825-827): ANTES `agreesWithSixtyPercentV1(mark) ? trimesterNumber.format((mark.maximum * METER_MINIMUM_PERCENT_V1) / 100) : null`, DEPOIS `mark.minimum == null ? null : trimesterNumber.format(mark.minimum)`. Nas linhas 841 e 845, a posição do entalhe passa a ser `left: ${(mark.minimum / mark.maximum) * 100}%`.
5) annual-goal-v1.tsx:15-25: fazer a mesma troca, removendo ANNUAL_MINIMUM_MILLI_V1 e agreesWithAnnualMinimumV1.
6) Testes: atualizar os fixtures de tests/student-portal/ui/workspace/term-value-v1.test.tsx:30-40, de student-workspace-v1.test.tsx (medidor) e de annual-goal-v1.test.ts:100 com `minimum`. Acrescentar ao teste de contrato do self um caso com mínimo 75.000 que verifique "Mín. 22,5".
Alternativa sem mudar contrato: remover o "Mín." de TermValueV1 e o entalhe e a legenda do ScoreMeterV1, mantendo as cores de meetsMinimum. Precisa do aceite do responsável, porque "Mín. 18 · Máx. 30" foi um pedido dele (term-value-v1.test.tsx:9).
Validação: npm run verify. Validar também com um fixture sintético de mínimo 50.000 e notas 12/30 e 24/30: a aba deve mostrar "Mín. 15".

**Ganho**

Tira do navegador uma política acadêmica (o mínimo), cumprindo CONTRACTS.md e AGENTS ("uma regra acadêmica em um único núcleo"). O mínimo exibido passa a ser sempre o do Banco, sem informar errado quanto falta para passar, e somem duas heurísticas duplicadas e duas constantes espelhadas.

**Risco / cuidados da correção**

A mudança de contrato precisa de uma issue [BN][CONTRATO]. Abas abertas com o bundle antigo continuam usando a heurística até recarregar, o que é inofensivo porque o campo é opcional.

---

### BUG-049 · MÉDIA · Portal do Aluno não se recupera de módulo ausente após deploy: a tela inteira vira erro, sem a recarga única que o ADM já faz

| Campo | Valor |
|---|---|
| Local | [`src/student-portal/diagnostic-boundary-v1.tsx:14-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/diagnostic-boundary-v1.tsx#L14-L29) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

Depois de cada publicação do Portal, os chunks com hash da versão anterior deixam de existir. Um aluno com o Portal aberto (abas de celular ficam vivas por dias) que toca em Frequência, Horário ou Ocorrências, ou cuja sessão expira e precisa do chunk de login, recebe 404 no import(). O erro sobe até o único boundary, que fica na raiz. O resultado é que o Portal inteiro (cabeçalho, botão Sair, notas já exibidas) some e aparece só 'Não foi possível carregar esta área.'. Não há recuperação automática, ao contrário do ADM, que já resolve esse caso com shouldReloadFailedModuleV1. Além disso, o POST de diagnóstico (diagnostics-v1.ts:20-35) não usa keepalive, então uma recarga logo em seguida pode cancelar o sinal 'module-load'.

**Correção necessária (passo a passo, linha a linha)**

1) src/student-portal/diagnostic-boundary-v1.tsx:14-16. ANTES: `override componentDidCatch(error: Error): void { if (!isStudentModuleFailureV1(error)) reportStudentDiagnosticV1('render'); }`. DEPOIS:
```ts
import { shouldReloadFailedModuleV1 } from '../shared/live-data/route-load-failure-v1';
...
override componentDidCatch(error: Error): void {
  if (!isStudentModuleFailureV1(error)) { reportStudentDiagnosticV1('render'); return; }
  try {
    if (shouldReloadFailedModuleV1(error, window.history, Date.now())) window.location.reload();
  } catch { /* a mensagem abaixo continua disponível */ }
}
```
O import é permitido no bundle do aluno: build/browser-boundary-v1.ts só bloqueia server/, functions/, workers/, src/auth e src/features/(gradebook|student-portal-admin). shouldReloadFailedModuleV1 grava a marca em history.state e limita a 1 recarga a cada 60 s, sem laço.
2) src/student-portal/diagnostics-v1.ts:20-27: acrescente `keepalive: true` nas opções do fetch, para o diagnóstico 'module-load' sobreviver à recarga.
3) Aplique junto o achado da regex divergente em route-load-failure-v1.ts, para que 'Unable to preload CSS' também dispare a recarga.
4) Testes em tests/observability/student-diagnostics-v1.test.tsx: marque `Error('Failed to fetch dynamically imported module: /assets/x.js')` com markStudentModuleFailureV1, renderize um filho que lança esse erro e espere `location.reload` chamado 1 vez (espione com vi.spyOn em um objeto location substituível). Uma segunda falha dentro de 60 s não recarrega. Erro de render comum continua sem reload.
5) Validação real: com uma aba do Portal aberta, publique uma versão nova e toque em Frequência. A página deve recarregar uma vez e abrir normalmente.

**Ganho**

Elimina a tela de erro do Portal inteiro para todos os alunos com aba antiga após cada publicação. Alinha o Portal ao comportamento já homologado no ADM.

**Risco / cuidados da correção**

Baixo. A recarga perde só o que não está salvo na tela do aluno (por exemplo, uma senha sendo digitada). A sessão fica no cookie e o Portal volta à página inicial. O limite de 60 s em history.state impede recarga em laço.

---

### BUG-050 · MÉDIA · Demo pública do Portal quebra inteira (tela branca) com 'Exemplo completo' e 'Usar termos de conclusão' desligado

| Campo | Valor |
|---|---|
| Local | [`src/student-portal/portal-demo-app-v1.tsx:714`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/portal-demo-app-v1.tsx#L714) |
| Categoria | bug |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

Na demo pública (e no preview local ui-preview.html), basta escolher Dados = "Exemplo completo (T1–T3)" e desmarcar "Usar termos de conclusão", em qualquer ordem. simulateAdminV1 passa então o fechamento T1 de Geografia (subjectId 900005) por asProgressV1, que transforma 'action.keep' em 'progress.action.keep'. Esse código não existe no z.enum do contrato, e o parse lança ZodError dentro do useMemo durante o render. Como nenhum error boundary envolve o componente, o React desmonta a raiz inteira: a página fica em branco, sem o aviso de demonstração, até ser recarregada. A causa é um dado da demo que o motor real nunca produz. server/student-portal/academic/term-closing-v1.ts:159-162 só emite 'action.assessments' ou 'action.catch-up' em T1/T2 (e 'action.recovery' na linha 126). Assim, a demo também mostra no modo conclusão uma frase ('Agora: continue nesse ritmo.') que nenhum aluno verá em produção. Nenhum teste executa as combinações do simulador: one-preview-v3.test.ts só verifica chaves por texto.

**Correção necessária (passo a passo, linha a linha)**

1) src/student-portal/portal-demo-app-v1.tsx:714 — use o código que o motor real emite para weight.activities (term-closing-v1.ts:161: weight !== 'weight.assessments' → 'action.catch-up'):
   ANTES:  reading('T1', 'point', 2, 'weight.activities', 'action.keep', 'strength.assessments'),
   DEPOIS: reading('T1', 'point', 2, 'weight.activities', 'action.catch-up', 'strength.assessments'),
2) Feito isso, o Grep por "action.keep" em server/, shared/ e src/ só encontra shared/student-portal-contracts/term-closing-catalog-v1.ts:74-78. A entrada fica sem produtor (código morto no catálogo). Como é contrato compartilhado, a remoção dela fica para uma issue [CONTRATO] própria, sem alterar o catálogo nesta correção.
3) Regressão pontual, sem novo serviço: em tests/student-portal/ui/redesign/one-preview-v3.test.ts, que já lê o fonte da demo como texto, acrescente:
   import { TERM_CLOSING_CATALOG_V1 } from '../../../../shared/student-portal-contracts/term-closing-catalog-v1';
   it('every closing code of the preview has its Acompanhamento form', () => {
     const codes = [...preview.matchAll(/'((?:conclusion|weight|strength|action|line)\.[a-z-]+)'/gu)].map((m) => m[1]!);
     const progress = (c: string) => `progress.${c.replace('conclusion.good-with-point', 'conclusion.point')}`;
     expect(codes.filter((c) => !(progress(c) in TERM_CLOSING_CATALOG_V1))).toEqual([]);
   });
   O teste falha hoje (encontra 'action.keep') e passa depois do passo 1.
4) Validação: npx vitest run tests/student-portal/ui/redesign/one-preview-v3.test.ts. Depois, em npm run dev:student-portal, abra /ui-preview.html, vá em Simular admin, escolha Dados = Exemplo completo e desmarque "Usar termos de conclusão": a página deve continuar renderizando, e Geografia/1º tri deve mostrar a frase de Acompanhamento de catch-up. Repita na demo pública (npm run build:public-demo e vite preview na porta 4186).

**Ganho**

Elimina um travamento total da demo pública alcançável com dois cliques. A demo volta a mostrar apenas combinações que o motor real produz, e a entrada 'action.keep' fica identificada como código morto do catálogo.

**Risco / cuidados da correção**

Baixo: muda só um dado inventado da demo. Nenhum contrato ou código de produção do Portal é alterado.

---

### BUG-051 · BAIXA · repair-orphan infere a gravação do secret Pages por deploys manuais e pode remover o certificado já gravado e publicado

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

### BUG-052 · BAIXA · browserBoundaryV1 testa o caminho absoluto: clonar o repo sob uma pasta /workers/, /server/ ou /functions/ quebra todo build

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

### BUG-053 · BAIXA · public/404.html usa <style> embutido que a CSP do próprio site bloqueia: a página de erro aparece sem estilo

| Campo | Valor |
|---|---|
| Local | [`public/404.html:9-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/public/404.html#L9-L17) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C05 |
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

<details><summary>Notas da verificação</summary>

Verificador: Conferido: public/404.html:9-17 tem um <style> embutido, e a hash SHA-256 do conteúdo, calculada sobre o arquivo, é 'g5H/MzQmtaznrlUJOD6iYLyYqoKmgqM2mu0esbRUDsU=', diferente da única hash permitida em public/_headers:2. public/_routes.json só envia /auth/*, /api/* e /frequency-collector/* às Functions, então o 404 é resposta estática do Pages e recebe a regra /* do _headers. O navegador bloqueia o estilo, e a página aparece sem formatação e com violação de CSP. vite.config.ts não define publicDir:false (só a demo define), então um public/404.css é copiado para dist. A correção segue AGENTS.md:23 (copiar a regra para um CSS próprio, sem afrouxar a CSP), é completa e tem risco mínimo. A severidade baixa é justa.

</details>

---

### BUG-054 · BAIXA · Página 404 do Centro usa <style> embutido, bloqueado pela CSP de produção (abre sem estilo)

| Campo | Valor |
|---|---|
| Local | [`public/404.html:9-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/public/404.html#L9-L17) |
| Categoria | bug |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
| Outros locais | [`public/`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d/public)_headers:2 |

**Evidência**

`````
public/404.html:9-17
    <style>
      :root { font-family: system-ui, sans-serif; color: #18181b; background: #f4f4f5; }
      ...
    </style>
public/_headers:1-2
/*
  Content-Security-Policy: ... style-src 'self' 'sha256-38RhXrc7EdReTKsOm23ZPOCUgniTUUcjky8QOOrQx6o='; ...
`````

**Problema**

A CSP aplicada a /* só permite o hash do <style> do React Aria; o bloco da 404 tem outro hash e é descartado pelo navegador, então a página de endereço inexistente aparece sem layout. É exatamente o caso que o AGENTS.md manda resolver levando as regras para arquivo CSS (não com 'unsafe-inline' nem novo hash).

**Correção necessária (passo a passo, linha a linha)**

1) Criar public/404.css com as regras das linhas 10-16 (sem alteração).
2) public/404.html:9-17: trocar o bloco <style> por <link rel="stylesheet" href="/404.css" />.
3) Nenhuma mudança de CSP nos 4 locais (style-src 'self' já cobre o arquivo).
4) Validação: em preview/produção abrir um caminho inexistente (ex.: /nao-existe.txt) e conferir no DevTools que não há violação de CSP e que a página está estilizada.

**Ganho**

Página de erro legível e coerente com a política de CSP do projeto.

**Risco / cuidados da correção**

Nenhum.

---

### BUG-055 · BAIXA · Parser de argumentos do operador Cloudflare não trata indexOf = -1: o default 'capabilities' fica inalcançável e um --output ausente vira nome de arquivo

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

### BUG-056 · BAIXA · Pós-condição do add espera só ~5 s, sem pause injetável; se falhar, o rollback não roda e fica um certificado órfão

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

### BUG-057 · BAIXA · maintenance-rotate devolve keyIds de antes do PATCH, que o próprio Graph já reatribuiu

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

### BUG-058 · BAIXA · 'Hoje' da Frequência e o corte de datas do Coletor seguem o fuso da agenda do Coletor, e não SCHOOL_TIME_ZONE_V1

| Campo | Valor |
|---|---|
| Local | [`server/attendance/service-v2.ts:884-890`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L884-L890) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X9 |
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

<details><summary>Notas da verificação</summary>

Verificador: A divergência existe: read_portal_frequency_v4 (0030:63-65), checkCollectionClock (service-v2.ts:887-888) e summaryInTx (305) usam como 'hoje' o fuso da agenda do Coletor, que aceita qualquer zona IANA. O Horário (schedule-v1.ts:124) e a política (policy-v1.ts:86-89) usam o fuso fixo, e o comentário de frequency-page-v3.tsx:702 confirma a dependência. Porém a correção proposta mudava o contrato do Coletor Windows, cujo código não está no repositório, para um enum com transform. A agenda só é editada lá (frequency-panel-v2.tsx:433), e o Coletor usa o campo no zoneinfo para agendar. Restringir o schema pode recusar salvamentos do Coletor e alterar o valor que ele lê de volta. O mesmo efeito se obtém sem tocar no contrato: o servidor passa a calcular 'hoje' sempre com SCHOOL_TIME_ZONE_V1. Também registrei que hoje o impacto é nulo se a agenda guardar America/Bahia ou America/Sao_Paulo.

</details>

---

### BUG-059 · BAIXA · markPreferredWait grava em device_status_v2 numa transação sem o lock do reset anual, e uma falha dela troca o 'lease-busy' por erro 503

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

### BUG-060 · BAIXA · Conselho recalcula o motivo de inelegibilidade com precedência diferente do núcleo (N/C antes de R/R) e grava o motivo errado no fechamento

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/council/relational-council-v3.ts:153-173`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/council/relational-council-v3.ts#L153-L173) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

O Conselho não recebe do núcleo o motivo do resultado: calculatedAnnual só expõe state, label e councilEligibility. Por isso re-deriva o motivo com outra ordem de precedência e recalcula o limite de componentes. Exemplo: aluno com R/R em um componente e N/C em outro. O núcleo dá 'REPROVADO' (R/R); o Conselho mostra code 'failed-no-show' (chip 'N/C', relational-council-page-v3.tsx:63) ao lado de calculatedResult 'REPROVADO', e grava em conselho_fechamento_item.motivo_elegibilidade 'Há recuperação marcada como não comparecimento.' É uma regra acadêmica concorrente (AGENTS.md), divergente num caso raro mas real.

**Correção necessária (passo a passo, linha a linha)**

Correção mínima: em relational-council-v3.ts, mover o bloco das linhas 160-166 (failed-repeat) para antes do bloco 153-159 (failed-no-show), alinhando à ordem do núcleo (resolve-simplified-annual-outcome-v1.ts:117 antes de :153).
Correção definitiva, via issue [BN][CONTRATO]: expor o motivo do núcleo. Em server/gradebook/application/read-models/performance/relational-performance-v2.ts:157-161 acrescentar `reason: annual.reasons[0]` a calculatedAnnual e, em shared/gradebook-contracts/performance/relational-performance-v2.ts:145-151, `reason: z.string().max(120)`. Em relational-council-v3.ts:103-180, mapear o prefixo do motivo ('component:failed-repeat' → 'failed-repeat', 'component:failed-no-show' → 'failed-no-show', 'failed-components:N:above-council-limit' → 'above-limit', 'component:in-progress' → 'in-progress', 'component:recovery-pending' → 'recovery-pending') e remover as recontagens `projections.some(...)` e `failed > maxCouncilComponents`.
Testes: acrescentar em tests/gradebook/council-v3/relational-council-service-v3.test.ts um aluno sintético com rec_rr_mask num componente e rec_nc_mask em outro, esperando eligibility.code 'failed-repeat' e o motivo correspondente no fechamento.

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

---

### BUG-061 · BAIXA · Resumo da importação: 'Notas novas (N)' soma histórico, cadastro e Relação; demais campos do resumo são constantes legadas

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/import/relational-import-writer.ts:129-146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/relational-import-writer.ts#L129-L146) |
| Categoria | logica |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### BUG-062 · BAIXA · CONT.SE/SOMASE com critério numérico não conta número guardado como texto, ao contrário do mesmo critério escrito como texto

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

### BUG-063 · BAIXA · PROCV ignora erro no 4º argumento e 0^-1 dá #NÚM! em vez de #DIV/0!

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
