# Auditoria completa do ecossistema — 25/11/2026

Commit auditado: [`f0b1f6c55224595d80b9ff2590a7336d7f80581d`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d) (branch `main`). Todas as referências de linha apontam para esse commit.

**Estado:** auditoria concluída; todos os achados publicados passaram pelo verificador adversarial (achados críticos/altos também por uma 2ª verificação independente).

Este relatório é **somente diagnóstico**: nenhuma linha de código, migration, configuração ou dado foi alterada. Cada achado traz o local exato (link para a linha no commit auditado), a evidência, o problema, a correção passo a passo e o ganho. Ficaram fora de escopo, por pedido do responsável: sugestões de backup, mudança de plano Supabase/Cloudflare e a trava do ano atual.

**Como usar:** comece pela tabela de achados críticos e altos abaixo; depois percorra cada documento por severidade. Cada correção deve virar uma entrega própria (issue/PR curta), conforme o AGENTS.md. Nada aqui autoriza alterar produção sem a validação de sempre (`npm run verify`, CI e revisão).

## Números

- Achados publicados: **667** (CRÍTICA: 0 · ALTA: 1 · MÉDIA: 95 · BAIXA: 549 · INFO: 22).
- Achados brutos dos auditores: 891; refutados pelos verificadores adversariais: 74; derrubados na 2ª verificação de graves: 0; unificados por duplicidade: 150.
- Por categoria: codigo-morto 132 · bug 87 · testes 82 · simplificacao 71 · desnecessario 68 · manutencao 60 · performance 47 · logica 31 · interface 31 · seguranca 22 · banco-dados 16 · retencao-dados 10 · ci-cd 7 · dependencias 3.

## Documentos

- [Segurança](01-seguranca.md) — 22 achados (CRÍTICA: 0 · ALTA: 1 · MÉDIA: 6 · BAIXA: 13 · INFO: 2)
- [Bugs e lógica](02-bugs-e-logica.md), [parte 2](02-bugs-e-logica-parte-2.md) — 118 achados (CRÍTICA: 0 · ALTA: 0 · MÉDIA: 46 · BAIXA: 69 · INFO: 3)
- [Banco de dados e retenção de dados](03-banco-de-dados.md) — 26 achados (CRÍTICA: 0 · ALTA: 0 · MÉDIA: 1 · BAIXA: 18 · INFO: 7)
- [Código morto, desnecessário e simplificações](04-codigo-morto-e-enxugamento.md), [parte 2](04-codigo-morto-e-enxugamento-parte-2.md), [parte 3](04-codigo-morto-e-enxugamento-parte-3.md), [parte 4](04-codigo-morto-e-enxugamento-parte-4.md) — 246 achados (CRÍTICA: 0 · ALTA: 0 · MÉDIA: 7 · BAIXA: 237 · INFO: 2)
- [Desempenho e rapidez](05-desempenho.md) — 47 achados (CRÍTICA: 0 · ALTA: 0 · MÉDIA: 8 · BAIXA: 39 · INFO: 0)
- [CI/CD, dependências, interface e manutenção](06-ci-dependencias-e-manutencao.md), [parte 2](06-ci-dependencias-e-manutencao-parte-2.md) — 98 achados (CRÍTICA: 0 · ALTA: 0 · MÉDIA: 8 · BAIXA: 87 · INFO: 3)
- [Testes](07-testes.md) — 77 achados (CRÍTICA: 0 · ALTA: 0 · MÉDIA: 8 · BAIXA: 68 · INFO: 1)
- [Volume de código: por que tantas linhas e o que enxugar](08-volume-de-codigo.md) — 33 achados (CRÍTICA: 0 · ALTA: 0 · MÉDIA: 11 · BAIXA: 18 · INFO: 4)

## Achados críticos e altos (corrigir primeiro)

| ID | Sev. | Título | Local |
|---|---|---|---|
| [SEG-001](01-seguranca.md#seg-001--alta--atualização-de-vínculos-lê-com-a-permissão-da-aplicação-qualquer-arquivo-do-onedrive-da-secretaria-apontado-por-uma-planilha-de-professor) | ALTA | Atualização de vínculos lê, com a permissão da aplicação, qualquer arquivo do OneDrive da secretaria apontado por uma planilha de professor | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:231-251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L231-L251) |

## Relação com a PR #1559 (Conselho, rascunho)

A auditoria foi feita sobre a `main` (`f0b1f6c`). A PR #1559, ainda não integrada, reescreve o Conselho. Cada achado que toca os arquivos dela foi confrontado com o código da PR: **9** ficam resolvidos ou removidos por ela (não aplicar a correção se a #1559 for integrada) e **47** continuam valendo, mas com o trecho alterado (ajustar a correção ao código da #1559). Os demais não são afetados.

| ID | Sev. | Resolvido ou removido pela #1559 |
|---|---|---|
| [BUG-004](02-bugs-e-logica.md#bug-004--média--conselho-reviewreference-deriva-só-da-versão-da-sessão-e-não-detecta-mudança-da-fila-calculada-antes-do-fechamento) | MÉDIA | Conselho: reviewReference deriva só da versão da sessão e não detecta mudança da fila calculada antes do fechamento |
| [BUG-056](02-bugs-e-logica-parte-2.md#bug-056--baixa--conselho-recalcula-o-motivo-de-inelegibilidade-com-precedência-diferente-do-núcleo-nc-antes-de-rr-e-grava-o-motivo-errado-no-fechamento) | BAIXA | Conselho recalcula o motivo de inelegibilidade com precedência diferente do núcleo (N/C antes de R/R) e grava o motivo errado no fechamento |
| [DES-016](05-desempenho.md#des-016--baixa--fechar-ou-reabrir-o-conselho-registra-mudança-acadêmica-com-escopo-vazio-e-força-a-preparação-completa-do-portal-para-o-ano-inteiro) | BAIXA | Fechar ou reabrir o Conselho registra mudança acadêmica com escopo vazio e força a preparação completa do Portal para o ano inteiro |
| [BD-012](03-banco-de-dados.md#bd-012--baixa--decisão-do-conselho-gravada-em-dois-históricos-equivalentes-conselho_decisao_historico-não-tem-leitor) | BAIXA | Decisão do Conselho gravada em dois históricos equivalentes; conselho_decisao_historico não tem leitor |
| [ENX-041](04-codigo-morto-e-enxugamento.md#enx-041--baixa--comando-do-conselho-repete-a-consulta-de-idempotência-3-vezes-e-a-decisão-anterior-2-vezes-na-transação-serializable-com-lock-do-ano) | BAIXA | Comando do Conselho repete a consulta de idempotência 3 vezes e a decisão anterior 2 vezes na transação SERIALIZABLE com lock do ano |
| [BUG-024](02-bugs-e-logica.md#bug-024--média--conselho-não-protege-o-rascunho-trocar-de-turma-de-aluno-ou-de-ano-ou-sair-da-página-descarta-a-justificativa-digitada-sem-aviso) | MÉDIA | Conselho não protege o rascunho: trocar de turma, de aluno ou de ano, ou sair da página, descarta a justificativa digitada sem aviso |
| [MAN-046](06-ci-dependencias-e-manutencao.md#man-046--baixa--conselho-exibe-textos-explicativos-e-jargão-técnico-snapshot-versão-idempotência-contra-a-regra-846) | BAIXA | Conselho exibe textos explicativos e jargão técnico (snapshot, versão, idempotência), contra a regra #846 |
| [ENX-123](04-codigo-morto-e-enxugamento-parte-3.md#enx-123--baixa--sessionstatesessionversion-das-turmas-do-conselho-são-calculados-no-servidor-e-mantidos-no-cliente-mas-nenhuma-tela-os-lê-tom-danger-e-css-mortos) | BAIXA | sessionState/sessionVersion das turmas do Conselho são calculados no servidor e mantidos no cliente, mas nenhuma tela os lê; tom 'danger' e CSS mortos |
| [MAN-047](06-ci-dependencias-e-manutencao.md#man-047--baixa--conselho-renderiza-um-segundo-main-dentro-do-main-do-shell) | BAIXA | Conselho renderiza um segundo <main> dentro do <main> do shell |

| ID | Sev. | Muda com a #1559 (ajustar a correção) |
|---|---|---|
| [MAN-015](06-ci-dependencias-e-manutencao.md#man-015--baixa--preview-local-do-adm-duplica-a-rota-de-importação-e-diverge-da-produção-sem-actor-sem-filtro-de-alunos-fora-da-relação-status-sempre-200) | BAIXA | Preview local do ADM duplica a rota de importação e diverge da produção (sem actor, sem filtro de alunos fora da Relação, status sempre 200) |
| [ENX-001](04-codigo-morto-e-enxugamento.md#enx-001--média--rota-apigradebookaudit-treatment-serviço-contrato-e-tabela-de-tratamento-humano-da-auditoria-sem-nenhuma-tela-desde-bn-dec-046-13112026) | MÉDIA | Rota /api/gradebook/audit-treatment, serviço, contrato e tabela de 'tratamento humano' da Auditoria sem nenhuma tela desde BN-DEC-046 (13/11/2026) |
| [BD-005](03-banco-de-dados.md#bd-005--baixa--tabelas-nota_historico-e-instrumento_historico-aposentadas-pela-bn-dec-039-seguem-no-schema-e-exigem-casos-especiais-no-código) | BAIXA | Tabelas nota_historico e instrumento_historico, aposentadas pela BN-DEC-039, seguem no schema e exigem casos especiais no código |
| [BD-004](03-banco-de-dados.md#bd-004--baixa--colunas-alunoconselho_anterior_por_em-tabela-conselho_anterior_historico-e-gatilho-preparar_conselho_anterior-sem-nenhum-escritor-0-linhas-preservados-só-por-regra-documental) | BAIXA | Colunas aluno.conselho_anterior/_por/_em, tabela conselho_anterior_historico e gatilho preparar_conselho_anterior sem nenhum escritor (0 linhas), preservados só por regra documental |
| [ENX-017](04-codigo-morto-e-enxugamento.md#enx-017--baixa--origem-legacy-dos-diagnósticos-0019-era-transitória-e-ainda-pesa-no-check-e-em-quatro-consultas-da-troca-de-foto) | BAIXA | Origem 'legacy' dos diagnósticos (0019) era transitória e ainda pesa no CHECK e em quatro consultas da troca de foto |
| [BD-006](03-banco-de-dados.md#bd-006--baixa--três-índices-da-conciliação-0015-com-idx_scan--0-e-nenhuma-consulta-que-possa-usá-los) | BAIXA | Três índices da conciliação (0015) com idx_scan = 0 e nenhuma consulta que possa usá-los |
| [MAN-018](06-ci-dependencias-e-manutencao.md#man-018--baixa--readme-das-migrations-do-banco-desatualizado-00030014-fuso-americasao_paulo-sem-001500160018-e-cabeçalhos-candidato-em-migrations-já-aplicadas) | BAIXA | README das migrations do Banco desatualizado (0003–0014, fuso America/Sao_Paulo, sem 0015/0016/0018) e cabeçalhos 'candidato' em migrations já aplicadas |
| [ENX-004](04-codigo-morto-e-enxugamento.md#enx-004--média--fila-legada-student_portalpublication_job-sem-escritor-desde-o-corte-para-a-v2-ainda-alimenta-a-métrica-publicações-aguardando-da-saúde-sempre-0-updates-inúteis-e-uma-coluna-sempre-0-no-histórico) | MÉDIA | Fila legada student_portal.publication_job sem escritor desde o corte para a V2 ainda alimenta a métrica 'Publicações aguardando' da Saúde (sempre 0), UPDATEs inúteis e uma coluna sempre 0 no histórico |
| [ENX-019](04-codigo-morto-e-enxugamento.md#enx-019--baixa--inspect_year_reset_guard_v1-função-security-definer-concedida-ao-gradebook_app-sem-nenhum-chamador-em-runtime) | BAIXA | inspect_year_reset_guard_v1: função SECURITY DEFINER concedida ao gradebook_app sem nenhum chamador em runtime |
| [ENX-027](04-codigo-morto-e-enxugamento.md#enx-027--baixa--ferramentas-de-uso-único-da-limpeza-do-sonar-seguem-em-scriptssonar-com-defeitos-latentes-e-json-de-pares-desatualizado) | BAIXA | Ferramentas de uso único da limpeza do Sonar seguem em scripts/sonar com defeitos latentes e JSON de pares desatualizado |
| [ENX-036](04-codigo-morto-e-enxugamento.md#enx-036--baixa--sessão-administrativa-ainda-aceita-cookie-sem-sidauthenticatedatdurationhours-formato-que-não-existe-mais-e-ficaria-fora-da-revogação-e-do-teto) | BAIXA | Sessão administrativa ainda aceita cookie sem sid/authenticatedAt/durationHours, formato que não existe mais e ficaria fora da revogação e do teto |
| [ENX-007](04-codigo-morto-e-enxugamento.md#enx-007--média--transportes-http-v3-analysis-e-v4-term-comparison-sem-cliente-mantidos-só-pelos-testes) | MÉDIA | Transportes HTTP V3 ('analysis') e V4 ('term-comparison') sem cliente, mantidos só pelos testes |
| [BUG-005](02-bugs-e-logica.md#bug-005--média--portão-legado-gradebook_production_enabled-repetido-em-8-handlers-e-ausente-em-4-rotas-que-também-escrevem-no-banco) | MÉDIA | Portão legado GRADEBOOK_PRODUCTION_ENABLED repetido em 8 handlers e ausente em 4 rotas que também escrevem no Banco |
| [ENX-043](04-codigo-morto-e-enxugamento.md#enx-043--baixa--guarda-e-cast-de-transação-reescritos-em-cada-serviço-embora-já-existam-gradebookpostgrestransactionalportv1-e-requiretransactiondatabasev1) | BAIXA | Guarda e cast de transação reescritos em cada serviço, embora já existam GradebookPostgresTransactionalPortV1 e requireTransactionDatabaseV1 |
| [ENX-045](04-codigo-morto-e-enxugamento.md#enx-045--baixa--rótulos-de-situação-e-de-decisão-do-conselho-duplicados-entre-servidor-contrato-e-tela) | BAIXA | Rótulos de situação e de decisão do Conselho duplicados entre servidor, contrato e tela |
| [MAN-096](06-ci-dependencias-e-manutencao-parte-2.md#man-096--info--o-reset-do-ano-mantém-três-listas-paralelas-de-tabelas-lock-contagem-e-exclusão-sincronizadas-à-mão) | INFO | O reset do ano mantém três listas paralelas de tabelas (lock, contagem e exclusão) sincronizadas à mão |
| [DES-022](05-desempenho.md#des-022--baixa--decisões-individuais-da-conciliação-publicam-relation-para-todos-os-alunos-do-ano-captura-completa-e-evento-ao-vivo-para-todo-o-portal) | BAIXA | Decisões individuais da Conciliação publicam 'relation' para todos os alunos do ano: captura completa e evento ao vivo para todo o Portal |
| [BD-015](03-banco-de-dados.md#bd-015--baixa--student_photoswrite_audit_v1-é-gravada-a-cada-etapa-do-salvamento-de-foto-mas-nunca-é-lida-sem-tela-sem-api-e-não-tem-regra-de-exclusão) | BAIXA | student_photos.write_audit_v1 é gravada a cada etapa do salvamento de foto, mas nunca é lida (sem tela, sem API) e não tem regra de exclusão |
| [MAN-084](06-ci-dependencias-e-manutencao-parte-2.md#man-084--baixa--regras-do-desempenho-e-do-conselho-espalhadas-no-stylescss-global-sobrepostas-pelo-css-do-módulo-cores-de-delta-por-barra-e-regra-legenda-nunca-aplicadas) | BAIXA | Regras do Desempenho e do Conselho espalhadas no styles.css global, sobrepostas pelo CSS do módulo; cores de delta por barra e regra 'Legenda' nunca aplicadas |
| [VOL-025](08-volume-de-codigo.md#vol-025--baixa--css-do-shell-do-adm-em-camadas-de-ajuste-platform-shell--v2-em-114-ocorrências-13-blocos-de-901px--seletores-mortos-e-blocos-repetidos) | BAIXA | CSS do shell do ADM em camadas de ajuste (.platform-shell--v2 em 114 ocorrências, 13 blocos de 901px) + seletores mortos e blocos repetidos |
| [ENX-211](04-codigo-morto-e-enxugamento-parte-4.md#enx-211--baixa--abas-internas-do-banco-tablist-teclado-refs-e-css-ficam-ocultas-por-css-em-produção-e-só-os-testes-as-usam) | BAIXA | Abas internas do Banco (tablist, teclado, refs e CSS) ficam ocultas por CSS em produção e só os testes as usam |
| [BUG-078](02-bugs-e-logica-parte-2.md#bug-078--baixa--telas-do-adm-mostram-datas-no-fuso-do-computador-conselho-desempenho-coletor-prazo-do-relatório-conciliação-enquanto-o-pdf-e-o-portal-usam-o-fuso-da-escola) | BAIXA | Telas do ADM mostram datas no fuso do computador (Conselho, Desempenho, Coletor, prazo do relatório, Conciliação) enquanto o PDF e o Portal usam o fuso da escola |
| [ENX-209](04-codigo-morto-e-enxugamento-parte-4.md#enx-209--baixa--três-arquivos-de-repasse-sem-lógica-brand-marktsx-gradebook-council-surfacetsx-e-gradebook-workspace-pagetsx) | BAIXA | Três arquivos de repasse sem lógica: brand-mark.tsx, gradebook-council-surface.tsx e gradebook-workspace-page.tsx |
| [ENX-217](04-codigo-morto-e-enxugamento-parte-4.md#enx-217--baixa--estilo-do-contador-de-pendências-duplicado-entre-a-coluna-lateral-e-as-abas-de-seção) | BAIXA | Estilo do contador de pendências duplicado entre a coluna lateral e as abas de seção |
| [MAN-079](06-ci-dependencias-e-manutencao-parte-2.md#man-079--baixa--com-edição-pendente-voltar-entre-áreas-e-a-pesquisa-perguntam-descartar-edição-mas-o-menu-lateral-e-as-abas-de-seção-recusam-o-clique-em-silêncio) | BAIXA | Com edição pendente, 'Voltar' entre áreas e a pesquisa perguntam 'Descartar edição?', mas o menu lateral e as abas de seção recusam o clique em silêncio |
| [ENX-226](04-codigo-morto-e-enxugamento-parte-4.md#enx-226--baixa--código-morto-e-duplicado-em-preview-fetch-v1-rota-apime-inalcançável-export-sem-uso-tipo-e-comentário-repetidos-ramo-null-impossível) | BAIXA | Código morto e duplicado em preview-fetch-v1: rota /api/me inalcançável, export sem uso, tipo e comentário repetidos, ramo null impossível |
| [TST-017](07-testes.md#tst-017--baixa--294-linhas-idênticas-de-fixture-e-harness-duplicadas-entre-os-dois-testes-de-ui-do-conselho-v3-com-espera-real-de-20-ms-a-cada-interação) | BAIXA | 294 linhas idênticas de fixture e harness duplicadas entre os dois testes de UI do Conselho V3, com espera real de 20 ms a cada interação |
| [TST-019](07-testes.md#tst-019--baixa--teste-f9-fixa-strings-de-implementação-do-shell-e-frases-explicativas-de-erro-em-vez-de-comportamento-duplicando-testes-de-renderização) | BAIXA | Teste F9 fixa strings de implementação do shell e frases explicativas de erro em vez de comportamento, duplicando testes de renderização |
| [ENX-231](04-codigo-morto-e-enxugamento-parte-4.md#enx-231--baixa--testes-lápide-que-guardam-nomes-e-caminhos-já-removidos-audit-workspace-v1-centrais-clientes-legados-do-conselho-com-asserções-duplicadas) | BAIXA | Testes 'lápide' que guardam nomes e caminhos já removidos (Audit Workspace V1, Centrais, clientes legados do Conselho), com asserções duplicadas |
| [TST-018](07-testes.md#tst-018--baixa--testes-dependentes-da-ordem-estado-criado-num-it-é-exigido-em-outro-conselho-v3-e-tratamento-de-diagnósticos) | BAIXA | Testes dependentes da ordem: estado criado num `it` é exigido em outro (Conselho V3 e Tratamento de diagnósticos) |
| [TST-003](07-testes.md#tst-003--média--current-project-state-v1-obriga-o-project_state-a-manter-um-estado-de-migrations-desatualizado-e-precisa-ser-editado-a-cada-migration-nova) | MÉDIA | current-project-state-v1 obriga o PROJECT_STATE a manter um estado de migrations desatualizado e precisa ser editado a cada migration nova |
| [MAN-008](06-ci-dependencias-e-manutencao.md#man-008--média--listas-de-migrations-e-adaptador-pglite-copiados-em-dezenas-de-testes-divergem-do-esquema-atual-embora-já-exista-um-plano-canônico-em-current-gradebook-schema-v1ts) | MÉDIA | Listas de migrations e adaptador PGlite copiados em dezenas de testes divergem do esquema atual, embora já exista um plano canônico em current-gradebook-schema-v1.ts |
| [TST-031](07-testes.md#tst-031--baixa--testes-waveretired-666-comparam-texto-de-código-fonte-e-documentos-históricos-com-asserções-vazias-e-duplicadas) | BAIXA | Testes 'wave'/'retired-666' comparam texto de código-fonte e documentos históricos, com asserções vazias e duplicadas |
| [VOL-009](08-volume-de-codigo.md#vol-009--média--montagem-de-banco-de-teste-repetida-à-mão-em-55-arquivos-6135-linhas-antes-do-primeiro-teste) | MÉDIA | Montagem de banco de teste repetida à mão em 55 arquivos: 6.135 linhas antes do primeiro teste |
| [BUG-017](02-bugs-e-logica.md#bug-017--média--abrir-o-editor-de-foto-cria-em-student_photosphoto_family_v1-uma-linha-vazia-que-impede-para-sempre-excluir-aluno-lançado-por-engano) | MÉDIA | Abrir o editor de foto cria em student_photos.photo_family_v1 uma linha vazia que impede para sempre 'Excluir aluno lançado por engano' |
| [BD-002](03-banco-de-dados.md#bd-002--baixa--trilha-da-poda-índice-pruned_origin_v2_occurrence_idx-nunca-usado-e-checagem-redundante-de-pruned_origin_v2-na-exclusão-de-aluno) | BAIXA | Trilha da poda: índice pruned_origin_v2_occurrence_idx nunca usado e checagem redundante de pruned_origin_v2 na exclusão de aluno |
| [BD-009](03-banco-de-dados.md#bd-009--baixa--computadores-revogados-do-coletor-ficam-para-sempre-em-collector_authdevicesoauth_grants-e-aparecem-como-revogado-no-painel-do-adm) | BAIXA | Computadores revogados do Coletor ficam para sempre em collector_auth.devices/oauth_grants e aparecem como 'Revogado' no painel do ADM |
| [DES-013](05-desempenho.md#des-013--baixa--priorreceipt-consulta-retired_request_v2-e-receipt_v2-em-duas-idas-ao-banco-por-mutação-da-frequência-dá-para-fazer-em-uma) | BAIXA | priorReceipt consulta retired_request_v2 e receipt_v2 em duas idas ao banco por mutação da Frequência; dá para fazer em uma |
| [MAN-095](06-ci-dependencias-e-manutencao-parte-2.md#man-095--baixa--gradebook_production_enabled-liga-o-banco-de-notas-em-produção-mas-não-está-versionada) | BAIXA | GRADEBOOK_PRODUCTION_ENABLED liga o Banco de Notas em produção, mas não está versionada |
| [MAN-016](06-ci-dependencias-e-manutencao.md#man-016--baixa--bn-dec-043-e-reports_retirement-ainda-descrevem-um-tombstone-de-apigradebookreports-que-não-existe-mais-os-410-dos-demais-transportes-retirados-dependem-de-bn-dec-041) | BAIXA | BN-DEC-043 e REPORTS_RETIREMENT ainda descrevem um tombstone de /api/gradebook/reports que não existe mais; os 410 dos demais transportes retirados dependem de BN-DEC-041 |
| [VOL-024](08-volume-de-codigo.md#vol-024--baixa--previews-só-locais-login-preview-e-servidor-falso-do-adm-do-portal-somam-1344-linhas-fora-do-produto-publicado) | BAIXA | Previews só locais (login-preview e servidor falso do ADM do Portal) somam 1.344 linhas fora do produto publicado |
| [VOL-008](08-volume-de-codigo.md#vol-008--média--testes-de-onda-checkpoint-de-documentação-e-tombstones-16-arquivos-1327-linhas-que-fixam-texto-de-docs-e-de-código) | MÉDIA | Testes de 'onda', checkpoint de documentação e tombstones (16 arquivos, 1.327 linhas) que fixam texto de docs e de código |
| [VOL-016](08-volume-de-codigo.md#vol-016--baixa--mesmo-esqueleto-de-rota-origem-método-autenticação-corpo-limitado-gate-de-ambiente-503-copiado-em-8-rotas-do-banco) | BAIXA | Mesmo esqueleto de rota (origem, método, autenticação, corpo limitado, gate de ambiente, 503) copiado em 8 rotas do Banco |
| [VOL-018](08-volume-de-codigo.md#vol-018--baixa--preview-local-do-adm-api-sintética-no-navegador-e-pglite-é-um-ambiente-paralelo-não-vital) | BAIXA | Preview local do ADM (API sintética no navegador e PGlite) é um ambiente paralelo não vital |
| [VOL-014](08-volume-de-codigo.md#vol-014--baixa--codemods-pontuais-do-sonar-e-script-local-de-uma-issue-antiga-continuam-versionados) | BAIXA | Codemods pontuais do Sonar e script local de uma issue antiga continuam versionados |
| [VOL-002](08-volume-de-codigo.md#vol-002--média--relatórios-de-entrega-por-issue-e-do-d1-aposentado-em-docsgradebook-48-arquivos--diagnóstico-externo-antigo) | MÉDIA | Relatórios de entrega por issue e do D1 aposentado em docs/gradebook (48 arquivos) + diagnóstico externo antigo |
| [VOL-012](08-volume-de-codigo.md#vol-012--baixa--memória-histórica-docsgradebookhistory-exceto-decisions-aprendizados-e-bloco-historical_checkpoint_668-do-project_state) | BAIXA | Memória histórica: docs/gradebook/history (exceto DECISIONS), Aprendizados/ e bloco historical_checkpoint_668 do PROJECT_STATE |

## Metodologia

**Escopo auditado (commit `f0b1f6c`):** ~172 mil linhas de produção em ~900 arquivos (`src/`, `server/`, `shared/`, `functions/`, `workers/`, `migrations/`, `scripts/`, `.github/`, `build/`, `public/`, configs da raiz), ~129 mil linhas de testes (`tests/`) e o banco PostgreSQL de produção (somente metadados e contagens, sem nenhum dado pessoal).

**Como foi feito**

1. **Leitura linha a linha em lotes.** O código foi dividido em 46 lotes de produção (até ~4.500 linhas cada) e 8 lotes de testes (~17 mil linhas cada). Um auditor independente leu cada arquivo do seu lote inteiro, linha por linha, aplicando todos os critérios abaixo e usando busca no repositório inteiro para confirmar hipóteses (quem chama, se há uso, se há checagem de permissão, se o cálculo existe em outro lugar).
2. **Temas transversais.** Nove auditorias atravessaram o repositório inteiro: X1/X2 banco de dados (cada tabela, função, trigger, cron, índice, FK e retenção; quem escreve, quem lê, qual tela mostra), X3 segurança do Centro de Administração (todas as rotas, OIDC/Entra, sessões, CSP nos 4 locais, SSRF, uploads), X4 segurança do Portal do Aluno, coletor e demo pública, X5 código morto e duplicação, X6 CI/CD, dependências e configuração, X7 desempenho ponta a ponta, X8 funcionalidades possivelmente desnecessárias e X9 regras acadêmicas duplicadas, datas e fuso.
3. **Volume de código.** Quatro análises (V1–V4) mediram por que o ecossistema tem tantas linhas e o que pode ser enxugado **sem afetar funções vitais** (ver [Volume de código](08-volume-de-codigo.md)).
4. **Apoio objetivo.** Antes dos auditores, foram coletados: estatísticas reais do banco de produção (linhas, inserts/updates/deletes, índices nunca usados, FKs e ON DELETE, RLS, funções, triggers, pg_cron, roles, Storage, advisors do Supabase), uma análise estática de exports/arquivos sem uso feita com o compilador TypeScript do próprio projeto, `npm audit`, métricas de volume e de duplicação.
5. **Verificação adversarial.** Para cada lote, um segundo agente, independente, reabriu cada achado no código e tentou **refutá-lo** (existe mesmo? linha certa? severidade justa? a correção quebra algo?). Achados refutados foram descartados; achados com ajustes tiveram severidade, linhas e correção reescritas. Achados críticos/altos passaram ainda por uma **2ª verificação independente** focada em impacto real em produção.
6. **Consolidação.** Achados repetidos entre lotes e temas foram unificados (o achado mantido mostra os demais em "Também apontado por outros lotes").

## Critérios da auditoria

| Grupo | O que foi verificado |
|---|---|
| A. Segurança | A1 autenticação e sessão (cookies, expiração, revogação, tokens); A2 autorização em cada rota (papel, área, escopo por ano/turma/conta, IDOR); A3 injeção (SQL, caminhos, cabeçalhos, regex, planilhas); A4 XSS e CSP coerente nos 4 locais; A5 CSRF/origem/CORS; A6 SSRF e fetch externo; A7 segredos/PII em código, logs, erros e respostas; A8 criptografia (hash, tempo constante, aleatoriedade, expiração); A9 limites e DoS (rate limit, tamanho de corpo/arquivo, ReDoS, zip bomb, timeouts); A10 cadeia de suprimentos e CI (permissões, pin de actions, injeção em `run:`). |
| B. Bugs e lógica | B1 condição errada, off-by-one, caso não tratado; B2 erro engolido, promise sem await, rollback ausente; B3 concorrência, idempotência, transações; B4 datas e fuso (America/Bahia), arredondamento de notas/frequência; B5 null/undefined/NaN; B6 vazamento de recursos; B7 React (hooks, efeitos, estado obsoleto, re-render). |
| C. Código morto | C1 exports/funções/componentes/arquivos/rotas/CSS sem uso; C2 código de produção usado só por testes; C3 ramos inalcançáveis, flags constantes, compatibilidade com formatos aposentados; C4 versões antigas coexistindo; C5 scripts, workflows e docs de código removido. |
| D. Desnecessário | D1 duplicação; D2 camada sem ganho; D3 funcionalidade sem uso real; D4 textos de interface desnecessários (regra #846); D5 validação redundante. |
| E. Simplificação | Lógica que pode ficar mais simples com ganho real (antes → depois). |
| F. Desempenho | F1 N+1, await em laço, consulta sem índice; F2 trabalho repetido sem cache; F3 bundle/lazy loading; F4 re-render; F5 polling/heartbeat excessivo; F6 escrita desnecessária no banco (UPDATE sem mudança). |
| G. Banco de dados | G1 tabelas/colunas/views/funções sem consumidor ou sem tela; G2 dados sem regra de retenção; G3 auditorias/históricos que só crescem e ninguém lê; G4 índices sem uso ou faltando; G5 FKs e ON DELETE inadequados; G6 inchaço e hot updates; G7 funções/triggers/roles/extensões/cron sem uso; G8 objetos órfãos no Storage. |
| H. Manutenção | Configuração duplicada/divergente, casts perigosos, contratos divergentes entre cliente e servidor. |

**Severidade:** CRÍTICA = exploração ou perda/corrupção de dados plausível agora; ALTA = falha de segurança ou bug com impacto real provável; MÉDIA = bug em caso menos comum, desperdício relevante ou dívida que causa risco; BAIXA = limpeza/enxugamento com ganho pequeno; INFO = observação útil sem ação urgente.

**Privacidade:** o repositório é público; nenhum dado real de aluno, servidor ou responsável foi copiado para este relatório. As consultas ao banco foram apenas de catálogo e contagens agregadas.

## Cobertura (leitura linha a linha)

| Lote | Área | Arquivos no lote | Linhas no lote | Arquivos lidos (relatado) | Linhas lidas (relatado) | Achados brutos | Refutados | Publicados | Verificado |
|---|---|---|---|---|---|---|---|---|---|
| C01 | .github, build | 19 | 2806 | 19 | 2806 | 15 | 0 | 15 | sim |
| C02 | functions, infra, migrations/README.md … | 46 | 3628 | 46 | 3628 | 14 | 4 | 10 | sim |
| C03 | migrations/collector, migrations/gradebook-simplified | 45 | 2792 | 45 | 2792 | 12 | 0 | 12 | sim |
| C04 | migrations/observability, migrations/postgres, migrations/student-photos … | 35 | 4326 | 35 | 4326 | 11 | 3 | 8 | sim |
| C05 | migrations/student-portal, public, root-config … | 55 | 3842 | 55 | 3842 | 11 | 1 | 10 | sim |
| C06 | scripts/cloudflare-operator-v1.ts, scripts/cloudflare-rate-limit-inventory-v1.ts, scripts/entra | 8 | 3051 | 8 | 3051 | 10 | 0 | 10 | sim |
| C07 | scripts/gradebook, scripts/hyperdrive-production-v1.ts, scripts/sonar … | 14 | 2595 | 14 | 2609 | 5 | 0 | 5 | sim |
| C08 | scripts/student-photos, server, server/attendance | 8 | 3474 | 8 | 3474 | 12 | 1 | 11 | sim |
| C09 | server/auth, server/collector | 22 | 3591 | 22 | 3591 | 12 | 1 | 11 | sim |
| C10 | server/gradebook, server/gradebook/application/audit, server/gradebook/application/council … | 14 | 4484 | 14 | 4484 | 11 | 0 | 11 | sim |
| C11 | server/gradebook/application/read-models, server/gradebook/application/results, server/gradebook/application/settings … | 21 | 4323 | 21 | 4323 | 15 | 0 | 15 | sim |
| C12 | server/gradebook/onedrive-sync, server/gradebook/onedrive-sync/links | 9 | 4463 | 9 | 4463 | 11 | 0 | 11 | sim |
| C13 | server/gradebook/onedrive-sync/links | 8 | 4350 | 8 | 4358 | 21 | 2 | 19 | sim |
| C14 | server/gradebook/onedrive-sync/links, server/gradebook/persistence/postgres, server/gradebook/recovery | 17 | 4008 | 17 | 4008 | 14 | 2 | 12 | sim |
| C15 | server/graph, server/http, server/platform … | 20 | 3306 | 20 | 3306 | 16 | 0 | 16 | sim |
| C16 | server/student-identity/reconciliation | 10 | 3102 | 10 | 3102 | 10 | 1 | 9 | sim |
| C17 | server/student-photos, server/student-photos/http, server/student-portal/academic … | 21 | 4388 | 21 | 4388 | 19 | 3 | 16 | sim |
| C18 | server/student-portal/admin, server/student-portal/admin-client, server/student-portal/auth … | 25 | 4422 | 25 | 4422 | 17 | 0 | 17 | sim |
| C19 | server/student-portal/birth-year, server/student-portal/composition, server/student-portal/crypto … | 42 | 4480 | 42 | 4480 | 17 | 0 | 17 | sim |
| C20 | server/student-portal/observability, server/student-portal/persistence, server/student-portal/photos … | 22 | 4391 | 22 | 4391 | 16 | 1 | 15 | sim |
| C21 | shared, shared/attendance-contracts, shared/gradebook-contracts … | 32 | 4479 | 32 | 4479 | 13 | 1 | 12 | sim |
| C22 | shared/gradebook-contracts/onedrive-sync, shared/gradebook-contracts/operational-workspace, shared/gradebook-contracts/performance … | 20 | 3173 | 20 | 3173 | 11 | 1 | 10 | sim |
| C23 | shared/student-identity, shared/student-photos, shared/student-portal-contracts | 29 | 4492 | 29 | 4492 | 12 | 0 | 12 | sim |
| C24 | shared/student-portal-contracts, src | 6 | 3331 | 6 | 3331 | 16 | 0 | 16 | sim |
| C25 | src/adm-preview, src/features/gradebook/audit-workspace, src/features/gradebook/council … | 16 | 4444 | 16 | 4444 | 14 | 2 | 12 | sim |
| C26 | src/features/gradebook/import | 14 | 4192 | 14 | 4192 | 17 | 2 | 15 | sim |
| C27 | src/features/gradebook/import, src/features/gradebook/onedrive-sync | 7 | 3591 | 7 | 3598 | 20 | 3 | 17 | sim |
| C28 | src/features/gradebook/onedrive-sync, src/features/gradebook/operational-workspace, src/features/gradebook/performance | 13 | 4081 | 13 | 4081 | 14 | 0 | 14 | sim |
| C29 | src/features/gradebook/performance | 13 | 4482 | 13 | 4482 | 13 | 1 | 12 | sim |
| C30 | src/features/gradebook/performance, src/features/gradebook/settings, src/features/student-photos | 22 | 4481 | 22 | 4481 | 13 | 0 | 13 | sim |
| C31 | src/features/student-photos, src/features/student-portal-admin, src/features/student-portal-admin/accounts | 21 | 3606 | 21 | 3606 | 13 | 1 | 12 | sim |
| C32 | src/features/student-portal-admin/accounts, src/features/student-portal-admin/audit, src/features/student-portal-admin/birth-year … | 12 | 4435 | 12 | 4435 | 11 | 1 | 10 | sim |
| C33 | src/features/student-portal-admin/credentials, src/features/student-portal-admin/overview, src/features/student-portal-admin/publication | 26 | 4409 | 26 | 4409 | 12 | 0 | 12 | sim |
| C34 | src/features/student-portal-admin/publication, src/features/student-portal-admin/sessions, src/features/student-portal-admin/settings | 22 | 4363 | 22 | 4363 | 14 | 1 | 13 | sim |
| C35 | src/features/student-portal-admin/settings, src/features/student-portal-admin/shared | 15 | 4409 | 15 | 4409 | 12 | 0 | 12 | sim |
| C36 | src/features/student-portal-admin/shared, src/features/student-portal/auth | 27 | 4437 | 27 | 4437 | 10 | 0 | 10 | sim |
| C37 | src/features/student-portal/auth, src/features/student-portal/frequency, src/features/student-portal/grades … | 17 | 3961 | 17 | 3961 | 10 | 1 | 9 | sim |
| C38 | src/features/student-portal/redesign, src/features/student-portal/schedule, src/features/student-portal/shared … | 15 | 4297 | 15 | 4297 | 11 | 0 | 11 | sim |
| C39 | src/features/student-portal/shell, src/features/student-portal/workspace | 8 | 2363 | 8 | 2363 | 7 | 1 | 6 | sim |
| C40 | src/features/student-portal/workspace | 2 | 2640 | 2 | 2642 | 11 | 0 | 11 | sim |
| C41 | src/features/student-portal/workspace, src/gradebook-domain/calculations/simplified | 8 | 3054 | 8 | 3054 | 10 | 0 | 10 | sim |
| C42 | src/lib, src/platform | 21 | 4436 | 21 | 4436 | 15 | 2 | 13 | sim |
| C43 | src/platform | 18 | 2573 | 18 | 2573 | 12 | 0 | 12 | sim |
| C44 | src/public-portal-demo, src/shared/brand, src/shared/forms … | 36 | 3387 | 36 | 3387 | 14 | 0 | 14 | sim |
| C45 | src/student-portal, src/student-portal-admin-preview, workers/notas-onedrive-sync | 7 | 2842 | 7 | 2849 | 8 | 1 | 7 | sim |
| C46 | workers/public-portal-demo, workers/student-portal | 9 | 860 | 9 | 860 | 10 | 1 | 9 | sim |
| T1 | testes: adm-shell-review-followups-v1.test.tsx … gradebook/fixtures | 79 | 16814 | 79 | 16814 | 21 | 4 | 17 | sim |
| T2 | testes: gradebook/fixtures … gradebook/integration | 65 | 16987 | 65 | 16987 | 19 | 3 | 16 | sim |
| T3 | testes: gradebook/integration … gradebook/relational-schema | 74 | 16903 | 74 | 18900 | 20 | 1 | 19 | sim |
| T4 | testes: gradebook/relational-schema … student-identity/reconciliation-remove-ui-v1.test.tsx | 117 | 16033 | 117 | 16033 | 21 | 3 | 18 | sim |
| T5 | testes: student-identity/reconciliation-ui-v1.test.tsx … student-portal/admin | 89 | 16972 | 89 | 16972 | 19 | 3 | 16 | sim |
| T6 | testes: student-portal/admin … student-portal/runtime | 102 | 16942 | 102 | 16942 | 15 | 2 | 13 | sim |
| T7 | testes: student-portal/runtime … student-portal/ui | 85 | 16974 | 85 | 16974 | 15 | 5 | 10 | sim |
| T8 | testes: student-portal/ui … ui-hardening.test.ts | 75 | 11432 | 75 | 11432 | 14 | 3 | 11 | sim |
| X1 | Banco: gradebook/student_portal | tema | repo | 74 | 9600 | 13 | 5 | 8 | sim |
| X2 | Banco: attendance/collector/fotos/storage/cron | tema | repo | 66 | 8460 | 11 | 0 | 11 | sim |
| X3 | Segurança do Centro de Administração | tema | repo | 92 | 10800 | 18 | 1 | 17 | sim |
| X4 | Segurança do Portal do Aluno, coletor e demo | tema | repo | 98 | 12900 | 15 | 1 | 14 | sim |
| X5 | Código morto e duplicação | tema | repo | 78 | 4300 | 7 | 2 | 5 | sim |
| X6 | CI/CD, dependências e configuração | tema | repo | 53 | 5400 | 21 | 1 | 20 | sim |
| X7 | Desempenho ponta a ponta | tema | repo | 58 | 8600 | 6 | 2 | 4 | sim |
| X8 | Funcionalidades possivelmente desnecessárias | tema | repo | 96 | 8300 | 11 | 0 | 11 | sim |
| X9 | Regras acadêmicas duplicadas, datas e fuso | tema | repo | 60 | 9800 | 13 | 0 | 13 | sim |

"Arquivos/linhas lidos (relatado)" é o que cada auditor declarou ter lido; lotes X1–X9 e V1–V4 são temas transversais (leem o repositório inteiro conforme o tema). "Publicados" já descontam os achados refutados pelo verificador e os derrubados na 2ª verificação, antes da unificação de duplicados.
