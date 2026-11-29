# Código morto, desnecessário e simplificações

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 246 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 7 · BAIXA: 237 · INFO: 2

Parte 4 de 4.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [ENX-188](04-codigo-morto-e-enxugamento-parte-4.md#enx-188--baixa--agrupamento-de-aulas-e-marcas-por-dia-duplicado-na-página-de-frequência-com-mesclagem-de-turno-lido-duas-vezes-inalcançável-e-reordenações-redundantes) | BAIXA | Agrupamento de aulas e marcas por dia duplicado na página de Frequência, com mesclagem de "turno lido duas vezes" inalcançável e reordenações redundantes | [`src/features/student-portal/redesign/frequency-page-v3.tsx:132-959`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L132-L959) |
| [ENX-189](04-codigo-morto-e-enxugamento-parte-4.md#enx-189--baixa--abas-boletimdisciplina-do-workspace-são-sempre-renderizadas-e-sempre-ocultadas-com-css-de-barra-flutuante-morto) | BAIXA | Abas 'Boletim/Disciplina' do workspace são sempre renderizadas e sempre ocultadas, com CSS de barra flutuante morto | [`src/features/student-portal/redesign/redesign-v3.css:102-105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L102-L105) |
| [ENX-190](04-codigo-morto-e-enxugamento-parte-4.md#enx-190--baixa--declarações-e-marcações-mortas-no-css-do-portal-modificador-cover-sempre-presente-fundo-verde-nunca-visível-gap-sobrescrito-classe-pa-flip__flap-sem-regra) | BAIXA | Declarações e marcações mortas no CSS do Portal (modificador cover sempre presente, fundo verde nunca visível, gap sobrescrito, classe pa-flip__flap sem regra) | [`src/features/student-portal/redesign/redesign-v3.css:159-456`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L159-L456) |
| [ENX-191](04-codigo-morto-e-enxugamento-parte-4.md#enx-191--baixa--blocos-duplicados-do-relógio-compacto-pa3-now-e-pa3-countdown-em-redesign-v3css) | BAIXA | Blocos duplicados do relógio compacto (.pa3-now e .pa3-countdown) em redesign-v3.css | [`src/features/student-portal/redesign/redesign-v3.css:1025-1220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L1025-L1220) |
| [ENX-192](04-codigo-morto-e-enxugamento-parte-4.md#enx-192--baixa--campo-today-da-resposta-do-horário-é-calculado-no-sql-validado-e-devolvido-mas-nunca-usado) | BAIXA | Campo `today` da resposta do Horário é calculado no SQL, validado e devolvido, mas nunca usado | [`src/features/student-portal/schedule/client-v1.ts:43-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/schedule/client-v1.ts#L43-L89) |
| [ENX-193](04-codigo-morto-e-enxugamento-parte-4.md#enx-193--baixa--avisos-do-portal-ajuste-de-relógio-duplicado-e-estado-entendi-sincronizado-por-efeito) | BAIXA | Avisos do Portal: ajuste de relógio duplicado e estado "Entendi" sincronizado por efeito | [`src/features/student-portal/shell/portal-notices-v1.tsx:27-306`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/portal-notices-v1.tsx#L27-L306) |
| [ENX-194](04-codigo-morto-e-enxugamento-parte-4.md#enx-194--baixa--declarações-base-do-herói-sempre-sobrescritas-pelas-três-faixas-de-media-query-css-morto-e-lacunas-fracionárias-em-767768px-e-11991200px) | BAIXA | Declarações-base do herói sempre sobrescritas pelas três faixas de media query (CSS morto) e lacunas fracionárias em 767–768px e 1199–1200px | [`src/features/student-portal/shell/student-shell-v1.css:129-546`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L129-L546) |
| [ENX-195](04-codigo-morto-e-enxugamento-parte-4.md#enx-195--baixa--prop-logo-nunca-é-passada-e-as-regras-css--div-para-ela-não-se-aplicam-a-nada) | BAIXA | Prop `logo` nunca é passada e as regras CSS `> div` para ela não se aplicam a nada | [`src/features/student-portal/shell/student-shell-v1.tsx:50-456`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L50-L456) |
| [ENX-196](04-codigo-morto-e-enxugamento-parte-4.md#enx-196--baixa--ramos-de-studentportalpagev1-que-a-produção-nunca-alcança-esqueleto-de-carregamento-estado-maintenance-e-hero-no-ramo-de-erro) | BAIXA | Ramos de StudentPortalPageV1 que a produção nunca alcança: esqueleto de carregamento, estado 'maintenance' e hero no ramo de erro | [`src/features/student-portal/shell/student-shell-v1.tsx:383-541`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L383-L541) |
| [ENX-197](04-codigo-morto-e-enxugamento-parte-4.md#enx-197--baixa--seletor-que-nunca-casa-declarações-base-sempre-sobrescritas-e-bloco-de-movimento-reduzido-duplicado) | BAIXA | Seletor que nunca casa, declarações-base sempre sobrescritas e bloco de movimento reduzido duplicado | [`src/features/student-portal/workspace/student-workspace-v1.css:8-2639`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L8-L2639) |
| [ENX-198](04-codigo-morto-e-enxugamento-parte-4.md#enx-198--baixa--escadas-de-nth-child-para-os-atrasos-da-lista-do-boletim-podem-virar-uma-variável-por-linha) | BAIXA | Escadas de :nth-child para os atrasos da lista do Boletim podem virar uma variável por linha | [`src/features/student-portal/workspace/student-workspace-v1.css:143-1220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L143-L1220) |
| [ENX-199](04-codigo-morto-e-enxugamento-parte-4.md#enx-199--baixa--variáveis-css-definidas-e-nunca-lidas---pa-score--parte-de-data-band-e-var--pa-band-ink-que-sempre-cai-no-fallback) | BAIXA | Variáveis CSS definidas e nunca lidas (--pa-score-*, parte de [data-band]) e var(--pa-band-ink) que sempre cai no fallback | [`src/features/student-portal/workspace/student-workspace-v1.css:247-303`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L247-L303) |
| [ENX-200](04-codigo-morto-e-enxugamento-parte-4.md#enx-200--baixa--regras-dos-cartões-de-período-pa-period-tab-sobrescritas-ou-repetidas-sem-efeito) | BAIXA | Regras dos cartões de período (.pa-period-tab) sobrescritas ou repetidas sem efeito | [`src/features/student-portal/workspace/student-workspace-v1.css:1035-1477`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1035-L1477) |
| [ENX-201](04-codigo-morto-e-enxugamento-parte-4.md#enx-201--baixa--halo-pulsante-e-demais-estilos-base-do-chip-brilhante-e-parte-do-excelente-nunca-são-aplicados) | BAIXA | Halo pulsante e demais estilos-base do chip 'Brilhante' (e parte do 'Excelente') nunca são aplicados | [`src/features/student-portal/workspace/student-workspace-v1.css:1627-1768`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1627-L1768) |
| [ENX-202](04-codigo-morto-e-enxugamento-parte-4.md#enx-202--baixa--prop-profile-do-workspace-é-sempre-null-em-produção-código-usado-só-por-teste) | BAIXA | Prop `profile` do workspace é sempre null em produção (código usado só por teste) | [`src/features/student-portal/workspace/student-workspace-v1.tsx:408-465`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L408-L465) |
| [ENX-203](04-codigo-morto-e-enxugamento-parte-4.md#enx-203--baixa--limiar-brilhante--90-recalculado-em-markbandv1-do-portal-em-vez-de-reutilizar-isbrilliantmarkv1) | BAIXA | Limiar 'Brilhante' (≥ 90%) recalculado em markBandV1 do Portal em vez de reutilizar isBrilliantMarkV1 | [`src/features/student-portal/workspace/student-workspace-v1.tsx:709-718`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L709-L718) |
| [ENX-204](04-codigo-morto-e-enxugamento-parte-4.md#enx-204--baixa--scoreheadv1-recalcula-periodstatusv1-seis-vezes-e-a-nota-de-referência-duas-vezes-por-render) | BAIXA | ScoreHeadV1 recalcula periodStatusV1 seis vezes e a nota de referência duas vezes por render | [`src/features/student-portal/workspace/student-workspace-v1.tsx:1497-1562`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1497-L1562) |
| [ENX-205](04-codigo-morto-e-enxugamento-parte-4.md#enx-205--baixa--condição-redundante-na-composição-do-quantitativo-com-a-para) | BAIXA | Condição redundante na composição do quantitativo com a PARA | [`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:213-219`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L213-L219) |
| [ENX-206](04-codigo-morto-e-enxugamento-parte-4.md#enx-206--baixa--avisos-calculados-pelo-motor-viajam-em-warningcodes-mas-nenhuma-tela-os-lê) | BAIXA | Avisos calculados pelo motor viajam em `warningCodes` mas nenhuma tela os lê | [`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:222-256`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L222-L256) |
| [ENX-207](04-codigo-morto-e-enxugamento-parte-4.md#enx-207--baixa--motor-tem-ramos-inalcançáveis-desde-que-a-cobertura-passou-a-ser-sempre-completa-bn-dec-042) | BAIXA | Motor tem ramos inalcançáveis desde que a cobertura passou a ser sempre completa (BN-DEC-042) | [`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:342-395`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L342-L395) |
| [ENX-208](04-codigo-morto-e-enxugamento-parte-4.md#enx-208--baixa--auditpendingsnapshotv1-é-export-de-produção-usado-só-pelo-teste) | BAIXA | `auditPendingSnapshotV1` é export de produção usado só pelo teste | [`src/platform/audit-pending-v1.ts:35-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L35-L37) |
| [ENX-209](04-codigo-morto-e-enxugamento-parte-4.md#enx-209--baixa--três-arquivos-de-repasse-sem-lógica-brand-marktsx-gradebook-council-surfacetsx-e-gradebook-workspace-pagetsx) | BAIXA | Três arquivos de repasse sem lógica: brand-mark.tsx, gradebook-council-surface.tsx e gradebook-workspace-page.tsx | [`src/platform/gradebook-workspace-page.tsx:1-5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-page.tsx#L1-L5) |
| [ENX-210](04-codigo-morto-e-enxugamento-parte-4.md#enx-210--baixa--mapa-de-áreas-do-banco-repetido-em-quatro-estruturas-e-pré-carga-de-áreas-que-a-pessoa-não-pode-abrir) | BAIXA | Mapa de áreas do Banco repetido em quatro estruturas e pré-carga de áreas que a pessoa não pode abrir | [`src/platform/gradebook-workspace-shell.tsx:131-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L131-L160) |
| [ENX-211](04-codigo-morto-e-enxugamento-parte-4.md#enx-211--baixa--abas-internas-do-banco-tablist-teclado-refs-e-css-ficam-ocultas-por-css-em-produção-e-só-os-testes-as-usam) | BAIXA | Abas internas do Banco (tablist, teclado, refs e CSS) ficam ocultas por CSS em produção e só os testes as usam | [`src/platform/gradebook-workspace-shell.tsx:223-351`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L223-L351) |
| [ENX-212](04-codigo-morto-e-enxugamento-parte-4.md#enx-212--baixa--exports-sem-consumidor-externo-e-re-export-usado-só-por-teste-nos-módulos-da-plataforma) | BAIXA | Exports sem consumidor externo e re-export usado só por teste nos módulos da plataforma | [`src/platform/groups-client-v1.ts:57-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/groups-client-v1.ts#L57-L79) |
| [ENX-213](04-codigo-morto-e-enxugamento-parte-4.md#enx-213--baixa--validação-de-e-mail-aviso-noticev1-e-normalização-de-texto-duplicados-nas-telas-de-acessosgrupos) | BAIXA | Validação de e-mail, aviso (NoticeV1) e normalização de texto duplicados nas telas de Acessos/Grupos | [`src/platform/groups-setting-v1.tsx:50-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/groups-setting-v1.tsx#L50-L93) |
| [ENX-214](04-codigo-morto-e-enxugamento-parte-4.md#enx-214--baixa--correlationid-do-estado-de-erro-da-plataforma-nunca-é-preenchido-o-chip-correlação-do-app-é-inalcançável) | BAIXA | correlationId do estado de erro da plataforma nunca é preenchido; o chip 'Correlação' do App é inalcançável | [`src/platform/platform-data-v2.ts:7-10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/platform-data-v2.ts#L7-L10) |
| [ENX-215](04-codigo-morto-e-enxugamento-parte-4.md#enx-215--baixa--componente-emptystate-e-seu-css-não-são-usados-em-lugar-nenhum) | BAIXA | Componente EmptyState e seu CSS não são usados em lugar nenhum | [`src/platform/presentation.tsx:7-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/presentation.tsx#L7-L31) |
| [ENX-216](04-codigo-morto-e-enxugamento-parte-4.md#enx-216--baixa--categoria-configuração-e-ícone-configuration-da-busca-nunca-são-produzidos-ramo-morto) | BAIXA | Categoria 'Configuração' e ícone 'configuration' da busca nunca são produzidos (ramo morto) | [`src/platform/search-model.ts:10-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search-model.ts#L10-L22) |
| [ENX-217](04-codigo-morto-e-enxugamento-parte-4.md#enx-217--baixa--estilo-do-contador-de-pendências-duplicado-entre-a-coluna-lateral-e-as-abas-de-seção) | BAIXA | Estilo do contador de pendências duplicado entre a coluna lateral e as abas de seção | [`src/platform/section-links-v1.css:7-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/section-links-v1.css#L7-L22) |
| [ENX-218](04-codigo-morto-e-enxugamento-parte-4.md#enx-218--baixa--dois-leitores-periódicos-quase-idênticos-na-coluna-lateral-saúde-e-conciliação) | BAIXA | Dois leitores periódicos quase idênticos na coluna lateral (saúde e Conciliação) | [`src/platform/sidebar-health-v1.ts:16-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/sidebar-health-v1.ts#L16-L83) |
| [ENX-219](04-codigo-morto-e-enxugamento-parte-4.md#enx-219--baixa--seções-legadas-birth-e-publication-em-studentportalsection-só-existem-para-um-teste-e-a-descrição-da-área-qr-ainda-anuncia-nascimento) | BAIXA | Seções legadas 'birth' e 'publication' em StudentPortalSection só existem para um teste, e a descrição da área QR ainda anuncia 'Nascimento' | [`src/platform/student-portal-module.ts:15-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/student-portal-module.ts#L15-L52) |
| [ENX-220](04-codigo-morto-e-enxugamento-parte-4.md#enx-220--baixa--withstudentportalmodule-repete-no-cliente-o-filtro-que-o-servidor-já-aplica-ao-painel-do-aluno) | BAIXA | withStudentPortalModule repete no cliente o filtro que o servidor já aplica ao Painel do Aluno | [`src/platform/student-portal-module.ts:53-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/student-portal-module.ts#L53-L61) |
| [ENX-221](04-codigo-morto-e-enxugamento-parte-4.md#enx-221--baixa--dupla-ativação-nas-análises-da-saúde-aba-selecionada-e-dentro-dela-botão-ver) | BAIXA | Dupla ativação nas análises da Saúde: aba selecionada e, dentro dela, botão 'Ver …' | [`src/platform/system-health-analysis-v1.tsx:16-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-analysis-v1.tsx#L16-L40) |
| [ENX-222](04-codigo-morto-e-enxugamento-parte-4.md#enx-222--baixa--prop-intervalms-e-o-contexto-liverefreshintervalv1-de-liverefreshscopev1-são-usados-só-por-testes) | BAIXA | Prop `intervalMs` e o contexto LiveRefreshIntervalV1 de LiveRefreshScopeV1 são usados só por testes | [`src/shared/live-data/live-refresh-scope-v1.ts:3-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-scope-v1.ts#L3-L38) |
| [ENX-223](04-codigo-morto-e-enxugamento-parte-4.md#enx-223--baixa--campos-requested-e-settledat-do-agendador-são-gravados-e-nunca-lidos) | BAIXA | Campos `requested` e `settledAt` do agendador são gravados e nunca lidos | [`src/shared/live-data/live-refresh-v1.ts:10-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-v1.ts#L10-L216) |
| [ENX-224](04-codigo-morto-e-enxugamento-parte-4.md#enx-224--baixa--banco-de-notas-tem-dois-boundaries-de-erro-aninhados-com-comportamentos-opostos-o-areaerrorboundaryv1-externo-nunca-atua-e-seu-comentário-contradiz-o-interno) | BAIXA | Banco de notas tem dois boundaries de erro aninhados com comportamentos opostos; o AreaErrorBoundaryV1 externo nunca atua e seu comentário contradiz o interno | [`src/shared/ui/area-error-boundary-v1.tsx:18-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/area-error-boundary-v1.tsx#L18-L48) |
| [ENX-225](04-codigo-morto-e-enxugamento-parte-4.md#enx-225--baixa--exports-sem-consumidor-externo-pushstepv1-e-last_address_key_v1) | BAIXA | Exports sem consumidor externo: pushStepV1 e LAST_ADDRESS_KEY_V1 | [`src/shared/ui/history-step-v1.ts:73-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/history-step-v1.ts#L73-L81) |
| [ENX-226](04-codigo-morto-e-enxugamento-parte-4.md#enx-226--baixa--código-morto-e-duplicado-em-preview-fetch-v1-rota-apime-inalcançável-export-sem-uso-tipo-e-comentário-repetidos-ramo-null-impossível) | BAIXA | Código morto e duplicado em preview-fetch-v1: rota /api/me inalcançável, export sem uso, tipo e comentário repetidos, ramo null impossível | [`src/student-portal-admin-preview/preview-fetch-v1.tsx:262-268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal-admin-preview/preview-fetch-v1.tsx#L262-L268) |
| [ENX-227](04-codigo-morto-e-enxugamento-parte-4.md#enx-227--baixa--regra-do-percentual-de-frequência-arredondado-a-1-casa-reescrita-na-demonstração-em-vez-de-vir-de-um-único-núcleo) | BAIXA | Regra do percentual de frequência (arredondado a 1 casa) reescrita na demonstração em vez de vir de um único núcleo | [`src/student-portal/demo-data-v3.ts:189-214`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L189-L214) |
| [ENX-228](04-codigo-morto-e-enxugamento-parte-4.md#enx-228--baixa--demonstração-reimplementa-duas-vezes-o-helper-later-espera--abort-e-não-remove-o-listener-de-abort) | BAIXA | Demonstração reimplementa duas vezes o helper `later` (espera + abort) e não remove o listener de abort | [`src/student-portal/demo-data-v3.ts:274-478`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L274-L478) |
| [ENX-229](04-codigo-morto-e-enxugamento-parte-4.md#enx-229--baixa--elementos-sempre-renderizados-e-sempre-ocultos-pelo-css-do-shell-atalho-ctrl-k-da-busca-e-selotítulo-visual-do-pageheader) | BAIXA | Elementos sempre renderizados e sempre ocultos pelo CSS do shell: atalho 'Ctrl K' da busca e selo/título visual do PageHeader | [`src/styles.css:1695-1698`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L1695-L1698) |
| [ENX-230](04-codigo-morto-e-enxugamento-parte-4.md#enx-230--baixa--gancho-de-depuração-morto-no-teste-de-rotas-do-coletor-collector_render_qa-grava-htmlcss-em-disco) | BAIXA | Gancho de depuração morto no teste de rotas do Coletor (COLLECTOR_RENDER_QA) grava HTML/CSS em disco | [`tests/collector/routes-v1.test.ts:203-212`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/collector/routes-v1.test.ts#L203-L212) |
| [ENX-231](04-codigo-morto-e-enxugamento-parte-4.md#enx-231--baixa--testes-lápide-que-guardam-nomes-e-caminhos-já-removidos-audit-workspace-v1-centrais-clientes-legados-do-conselho-com-asserções-duplicadas) | BAIXA | Testes 'lápide' que guardam nomes e caminhos já removidos (Audit Workspace V1, Centrais, clientes legados do Conselho), com asserções duplicadas | [`tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts:12-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts#L12-L42) |
| [ENX-232](04-codigo-morto-e-enxugamento-parte-4.md#enx-232--baixa--compatibilidade-com-clientes-antigos-no-analytics-v6-includelearning-e-includestudentdimensions-opcionais-só-é-exercitada-por-testes) | BAIXA | Compatibilidade com 'clientes antigos' no Analytics V6 (includeLearning e includeStudentDimensions opcionais) só é exercitada por testes | [`tests/gradebook/performance/performance-learning-opt-in-v1.test.ts:11-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-learning-opt-in-v1.test.ts#L11-L36) |
| [ENX-233](04-codigo-morto-e-enxugamento-parte-4.md#enx-233--baixa--production-releasetestts-repete-asserts-de-platform-contract-e-platform-snapshot) | BAIXA | production-release.test.ts repete asserts de platform-contract e platform-snapshot | [`tests/production-release.test.ts:16-33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/production-release.test.ts#L16-L33) |
| [ENX-234](04-codigo-morto-e-enxugamento-parte-4.md#enx-234--baixa--ramo-de-upgrade-websocket-status-101-em-withsecurityheaders-e-seu-teste-não-têm-mais-rota-no-adm) | BAIXA | Ramo de upgrade WebSocket (status 101) em withSecurityHeaders e seu teste não têm mais rota no ADM | [`tests/security.test.ts:94-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/security.test.ts#L94-L98) |
| [ENX-235](04-codigo-morto-e-enxugamento-parte-4.md#enx-235--baixa--pt_br_up_to_3_decimals_v1-existe-só-para-o-teste-equivalências-comparam-intl-com-intl) | BAIXA | PT_BR_UP_TO_3_DECIMALS_V1 existe só para o teste; equivalências comparam Intl com Intl | [`tests/shared/locale-format-v1.test.ts:61-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/shared/locale-format-v1.test.ts#L61-L73) |
| [ENX-236](04-codigo-morto-e-enxugamento-parte-4.md#enx-236--baixa--iteach-de-um-único-caso-com-ramos-mortos-e-aftereachcleanup-redundante-em-reconciliation-ui) | BAIXA | it.each de um único caso com ramos mortos e afterEach(cleanup) redundante em reconciliation-ui | [`tests/student-identity/reconciliation-ui-v1.test.tsx:284-386`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/reconciliation-ui-v1.test.tsx#L284-L386) |
| [ENX-237](04-codigo-morto-e-enxugamento-parte-4.md#enx-237--baixa--preview-local-v1ts-é-helper-manual-sem-script-que-depende-de-esbuild-transitivo-e-mantém-readme-divergente) | BAIXA | preview-local-v1.ts é helper manual sem script, que depende de esbuild transitivo e mantém README divergente | [`tests/student-portal/frontend-integration/preview-local-v1.ts:1-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/preview-local-v1.ts#L1-L147) |
| [ENX-238](04-codigo-morto-e-enxugamento-parte-4.md#enx-238--baixa--reconciliation_fallback_1269_v1md-manda-executar-arquivos-de-preview-que-não-existem) | BAIXA | RECONCILIATION_FALLBACK_1269_V1.md manda executar arquivos de preview que não existem | [`tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md:19-128`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md#L19-L128) |
| [ENX-239](04-codigo-morto-e-enxugamento-parte-4.md#enx-239--baixa--turnstile-provider-proofts-nunca-é-executado-por-nenhum-config-script-ou-workflow) | BAIXA | turnstile-provider-proof.ts nunca é executado por nenhum config, script ou workflow | [`tests/student-portal/security/turnstile-provider-proof.ts:1-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/turnstile-provider-proof.ts#L1-L38) |
| [ENX-240](04-codigo-morto-e-enxugamento-parte-4.md#enx-240--baixa--fixture-de-nascimento-mantém-um-simulador-de-birth-writebirth-batch-cerca-de-85-linhas-que-nenhum-teste-usa-e-que-o-servidor-já-recusa) | BAIXA | Fixture de nascimento mantém um simulador de birth-write/birth-batch (cerca de 85 linhas) que nenhum teste usa e que o servidor já recusa | [`tests/student-portal/ui/birth-year/fixtures-v1.ts:66-152`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/birth-year/fixtures-v1.ts#L66-L152) |
| [ENX-241](04-codigo-morto-e-enxugamento-parte-4.md#enx-241--baixa--ramos-e-opções-mortos-em-fixtures-e-helpers-de-teste-credenciais-publicação-personalizações) | BAIXA | Ramos e opções mortos em fixtures e helpers de teste (credenciais, publicação, personalizações) | [`tests/student-portal/ui/credentials/fixtures-v1.ts:83-195`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/fixtures-v1.ts#L83-L195) |
| [ENX-242](04-codigo-morto-e-enxugamento-parte-4.md#enx-242--baixa--o-ramo-de-assets-do-edge-do-portal-é-inalcançável-em-produção-o-_routesjson-exclui-assets-e-os-testes-validam-um-roteamento-diferente-do-real) | BAIXA | O ramo de assets do edge do Portal é inalcançável em produção (o _routes.json exclui /assets/*), e os testes validam um roteamento diferente do real | [`workers/student-portal/edge/[[path]].ts:21-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/edge/%5B%5Bpath%5D%5D.ts#L21-L133) |
| [ENX-243](04-codigo-morto-e-enxugamento-parte-4.md#enx-243--baixa--o-fetch-padrão-do-worker-do-portal-duplica-o-portalselfentrypointfetch-e-só-testes-o-alcançam) | BAIXA | O fetch padrão do Worker do Portal duplica o PortalSelfEntrypoint.fetch, e só testes o alcançam | [`workers/student-portal/index.ts:60-200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/index.ts#L60-L200) |
| [ENX-244](04-codigo-morto-e-enxugamento-parte-4.md#enx-244--baixa--ferramenta-de-prova-temporária-do-hyperdrive-705-ainda-mantida-com-job-manual-que-publica-worker-com-o-token-de-deploy-usada-pela-última-vez-em-12092026) | BAIXA | Ferramenta de prova temporária do Hyperdrive (#705) ainda mantida, com job manual que publica Worker com o token de deploy; usada pela última vez em 12/09/2026 | [`workers/student-portal/prove-runtime.mjs:1-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/prove-runtime.mjs#L1-L86) |
| [ENX-245](04-codigo-morto-e-enxugamento-parte-4.md#enx-245--info--fixtures-sintéticas-de-teste-moram-em-shared-árvore-de-contratos-de-produção) | INFO | Fixtures sintéticas de teste moram em shared/ (árvore de contratos de produção) | [`shared/student-portal-contracts/fixtures-v1.ts:1-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/fixtures-v1.ts#L1-L51) |
| [ENX-246](04-codigo-morto-e-enxugamento-parte-4.md#enx-246--info--parametrizações-que-não-variam-nada-iteach-com-largura-ignorada-pelo-jsdom-e-iteach-de-um-único-caso) | INFO | Parametrizações que não variam nada: it.each com largura ignorada pelo JSDOM e it.each de um único caso | [`tests/live-data/stable-read-status-v1.test.tsx:8-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/stable-read-status-v1.test.tsx#L8-L35) |

## Achados

### ENX-188 · BAIXA · Agrupamento de aulas e marcas por dia duplicado na página de Frequência, com mesclagem de "turno lido duas vezes" inalcançável e reordenações redundantes

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/frequency-page-v3.tsx:132-959`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L132-L959) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C37 |
| Outros locais | [`server/attendance/service-v2.ts:343-376`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L343-L376)<br>[`src/student-portal/demo-data-v3.ts:157-170`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L157-L170)<br>[`shared/attendance-contracts/frequency-v2.ts:634-640`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L634-L640) |

**Evidência**

`````tsx
138 function mergeShiftV3(same: ShiftLessonsV3, day: LessonDayV3, today: string) {
141   same.slots = [...new Set([...same.slots, ...other.slots])].sort((a, b) => a - b);

ringTotalsOf (322-331):
324     const list = lessonsByDay.get(day.date) ?? [];
325     const same = list.find((item) => item.shift === day.shift);
326     if (same) mergeShiftV3(same, day, today);
331   for (const mark of marks) marksByDay.set(mark.date, [...(marksByDay.get(mark.date) ?? []), mark]);

useMonthDaysV3 (941-959) repete o mesmo laço:
944       const list = map.get(day.date) ?? [];
945       const same = list.find((item) => item.shift === day.shift);
946       if (same) mergeShiftV3(same, day, today);
950     for (const list of map.values()) list.sort((a, b) => a.shift.localeCompare(b.shift));
955     for (const mark of data.marks) map.set(mark.date, [...(map.get(mark.date) ?? []), mark]);
956     for (const list of map.values())
957       list.sort((a, b) => a.shift.localeCompare(b.shift) || a.slot - b.slot);

Servidor (server/attendance/service-v2.ts): 348 `byDay.get(`${date}:${shift}`)` (um item por data e turno), 363 `.sort((a, b) => a.date.localeCompare(b.date) || a.shift.localeCompare(b.shift))`, 368 `slots: [...day.slots].sort(...)`, 374 `lesson.pending = pending.sort(...)`.
monthDataV3 (866-871) cria um objeto novo a cada render, o que derruba o useMemo([data, today]) da linha 952.
`````

**Problema**

(a) O agrupamento "dias → turnos por data" e "marcas → data" está escrito duas vezes, em ringTotalsOf (322-331) e em useMonthDaysV3 (941-959). Qualquer correção, como a das marcas fora das aulas lidas, precisa ser repetida nos dois lugares. (b) mergeShiftV3 (138-144) e os ramos `if (same)` (326 e 946) não executam com os dados reais. withLessonDaysV2 (server/attendance/service-v2.ts:343-376) já entrega um único FrequencyDayV2 por (data, turno), inclusive quando duas fichas do aluno cobrem o mesmo dia. monthOfReadV2 (426-436) separa os meses por prefixo de data, então o flatMap anual de ringTotalsOf também não repete pares. A demo (src/student-portal/demo-data-v3.ts:157-176) gera um item por data, e nenhum teste da página cobre a mesclagem. (c) As ordenações de slots e pending (134, 136, 141-142) e de turnos (950) repetem o que o servidor já faz (service-v2.ts:363, 368, 374, com o mesmo localeCompare). A ordenação das marcas (956-957) não tem leitor: dayOf usa length/every/some, selectedDayV3 monta um Map e firstPick ordena as chaves. O efeito sobre desempenho é desprezível: no máximo cerca de 12 marcas por dia, e o useMemo atual já acerta nas re-renderizações internas, como a troca de dia. O ganho está em ter menos código e um único ponto de agrupamento.

**Correção necessária (passo a passo, linha a linha)**

1) Substituir shiftLessonsOfV3 (132-137) e mergeShiftV3 (138-144) por dois ajudantes:
```ts
function lessonsByDayV3(days: readonly LessonDayV3[], today: string) {
  const map = new Map<string, ShiftLessonsV3[]>();
  for (const day of days) {
    const lessons = { shift: day.shift, slots: day.slots, complete: day.complete, pending: pendingTodayV2(day, today) };
    const list = map.get(day.date);
    if (list) list.push(lessons);
    else map.set(day.date, [lessons]);
  }
  return map;
}
function marksByDayV3(marks: readonly MarkV3[]) {
  const map = new Map<string, MarkV3[]>();
  for (const mark of marks) {
    const list = map.get(mark.date);
    if (list) list.push(mark);
    else map.set(mark.date, [mark]);
  }
  return map;
}
```
Ajustar o tipo ShiftLessonsV3 (122) para `slots: readonly number[]; pending: readonly number[]`, para aceitar os arrays do servidor sem cópia. settledV3, dayOf e lessonStateV3 só leem esses campos.
2) ringTotalsOf: trocar as linhas 322-331 por `const lessonsByDay = lessonsByDayV3(days, today); const marksByDay = marksByDayV3(marks);`.
3) useMonthDaysV3: trocar 941-959 por `const lessonsByDay = useMemo(() => lessonsByDayV3(data.days ?? [], today), [data.days, today]);` e `const marksByDay = useMemo(() => marksByDayV3(data.marks), [data.marks]);`. As dependências por campo são opcionais e não mudam o resultado.
4) Se o achado da marca fora das aulas lidas (índice 0) for aplicado, chamar withMarkedSlotsV3 dentro de lessonsByDayV3 (recebendo o mapa de marcas), para manter um único ponto de construção.
5) No comentário de FrequencyDayV2 (shared/attendance-contracts/frequency-v2.ts:627-633), registrar que (date, shift) é único por resposta, o que já é garantido por withLessonDaysV2. Assim, se um dia o servidor mudar, a premissa fica explícita. Isso é só comentário, sem mudança de forma do contrato.
6) Referências: o Grep de `mergeShiftV3` e `shiftLessonsOfV3` só encontra frequency-page-v3.tsx (132, 139, 140, 326, 327, 946, 947). Não há outros chamadores.
7) Validar com `npx vitest run tests/student-portal/ui/redesign/frequency-page-v3.test.tsx tests/student-portal/ui/redesign/frequency-year-end-v3.test.tsx` e depois `npm run verify`.

**Ganho**

Cerca de 25 linhas a menos, um único caminho de agrupamento, sem trabalho quadrático e com memoização efetiva no calendário.

**Risco / cuidados da correção**

Baixo. A saída é idêntica para os dados que o servidor produz hoje. Se um dia o contrato admitir dois itens do mesmo turno na mesma data, a contagem de posições duplicaria; vale registrar no comentário de FrequencyDayV2 que (date, shift) é único.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe: ringTotalsOf (322-331) e useMonthDaysV3 (941-959) repetem o agrupamento de dias e de marcas. mergeShiftV3 é inalcançável. withLessonDaysV2 (service-v2.ts:343-376) já funde por `${date}:${shift}`, inclusive duas fichas do mesmo turno; monthOfReadV2 separa os meses por prefixo de data (service-v2.ts:426-436); e a demo gera um item por data. Nenhum teste da página cria (data, turno) repetido. As ordenações de slots, pending e turnos repetem o que o servidor já faz (368, 374, 363), e a ordenação das marcas (956-957) não tem leitor: dayOf usa length/every/some, e selectedDayV3 e firstPick usam Map e chaves. Duas alegações de desempenho, porém, são exageradas. (d) A cópia de array por marca é desprezível, porque há no máximo cerca de 12 marcas por dia. (e) O memo de useMonthDaysV3 acerta nas re-renderizações internas de FrequencyMonthV3, como a troca de dia (`picked`), e só falha quando o pai re-renderiza. useTodayV3 só muda à meia-noite, então isso é raro, e "quase nunca acerta" não procede. O achado vale como simplificação, sem ganho de desempenho relevante.

</details>

---

### ENX-189 · BAIXA · Abas 'Boletim/Disciplina' do workspace são sempre renderizadas e sempre ocultadas, com CSS de barra flutuante morto

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/redesign-v3.css:102-105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L102-L105) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C38, C40 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.tsx:2013-2027`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L2013-L2027)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:563-584`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L563-L584)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:679-681`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L679-L681)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:705-707`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L705-L707)<br>[`tests/student-portal/ui/workspace/student-workspace-v1.test.tsx:34-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/workspace/student-workspace-v1.test.tsx#L34-L56)<br>[`src/features/student-portal/redesign/portal-pages-v3.tsx:359-362`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/portal-pages-v3.tsx#L359-L362) |

**Evidência**

`````css
redesign-v3.css:102-105
/* The real Notas page with its cover, without its floating switch (the menu replaces it). */
.pa3-panel--grades .pa-workspace-nav-surface {
  display: none;
}
portal-pages-v3.tsx:391 sempre aplica `pa3-panel pa3-panel--${id}` e PortalPagesV3 (243-255) sempre usa PortalMenuPagesV3, inclusive com Notas sozinha; student-shell-v1.tsx:484 é o único lugar que renderiza `<StudentPortalWorkspaceV1 ... />` (Grep), sempre dentro de PortalPagesV3. Logo, student-workspace-v1.tsx:2013-2027 (`<Surface ... className="pa-workspace-nav-surface"> <Tabs.ListContainer> <Tabs.List aria-label="Áreas do Portal do Aluno"> ... Boletim ... Disciplina ...`) nunca aparece, e student-workspace-v1.css:563-584, 679-681 e 705-707 (posicionamento fixo, largura etc. da barra flutuante) nunca se aplicam visualmente. Os testes tests/student-portal/ui/workspace/student-workspace-v1.test.tsx:34, 48 e 56 clicam nessa tablist em jsdom (sem CSS).
`````

**Problema**

O workspace de Notas renderiza sempre `<Surface className="pa-workspace-nav-surface"><Tabs.ListContainer><Tabs.List aria-label="Áreas do Portal do Aluno">… Boletim … Disciplina …` (student-workspace-v1.tsx:2013-2027). O único caminho de renderização (student-shell-v1.tsx:484 → PortalPagesV3 → PortalMenuPagesV3, portal-pages-v3.tsx:243-255 e 391) sempre aplica `pa3-panel--grades`, e `.pa3-panel--grades .pa-workspace-nav-surface { display: none; }` (redesign-v3.css:102-105) a esconde em qualquer largura. Por isso, o CSS de posicionamento da barra flutuante em student-workspace-v1.css:563-584 (`position: fixed`, `bottom`, `width`, `box-shadow`, `.tabs__tab`), 679-681 e 705-707 nunca tem efeito visual. A navegação real entre as áreas é feita por `goArea` (abrir disciplina no boletim e `onBack`, 2064) e pelo histórico (popstate, 1987-1999). Os testes em tests/student-portal/ui/workspace/student-workspace-v1.test.tsx:34-56 e 528 clicam nessa tablist no jsdom, sem CSS, e cobrem uma navegação que o usuário nunca vê.

**Correção necessária (passo a passo, linha a linha)**

Opção mínima (recomendada, resultado visual idêntico):
1. src/features/student-portal/workspace/student-workspace-v1.css: remover 563-576 (`.pa-workspace-nav-surface { position: fixed; … backdrop-filter: blur(14px); }`), 578-580 (`.pa-workspace-nav-surface > * { max-width: 100%; }`), 582-584 (`.pa-workspace-nav-surface .tabs__tab { gap: 0.42rem; }`), 679-681 (`.pa-workspace-nav-surface { width: 22rem; }` dentro de `@media (min-width: 760px)`) e 705-707 (`.pa-workspace-nav-surface { width: calc(100% - 1rem); }` dentro de `@media (max-width: 420px)`).
2. Manter redesign-v3.css:102-105, que continua escondendo o Surface.
3. Conferir com Grep que `pa-workspace-nav-surface` só reste em student-workspace-v1.tsx:2013 e redesign-v3.css:103.
Opção completa (opcional, risco médio-baixo): em student-workspace-v1.tsx:2004-2027, deixar de renderizar o `<Surface className="pa-workspace-nav-surface">…</Surface>` e trocar `<Tabs>`/`<Tabs.Panel>` por renderização condicional por `area`, preservando o foco que hoje é levado ao h2 de `[data-area-live]` (useLayoutEffect 1965-1977, que procura `:scope > [role="tabpanel"]`; ajustar esse seletor). Depois, remover redesign-v3.css:102-105 e os imports `LayoutDashboard`, `BookOpenCheck` e `Surface` que ficarem sem uso (conferir com Grep). Atualizar tests/student-portal/ui/workspace/student-workspace-v1.test.tsx:34-56 e 528 para navegar pela ação real (abrir a disciplina pelo boletim e usar Voltar/popstate) em vez da tablist.
Validação: `npx vitest run tests/student-portal/ui/workspace/student-workspace-v1.test.tsx` e conferência no preview de que abrir uma disciplina e voltar (inclusive pelo botão Voltar do navegador) continua igual.

**Ganho**

Menos DOM e CSS no Portal, testes que refletem a navegação real e árvore de acessibilidade coerente.

**Risco / cuidados da correção**

Opção mínima: nulo. Opção completa: médio-baixo — React Aria Tabs também cuida do foco/seleção; é preciso preservar o foco ao trocar de área.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C40** — Estilos e espaço inferior reservados para a barra flutuante Boletim/Disciplina, que está sempre oculta em produção ([`src/features/student-portal/workspace/student-workspace-v1.css:1-707`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1-L707))

  Correção proposta por esse lote:

  1) Linha 5: apagar `padding-bottom: calc(5.75rem + env(safe-area-inset-bottom, 0px));`.
  2) Apagar 563–584 (`.pa-workspace-nav-surface`, `> *` e `.tabs__tab`).
  3) No @media (min-width: 760px), 674–686: apagar as regras `.pa-student-workspace { padding-bottom ... }` (675–677) e `.pa-workspace-nav-surface { width: 22rem }` (679–681). Veja o achado de declarações redundantes sobre o `.pa-boletim-section` que sobra nesse bloco.
  4) No @media (max-width: 420px): apagar 705–707.
  5) Manter no TSX o Surface com o Tabs.List (student-workspace-v1.tsx:2013–2028), porque o RAC Tabs precisa da TabList para os painéis, e manter o display:none em redesign-v3.css:103 (ou movê-lo para cá como a única regra de `.pa-workspace-nav-surface`, já que o workspace só existe nesse painel).
  Grep confirma que nenhum teste referencia `pa-workspace-nav-surface` nem `5.75rem`.
  Validação: em 360 px e 1280 px, o fim da página Notas deve ter o mesmo respiro inferior da Frequência, o último cartão não pode ficar sob o menu fixo e a navegação por Tab até o último controle continua visível (scroll-padding-bottom de redesign-v3.css:432).

</details>

<details><summary>Notas da verificação</summary>

Verificador: O achado procede. StudentPortalWorkspaceV1 só é renderizado em student-shell-v1.tsx:484, sempre dentro de PortalPagesV3. Esse caminho usa sempre PortalMenuPagesV3, com a classe `pa3-panel pa3-panel--grades` (portal-pages-v3.tsx:391), e `.pa3-panel--grades .pa-workspace-nav-surface { display: none }` tem especificidade maior que as regras da barra flutuante. Ajustes necessários: (1) a afirmação sobre acessibilidade era imprecisa, porque aria-labelledby apontando para elementos com display:none ainda produz o nome do tabpanel; o problema real é a falsa cobertura dos testes e um tablist sem uso. (2) Os testes que usam a tablist incluem também a linha 528 de student-workspace-v1.test.tsx, além de 34-56. (3) A volta do Disciplina para o Boletim já existe sem a tablist (`onBack`, student-workspace-v1.tsx:2064). Recomendo a opção mínima, sem risco; a completa fica como etapa opcional.

</details>

---

### ENX-190 · BAIXA · Declarações e marcações mortas no CSS do Portal (modificador cover sempre presente, fundo verde nunca visível, gap sobrescrito, classe pa-flip__flap sem regra)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/redesign-v3.css:159-456`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L159-L456) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C38 |
| Outros locais | [`src/features/student-portal/redesign/portal-pages-v3.tsx:374`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/portal-pages-v3.tsx#L374)<br>[`src/features/student-portal/redesign/frequency-page-v3.tsx:1117-1122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L1117-L1122)<br>[`src/features/student-portal/redesign/incidents-page-v3.tsx:95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/incidents-page-v3.tsx#L95)<br>[`tests/student-portal/ui/redesign/incidents-page-v3.test.tsx:73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/redesign/incidents-page-v3.test.tsx#L73)<br>[`src/features/student-portal/shell/portal-notices-v1.tsx:103-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/portal-notices-v1.tsx#L103-L114) |

**Evidência**

`````css
(a) 302-311: `.pa3-app--cover .pa3-nav { top: 0; }` e logo abaixo `.pa3-nav { top: 3.6rem; ...}` (comentário 'side bar under the top bar'); portal-pages-v3.tsx:374 é o único uso e sempre aplica `className="pa3-app pa3-app--cover"` (Grep), então `top: 3.6rem` nunca vale e o modificador é constante (também em 428 `.pa3-app--cover .pa-shell--with-hero .pa-shell-content`).
(b) 199-206: `.pa3-day { ... background: var(--pa3-green-soft);` — todos os estados emitidos por frequency-page-v3.tsx:116,1117-1122 sobrescrevem o fundo: clear→`.pa3-kind--clear` transparent (452-453), missed→gradiente (474-485), pending→#fff (404-405), off/unknown/future→transparent (214-217), holiday→#eef2f7 (1236-1237); o verde nunca aparece. As regras 214-220 e 452-456 repetem as mesmas três declarações, e `color`/`cursor` de 454-455 são sempre sobrescritos por `.pa3-day.pa3-kind--clear` (459-462), pois `pa3-kind--clear` só existe nos botões `.pa3-day` (a legenda usa `pa3-dot--clear`).
(c) 159-170: `.pa3-legend { ... gap: 0.7rem; ... column-gap: 1.1rem; row-gap: 0.3rem; }` — o `gap` da linha 161 é integralmente sobrescrito.
(d) 1848-1850 `.pa3-incident-leave-dot { display: none; }` esconde um span sempre renderizado em incidents-page-v3.tsx:95 `{period && days ? <span className="pa3-incident-leave-dot"> · </span> : null}` (existe só para o textContent do teste incidents-page-v3.test.tsx:73,82).
(e) portal-notices-v1.css não tem regra para `pa-flip__flap`, mas portal-notices-v1.tsx:104 emite `${flap ? ' pa-flip__flap' : ''}` (Grep: nenhum outro uso).
`````

**Problema**

(a) redesign-v3.css:301-311: o comentário fala em 'side bar under the top bar' e `.pa3-nav { top: 3.6rem; }` (311), mas portal-pages-v3.tsx:374, único uso, sempre aplica `className="pa3-app pa3-app--cover"`. Assim, `.pa3-app--cover .pa3-nav { top: 0; }` (304-306) sempre vence e o modificador é constante; o mesmo vale para `.pa3-app--cover .pa-shell--with-hero .pa-shell-content` (428). (b) `.pa3-day { … background: var(--pa3-green-soft); }` (199-212, linha 206): todos os estados emitidos por frequency-page-v3.tsx:1117-1122 sobrescrevem o fundo. clear → `.pa3-kind--clear` transparent (452-453); missed → gradientes (474-485); pending → `#fff` (404-405); off/unknown/future → transparent (214-217); holiday → `#eef2f7` (1236-1237). O verde nunca aparece. As três declarações de `.pa3-kind--clear` (452-456) são inúteis: o fundo repete a mesma anulação, e `color`/`cursor` são sempre sobrescritos por `.pa3-day.pa3-kind--clear` (459-462), já que `pa3-kind--clear` só é aplicado a botões `.pa3-day`. (c) `.pa3-legend { … gap: 0.7rem; … column-gap: 1.1rem; row-gap: 0.3rem; }` (159-170): o `gap` da linha 161 é integralmente anulado. (e) src/features/student-portal/shell/portal-notices-v1.tsx:103-106 emite `pa-flip__flap` (`${flap ? ' pa-flip__flap' : ''}`), mas nenhuma folha de estilo nem teste usa essa classe. São regras e marcações sem efeito, que aumentam o CSS e confundem a manutenção: o comentário de 301 descreve um layout com barra superior que não existe mais.

**Correção necessária (passo a passo, linha a linha)**

(a) redesign-v3.css: apagar 303-306 (o comentário 'On Notas there is no top bar…' e `.pa3-app--cover .pa3-nav { top: 0; }`), trocar em 311 `top: 3.6rem;` por `top: 0;` e reescrever o comentário de 301 como 'Computer: the menu becomes a side bar.'. Em 428, trocar `.pa3-app--cover .pa-shell--with-hero .pa-shell-content` por `.pa3-app .pa-shell--with-hero .pa-shell-content` (mesma especificidade, 0,3,0). Em portal-pages-v3.tsx:374, usar `className="pa3-app"`. Conferir com Grep que `pa3-app--cover` não reste em src/ nem em tests/ (hoje só aparece nesses três pontos).
(b) redesign-v3.css:206: trocar `background: var(--pa3-green-soft);` por `background: transparent;`, apagar `background: transparent;` da linha 217 e apagar a regra inteira 452-456 (`.pa3-kind--clear { background: transparent; color: #b6c0cf; cursor: default; }`). Manter `.pa3-day.pa3-kind--clear` (459-462) e o `:hover` (463-465). O resultado visual é idêntico. A variável `--pa3-green-soft` continua usada na linha 253.
(c) redesign-v3.css:161: apagar `gap: 0.7rem;`.
(e) src/features/student-portal/shell/portal-notices-v1.tsx:103-106: remover o parâmetro `flap` de `half` (`const half = (part: 'top' | 'bottom', text: string) => (<span className={`pa-flip__half pa-flip__half--${part}`}>…`) e o terceiro argumento `true` nas chamadas das linhas 112-113.
Não remover o separador ' · ' de incidents-page-v3.tsx:95 nem a regra `.pa3-incident-leave-dot` (1848-1850): sem CSS, ele evita que o período e os dias fiquem colados.
Validação: conferência visual no preview da Frequência (calendário com dias sem falta, faltas, pendentes, feriados e futuros, e legenda em duas colunas), do menu lateral em ≥900 px e da barra inferior abaixo de 900 px, e das contagens com o flip (Frequência e Horário). Depois, `npx vitest run tests/student-portal/ui/redesign/schedule-page-v3.test.tsx` e `npm run verify` no head final.

**Ganho**

CSS e marcação mais enxutos e coerentes com o layout real; menos regras para revisar a cada ajuste visual.

**Risco / cuidados da correção**

Baixo: todas as mudanças preservam o resultado visual atual (verificado pela cascata e por Grep dos usos).

<details><summary>Notas da verificação</summary>

Verificador: Os itens (a), (b), (c) e (e) foram verificados. (a) `pa3-app--cover` aparece só em portal-pages-v3.tsx:374 e é sempre aplicado, então `top: 3.6rem` (311) é sempre sobrescrito por `.pa3-app--cover .pa3-nav { top: 0 }` (304-306). (b) Todos os estados de dia emitidos (clear, missed, pending, off, holiday, unknown, future; frequency-page-v3.tsx:1117-1122) sobrescrevem o fundo verde da linha 206, e `.pa3-kind--clear` só existe nos botões `.pa3-day` (a legenda usa `pa3-dot--clear`). (c) O `gap` da linha 161 é anulado por column-gap/row-gap na mesma regra. (e) `pa-flip__flap` não tem regra em nenhum CSS nem uso em testes. O item (d) foi refutado: o span ' · ' (incidents-page-v3.tsx:95) não existe só para o teste. Sem CSS (modo leitura do navegador, falha no carregamento da folha, cópia de texto), removê-lo colaria o período aos dias ('28/10/20263 dias'). Com display:none ele não custa nada visualmente. Por isso saiu da correção.

</details>

---

### ENX-191 · BAIXA · Blocos duplicados do relógio compacto (.pa3-now e .pa3-countdown) em redesign-v3.css

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/redesign-v3.css:1025-1220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L1025-L1220) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C38 |
| Outros locais | [`src/features/student-portal/shell/portal-notices-v1.css:32-92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/portal-notices-v1.css#L32-L92) |

**Evidência**

`````css
1045-1068 (.pa3-now) e 1195-1220 (.pa3-countdown) são idênticos declaração a declaração:
.pa3-now .pa-countdown__unit { gap: 0.15rem; }            ↔ 1195-1197
.pa3-now .pa-countdown__unit small { font-size: 0.52rem; letter-spacing: 0.04em; } ↔ 1198-1201
.pa3-now .pa-flip { --pa-flip-h: 2.35rem; border-radius: 0.45rem; box-shadow: 0 3px 8px rgb(15 23 42 / 0.25); font-size: 1.35rem; font-weight: 700; letter-spacing: 0.02em; } ↔ 1202-1210
.pa3-now .pa-flip::after { opacity: 0.35; } ↔ 1212-1214
.pa3-now .pa-flip__half--top/--bottom (raios 0.4rem) ↔ 1215-1220
E quase idênticos: `.pa3-now .pa3-now-clock` (1025-1033) e `.pa3-countdown .pa-countdown` (1173-1182), diferindo só em `padding` (0.45rem vs 0.5rem) e `width: 100%`.
`````

**Problema**

~30 linhas repetidas para o mesmo 'relógio compacto' de portal-notices-v1.css; um ajuste de tamanho/legibilidade precisa ser feito em dois lugares e já há pequena divergência (padding).

**Correção necessária (passo a passo, linha a linha)**

Em redesign-v3.css, substituir os dois grupos por um só com `:is()` (mesma especificidade de antes, pois `:is` assume a do argumento mais específico):
ANTES: 1045-1068 e 1195-1220 (dois blocos).
DEPOIS (uma vez, onde hoje está 1045):
:is(.pa3-now, .pa3-countdown) .pa-countdown__unit { gap: 0.15rem; }
:is(.pa3-now, .pa3-countdown) .pa-countdown__unit small { font-size: 0.52rem; letter-spacing: 0.04em; }
:is(.pa3-now, .pa3-countdown) .pa-flip { --pa-flip-h: 2.35rem; border-radius: 0.45rem; box-shadow: 0 3px 8px rgb(15 23 42 / 0.25); font-size: 1.35rem; font-weight: 700; letter-spacing: 0.02em; }
:is(.pa3-now, .pa3-countdown) .pa-flip::after { opacity: 0.35; }
:is(.pa3-now, .pa3-countdown) .pa-flip__half--top { border-radius: 0.4rem 0.4rem 0 0; }
:is(.pa3-now, .pa3-countdown) .pa-flip__half--bottom { border-radius: 0 0 0.4rem 0.4rem; }
Manter separados apenas `.pa3-now .pa-countdown__clock` (1039-1044, colunas automáticas) e `.pa3-countdown .pa-countdown__clock` (1191-1194, 4 colunas). Opcionalmente unificar 1025-1033 com 1173-1182 decidindo um único padding.
Validação: conferência visual do cartão 'Agora' (Horário) e da contagem do ano letivo (Frequência) no preview, antes/depois.

**Ganho**

~25 linhas a menos e um único ponto de ajuste para o relógio compacto.

**Risco / cuidados da correção**

Baixo (somente CSS; mesma especificidade).

<details><summary>Notas da verificação</summary>

Verificador: Os blocos 1045-1068 (`.pa3-now`) e 1195-1220 (`.pa3-countdown`) são idênticos declaração a declaração (unit, small, .pa-flip, ::after, metades superior e inferior); 1025-1033 e 1173-1182 diferem só em `padding` (0.45rem vs 0.5rem) e `width: 100%`. Entre as linhas 1069 e 1195 não há regra que atinja `.pa-flip` ou `.pa-countdown__unit`, então mover as regras de `.pa3-countdown` para junto de 1045 não altera a cascata dentro do arquivo, e a ordem relativa a portal-notices-v1.css (outro arquivo) não muda. `:is(.pa3-now, .pa3-countdown) .pa-flip` mantém a especificidade (0,2,0). Usos conferidos: `.pa3-now` em schedule-page-v3.tsx:721/731 e `.pa3-countdown` em frequency-page-v3.tsx:814/829. Ganho pequeno; severidade baixa adequada. Se o achado 7 também for aplicado, o bloco unificado precisa ficar no arquivo compartilhado.

</details>

---

### ENX-192 · BAIXA · Campo `today` da resposta do Horário é calculado no SQL, validado e devolvido, mas nunca usado

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/schedule/client-v1.ts:43-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/schedule/client-v1.ts#L43-L89) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C38 |
| Outros locais | [`server/student-portal/composition/schedule-v1.ts:124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/schedule-v1.ts#L124)<br>[`server/student-portal/composition/schedule-v1.ts:141`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/schedule-v1.ts#L141)<br>[`src/student-portal/demo-data-v3.ts:391`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L391)<br>[`tests/student-portal/ui/schedule/portal-schedule-v1.test.ts:89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/schedule/portal-schedule-v1.test.ts#L89)<br>[`tests/student-portal/ui/schedule/portal-schedule-v1.test.ts:108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/schedule/portal-schedule-v1.test.ts#L108) |

**Evidência**

`````ts
client-v1.ts:43-44
    // The school's today and the database's clock: "Agora" and its countdown never use the phone's.
    today: z.iso.date(),
client-v1.ts:88-89
      const { classes, today, now, daysOff, schoolYear } = parsed.data;
      return { classes, today, now, daysOff, schoolYear };
Consumidor único (schedule-page-v3.tsx:380-400) usa apenas `value.now` (syncPortalClockV1) e `load.data.classes/daysOff/schoolYear`; a data de hoje vem de `schoolClockAt(portalNowV1())` (linhas 91-98, 1029).
Servidor: server/student-portal/composition/schedule-v1.ts:124 `(clock_timestamp() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date::text AS today` e 141 `today: String(clock[0]!.today),`. Demo: src/student-portal/demo-data-v3.ts:391 `today: previewTodayV3(),`.
`````

**Problema**

O servidor calcula a data escolar no SQL (`(clock_timestamp() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date::text AS today`, server/student-portal/composition/schedule-v1.ts:124) e a serializa (`today: String(clock[0]!.today),`, 141). O cliente a exige no schema `.strict()` (`today: z.iso.date(),`, client-v1.ts:44) e a repassa (88-89). A página do Horário, único consumidor, nunca lê `today`: deriva a data do relógio sincronizado (`syncPortalClockV1(value.now)`, schedule-page-v3.tsx:386, e `schoolClockAt(portalNowV1())`, 91-98/1029). Isso é contrato e processamento sem consumidor, além de uma segunda fonte para a mesma informação, sujeita a divergir no futuro (o comentário da linha 43 sugere que `today` alimenta o 'Agora', o que não é verdade).

**Correção necessária (passo a passo, linha a linha)**

Fazer em duas publicações, porque o schema é `.strict()` e há abas abertas com o bundle anterior.
Publicação A (só cliente):
1. src/features/student-portal/schedule/client-v1.ts:43-44: trocar `today: z.iso.date(),` por `today: z.iso.date().optional(),` e corrigir o comentário para mencionar só `now`.
2. client-v1.ts:88-89, ANTES: `const { classes, today, now, daysOff, schoolYear } = parsed.data; return { classes, today, now, daysOff, schoolYear };`. DEPOIS: `const { classes, now, daysOff, schoolYear } = parsed.data; return { classes, now, daysOff, schoolYear };`. O tipo StudentScheduleV1 (57) passa a ter `today?`. Ajustar o demo em src/student-portal/demo-data-v3.ts:391, removendo `today: previewTodayV3(),` (manter `previewTodayV3`, usado em 341 e 374).
Publicação B (depois que as abas antigas tiverem sido recarregadas):
3. server/student-portal/composition/schedule-v1.ts:124: retirar `,(clock_timestamp() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date::text AS today` da consulta, mantendo `active` e `now`. Remover a linha 141 (`today: String(clock[0]!.today),`). Se `SCHOOL_TIME_ZONE_V1` ficar sem uso no arquivo, remover o import (conferir com Grep).
4. client-v1.ts: remover a linha `today: z.iso.date().optional(),`. O servidor já não envia o campo, e as abas da publicação A aceitam a ausência.
5. Testes: tests/student-portal/ui/schedule/portal-schedule-v1.test.ts:108, remover `today: '2026-10-22',` da expectativa (obrigatório quando o servidor deixar de enviar); na linha 89, remover `today` do mock `clock` (opcional, por limpeza).
Validação: `npx vitest run tests/student-portal/ui/schedule/portal-schedule-v1.test.ts`, depois `npx vitest run tests/student-portal/ui/redesign/schedule-page-v3.test.tsx`, e `npm run verify` no head final de cada publicação.

**Ganho**

Menos contrato a manter, uma expressão a menos por leitura no banco e uma única fonte para 'hoje' no Horário.

**Risco / cuidados da correção**

Baixo, desde que cliente e servidor sejam publicados juntos (ou o campo fique opcional durante a transição).

<details><summary>Notas da verificação</summary>

Verificador: O campo é de fato morto. SchedulePageV3 (380-400) usa só `value.now` (syncPortalClockV1) e `classes/daysOff/schoolYear`, e o 'hoje' do Horário vem de `schoolClockAt(portalNowV1())`. Não há outro consumidor de StudentScheduleClientV1 (student-shell-v1.tsx:47 e demo). O roteiro de publicação proposto, porém, quebra em qualquer ordem. O schema do cliente é `.strict()`: um cliente novo sem `today` rejeita a resposta do servidor antigo, e um cliente antigo (aba aberta com o bundle anterior) rejeita a resposta nova sem `today`. Publicar tudo junto não evita o problema nas abas abertas, então a transição exige duas publicações. Outras imprecisões: tests/student-portal/ui/redesign/portal-read-recovery.test.tsx não tem respostas do Horário com `today` (só chama o cliente com corpo '{}'), e `previewTodayV3` continua usado em demo-data-v3.ts:341 e 374, então não deve ser removido.

</details>

---

### ENX-193 · BAIXA · Avisos do Portal: ajuste de relógio duplicado e estado "Entendi" sincronizado por efeito

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/shell/portal-notices-v1.tsx:27-306`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/portal-notices-v1.tsx#L27-L306) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C39 |
| Outros locais | [`src/features/student-portal/redesign/frequency-page-v3.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx)<br>[`src/features/student-portal/redesign/schedule-page-v3.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx)<br>[`tests/student-portal/ui/notices/portal-notices-v1.test.tsx:84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/notices/portal-notices-v1.test.tsx#L84) |

**Evidência**

`````tsx
27-30: export function syncPortalClockV1(serverNow: string) {
  const at = Date.parse(serverNow);
  if (Number.isFinite(at)) clockOffsetMsV1 = at - Date.now();
}
42: clockOffsetMsV1 = Date.parse(response.serverNow) - Date.now();
272: const [dismissed, setDismissed] = useState(() => (key ? dismissedV1(key) : true));
273: useEffect(() => setDismissed(key ? dismissedV1(key) : true), [key]);
306: setDismissed(true);
`````

**Problema**

A linha 42 (`clockOffsetMsV1 = Date.parse(response.serverNow) - Date.now();`) repete à mão o que `syncPortalClockV1`, exportada no mesmo arquivo (l.27-30) e já usada por frequency-page-v3.tsx:692 e schedule-page-v3.tsx:384, faz, só que sem a proteção `Number.isFinite`. Hoje a proteção não faz falta porque `serverNow` é validado pelo contrato, mas são duas implementações da mesma regra. Nas linhas 272-273, `dismissed` é lido do localStorage duas vezes na montagem (inicializador do useState e useEffect) e mantido em sincronia com `key` por efeito. Quando `key` muda (novo `disclosureEnded`), o componente pinta um quadro com o valor da chave anterior antes de o efeito corrigir. É o padrão de estado derivado via efeito que o React desaconselha, e pode mostrar ou esconder o aviso 'Lançamento de notas encerrado' por um quadro.

**Correção necessária (passo a passo, linha a linha)**

1) portal-notices-v1.tsx:42: ANTES `clockOffsetMsV1 = Date.parse(response.serverNow) - Date.now();` → DEPOIS `syncPortalClockV1(response.serverNow);`.
2) l.2: ANTES `import { useEffect, useRef, useState } from 'react';` → DEPOIS `import { useEffect, useMemo, useRef, useState } from 'react';`. O useEffect continua usado em usePortalNoticesV1, useNowV1 e FlipCardV1.
3) l.272-273: ANTES
`const [dismissed, setDismissed] = useState(() => (key ? dismissedV1(key) : true));`
`useEffect(() => setDismissed(key ? dismissedV1(key) : true), [key]);`
→ DEPOIS
`const [closedKey, setClosedKey] = useState<string | null>(null);`
`const stored = useMemo(() => (key ? dismissedV1(key) : true), [key]);`
`const dismissed = stored || closedKey === key;`
O localStorage é lido uma vez por chave, e não há quadro com estado obsoleto.
4) l.306: ANTES `setDismissed(true);` → DEPOIS `setClosedKey(key);`. `key` já é string nesse ponto, porque o botão só aparece com `ended && key && !dismissed`. Sem storage, o aviso continua fechando nesta visita.
5) Validar rodando só tests/student-portal/ui/notices/portal-notices-v1.test.tsx. Os casos 'remembers "Entendi" on this device for that closing only' (l.84-103) e 'counts down on the server clock, not on a wrong phone clock' (l.106) cobrem as duas mudanças. Depois, `npm run verify` no head final.

**Ganho**

Uma única função para o relógio do servidor, um efeito e uma leitura de localStorage a menos, e nenhum quadro com estado obsoleto quando a chave muda.

**Risco / cuidados da correção**

Muito baixo: comportamento equivalente, coberto pelo teste existente.

<details><summary>Notas da verificação</summary>

Verificador: As duas observações conferem. A linha 42 repete à mão `syncPortalClockV1` (l.27-30), que frequency-page-v3.tsx:692 e schedule-page-v3.tsx:384 já usam. As linhas 272-273 leem o localStorage no inicializador e de novo no efeito, e mantêm `dismissed` sincronizado por useEffect, o que deixa um quadro com o valor da chave anterior quando `key` muda. A correção proposta funciona, mas o ganho anunciado ('uma leitura de localStorage a menos') não se confirma. Calcular `dismissedV1(key)` direto no corpo lê o localStorage a cada renderização, e o componente re-renderiza sempre que StudentPortalApp re-renderiza, porque app.tsx:98-109 cria o elemento a cada render sem memo. O roteiro foi ajustado com useMemo por chave, para ler uma vez por chave.

</details>

---

### ENX-194 · BAIXA · Declarações-base do herói sempre sobrescritas pelas três faixas de media query (CSS morto) e lacunas fracionárias em 767–768px e 1199–1200px

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/shell/student-shell-v1.css:129-546`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L129-L546) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C39 |
| Outros locais | [`src/features/student-portal/shell/student-shell-v1.css:676`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L676)<br>[`src/features/student-portal/shell/student-shell-v1.css:768`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L768)<br>[`src/features/student-portal/shell/student-shell-v1.css:841`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L841)<br>[`src/features/student-portal/shell/student-shell-v1.css:964`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L964)<br>[`src/features/student-portal/shell/student-shell-v1.css:1018`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L1018) |

**Evidência**

`````css
.pa-student-hero (134-144): width: min(calc(100% - 1rem), 76rem); min-height: 19.5rem; border-radius: 2rem; background-position: center; background-size: cover; → redefinidos em 686-693 (max-width:767px), 771-777 (768-1199px) e 844-849 (>=1200px).
.pa-hero-body (260-263): grid-template-columns: minmax(0, 1.15fr) minmax(15rem, 0.85fr); gap: 2rem; min-height: 15rem; → 718-719 (display:block), 789-791, 864-866.
.pa-hero-copy (268-270): align-self: center; padding: 2rem 0 2.1rem; → 724, 796-799, 870-872.
.pa-hero-portrait (524-529): position: relative; min-height: 15.8rem; place-items: end center; → 752-757, 825-830, 897-902 (todas position:absolute; min-height:0; place-items repetido).
.pa-shell--with-hero .pa-shell-content (540-546): width, margin-top: -3rem, border-radius → 761-764, 834-837, 906-909.
`````

**Problema**

As faixas `@media (max-width: 767px)` (l.676), `(min-width: 768px) and (max-width: 1199px)` (l.768) e `(min-width: 1200px)` (l.841) cobrem toda largura inteira de viewport, e cada uma redefine as mesmas propriedades. Por isso estas declarações-base nunca valem em larguras inteiras:
- .pa-student-hero: l.134 width, l.135 min-height, l.140 border-radius, l.143 background-position, l.144 background-size;
- .pa-hero-inner: l.185 padding;
- .pa-hero-brand-copy h1: l.228 font-size; .pa-hero-brand-school: l.237 font-size;
- .pa-hero-body: l.260 grid-template-columns, l.262 gap, l.263 min-height (no celular é display:block);
- .pa-hero-copy: l.268 align-self (sem efeito com o pai em block no celular) e l.270 padding;
- .pa-hero-greeting: l.276 font-size; .pa-student-name: l.283 font-size e l.285 line-height;
- .pa-hero-details: l.295 gap e l.296 margin-top; .pa-hero-details p: l.304 font-size;
- .pa-hero-portrait: l.524 position e l.527 min-height;
- .pa-shell--with-hero .pa-shell-content: l.540 width, l.542 margin-top e l.546 border-radius.
As faixas também repetem valores iguais aos da base: `place-items: end center` (l.757, 830, 902, igual à l.529), `margin-bottom: 0.2rem` (l.727, 802, 875, igual a `margin: 0 0 0.2rem` da l.274) e `max-width: 14ch` (l.879, igual à l.281). Quem altera a base não vê efeito, o que confunde a manutenção do herói. Essas declarações só valem nas lacunas fracionárias entre 767 e 768px e entre 1199 e 1200px (zoom ou DPR fracionário). Nesses pontos o herói recebe a base, que não foi desenhada para nenhuma faixa: grade de duas colunas com retrato em position:relative e min-height de 15.8rem.

**Correção necessária (passo a passo, linha a linha)**

Correção sem mudança visual em larguras inteiras:
1) Fechar as lacunas: em student-shell-v1.css, l.676, 964 e 1018, ANTES `@media (max-width: 767px) {` → DEPOIS `@media (max-width: 767.98px) {`. Em l.768, 975 e 1033, ANTES `@media (min-width: 768px) and (max-width: 1199px) {` → DEPOIS `@media (min-width: 768px) and (max-width: 1199.98px) {`. A sintaxe de intervalo `(width < 768px)` também resolveria, mas o build usa `target: 'es2022'` sem lightningcss (vite.student-portal.config.ts:17), então os limites .98 são a opção mais segura. Este passo é obrigatório antes do passo 2, porque sem a base a lacuna ficaria sem nenhum valor.
2) Apagar as declarações-base mortas: l.134, 135, 140, 143 e 144 (.pa-student-hero); l.185 (.pa-hero-inner); l.228 (.pa-hero-brand-copy h1); l.237 (.pa-hero-brand-school); l.260, 262 e 263 (.pa-hero-body); l.268 e 270 (.pa-hero-copy); l.276 (.pa-hero-greeting); l.283 e 285 (.pa-student-name); l.295 e 296 (.pa-hero-details); l.304 (.pa-hero-details p); l.524 e 527 (.pa-hero-portrait); l.540, 542 e 546 (.pa-shell--with-hero .pa-shell-content).
   Manter na base: l.136 `margin: 0.5rem auto 0`, porque o `auto` lateral é usado; l.269 e 281 (max-width, que valem no celular); l.529 place-items; l.543 padding, porque o tablet só redefine padding-inline e usa o topo e o fundo da base.
   Exemplo: ANTES `.pa-hero-portrait { position: relative; z-index: 2; display: grid; min-height: 15.8rem; align-self: stretch; place-items: end center; }` → DEPOIS `.pa-hero-portrait { z-index: 2; display: grid; align-self: stretch; place-items: end center; }`.
3) Apagar as repetições nas faixas: `place-items: end center` (l.757, 830, 902); `min-height: 0` (l.756, 829, 901), que fica redundante porque, num elemento absoluto, min-height auto já vale 0 quando a base não define min-height; `margin-bottom: 0.2rem` (l.727, 802, 875); `max-width: 14ch` (l.879). Blocos que ficarem vazios devem ser apagados.
4) Não mover o bloco mobile para a base nem juntar os blocos 964-974 e 1018-1032 com a base. Isso exigiria resets novos no tablet e no desktop (`width`, `display`, `background-image`, `top`, `max-width`) e aumentaria o risco.
5) Validar comparando capturas do Portal (preview com dados sintéticos) em 375, 800 e 1280px, com e sem retrato e com nomes longos (--long/--xlong), antes e depois. O resultado deve ser idêntico. Rodar tests/student-portal/ui/shell/student-shell-v1.test.ts e `npm run verify` no head final.

**Ganho**

Cerca de 40 linhas de CSS a menos, uma única fonte de verdade por faixa e o fim do layout quebrado na largura fracionária entre 767 e 768px.

**Risco / cuidados da correção**

Médio-baixo: é refatoração visual e exige conferência de capturas nas três faixas.

<details><summary>Notas da verificação</summary>

Verificador: O problema é real. As três faixas (`max-width: 767px`, `768px–1199px`, `min-width: 1200px`) redefinem cerca de 24 declarações-base, como width/min-height/border-radius/background-* do herói (l.134-144), o grid/gap/min-height de .pa-hero-body (l.260-263), o padding de .pa-hero-copy e .pa-hero-inner, os font-size de nome, saudação, detalhes e marca, position/min-height do retrato e width/margin-top/border-radius da folha. Há ainda repetições: `place-items: end center` em 757/830/902, `margin-bottom: 0.2rem` em 727/802/875 e `max-width: 14ch` em 879. Faltou apontar que existe também a lacuna fracionária entre 1199 e 1200px. O roteiro proposto (mobile-first, passando o bloco de celular para a base e apagando-o) está errado em grande parte. Muitas propriedades do bloco mobile não são redefinidas nas faixas de tablet e desktop, por exemplo `.pa-hero-copy { width: 51% }`, `.pa-hero-body { display: block }`, `background-image` mobile, `top: 0.35rem`, `.pa-header-title h1`, `.pa-hero-brand-mark` e `.pa-hero-details p { max-width: 100% }`. Movê-las para a base mudaria o tablet e o desktop, e o mesmo vale para os blocos 964-974 e 1018-1032. Sem resets extras, a refatoração quebra o layout, e o ganho de 'cerca de 40 linhas' não se sustenta. A correção segura é apagar só o que está morto e fechar as lacunas.

</details>

---

### ENX-195 · BAIXA · Prop `logo` nunca é passada e as regras CSS `> div` para ela não se aplicam a nada

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/shell/student-shell-v1.tsx:50-456`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L50-L456) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C39 |
| Outros locais | [`src/features/student-portal/shell/student-shell-v1.css:46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L46)<br>[`src/features/student-portal/shell/student-shell-v1.css:211`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L211)<br>[`src/features/student-portal/redesign/portal-pages-v3.tsx:231`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/portal-pages-v3.tsx#L231)<br>[`tests/student-portal/ui/redesign/portal-read-recovery.test.tsx:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/redesign/portal-read-recovery.test.tsx#L30) |

**Evidência**

`````tsx
50: const STUDENT_SCHOOL_NAME_V1 = SCHOOL_NAME_V1;
62: logo?: ReactNode;
98: {logo ?? <span className="pa-school-logo-image" aria-hidden="true" />}
239: {logo ?? <span className="pa-school-logo-image" aria-hidden="true" />}
456: logo={shell.logo}
student-shell-v1.css:46-47: /* Official school mark used by the isolated student app shell. */ .pa-school-mark > div { ... }
student-shell-v1.css:211: .pa-hero-brand-mark > div { ... }
`````

**Problema**

Nenhum chamador passa `logo`. O Grep por `logo=`/`logo:` em src/student-portal, src/features/student-portal, src/public-portal-demo e tests encontra só o repasse interno da linha 456. O filho da marca é sempre o `<span class="pa-school-logo-image">`, então os blocos CSS `.pa-school-mark > div` (46-59) e `.pa-hero-brand-mark > div` (211-219), feitos para um `<div>` vindo de `logo`, nunca casam. `STUDENT_SCHOOL_NAME_V1` é só um apelido de SCHOOL_NAME_V1. `schoolName` só é passada por um teste (tests/student-portal/ui/redesign/portal-read-recovery.test.tsx:30).

**Correção necessária (passo a passo, linha a linha)**

1) student-shell-v1.tsx: remover `logo?: ReactNode;` (62) e `logo,` (73) de StudentShellPropsV1/StudentPortalShellV1; em StudentProfileV1 remover `logo,` (196) e `logo?: ReactNode;` (204); remover `logo={shell.logo}` (456). Nas linhas 98 e 239: ANTES `{logo ?? <span className="pa-school-logo-image" aria-hidden="true" />}` → DEPOIS `<span className="pa-school-logo-image" aria-hidden="true" />`. Trocar `STUDENT_SCHOOL_NAME_V1` (50, 72, 195) por `SCHOOL_NAME_V1`.
2) portal-pages-v3.tsx:231 e :267 usam `Omit<StudentShellPropsV1, …>` e se ajustam sozinhos. Nenhum outro arquivo referencia `logo`.
3) student-shell-v1.css: apagar 46-59 (`.pa-school-mark > div`) e 211-219 (`.pa-hero-brand-mark > div`).
4) Opcional: se `schoolName` não for configurável, removê-la também e ajustar portal-read-recovery.test.tsx:30.
5) Validar com `npx tsc -p tsconfig.student-portal-ui.json --noEmit` e rodar tests/student-portal/ui/shell/student-shell-v1.test.ts (a linha 33 continua achando `.pa-school-logo-image`).

**Ganho**

Menos API sem uso no shell e cerca de 25 linhas de CSS morto a menos.

**Risco / cuidados da correção**

Muito baixo: muda só código sem chamador.

<details><summary>Notas da verificação</summary>

Verificador: O Grep por `logo=`/`logo:` em src e tests acha só o repasse interno da linha 456. PortalPagesV3 recebe `Omit<StudentShellPropsV1, 'children' | 'hero' | 'busy'>` (portal-pages-v3.tsx:231 e :267), e nenhum chamador (app.tsx, demo, testes) passa `logo`. Por isso o filho de `.pa-school-mark` e de `.pa-hero-brand-mark` é sempre o `<span class="pa-school-logo-image">`, e os blocos `.pa-school-mark > div` (css:46-59) e `.pa-hero-brand-mark > div` (css:211-219) nunca casam. `STUDENT_SCHOOL_NAME_V1` (l.50) é só um apelido de SCHOOL_NAME_V1, e `schoolName` é passado apenas pelo teste portal-read-recovery.test.tsx:30. As linhas citadas (62, 73, 98, 196, 204, 239, 456) estão corretas. A remoção é segura: nada fora do arquivo referencia `logo`, e o teste da `.pa-school-logo-image` continua válido. O ganho é pequeno, então a severidade baixa é justa.

</details>

---

### ENX-196 · BAIXA · Ramos de StudentPortalPageV1 que a produção nunca alcança: esqueleto de carregamento, estado 'maintenance' e hero no ramo de erro

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/shell/student-shell-v1.tsx:383-541`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L383-L541) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C39 |
| Outros locais | [`src/student-portal/app.tsx:167`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/app.tsx#L167)<br>[`src/student-portal/app.tsx:289`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/app.tsx#L289)<br>[`src/features/student-portal/shell/student-shell-v1.css:611`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L611)<br>[`src/features/student-portal/shell/student-shell-v1.css:924`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L924)<br>[`tests/student-portal/ui/shell/student-shell-v1.test.ts:146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/shell/student-shell-v1.test.ts#L146)<br>[`tests/student-portal/ui/shell/student-shell-v1.test.ts:173`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/shell/student-shell-v1.test.ts#L173) |

**Evidência**

`````tsx
413: export type StudentPageStateV1 = PortalLoadStateV1<SelfResponseV1> | { state: 'maintenance' };
527-529: let content: ReactNode = <StudentPageSkeletonV1 />;
  if (load.state === 'maintenance')
    content = <StudentPortalMessageV1 kind="maintenance" onAction={onRetry} />;
539: hero={hero}
540: busy={load.state === 'idle' || load.state === 'loading'}
app.tsx:167: if (stillLoadingV1(session.load)) return <StudentSplashV1 />;
app.tsx:289: if (stillLoadingV1(session.load)) return <StudentSplashV1 entered={entered} />;
portal-demo-app-v1.tsx:1222: load={{ state: 'ready', data }}
`````

**Problema**

Os três chamadores de StudentPortalPageV1 nunca passam `idle`/`loading`. app.tsx:179 (cardWhileSignedInV1) e app.tsx:291 só chegam ali depois de `stillLoadingV1` devolver o splash (app.tsx:167 e :289), e a demo sempre passa `{ state: 'ready', data }` (portal-demo-app-v1.tsx:1222). Por isso StudentPageSkeletonV1 (l.383-411, com o import do Skeleton da l.6) e `busy=true` (l.540) só aparecem nos testes. O estado `{ state: 'maintenance' }` (l.413, a chave em `StudentMessageKindV1` na l.314 e a mensagem nas l.335-340, o ramo nas l.528-529) não é produzido por nenhum código: `PortalLoadStateV1` (latest-request-v1.ts:3-6) não o inclui, e só tests/student-portal/ui/shell/student-shell-v1.test.ts:173 o cria. `hero` (l.450-461) só é definido quando `load.state === 'ready'`, e esse ramo retorna na l.469, então `hero={hero}` na l.539 é sempre undefined. Também ficam mortos os estilos student-shell-v1.css:611-659 (.pa-page-skeleton .pa-profile-card/.pa-profile-content/.pa-profile-identity e .pa-skeleton-*), o seletor .pa-grades-title (l.587) e as l.924-925 do bloco de reduced-motion.

**Correção necessária (passo a passo, linha a linha)**

1) student-shell-v1.tsx:
   - Apagar a l.6 `import { Skeleton } from '@heroui/react/skeleton';`, que ficaria sem uso e quebraria o ESLint (`no-unused-vars: error`).
   - Apagar StudentPageSkeletonV1 (l.383-411), a entrada `maintenance` de `messages` (l.335-340) e `'maintenance'` do tipo StudentMessageKindV1 (l.314).
   - l.413: ANTES `export type StudentPageStateV1 = PortalLoadStateV1<SelfResponseV1> | { state: 'maintenance' };` → DEPOIS `type StudentPageStateV1 = PortalLoadStateV1<SelfResponseV1>;`. O Grep confirma que o tipo só é usado no próprio arquivo.
   - Mover o cálculo de `hero` (l.450-461) para dentro do `if (load.state === 'ready')`, usando `<StudentProfileV1 …/>` direto no `hero=` de PortalPagesV3.
   - l.527-544: ANTES `let content: ReactNode = <StudentPageSkeletonV1 />; if (load.state === 'maintenance') … else if (load.state === 'error') {…} return (<StudentPortalShellV1 {...shell} hero={hero} busy={load.state === 'idle' || load.state === 'loading'}>{content}</StudentPortalShellV1>);` → DEPOIS `const kind = load.state === 'error' ? errorMessageKindV1(load.error.state) : null; return (<StudentPortalShellV1 {...shell} busy={kind === null}>{kind ? <StudentPortalMessageV1 kind={kind} onAction={kind === 'expired' ? onLogin : onRetry} /> : null}</StudentPortalShellV1>);`. Assim continua sem reter perfil ou notas fora do estado ready. `Card`, `ReactNode` e `useId` continuam em uso.
2) student-shell-v1.css: apagar as l.611-659. Nas l.586-587, tirar `.pa-grades-title` do seletor (fica só `.pa-grades-section {`). Nas l.923-927, tirar `.pa-page-skeleton .skeleton,` e `.pa-page-skeleton .skeleton::after,` e manter `.pa-hero-copy { animation: none; }`.
3) tests/student-portal/ui/shell/student-shell-v1.test.ts: na l.147, trocar `expect(screen.getByRole('status', { name: 'Carregando perfil e notas' })).toBeTruthy();` por nada, porque a l.150 já confere `aria-busy='true'` e as ausências das l.148-149 continuam valendo. Remover as l.173-174 (maintenance) e ajustar o nome do teste da l.162 para 'keeps no publication and generic unavailability distinct'.
4) Validar: `grep -rn "maintenance\|pa-skeleton\|pa-page-skeleton" src/features/student-portal tests/student-portal` não deve achar nada. Rodar só tests/student-portal/ui/shell/student-shell-v1.test.ts durante o trabalho e `npm run verify` no head final.

**Ganho**

Remove cerca de 45 linhas de TSX e 50 de CSS que só os testes exercitam, e o contrato de props passa a refletir os estados reais.

**Risco / cuidados da correção**

Baixo. Se um dia um chamador voltar a passar `loading`, a tela fica vazia com aria-busy em vez do esqueleto, sem expor dados.

<details><summary>Notas da verificação</summary>

Verificador: Os fatos conferem. app.tsx:167 e app.tsx:289 devolvem o splash quando `stillLoadingV1` (idle/loading), então app.tsx:179 e :291 só recebem 'ready' ou 'error'. A demo passa sempre 'ready' (portal-demo-app-v1.tsx:1222). `PortalLoadStateV1` (latest-request-v1.ts:3-6) não tem 'maintenance', e só tests/student-portal/ui/shell/student-shell-v1.test.ts:173 o produz. `hero` só existe quando ready, e esse ramo retorna na linha 469, então `hero={hero}` na l.539 é sempre undefined. Os seletores CSS citados só aparecem no esqueleto. A correção, porém, estava incompleta: ao apagar StudentPageSkeletonV1, o `import { Skeleton } from '@heroui/react/skeleton'` da linha 6 fica sem uso, e o ESLint do projeto (`no-unused-vars: error`) quebra o `npm run verify`. O roteiro corrigido inclui essa remoção.

</details>

---

### ENX-197 · BAIXA · Seletor que nunca casa, declarações-base sempre sobrescritas e bloco de movimento reduzido duplicado

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:8-2639`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L8-L2639) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C40 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.css:521-523`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L521-L523)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:1049-1059`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1049-L1059)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:1082-1084`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1082-L1084)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:2267-2269`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L2267-L2269)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:2534-2544`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L2534-L2544)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:2030-2048`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L2030-L2048) |

**Evidência**

`````css
8 .pa-student-workspace > [role='tabpanel'] {
9   min-width: 0;
10 }
(TSX 2030–2032: <div className="pa-slide-stage"> ... <Tabs.Panel id="summary">)
...
128   color: #2563eb;   (vs 521 .pa-final-result .pa-workspace-eyebrow { color: var(--pa-final-accent); })
238   margin-top: 0.8rem;   (vs 2536 .pa-boletim-section .pa-slide-stage .pa-workspace-list { margin-top: 0.4rem; })
310   margin: 0 0 0.35rem;
311   margin-bottom: 0.3rem;
1689 .pa-score-head-status .pa-brilliant-star {
1690   color: #ef9f27;   (vs 2267 .pa-score-head--brilliant .pa-brilliant-star { color: #ba7517; })
1030 @media (prefers-reduced-motion: reduce) {
1031   .pa-subject-icon--animated[data-motion] > svg {
...
2622   .pa-subject-icon--animated > svg,
2623   .pa-subject-icon--animated[data-motion='balance'] > svg,
`````

**Problema**

Cada item foi conferido por especificidade, ordem e uso no TSX:
• 8–10: os Tabs.Panel ficam dentro de `.pa-slide-stage` (TSX 2030–2048), nunca como filhos diretos de `.pa-student-workspace`. A regra nunca casa e foi substituída por 2542–2544.
• 127–128: `.pa-workspace-eyebrow` só aparece no FinalResultCardV1 (TSX 384), onde 521–523 sempre troca a cor.
• 238: a lista (`BulletinListV1`, TSX 512 e 523) está sempre dentro de `.pa-boletim-section .pa-slide-stage`, e 2536–2538 sempre troca a margem para 0,4rem. O comentário 2534–2535 fala de rótulos de coluna que não existem mais (TSX 491).
• 310–311: margin-bottom declarado duas vezes.
• 349–351 (color, font-size, line-height de `.pa-partial-label`), 363 (margin-top de `.pa-partial-more`) e 1826 (font-size de `.pa-partial-second-chance`): esses elementos só existem em PartialRowV1, dentro de `.pa-partials-list`, onde 1049–1059 e 1082–1084 sempre vencem.
• 1688–1691: o star do cabeçalho só existe quando o cabeçalho é `.pa-score-head--brilliant` (TSX 1505 e 1542, mesma condição). A regra 2267–2269, de mesma especificidade e posterior, sempre vence, e o "warmer gold" #ef9f27 nunca aparece.
• 2621–2635: 1031 (especificidade (0,2,1), posterior às regras 750–796) já zera todas as animações de ícone. TSX 351 sempre define data-motion. Só o item 2636 desse bloco é necessário.
• 73 e 683–685: abaixo de 760 px de viewport, `max-width: 58rem` nunca limita nada (a seção é mais estreita), e acima vale 56rem.

**Correção necessária (passo a passo, linha a linha)**

• Apagar 8–10.
• Apagar `color: #2563eb;` (128).
• Linha 238: `margin-top: 0.8rem;` → `margin-top: 0.4rem;` e apagar 2534–2538 (regra e comentário obsoleto).
• 310–311 → `margin: 0 0 0.3rem;`.
• Fundir 1049–1055 em 346–355 (`color: #0b1f3a; font-size: 0.88rem; font-weight: 650; line-height: 1.4; width: 100%`) e apagar 1049–1055.
• Em 362–372, `margin-top: 0.15rem;` → `margin: 0;` e apagar 1057–1059.
• Em 1826, `font-size: 0.74rem;` → `font-size: 0.68rem;` e apagar 1082–1084.
• Apagar 1688–1691.
• Em 2619–2639, deixar só `.pa-partials-list .pa-partial-feedback--brilliant { animation: none; }`, ou apagar o bloco inteiro se a fusão do achado do chip Brilhante for aplicada.
• Linha 73: `max-width: 58rem;` → `max-width: 56rem;` e apagar 683–685.
Ajustar o teste layout-964.test.ts não é necessário: as regex dele (`.pa-workspace-view > *`, `.pa-score-card`, `.tabs__list ... max-content`, `.tabs__tab ... nowrap`) continuam satisfeitas.
Validação: capturas do Boletim e da Disciplina (360 px e 1280 px) idênticas antes e depois, emulação de prefers-reduced-motion com os ícones parados, e `npx vitest run tests/student-portal/ui-quality/layout-964.test.ts`.

**Ganho**

Menos ~45 linhas e menos regras competindo pelo mesmo elemento, o que torna mais seguro mexer no visual do Boletim depois.

**Risco / cuidados da correção**

Nenhum visual, se cada substituição usar o valor que hoje vence.

<details><summary>Notas da verificação</summary>

Verificador: Verifiquei cada item. 8–10: os Tabs.Panel ficam dentro de `.pa-slide-stage` (TSX 2030–2048), e os filhos diretos de `.pa-student-workspace` são só o Surface e o stage. 128: `.pa-workspace-eyebrow` só existe em TSX 384, dentro de `.pa-final-result`, onde 521–523 troca a cor. 238: BulletinListV1 (512/523) sempre fica sob `.pa-boletim-section .pa-slide-stage`, e 2536–2538 ((0,3,0)) vence. O comentário 2534–2535 cita rótulos de coluna removidos (TSX 491). 310–311: margin-bottom duplicado. 349–351, 363 e 1826 perdem para 1049–1059 e 1082–1084, porque PartialLabelV1 e a segunda chance só existem dentro de `.pa-partials-list`. 1689–1691 perde para 2267–2269 (mesma especificidade, posterior), e a estrela do cabeçalho só aparece com `.pa-score-head--brilliant` (TSX 788 e 1505, mesma condição de faixa). 2622–2635 são redundantes com 1031 ((0,2,1), posterior a 750–796), porque `SUBJECT_MOTION_V1` é `Record<SubjectKindV3, ...>` com fallback 'pop' e data-motion está sempre presente (TSX 326 e 351). 73/683–685 são equivalentes a um único 56rem. As regex de layout-964.test.ts continuam satisfeitas.

</details>

---

### ENX-198 · BAIXA · Escadas de :nth-child para os atrasos da lista do Boletim podem virar uma variável por linha

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:143-1220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L143-L1220) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C40 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.tsx:574-587`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L574-L587)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:352`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L352) |

**Evidência**

`````css
147 .pa-list-enter .pa-workspace-list [role='option']:nth-child(2) {
148   animation-delay: 95ms;
...
177 .pa-list-enter .pa-workspace-list [role='option']:nth-child(12) {
178   animation-delay: 445ms;
179 }
180 .pa-list-enter .pa-workspace-list [role='option']:nth-child(n + 13) {
181   animation-delay: 445ms;
...
1185 .pa-workspace-list [role='option']:nth-child(1) .pa-list-chevron {
1186   --chevron-delay: 390ms;
...
1218 .pa-workspace-list [role='option']:nth-child(n + 12) .pa-list-chevron {
1219   --chevron-delay: 1215ms;
`````

**Problema**

São 23 regras (~70 linhas) que codificam duas progressões aritméticas com teto. Na entrada, 60 ms + 35 ms × (n−1), até 445 ms. Na seta, 390 ms + 75 ms × (n−1), até 1215 ms. As duas param no índice 11 (base 0). As linhas 177–182 repetem 445 ms em duas regras, e o teto é arbitrário em dois lugares diferentes (n+13 e n+12), o que facilita uma divergência ao mexer em uma das escadas.

**Correção necessária (passo a passo, linha a linha)**

1) TSX student-workspace-v1.tsx:574–587 (BulletinListV1): usar o índice do map e passar ao item `style={{ '--row': Math.min(index, 11) } as CSSProperties}` (o padrão com variável CSS inline já existe na linha 352 e é compatível com a CSP, porque o React aplica via CSSOM). Arquivo fora do lote: registrar na issue.
2) CSS: trocar 144–182 por
.pa-list-enter .pa-workspace-list [role='option'] {
  animation: pa-list-row-in 420ms cubic-bezier(0.22, 1, 0.36, 1) calc(60ms + var(--row, 0) * 35ms) backwards;
}
(com `backwards`, veja o achado de hover e toque) e trocar 1185–1220 por
.pa-workspace-list [role='option'] .pa-list-chevron {
  --chevron-delay: calc(390ms + var(--row, 0) * 75ms);
}
Conferência: row 0 → 60/390 ms; row 1 → 95/465 ms; row 11 → 445/1215 ms, iguais aos valores atuais.
3) Validação: abrir o Boletim com 14 disciplinas e comparar a cascata de entrada e a onda das setas antes e depois (DevTools > Animations mostra os atrasos). Testes: não há teste de CSS para isso.

**Ganho**

~65 linhas a menos, uma regra única para cada atraso e o teto definido num só lugar.

**Risco / cuidados da correção**

Baixo: exige uma linha no TSX. Se ListBox.Item não repassar `style`, aplicar a variável no `<span className="pa-list-band">` e ajustar o seletor da entrada para o item pai com :has().

<details><summary>Notas da verificação</summary>

Verificador: As duas escadas são progressões aritméticas com teto no índice 11 (base 0). Na entrada, 60 + 35×(n−1) até 445 ms: nth-child(12) e n+13 valem 445 (147–182). Na seta, 390 + 75×(n−1) até 1215 ms (1185–1220). Conferi: linha 11 (base 0) = 445/1215 ms, iguais aos valores atuais. A ListBox só tem itens `role=option` como filhos (TSX 574–643), então o índice do map equivale a nth-child − 1. O ListBox.Item do HeroUI 3.2.4 repassa `...props` ao ListBoxItem do RAC, que aceita `style`. O padrão de variável CSS via objeto `style` (CSSOM, compatível com a CSP sem 'unsafe-inline') já é usado em TSX 352, 835 e 841, e `--row` herdado chega à seta. O achado registra que o TSX está fora do lote. Ganho real de simplificação (~65 linhas e teto único), severidade baixa adequada.

</details>

---

### ENX-199 · BAIXA · Variáveis CSS definidas e nunca lidas (--pa-score-*, parte de [data-band]) e var(--pa-band-ink) que sempre cai no fallback

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:247-303`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L247-L303) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C40 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.css:1849-1878`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1849-L1878)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:2006-2013`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L2006-L2013)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:1537-1541`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1537-L1541) |

**Evidência**

`````css
247 .pa-score-card {
248   --pa-score-accent: #1d4ed8;
249   --pa-score-surface: #fff;
250   --pa-score-border: #e2e8f0;
251   --pa-score-status-surface: #f1f5f9;
252   --pa-score-status-border: #cbd5e1;
...
282 /* Stronger amber header; text darkened with it (WCAG AA ≥ 4.5:1 on the darkest stop):
283    mark #92400e 5.2:1, maximum #7a4b12 5.4:1, status chip on white 7.1:1. */
284 .pa-score-card--negative {
285   --pa-score-accent: #92400e;
286   --pa-score-surface: linear-gradient(135deg, #fde9b5 0%, #fbd88c 100%);
287   --pa-score-maximum: #7a4b12;
...
290   --pa-head-fill: #fcefef;
...
1849 [data-band='brilliant'] {
1850   --pa-band-surface: #fac775;
...
2010   background: var(--pa-band-ink, var(--pa-head-soft));
`````

**Problema**

Grep em todo o repositório (src, tests e scripts): `var(--pa-score-accent`, `var(--pa-score-surface`, `var(--pa-score-maximum`, `var(--pa-score-status-surface` e `var(--pa-score-status-border` têm 0 leituras, e nenhum TS/TSX lê essas variáveis. São 15 declarações mortas que sobraram do cabeçalho antigo: 248, 249, 251, 252, 269–273, 285–289 e 298. Só `--pa-score-border` (250) é lida, em 259 e 1897. Os comentários 266–267 e 282–283 descrevem cores e contrastes dessas variáveis mortas ('Stronger amber header'), mas o cabeçalho real (`--pa-head-*`, 290–294) abaixo do mínimo é vermelho (#fcefef/#791f1f).
Na paleta global `[data-band]` (1849–1878), os únicos leitores são 1884–1886 (`.pa-partial-feedback[data-band]:not(--brilliant, --excellent)`), 1952 (`.pa-score-head-status`, só `--pa-band-ink`) e 2010:
(a) `[data-band='brilliant']` (1849–1854) inteiro é morto. Os chips Brilhante são excluídos em 1880–1883. `.pa-score-head-status[data-band='brilliant']` só existe com o cabeçalho `.pa-score-head--brilliant` (TSX 1505 e 1540, mesma condição), cuja cor (2264–2266, (0,2,0)) vence a de 1952. O pill `.pa-mark-band[data-band='brilliant']` (TSX 1643) usa só `--pa-pill-*`.
(b) Em `excellent` e `needs-work`, `--pa-band-surface/text/line` (1856–1858 e 1874–1876) nunca são lidas. O chip Excelente é excluído em 1880–1883 (PartialFeedbackV1 sempre adiciona `pa-partial-feedback--${band}`, TSX 757–762). O chip Precisa melhorar recebe fundo, sombra e cor de `.pa-partials-list > li .pa-partial-feedback[data-band='needs-work']` (1069–1074, (0,3,1) > (0,3,0)), e PartialFeedbackV1 só aparece dentro de `.pa-partials-list > li` (TSX 1591–1627).
(c) `.pa-score-meter-fill` (2010) não tem ancestral com `data-band`: o atributo está no irmão `.pa-score-head-status` (TSX 1537–1554), e o medidor é renderizado em 1555, fora dele. Por isso `var(--pa-band-ink, ...)` sempre cai em `--pa-head-soft`.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar as declarações 248, 249, 251, 252, 269, 270, 271, 272, 273, 285, 286, 287, 288, 289 e 298 (15 linhas). Manter `--pa-score-border` (250) e todas as `--pa-head-*`.
2) Reescrever os comentários 266–267 e 282–283 para descrever as `--pa-head-*`, deixando claro que o cabeçalho abaixo do mínimo é vermelho, ou removê-los.
3) Apagar 1849–1854 (`[data-band='brilliant']`). Em `[data-band='excellent']` (1855–1860) e `[data-band='needs-work']` (1873–1878), apagar surface/text/line (1856–1858 e 1874–1876) e manter só `--pa-band-ink`. Manter `good` e `below` inteiros, porque são lidos por 1884–1886, inclusive pelos chips 'Não fez/Tirou zero' com `data-band="below"` (TSX 738–746). Ajustar o comentário 1846–1848, que fala de uma 'stronger shade' que nunca aparece.
4) Linha 2010. ANTES: `background: var(--pa-band-ink, var(--pa-head-soft));` DEPOIS: `background: var(--pa-head-soft);`.
Chamadores, contratos e migrations: nenhum. O teste tests/student-portal/ui-quality/layout-964.test.ts só exige `.pa-score-card { ... width: 100%; ... min-width: 0 }`, que continua satisfeito depois de remover 248, 249, 251 e 252.
Validação: o Grep de cada variável removida deve retornar apenas as definições restantes, e a comparação visual da tela Disciplina nas faixas Precisa melhorar, Não foi muito bem, Foi bem, Excelente e Brilhante (cabeçalho, medidor, chips e pills) não deve ter diferença. Rodar `npx vitest run tests/student-portal/ui-quality/layout-964.test.ts`.

**Ganho**

Cerca de 25 declarações e comentários enganosos a menos, e uma paleta que reflete o que é realmente pintado.

**Risco / cuidados da correção**

Nenhum visual, se a remoção for exatamente a listada.

<details><summary>Notas da verificação</summary>

Verificador: O achado procede: o Grep confirma 0 leituras de `var(--pa-score-accent|surface|maximum|status-surface|status-border`, `[data-band='brilliant']` nunca é lido (o chip é excluído em 1880–1883 e o status do cabeçalho tem a cor de 2264–2266), surface/text/line de `excellent` e `needs-work` nunca são lidos (exclusão e regra 1069–1074 com (0,3,1) > (0,3,0)), e `.pa-score-meter-fill` não tem ancestral com data-band (TSX 1537–1555: o medidor é irmão do status). Mas a contagem está errada: as linhas listadas (248, 249, 251, 252, 269–273, 285–289 e 298) somam 15 declarações, não 13. Corrigi o texto e mantive a correção.

</details>

---

### ENX-200 · BAIXA · Regras dos cartões de período (.pa-period-tab) sobrescritas ou repetidas sem efeito

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:1035-1477`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1035-L1477) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C40 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.css:438-450`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L438-L450)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:1420-1477`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1420-L1477)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:1726-1747`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1726-L1747) |

**Evidência**

`````css
1035 /* Approved trimester, score, activity and motion presentation. */
1036 .pa-student-workspace .pa-period-tab {
1037   min-width: clamp(3.5rem, 17.5vw, 6rem);
1038   padding-inline: clamp(0.35rem, 1.6vw, 0.8rem);
1039 }
...
1306 .pa-student-workspace
1307   .pa-period-tabs.tabs[data-orientation='horizontal']
...
1311   > .pa-period-tab {
...
1322   min-width: 0;
1323   height: auto;
1324   min-height: 2.75rem;
1325   padding: 0.35rem 0.3rem;
...
1425   > .pa-period-tab[aria-selected='true'][data-tone='good'] {
1426   background: #eaf3fc;
`````

**Problema**

(1) 1036–1039 (especificidade (0,2,0)) é inteiramente sobrescrita por 1306–1330 ((0,9,0): `min-width: 0` e `padding`). Os mínimos com clamp(), que fariam seis cartões rolarem como dizem o CSS 1530–1532 e o TSX 1733–1734, nunca valem.
(2) Em 438–450 ((0,8,0)), `height: 2rem; min-height: 2rem; gap: 0; padding-block: 0` perdem para 1306 (height auto, min-height 2,75rem, gap 0,1rem, padding). Só `flex-direction: column` e `line-height: 1.1` valem.
(3) 1420–1435 redeclaram para o cartão selecionado os fundos de 'good' (#eaf3fc) e 'excellent' (#dcebfa). Esses fundos já vencem a regra de seleção 1331–1343 (mesma especificidade (0,10,0), e 1347–1364 vem depois). Pelo mesmo motivo, `background: #fcefef` (1449) repete 1378, e o gradiente com background-size de 1462–1472 repete 1387–1397.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar 1035–1039 (comentário e regra).
2) 438–450. ANTES: `flex-direction: column; line-height: 1.1; height: 2rem; min-height: 2rem; gap: 0; padding-block: 0;` DEPOIS: `flex-direction: column; line-height: 1.1;`. Melhor ainda: mover essas duas declarações para a regra 1306–1330 e apagar 438–450.
3) Apagar 1420–1435 por inteiro. Em 1441–1454, apagar `background: #fcefef;` (1449). Em 1455–1477, apagar `background: linear-gradient(...)` e `background-size: 400% 100%;` (1462–1472), mantendo border-color, box-shadow e color. A posição vertical do fundo não importa num gradiente horizontal com 100% de altura, e a animação controla a horizontal.
4) Decisão de produto, a registrar na issue: se o desejado era a rolagem com largura mínima, ajustar `min-width` em 1322 em vez de manter a regra morta. A remoção proposta preserva o comportamento atual.
Validação: comparar capturas da tela Disciplina em 360 px e 1280 px com cartões de cada faixa (good, excellent, below, needs-work, brilliant), selecionados e não selecionados, sem diferença de pixel. Rodar `npx vitest run tests/student-portal/ui-quality/layout-964.test.ts` (as regex dele não usam essas regras).

**Ganho**

~35 linhas a menos e uma única fonte de verdade para o visual dos cartões, o que evita a confusão atual entre comentários que falam em rolagem e o CSS efetivo, que a impede.

**Risco / cuidados da correção**

Nenhum visual, se as remoções forem só as listadas.

<details><summary>Notas da verificação</summary>

Verificador: Conferi as especificidades. 1036–1039 (`.pa-student-workspace .pa-period-tab`, (0,2,0)) é sobrescrita por 1306–1330 ((0,9,0): `min-width: 0` e `padding`). `.pa-period-tab` só existe em TSX 1729, sempre dentro desse caminho. Em 438–450 ((0,8,0)), height, min-height, gap e padding-block perdem para 1306, e só flex-direction e line-height valem. 1420–1435 e o `background` de 1449 repetem valores que 1347–1379 ((0,10,0), posteriores a 1331) já aplicam ao cartão selecionado. O gradiente com background-size de 1462–1472 repete 1387–1397. A única diferença é que o shorthand zera background-position, sem efeito visual com `background-size: 400% 100%`, e a animação controla o eixo horizontal. A remoção preserva o comportamento atual. Também procede a observação sobre a contradição entre o comentário do TSX (1733–1734, 'the row scrolls sideways') e o CSS efetivo (1516, 'wrap ... instead of scrolling'). Nenhum teste depende dessas regras.

</details>

---

### ENX-201 · BAIXA · Halo pulsante e demais estilos-base do chip 'Brilhante' (e parte do 'Excelente') nunca são aplicados

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:1627-1768`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1627-L1768) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C40 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.css:1075-1081`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1075-L1081)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:395-402`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L395-L402)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:1577-1592`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1577-L1592)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:1805-1818`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1805-L1818)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:1591-1600`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1591-L1600) |

**Evidência**

`````css
1627 .pa-partial-feedback--brilliant {
...
1631   gap: 0.25rem;
...
1645   font-weight: 800;
1646   box-shadow: 0 2px 12px -4px rgb(186 117 23 / 0.9);
...
1650   animation:
1651     pa-brilliant-rise 1.1s cubic-bezier(0.34, 1.56, 0.64, 1) 250ms both,
1652     pa-gold-drift 14s ease-in-out infinite alternate,
1653     pa-brilliant-halo 7s ease-in-out 1.2s infinite;
...
1075 .pa-partials-list .pa-partial-feedback--brilliant {
1076   box-shadow: 0 1px 5px -2px rgb(186 117 23 / 0.7);
1077   font-weight: 700;
1078   animation:
1079     pa-brilliant-rise 1.1s cubic-bezier(0.34, 1.56, 0.64, 1) 250ms both,
1080     pa-gold-drift 14s ease-in-out infinite alternate;
...
1756 @keyframes pa-brilliant-halo {
`````

**Problema**

PartialFeedbackV1 (TSX 729–779) só é renderizado por PartialRowV1, dentro de `<ul className="pa-partials-list">` (TSX 1591–1627). Assim, `.pa-partials-list .pa-partial-feedback--brilliant` (1075–1081, especificidade (0,2,0)) sempre vence `.pa-partial-feedback--brilliant` (1627–1654, (0,1,0)) em `animation`, `box-shadow` e `font-weight`, e `.pa-partials-list .pa-partial-feedback` (395–402, (0,2,0)) vence o `gap`.
Consequências:
• `@keyframes pa-brilliant-halo` (1756–1768) nunca roda (só é citado em 1653).
• Os comentários 1626 ('and a warm halo pulses') e 1647–1648 ('the halo breathes slowly') são falsos.
• `font-weight: 800`, `box-shadow: 0 2px 12px -4px ...` e `gap: 0.25rem` (1645, 1646 e 1631) nunca aparecem. Valem 700, `0 1px 5px -2px rgb(186 117 23 / 0.7)` e 0,18rem.
• O mesmo vale para `.pa-partial-feedback--excellent`: `gap: 0.25rem` (1580) e `font-size: 0.7rem` (1589) perdem para 398 e 400 (0,18rem e 0,6rem).
• A entrada `.pa-partial-feedback--brilliant` (0,1,0) do bloco de movimento reduzido (1808) também perde para 1075, o que obrigou a repetir `.pa-partials-list .pa-partial-feedback--brilliant` em 2636.

**Correção necessária (passo a passo, linha a linha)**

1) Fundir a variante da lista na regra-base, em 1627–1654:
• `font-weight: 800;` (1645) → `font-weight: 700;`
• `box-shadow: 0 2px 12px -4px rgb(186 117 23 / 0.9);` (1646) → `box-shadow: 0 1px 5px -2px rgb(186 117 23 / 0.7);`
• animation (1650–1653), ANTES: `pa-brilliant-rise 1.1s cubic-bezier(0.34, 1.56, 0.64, 1) 250ms both, pa-gold-drift 14s ease-in-out infinite alternate, pa-brilliant-halo 7s ease-in-out 1.2s infinite;` DEPOIS: `pa-brilliant-rise 1.1s cubic-bezier(0.34, 1.56, 0.64, 1) 250ms both, pa-gold-drift 14s ease-in-out infinite alternate;`
• Apagar `gap: 0.25rem;` (1631).
• Reescrever o comentário 1647–1648 sem a frase do halo e, no comentário 1624–1626, remover 'and a warm halo pulses'.
2) Apagar a regra 1075–1081 (`.pa-partials-list .pa-partial-feedback--brilliant`). No comentário 1066–1068, que também documenta a regra 1069–1074 (que permanece), manter só a parte sobre 'Precisa melhorar' e remover a frase sobre o Brilhante perder o halo.
3) Apagar `@keyframes pa-brilliant-halo` (1756–1768). O Grep confirma que o único outro ponto é 1653, removido no passo 1.
4) Em 1577–1592, apagar `gap: 0.25rem;` (1580) e `font-size: 0.7rem;` (1589). Os valores efetivos continuam vindo de 395–402.
5) Com a fusão, a regra 1808 passa a vencer (mesma especificidade (0,1,0) e vem depois de 1627). Assim, `.pa-partials-list .pa-partial-feedback--brilliant` pode sair de 2636 (veja o achado de blocos duplicados do lote).
Chamadores, contratos, migrations e testes: nenhuma mudança. Os testes em tests/student-portal/ui/workspace/student-workspace-v1.test.tsx só consultam a classe `.pa-partial-feedback` no DOM, sem depender de CSS.
Validação: comparar capturas de uma atividade Brilhante e de uma Excelente antes e depois, com dados de demonstração. Devem ser idênticas, inclusive a entrada (rise) e o pan dourado. Emular prefers-reduced-motion e conferir que o chip Brilhante fica parado.

**Ganho**

Remove ~25 linhas e uma animação "fantasma", e alinha o CSS ao que o aluno realmente vê.

**Risco / cuidados da correção**

Nenhum visual: só se removem valores que nunca vencem a cascata.

<details><summary>Notas da verificação</summary>

Verificador: Os fatos estão corretos. `.pa-partials-list .pa-partial-feedback--brilliant` (0,2,0, 1075–1081) sempre vence `.pa-partial-feedback--brilliant` (0,1,0, 1627–1654) em animation, box-shadow e font-weight. `.pa-partials-list .pa-partial-feedback` (395–402) vence o gap. PartialFeedbackV1 só existe dentro de `.pa-partials-list > li` (TSX 1591–1627). `@keyframes pa-brilliant-halo` só é citado em 1653 e nunca roda. Com o Excelente, gap e font-size de 1580/1589 perdem para 398/400. A entrada 1808 do movimento reduzido perde, por isso existe 2636. Ajustei a correção em dois pontos: o comentário 1066–1068 documenta também a regra 'Precisa melhorar' (1069–1074), que permanece, e por isso deve ser reescrito, não apagado; e o comentário de cabeçalho 1624–1626 ('a warm halo pulses') também fica falso e precisa ser corrigido.

</details>

---

### ENX-202 · BAIXA · Prop `profile` do workspace é sempre null em produção (código usado só por teste)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.tsx:408-465`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L408-L465) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C41 |

**Evidência**

`````tsx
410:   profile,
416:   profile: ReactNode;
421:   const subjects = useMemo(
422:     () => [...data.subjects].sort((a, b) => a.order - b.order),
465:       {profile}
1851:   profile,
1854:   profile: ReactNode;
2040:               profile={profile}
Único chamador de produção: src/features/student-portal/shell/student-shell-v1.tsx:484: <StudentPortalWorkspaceV1 data={data} profile={null} />
Só tests/student-portal/ui/workspace/student-workspace-v1.test.tsx:25 passa um nó (data-testid="synthetic-profile"), e nenhum teste o verifica.
`````

**Problema**

O slot `profile` vem do tempo em que o perfil ficava dentro do Boletim. Hoje o shell entrega o perfil pelo `hero` (student-shell-v1.tsx:450-460) e sempre passa `profile={null}`. A prop atravessa StudentPortalWorkspaceV1 → SummaryV1 só para renderizar `{null}`. Além disso, SummaryV1 reordena `data.subjects` (421-424) apesar de o pai já ter a mesma lista ordenada (1856-1859).

**Correção necessária (passo a passo, linha a linha)**

1) student-workspace-v1.tsx: remover `profile` de SummaryV1 (linhas 410 e 416, mais o `{profile}` da linha 465) e de StudentPortalWorkspaceV1 (1851 e 1854), e não repassá-la em 2040.
2) No mesmo passo, trocar o `useMemo` de 421-424 por uma prop `subjects` recebida do pai (já ordenada em 1856-1859) e passar `subjects={subjects}` em 2038.
3) student-shell-v1.tsx:484: ANTES `<StudentPortalWorkspaceV1 data={data} profile={null} />`, DEPOIS `<StudentPortalWorkspaceV1 data={data} />`.
4) Testes: remover `profile=` em tests/student-portal/ui/workspace/student-workspace-v1.test.tsx (25 ocorrências, inclusive o nó sintético da linha 25), student-workspace-review-2026-11-13.test.tsx (3), term-value-v1.test.tsx (2) e tests/gradebook/performance/parallel-visibility-848-ui.test.tsx:64 (1).
Validação: npm run verify (tsc acusa qualquer chamador esquecido).

**Ganho**

Menos uma prop e um nó vazio por render, uma ordenação a menos por render do Boletim e uma API do componente que reflete o uso real.

**Risco / cuidados da correção**

Nenhum funcional; é limpeza de assinatura.

<details><summary>Notas da verificação</summary>

Verificador: Conferido. O único chamador de produção é src/features/student-portal/shell/student-shell-v1.tsx:484, que passa `profile={null}`. O perfil vem pelo `hero` (450-460). A prop atravessa StudentPortalWorkspaceV1 (1851/1854) e SummaryV1 (410/416) só para renderizar `{null}` na linha 465. O nó sintético de tests/student-portal/ui/workspace/student-workspace-v1.test.tsx:25 não é consultado por nenhum teste: não há outra ocorrência de "synthetic-profile" nos testes de UI. As contagens de `profile=` estão corretas: 25, 3, 2 e 1, total 31. A segunda ordenação em SummaryV1 (421-424) repete a de 1856-1859. A correção é segura, o tsc acusa qualquer chamador esquecido, e a severidade baixa é justa.

</details>

---

### ENX-203 · BAIXA · Limiar 'Brilhante' (≥ 90%) recalculado em markBandV1 do Portal em vez de reutilizar isBrilliantMarkV1

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.tsx:709-718`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L709-L718) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C23, C41 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.tsx:709-723`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L709-L723)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:870`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L870) |

**Evidência**

`````tsx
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

A etiqueta 'Brilhante' das AV1/AV2 e do trimestre vem de markBandV1, usada por partialBandV1 (linha 722) e por periodStatusV1 (linha 870). Essa função recalcula o limiar de 90% por conta própria: 'if (meetsMinimum && brilliantAllowed && milli(value) * 10 >= milli(maximum) * 9) return "brilliant";' (linhas 715-716). Não chama isBrilliantMarkV1 (shared/student-portal-contracts/brilliant-seal-v1.ts:31-35), o núcleo que decide o selo e cujo comentário (linhas 7-9) diz seguir 'the same rule as the Brilhante band'. O arquivo já importa earnsSealV1/earnsAssessmentSealV1 desse módulo (linhas 37-40), mas não importa isBrilliantMarkV1. Hoje as duas contas dão o mesmo resultado. Um ajuste futuro de limiar, de arredondamento ou do tratamento de maximum feito em só um dos lugares faria o aluno ver 'Brilhante' sem o selo, ou o contrário. Isso contraria a regra do AGENTS.md de manter cada regra em um único núcleo, sem cálculo concorrente na interface.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/student-portal/workspace/student-workspace-v1.tsx:37-40: acrescentar isBrilliantMarkV1 ao import já existente:
   ANTES: import { earnsAssessmentSealV1, earnsSealV1 } from '../../../../shared/student-portal-contracts/brilliant-seal-v1';
   DEPOIS: import { earnsAssessmentSealV1, earnsSealV1, isBrilliantMarkV1 } from '../../../../shared/student-portal-contracts/brilliant-seal-v1';
2) Mesmo arquivo, linhas 713-716 (markBandV1):
   ANTES:
     // ≥ 90% ⇔ 10·value ≥ 9·maximum; ≥ 80% ⇔ 5·value ≥ 4·maximum; < 40% ⇔ 5·value < 2·maximum.
     if (meetsMinimum && brilliantAllowed && milli(value) * 10 >= milli(maximum) * 9)
       return 'brilliant';
   DEPOIS:
     // Brilhante: the seal's own rule (isBrilliantMarkV1); ≥ 80% ⇔ 5·value ≥ 4·maximum; < 40% ⇔ 5·value < 2·maximum.
     if (brilliantAllowed && isBrilliantMarkV1(mark)) return 'brilliant';
   O retorno antecipado da linha 712 ('meetsMinimum === null || !maximum') continua antes. As faixas de 80% e 40% ficam locais, porque são só apresentação.
3) Não há outros chamadores: markBandV1 e partialBandV1 não são exportados (Grep: só as linhas 722, 748, 870 e 1643 do próprio arquivo).
4) Teste pontual em tests/student-portal/ui/grades/brilliant-seal-v1.test.ts, ou no teste de UI do workspace: uma AV com 9,0/10 e meetsMinimum true deve mostrar a etiqueta 'Brilhante' e contar como selo (earnsAssessmentSealV1 true num trimestre encerrado). Uma AV com 8,99/10 não deve ter nenhum dos dois.
5) Validar com npm run verify no head final.

**Ganho**

Uma única definição do limiar Brilhante para selo e etiqueta, conforme a regra do projeto; elimina o risco de divergência visível ao aluno.

**Risco / cuidados da correção**

Muito baixo: substituição por função equivalente já exportada.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C41** — markBandV1 duplica a regra de 'Brilhante' (≥ 90%) que já existe em isBrilliantMarkV1 ([`src/features/student-portal/workspace/student-workspace-v1.tsx:709-719`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L709-L719))

  Correção proposta por esse lote:

  1) Linhas 37-40: acrescentar `isBrilliantMarkV1` ao import de '../../../../shared/student-portal-contracts/brilliant-seal-v1'.
  2) Linhas 715-716: ANTES `if (meetsMinimum && brilliantAllowed && milli(value) * 10 >= milli(maximum) * 9) return 'brilliant';`, DEPOIS `if (brilliantAllowed && isBrilliantMarkV1(mark)) return 'brilliant';`. É equivalente: a linha 712 já garantiu `meetsMinimum !== null` e `maximum` verdadeiro, e isBrilliantMarkV1 exige `meetsMinimum === true`.
  3) Ajustar o comentário 714 para citar só os limiares de 80% e 40%.
  Validação: os testes de Brilhante em tests/student-portal/ui/workspace/student-workspace-v1.test.tsx e os de selo em tests/student-portal/admin/seals-read-v1.test.ts.

</details>

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe e as fórmulas coincidem hoje: markBandV1 usa 'meetsMinimum && brilliantAllowed && milli(value)*10 >= milli(maximum)*9', e isBrilliantMarkV1 exige meetsMinimum === true, maximum truthy e a mesma conta. Os tipos são compatíveis: PeriodV1 = SubjectV1['periods'][number] (student-workspace-v1.tsx:48-49), o mesmo MarkV1 do núcleo, e partial.mark já é passado a isBrilliantMarkV1 em brilliant-seal-v1.ts:78. Mas não há bug atual, só risco de divergência futura num trecho de uma linha dentro do mesmo módulo do Portal. Por isso a severidade cai para baixa, e a categoria correta é duplicação (desnecessario), não lógica. O arquivo a corrigir é o da interface, não o núcleo.

</details>

---

### ENX-204 · BAIXA · ScoreHeadV1 recalcula periodStatusV1 seis vezes e a nota de referência duas vezes por render

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.tsx:1497-1562`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1497-L1562) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C41 |

**Evidência**

`````tsx
1498:     `${subject.subjectId}:${active}:${periodStatusV1(period).label}`,
1505:         (periodStatusV1(period).band === 'brilliant' ? ' pa-score-head--brilliant' : '')
1508:       {periodStatusV1(period).band === 'brilliant' ? (
1540:             data-band={periodStatusV1(period).band ?? undefined}
1542:             <StatusEmblemV1 band={periodStatusV1(period).band} />
1552:               {periodStatusV1(period).label}
1546:               {sealed(active) ? (
1551:               {sealed(active) ? <span className="pa-visually-hidden">Selo </span> : null}
1561:               previous={scoreOfV1(subjectPeriodV1(subject, trendReference))?.meetsMinimum ?? null}
1562:               steep={steepDropV1(mark, scoreOfV1(subjectPeriodV1(subject, trendReference)))}
E em SubjectV1View 1700-1702 a mesma referência já foi calculada para `trend`.
`````

**Problema**

A cada render, o cabeçalho chama `periodStatusV1(period)` seis vezes. Cada chamada refaz `markBandV1` com aritmética de milésimos. Também chama `sealed(active)` duas vezes, e esse é `earnsSealV1`, que varre todas as disciplinas. A nota do trimestre de referência é buscada duas vezes aqui e mais uma vez no pai. O resultado é o mesmo; a repetição só deixa o código mais longo e facilita divergências se uma das chamadas for editada.

**Correção necessária (passo a passo, linha a linha)**

Em ScoreHeadV1, logo no início (antes de 1494):
  const status = periodStatusV1(period);
  const brilliant = status.band === 'brilliant';
  const isSealed = sealed(active);
  const reference = trendReference ? scoreOfV1(subjectPeriodV1(subject, trendReference)) : null;
Depois trocar:
- 1498: `${periodStatusV1(period).label}` → `${status.label}`;
- 1505 e 1508: `periodStatusV1(period).band === 'brilliant'` → `brilliant`;
- 1540 e 1542: `periodStatusV1(period).band` → `status.band`;
- 1552: `periodStatusV1(period).label` → `status.label`;
- 1546 e 1551: `sealed(active)` → `isSealed`;
- 1561: `previous={reference?.meetsMinimum ?? null}`;
- 1562: `steep={steepDropV1(mark, reference)}`.
Opcional: SubjectV1View (1699-1702) pode calcular `reference` e passá-lo como prop no lugar de `trendReference` + `subject`.
Validação: tests/student-portal/ui/workspace/student-workspace-v1.test.tsx e npm run verify.

**Ganho**

Cerca de 10 chamadas a menos por render do cabeçalho e um componente mais legível, com uma única fonte do status exibido.

<details><summary>Notas da verificação</summary>

Verificador: Conferido em student-workspace-v1.tsx:1474-1567. periodStatusV1(period) é chamado seis vezes (1498, 1505, 1508, 1540, 1542, 1552). sealed(active) é chamado duas vezes (1546, 1551); ele é `earnsSealV1(subjects, selectedSubject, period)` (2080) e varre todas as disciplinas em hasRedMarkV1. A nota de referência é buscada duas vezes (1561-1562), além da busca em SubjectV1View (1700-1702). Guardar esses valores em constantes locais no início do componente não altera a ordem dos hooks (useCaptionFitV1/useFitLineV1), porque periodStatusV1 não é hook. O ganho é real, ainda que pequeno: legibilidade e uma única fonte do status exibido. Não é só estilo, e a severidade baixa é adequada.

</details>

---

### ENX-205 · BAIXA · Condição redundante na composição do quantitativo com a PARA

| Campo | Valor |
|---|---|
| Local | [`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:213-219`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L213-L219) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C41 |

**Evidência**

`````ts
213:   const parallelEligible =
214:     quantitativeOriginal * 5 < expectedQuantitative * 3 && totalBeforeParallel * 5 < maximum * 3;
215:   const parallelApplicable = parallelEligible || parallel !== null;
216:   const quantitativeConsidered =
217:     parallelApplicable && parallel !== null && parallel > quantitativeOriginal
218:       ? parallel
219:       : quantitativeOriginal;
`````

**Problema**

Pela linha 215, `parallel !== null` implica `parallelApplicable === true`, então o termo `parallelApplicable &&` da linha 217 nunca muda o resultado. Como `assertMilli` (157) garante valores não negativos, a expressão inteira equivale a max(Q, P), exatamente a regra da BN-DEC-035/#850 ("Bruto = max(Q,P) + L"). A forma atual sugere ao leitor que a aplicabilidade restringe a substituição, o que não acontece.

**Correção necessária (passo a passo, linha a linha)**

Linhas 216-219: ANTES
  const quantitativeConsidered =
    parallelApplicable && parallel !== null && parallel > quantitativeOriginal
      ? parallel
      : quantitativeOriginal;
DEPOIS
  // BN-DEC-035: considerado = max(Q, P); P ausente não participa.
  const quantitativeConsidered = Math.max(quantitativeOriginal, parallel ?? 0);
Sem efeito em chamadores, tipos ou contratos.
Validação: tests/gradebook/engine/simplified/parallel-recovery-844.test.ts, tests/gradebook/performance/parallel-quantitative-850.test.ts e resolve-simplified-academic-engine-v1.test.ts, todos sem mudança de expectativa.

**Ganho**

A fórmula homologada fica visível em uma linha e deixa de haver uma condição enganosa no núcleo acadêmico.

<details><summary>Notas da verificação</summary>

Verificador: Conferido em resolve-simplified-academic-engine-v1.ts:213-219. Como `parallelApplicable = parallelEligible || parallel !== null` (215), o termo `parallelApplicable &&` (217) é sempre verdadeiro quando `parallel !== null`, então não muda o resultado. assertMilli (157) garante valores não negativos, e o quantitativo original é a soma de AV1 e AV2, também não negativa. Logo `Math.max(quantitativeOriginal, parallel ?? 0)` é equivalente em todos os casos, inclusive com PARA ausente ou zero. Isso coincide com a regra da BN-DEC-035/#850 (máximo entre Q e P). Não afeta tipos, chamadores nem contratos. `parallelApplicable` continua sendo usado em 264 e 282. O ganho é pequeno, mas real: tira do núcleo uma condição enganosa sem risco.

</details>

---

### ENX-206 · BAIXA · Avisos calculados pelo motor viajam em `warningCodes` mas nenhuma tela os lê

| Campo | Valor |
|---|---|
| Local | [`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:222-256`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L222-L256) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C41 |
| Outros locais | [`server/gradebook/application/results/relational-performance-facts-v2.ts:93-105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/results/relational-performance-facts-v2.ts#L93-L105)<br>[`server/gradebook/application/results/relational-performance-facts-v2.ts:209`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/results/relational-performance-facts-v2.ts#L209)<br>[`shared/gradebook-contracts/performance/relational-performance-v2.ts:124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/relational-performance-v2.ts#L124)<br>[`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:316-340`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L316-L340) |

**Evidência**

`````ts
222:   const warnings: SimplifiedEngineWarningV1[] = [];
223:   for (const fact of facts.values()) {
225:     const warning = valueWarning(input.term, fact, effectiveMaximum);
230:   if (quantitativeMaximum !== expectedQuantitative) {
247:   if (hasUnknownQualitativeMaximum) {
317: function recoveryWarningsV1(
Únicos consumidores (grep em server/src/shared):
server/gradebook/application/results/relational-performance-facts-v2.ts:209:    warningCodes: [...new Set(warnings.map((value) => value.code))],
shared/gradebook-contracts/performance/relational-performance-v2.ts:124:    warningCodes: z.array(z.enum(SIMPLIFIED_ENGINE_WARNING_CODES_V1)).max(32),
Nenhuma ocorrência de `warningCodes` em src/ (UI); só fixtures `warningCodes: []` em tests/gradebook/performance-ui/* e relational-performance-ui-v2.test.ts:47.
`````

**Problema**

O motor monta avisos por instrumento e por recuperação: valor acima do máximo, máximos quantitativos e qualitativos divergentes, REC acima do máximo e REC onde não se aplica. relational-performance-facts-v2 junta esses avisos por célula e os envia no contrato relational-performance-v2, mas nenhuma tela do Desempenho lê `warningCodes`. É trabalho e payload sem consumidor: cada célula de cada aluno leva um array validado por zod no cliente. Parte do diagnóstico já existe na Auditoria de importação (audit-rules-v1.ts:395, 'recovery-above-maximum'). O código 'parallel-present-when-not-applicable' (linha 25) nem é mais emitido (comentário nas linhas 228-229) e continua no enum só para "decodificar".

**Correção necessária (passo a passo, linha a linha)**

Decidir em issue [BN][CONTRATO] entre duas opções.
(a) Remover. Em shared/gradebook-contracts/performance/relational-performance-v2.ts:124, retirar `warningCodes`. Em relational-performance-facts-v2.ts:93-105 e 209, apagar `cellWarningsV2` e o campo. No engine, apagar `valueWarning` (170-189), o bloco 222-256, `recoveryWarningsV1` (316-340), o campo `warnings` de SimplifiedTermOutcomeV1/SimplifiedComponentRecoveryOutcomeV1 e SIMPLIFIED_ENGINE_WARNING_CODES_V1 (23-32). Atualizar os testes que verificam avisos: resolve-simplified-academic-engine-v1.test.ts:71, parallel-recovery-844.test.ts:90 e 153, parallel-quantitative-850.test.ts:80, relational-performance-v2.test.ts:331-332, e os fixtures `warningCodes: []` em parallel-recovery-844-ui.test.ts:19 e relational-performance-ui-v2.test.ts:47.
(b) Manter só os códigos úteis à Auditoria e expô-los onde já há tela de diagnóstico. Neste caso, retirar pelo menos 'parallel-present-when-not-applicable' do enum, porque a resposta HTTP não é persistida e nenhum produtor atual o emite.
Validação: npm run verify e grep -rn "warningCodes" sem resultado em src/ e shared/.

**Ganho**

Respostas do Desempenho menores, menos validação zod por célula, menos código no núcleo (cerca de 70 linhas) e no read model, e um enum de contrato sem valor fantasma.

**Risco / cuidados da correção**

É mudança de contrato de transporte. Uma aba aberta com o bundle anterior valida com o schema antigo, risco que já foi aceito em casos análogos (BN-DEC-042).

<details><summary>Notas da verificação</summary>

Verificador: Conferido: `warningCodes` é produzido só em relational-performance-facts-v2.ts:209 (via cellWarningsV2, 91-106) e declarado em shared/gradebook-contracts/performance/relational-performance-v2.ts:124. Não há leitura em src/; o único campo da célula lido pela UI é `recoveryApplicable` (performance-result-matrix-v2.tsx:72). Os códigos de aviso do motor não aparecem fora do arquivo do engine. `term.warnings` e `recovery.warnings` também não têm outro consumidor de produção. O comentário das linhas 228-229 confirma que 'parallel-present-when-not-applicable' não é mais emitido. A Auditoria de importação tem diagnóstico próprio, 'recovery-above-maximum' (audit-rules-v1.ts:395). Os números de linha dos testes citados diferem em uma ou duas linhas (69, 89, 152 e 79 em vez de 71, 90, 153 e 80), sem prejuízo para a correção. As opções (a)/(b) com issue [BN][CONTRATO] estão corretas e a severidade baixa é justa.

</details>

---

### ENX-207 · BAIXA · Motor tem ramos inalcançáveis desde que a cobertura passou a ser sempre completa (BN-DEC-042)

| Campo | Valor |
|---|---|
| Local | [`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:342-395`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L342-L395) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C41 |
| Outros locais | [`src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts:127-141`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts#L127-L141)<br>[`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:85-114`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L85-L114)<br>[`server/student-portal/academic/term-closing-v1.ts:80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L80)<br>[`server/student-portal/academic/academic-reader-v1.ts:490`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/academic-reader-v1.ts#L490)<br>[`tests/gradebook/engine/simplified/resolve-simplified-annual-outcome-v1.test.ts:13-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/engine/simplified/resolve-simplified-annual-outcome-v1.test.ts#L13-L63) |

**Evidência**

`````ts
288:       // BN-DEC-042: a blank instrument is one the student did not do, so every term result is
290:       complete: true,
349:   if (applicable === false) return term.roundedMilli;
350:   if (applicable === null) return null;
365:   if (!facts.originalComplete) return 'in-progress';
380:   const originalComplete =
381:     terms[1].coverage.complete && terms[2].coverage.complete && terms[3].coverage.complete;
382:   const recoveryRequired = originalComplete ? originalTotal < input.minimumApprovalMilli : null;
392:     const applicable =
393:       recoveryRequired === null
394:         ? null
395:         : recoveryRequired && term.roundedMilli * 5 < term.termMaximumMilli * 3;
resolve-simplified-annual-outcome-v1.ts:127-129:
    input.components.length === 0 ||
    input.components.some((component) => component.classification === 'in-progress')
Resultado de grep: 'in-progress' só é montado à mão nos testes (resolve-simplified-annual-outcome-v1.test.ts:15-17 e 61).
`````

**Problema**

Desde a BN-DEC-042, `resolveSimplifiedTermV1` sempre devolve `coverage.complete: true`. Os dois produtores de termos, relational-performance-facts-v2.ts:73 e academic-reader-v1.ts:381 (via officialEditionTermV1, que preserva `complete`), passam por ela. Logo `originalComplete` é sempre true e `recoveryRequired` nunca é null. Daí `applicable` nunca é null, `recoveryReplacementV1` nunca chega à linha 350 e `componentClassificationV1` nunca devolve 'in-progress' (linha 365). No resultado anual, o teste `some(classification === 'in-progress')` também é morto; só `components.length === 0` produz EM CURSO. Os tipos públicos (`recoveryRequired: boolean | null`, `applicable: boolean | null` e 'in-progress' em SIMPLIFIED_COMPONENT_CLASSIFICATIONS_V1) obrigam os consumidores a tratar estados impossíveis e mascaram a regra real.

**Correção necessária (passo a passo, linha a linha)**

Abra uma issue [BN][CONTRATO], porque os tipos do núcleo são contrato compartilhado, e então:
1) Engine 380-382: ANTES `const originalComplete = ...; const recoveryRequired = originalComplete ? originalTotal < input.minimumApprovalMilli : null;`, DEPOIS `const recoveryRequired = originalTotal < input.minimumApprovalMilli;`. Manter `originalComplete: true` na saída enquanto o campo existir no tipo, ou removê-lo (consumidores: só os testes contracts-v1.test.ts:235 e resolve-simplified-annual-outcome-v1.test.ts:15).
2) Engine 392-395: ANTES `recoveryRequired === null ? null : recoveryRequired && ...`, DEPOIS `const applicable = recoveryRequired && term.roundedMilli * 5 < term.termMaximumMilli * 3;`.
3) Engine 349-351: apagar `if (applicable === null) return null;` e tipar `applicable: boolean`.
4) Engine 354-372: remover o parâmetro `originalComplete` e a linha 365. Trocar `facts.recoveryRequired === false` por `!facts.recoveryRequired`.
5) Engine 85-93: retirar 'in-progress' de SIMPLIFIED_COMPONENT_CLASSIFICATIONS_V1. Em resolve-simplified-annual-outcome-v1.ts:127-129, deixar só `input.components.length === 0` e manter o motivo 'components:not-yet-available'.
6) Tipos (104-114, 97-102): `recoveryRequired: boolean` e `applicable: boolean`. Os consumidores seguem compatíveis: relational-performance-facts-v2.ts:201-202 usa `recovery?.... ?? null` (null vem de recovery ausente) e performance-analytics-v6.ts:176 usa `r?.applicable == null`.
7) Testes: reescrever o fixture `component('in-progress')` em resolve-simplified-annual-outcome-v1.test.ts:13-17 e 57-63 para usar `components: []`.
Validação: npm run verify, mais os testes tests/gradebook/engine/simplified/* e tests/student-portal/academic/*.

**Ganho**

Remove cerca de 10 linhas de ramos mortos e dois estados null impossíveis. Os tipos passam a refletir a regra real da BN-DEC-042, o que reduz verificações defensivas nos consumidores.

**Risco / cuidados da correção**

A troca do tipo exportado exige rodar tsc em servidor e testes. Manter `coverage.complete` no transporte, conforme a BN-DEC-042 ("nenhum campo de transporte foi acrescentado ou removido").

<details><summary>Notas da verificação</summary>

Verificador: Conferido no código atual. resolveSimplifiedTermV1 sempre devolve `coverage.complete: true` (engine:287-290, BN-DEC-042 em DECISIONS.md:284). Os dois únicos produtores de termos para resolveSimplifiedComponentRecoveryV1 passam por essa função: relational-performance-facts-v2.ts:73 e academic-reader-v1.ts:381-392, este via officialEditionTermV1:143, que preserva `complete`. Logo `originalComplete` (380-381) é sempre true e `recoveryRequired` (382) nunca é null. Daí `applicable` (392-395) nunca é null, a linha 350 nunca executa e 'in-progress' (365) nunca é produzido. Em resolve-simplified-annual-outcome-v1.ts:127-129, só `components.length === 0` leva a EM CURSO. 'in-progress' só aparece montado à mão em tests/gradebook/engine/simplified/resolve-simplified-annual-outcome-v1.test.ts:15-17 e 57-63. subjectSituationV1 recebe `classification: string` (academic-reader-v1.ts:230), então tirar o valor do enum não quebra tipos ali. A correção é correta e a severidade baixa é justa. Pedir uma issue [BN][CONTRATO] é adequado porque os tipos do núcleo são compartilhados.

</details>

---

### ENX-208 · BAIXA · `auditPendingSnapshotV1` é export de produção usado só pelo teste

| Campo | Valor |
|---|---|
| Local | [`src/platform/audit-pending-v1.ts:35-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L35-L37) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/gradebook/audit-workspace-ui/audit-pending-badge-v1.test.ts:3-8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/audit-workspace-ui/audit-pending-badge-v1.test.ts#L3-L8),18-30 |

**Evidência**

`````ts
35 export function auditPendingSnapshotV1(): AuditPendingStateV1 {
36   return state;
37 }

`grep -rn auditPendingSnapshotV1 src server shared` => só a definição.
tests/gradebook/audit-workspace-ui/audit-pending-badge-v1.test.ts:21 expect(auditPendingSnapshotV1()).toEqual({ year: 2090, count: 5 });
`````

**Problema**

A função não é usada nem dentro do próprio módulo, que lê `state` diretamente nos `useSyncExternalStore` (linhas 49-55 e 62-66). Ela existe só para o teste inspecionar o estado interno, então o teste valida a representação interna e não o que a interface consome: a contagem de `useAuditPendingCountV1` e o rótulo de `auditPendingLabelV1`.

**Correção necessária (passo a passo, linha a linha)**

1) Remova as linhas 35-37 de src/platform/audit-pending-v1.ts.
2) Em tests/gradebook/audit-workspace-ui/audit-pending-badge-v1.test.ts, troque o ambiente para jsdom (linha 1: `// @vitest-environment jsdom`) e reescreva as linhas 18-30 usando o hook público: `const { result } = renderHook(() => useAuditPendingCountV1());` e, depois de cada `act(() => publishAuditPendingV1(...))`, `expect(result.current).toBe(5)` etc. O ano em si não é visível. O comportamento 'nunca mostra a contagem de outro ano' aparece como `result.current` igual a 5 depois de `publishAuditPendingV1(2091, 9)` e igual a null depois de `publishAuditYearV1(2091)`.
3) Ajuste o import da linha 3-8.
Para validar: `npx vitest run tests/gradebook/audit-workspace-ui/audit-pending-badge-v1.test.ts` e `npm run typecheck`.

**Ganho**

Remove um export morto e o teste passa a cobrir o contrato que a navegação usa (useAuditPendingCountV1).

**Risco / cuidados da correção**

Baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: `auditPendingSnapshotV1` (src/platform/audit-pending-v1.ts:35-37) só é referenciada pelo teste tests/gradebook/audit-workspace-ui/audit-pending-badge-v1.test.ts (linhas 5, 21, 23, 25, 27 e 29). O próprio módulo lê `state` direto nos `useSyncExternalStore` (49-55 e 61-66). O @testing-library/react 16.3.3 (devDependency) oferece `renderHook`, então reescrever o teste com `useAuditPendingCountV1` em jsdom é viável e cobre o mesmo comportamento: a contagem continua 5 depois de `publishAuditPendingV1(2091, 9)` e fica null depois de `publishAuditYearV1(2091)`. A severidade baixa é adequada.

</details>

---

### ENX-209 · BAIXA · Três arquivos de repasse sem lógica: brand-mark.tsx, gradebook-council-surface.tsx e gradebook-workspace-page.tsx

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 não mexe em gradebook-council-surface.tsx, gradebook-workspace-page.tsx nem brand-mark.tsx, e os repasses continuam. Como ela reescreve relational-council-ui-v3.test.ts, a leitura de 'src/platform/gradebook-council-surface.tsx' passa da l.391 para a l.1068; é essa linha que a correção deve atualizar. As demais referências de teste seguem nas mesmas linhas.

| Campo | Valor |
|---|---|
| Local | [`src/platform/gradebook-workspace-page.tsx:1-5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-page.tsx#L1-L5) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | C42 |
| Outros locais | [`src/platform/gradebook-council-surface.tsx:1-5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-council-surface.tsx#L1-L5)<br>[`src/lib/brand-mark.tsx:1-9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/lib/brand-mark.tsx#L1-L9)<br>[`src/platform/presentation.tsx:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/presentation.tsx#L5)<br>[`src/platform/notes-page.tsx:11-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/notes-page.tsx#L11-L13)<br>[`src/platform/gradebook-workspace-shell.tsx:109-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L109-L111) |

**Evidência**

`````tsx
src/platform/gradebook-workspace-page.tsx:
1: import { GradebookWorkspaceShell } from './gradebook-workspace-shell';
3: export function GradebookWorkspacePage() {
4:   return <GradebookWorkspaceShell />;

src/platform/gradebook-council-surface.tsx:
1: import { RelationalCouncilPageV3 } from '../features/gradebook/council/relational-council-page-v3';
3: export function GradebookCouncilSurface() {
4:   return <RelationalCouncilPageV3 />;

src/lib/brand-mark.tsx (único arquivo de src/lib):
4: export function BrandMark({ compact = false, pulse = false }: ...) {
8:   return <SchoolMarkV1 size={compact ? 36 : 44} pulse={pulse} />;
src/platform/presentation.tsx:5: export { BrandMark } from '../lib/brand-mark';
`````

**Problema**

Cada arquivo só renderiza outro componente, sem props, estado ou lógica, e cria uma camada extra no caminho do import dinâmico. notes-page.tsx:12 importa gradebook-workspace-page só para chegar em GradebookWorkspaceShell. gradebook-workspace-shell.tsx:110 importa gradebook-council-surface só para chegar em RelationalCouncilPageV3. O App chega ao brasão por App → presentation (re-export) → src/lib/brand-mark → shared/brand/school-mark-v1, e a pasta src/lib existe só para esse arquivo de 10 linhas. Os repasses permanecem porque testes de leitura de código-fonte os fixam: f9-shell-security-hardening.test.ts:40-50, import-structure.test.ts:83-86, wave-16/17/18-final-integration, relational-council-ui-v3.test.ts:391, retired-unmounted-frontends-666.test.ts:40, e notes-route-resilience-839.test.tsx:11, que faz mock do caminho.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/notes-page.tsx:11-13:
ANTES: import('./gradebook-workspace-page').then((module) => module.GradebookWorkspacePage)
DEPOIS: import('./gradebook-workspace-shell').then((module) => module.GradebookWorkspaceShell)
(renomear a const local para GradebookWorkspaceShell nas linhas 11, 19 e 98). Apagar src/platform/gradebook-workspace-page.tsx.
2) src/platform/gradebook-workspace-shell.tsx:109-111:
ANTES: import('./gradebook-council-surface').then((module) => module.GradebookCouncilSurface)
DEPOIS: import('../features/gradebook/council/relational-council-page-v3').then((module) => module.RelationalCouncilPageV3)
Apagar src/platform/gradebook-council-surface.tsx.
3) src/platform/presentation.tsx:5: trocar o re-export por `import { SchoolMarkV1 } from '../shared/brand/school-mark-v1';` mais a função BrandMark (mesmas 5 linhas) dentro de presentation.tsx. Apagar src/lib/brand-mark.tsx e a pasta src/lib.
4) Atualizar os testes de string: f9-shell-security-hardening.test.ts (40-50), import-structure.test.ts (83-86), wave-16-final-integration.test.ts (37-50), wave-17-final-integration.test.ts (33-37), wave-18-final-integration.test.ts (20), relational-council-ui-v3.test.ts (391), retired-unmounted-frontends-666.test.ts (40) e, em notes-route-resilience-839.test.tsx:11, trocar o mock para '../../src/platform/gradebook-workspace-shell' exportando GradebookWorkspaceShell.
Validação: `npm run build` (confere que os chunks continuam separados) e os testes listados.

**Ganho**

Três arquivos e uma pasta a menos, imports dinâmicos apontando direto para o componente real e menos testes de estrutura presos a nomes de arquivo.

**Risco / cuidados da correção**

Baixo em produção; o trabalho está em ajustar cerca de 8 testes de leitura de código.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. gradebook-workspace-page.tsx e gradebook-council-surface.tsx só renderizam outro componente, e src/lib contém apenas brand-mark.tsx, re-exportado por presentation.tsx:5 e usado só pelo App, apesar do comentário 'shared by the browser applications'. Nenhum outro módulo importa gradebook-workspace-shell de forma estática; o único é o próprio repasse. Por isso, apontar o import dinâmico de notes-page.tsx direto para o shell mantém o chunk separado. A lista de testes de string a ajustar bate com o grep: f9 (40-50, incluindo o `not.toContain('gradebook-workspace-shell')` da linha 45), import-structure (83-86), wave-16 (37-50), wave-17 (33-37), wave-18 (20), relational-council-ui-v3 (391), retired-unmounted-frontends-666 (40) e o mock de notes-route-resilience-839 (11). Ganho pequeno, risco baixo.

</details>

---

### ENX-210 · BAIXA · Mapa de áreas do Banco repetido em quatro estruturas e pré-carga de áreas que a pessoa não pode abrir

| Campo | Valor |
|---|---|
| Local | [`src/platform/gradebook-workspace-shell.tsx:131-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L131-L160) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C42 |
| Outros locais | [`src/platform/pages.tsx:20-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L20-L35)<br>[`src/platform/pages.tsx:283`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L283)<br>[`src/platform/notes-module.ts:89-94`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/notes-module.ts#L89-L94)<br>[`src/shared/ui/preloaded-section-v1.tsx:30-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/preloaded-section-v1.tsx#L30-L43) |

**Evidência**

`````tsx
132: if (typeof window !== 'undefined') {
133:   const opened = workspaceSurfaceFromHash();
134:   if (opened === 'onedrive') OneDriveSyncPage.preload();
135:   else if (opened === 'audit') GradebookAuditSurface.preload();
136:   else if (opened === 'performance') PerformancePage.preload();
137:   else if (opened === 'council') CouncilWorkspaceSurface.preload();
138:   else if (opened === 'settings') SettingsPage.preload();
139:   else if (opened === 'reconciliation') ReconciliationSurface.preload();
140: }
142: const WORKSPACE_SECTIONS_V1 = [
143:   GradebookAuditSurface,
...
150: const SURFACE_COMPONENTS: Record<
...
247:   usePreloadedSectionsV1(WORKSPACE_SECTIONS_V1);

src/platform/pages.tsx:28: const ROUTE_PAGES_V1 = [StudentPortalAdminPage, SystemHealthPage];
src/platform/pages.tsx:283:   usePreloadedSectionsV1(ROUTE_PAGES_V1);
`````

**Problema**

A mesma correspondência id → seção aparece três vezes no módulo: a cadeia if/else de pré-carga (134-139), o array WORKSPACE_SECTIONS_V1 (142-149) e o Record SURFACE_COMPONENTS (150-160). Há ainda a lista de ids em GRADEBOOK_WORKSPACE_SURFACES. Acrescentar ou retirar uma área exige editar todos esses pontos, e o tipo do Record (`ComponentType`) apaga o `.preload` que as outras duas usam.

Além disso, usePreloadedSectionsV1 baixa em ocioso os bundles de todas as seis áreas para qualquer pessoa, sem olhar as capacidades. Quem só tem a área Importação (concessão de #1513) baixa Desempenho, Conselho, Configurações e Conciliação, que nunca poderá abrir. O mesmo vale em pages.tsx:28/283, que pré-carrega Painel do Aluno e Saúde para todos. As capacidades já estão disponíveis em usePlatformCapabilitiesV1, e o mapeamento seção → capacidade já existe (notes-module.ts:89-94).

**Correção necessária (passo a passo, linha a linha)**

1) gradebook-workspace-shell.tsx:131-160 → um único mapa:
  const SURFACE_SECTIONS_V1 = { audit: GradebookAuditSurface, performance: PerformancePage, council: CouncilWorkspaceSurface, settings: SettingsPage, onedrive: OneDriveSyncPage, reconciliation: ReconciliationSurface } as const;
  if (typeof window !== 'undefined') {
    const opened = workspaceSurfaceFromHash();
    if (opened !== 'importacao') SURFACE_SECTIONS_V1[opened].preload();
  }
Apagar WORKSPACE_SECTIONS_V1 e SURFACE_COMPONENTS. Na linha 407, usar `SURFACE_SECTIONS_V1[surface.id]` (o IIFE 406-415 continua tratando performance/settings/onedrive, que recebem isActive).
2) Linha 247:
ANTES: usePreloadedSectionsV1(WORKSPACE_SECTIONS_V1);
DEPOIS:
  const capabilities = usePlatformCapabilitiesV1();
  const preloadable = useMemo(() => Object.entries(SURFACE_SECTIONS_V1).filter(([id]) => capabilities === null || capabilities.includes(notesSectionCapabilityV1(id))).map(([, section]) => section), [capabilities]);
  usePreloadedSectionsV1(preloadable);
O useMemo é obrigatório, porque o efeito de usePreloadedSectionsV1 depende da identidade do array. Importar usePlatformCapabilitiesV1 de './capabilities-context-v1' e notesSectionCapabilityV1 de './notes-module'.
3) pages.tsx:283: filtrar do mesmo modo (StudentPortalAdminPage ↔ 'area.painel-do-aluno', SystemHealthPage ↔ 'area.saude') com useMemo.
4) Testes: centers-retirement-v1 e workspace-epoch-refresh-v1 rodam sem provedor (capabilities null → pré-carrega tudo, como hoje). Acrescentar um caso com <PlatformCapabilitiesProviderV1 value={['area.importacao']}> verificando que PerformancePage.preload não é chamado (vi.spyOn).

**Ganho**

Um único lugar para registrar uma área, menos código, e nenhum download de bundles proibidos para quem tem acesso parcial.

**Risco / cuidados da correção**

Baixo. O cuidado é memoizar a lista filtrada para não repetir a pré-carga a cada render.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. A correspondência id → seção aparece na cadeia if/else (gradebook-workspace-shell.tsx:134-139), em WORKSPACE_SECTIONS_V1 (142-149) e em SURFACE_COMPONENTS (150-160), que tipa como `ComponentType` e perde o `.preload`. `usePreloadedSectionsV1` (preloaded-section-v1.tsx:30-43) baixa em ocioso os bundles de todas as áreas sem olhar capacidades, o mesmo vale para pages.tsx:28/283, e `usePlatformCapabilitiesV1` mais `notesSectionCapabilityV1` (notes-module.ts:89-94) já existem. A correção é coerente: um mapa único, a lista filtrada memoizada porque o efeito depende da identidade do array, e capabilities null preserva o comportamento atual nos testes. Ganho pequeno, severidade baixa adequada.

</details>

---

### ENX-211 · BAIXA · Abas internas do Banco (tablist, teclado, refs e CSS) ficam ocultas por CSS em produção e só os testes as usam

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. O problema continua: a #1559 não toca gradebook-workspace-shell.tsx, App.tsx nem os testes citados, e as regras 272-330 do styles.css continuam iguais. Mas ela apaga 55 linhas de CSS do Conselho (council-kpi/queue-card/timeline, antigas 446-500), e o seletor `.platform-shell--v2 .gradebook-area-tabs { display: none }` passa de 802-806 para 747-751. No passo 3 da correção, trocar '803-804' por '748-749'.

| Campo | Valor |
|---|---|
| Local | [`src/platform/gradebook-workspace-shell.tsx:223-351`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L223-L351) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | C42, C24 |
| Outros locais | [`src/styles.css:272-330`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L272-L330)<br>[`src/styles.css:802-806`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L802-L806)<br>[`src/App.tsx:493`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L493)<br>[`tests/gradebook/centers-retirement-v1.test.tsx:91-140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/centers-retirement-v1.test.tsx#L91-L140)<br>[`tests/gradebook/workspace-epoch-refresh-v1.test.tsx:76-101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/workspace-epoch-refresh-v1.test.tsx#L76-L101)<br>[`tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts:68-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts#L68-L81) |

**Evidência**

`````tsx
66: const NOTES_TABS_V1 = GRADEBOOK_WORKSPACE_SURFACES.filter((surface) => surface.id !== 'importacao');
223: function nextSurfaceFromKey(
...
266:   const tabRefs = useRef(new Map<GradebookWorkspaceSurfaceId, HTMLButtonElement>());
301:   const handleTabKeyDown = (
...
321:         {activeSurface !== 'importacao' && (
322:           <div
323:             role="tablist"
324:             aria-label="Áreas do Banco de notas"
325:             className="gradebook-area-tabs max-w-full overflow-x-auto"
...
394:       role={surface.id === 'importacao' ? undefined : 'tabpanel'}
395:       aria-labelledby={surface.id === 'importacao' ? undefined : `gradebook-tab-${surface.id}`}

src/styles.css:802-806:
/* The tabs of the top bar replace the area tabs; the year selector and its warning stay. */
.platform-shell--v2 .pa-area-tabs,
.platform-shell--v2 .gradebook-area-tabs {
  display: none;
}
src/App.tsx:493: className="platform-shell platform-shell--v2 min-h-svh"
`````

**Problema**

O App sempre renderiza `className="platform-shell platform-shell--v2 min-h-svh"` (App.tsx:493), e o adm-preview (src/adm-preview/main.tsx:3) usa o mesmo App. Em styles.css:803-806 existe `.platform-shell--v2 .gradebook-area-tabs { display: none; }`. Por isso o bloco `role="tablist"` com seis botões `role="tab"` (gradebook-workspace-shell.tsx:321-351) nunca aparece nem recebe foco. NOTES_TABS_V1 (66), nextSurfaceFromKey (223-235), tabRefs (266), handleTabKeyDown (301-310) e o laço de botões nunca servem ao usuário. A navegação real entre áreas é feita por SectionLinksV1 na barra superior (navigation.tsx:292-315). O código só continua vivo porque testes em jsdom, que ignora CSS, clicam nessas abas ou fixam o texto do arquivo. As regras CSS .gradebook-area-tabs/.gradebook-area-tab* (styles.css:272-330) também são mortas.

Na acessibilidade, cada painel é `role="tabpanel"` com `aria-labelledby` apontando para um tab com display:none (linhas 394-395). O nome acessível ainda é calculado, porque a especificação aceita nós ocultos referenciados. Mesmo assim, um tabpanel sem tablist visível e focável é semântica errada, exatamente a relação tab/painel que o comentário de ShellSectionTabsV1 (navigation.tsx:291) diz evitar.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/gradebook-workspace-shell.tsx: remover NOTES_TABS_V1 (66), nextSurfaceFromKey (223-235), tabRefs (266), handleTabKeyDown (301-310) e o bloco `{activeSurface !== 'importacao' && (<div role="tablist" ...>...</div>)}` (321-351). Dentro de `.gradebook-area-nav` fica só `{activeSurface === 'performance' ? null : <GradebookYearContextBanner failureOnly />}`. Retirar do import (linhas 3-14) `type KeyboardEvent` e `useRef`, que ficam sem uso. `allowDraftNavigationV1` continua usado em activateSurface/leaveSurface.
2) WorkspaceSurfaceV1 (392-398):
ANTES: role={surface.id === 'importacao' ? undefined : 'tabpanel'} aria-labelledby={surface.id === 'importacao' ? undefined : `gradebook-tab-${surface.id}`}
DEPOIS: role={surface.id === 'importacao' ? undefined : 'region'} aria-label={surface.id === 'importacao' ? undefined : surface.label}
3) src/styles.css: apagar as regras 272-330 (.gradebook-area-tabs, ::-webkit-scrollbar, .gradebook-area-tab, :hover, --selected, --selected::after, :focus-visible). Em 803-804, tirar `.platform-shell--v2 .gradebook-area-tabs` do seletor e manter só `.platform-shell--v2 .pa-area-tabs`.
4) Testes (lista completa):
- tests/gradebook/workspace-epoch-refresh-v1.test.tsx: linha 77 `getByRole('tabpanel', { name: 'Auditoria' })` → `getByRole('region', { name: 'Auditoria' })`. Nas linhas 80 e 101, trocar `fireEvent.click(screen.getByRole('tab', …))` por `await act(async () => { window.location.hash = '#/banco-de-notas?area=performance'; window.dispatchEvent(new HashChangeEvent('hashchange')); })` (padrão já usado nas linhas 72-75) e equivalente para area=audit. As linhas 71 e 111 continuam válidas.
- tests/gradebook/centers-retirement-v1.test.tsx:91-96: trocar a leitura de aria-selected por `expect(screen.getByRole('region', { name: area === 'performance' ? 'Desempenho' : 'Auditoria' })).toBeTruthy()`. Apagar o caso 'preserva o teclado entre as áreas restantes sem foco órfão' (122-140).
- tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts:73-84: remover as asserções 'role="tablist"' (73), 'role="tab"' (74), "activeSurface !== 'importacao'" (76), tabIndex (77), teclas (78-81) e 'overflow-x-auto' (84). A da linha 75 passa a conferir a nova string com 'region'. Manter visitedSurfaces, hidden, aria-live e aria-busy.
- tests/gradebook/integration/wave-17-final-integration.test.ts:43-44: remover 'role="tablist"' e 'aria-selected={selected}'.
- tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts:44-45: remover 'gradebook-area-tabs max-w-full overflow-x-auto' e 'role="tablist"'.
Validação: `npx tsc --noEmit`, `npm run lint` e os 5 arquivos de teste citados. No navegador, abrir #/banco-de-notas?area=audit e conferir no inspetor de acessibilidade a região "Auditoria", sem referência a elemento oculto, e a aparência idêntica à atual.

**Ganho**

Cerca de 60 linhas de TSX e 60 de CSS a menos, sem mudar nada visível. Remove a relação ARIA quebrada e o custo de renderizar seis botões ocultos a cada render do shell. Os testes passam a cobrir o caminho real (hash/abas da barra superior).

**Risco / cuidados da correção**

Baixo para o usuário, porque o elemento já é invisível. O risco fica nos testes, que precisam ser reescritos para navegar por hash.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C24** — Lista de abas própria do Banco de notas é montada, com teclado e refs, mas sempre escondida pelo shell ([`src/styles.css:264-327`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L264-L327))

  Correção proposta por esse lote:

  1) src/platform/gradebook-workspace-shell.tsx: apague o bloco 321-351 (`{activeSurface !== 'importacao' && (<div role="tablist" …>…</div>)}`), `tabRefs` (265), `handleTabKeyDown` (299-308), `nextSurfaceFromKey` (223-235), `NOTES_TABS_V1` (66, sem outro uso) e o import de `KeyboardEvent` (8) e de `useRef` (12), se ficarem sem uso. Em WorkspaceSurfaceV1 (393-396), tire `role="tabpanel"` e `aria-labelledby`; o painel vira uma região simples sob o h2 sr-only da linha 317-319.
  2) src/styles.css: apague 272-327 (`.gradebook-area-tabs`, `::-webkit-scrollbar`, `.gradebook-area-tab` e variantes) e tire `.platform-shell--v2 .gradebook-area-tabs` da lista 803-806 (fica só `.platform-shell--v2 .pa-area-tabs`). Junte 264-270 com 807-815 numa regra efetiva de `.gradebook-area-nav` (display flex, align-items center, gap 0.75rem, min-height 0, justify-content flex-end, sem borda, oculta sem `.gradebook-year-current`) e apague 512-517.
  3) Testes a ajustar:
  - tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts:44-45: troque por `expect(shell).not.toContain('role="tablist"')`.
  - tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts:73-81: apague as asserções de 'role="tablist"', 'role="tab"', o role tabpanel, 'tabIndex={selected ? 0 : -1}' e as teclas; mantenha 'visitedSurfaces', 'hidden={!active}', "activeSurface !== 'importacao'" (se ainda existir em outro uso; senão tire também) e 'aria-live="polite"'. Revise 'overflow-x-auto' (linha 84), que só existia no tablist.
  - tests/gradebook/workspace-epoch-refresh-v1.test.tsx:77: troque getByRole('tabpanel', {name:'Auditoria'}) por uma consulta ao painel visível (por exemplo, o `data-testid` da superfície sintética); 80 e 101: troque `fireEvent.click(getByRole('tab', …))` por mudança de hash + `HashChangeEvent`, como já é feito nas linhas 72-75. As linhas 71 e 111 (tablist nulo) continuam passando.
  - tests/gradebook/centers-retirement-v1.test.tsx:92-96: troque a checagem de aria-selected por `window.location.hash`/painel visível; 124-139: apague o teste 'preserva o teclado entre as áreas restantes' (a navegação por teclado entre áreas passa a ser das abas do topo, já cobertas pelos testes do shell).
  4) Grep `gradebook-area-tab`, `gradebook-tab-`, `gradebook-panel-` e `NOTES_TABS_V1` para confirmar que não sobra referência.
  5) Validação: no preview do ADM, a troca entre Desempenho, Conselho, Auditoria e Configurações pelas abas do topo e pelo endereço continua funcionando, e o aviso de ano ilegível continua aparecendo. Feche com `npm run verify`.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O ponto central se confirma. A classe `platform-shell--v2` é fixa no App (App.tsx:493), e o adm-preview usa o mesmo App. A regra styles.css:803-806 esconde `.gradebook-area-tabs`, então o tablist, o teclado e os refs só rodam em jsdom. A lista de testes a ajustar estava incompleta: também quebram performance-dashboard-v5-ui.test.ts:44 ('gradebook-area-tabs max-w-full overflow-x-auto'), wave-17-final-integration.test.ts:44 ('aria-selected={selected}') e f9-shell-security-hardening.test.ts:76 e :84 ("activeSurface !== 'importacao'" e 'overflow-x-auto'). A questão de acessibilidade também foi corrigida: o nome via aria-labelledby continua sendo calculado mesmo com o tab oculto. O defeito é semântico, um tabpanel sem tablist visível.

</details>

---

### ENX-212 · BAIXA · Exports sem consumidor externo e re-export usado só por teste nos módulos da plataforma

| Campo | Valor |
|---|---|
| Local | [`src/platform/groups-client-v1.ts:57-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/groups-client-v1.ts#L57-L79) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C42 |
| Outros locais | [`src/platform/back-closes-overlay-v1.ts:45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/back-closes-overlay-v1.ts#L45)<br>[`src/platform/navigation.tsx:82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L82)<br>[`src/platform/audit-pending-v1.ts:35-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L35-L37)<br>[`src/platform/gradebook-workspace-shell.tsx:22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L22)<br>[`tests/gradebook/settings/stale-chunk-recovery-v1.test.ts:3`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/settings/stale-chunk-recovery-v1.test.ts#L3)<br>[`tests/gradebook/audit-workspace-ui/audit-pending-badge-v1.test.ts:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/audit-workspace-ui/audit-pending-badge-v1.test.ts#L5) |

**Evidência**

`````ts
groups-client-v1.ts:10: export type GroupsCallV1 = DistributiveOmit<GroupsRequestV1, 'contractVersion'>;
groups-client-v1.ts:17: export type GroupsClientStateV1 = GroupsFailureStateV1 | 'session-ended';
groups-client-v1.ts:57: export const GROUPS_FAILURE_TEXT_V1: Record<GroupsClientStateV1, string> = {
back-closes-overlay-v1.ts:45: export const BACK_STEP_ATTRIBUTE_V1 = 'data-back-step';
navigation.tsx:82: export function importPendingLabelV1(
audit-pending-v1.ts:35: export function auditPendingSnapshotV1(): AuditPendingStateV1 {
gradebook-workspace-shell.tsx:22: export { shouldReloadFailedModuleV1 };
`````

**Problema**

Um grep no repositório confirma quatro exports desnecessários. (1) `GROUPS_FAILURE_TEXT_V1` (groups-client-v1.ts:57) só é lido por `failureTextV1` no mesmo arquivo (78-79). (2) `BACK_STEP_ATTRIBUTE_V1` (back-closes-overlay-v1.ts:45) só é usado no próprio arquivo (46, 78, 86, 251); o único consumidor externo do atributo, relational-performance-page-v2.tsx:909, escreve o literal `data-back-step`. (3) `importPendingLabelV1` (navigation.tsx:82) só é chamado na linha 224 do mesmo arquivo, sem teste. (4) `export { shouldReloadFailedModuleV1 };` (gradebook-workspace-shell.tsx:22) existe só para tests/gradebook/settings/stale-chunk-recovery-v1.test.ts:3. A função mora em src/shared/live-data/route-load-failure-v1.ts:17, e o teste de uma função pura acaba carregando o shell do Banco, com HeroUI, NotesImportPanel e as superfícies lazy. Esses exports ampliam a superfície pública e atrapalham a detecção de código morto (deadcode-unused.txt:206-210). Ficam fora do enxugamento: `GroupsCallV1` (linha 10) e `GroupsClientStateV1` (linha 17), que aparecem em assinaturas exportadas (requestGroupsV1, linha 31; GroupsClientErrorV1.state, linha 20). `auditPendingSnapshotV1` (audit-pending-v1.ts:35-37) é código usado só por teste (critério C2), mas funciona como ponto de teste simples.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/groups-client-v1.ts:57: `export const GROUPS_FAILURE_TEXT_V1` → `const GROUPS_FAILURE_TEXT_V1`. Manter `export` em `GroupsCallV1` (10) e `GroupsClientStateV1` (17), que tipam assinaturas públicas.
2) src/platform/back-closes-overlay-v1.ts:45: `export const BACK_STEP_ATTRIBUTE_V1` → `const BACK_STEP_ATTRIBUTE_V1`.
3) src/platform/navigation.tsx:82: `export function importPendingLabelV1(` → `function importPendingLabelV1(`.
4) src/platform/gradebook-workspace-shell.tsx:22: apagar `export { shouldReloadFailedModuleV1 };`; o import da linha 20 continua, usado na linha 179. Em tests/gradebook/settings/stale-chunk-recovery-v1.test.ts:3:
ANTES: import { shouldReloadFailedModuleV1 } from '../../../src/platform/gradebook-workspace-shell';
DEPOIS: import { shouldReloadFailedModuleV1 } from '../../../src/shared/live-data/route-load-failure-v1';
5) (Opcional) src/platform/audit-pending-v1.ts:35-37: apagar `auditPendingSnapshotV1` só se o teste tests/gradebook/audit-workspace-ui/audit-pending-badge-v1.test.ts for migrado para jsdom com `renderHook(() => useAuditPendingCountV1())`. A regra do ano passa a ser verificada pelo efeito na contagem: `publishAuditPendingV1(2091, 9)` com o ano 2090 escolhido não muda a contagem 5.
Validação: `npx tsc --noEmit`, `npm run lint`, stale-chunk-recovery-v1.test.ts e, se aplicar o passo 5, audit-pending-badge-v1.test.ts.

**Ganho**

Superfície pública menor e mais fácil de auditar, e o teste da recarga de módulo deixa de carregar o shell do Banco.

**Risco / cuidados da correção**

Nenhum em produção; só ajustes nos dois testes indicados.

<details><summary>Notas da verificação</summary>

Verificador: Os usos conferem, mas o escopo foi corrigido. `GroupsCallV1` restringe o genérico da função exportada `requestGroupsV1` (groups-client-v1.ts:31), e `GroupsClientStateV1` tipa o campo público da classe exportada `GroupsClientErrorV1` (linha 20). Os dois fazem parte da API pública do módulo, e tirar o `export` só esconde tipos de assinaturas visíveis, sem ganho; devem continuar exportados. `auditPendingSnapshotV1` é um ponto de teste de 3 linhas: removê-lo obriga a trocar um teste node por jsdom e perde a verificação direta do ano, então fica como opcional. Os ganhos claros são o re-export de `shouldReloadFailedModuleV1` (faz um teste de função pura carregar o shell do Banco), `BACK_STEP_ATTRIBUTE_V1`, `importPendingLabelV1` e `GROUPS_FAILURE_TEXT_V1`.

</details>

---

### ENX-213 · BAIXA · Validação de e-mail, aviso (NoticeV1) e normalização de texto duplicados nas telas de Acessos/Grupos

| Campo | Valor |
|---|---|
| Local | [`src/platform/groups-setting-v1.tsx:50-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/groups-setting-v1.tsx#L50-L93) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C42 |
| Outros locais | [`src/platform/access-grants-setting-v1.tsx:31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/access-grants-setting-v1.tsx#L31)<br>[`src/platform/group-rules-setting-v1.tsx:54-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/group-rules-setting-v1.tsx#L54-L82)<br>[`server/auth/access-grants-v1.ts:17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/access-grants-v1.ts#L17)<br>[`server/platform/groups/groups-http-v1.ts:74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L74)<br>[`src/platform/search-model.ts:24-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search-model.ts#L24-L29) |

**Evidência**

`````tsx
groups-setting-v1.tsx:50: const EMAIL_V1 = /^[^\s@]{1,64}@[^\s@]{1,255}$/u;
groups-setting-v1.tsx:51: const normalizedV1 = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/gu, '').toLowerCase();
groups-setting-v1.tsx:83-93: function NoticeV1({ notice }: Readonly<{ notice: Notice }>) { if (!notice) return null; return (<Alert status={notice.tone}>…<Alert.Title>{notice.text}</Alert.Title>…</Alert>); }

access-grants-setting-v1.tsx:31: const EMAIL_V1 = /^[^\s@]{1,64}@[^\s@]{1,255}$/u;
group-rules-setting-v1.tsx:72-82: function NoticeV1({ notice }: Readonly<{ notice: Notice }>) { … idêntico … }
server/auth/access-grants-v1.ts:17: export const ACCESS_EMAIL_PATTERN_V1 = /^[^\s@]{1,64}@[^\s@]{1,255}$/u;
server/platform/groups/groups-http-v1.ts:74:         .regex(/^[^\s@]{1,64}@[^\s@]{1,255}$/u),
src/platform/search-model.ts:24-29: export function normalizeSearch(value: string): string { return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR'); }
`````

**Problema**

A regra de e-mail aceito pelo Centro está escrita em quatro lugares, dois no cliente e dois no servidor, sem fonte comum em shared/. Se uma cópia mudar (ex.: aceitar '+'), o botão 'Salvar acesso' ou 'Adicionar' passa a habilitar ou bloquear entradas de forma diferente do que o servidor aceita. O componente NoticeV1 é idêntico em group-rules-setting-v1.tsx e groups-setting-v1.tsx, e normalizedV1 repete o que normalizeSearch (search-model.ts) já faz no mesmo diretório.

**Correção necessária (passo a passo, linha a linha)**

1) shared/platform-access-v1.ts: acrescentar `export const ACCOUNT_EMAIL_PATTERN_V1 = /^[^\s@]{1,64}@[^\s@]{1,255}$/u;`.
2) Trocar as cópias: access-grants-setting-v1.tsx:31 e groups-setting-v1.tsx:50 → `import { ACCOUNT_EMAIL_PATTERN_V1 as EMAIL_V1 } from '../../shared/platform-access-v1'`; server/auth/access-grants-v1.ts:17 → `export { ACCOUNT_EMAIL_PATTERN_V1 as ACCESS_EMAIL_PATTERN_V1 } from '../../shared/platform-access-v1'` (ou atualizar server/platform/access-http-v1.ts:9,130); server/platform/groups/groups-http-v1.ts:74 → `.regex(ACCOUNT_EMAIL_PATTERN_V1)`.
3) Extrair NoticeV1 e o tipo Notice para um arquivo pequeno (ex.: src/platform/settings-notice-v1.tsx com `type SettingsNoticeV1 = { tone: 'success' | 'warning' | 'danger'; text: string } | null`) e importar nos dois arquivos, apagando group-rules-setting-v1.tsx:54 e 72-82 e groups-setting-v1.tsx:53 e 83-93.
4) groups-setting-v1.tsx:51: apagar normalizedV1 e usar `normalizeSearch` de './search-model' nas linhas 341 e 344.
5) Rodar tests/admin-access-attack-1513.test.ts e os testes de grupos (grep -rl 'GroupsSettingV1\|groups-http-v1' tests).

**Ganho**

Uma única definição da regra de e-mail compartilhada entre cliente e servidor e cerca de 25 linhas duplicadas a menos.

**Risco / cuidados da correção**

Baixo; as expressões e o JSX são idênticos.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. A regex `/^[^\s@]{1,64}@[^\s@]{1,255}$/u` aparece em access-grants-setting-v1.tsx:31, groups-setting-v1.tsx:50, server/auth/access-grants-v1.ts:17 (consumida em server/platform/access-http-v1.ts:9,130) e server/platform/groups/groups-http-v1.ts:74. shared/platform-access-v1.ts já existe e já é importado pelo cliente e pelo servidor. NoticeV1 é idêntico em group-rules-setting-v1.tsx:72-82 e groups-setting-v1.tsx:83-93, com uniões de tom compatíveis. normalizedV1 (groups-setting-v1.tsx:51) repete normalizeSearch (search-model.ts:24-29); a diferença de `\p{Diacritic}` é irrelevante para filtrar nome ou e-mail. A correção é segura.

</details>

---

### ENX-214 · BAIXA · correlationId do estado de erro da plataforma nunca é preenchido; o chip 'Correlação' do App é inalcançável

| Campo | Valor |
|---|---|
| Local | [`src/platform/platform-data-v2.ts:7-10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/platform-data-v2.ts#L7-L10) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C42 |
| Outros locais | [`src/App.tsx:622-626`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L622-L626) |

**Evidência**

`````ts
7: export type PlatformLoadStateV2 =
8:   | { status: 'loading' }
9:   | { status: 'error'; message: string; correlationId?: string }
...
147:     publish({
148:       status: 'error',
149:       message: 'Sua autorização precisa ser verificada novamente. Entre novamente no Centro.',
...
200:       publish({
201:         status: 'error',
202:         message: 'Não foi possível carregar os módulos autorizados. Tente novamente.',

src/App.tsx:622-626:
                {loadState.correlationId && (
                  <Chip variant="soft" size="sm" className="font-mono">
                    Correlação: {loadState.correlationId}
                  </Chip>
                )}
`````

**Problema**

Os dois únicos publish de erro (linhas 147-150 e 200-203) nunca incluem correlationId, e não há outro produtor de PlatformLoadStateV2 (grep). O campo opcional da linha 9 e o bloco do App.tsx:622-626 são inalcançáveis. Isso sugere ao leitor do código que o erro de carregamento mostra um código de correlação, o que não acontece. A tela de erro de autenticação (App.tsx:273) tem seu próprio correlationId, vindo da URL, e não é afetada.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/platform-data-v2.ts:9: `| { status: 'error'; message: string; correlationId?: string }` → `| { status: 'error'; message: string }`.
2) src/App.tsx:622-626: apagar o bloco `{loadState.correlationId && (<Chip …>Correlação: …</Chip>)}`. Chip continua importado (usado em 154, 197, 250 e 289).
3) Rodar `npx tsc --noEmit` e tests/platform-data-v2.test.ts, tests/platform-data-resilience-v2.test.ts e tests/adm-shell-review-followups-v1.test.tsx.
Alternativa, se a correlação for desejada: ler o cabeçalho de correlação da resposta em read() (linha 114) e propagá-lo no ReadError até o publish de erro. Essa é uma decisão de produto; a remoção é o caminho mínimo.

**Ganho**

Remove um ramo morto e um campo de tipo enganoso.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Os únicos `publish` de erro em platform-data-v2.ts (147-150 e 200-203) nunca preenchem `correlationId`, e não há outro produtor de PlatformLoadStateV2 (`publish` só nas linhas 91, 147, 185 e 200). O bloco de App.tsx:622-626 é inalcançável. Os `correlationId` dos testes (platform-data-v2.test.ts, adm-shell-review-followups-v1.test.tsx etc.) pertencem ao snapshot, não ao estado de erro. `Chip` continua importado e usado no App (154, 197, 250, 289), e a tela de erro de autenticação (App.tsx:273) não é afetada.

</details>

---

### ENX-215 · BAIXA · Componente EmptyState e seu CSS não são usados em lugar nenhum

| Campo | Valor |
|---|---|
| Local | [`src/platform/presentation.tsx:7-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/presentation.tsx#L7-L31) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | C42 |
| Outros locais | [`src/styles.css:143-155`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L143-L155) |

**Evidência**

`````tsx
7: export function EmptyState({
8:   icon: Icon = Boxes,
...
19:       className="platform-empty-state flex flex-col items-center justify-center px-5 py-12 text-center"
...
21:       <div className="platform-icon">
...
24:       <Chip color="accent" variant="soft" size="sm" className="mt-5">
25:         Estado disponível
26:       </Chip>

src/styles.css:143-155: .platform-empty-state { min-height: 19rem; } .platform-icon { display: grid; ... }
`````

**Problema**

Um grep por `EmptyState\b` no repositório só encontra a definição; as outras ocorrências são a prop `renderEmptyState` das tabelas HeroUI. A análise estática (deadcode-unused.txt:211) também o lista como export sem nenhum import. As classes .platform-empty-state e .platform-icon só aparecem nesse componente. O componente ainda traz um chip 'Estado disponível' sem significado para o usuário.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/presentation.tsx: apagar as linhas 7-31 (EmptyState).
2) Linha 2: `import { Boxes, type LucideIcon } from 'lucide-react';` → remover a linha inteira, porque Boxes e LucideIcon só são usados ali. `Chip` e `Surface` continuam usados por PageHeader.
3) src/styles.css:143-155: apagar .platform-empty-state e .platform-icon (grep confirma que não há outro uso).
4) Os testes tests/production-release.test.ts:40 e tests/ui-hardening.test.ts:52/95 só leem o arquivo em busca de textos proibidos e continuam passando.
Validação: `npx tsc --noEmit` e os dois testes acima.

**Ganho**

Cerca de 40 linhas de TSX/CSS mortas a menos e um texto de interface sem função a menos.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Um grep em src, tests e shared só encontra a definição de `EmptyState` (presentation.tsx:7-31); as outras ocorrências são a prop `renderEmptyState` do HeroUI. deadcode-unused.txt:211 o lista sem import. As classes .platform-empty-state e .platform-icon (styles.css:143-155) não aparecem em nenhum outro TSX, CSS ou HTML do repositório. `Boxes` e `LucideIcon` só servem a esse componente; `Chip` e `Surface` continuam usados por PageHeader. O chip 'Estado disponível' também não tem função.

</details>

---

### ENX-216 · BAIXA · Categoria 'Configuração' e ícone 'configuration' da busca nunca são produzidos (ramo morto)

| Campo | Valor |
|---|---|
| Local | [`src/platform/search-model.ts:10-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search-model.ts#L10-L22) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C43 |
| Outros locais | [`src/platform/search.tsx:3`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search.tsx#L3)<br>[`src/platform/search.tsx:33-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search.tsx#L33-L38) |

**Evidência**

`````ts
search-model.ts:10-11 `export type SearchCategory = 'Área' | 'Seção' | 'Configuração';\nexport type SearchIconKind = 'route' | 'configuration';` e 21 `route?: PlatformRoute;`. buildSearchItems só gera `iconKind: 'route' as const` (44, 64, 82) e sempre define `route`. search.tsx:33-38 `if (item.iconKind === 'configuration') { Icon = Settings2; } else { Icon = routeIcons[item.route ?? 'banco-de-notas']; }`.
`````

**Problema**

Grep no repositório inteiro não encontra nenhum item de busca com iconKind 'configuration' ou categoria 'Configuração'. A rota 'configuracoes' já usa o ícone Settings2 via routeIcons (routes.ts:8). O ramo de search.tsx:34-35, o fallback `?? 'banco-de-notas'` e o campo `route` opcional são código morto e enfraquecem a tipagem.

**Correção necessária (passo a passo, linha a linha)**

1) search-model.ts:10 → `export type SearchCategory = 'Área' | 'Seção';`. Remover a linha 11 (SearchIconKind) e o campo `iconKind` (20). Linha 21: `route?: PlatformRoute;` → `route: PlatformRoute;`. Remover `iconKind: 'route' as const,` nas linhas 44, 64 e 82.
2) search.tsx:33-38 → `const Icon = routeIcons[item.route];`. Linha 3: tirar `Settings2` do import (`import { Search, X } from 'lucide-react';`).
3) Grep: 'iconKind' só aparece nesses dois arquivos, nenhum teste o usa. Validar com `npx tsc --noEmit` e `npx vitest run tests/platform-search.test.ts tests/student-portal/frontend-integration/admin-entry.test.tsx`.

**Ganho**

Menos código e tipagem mais precisa: o ícone fica sempre ligado à rota real do item.

**Risco / cuidados da correção**

Nenhum: os valores removidos nunca são produzidos.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Grep em src/, tests/ e shared/ mostra 'iconKind' só em search-model.ts (20, 44, 64, 82) e search.tsx:34. Todos os itens são gerados com `iconKind: 'route'` e `route` definido. A categoria 'Configuração' nunca é produzida. Settings2 só é usado em search.tsx:35, e a rota 'configuracoes' já tem esse ícone em routes.ts:8. routeIcons é `Record<PlatformRoute, LucideIcon>` (routes.ts:4), então `routeIcons[item.route]` com route obrigatório tipa corretamente. Os testes de busca (platform-search.test.ts e admin-entry.test.tsx:293-299) usam toMatchObject e ids e não dependem de iconKind. A remoção é segura.

</details>

---

### ENX-217 · BAIXA · Estilo do contador de pendências duplicado entre a coluna lateral e as abas de seção

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A duplicação continua: section-links-v1.css não é tocado e `.shell-side__count` mantém os mesmos valores. Mas a #1559 apaga 55 linhas de CSS do Conselho em styles.css, e a regra passa de 2016-2030 para 1961-1975 (o bloco recolhido vai para 1976). A correção é a mesma, só com as linhas novas.

| Campo | Valor |
|---|---|
| Local | [`src/platform/section-links-v1.css:7-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/section-links-v1.css#L7-L22) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | C43 |
| Outros locais | [`src/styles.css:2016-2030`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L2016-L2030) |

**Evidência**

`````css
section-links-v1.css:7 `/* Pending count beside a section name (the Auditoria): same badge as the side column. */` e 8-22 `.shell-sections__count { ... min-width: 1.35rem; height: 1.25rem; ... padding: 0 0.4rem; ... border-radius: 999px; background: #f59e0b; color: #451a03; ... font-weight: 700; font-variant-numeric: tabular-nums; ...}`. Em src/styles.css:2016-2030, `.shell-side__count { min-width: 1.35rem; height: 1.25rem; ... padding: 0 0.4rem; border-radius: 999px; background: #f59e0b; color: #451a03; ... font-variant-numeric: tabular-nums; font-weight: 700; ...}`.
`````

**Problema**

O comentário de section-links-v1.css:7 diz 'same badge as the side column', mas `.shell-sections__count` (linhas 8-22) copia com valores fixos o que `.shell-side__count` já define em src/styles.css:2016-2030: min-width 1.35rem, height 1.25rem, padding 0 0.4rem, border-radius 999px, background #f59e0b, color #451a03, font-weight 700 e font-variant-numeric tabular-nums. Mudar a cor ou o tamanho do selo, por exemplo para tokens de tema, exige editar dois arquivos, e as cópias já diferem em font-size (0.7rem contra 0.68rem) e line-height (1 contra 1.25rem).

**Correção necessária (passo a passo, linha a linha)**

1) src/styles.css:2016-2030 → separar o comum e o específico. DEPOIS: `.shell-side__count,\n.shell-sections__count {\n  min-width: 1.35rem;\n  height: 1.25rem;\n  padding: 0 0.4rem;\n  border-radius: 999px;\n  background: #f59e0b;\n  color: #451a03;\n  font-variant-numeric: tabular-nums;\n  font-weight: 700;\n  text-align: center;\n}\n.shell-side__count {\n  flex: none;\n  margin-left: auto;\n  font-size: 0.68rem;\n  line-height: 1.25rem;\n}`. A regra do modo recolhido (styles.css:2032 em diante) continua só para `.shell-side__count`.
2) src/platform/section-links-v1.css:7-22 → `.shell-sections__count {\n  display: inline-grid;\n  place-items: center;\n  margin-left: 0.4rem;\n  font-size: 0.7rem;\n  line-height: 1;\n}`. É obrigatório manter `font-size`, senão o selo herda o tamanho do texto da aba. Para unificar de vez, usar o mesmo tamanho (por exemplo 0.68rem) nos dois e movê-lo para o bloco comum.
3) As propriedades das duas regras não se sobrepõem, então a ordem de carga entre styles.css e section-links-v1.css não altera o resultado. Validar com `npm run build` e conferência visual da coluna lateral (normal e recolhida) e das abas Importação › Auditoria/Conciliação com pendências.

**Ganho**

Uma única definição visual do selo de pendências.

**Risco / cuidados da correção**

Baixo: só CSS. Requer conferência visual.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação é real: section-links-v1.css:8-22 e styles.css:2016-2030 repetem min-width, height, padding, raio, cores, peso e tabular-nums, e o próprio comentário (linha 7) declara que é o mesmo selo. A correção proposta, porém, introduz uma regressão visual. O passo 1 move para o seletor comum só as propriedades comuns, sem font-size, e o passo 2 deixa `.shell-sections__count` apenas com display, place-items, margin-left e line-height. O selo da aba perderia o `font-size: 0.7rem` e herdaria o tamanho do texto da aba, bem maior. O fix foi corrigido para manter o tamanho, ou unificá-lo de forma explícita. O ganho é pequeno e a severidade baixa se mantém.

</details>

---

### ENX-218 · BAIXA · Dois leitores periódicos quase idênticos na coluna lateral (saúde e Conciliação)

| Campo | Valor |
|---|---|
| Local | [`src/platform/sidebar-health-v1.ts:16-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/sidebar-health-v1.ts#L16-L83) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C43 |
| Outros locais | [`src/platform/reconciliation-pending-v1.ts:43-101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/reconciliation-pending-v1.ts#L43-L101)<br>[`src/platform/audit-pending-v1.ts:61-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L61-L102) |

**Evidência**

`````ts
sidebar-health-v1.ts:21-31 `let active: AbortController | undefined; let last = -Infinity; let stopped = false; const read = async () => { if (stopped || active || document.visibilityState === 'hidden' || Date.now() - last < SIDEBAR_HEALTH_EVERY_MS_V1) return;` e 65-82 (setInterval + visibilitychange + setTimeout inicial + cleanup). reconciliation-pending-v1.ts:51-99 tem a mesma estrutura linha a linha (`let stopped = false; let active...; const timer = setInterval(...); document.addEventListener('visibilitychange', visible); const first = setTimeout(...)`), com o mesmo comentário 'After the page itself has its data: the ... never competes with the first open.' (sidebar 72 / reconciliation 86). audit-pending-v1.ts:61-102 é uma terceira variante.
`````

**Problema**

useSidebarHealthV1 (sidebar-health-v1.ts:16-83) e useReconciliationPendingReaderV1 (reconciliation-pending-v1.ts:43-101), ambos chamados pela coluna lateral em navigation.tsx:215 e 221, repetem a mesma estrutura: `let stopped`, `let active: AbortController`, marca da última leitura, guarda por visibilidade e intervalo, setInterval de 5 min, ouvinte de visibilitychange, setTimeout inicial de 3 s e limpeza que aborta. O comentário 'After the page itself has its data…' se repete (sidebar:72 / reconciliation:86). As cópias já divergem: só a Conciliação relê ao trocar de área (intervalo de 30 s) e só ela tem o defeito da leitura abortada que consome a janela (achado 5). Na página Saúde, a bolinha lateral e a página leem o mesmo endpoint sem compartilhar o resultado, então a bolinha pode mostrar outro estado por até 5 min depois de um 'Atualizar'. A Auditoria (audit-pending-v1.ts:61-102) tem semântica própria e documentada (por ano, live-refresh, leitura a cada troca de área) e não deve ser forçada no mesmo molde. A única observação sobre ela é que relê a cada retorno de visibilidade sem intervalo mínimo (linha 91).

**Correção necessária (passo a passo, linha a linha)**

1) Em src/platform/sidebar-health-v1.ts (arquivo existente; os dois consumidores são da coluna lateral), exportar `export function useSideColumnReaderV1(read: (signal: AbortSignal) => Promise<void>, onFail: () => void, { enabled, visit = '', visitGapMs = Infinity }: { enabled: boolean; visit?: string; visitGapMs?: number }): void`. O corpo vem de reconciliation-pending-v1.ts:45-100: `last` em useRef, `setInterval(() => run(5*60_000), 5*60_000)`, visibilitychange com `run(5*60_000)` e primeiro `setTimeout(() => run(visitGapMs), last.current === -Infinity ? 3_000 : 0)`. Já deve incluir a correção do achado 5: guardar `previous = last.current` antes de marcar e restaurá-lo quando `controller.signal.aborted` ou `stopped`. Chamar `onFail()` só quando `!stopped`. Guardar `read` e `onFail` em refs (`const readRef = useRef(read); readRef.current = read;`) para que as deps do efeito sejam só `[enabled, visit, visitGapMs]`.
2) useSidebarHealthV1 (16-83) → manter o `useState`. Em `useEffect(() => { if (!enabled) setState(null); }, [enabled])`, chamar `useSideColumnReaderV1(async (signal) => { const snapshot = await healthDeadlineV1(async (s) => { …mesmo fetch e validação das linhas 38-53… }, 12_000, signal); setState(systemHealthStateV1(snapshot, Date.now())); }, () => setState(null), { enabled })`. Sem `visit`, o comportamento atual (não reler ao trocar de área) fica igual. Se o achado 0 for aplicado, o fetch passa a ser `postHealthV1(...)`, mas este item não depende dele.
3) useReconciliationPendingReaderV1 (43-101) → `const [client] = useState(...)`; `useEffect(() => { if (!enabled) publish(null); }, [enabled])`; `useSideColumnReaderV1(async (signal) => { const result = await client.request({ contractVersion: 1, academicYear: 2026, operation: 'pending-count' }, signal); publish(result.state === 'ready' && result.operation === 'pending-count' ? result.pending : null); }, () => publish(null), { enabled, visit, visitGapMs: 30_000 })`. Manter `academicYear: 2026` como está (trava do ano corrente, fora de escopo).
4) audit-pending-v1.ts: manter o leitor próprio. Opcional: limitar a releitura por visibilidade (linha 91) com um ref de 30 s, para não consultar os diagnósticos a cada retorno à aba, sem mudar a leitura por visita, por ano e por live-refresh.
5) Testes: tests/platform-navigation-v2.test.ts e tests/live-data/administrative-shell-839.test.tsx continuam verdes. Acrescentar um teste do hook com fake timers: primeira leitura aos 3 s; nenhuma segunda leitura por visibilidade antes de 5 min; trocar `visit` durante uma leitura pendente faz a nova instância ler de imediato. Validar com `npx vitest run tests/platform-navigation-v2.test.ts` e `npm run verify` no head final.

**Ganho**

Remove cerca de 80 linhas duplicadas, unifica o intervalo mínimo (a Auditoria deixa de gerar uma requisição a cada troca de aba) e concentra as correções num único lugar.

**Risco / cuidados da correção**

Baixo e médio: a Auditoria também publica por ano e escuta o live-refresh. O hook comum deve aceitar o `read` específico sem mudar essa semântica.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação é real entre sidebar-health-v1.ts:16-83 e reconciliation-pending-v1.ts:43-101: mesma estrutura de intervalo de 5 min, visibilitychange, primeira leitura atrasada, abort na limpeza e até o mesmo comentário (sidebar:72 / reconciliation:86). A justificativa principal, porém, está errada. O defeito da leitura abortada (achado 5) existe só na Conciliação. Na sidebar, `last` é local ao efeito (linha 22) e o efeito só reinicia com `enabled`. A Auditoria não tem intervalo mínimo nenhum. Não é verdade que cada correção precisaria ser repetida nas três. A Auditoria tem semântica própria e documentada (audit-pending-v1.ts:5-10): lê a cada troca de área, por ano (deps com current.year na linha 99) e com useLiveRefreshV1 (101). Forçá-la no mesmo hook com 5 min muda o comportamento pretendido. A correção original também depende do postHealthV1 do achado 0 e coloca um hook genérico em reconciliation-pending-v1.ts. O escopo foi reduzido aos dois leitores quase idênticos da coluna lateral, num arquivo existente.

</details>

---

### ENX-219 · BAIXA · Seções legadas 'birth' e 'publication' em StudentPortalSection só existem para um teste, e a descrição da área QR ainda anuncia 'Nascimento'

| Campo | Valor |
|---|---|
| Local | [`src/platform/student-portal-module.ts:15-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/student-portal-module.ts#L15-L52) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T8, C43 |
| Outros locais | [`tests/student-portal/ui/reconstruction-1101.test.tsx:63-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/reconstruction-1101.test.tsx#L63-L68)<br>[`src/platform/navigation.tsx:99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L99)<br>[`src/platform/search-model.ts:74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search-model.ts#L74)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:425`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L425) |

**Evidência**

`````ts
student-portal-module.ts:37-38:
  export type StudentPortalSection =
    (typeof studentPortalSections)[number]['id'] | 'birth' | 'publication';
:46-50:
  /** Birth dates live in the credentials area and the publication history in the audit. */
  export const studentPortalHref = (section: StudentPortalSection) => {
    let area: string = section;
    if (section === 'birth') area = 'credentials';
    else if (section === 'publication') area = 'audit';
Todos os chamadores (navigation.tsx:99, search-model.ts:74, student-portal-admin-page.tsx:425,545) passam `section.id` de studentPortalSections ou 'accounts'. portalSectionFromHash (39-45) nunca devolve 'birth' nem 'publication'. Só o teste reconstruction-1101.test.tsx:66-67 chama `studentPortalHref('birth')` e `studentPortalHref('publication')`.
Além disso, o ano de nascimento não fica mais em credentials: student-credentials-v1.test.ts:43-56 afirma que ali não há campo de nascimento, e customizations-ui-827.test.tsx:57 diz "Nascimento became a line (10/11/2026)".
`````

**Problema**

O tipo `StudentPortalSection` (37-38) inclui `'birth' | 'publication'`, e `studentPortalHref` (47-52) tem ramos para converter esses valores, mas nenhum chamador de produção os passa. navigation.tsx:99 e search-model.ts:74 usam `section.id` de `studentPortalSections`. student-portal-admin-page.tsx:425 passa 'accounts' e a linha 545 passa `next.id`. `portalSectionFromHash` nunca devolve esses valores. Só reconstruction-1101.test.tsx:66-67 chama `studentPortalHref('birth')` e `studentPortalHref('publication')`. O comentário da linha 46 ('Birth dates live in the credentials area') e a descrição da seção na linha 18 ('Nascimento, QR de acesso e PDF por turma.') estão desatualizados. Desde 10/11/2026 o nascimento é uma linha da ficha do aluno (accounts/record-birth-v1), e a área de QR não consulta nem mostra nascimento (class-qr-v1.tsx:15; student-credentials-v1.test.ts:43-56). A descrição desatualizada aparece para o operador na pesquisa global (search-model.ts:72) e entra no texto pesquisável (linha 79). Uma busca por 'nascimento' leva à área errada. Os redirecionamentos de links antigos em `portalSectionFromHash` (42-43) são compatibilidade intencional e não são código morto.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/student-portal-module.ts:
   - Linha 18. ANTES: `description: 'Nascimento, QR de acesso e PDF por turma.',`. DEPOIS: `description: 'QR de acesso e PDF por turma.',`.
   - Linhas 37-38. ANTES: `export type StudentPortalSection = (typeof studentPortalSections)[number]['id'] | 'birth' | 'publication';`. DEPOIS: `export type StudentPortalSection = (typeof studentPortalSections)[number]['id'];`.
   - Linhas 46-52. ANTES: o comentário e a função com `let area…`, `if (section === 'birth') …` e `else if (section === 'publication') …`. DEPOIS: `export const studentPortalHref = (section: StudentPortalSection) => '#/painel-do-aluno?area=' + section;`.
   - Linhas 42-43 (`portalSectionFromHash`): manter, porque preservam favoritos e links antigos. Se o responsável quiser, trocar o destino de `area=birth` de 'credentials' para 'accounts', onde a ficha mostra o nascimento. É decisão de produto, não limpeza.
2) tests/student-portal/ui/reconstruction-1101.test.tsx:63-68: apagar as linhas 66-67. Manter 64-65, que testam o redirecionamento de links antigos.
3) Chamadores: nenhum muda. navigation.tsx:99 e 120, search-model.ts:74 e student-portal-admin-page.tsx:98, 221, 289, 319, 425 e 545 já usam ids válidos. O tipo mais estreito faz o compilador apontar qualquer uso esquecido.
Validação: `npm run typecheck` e `npx vitest run tests/student-portal/ui/reconstruction-1101.test.tsx tests/platform-navigation-v2.test.ts tests/student-portal/frontend-integration/admin-entry.test.tsx tests/platform-settings-and-navigation-1287.test.tsx`.

**Ganho**

Remove um tipo e ramos mortos e um redirecionamento semanticamente errado, e o tipo da seção passa a refletir só as áreas reais.

**Risco / cuidados da correção**

Baixo: links antigos com area=birth passam a abrir a Visão geral em vez de Credenciais, que de todo modo não mostra mais nascimento.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C43** — Aliases 'birth'/'publication' em studentPortalHref e no tipo StudentPortalSection só são exercitados por testes ([`src/platform/student-portal-module.ts:37-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/student-portal-module.ts#L37-L52))

  Correção proposta por esse lote:

  1) student-portal-module.ts:37-38 → `export type StudentPortalSection = (typeof studentPortalSections)[number]['id'];`.
  2) Linhas 46-52 → `export const studentPortalHref = (section: StudentPortalSection) => '#/painel-do-aluno?area=' + section;` (remover também o comentário da linha 46 ou movê-lo para portalSectionFromHash).
  3) Manter as linhas 42-43 (compatibilidade com links antigos).
  4) tests/student-portal/ui/reconstruction-1101.test.tsx:66-67: remover as duas asserções de studentPortalHref('birth'/'publication') e manter as de portalSectionFromHash (64-65).
  5) Validar com `npx tsc --noEmit` e `npx vitest run tests/student-portal/ui/reconstruction-1101.test.tsx`.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Confirmado que os membros `'birth' | 'publication'` de `StudentPortalSection` (37-38) e os ramos de `studentPortalHref` (48-50) só são exercitados por reconstruction-1101.test.tsx:66-67. Todos os chamadores de produção (navigation.tsx:99, search-model.ts:74, student-portal-admin-page.tsx:425 e 545) passam ids reais. As linhas 42-43 de `portalSectionFromHash` não são código morto: redirecionam links antigos com `?area=birth|publication`, e o teste da linha 63 as descreve assim ('redirects the existing … routes'). Mudar o destino é decisão de produto. O achado deixou de fora um problema mais visível: a descrição da seção QR code na linha 18 ('Nascimento, QR de acesso e PDF por turma.') aparece na pesquisa global (search-model.ts:72 e 79), embora a área não mostre mais nascimento (class-qr-v1.tsx:15, student-credentials-v1.test.ts:43-56). Nenhum teste depende desse texto.

</details>

---

### ENX-220 · BAIXA · withStudentPortalModule repete no cliente o filtro que o servidor já aplica ao Painel do Aluno

| Campo | Valor |
|---|---|
| Local | [`src/platform/student-portal-module.ts:53-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/student-portal-module.ts#L53-L61) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C43 |
| Outros locais | [`src/App.tsx:39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L39)<br>[`src/App.tsx:335-338`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L335-L338)<br>[`server/platform/manifest.ts:23-24`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/manifest.ts#L23-L24)<br>[`server/platform/snapshot.ts:15-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/snapshot.ts#L15-L17) |

**Evidência**

`````ts
student-portal-module.ts:53-61 `export function withStudentPortalModule(modules, capabilities) { const existing = modules.filter((module) => module.route !== 'painel-do-aluno'); return capabilities.includes('area.painel-do-aluno') ? [...existing, studentPortalModule] : existing; }`. O servidor já inclui o módulo: server/platform/manifest.ts:23-24 `coreModules = z.array(coreModuleSchema).parse([ STUDENT_PORTAL_MODULE, ...` e snapshot.ts:15-17 `coreModules.filter((module) => module.capabilities.every((capability) => capabilities.includes(capability)))`, com capabilities da mesma sessão (functions/api/platform/bootstrap.ts:19-22). Uso: App.tsx:336.
`````

**Problema**

O snapshot de /api/platform/bootstrap já traz STUDENT_PORTAL_MODULE (capabilities ['area.painel-do-aluno']) se e somente se a sessão tem 'area.painel-do-aluno'. O cliente remove esse módulo e o recoloca a partir da mesma constante, conforme as capabilities de /api/me da mesma sessão. O resultado é idêntico. Diferente de withNotesAccessV1, que é necessário porque o manifest não tem o módulo de notas, este é um resto de quando o servidor ainda não listava o Painel. Ao contrário dos demais módulos, cria uma segunda fonte para decidir se a área aparece.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/student-portal-module.ts: remover as linhas 53-61 e, do import das linhas 1-5, os tipos `CoreModuleContract` e `PlatformCapability` (fica `import { STUDENT_PORTAL_MODULE } from '../../shared/platform-contract';`).
2) src/App.tsx:39: remover o import. App.tsx:335-338: `coreModules: withNotesAccessV1(withStudentPortalModule(loadState.snapshot.coreModules, identity.capabilities ?? []), identity.capabilities ?? [])` → `coreModules: withNotesAccessV1(loadState.snapshot.coreModules, identity.capabilities ?? [])`.
3) Testes: tests/student-portal/frontend-integration/admin-entry.test.tsx:11 e 286-288 → usar `const modules = [STUDENT_PORTAL_MODULE];` e, para o caso sem permissão, `buildPlatformSnapshot({ correlationId: 'x' }, [])` de server/platform/snapshot.ts. tests/platform-navigation-v2.test.ts:14 e 104 → `withNotesAccessV1([notesModule], ['area.importacao'])`.
4) Validar com `npx tsc --noEmit` e `npx vitest run tests/platform-navigation-v2.test.ts tests/student-portal/frontend-integration/admin-entry.test.tsx`. Smoke: uma conta sem 'area.painel-do-aluno' não vê a área.

**Ganho**

Uma única fonte (servidor) decide se o Painel do Aluno aparece, e somem uma função e uma composição no shell.

**Risco / cuidados da correção**

Baixo: o servidor aplica o mesmo filtro com a mesma sessão.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O servidor inclui STUDENT_PORTAL_MODULE em manifest.ts:23-24 e filtra pelas capabilities da sessão em snapshot.ts:15-17. /api/me usa o mesmo capabilitiesForSession (functions/[[path]].ts, em serveMeV1). O AdminShell é remontado quando as capabilities mudam (App.tsx:687), o que relê o snapshot (platform-data-v2.ts:217-236). withStudentPortalModule (student-portal-module.ts:53-61) só remove e recoloca o mesmo módulo com a mesma decisão. Diferente de withNotesAccessV1, o manifest já contém esse módulo. Efeito colateral inofensivo da remoção: o módulo passa a vir primeiro em coreModules, na ordem do servidor, e não mais por último. A navegação reordena por TOP_ORDER_V2 (navigation.tsx:135-138); na busca, o item 'core:student-portal.admin' sobe na lista para consultas como 'portal'. Os ajustes de teste citados (admin-entry.test.tsx:286-288 e platform-navigation-v2.test.ts:14,103-106) estão corretos.

</details>

---

### ENX-221 · BAIXA · Dupla ativação nas análises da Saúde: aba selecionada e, dentro dela, botão 'Ver …'

| Campo | Valor |
|---|---|
| Local | [`src/platform/system-health-analysis-v1.tsx:16-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-analysis-v1.tsx#L16-L40) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C43 |
| Outros locais | [`src/platform/system-health-capacity-panel-v1.tsx:168-195`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-capacity-panel-v1.tsx#L168-L195)<br>[`src/platform/system-health-history-panel-v1.tsx:269-296`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-history-panel-v1.tsx#L269-L296)<br>[`src/platform/system-health-signals-panel-v1.tsx:227-254`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-signals-panel-v1.tsx#L227-L254)<br>[`src/platform/system-health-on-demand-v1.tsx:128-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-on-demand-v1.tsx#L128-L153) |

**Evidência**

`````tsx
analysis:25 `const Panel = panels[selected - 1]!;` e 36 `<Panel key={selected} onDenied={onDenied} />`: só o painel da aba escolhida é montado e trocar de aba o desmonta. Mesmo assim, cada painel tem seu próprio estado de abertura: capacity:169-192 `const [open, setOpen] = useState(false); ... {open ? 'Fechar medição' : 'Ver banco e conexões'} ... {open ? (<Card.Content><CapacityReader .../>`; history:270-293; signals:228-252; on-demand:129-151 (usado por Resumo e Fornecedores).
`````

**Problema**

Só o painel da aba escolhida é montado (analysis:25 `const Panel = panels[selected - 1]!;` e 36 `<Panel key={selected} … />`), e trocar de aba já desmonta e cancela o anterior. Mesmo assim, cada um dos cinco painéis mantém seu próprio estado `open` e um botão de abrir/fechar (capacity:169-192, history:270-293, signals:228-252 e on-demand:129-151, este usado por Resumo e Fornecedores). Escolher uma aba já é a demanda explícita da pessoa, mas o conteúdo das abas 2 a 5 só aparece depois de um segundo clique ('Ver histórico', 'Ver ocorrências', 'Ver banco e conexões', 'Consultar fornecedores'). Nessas abas, a etapa extra não evita nenhuma leitura. O arranjo vem de quando os painéis ficavam empilhados na página (docs/observability/PORTAL_CAPACITY_1095.md:3). São cinco cópias do mesmo estado e do mesmo cabeçalho com botão, cerca de 12 linhas cada.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/system-health-analysis-v1.tsx:16-40: acrescentar `const [open, setOpen] = useState(false);`. Com `!open`, renderizar só `<Button size="sm" variant="secondary" onPress={() => setOpen(true)}>Ver análises</Button>` (importar Button de '@heroui/react'). Com `open`, renderizar o ClassTabsV1 atual, que monta o painel da aba 1 já lendo. Opcionalmente, um 'Fechar análises' que volta a `open=false` e desmonta o painel, cancelando a leitura pendente como hoje. Não usar `selectedId` null: sem `allLabel`, ClassTabsV1 controlaria `selectedKey='all'` inexistente (class-tabs-v1.tsx:21,25), e o react-stately não escolhe uma aba padrão quando selectedKey não é nulo.
2) Remover o estado de abertura de cada painel e renderizar o leitor sempre: system-health-history-panel-v1.tsx:269-296 (remover `open`/`setOpen` e o Button das linhas 276-283; manter Card.Title, Card.Description e `<Card.Content className="p-0"><HistoryReader onDenied={onDenied} /></Card.Content>`); system-health-signals-panel-v1.tsx:227-254 (idem, com SignalReader); system-health-capacity-panel-v1.tsx:168-195 (idem, com CapacityReader); system-health-on-demand-v1.tsx:128-153 (idem, com Reader). Remover `openLabel` do tipo Props (linha 12) e dos chamadores system-health-review-panel-v1.tsx:131 e system-health-providers-panel-v1.tsx:24. Button e useState continuam importados, porque os leitores os usam.
3) Testes: substituir os cliques em 'Ver histórico', 'Ver ocorrências', 'Ver banco e conexões', 'Ver resumo', 'Consultar fornecedores' e 'Fechar …' por render direto do painel, que lê ao montar, em tests/observability/system-health-history-pagination-v1.test.tsx, system-health-history-ui-v1.test.tsx, portal-signals-ui-v1.test.tsx, portal-capacity-ui-v1.test.tsx e health-consolidated-ui-v1.test.tsx. Nos testes da página, clicar em 'Ver análises' e selecionar a aba. O caso 'cancels on close…' (portal-capacity-ui-v1.test.tsx:107-121) vira 'cancela ao desmontar' (`view.unmount()`). Validar com `npx vitest run tests/observability/portal-capacity-ui-v1.test.tsx` e `npm run verify` no head final. Resultado: as leituras continuam só sob demanda (um clique abre as análises), o clique extra por aba desaparece e saem cerca de 50 linhas de estado e botões repetidos.

**Ganho**

Um clique a menos por consulta e cerca de 60 linhas a menos (estado e botões repetidos), sem aumentar as leituras.

**Risco / cuidados da correção**

Médio e baixo: muda um fluxo de uso que os testes descrevem. Exige decidir o comportamento da aba inicial.

<details><summary>Notas da verificação</summary>

Verificador: A dupla ativação existe. SystemHealthAnalysisV1 monta só o painel da aba escolhida (linhas 25 e 36), e cada painel exige mais um clique ('Ver histórico' em history:276-283, 'Ver ocorrências' em signals:234-241, 'Ver banco e conexões' em capacity:175-182, e o openLabel do on-demand em 135-142, usado por resumo e fornecedores). Isso vem de quando os painéis eram empilhados (docs/observability/PORTAL_CAPACITY_1095.md:3). A correção proposta tem uma falha técnica. Com `useState<number | null>(null)` e sem `allLabel`, ClassTabsV1 controla `selectedKey='all'` (class-tabs-v1.tsx:21,25), uma chave que não existe na lista. O react-stately não corrige isso, porque só escolhe uma aba padrão quando `props.selectedKey == null` (useTabListState.js). Ficariam um tablist sem aba selecionada, um Tabs.Panel com id 'all' sem aba correspondente e a chave de foco apontando para um item inexistente, um problema de acessibilidade e de teclado. A alternativa 'manter o botão só na aba 1' exige uma prop extra por painel. A forma mais simples que preserva a leitura sob demanda é um único estado de abertura no nível das análises, no lugar dos cinco.

</details>

---

### ENX-222 · BAIXA · Prop `intervalMs` e o contexto LiveRefreshIntervalV1 de LiveRefreshScopeV1 são usados só por testes

| Campo | Valor |
|---|---|
| Local | [`src/shared/live-data/live-refresh-scope-v1.ts:3-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-scope-v1.ts#L3-L38) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C44 |
| Outros locais | [`src/shared/live-data/use-live-refresh-v1.ts:9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/use-live-refresh-v1.ts#L9)<br>[`src/shared/live-data/use-live-refresh-v1.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/use-live-refresh-v1.ts#L30)<br>[`src/shared/live-data/use-live-refresh-v1.ts:43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/use-live-refresh-v1.ts#L43)<br>[`tests/live-data/draft-and-cadence-839.test.tsx:107-135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/draft-and-cadence-839.test.tsx#L107-L135) |

**Evidência**

`````ts
live-refresh-scope-v1.ts:4 `const LiveRefreshIntervalV1 = createContext<number | undefined>(undefined);`
:12-16 prop `readonly intervalMs?: number;`
:20-28 `const parentInterval = useContext(LiveRefreshIntervalV1); ... createElement(LiveRefreshIntervalV1.Provider, { value: intervalMs ?? parentInterval }, children)`
:36-38 useLiveRefreshIntervalV1
use-live-refresh-v1.ts:30 `const scopeInterval = useLiveRefreshIntervalV1();` e :43 `const interval = options.intervalMs ?? scopeInterval;`
Nenhum uso de `<LiveRefreshScopeV1 ... intervalMs=` em src/: os 7 usos passam só `active`. Só tests/live-data/draft-and-cadence-839.test.tsx:111,126 passam intervalMs.
`````

**Problema**

É um provider de contexto aninhado e um hook que existem só para os testes. Em produção o valor é sempre undefined. Cada LiveRefreshScopeV1 cria dois providers em vez de um, e use-live-refresh carrega uma dependência sem efeito.

**Correção necessária (passo a passo, linha a linha)**

1) live-refresh-scope-v1.ts: remova as linhas 4, 12-16 (prop intervalMs), 20, 24-28 (troque por `createElement(LiveRefreshActivityV1.Provider, { value: parentActive && active }, children)`) e 36-38.
2) use-live-refresh-v1.ts: remova `useLiveRefreshIntervalV1` do import (linha 9) e a linha 30. Linha 43: `const interval = options.intervalMs;`.
3) tests/live-data/draft-and-cadence-839.test.tsx:107-135: reescreva os casos passando o intervalo pelo próprio leitor (`<Reader read={inherited} intervalMs={120_000} />`), ou remova o caso 'override an inherited fallback', que testa só a herança removida.
Use Grep por `useLiveRefreshIntervalV1|LiveRefreshIntervalV1|intervalMs=` para confirmar que não sobra referência.

**Ganho**

Um contexto e um provider a menos por escopo, e menos API sem uso.

**Risco / cuidados da correção**

Nulo em produção. Só os testes mudam.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Os 7 usos de LiveRefreshScopeV1 em src (gradebook-workspace-shell.tsx:399; student-portal-admin-page.tsx:464 e 512; policy-layout-v1.tsx:235 e 244; student-sessions-v1.tsx:426; account-detail-v1.tsx:572) passam só `active`. useLiveRefreshIntervalV1 e LiveRefreshIntervalV1 têm como único consumidor use-live-refresh-v1.ts:9, 30 e 43. Apenas tests/live-data/draft-and-cadence-839.test.tsx:111 e 126 passam intervalMs ao escopo. O intervalMs próprio de useLiveRefreshV1 (opção do hook) continua sendo usado por consumidores reais, como se vê em live-consumer-inventory-970.test.ts:61-66, e não é afetado pela remoção. A severidade baixa e o risco nulo em produção procedem.

</details>

---

### ENX-223 · BAIXA · Campos `requested` e `settledAt` do agendador são gravados e nunca lidos

| Campo | Valor |
|---|---|
| Local | [`src/shared/live-data/live-refresh-v1.ts:10-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-v1.ts#L10-L216) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C44 |

**Evidência**

`````ts
live-refresh-v1.ts:18-19 `settledAt: number; requested: boolean;`
:65 `entry.requested = true;` · :100 `entry.requested = false;` · :208 `requested: false,` (nenhuma leitura)
:118 `entry.settledAt = Date.now();` (nunca lido depois) · :207 `settledAt: Date.now(),` · :216 `entry.nextAt = nextCadenceAt(entry, entry.settledAt);` (única leitura, na criação)
`````

**Problema**

O estado interno do agendador carrega dois campos mortos. `requested` é ligado e desligado e não influencia nenhuma decisão. `settledAt` só é lido na criação, onde Date.now() bastaria, e as gravações posteriores não têm efeito. Isso induz o leitor a procurar uma lógica que não existe.

**Correção necessária (passo a passo, linha a linha)**

live-refresh-v1.ts: remova `settledAt` e `requested` da interface (linhas 18-19), as linhas 65, 100, 118, 207 e 208, e troque a 216 por `entry.nextAt = nextCadenceAt(entry, Date.now());`. Rode tests/live-data/live-refresh-v1.test.ts e live-cost-v1.test.ts.

**Ganho**

Menos estado para entender num módulo sensível a corrida.

**Risco / cuidados da correção**

Nulo. Os campos não são exportados nem lidos.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado pelo Grep. `requested` é gravado nas linhas 65, 100 e 208 de live-refresh-v1.ts e nunca é lido. `settledAt` é gravado nas linhas 118 e 207 e lido só na linha 216, na criação, onde Date.now() equivale. A interface Subscription não é exportada, e nenhum teste referencia os campos (Grep em tests/live-data). A remoção é segura, e a severidade baixa é adequada.

</details>

---

### ENX-224 · BAIXA · Banco de notas tem dois boundaries de erro aninhados com comportamentos opostos; o AreaErrorBoundaryV1 externo nunca atua e seu comentário contradiz o interno

| Campo | Valor |
|---|---|
| Local | [`src/shared/ui/area-error-boundary-v1.tsx:18-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/area-error-boundary-v1.tsx#L18-L48) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C44 |
| Outros locais | [`src/platform/pages.tsx:315-317`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L315-L317)<br>[`src/platform/notes-page.tsx:21-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/notes-page.tsx#L21-L81)<br>[`src/platform/gradebook-workspace-shell.tsx:177-183`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L177-L183)<br>[`docs/gradebook/INCIDENT_READ_RESILIENCE_20260917.md:16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/INCIDENT_READ_RESILIENCE_20260917.md#L16) |

**Evidência**

`````tsx
area-error-boundary-v1.tsx:18-22 'A missing file reloads the page once by itself, as the Banco de notas does.'
pages.tsx:315-317
        <AreaErrorBoundaryV1 key="banco-de-notas" label="Banco de notas">
          <NotesPage />
        </AreaErrorBoundaryV1>
notes-page.tsx:79-81 `export function NotesPage() { return (<GradebookRouteBoundary> <Suspense ...>` e :21-77 GradebookRouteBoundary, com o mesmo título 'Banco de notas indisponível' e o texto 'Código: {moduleFailure ? 'BN-CARGA' : 'BN-TELA'}. A página não será recarregada automaticamente.'
gradebook-workspace-shell.tsx:177-183 (GradebookSurfaceBoundary) recarrega SEM checar allowDraftNavigationV1: `if (shouldReloadFailedModuleV1(error, window.history, Date.now())) window.location.reload();`
`````

**Problema**

Há três boundaries para o mesmo tipo de falha no Banco. O GradebookRouteBoundary interno captura todos os erros de NotesPage, então o AreaErrorBoundaryV1 externo de pages.tsx:315 nunca é acionado. É uma camada sem efeito, e o comentário dela afirma o oposto do que o Banco faz: o boundary interno não recarrega, por decisão registrada em docs/gradebook/INCIDENT_READ_RESILIENCE_20260917.md:16. Já as superfícies internas recarregam, e sem consultar o guard de rascunho, ao contrário do AreaErrorBoundaryV1. O boundary interno ainda exibe textos técnicos que a regra #846 desaconselha ('Isso, por si só, não confirma uma falha no banco de dados.', 'A página não será recarregada automaticamente.').

**Correção necessária (passo a passo, linha a linha)**

Escolha um comportamento único. Mínimo coerente com a decisão documentada:
1) src/platform/pages.tsx:315-317 → renderize `<NotesPage />` diretamente (sem o AreaErrorBoundaryV1 redundante), ou faça o inverso: remova GradebookRouteBoundary (notes-page.tsx:21-77 e o wrapper nas linhas 79-81) e deixe o AreaErrorBoundaryV1 como único boundary da rota, com recarga única protegida pelo guard.
2) src/shared/ui/area-error-boundary-v1.tsx:18-22: corrija o comentário (remova 'as the Banco de notas does') e junte os dois JSDoc consecutivos (linhas 18-23).
3) src/platform/gradebook-workspace-shell.tsx:179 → `if (allowDraftNavigationV1() && shouldReloadFailedModuleV1(...))`, igual ao AreaErrorBoundaryV1:43.
4) Se a opção for remover GradebookRouteBoundary, atualize tests/live-data/notes-route-resilience-839.test.tsx (linhas 30-50, que procuram BN-CARGA/BN-TELA) e tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts, e registre a mudança de decisão na issue/DECISIONS.
Validação: tests/area-error-boundary-v1.test.tsx e notes-route-resilience-839.

**Ganho**

Uma camada a menos, comportamento previsível após deploy e nenhum comentário contraditório. O guard de rascunho passa a ser respeitado também nas superfícies internas.

**Risco / cuidados da correção**

Baixo para a opção 1, que só remove a camada inerte. A opção de remover o boundary interno muda uma decisão documentada e exige registro.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. NotesPage é importado estaticamente (pages.tsx:17) e já envolve todo o conteúdo em GradebookRouteBoundary (notes-page.tsx:79-101). Por isso o AreaErrorBoundaryV1 de pages.tsx:315-317 só atuaria se a renderização do próprio fallback do boundary interno falhasse, o que é na prática inerte. O boundary interno não recarrega, por decisão registrada em docs/gradebook/INCIDENT_READ_RESILIENCE_20260917.md:16. GradebookSurfaceBoundary (gradebook-workspace-shell.tsx:177-183) recarrega sem consultar allowDraftNavigationV1. Uma ressalva: o comentário 'as the Banco de notas does' é verdadeiro para as superfícies internas e falso para a rota, então é ambíguo mais do que totalmente contraditório. Isso não muda a correção. A opção 1 não quebra testes. O teste F9 (tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts:88-99) exige apenas que GradebookRouteBoundary e GradebookSurfaceBoundary continuem existindo com seus textos de isolamento.

</details>

---

### ENX-225 · BAIXA · Exports sem consumidor externo: pushStepV1 e LAST_ADDRESS_KEY_V1

| Campo | Valor |
|---|---|
| Local | [`src/shared/ui/history-step-v1.ts:73-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/history-step-v1.ts#L73-L81) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C44 |
| Outros locais | [`src/shared/ui/session-view-v1.ts:20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/session-view-v1.ts#L20) |

**Evidência**

`````ts
history-step-v1.ts:73 `export function pushStepV1(entry: Record<string, unknown>): boolean {` é usado só na linha 142 do mesmo arquivo.
session-view-v1.ts:20 `export const LAST_ADDRESS_KEY_V1 = 'platform-address';` é usado só nas linhas 86, 147 e 161 do mesmo arquivo.
O Grep no repositório (src, tests) não encontra importação de nenhum dos dois.
`````

**Problema**

Esses exports ampliam a superfície pública dos módulos de navegação sem nenhum consumidor. pushStepV1 em especial convida a empilhar entradas de histórico por fora de useHistoryStepV1/addEntryV1, que são as regras de ativação contra o 'pulo' do Chrome no Android.

**Correção necessária (passo a passo, linha a linha)**

history-step-v1.ts:73 → `function pushStepV1(...)` (sem export). session-view-v1.ts:20 → `const LAST_ADDRESS_KEY_V1 = 'platform-address';`. Rode `npm run typecheck` para confirmar que não há importador.

**Ganho**

API menor e mais segura nos módulos de navegação.

**Risco / cuidados da correção**

Nulo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. pushStepV1 (history-step-v1.ts:73) é usado só na linha 142 do mesmo arquivo, e LAST_ADDRESS_KEY_V1 (session-view-v1.ts:20) só nas linhas 86, 147 e 161. O Grep em src e tests não encontra importação de nenhum dos dois, e a análise estática (deadcode-unused.txt, linhas 214 e 529) marca ambos como 'usado no próprio arquivo'. Retirar o `export` não afeta chamadores. A severidade baixa e o risco nulo procedem.

</details>

---

### ENX-226 · BAIXA · Código morto e duplicado em preview-fetch-v1: rota /api/me inalcançável, export sem uso, tipo e comentário repetidos, ramo null impossível

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A correção continua toda em preview-fetch-v1.tsx, que a #1559 não toca. A rota '/api/me' de main.tsx ainda responde primeiro, então o bloco das linhas 262-268 continua inalcançável. Só as referências de src/adm-preview/main.tsx mudam, por 2 imports novos e o gradebookV1 reescrito: 19-27→21-29, 104→125, 228→255, 236-237→263-264.

| Campo | Valor |
|---|---|
| Local | [`src/student-portal-admin-preview/preview-fetch-v1.tsx:262-268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal-admin-preview/preview-fetch-v1.tsx#L262-L268) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | C45 |
| Outros locais | [`src/adm-preview/main.tsx:19-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/main.tsx#L19-L27)<br>[`src/adm-preview/main.tsx:104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/main.tsx#L104)<br>[`src/adm-preview/main.tsx:228`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/main.tsx#L228)<br>[`src/adm-preview/main.tsx:236-237`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/main.tsx#L236-L237) |

**Evidência**

`````tsx
preview-fetch-v1.tsx:262-268:
  if (path === '/api/me')
    return opJsonV1({ authenticated: true, identityKey: 'preview-sintetico-admin', ... capabilities: [...] });
O único consumidor de previewFetch é src/adm-preview/main.tsx. A linha 228 responde '/api/me' antes (if (path === '/api/me') return json(identity);), e as linhas 104 e 237 só repassam '/api/gradebook/operational-workspace' e caminhos que começam com '/api/student-portal/' ou '/api/student-photos/'.
preview-fetch-v1.tsx:114: export const localStudents = syntheticView ... (o Grep não encontra uso fora do arquivo).
:293 e :436: o mesmo doc-comment '/** The admin commands: accepted, refused or simulated as the panel would see them. */'
:294-300: type PreviewCommandV1 = { operation: string; accountId?: string; accountIds?: string[]; mode?: ...; expectedVersion?: number };
:438-444: o mesmo tipo reescrito inline: JSON.parse(...) as { operation: string; accountId?: string; accountIds?: string[]; mode?: ...; expectedVersion?: number };
:789-791: calendar: previewCalendar.version ? { academicYear: 2026, version: previewCalendar.version, days: previewCalendar.days } : null,  (version começa em 1 na linha 106 e só incrementa na linha 334)
`````

**Problema**

O mock do preview do Centro (usado só por npm run dev:admin-preview) acumula resíduos que confundem quem o mantém. (a) A resposta '/api/me' de previewPlatformFetchV1 (linhas 262-268) nunca é usada. O único consumidor, src/adm-preview/main.tsx, responde '/api/me' antes, na linha 228, com a identidade das linhas 21-28 (todas as PLATFORM_CAPABILITIES), e só repassa a previewFetch '/api/gradebook/operational-workspace' (linha 104) e caminhos '/api/student-portal/' ou '/api/student-photos/' (linhas 236-237). A lista de três capacidades das linhas 262-268 está desatualizada, e quem a editar não verá efeito. (b) `localStudents` (linha 114), que carrega o arquivo local opcional ./local-data.json (ignorado pelo git, .gitignore:17), é exportado sem consumidor externo, o que expõe sem necessidade fora do módulo a lista local com dados pessoais. (c) O tipo PreviewCommandV1 (linhas 294-300) é reescrito inline em previewCommandV1 (linhas 438-444), e o mesmo comentário aparece nas linhas 293 e 436. Se o comando ganhar um campo, as duas cópias podem divergir. (d) O ramo `: null` do calendário (linhas 789-791) nunca executa, porque previewCalendar.version começa em 1 (linha 106) e só é incrementado (linha 334).

**Correção necessária (passo a passo, linha a linha)**

1) preview-fetch-v1.tsx:262-268: remova o bloco `if (path === '/api/me') return opJsonV1({ authenticated: true, identityKey: 'preview-sintetico-admin', ... });`. previewPlatformFetchV1 continua chamada só em previewFetch (linha 894) e passa a tratar apenas '/api/gradebook/operational-workspace'. Ajuste o comentário da linha 260: ANTES `/** The signed-in reader and the class search of the shell. */` → DEPOIS `/** The class search of the shell. */`.
2) Linha 114: ANTES `export const localStudents = syntheticView` → DEPOIS `const localStudents = syntheticView`. Os usos internos (linhas 120, 125, 193, 196, 506 e 507) não mudam, e o Grep não acha importadores.
3) Linhas 436-444: apague o comentário duplicado da linha 436 (o da linha 293 permanece) e troque o tipo inline:
   ANTES:  const command = JSON.parse(scalarTextV1(init.body)) as { operation: string; accountId?: string; accountIds?: string[]; mode?: 'qr-only' | 'qr-name' | 'qr-name-class'; expectedVersion?: number; };
   DEPOIS: const command = JSON.parse(scalarTextV1(init.body)) as PreviewCommandV1;
   Os usos de PreviewCommandV1 nas linhas 303, 328, 343 e 357 não mudam.
4) Linhas 789-791:
   ANTES:  calendar: previewCalendar.version ? { academicYear: 2026, version: previewCalendar.version, days: previewCalendar.days } : null,
   DEPOIS: calendar: { academicYear: 2026, version: previewCalendar.version, days: previewCalendar.days },
5) Nenhum teste importa este arquivo (Grep em tests/ vazio), e o único importador é src/adm-preview/main.tsx:6-9 (previewFetch e previewReconciliationV1, sem mudança).
6) Validação: npm run typecheck e npm run lint. Em npm run dev:admin-preview, abra #/painel-do-aluno e confira que a busca de turmas, o calendário escolar (leitura e gravação com conflito de versão), a impressão de QR e 'Encerrar conta' se comportam como hoje.

**Ganho**

Cerca de 15 linhas a menos num mock de 929 linhas, um único tipo de comando e nenhuma resposta fantasma que pareça controlar a identidade do preview.

**Risco / cuidados da correção**

Muito baixo: arquivo usado só no preview local (npm run dev:admin-preview); não entra em build publicado.

<details><summary>Notas da verificação</summary>

Verificador: Todas as quatro partes procedem. (a) previewFetch só é chamado em src/adm-preview/main.tsx:104 (somente '/api/gradebook/operational-workspace') e 237 (somente caminhos '/api/student-portal/' e '/api/student-photos/'). Antes disso, answerV1 responde '/api/me' na linha 228, então o ramo das linhas 262-268 de preview-fetch-v1.tsx é inalcançável. (b) O Grep não encontra uso de `localStudents` fora do arquivo (usos internos nas linhas 120, 125, 193, 196, 506 e 507). (c) O tipo e o comentário estão duplicados nas linhas 293-300 e 436-444. (d) previewCalendar.version começa em 1 (linha 106) e só incrementa (linha 334), então o `: null` das linhas 789-791 nunca executa. Nenhum teste importa o arquivo. O ajuste é só de texto: o problema original tinha a expressão truncada "`localStorage`-like `localStudents`", que não descreve nada real. O módulo não usa localStorage: lê um JSON local ignorado pelo git (.gitignore:17). Reescrevi o problema sem esse trecho.

</details>

---

### ENX-227 · BAIXA · Regra do percentual de frequência (arredondado a 1 casa) reescrita na demonstração em vez de vir de um único núcleo

| Campo | Valor |
|---|---|
| Local | [`src/student-portal/demo-data-v3.ts:189-214`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L189-L214) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C44 |
| Outros locais | [`server/attendance/service-v2.ts:388-392`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L388-L392)<br>[`shared/attendance-contracts/frequency-v2.ts:716-760`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L716-L760) |

**Evidência**

`````ts
demo-data-v3.ts:204-207
      percentage:
        reliable && count.lessons
          ? Math.round(((count.lessons - count.absences) / count.lessons) * 1000) / 10
          : null,
server/attendance/service-v2.ts:388-391
    percentage:
      count.reliable && count.lessons
        ? Math.round(((count.lessons - count.absences) / count.lessons) * 1000) / 10
        : null,
A cobertura também diverge: na demo (linhas 194-196) é `unavailable` quando não há marcas; no servidor (linha 392) é `count.reliable ? 'reliable' : 'incomplete'` sempre que há dias.
`````

**Problema**

AGENTS.md exige que 'Uma regra acadêmica existe em um único núcleo'. A fórmula do percentual de presença está copiada literalmente na demonstração pública e no serviço real. Se a regra de arredondamento ou de denominador mudar no servidor, a demonstração passa a mostrar um percentual diferente do Portal real sem nenhum teste acusar. O mesmo vale para a regra de cobertura, que já diverge.

**Correção necessária (passo a passo, linha a linha)**

1) shared/attendance-contracts/frequency-v2.ts, logo após frequencyCountV2 (linha ~740):
```ts
export function frequencyPercentageV2(count: Pick<FrequencyCountV2, 'reliable' | 'lessons' | 'absences'>): number | null {
  return count.reliable && count.lessons
    ? Math.round(((count.lessons - count.absences) / count.lessons) * 1000) / 10
    : null;
}
```
(FrequencyCountV2 é um type local na linha 716; mantenha-o local ou exporte-o.)
2) server/attendance/service-v2.ts:388-391 → `percentage: frequencyPercentageV2(count),`.
3) src/student-portal/demo-data-v3.ts:204-207 → `percentage: reliable ? frequencyPercentageV2(count) : null,` (mantenha o `days.length > 0` que entra em `reliable`). Avalie também alinhar a cobertura (linhas 194-196) à regra do servidor.
4) Testes: tests/attendance (os que cobrem o summary v2) e um teste unitário para frequencyPercentageV2 (0 aulas → null; 10 aulas e 1 falta → 90).
Como é uma função nova em contrato compartilhado, sem mudar o formato da resposta, registre na issue do lote.

**Ganho**

Uma única fonte para o percentual exibido ao aluno, e a demonstração pública acompanha automaticamente a regra real.

**Risco / cuidados da correção**

Baixo. A saída fica idêntica e apenas elimina a cópia. Verifique se a política de contratos exige issue própria para um helper novo em shared/attendance-contracts.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. A fórmula está copiada literalmente em src/student-portal/demo-data-v3.ts:204-207 e server/attendance/service-v2.ts:388-391. É a única duplicação no repositório: o cliente do Portal só valida `percentage` (client-v2.ts:95). A cobertura de fato diverge: a demo usa 'unavailable' quando não há marcas (linhas 194-196), e o servidor usa 'incomplete' quando há dias e a contagem não é confiável (linha 392). frequencyCountV2 e o tipo local FrequencyCountV2 estão em shared/attendance-contracts/frequency-v2.ts:716-759, o que permite pôr o helper ao lado. O impacto fica restrito à demonstração pública, e a severidade baixa é justa. O risco de política de contrato está registrado em fix_risk.

</details>

---

### ENX-228 · BAIXA · Demonstração reimplementa duas vezes o helper `later` (espera + abort) e não remove o listener de abort

| Campo | Valor |
|---|---|
| Local | [`src/student-portal/demo-data-v3.ts:274-478`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L274-L478) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C44 |
| Outros locais | [`src/student-portal/portal-demo-app-v1.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/portal-demo-app-v1.tsx) |

**Evidência**

`````ts
demo-data-v3.ts:275-282
const later = <T>(value: () => T, signal: AbortSignal) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => resolve(value()), 250);
    signal.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason); });
  });
:385-402 (createDemoScheduleClientV3) repete o mesmo `new Promise((resolve, reject) => { const timer = setTimeout(() => resolve({...}), 250); signal.addEventListener('abort', ...)})`
:462-469 (createDemoIncidentsClientV3.read) repete de novo.
Além disso, demoFrequencyYearV3 (linhas 237-242) chama demoFrequencyV3 para cada mês, e cada chamada recalcula o ano inteiro (linhas 219-226), embora só `answers[0].year` seja usado (linha 255).
`````

**Problema**

A mesma espera simulada aparece em três cópias, com o mesmo defeito: o listener de 'abort' nunca é removido depois que a promessa resolve, e se o signal já chegar abortado a promessa resolve mesmo assim após 250 ms. Também há trabalho repetido: o total do ano é recalculado 12 vezes por leitura (cerca de 156 montagens de mês), e 11 desses resultados são descartados.

**Correção necessária (passo a passo, linha a linha)**

1) demo-data-v3.ts:275-282 → helper único e correto:
```ts
const later = <T>(value: () => T, signal: AbortSignal, ms = 250) =>
  new Promise<T>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const timer = setTimeout(() => resolve(value()), ms);
    signal.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
  });
```
2) :384-403 → `read: (signal) => later(() => ({ classes: demoScheduleV3(), today: previewTodayV3(), now: previewNowV3(), daysOff: schoolDaysOffOfV1(demoCalendarV3()), schoolYear: schoolYearSpanOfV1(demoCalendarV3()) }), signal),`
3) :462-469 → `read: (signal) => later(() => ({ incidents: structuredClone(incidents) }), signal),`
4) Opcional: extraia o cálculo do ano (linhas 216-226) para `demoYearV3(today)`, chame-o uma vez em demoFrequencyYearV3 e passe o resultado, em vez de recalculá-lo por mês.
Use do demo: src/student-portal/portal-demo-app-v1.tsx (createDemo*ClientV3). Valide com `npm run build:public-demo` e abrindo a demonstração.

**Ganho**

Cerca de 15 linhas a menos, comportamento de abort correto e menos recomputação na demonstração.

**Risco / cuidados da correção**

Nulo para produção. A mudança afeta só a demonstração pública e as prévias.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O helper `later` (demo-data-v3.ts:275-282) é repetido inline em createDemoScheduleClientV3 (linhas 384-403) e createDemoIncidentsClientV3.read (linhas 462-469). Nenhuma das três cópias usa `{ once: true }` nem verifica signal.aborted antes de agendar, então um signal já abortado ainda resolve após 250 ms. demoFrequencyYearV3 (linhas 237-242) chama demoFrequencyV3 por mês, e cada chamada recalcula o ano inteiro (linhas 216-226), mas só `answers[0].year` e `lastReadAt` são usados (linhas 255-256). Os únicos consumidores são src/student-portal/portal-demo-app-v1.tsx:966-967. O efeito em produção é nulo, e a severidade baixa é adequada.

</details>

---

### ENX-229 · BAIXA · Elementos sempre renderizados e sempre ocultos pelo CSS do shell: atalho 'Ctrl K' da busca e selo/título visual do PageHeader

| Campo | Valor |
|---|---|
| Local | [`src/styles.css:1695-1698`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L1695-L1698) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | C24 |
| Outros locais | [`src/platform/search.tsx:86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search.tsx#L86)<br>[`src/platform/search.tsx:102-106`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search.tsx#L102-L106)<br>[`src/platform/search.tsx:196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search.tsx#L196)<br>[`src/platform/presentation.tsx:34-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/presentation.tsx#L34-L61)<br>[`src/platform/pages.tsx:246-250`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L246-L250)<br>[`src/platform/system-health-page-v1.tsx:445`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L445)<br>[`src/platform/system-health-page-v1.tsx:487`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L487)<br>[`tests/ui-hardening.test.ts:21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/ui-hardening.test.ts#L21)<br>[`src/styles.css:128-141`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L128-L141)<br>[`src/styles.css:888-909`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L888-L909) |

**Evidência**

`````css
styles.css:1695 /* The search shows no key hint; the shortcut itself keeps working. */
1696 .platform-shell--v2 .shell-tools .platform-search-desktop .platform-search-shortcut {
1697   display: none;
(e ainda: 215-217 white-space; 747 display:none (≤1500); 1409-1411 display: inline-flex; 1597-1600 flex:none)
search.tsx:102 {showShortcut && (
103   <Kbd variant="light" className="platform-search-shortcut shrink-0">
104     <Kbd.Content>Ctrl K</Kbd.Content>

styles.css:899 .platform-shell--v2 .platform-page-header__content > .chip { display: none; }
styles.css:902-906 .platform-shell--v2 .platform-page-header__content > h2 { margin-top: 0; font-size: 1.5rem; ... }
presentation.tsx:48 <Chip color="accent" variant="soft" size="sm">{eyebrow}</Chip>
presentation.tsx:53 titleInBar ? 'sr-only' : 'mt-4 text-2xl ...'
Todos os chamadores passam titleInBar: pages.tsx:246-250, system-health-page-v1.tsx:445 e 487.
`````

**Problema**

(1) O Kbd 'Ctrl K' é montado em toda renderização da busca de desktop (src/platform/search.tsx:102-106, ativado por `showShortcut` na linha 196). A regra `.platform-shell--v2 .shell-tools .platform-search-desktop .platform-search-shortcut { display: none }` (src/styles.css:1695-1698, especificidade 0,4,0) o esconde sempre no único shell montado (App.tsx:493), vencendo `display: inline-flex` de 1409-1411 (0,3,0). Isso torna sem efeito as regras 215-217, o seletor `.shell-tools .platform-search-shortcut` da lista 744-749, 1409-1411 e 1597-1600, além da prop showShortcut (search.tsx:79, 86 e 196) e do import de Kbd (linha 2). O atalho de teclado (search.tsx:164-180) não depende do elemento. (2) PageHeader (src/platform/presentation.tsx:33-61) sempre renderiza um Chip `eyebrow`, escondido por `.platform-shell--v2 .platform-page-header__content > .chip { display: none }` (styles.css:899-901). Todos os três chamadores (pages.tsx:246-251; system-health-page-v1.tsx:445 e 487) passam `titleInBar`, então o h2 é sempre sr-only, o ramo visual da linha 53 nunca executa e as regras 902-906 estilizam um título recortado. A base `.platform-page-header` (128-141) também é quase toda anulada por 888-898; só `overflow: hidden` continua valendo.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/search.tsx: apague `showShortcut = false,` (linha 79), `showShortcut?: boolean;` (86), o bloco 102-106 (`{showShortcut && (<Kbd …>…</Kbd>)}`) e `showShortcut` (196). Tire `Kbd` do import da linha 2 (`import { Button, Chip, Label, SearchField, Surface } from '@heroui/react';`).
2) src/styles.css: apague 215-217 (`.platform-search-shortcut { white-space: nowrap; }`), tire `.shell-tools .platform-search-shortcut` da lista 744-749 (cuidando da vírgula do seletor anterior), e apague 1409-1411, 1597-1600 e 1695-1698. Coordene com os achados 1 e 7, que mexem na mesma lista.
3) tests/ui-hardening.test.ts:21: troque `expect(search).toContain('<Kbd.Content>Ctrl K</Kbd.Content>')` por `expect(search).not.toContain('Kbd')`, e cubra o comportamento num teste de componente (Ctrl+K com snapshot carregado foca o campo de busca de desktop).
4) src/platform/presentation.tsx:33-61: tire as props `eyebrow` e `titleInBar` (do tipo e da desestruturação) e o Chip (48-50), e deixe o h2 com `className="sr-only"`. Ajuste os chamadores: pages.tsx:246-251 (tire `eyebrow="Governança"` e `titleInBar`) e system-health-page-v1.tsx:445 e 487 (tire `eyebrow="Operação"` e `titleInBar`). Chip continua importado em presentation.tsx (usado na linha 24).
5) src/styles.css: apague 899-906 e junte 128-141 com 888-898 numa regra só, com os valores efetivos (min-height 0, margin-bottom 0.9rem, overflow hidden, border 0, border-radius 0, background transparent, box-shadow none; __content com padding 0 0.25rem).
6) Grep `eyebrow`, `titleInBar`, `platform-search-shortcut` e `Kbd` em src/ e tests/ para confirmar que não sobra uso.
7) Validação: capturas do preview do ADM em Configurações e Saúde sem diferença visual; Ctrl+K continua abrindo e focando a busca. Feche com `npm run verify`.

**Ganho**

Menos nós no DOM, menos CSS morto e props sem efeito, e o código passa a refletir o que a tela mostra.

**Risco / cuidados da correção**

Baixo. Nada visível muda; é preciso ajustar o teste estático da linha 21.

<details><summary>Notas da verificação</summary>

Verificador: O problema procede. `.platform-shell--v2 .shell-tools .platform-search-desktop .platform-search-shortcut` (styles.css:1696-1698, especificidade 0,4,0) vence `display:inline-flex` (1409-1411, 0,3,0), e o Kbd nunca aparece. Todos os três chamadores de PageHeader passam titleInBar (pages.tsx:246-251; system-health-page-v1.tsx:445 e 487), e o Chip `eyebrow` é escondido por 899-901. Mas a correção estava incompleta: a prop showShortcut também é desestruturada com valor padrão em search.tsx:79 (`showShortcut = false,`). Apagar só 86 e 196 deixa um erro de tipo. Completei o roteiro; o resto (Kbd sem outro uso no arquivo, Chip ainda usado em presentation.tsx:24, teste ui-hardening.test.ts:21) está certo.

</details>

---

### ENX-230 · BAIXA · Gancho de depuração morto no teste de rotas do Coletor (COLLECTOR_RENDER_QA) grava HTML/CSS em disco

| Campo | Valor |
|---|---|
| Local | [`tests/collector/routes-v1.test.ts:203-212`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/collector/routes-v1.test.ts#L203-L212) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T1 |

**Evidência**

`````ts
203    if (process.env.COLLECTOR_RENDER_QA) {
204      const directory = process.env.COLLECTOR_RENDER_QA;
205      await mkdir(directory, { recursive: true });
206      await writeFile(join(directory, 'confirmation.html'), html, 'utf8');
207      await writeFile(
208        join(directory, 'style.css'),
209        await (await request('/frequency-collector/style.css')).text(),

`grep -rn RENDER_QA` (fora de node_modules/.git) => só estas duas linhas.
`````

**Problema**

Nenhum workflow, script ou documento define COLLECTOR_RENDER_QA. É código de inspeção manual que ficou no teste. Ele mantém imports só para isso (`mkdir`, `writeFile` na linha 4 e `join` na linha 5) e permitiria escrever em diretório arbitrário durante o teste, se a variável estivesse definida no ambiente.

**Correção necessária (passo a passo, linha a linha)**

Apague as linhas 203-212 de tests/collector/routes-v1.test.ts. Na linha 4, troque `import { readFile, mkdir, writeFile } from 'node:fs/promises';` por `import { readFile } from 'node:fs/promises';` e remova a linha 5 (`import { join } from 'node:path';`), que só é usada no bloco apagado. Para validar: `npx vitest run tests/collector/routes-v1.test.ts` e `npm run lint`.

**Ganho**

Menos código morto e menos imports. O teste não escreve mais em disco.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: COLLECTOR_RENDER_QA só aparece em tests/collector/routes-v1.test.ts:203-204 (fora de docs/auditoria), sem nenhum workflow, script ou documento que a defina. `mkdir` e `writeFile` (linha 4) e `join` de 'node:path' (linha 5) só são usados no bloco 203-212. O `join` da linha 233 é `cookies.join`, método de array. `readFile` continua usado na linha 65 (a linha 296 reimporta localmente). A correção de imports proposta está certa.

</details>

---

### ENX-231 · BAIXA · Testes 'lápide' que guardam nomes e caminhos já removidos (Audit Workspace V1, Centrais, clientes legados do Conselho), com asserções duplicadas

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 não toca retired-audit-workspace-v1.test.ts nem centers-retirement-v1.test.tsx, e os itens 1, 2 e 4 da correção continuam valendo como estão. Em relational-council-ui-v3.test.ts, o `it` 'keeps the active surface disconnected...' passa das linhas 390-396 para 1067-1073. O import de `readFileSync` (linha 4) tem de ficar, porque o novo teste de folha de estilo (1075-1090) também o usa, e esse teste traz outra asserção do mesmo tipo: `styles.css` não pode conter '.council-'.

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts:12-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts#L12-L42) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/gradebook/centers-retirement-v1.test.tsx:51-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/centers-retirement-v1.test.tsx#L51-L61)<br>[`tests/gradebook/council-v3/relational-council-ui-v3.test.ts:390-396`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-ui-v3.test.ts#L390-L396) |

**Evidência**

`````ts
13  const removedPaths = [
14    'server/gradebook/http/audit-workspace-routes-v1.ts',
15    'src/features/gradebook/audit-workspace/audit-workspace-page.tsx', ...
21    for (const path of removedPaths) expect(existsSync(join(root, path)), path).toBe(false);
...
35    expect(surface).toContain('<RelationalCurrentAuditPageV2 />');
36    expect(surface).not.toContain('AuditWorkspacePage');
37    expect(surface).not.toContain('ImportDiagnosticsAuditPanelV1');
38    expect(page).toContain('listGradebookImportDiagnosticsAuditV1');

tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts:
13    expect(surface).toContain('<RelationalCurrentAuditPageV2 />');
14    expect(surface).not.toContain('AuditWorkspacePage');
15    expect(surface).not.toContain('ImportDiagnosticsAuditPanelV1');
16    expect(page).toContain('listGradebookImportDiagnosticsAuditV1');
`````

**Problema**

tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts confere que quatro arquivos removidos continuam inexistentes (linhas 13-21), que functions/[[path]].ts não cita a rota retirada (23-25) e, nas linhas 35-38, repete literalmente as asserções de tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts:13-16 (`<RelationalCurrentAuditPageV2 />`, ausência de AuditWorkspacePage e ImportDiagnosticsAuditPanelV1, uso de listGradebookImportDiagnosticsAuditV1). Nenhum desses símbolos existe hoje no código. As únicas verificações não duplicadas são as linhas 39-40: o cliente src/features/gradebook/import/import-diagnostics-client-v1.ts usa '/api/gradebook/import-diagnostics' com `cache: 'no-store'`. Essa última importa, porque o guarda no-store do F9 (f9-shell-security-hardening.test.ts:124-134) só varre os surfaceRoots e não inclui src/features/gradebook/import. O mesmo padrão de lápide aparece em tests/gradebook/centers-retirement-v1.test.tsx:51-61 (existsSync de três arquivos removidos e regex `openCenter|Ver cadastro nas Centrais` num arquivo que não usa esses nomes) e em tests/gradebook/council-v3/relational-council-ui-v3.test.ts:390-396 (proíbe nomes de clientes legados que já não existem). Essas asserções não protegem comportamento e travam nomes e caminhos.

**Correção necessária (passo a passo, linha a linha)**

1) Mova as linhas 39-40 de retired-audit-workspace-v1.test.ts para tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts. Leia `const client = source('src/features/gradebook/import/import-diagnostics-client-v1.ts');` no `describe` (linha 7) e acrescente, no primeiro `it` (12-20), `expect(client).toContain('/api/gradebook/import-diagnostics'); expect(client).toContain("cache: 'no-store'");`.
2) Apague tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts inteiro. Nenhum outro arquivo o importa.
3) tests/gradebook/centers-retirement-v1.test.tsx: apague as linhas 51-61 (o laço `existsSync` e a leitura de performance-student-detail-v2.tsx). Se não restar uso, troque o import da linha 2 `import { existsSync, readFileSync } from 'node:fs';` por nada (grep: `existsSync` só aparece na linha 56 e `readFileSync` só na 57). Mantenha 41-50, que verificam o catálogo de navegação real.
4) tests/gradebook/council-v3/relational-council-ui-v3.test.ts: apague o `it` das linhas 390-396 e o import `readFileSync` da linha 4 (único uso na linha 391).
Como validar: `npx vitest run tests/gradebook/audit-workspace-ui tests/gradebook/centers-retirement-v1.test.tsx tests/gradebook/council-v3/relational-council-ui-v3.test.ts` e `npm run lint` (imports sem uso).

**Ganho**

Menos um arquivo de teste e menos asserções que travam nomes e caminhos sem proteger comportamento.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: O núcleo procede: as linhas 35-38 repetem literalmente relational-current-audit-ui-v2.test.ts:13-16, e todos os símbolos aposentados (AuditWorkspacePage, ImportDiagnosticsAuditPanelV1, handleAuditWorkspaceRequestV1, CouncilWorkspacePage, CouncilInstitutionalPanelV2, resolveLegacyAcademicYear, requestOperationalWorkspaceV1, openCenter) já não existem em src/server/shared/functions. O arquivo, porém, tem só 42 linhas. As asserções não duplicadas são as linhas 39-40, e não '39 e 46-47'. Também não há ferramenta de análise de código morto no `npm run verify` (package.json:16-21, sem knip ou ts-prune), então o argumento de que 'lint/análise apontaria' não vale. A reintrodução apareceria na revisão do diff. Corrigi linhas e argumentos.

</details>

---

### ENX-232 · BAIXA · Compatibilidade com 'clientes antigos' no Analytics V6 (includeLearning e includeStudentDimensions opcionais) só é exercitada por testes

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/performance/performance-learning-opt-in-v1.test.ts:11-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-learning-opt-in-v1.test.ts#L11-L36) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T3, C22, C11 |
| Outros locais | [`shared/gradebook-contracts/performance/performance-analytics-v6.ts:95-104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-analytics-v6.ts#L95-L104)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:386-390`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L386-L390)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:548-595`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L548-L595)<br>[`tests/gradebook/performance/student-dimensions-835.test.tsx:211-248`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/student-dimensions-835.test.tsx#L211-L248)<br>[`tests/gradebook/performance/performance-learning-read-v1.test.ts:124-135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-learning-read-v1.test.ts#L124-L135) |

**Evidência**

`````ts
`it('keeps older strict clients on the exact V6 response shape unless they opt in', () => { const legacy = buildPerformanceAnalyticsV6(matrix, projections, false); ...` (11-36). student-dimensions-835.test.tsx:211 tem `it('requires a separate opt-in so clients already using strict learning v1 keep their previous fields'` e 90/150/213 usam `buildPerformanceAnalyticsV6(matrix, projections, true, false)`. O contrato diz: `// Opt-in preserves the strict response accepted by already-open older browser clients. includeLearning: z.literal(true).optional(), includeStudentDimensions: z.literal(true).optional()` (performance-analytics-v6.ts:95-97). O único cliente, src/features/gradebook/performance/use-performance-analytics-v6.ts:36-37, sempre envia `includeLearning: true, includeStudentDimensions: true`.
`````

**Problema**

A flexibilidade foi criada para a transição de um deploy (navegadores abertos com versão anterior). Hoje não há cliente que omita as flags, mas o servidor mantém dois formatos de resposta (performance-analytics-v6.ts:386-390, 548-553 e 564-595, além do ramo `includeInstrumentDescriptions`), e os testes mantêm o formato antigo: o arquivo opt-in inteiro, learning-read-v1:124-135/190-220, dimensions-835:90-95/148-155/211-248, bounds-v3:123-146 (caso false), relational-performance-v2:1016-1024 e learning-v1:179-181.

**Correção necessária (passo a passo, linha a linha)**

Isto exige uma issue [BN][CONTRATO]. Roteiro:
1) shared/gradebook-contracts/performance/performance-analytics-v6.ts:95-104: tornar as duas flags obrigatórias, `includeLearning: z.literal(true)` e `includeStudentDimensions: z.literal(true)`, e remover o `.refine`. Em performanceAnalyticsMatchesV6 (302-304), exigir sempre `learning?.version === 1` e `dimensions`. No schema da resposta, `learning` e `dimensions` deixam de ser opcionais.
2) server/.../performance-analytics-v6.ts: remover os parâmetros `includeLearning = true, includeStudentDimensions = true` de buildPerformanceAnalyticsV6 (386-390) e sempre incluir learning (548-553). Em createPerformanceAnalyticsV6, apagar a desestruturação da linha 564 e passar `includeInstrumentDescriptions: true` (581). buildPerformanceLearningV1 passa a sempre calcular as dimensões.
3) O cliente (use-performance-analytics-v6.ts:36-37) não muda. O fixture performance-analytics-fixture-v6.ts continua válido.
4) Testes: apagar performance-learning-opt-in-v1.test.ts; em learning-read-v1, apagar 124-135, 181-189 e 212-220 e simplificar 190-211; em dimensions-835, apagar 148-155 e 211-248 e as comparações 'oldClient' (90-95); em bounds-v3, reduzir o it.each 123-146 a um caso; em relational-performance-v2.test.ts:1016-1024, remover o argumento `false`; em learning-v1.test.ts:179-181, remover o caso 'legacy'.
5) Validar com `npx vitest run tests/gradebook/performance`.

**Ganho**

Um único formato de resposta, cerca de 30 linhas de servidor e cerca de 120 linhas de teste a menos, e um contrato mais simples.

**Risco / cuidados da correção**

Baixo: uma aba aberta antes do deploy que remova o opt-in receberia uma resposta com campos a mais, que o schema estrito antigo recusaria. Isso já foi superado por muitos deploys desde a #835.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C22** — Analytics V6: opções 'includeLearning'/'includeStudentDimensions' sempre ligadas pelo único cliente, 'summary.partial' fixo em 0 e 'includeRawSum' sempre true ([`shared/gradebook-contracts/performance/performance-analytics-v6.ts:42-305`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-analytics-v6.ts#L42-L305))

  Correção proposta por esse lote:

  Abrir issue [BN][CONTRATO]. Depois:
  1) analytics-v6.ts: remover `partial` (linha 47) e da soma (linha 73). Tornar `learning` obrigatório (linha 194). Retirar `includeLearning`/`includeStudentDimensions` do request (linhas 95-102) e as condições das linhas 302-304. Para não quebrar abas já abertas por um ciclo, pode-se manter os campos aceitos e ignorados até a publicação seguinte.
  2) learning-v1.ts: `dimensions: studentDimensions` obrigatório (linha 59), removendo `extended`/`dimensionsInvalid` condicionais (110-117).
  3) Servidor: performance-analytics-v6.ts, remover `partial: 0` (272), os parâmetros `includeLearning`/`includeStudentDimensions` (389-390, 548-551, 564, 581, 593-594) e o parâmetro equivalente em performance-learning-v1.ts:229 e 260.
  4) Cliente: use-performance-analytics-v6.ts:36-37 remove as flags. relational-performance-client-v2.ts:16-17 envia o request direto; em relational-performance-v2.ts:77, rawMilli passa a vir sempre no cell-detail (ajustar o servidor onde lê `includeRawSum`).
  5) Testes que montam respostas sem learning, sem dimensions ou com partial (Grep `partial: 0`, `includeLearning` em tests/gradebook/performance).
  Validação: `npm run verify` e abrir o Analytics de uma turma.
- **C11** — Os opt-ins includeLearning e includeStudentDimensions do Analytics V6 são sempre enviados como true pelo único cliente; os ramos sem eles são legado ([`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:548-553`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L548-L553))

  Correção proposta por esse lote:

  Abrir uma issue [BN][CONTRATO] antes de mexer no contrato. Sequência segura:
  1) Servidor, sem mudar o contrato: em performance-analytics-v6.ts, remover os parâmetros das linhas 389-390. ANTES das linhas 548-553: `return includeLearning ? {...} : result;`. DEPOIS: `return { ...result, learning: buildPerformanceLearningV1(result, projections) };`. Na linha 564, `const { includeLearning, includeStudentDimensions, ...matrixRequest } = request;` passa a descartar os campos. Na linha 581, usar `includeInstrumentDescriptions: true`. Nas linhas 590-595, chamar `buildPerformanceAnalyticsV6(matrix, projections)`.
  2) performance-learning-v1.ts: remover o parâmetro da linha 229 e o condicional das linhas 260-269, sempre incluindo `dimensions`.
  3) Contrato, na issue própria: tornar `learning` obrigatório na resposta, retirar os dois campos opcionais e o `.refine` (performance-analytics-v6.ts do shared, linhas 95-102), e tirar os campos de use-performance-analytics-v6.ts:36-37.
  4) Testes que constroem sem aprendizagem: procurar chamadas a `buildPerformanceAnalyticsV6(` com quatro argumentos e `includeLearning` em tests/gradebook/performance/*; validar com performance-learning-read-v1.test.ts e `npm run verify`.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O único cliente (use-performance-analytics-v6.ts:36-37) sempre envia includeLearning e includeStudentDimensions como true. buildPerformanceAnalyticsV6/createPerformanceAnalyticsV6 só são chamados pela rota V6 (performance-routes-v1.ts:137-139) e por testes. O contrato (performance-analytics-v6.ts:95-102 e 302-304) e o servidor (386-390, 548-553, 564, 581 e 593-594) mantêm os dois formatos só para abas abertas antes de um deploy antigo. O fixture performance-analytics-fixture-v6.ts:110 usa os padrões true/true, então continua válido. A correção, condicionada a uma issue [BN][CONTRATO], está correta.

</details>

---

### ENX-233 · BAIXA · production-release.test.ts repete asserts de platform-contract e platform-snapshot

| Campo | Valor |
|---|---|
| Local | [`tests/production-release.test.ts:16-33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/production-release.test.ts#L16-L33) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`tests/platform-contract.test.ts:47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-contract.test.ts#L47)<br>[`tests/platform-snapshot.test.ts:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-snapshot.test.ts#L14) |

**Evidência**

`````ts
production-release.test.ts:19-21 `expect(states.get('operacao')).toBe('ready'); expect(states.get('configuracoes')).toBe('ready'); expect(coreModules.every((module) => module.state === 'ready')).toBe(true);` e 31-32 `expect(snapshot.version).toBe('1.0.0'); expect(snapshot.releaseState).toBe('production');`
platform-contract.test.ts:47-49 `expect(navigableModules.every((module) => module.state === 'ready')).toBe(true); expect(states.get('operacao')).toBe('ready'); expect(states.get('configuracoes')).toBe('ready');`
platform-snapshot.test.ts:14-20 `expect(snapshot).toEqual({ version: '1.0.0', releaseState: 'production', … })`
`````

**Problema**

O mesmo comportamento é testado em três arquivos (D1), o que multiplica a manutenção quando os módulos mudam.

**Correção necessária (passo a passo, linha a linha)**

Remover tests/production-release.test.ts:16-33 e os imports que ficarem sem uso (linhas 5-7). O teste 2 (35-46), que procura vocabulário de desenvolvimento, pode ficar ou ir para platform-contract.test.ts.
Validação: `npx vitest run tests/production-release.test.ts tests/platform-contract.test.ts tests/platform-snapshot.test.ts`.

**Ganho**

Menos duplicação e um único lugar para o estado 'ready' dos módulos.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. production-release.test.ts:16-33 repete os estados 'ready' (19-21) e version/releaseState do snapshot (31-32). Esses pontos já estão cobertos por platform-contract.test.ts:46-49 (navigableModules, que é coreModules com o módulo de Notas substituído por withNotesAccessV1, src/platform/notes-module.ts:100-111) e por platform-snapshot.test.ts:14-20 (toEqual com version '1.0.0' e releaseState 'production'). Depois da remoção, coreModules (linha 6) e buildPlatformSnapshot/PLATFORM_CAPABILITIES (linhas 5 e 7) ficam sem uso, e o teste 2 (35-46) continua dependendo só de readFileSync e join. O ganho é pequeno e o risco, mínimo.

</details>

---

### ENX-234 · BAIXA · Ramo de upgrade WebSocket (status 101) em withSecurityHeaders e seu teste não têm mais rota no ADM

| Campo | Valor |
|---|---|
| Local | [`tests/security.test.ts:94-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/security.test.ts#L94-L98) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`server/http/security.ts:41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/security.ts#L41) |

**Evidência**

`````ts
tests/security.test.ts:94-98 `it('preserves a runtime-owned WebSocket upgrade instead of reconstructing status 101', () => { … Object.defineProperty(upgrade, 'status', { value: 101 }); expect(withSecurityHeaders(upgrade, true)).toBe(upgrade); });`
server/http/security.ts:38-41: `// … The authenticated upgrade route already returns no document body.` e `if (response.status === 101) return response;`
Um Grep por upgrade|websocket em functions/, server/http, server/platform, server/gradebook e server/auth acha só esse comentário. A rota /api/platform/live não existe (só aparece como mock em tests/platform-settings-and-navigation-1287.test.tsx:78), e tests/live-data/administrative-shell-839.test.tsx:115 garante que o App não abre socket. O Worker do Portal não usa withSecurityHeaders (server/student-portal importa de http/security apenas HttpError e readBoundedJson).
`````

**Problema**

O comentário cita uma 'authenticated upgrade route' que já foi retirada com o canal live do ADM. O ramo e o teste mantêm um caso que nenhuma resposta do Centro produz (C3, C2).

**Correção necessária (passo a passo, linha a linha)**

server/http/security.ts: remover as linhas 38-41 (os três comentários e o `if`). tests/security.test.ts: remover as linhas 94-98.
Se uma rota WebSocket voltar ao ADM, restaurar o ramo pelo histórico do git, porque new Response com status 101 lança erro no runtime.
Validação: `npx vitest run tests/security.test.ts` e `npm run verify`. Com Grep, confirmar que nenhum handler em functions/ ou server/ devolve 101.

**Ganho**

Remove um ramo e um teste mortos em um módulo de segurança compartilhado.

**Risco / cuidados da correção**

Baixo. Só seria relevante se uma rota de upgrade fosse reintroduzida.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. withSecurityHeaders (server/http/security.ts:37-52) é usado só por rotas do Centro: functions/[[path]].ts:542/560, functions/api/*, server/platform/* e admin-rate-limit-v1.ts:243. O proxy do Portal no ADM (functions/[[path]].ts:455-459 → servePortalAdminV1) usa RPC query/command e não repassa upgrade. O Worker do Portal, que é quem tem WebSocket (live-updates-v1.ts:185), importa de http/security apenas HttpError e readBoundedJson (server/student-portal/http/admin/handler-v1.ts:18). Nenhuma resposta do Centro tem status 101, e o comentário da linha 40 cita uma rota de upgrade autenticada que não existe mais. Observação à parte, fora deste achado: o endpoint `https://portal-admin.internal/live` de PortalAdminEntrypoint (workers/student-portal/index.ts:75-110) também não tem chamador no ADM e merece verificação própria de código morto.

</details>

---

### ENX-235 · BAIXA · PT_BR_UP_TO_3_DECIMALS_V1 existe só para o teste; equivalências comparam Intl com Intl

| Campo | Valor |
|---|---|
| Local | [`tests/shared/locale-format-v1.test.ts:61-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/shared/locale-format-v1.test.ts#L61-L73) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`shared/locale-format-v1.ts:27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/locale-format-v1.ts#L27) |

**Evidência**

`````ts
shared/locale-format-v1.ts:26-29 `export const PT_BR_UP_TO_3_DECIMALS_V1 = /* @__PURE__ */ new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });`
O Grep em src, server, shared, workers e functions só encontra a definição; o único uso é tests/shared/locale-format-v1.test.ts:63-65.
locale-format-v1.test.ts:66-67 `expect(PT_BR_UP_TO_2_DECIMALS_V1.format(value / 1000)).toBe((value / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 }));` (os casos 47-56 seguem a mesma lógica com o Collator).
`````

**Problema**

É uma constante de produção mantida só por teste (C2). Além disso, para NumberFormat e Collator o teste compara Intl com Intl usando as mesmas opções, o que por especificação dá o mesmo resultado. Serviu para provar a migração da #1490, mas não protege nenhum texto esperado.

**Correção necessária (passo a passo, linha a linha)**

shared/locale-format-v1.ts: remover as linhas 26-29. tests/shared/locale-format-v1.test.ts: remover o import (linha 10) e as linhas 63-65.
Opcionalmente, trocar as equivalências Intl×Intl (36-56 e 61-73) por valores fixos que documentem o texto esperado, por exemplo `expect(PT_BR_UP_TO_2_DECIMALS_V1.format(1.234)).toBe('1,23'); expect(PT_BR_UP_TO_1_DECIMAL_V1.format(7.333)).toBe('7,3');`. Os testes de data (76-124) têm valor, porque schoolDateTimeTextV1 remonta os campos de toLocaleString, e devem ficar.
Validação: `npx vitest run tests/shared/locale-format-v1.test.ts` e `npm run typecheck`.

**Ganho**

Uma export morta a menos e testes que verificam textos de verdade.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. PT_BR_UP_TO_3_DECIMALS_V1 (shared/locale-format-v1.ts:26-29) só aparece na definição e em tests/shared/locale-format-v1.test.ts:10 e :63, sem uso em src, server, shared, workers ou functions. As equivalências das linhas 36-56 e 61-73 comparam Intl.Collator e Intl.NumberFormat com localeCompare e toLocaleString, que pela ECMA-402 usam o mesmo construtor e as mesmas opções. Elas confirmam a migração da #1490, mas não fixam nenhum texto esperado. Trocar por valores fixos, como '1,23' e '7,3', e manter os testes de data é correto. A correção é completa: só há os dois pontos de referência.

</details>

---

### ENX-236 · BAIXA · it.each de um único caso com ramos mortos e afterEach(cleanup) redundante em reconciliation-ui

| Campo | Valor |
|---|---|
| Local | [`tests/student-identity/reconciliation-ui-v1.test.tsx:284-386`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/reconciliation-ui-v1.test.tsx#L284-L386) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`tests/student-identity/reconciliation-ui-v1.test.tsx:1094-1104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/reconciliation-ui-v1.test.tsx#L1094-L1104) |

**Evidência**

`````tsx
:284 `it.each(['review-required'] as const)(` com :329 `selectedObservationId: reconciliation === 'review-required' ? batchId : uid,` (o ramo `uid` nunca ocorre); :1096-1103 `it.each([{ reason: 'source_review', button: 'Somente no Smecel', smecelOnly: true, state: 'Revisão necessária' }])` — parâmetros constantes; :1095 `afterEach(cleanup);` duplica o afterEach global de :70-74 que já chama `cleanup()`.
`````

**Problema**

Restos de casos removidos: o leitor supõe variações que não existem, e o ternário/parametrização sugerem cobertura de estados ('pending', smecelOnly=false) que não é testada.

**Correção necessária (passo a passo, linha a linha)**

:284-386 ANTES `it.each(['review-required'] as const)('... em estado %s ...', async (reconciliation) => {` → DEPOIS `it('permite escolher dados de uma única matrícula em revisão sem preparar outro relatório', async () => {` com `reconciliation: 'review-required'` literal em :316 e `selectedObservationId: batchId` em :329. :1096-1104 → `it('marks a report row without a link (source_review)', async () => {` com os valores literais (`reason: 'source_review'`, botão 'Somente no Smecel', `smecelOnly: true`, 'Revisão necessária'). Remover :1095. Validação: `npx vitest run tests/student-identity/reconciliation-ui-v1.test.tsx`.

**Ganho**

Testes mais legíveis, sem falsa impressão de cobertura de outros estados.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Conferido: reconciliation-ui-v1.test.tsx:284 `it.each(['review-required'] as const)` com o ternário morto em :329 (`reconciliation === 'review-required' ? batchId : uid`); :1096-1103 tem `it.each` com um único objeto constante; :1095 `afterEach(cleanup)` repete o `afterEach` de nível superior em :70-74, que já chama `cleanup()` e vale também para o describe 'Somente no Smecel' (:1094). Simplificação correta, ganho pequeno, severidade baixa.

</details>

---

### ENX-237 · BAIXA · preview-local-v1.ts é helper manual sem script, que depende de esbuild transitivo e mantém README divergente

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/frontend-integration/preview-local-v1.ts:1-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/preview-local-v1.ts#L1-L147) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T6 |
| Outros locais | [`tests/student-portal/frontend-integration/README.md:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/README.md#L10)<br>[`tests/student-portal/frontend-integration/README.md:20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/README.md#L20) |

**Evidência**

`````ts
preview-local-v1.ts:11
/** Manual QA only. Loopback and disposable DB guard are mandatory; never a production entrypoint. */
frontend-integration/README.md:20
O helper manual preview-local-v1.ts ... Compile com esbuild --bundle --platform=node --format=esm --packages=external ... depois execute com Node.
frontend-integration/README.md:10
... publicação pelo cron real ...
frontend-integration/composition.postgres.ts:212
// The prepared V2 edition is available at once; no scheduled work is involved.

package.json: sem script que execute preview-local-v1; esbuild não está em dependencies/devDependencies.
`````

**Problema**

tests/student-portal/frontend-integration/preview-local-v1.ts (linha 11: '/** Manual QA only. ... never a production entrypoint. */') não é executado por nenhum script de package.json, config vitest ou workflow. O grep de `preview-local` só encontra a menção em tests/student-portal/frontend-integration/README.md:20, que manda compilá-lo à mão com 'esbuild --bundle --platform=node --format=esm --packages=external'. esbuild não é dependência declarada em package.json, só existe por ser transitivo de vite e wrangler. Mesmo sem uso automatizado, o arquivo entra no typecheck de tests/ (tsconfig.server.json, 'include' com 'tests') e precisa acompanhar mudanças de admin-client-v1, accounts-client-v2, createIntegrationHarnessV1 e localPortalDatabaseV1. É a única ferramenta que sobe o Portal e o ADM com handlers reais e PostgreSQL descartável para QA visual; os scripts `dev:admin-preview` e `dev:student-portal` são Vite sem essa composição. O README do diretório também está desatualizado: a linha 10 fala em 'publicação pelo cron real', mas composition.postgres.ts:212 diz 'The prepared V2 edition is available at once; no scheduled work is involved.'

**Correção necessária (passo a passo, linha a linha)**

Decisão do responsável entre duas opções.
Opção A (remover):
1) Apagar tests/student-portal/frontend-integration/preview-local-v1.ts. O grep `preview-local` só encontra o README; as ocorrências 'preview-local' em src/adm-preview/main.tsx:23 e build/adm-preview-gradebook-v1.ts:83 são strings sem relação.
2) README.md: remover o parágrafo da linha 20.
Opção B (manter de forma reproduzível):
1) Declarar esbuild em devDependencies, com a versão já resolvida no lockfile, e criar em package.json um script `"preview:portal-local"` que compile para node_modules/.cache/student-portal-integration e execute com Node, para não depender de pacote transitivo.
Em ambas as opções:
3) README.md:10: trocar 'publicação pelo cron real' por 'publicação da edição preparada, sem trabalho agendado', como diz composition.postgres.ts:212. Conferir também o 'três provas' da mesma linha contra o número atual de casos do arquivo.
4) Validar com `npx tsc -b tsconfig.server.json` e `grep -rn "preview-local-v1" --exclude-dir=node_modules .`.

**Ganho**

Menos 147 linhas tipadas e mantidas sem uso automatizado, e um README que descreve o fluxo atual.

**Risco / cuidados da correção**

Baixo; perde-se uma ferramenta manual de QA local, que o responsável pode recriar sob demanda.

<details><summary>Notas da verificação</summary>

Verificador: O núcleo procede: nenhum script, config ou workflow executa preview-local-v1.ts. A única referência é o README:20, que manda compilar com esbuild, ausente de package.json (só existe como dependência transitiva). O arquivo entra no typecheck (tsconfig.server.json inclui 'tests') e o README:10 diverge do teste ('publicação pelo cron real' contra composition.postgres.ts:212, 'no scheduled work is involved'). Duas afirmações do problema estão incorretas: o README não trata o helper como histórico, mas o descreve como ferramenta manual vigente; e `dev:admin-preview`/`dev:student-portal` não são equivalentes, porque são Vite sem os handlers reais nem PostgreSQL. A remoção tira uma capacidade de QA, e cabe ao responsável decidir.

</details>

---

### ENX-238 · BAIXA · RECONCILIATION_FALLBACK_1269_V1.md manda executar arquivos de preview que não existem

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md:19-128`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md#L19-L128) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T6 |

**Evidência**

`````md
RECONCILIATION_FALLBACK_1269_V1.md:21-24
Prévia local adicionada:
- `reconciliation-qa-preview.html`
- `src/reconciliation-qa-preview/main.tsx`
RECONCILIATION_FALLBACK_1269_V1.md:124
     --dump-dom "http://127.0.0.1:4176/reconciliation-qa-preview.html?autoplay=1"

$ ls reconciliation-qa-preview.html src/reconciliation-qa-preview
ls: cannot access 'reconciliation-qa-preview.html': No such file or directory
ls: cannot access 'src/reconciliation-qa-preview': No such file or directory
`````

**Problema**

O documento, guardado dentro de tests/, descreve como evidência e como 'comando reproduzível' uma prévia de navegador cujos arquivos não existem mais no repositório; nenhum outro arquivo os referencia. O roteiro é irreproduzível e engana quem tentar repetir a validação. O texto também traz evidência histórica de uma execução (caminhos em /tmp, porta e usuário do banco local, CPU e memória do host). Pelo AGENTS.md, esse tipo de registro pertence a issues e PRs, não a arquivos permanentes ao lado dos testes.

**Correção necessária (passo a passo, linha a linha)**

1) Remover a seção 'QA em navegador real' (19-51) e o comando 1 (116-128) de tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md.
2) Melhor ainda: mover o documento inteiro para um comentário na issue #1269 ou para docs/student-identity/ como histórico, e deixar em tests/ apenas o que um teste usa.
3) As referências válidas (seções 53-60, 96-107 e os comandos 2-4, linhas 130-155) apontam para arquivos existentes e podem ser preservadas se o documento continuar.
4) Validar com `ls` de cada caminho citado e `grep -rn reconciliation-qa-preview .`, que deve voltar vazio.

**Ganho**

Remove instruções quebradas e evidência efêmera do repositório público; a documentação de teste passa a refletir só o que existe.

**Risco / cuidados da correção**

Nenhum: arquivo de documentação sem consumidor de código.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. `ls reconciliation-qa-preview.html src/reconciliation-qa-preview` retorna 'No such file or directory', e o grep só encontra as citações dentro do próprio RECONCILIATION_FALLBACK_1269_V1.md (linhas 23, 24, 124 e 127). Os demais caminhos citados existem: tests/student-identity/student-report-import-v1.test.tsx, reconciliation-ui-v1.test.tsx, relation-movement-review-ui-v9.test.tsx, runtime/reconciliation-credentials.postgres.ts e load/harness-worker.ts. Nenhum código consome o documento. Severidade baixa é adequada.

</details>

---

### ENX-239 · BAIXA · turnstile-provider-proof.ts nunca é executado por nenhum config, script ou workflow

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/security/turnstile-provider-proof.ts:1-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/turnstile-provider-proof.ts#L1-L38) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T7 |
| Outros locais | [`tests/student-portal/load/MEASUREMENTS_V1.md:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/MEASUREMENTS_V1.md#L28) |

**Evidência**

`````ts
turnstile-provider-proof.ts:4-7:
/** Explicit live proof only, not an implicit network dependency of verify/CI. ... */
export async function proveTurnstileProviderV1() { ... fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', ...) }
`grep -rn 'proveTurnstileProviderV1\|turnstile-provider-proof'` → só a própria definição e tests/student-portal/load/MEASUREMENTS_V1.md:28. O nome não casa com nenhum include (vitest.config.ts: 'tests/**/*.test.{ts,tsx}'; runtime: '*.workerd.ts'/'*.postgres.ts') e não há script em package.json/.github que o chame.
`````

**Problema**

Arquivo morto (C1/C5): exporta uma prova de rede que ninguém consegue rodar sem escrever código novo; a documentação em MEASUREMENTS_V1.md descreve uma evidência que não é reprodutível pelo repositório. Mantém lógica de verificação externa sem dono.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar tests/student-portal/security/turnstile-provider-proof.ts.
2) Em tests/student-portal/load/MEASUREMENTS_V1.md:28 substituir a frase sobre `turnstile-provider-proof.ts` por um registro histórico (data/issue da prova manual), sem apontar para arquivo inexistente.
3) A cobertura determinística do verificador continua nos testes de TurnstileVerifierV1 (timeout, hostname, action), citados na própria linha 28.
Não criar script/workflow novo para isso (AGENTS: evitar automação permanente sem necessidade).
Validar: `grep -rn turnstile-provider-proof` vazio; `npm run lint`/`typecheck`.

**Ganho**

Menos código morto e documentação coerente com o repositório.

**Risco / cuidados da correção**

Nenhum: o arquivo não é importado nem executado.

<details><summary>Notas da verificação</summary>

Verificador: O arquivo tem 37 linhas (o achado cita 1-38, diferença irrelevante). Não é importado por nenhum código: o grep acha só MEASUREMENTS_V1.md:28 e os relatórios de auditoria em docs/auditoria. O nome não casa com nenhum include ('tests/**/*.test.{ts,tsx}', '*.workerd.ts', '*.postgres.ts'), e nenhum script de package.json ou workflow o executa. A correção é correta, e a cobertura determinística do TurnstileVerifierV1 continua.

</details>

---

### ENX-240 · BAIXA · Fixture de nascimento mantém um simulador de birth-write/birth-batch (cerca de 85 linhas) que nenhum teste usa e que o servidor já recusa

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/birth-year/fixtures-v1.ts:66-152`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/birth-year/fixtures-v1.ts#L66-L152) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T8 |
| Outros locais | [`tests/student-portal/ui/birth-year/birth-read-v1.test.ts:5-6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/birth-year/birth-read-v1.test.ts#L5-L6)<br>[`tests/student-portal/ui/birth-year/birth-read-v1.test.ts:36-53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/birth-year/birth-read-v1.test.ts#L36-L53)<br>[`tests/student-portal/ui/birth-year/birth-read-v1.test.ts:80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/birth-year/birth-read-v1.test.ts#L80)<br>[`tests/student-portal/contracts/contracts-v1.test.ts:331-334`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/contracts/contracts-v1.test.ts#L331-L334)<br>[`server/student-portal/admin/api-v1.ts:360-362`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L360-L362)<br>[`shared/student-portal-contracts/admin-v1.ts:51-122`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L51-L122) |

**Evidência**

`````ts
fixtures-v1.ts:94-152:
  function defaultWrite(command: AdminCommandV1): Response {
    const body = JSON.stringify(command), previous = receipts.get(command.idempotencyKey);
    ...
    if (command.operation === 'birth-write') { ... apply(command.item) ... }
    if (command.operation === 'birth-batch') { ... if (kdf >= 1 || newItems >= 2) return { ... state: 'unavailable' } ... }
Além disso, `apply` (69-93), `receipts` (67), `bodies` (66/200/214), `props` (220-227) e `BIRTH_CLASS_V1` (14).
No servidor, server/student-portal/admin/api-v1.ts:360-362:
  case 'birth-write':
  case 'birth-batch':
    return this.failure(context.requestId, 'invalid-request');
Os dois consumidores da fixture só leem: birth-read-v1.test.ts (comentário da linha 9: "class pages left with the Nascimento tab") e accounts/record-birth-v1.test.tsx, que só afirmam `writes` vazio.
birth-read-v1.test.ts:5-6 e 36-53 testam `birthYearV1`, que só valida o item do birth-write aposentado (shared/student-portal-contracts/admin-v1.ts:51-54) e já é coberto por tests/student-portal/contracts/contracts-v1.test.ts:331-334.
birth-read-v1.test.ts:80 `expect(mock.writes).toHaveLength(0)` sempre passa: readAccountBirthV1 (src/.../birth-read-v1.ts:48-65) só chama client.query e reader.query.
`````

**Problema**

`birthMockV1` mantém um simulador completo de escrita de ano de nascimento: idempotência por `receipts`, CAS em `apply` e lote com limite de KDF/itens em `defaultWrite`. Junto vão `BIRTH_CLASS_V1` (14), a opção `write` (27), `bodies` (66, 200, 214) e o objeto `props` (220-227), com escopo de turma e `canWrite: true` para uma tela de nascimento por turma que não existe mais. Nenhum consumidor usa essas partes. birth-read-v1.test.ts usa client, reader, accounts, queries, writes e defaultQuery. record-birth-v1.test.tsx usa client, reader, accounts, scopeVersion, queries e writes. No servidor, `birth-write` e `birth-batch` sempre devolvem `invalid-request` (server/student-portal/admin/api-v1.ts:360-362). A fixture documenta um comportamento que não existe e sugere que a escrita de nascimento pelo ADM ainda é suportada. Não fazem parte do problema: `birthYearV1`, que continua validando a resposta `birth-years` (shared/student-portal-contracts/admin-v1.ts:471) e `savedBirthV1` (422), e a asserção `expect(mock.writes).toHaveLength(0)` (birth-read-v1.test.ts:80), que protege contra uma regressão em que a leitura passe a escrever.

**Correção necessária (passo a passo, linha a linha)**

1) tests/student-portal/ui/birth-year/fixtures-v1.ts:
   - Import (linhas 1-5): retirar `AdminResponseV1,` (linha 4).
   - Apagar `const BIRTH_CLASS_V1 = …` (linha 14).
   - Linha 27: apagar `write?: (command: AdminCommandV1, signal?: AbortSignal | null) => Promise<Response> | undefined;`.
   - Linhas 64-66. ANTES: `const queries: BirthQueryV1[] = [], writes: AdminCommandV1[] = [], bodies: string[] = [];`. DEPOIS: `const queries: BirthQueryV1[] = [], writes: AdminCommandV1[] = [];`.
   - Apagar a linha 67 (`receipts`) e as linhas 69-152 (`apply` e `defaultWrite`).
   - Fetcher, linhas 197-202. ANTES:
       if (_path.endsWith('/command')) {
         const command = data as AdminCommandV1;
         writes.push(command);
         bodies.push(body);
         return options.write?.(command, init.signal) ?? defaultWrite(command);
       }
     DEPOIS:
       if (_path.endsWith('/command')) {
         writes.push(data as AdminCommandV1);
         return birthJsonV1({ ...BIRTH_META_V1, state: 'invalid-request' }, 400);
       }
   - No objeto retornado (209-228), retirar `bodies`, `defaultWrite` e `props`. Manter `accounts`, `births`, `queries`, `writes`, `client`, `reader`, `defaultQuery` e `scopeVersion`.
   - Conferir com Grep que nada mais usa os nomes removidos: `grep -rn "birthMockV1\|BIRTH_CLASS_V1" tests`. Hoje só aparecem birth-read-v1.test.ts e accounts/record-birth-v1.test.tsx, que não usam write, bodies, defaultWrite nem props.
2) tests/student-portal/ui/birth-year/birth-read-v1.test.ts: manter as linhas 36-53 e 80. Se quiser eliminar a sobreposição com o teste de contrato, mover os casos de 37-52 (aceitação de '1900', '2000' e '2026'; rejeição de '0000', '２０２０', '2e03', '20.0', '2000 ') para o `it.each` de tests/student-portal/contracts/contracts-v1.test.ts:331-334, acrescentar lá um `it.each(['1900','2000','2026'])` de aceitação, e só então apagar 36-53 e as linhas 5-6 (import de `birthYearV1` e `validBirthYearV1`).
3) A retirada do contrato fica fora desta tarefa e vai para uma issue [BN][CONTRATO] própria (regra do AGENTS.md). Ela retira `birth-write`, `birth-batch`, `birthWriteV1` (admin-v1.ts:55-68, 106-122) e, se não houver outro consumidor, `savedBirthV1`/`savedBirth` (416-425, 574) e o `case` em api-v1.ts:360-362, com os testes ligados a eles. `birthYearV1` fica, porque é usado pela resposta `birth-years` (admin-v1.ts:471).
Validação: `npx vitest run tests/student-portal/ui/birth-year tests/student-portal/ui/accounts/record-birth-v1.test.tsx` e `npm run typecheck`.

**Ganho**

Remove cerca de 90 linhas de fixture sem uso, um teste duplicado e uma asserção tautológica, e deixa de sugerir que existe escrita de ano de nascimento pelo ADM.

**Risco / cuidados da correção**

Baixo: só muda código de teste. Os dois consumidores da fixture não usam as partes removidas.

<details><summary>Notas da verificação</summary>

Verificador: O núcleo do achado procede. No código atual (HEAD a878a7e, igual a f0b1f6c fora de docs/), `apply` (69-93), `defaultWrite` (94-152), `receipts` (67), `bodies` (66/200/214), `props` (220-227), `BIRTH_CLASS_V1` (14) e a opção `write` (27) não têm consumidor. Os dois únicos usuários, birth-read-v1.test.ts e accounts/record-birth-v1.test.tsx, usam só accounts, client, reader, queries, writes, scopeVersion e defaultQuery. O servidor responde `invalid-request` a birth-write e birth-batch (api-v1.ts:360-362). Três pontos estavam errados. (1) `birthYearV1` não valida só o comando aposentado: valida também a resposta de leitura `birth-years` (admin-v1.ts:471) e `savedBirthV1` (admin-v1.ts:422), então continua vivo. O teste 36-53 cobre casos que contracts-v1.test.ts:331-334 não cobre: aceitação de 1900/2000/2026, dígitos de largura total, '2e03', '20.0', '0000' e espaço no fim. Apagar esse teste perde cobertura, e retirar `birthYearV1` do contrato quebraria a leitura. (2) A linha 80 não é tautológica. Ela protege contra uma regressão em que readAccountBirthV1, que recebe um client com capacidade de comando, passe a escrever. (3) `AdminResponseV1` está na linha 4 do import, não na 3.

</details>

---

### ENX-241 · BAIXA · Ramos e opções mortos em fixtures e helpers de teste (credenciais, publicação, personalizações)

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/credentials/fixtures-v1.ts:83-195`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/fixtures-v1.ts#L83-L195) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T8 |
| Outros locais | [`tests/student-portal/ui/publication/student-publication-v1.test.ts:42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/publication/student-publication-v1.test.ts#L42)<br>[`tests/student-portal/ui/publication/student-publication-v1.test.ts:66-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/publication/student-publication-v1.test.ts#L66-L69)<br>[`tests/student-portal/ui/settings/customizations-ui-fixture-827.ts:44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/customizations-ui-fixture-827.ts#L44)<br>[`tests/student-portal/ui/settings/customizations-ui-fixture-827.ts:121`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/customizations-ui-fixture-827.ts#L121)<br>[`src/features/student-portal-admin/credentials/student-credentials-v1.tsx:10-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/student-credentials-v1.tsx#L10-L22) |

**Evidência**

`````ts
credentials/fixtures-v1.ts:83 e 93-106: responde a `birth-years`, mas student-credentials-v1.test.ts:54 afirma `mock.queries.some((query) => query.operation === 'birth-years')).toBe(false)` e o código de credenciais não faz essa consulta (só há um comentário em class-qr-v1.tsx:15).
:128-135, checagem duplicada:
  if (!['qr-batch', 'qr-issue', 'qr-reprint'].includes(command.operation)) return …400;
  if (command.operation !== 'qr-batch' && command.operation !== 'qr-issue' && command.operation !== 'qr-reprint') throw new Error('synthetic-operation');
:189-195 `catalog: async () => ({ items: [...] })` em props, mas StudentCredentialsPropsV1 (student-credentials-v1.tsx:10-22) não tem `catalog`.
publication/student-publication-v1.test.ts:42 e 66-69: opção `materialize` que nenhum teste passa.
settings/customizations-ui-fixture-827.ts:44 e 121: `reject: … 'network'` e `if (state.reject === 'network') throw …`, que nenhum teste usa (só 'conflict', em customizations-ui-827.test.tsx:234).
`````

**Problema**

Esses ramos simulam consultas e props que o código atual não usa. O `catalog` é passado e ignorado sem erro de tipo, porque o objeto chega por variável e o TypeScript não aplica a checagem de propriedade excedente. Os ramos aumentam a superfície das fixtures e sugerem funcionalidades que não existem.

**Correção necessária (passo a passo, linha a linha)**

1) tests/student-portal/ui/credentials/fixtures-v1.ts:
   - Linha 83. ANTES: `if (query.operation !== 'accounts-read' && query.operation !== 'birth-years')`. DEPOIS: `if (query.operation !== 'accounts-read')`. Apagar as linhas 93-106 (ramo birth-years).
   - Linhas 128-135: manter só uma checagem, com o narrowing do TypeScript:
     if (command.operation !== 'qr-batch' && command.operation !== 'qr-issue' && command.operation !== 'qr-reprint')
       return qrJsonV1({ ...QR_META_V1, state: 'invalid-request' }, 400);
   - Apagar `catalog` em 189-195.
   - Ajustar o teste student-credentials-v1.test.ts:43-56: a asserção da linha 54 continua válida, porque a fixture passa a responder 400 a birth-years.
2) tests/student-portal/ui/publication/student-publication-v1.test.ts:42. ANTES: `options: { write?: …; materialize?: boolean } = {}`. DEPOIS: `options: { write?: … } = {}`. Nas linhas 66-69, apagar o `else if (options.materialize …)`.
3) tests/student-portal/ui/settings/customizations-ui-fixture-827.ts:44. ANTES: `reject: null as null | 'network' | 'conflict'`. DEPOIS: `reject: null as null | 'conflict'`. Apagar a linha 121.
Validação: `npx vitest run tests/student-portal/ui/credentials tests/live-data/credentials-live-v1.test.tsx tests/student-portal/ui/reconstruction-1101.test.tsx tests/student-portal/ui/publication tests/student-portal/ui/settings` e `npm run typecheck`.

**Ganho**

Remove cerca de 35 linhas de simulação sem uso, e as fixtures passam a refletir só o contrato realmente consumido.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Em credentials/fixtures-v1.ts, o ramo `birth-years` (83 e 93-106) não é exercitado. Os consumidores de qrMockV1 são qr-operation-v1.test.ts, student-credentials-v1.test.ts, live-data/credentials-live-v1.test.tsx e reconstruction-1101.test.tsx, e só student-credentials menciona 'birth-years', para afirmar que a consulta não acontece (linhas 54 e 87). A checagem dupla 128-135 é redundante. `catalog` (189-195) não existe em StudentCredentialsPropsV1 (10-22) e passa sem erro porque o objeto chega por variável, sem checagem de propriedade excedente. A opção `materialize` (student-publication-v1.test.ts:42 e 66-69) não é passada por nenhum teste. `reject: 'network'` (customizations-ui-fixture-827.ts:44 e 121) não é usado. O único uso de `reject` é `'conflict'` em customizations-ui-827.test.tsx:164, não na linha 234 citada na evidência, mas isso não afeta a correção. A correção é segura: a asserção da linha 54 continua válida com a fixture respondendo 400 a birth-years.

</details>

---

### ENX-242 · BAIXA · O ramo de assets do edge do Portal é inalcançável em produção (o _routes.json exclui /assets/*), e os testes validam um roteamento diferente do real

| Campo | Valor |
|---|---|
| Local | [`workers/student-portal/edge/[[path]].ts:21-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/edge/%5B%5Bpath%5D%5D.ts#L21-L133) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C46 |
| Outros locais | [`workers/student-portal/build-edge.mjs:35-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/build-edge.mjs#L35-L43)<br>[`server/student-portal/observability/metrics-v1.ts:165-170`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/metrics-v1.ts#L165-L170)<br>[`tests/student-portal/runtime/edge-assets-v1.test.ts:23-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/edge-assets-v1.test.ts#L23-L40)<br>[`tests/student-portal/frontend-foundation/harness-v1.ts:33-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-foundation/harness-v1.ts#L33-L38)<br>[`docs/student-portal/POST_PRODUCTION_MONITORING.md:68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/student-portal/POST_PRODUCTION_MONITORING.md#L68) |

**Evidência**

`````ts
edge/[[path]].ts:21-22: `// Every extension Vite emits for the Portal must be listed here ...` e `const ASSET_PATH_V1 = /^\/assets\/[A-Za-z0-9_.-]+\.(?:js|css|woff2?|png|svg|webp)$/u;`
edge:32 `if (ASSET_PATH_V1.test(pathname)) return 'asset';`, edge:87-88 `if (document || ASSET_PATH_V1.test(url.pathname)) return serveStaticV1(request, env, url, document);`, edge:110 `(!document && upstream.headers.get('Content-Type')?.includes('text/html'))`, edge:130-133 `document ? 'no-store' : 'public, max-age=31536000, immutable'`.
build-edge.mjs:40-43: `JSON.stringify({ version: 1, include: ['/*'], exclude: ['/assets/*'] })` e o comentário em 35-39: "The hashed files under /assets come straight from Pages, without a Function invocation". Pela documentação da Cloudflare (Pages Functions > Routing), o _routes.json controla quando a Function é chamada.
O teste que exercita o ramo roda o edge com `run_worker_first: true` (tests/student-portal/frontend-foundation/harness-v1.ts:33-38), algo que a produção não faz.
`````

**Problema**

Em produção, o Pages serve todo /assets/* direto, com os cabeçalhos do `_headers`, sem chamar a Function: build-edge.mjs:35-43 grava `_routes.json` = `{ version: 1, include: ['/*'], exclude: ['/assets/*'] }` e `_headers` com a CSP e o `Cache-Control: public, max-age=31536000, immutable` (linhas 44-59). Mesmo assim, o edge mantém um caminho completo para assets que nunca executa: ASSET_PATH_V1 e o comentário que obriga a listar toda extensão emitida pelo Vite (linhas 21-22), a família 'asset' (linha 32), o desvio `if (document || ASSET_PATH_V1.test(url.pathname))` (87-88) e, em serveStaticV1, o parâmetro `document`, a checagem de text/html, o resultado 'asset-miss' (108-115) e o Cache-Control immutable (130-133). A métrica (server/student-portal/observability/metrics-v1.ts:165 e 170) e o POST_PRODUCTION_MONITORING.md:68 apresentam 'asset'/'asset-miss' como sinais úteis, mas eles nunca são emitidos. Os testes workerd rodam o edge com `run_worker_first: true` (tests/student-portal/frontend-foundation/harness-v1.ts:33-38 e frontend-integration/harness-v1.ts:107-112) e conferem cabeçalhos de assets vindos do edge (assets.workerd.ts:28-35), ou seja, validam um roteamento que a produção não usa. O caminho real (Pages + _headers) só é conferido por comparação de texto em edge-static-assets-v1.test.ts. Uma correção feita só no edge passaria nos testes sem efeito em produção.

**Correção necessária (passo a passo, linha a linha)**

1) workers/student-portal/edge/[[path]].ts:
- linhas 21-22: remover o comentário e `const ASSET_PATH_V1 = ...`;
- linha 32: remover `if (ASSET_PATH_V1.test(pathname)) return 'asset';`;
- linha 83: `serveStaticV1(request, env, url, true)` → `serveStaticV1(request, env, url)`;
- linhas 87-88: `if (document || ASSET_PATH_V1.test(url.pathname))\n    return serveStaticV1(request, env, url, document);` → `if (document) return serveStaticV1(request, env, url);`;
- serveStaticV1 (92-138): remover o parâmetro `document: boolean` (97). As linhas 103-106 passam a ser incondicionais: `url.pathname = '/'; url.search = '';`. As linhas 108-115 viram `if (upstream.status !== 200) return [portalJsonV1(portalFailureV1('unavailable'), 404), 'document-miss'];`. As linhas 130-133 viram `response.headers.set('Cache-Control', 'no-store');`. Ajustar o comentário da linha 92 ("The page, served from ASSETS..."; os assets com hash vêm do Pages).
2) server/student-portal/observability/metrics-v1.ts: tirar 'asset' do enum de family (165) e 'asset-miss' do enum de result (170). Grep confirma que esses literais só aparecem no edge, nesse arquivo e nos testes abaixo.
3) Testes:
- tests/student-portal/runtime/edge-assets-v1.test.ts: remover o describe 'student portal edge assets' (23-40); remover as linhas da tabela com '/assets/...' (66, 68, 69-76, 85, 86-93, 94-100, 129-142); no teste 'keeps the response and its headers when logging fails' (199-215), trocar '/assets/logo-Ab12.webp' por '/' (ASSETS com text/html);
- tests/student-portal/runtime/edge-not-found-page-revisao.test.ts:63-64: remover a asserção do asset ou trocá-la por um caminho de API (em produção, /assets/* não chega à Function);
- tests/student-portal/security/metrics-v1.test.ts:116-117: usar family 'document' e result 'document-miss';
- harnesses tests/student-portal/frontend-foundation/harness-v1.ts:33-38 e tests/student-portal/frontend-integration/harness-v1.ts:107-112: reproduzir o roteamento de produção com `directory: 'node_modules/.cache/student-portal-edge'` (que contém index.html, `_headers` e `404.html`) e `run_worker_first: ['/*', '!/assets/*']`, já suportado pelo Miniflare instalado (index.js trata arrays e lê `_headers`). Conferir se `routerConfig: { has_user_worker: true }` não sobrescreve a conversão. Com isso, assets.workerd.ts:28-35 (immutable) e :51, e frontend-integration/composition.postgres.ts:348 ('/assets/not-found.js' → 404) passam a validar o caminho real.
4) docs/student-portal/POST_PRODUCTION_MONITORING.md:68: tirar `asset` e `asset-miss` das listas.
Validação: `npm run build:student-portal:bundle` e `npm run test:student-portal-runtime`, depois `npm run verify`/CI no head final. Depois do deploy, conferir que /assets/* em aluno.escolaieda.com responde 200 com CSP e Cache-Control immutable vindos do _headers. Risco: se alguém retirar a exclusão do _routes.json, /assets/* passa a responder 404 JSON pelo edge (falha visível); edge-static-assets-v1.test.ts:9-15 impede essa regressão.

**Ganho**

Menos código e menos testes de um caminho inexistente em produção. Os testes passam a rodar com o mesmo roteamento da produção, e some a falsa obrigação de manter a lista de extensões.

**Risco / cuidados da correção**

Baixo, desde que o _routes.json continue excluindo /assets/*: edge-static-assets-v1.test.ts:9-15 já trava isso. Se alguém retirar a exclusão, um /assets/* passaria a responder 404 JSON pelo edge (falha visível, sem exposição).

<details><summary>Notas da verificação</summary>

Verificador: O ramo é de fato inalcançável em produção. build-edge.mjs:40-43 grava `_routes.json` com `exclude: ['/assets/*']`, e edge-static-assets-v1.test.ts:9-15 trava essa exclusão. Como ASSET_PATH_V1 só casa caminhos /assets/..., o ramo 'asset', o resultado 'asset-miss' e o Cache-Control immutable do edge nunca acontecem em produção, e só os testes os exercitam (harness com `run_worker_first: true`). A correção proposta, porém, está incompleta e subestima o efeito nos testes. Remover ASSET_PATH_V1 faz `/assets/x.js` virar família 'other', e isso quebra edge-not-found-page-revisao.test.ts:63-64 (passa a servir a página 404 em vez de JSON), assets.workerd.ts:28-35/51, frontend-integration/composition.postgres.ts:348, o caso de edge-assets-v1.test.ts:129-142 e o teste de logging em 199-215, nenhum deles listado. Os harnesses servem os assets a partir de `student-portal-ui`, onde não existe `_headers`: trocar só o run_worker_first faria assets.workerd.ts perder o Cache-Control immutable. O Miniflare instalado (5.20261102.0-beta) aceita run_worker_first em array e lê `_headers` do diretório de assets, então o caminho é viável apontando o diretório para `student-portal-edge`. A severidade baixa se mantém.

</details>

---

### ENX-243 · BAIXA · O fetch padrão do Worker do Portal duplica o PortalSelfEntrypoint.fetch, e só testes o alcançam

| Campo | Valor |
|---|---|
| Local | [`workers/student-portal/index.ts:60-200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/index.ts#L60-L200) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C46 |
| Outros locais | [`wrangler.student-portal-edge.jsonc:27-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal-edge.jsonc#L27-L31)<br>[`wrangler.notas-onedrive-sync.jsonc:33-34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.notas-onedrive-sync.jsonc#L33-L34)<br>[`wrangler.jsonc:35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.jsonc#L35)<br>[`tests/student-portal/runtime/foundation.workerd.ts:195-270`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/foundation.workerd.ts#L195-L270) |

**Evidência**

`````ts
index.ts:63-70:
  override async fetch(request: Request): Promise<Response> {
    const response = await serveObservedPortalSelfV1(request, this.env, (promise) => this.ctx.waitUntil(promise));
    if (selfMayEnqueueLiveV1(request, response))
      this.ctx.waitUntil(dispatchPortalLiveEventsV1(this.env).catch(() => undefined));
    return response;
  }
index.ts:193-199: o mesmo corpo com `env`/`ctx` no lugar de `this.env`/`this.ctx`.
Todos os bindings para student-portal-production nomeiam um entrypoint: wrangler.student-portal-edge.jsonc:27-31 (PortalSelfEntrypoint), wrangler.jsonc:35 e wrangler.notas-onedrive-sync.jsonc:33-34 (PortalAdminEntrypoint e PortalSchedulerEntrypoint). E wrangler.student-portal.jsonc:6-7 tem `"workers_dev": false, "preview_urls": false`, sem rotas.
`````

**Problema**

Em produção, o handler fetch padrão não tem como ser chamado (sem rota, sem workers.dev, sem binding para o entrypoint padrão). Mesmo assim ele mantém uma cópia literal da lógica do PortalSelfEntrypoint, incluindo a decisão de disparar a drenagem live depois de ativação/logout. Os testes workerd que chamam o worker 'portal' diretamente (por exemplo tests/student-portal/runtime/foundation.workerd.ts:195-270) exercitam essa cópia, não o entrypoint usado em produção. Se uma correção for feita só em um dos dois, os testes podem passar enquanto a produção diverge.

**Correção necessária (passo a passo, linha a linha)**

1) index.ts: criar, perto da linha 59, um helper único:
   `function servePortalSelfWithLiveV1(request: Request, env: PortalWorkerEnv & PortalCompositionEnvV1, waitUntil: (promise: Promise<unknown>) => void): Promise<Response> { ... }`, com o corpo atual: chama serveObservedPortalSelfV1(request, env, waitUntil), testa selfMayEnqueueLiveV1 e, se for o caso, chama waitUntil(dispatchPortalLiveEventsV1(env).catch(() => undefined)) e devolve a resposta.
2) index.ts:63-70, DEPOIS: `override fetch(request: Request) { return servePortalSelfWithLiveV1(request, this.env, (p) => this.ctx.waitUntil(p)); }`
3) index.ts:193-199, DEPOIS: `fetch(request, env, ctx) { return servePortalSelfWithLiveV1(request, env, (p) => ctx.waitUntil(p)); },`
4) Manter o comentário da linha 191 (sem RPC admin no default/self).
Validação: `npm run typecheck` e `npm run test:student-portal-runtime`.

**Ganho**

Remove a duplicação e garante que os testes do worker padrão exercitem exatamente a lógica do entrypoint usado pelo edge em produção.

**Risco / cuidados da correção**

Muito baixo: refatoração mecânica sem mudança de comportamento.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O fetch padrão (index.ts:193-199) é cópia literal de PortalSelfEntrypoint.fetch (63-70), incluindo selfMayEnqueueLiveV1 e a drenagem live. Em produção, todos os bindings para student-portal-production nomeiam entrypoints: wrangler.student-portal-edge.jsonc:27-31 (PortalSelfEntrypoint), wrangler.jsonc:33-36 e wrangler.notas-onedrive-sync.jsonc:33-34 (Admin/Scheduler). wrangler.student-portal.jsonc não tem rotas e tem workers_dev/preview_urls desligados (linhas 7-8), então o fetch padrão só é alcançado nos testes (foundation.workerd.ts com `DEFAULT: 'portal'` e `workerForTest('portal')` nas linhas 191-215). O export padrão precisa continuar por causa de `scheduled`, por isso a refatoração com helper único é a opção correta e não muda o comportamento. O ganho é pequeno, mas real: os testes do worker padrão passam a exercitar a mesma lógica usada pelo edge. A severidade baixa está correta.

</details>

---

### ENX-244 · BAIXA · Ferramenta de prova temporária do Hyperdrive (#705) ainda mantida, com job manual que publica Worker com o token de deploy; usada pela última vez em 12/09/2026

| Campo | Valor |
|---|---|
| Local | [`workers/student-portal/prove-runtime.mjs:1-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/prove-runtime.mjs#L1-L86) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C46 |
| Outros locais | [`workers/student-portal/proof-cleanup.ts:1-33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/proof-cleanup.ts#L1-L33)<br>[`workers/student-portal/runtime-proof.ts:1-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/runtime-proof.ts#L1-L22)<br>[`server/student-portal/runtime/hyperdrive-proof-v1.ts:1-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/hyperdrive-proof-v1.ts#L1-L91)<br>[`tests/student-portal/runtime/proof-cleanup.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/proof-cleanup.test.ts)<br>[`tests/student-portal/runtime/migrations.postgres.ts:42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L42)<br>[`tests/student-portal/runtime/migrations.postgres.ts:428-449`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L428-L449)<br>[`.github/workflows/deploy-student-portal.yml:6-11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-student-portal.yml#L6-L11)<br>[`.github/workflows/deploy-student-portal.yml:143-176`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-student-portal.yml#L143-L176)<br>[`workers/student-portal/README.md:61-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/README.md#L61-L69) |

**Evidência**

`````js
prove-runtime.mjs:56-59 publica um Worker temporário (`execFileSync(process.execPath, [cli, 'deploy', '--config', configPath] ...)`) com `triggers: { crons: ['* * * * *'] }` (linha 49) e `hyperdrive: config.env.production.hyperdrive` (linha 47). runtime-proof.ts:15 chama `provePortalHyperdriveV1(env.PORTAL_DB, env.PROOF_RUN_ID)`. proof-cleanup.ts:11 fixa o ID da conta Cloudflare.
prove-runtime.mjs:12-16 repete a mesma validação de runId/nome de proof-cleanup.ts:8-14.
.github/workflows/deploy-student-portal.yml:6-11 (input prove_production_hyperdrive) e 143-176 (job runtime-proof, `environment: production`, `CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_DEPLOY_TOKEN }}`, checkout nas linhas 151-152 sem `persist-credentials: false`).
`gh run list --workflow deploy-student-portal.yml --event workflow_dispatch`: só 3 execuções manuais, a última em 2026-09-23.
O Portal usa o mesmo Hyperdrive PORTAL_DB continuamente em produção (wrangler.student-portal.jsonc:51, cron e logins), e a prova de role/ACL também roda no CI local (tests/student-portal/runtime/migrations.postgres.ts:428-449).
`````

**Problema**

A ferramenta foi criada para uma comprovação única de provisionamento, antes de o Portal entrar em produção (workers/student-portal/README.md:61-69, "Prova Hyperdrive privada e temporária — #705"). Fluxo: prove-runtime.mjs:34-59 publica um Worker temporário com `hyperdrive: config.env.production.hyperdrive` e `triggers: { crons: ['* * * * *'] }`, acompanha o resultado por `wrangler tail` e o apaga via API (proof-cleanup.ts:15-31, com o ID de conta fixado na linha 11). As únicas execuções reais da prova foram em 12/09/2026 (runs 34712751983 e 34713789978). Hoje o binding PORTAL_DB é exercido o tempo todo pela produção (logins, cron e reserva), e cada conexão já recusa role diferente de student_portal_app (server/student-portal/runtime/database-v1.ts:54-55). Continuam no repositório: 3 arquivos em workers/student-portal (139 linhas), server/student-portal/runtime/hyperdrive-proof-v1.ts (91 linhas), tests/student-portal/runtime/proof-cleanup.test.ts (53 linhas), um caso em tests/student-portal/runtime/migrations.postgres.ts:428-449 e o job manual runtime-proof (.github/workflows/deploy-student-portal.yml:143-176). O job roda `npm run verify`, publica um Worker com secrets.CLOUDFLARE_DEPLOY_TOKEN no ambiente production e faz checkout sem `persist-credentials: false` (151-152), ao contrário do job vizinho (124-126). A prova ainda acrescenta uma única verificação que nada mais faz contra a produção: confirmar, pelo binding real, que a role não tem CREATE em student_portal nem USAGE em gradebook (hyperdrive-proof-v1.ts:27-35). Cabe ao responsável decidir se essa checagem manual ainda vale o código e o caminho de publicação com token de produção. A validação de runId/nome em prove-runtime.mjs:12-16 repete a de proof-cleanup.ts:8-10.

**Correção necessária (passo a passo, linha a linha)**

Primeiro, a decisão do responsável: confirmar que a prova remota não será mais repetida. As ACLs negativas continuam cobertas no CI pelos demais casos de tests/student-portal/runtime/migrations.postgres.ts, e as migrations são as mesmas aplicadas em produção.

Se confirmar a remoção:
1) Apagar workers/student-portal/prove-runtime.mjs, workers/student-portal/proof-cleanup.ts, workers/student-portal/runtime-proof.ts e server/student-portal/runtime/hyperdrive-proof-v1.ts. Grep por 'hyperdrive-proof-v1|provePortalHyperdriveV1|deletePortalProof|runtime-proof|prove-runtime|PORTAL_PROOF_V1|prove_production_hyperdrive' encontra só esses arquivos, os testes abaixo, o workflow e o README.
2) Apagar tests/student-portal/runtime/proof-cleanup.test.ts. Em tests/student-portal/runtime/migrations.postgres.ts, remover o import da linha 42 e o caso 'runs the synthetic deployment proof and removes its committed row' (linhas 428-449).
3) .github/workflows/deploy-student-portal.yml: remover o bloco `inputs: prove_production_hyperdrive` (linhas 7-11; `workflow_dispatch:` pode ficar sem inputs) e o job `runtime-proof` inteiro (linhas 143-176). Nenhum outro job depende dele (é o último e não aparece em `needs`).
4) workers/student-portal/README.md: remover a seção das linhas 61-69 e a menção a "prova Hyperdrive" na linha 59. O histórico continua na issue #705 e no git.

Se preferir manter a ferramenta:
(a) prove-runtime.mjs:12-16: remover a validação duplicada, porque deletePortalProof (proof-cleanup.ts:8-14) já valida runId, nome, conta e token;
(b) deploy-student-portal.yml:151-152: acrescentar `with:\n  persist-credentials: false` ao checkout. O `git ls-remote origin` da linha 164 funciona sem credencial em repositório público.

Validação: `npm run typecheck`, `npm run test:student-portal-postgres` (CI) e `npm run verify`/CI no head final. Conferir que o workflow continua válido (actionlint, se disponível) e que o deploy oficial (deploy-cloudflare-pages.yml) não referencia o job removido.

**Ganho**

Remove ~230 linhas e um caminho manual que publica Workers com o token de deploy de produção, e elimina o risco de sobrar um Worker temporário com cron por minuto.

**Risco / cuidados da correção**

Baixo. A ferramenta não participa do deploy oficial. A perda é a possibilidade de repetir a prova sintética remota, que o responsável deve confirmar como desnecessária.

<details><summary>Notas da verificação</summary>

Verificador: A ferramenta existe como descrito: prove-runtime.mjs (86 linhas), proof-cleanup.ts (32), runtime-proof.ts (21), hyperdrive-proof-v1.ts (91), proof-cleanup.test.ts (53) e o caso de migrations.postgres.ts:428-449, além do job runtime-proof (deploy-student-portal.yml:143-176, com CLOUDFLARE_DEPLOY_TOKEN e checkout sem persist-credentials:false nas linhas 151-152, ao contrário do job da linha 124-126). `gh run list` mostra as execuções reais da prova em 12/09/2026 (34712751983 com falha e 34713789978 com sucesso), mais uma execução manual em 23/09 numa branch, onde a prova não se aplica. Ajustes necessários: (1) não é exato dizer que a prova não traz informação nova. O runtime confere só current_user (server/student-portal/runtime/database-v1.ts:54-55). A ausência de CREATE em student_portal e de USAGE em gradebook pelo binding real só é verificada por hyperdrive-proof-v1.ts:27-35 (no CI isso fica no banco local). Por isso a remoção é decisão do responsável, não limpeza óbvia. (2) O risco de sobrar um Worker com cron foi exagerado: runtime-proof.ts:13-14 retorna sem trabalho depois do prazo, então o custo é desprezível. (3) O arquivo termina na linha 86, não na 87. A severidade baixa se mantém.

</details>

---

### ENX-245 · INFO · Fixtures sintéticas de teste moram em shared/ (árvore de contratos de produção)

| Campo | Valor |
|---|---|
| Local | [`shared/student-portal-contracts/fixtures-v1.ts:1-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/fixtures-v1.ts#L1-L51) |
| Categoria | codigo-morto |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C23 |
| Outros locais | [`src/student-portal-admin-preview/preview-fetch-v1.tsx:90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal-admin-preview/preview-fetch-v1.tsx#L90)<br>[`shared/student-portal-contracts/core-v1.ts:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/core-v1.ts#L4) |

**Evidência**

`````ts
fixtures-v1.ts:6 '// Invented examples; never generated from school records. Not runtime seed data.'
:7 SYNTHETIC_ID_V1, :8 SYNTHETIC_QR_V1 = `https://aluno.escolaieda.com/access#v1.${...}`, :9-22 EMPTY_CALENDAR_V1, :23-51 SYNTHETIC_SELF_V1.
Grep: SYNTHETIC_ID_V1, EMPTY_CALENDAR_V1 e SYNTHETIC_SELF_V1 têm 0 importadores de produção (17, 4 e 18 arquivos de teste); SYNTHETIC_QR_V1 só é importado pelo preview src/student-portal-admin-preview/preview-fetch-v1.tsx:90, que já importa outras fixtures direto de tests/ (linhas 10, 11 e 82). 92 arquivos de teste importam este módulo.
`````

**Problema**

shared/student-portal-contracts/fixtures-v1.ts guarda apenas dados inventados para testes ('// Invented examples; never generated from school records. Not runtime seed data.', linha 6): SYNTHETIC_ID_V1 (7), SYNTHETIC_QR_V1 (8), EMPTY_CALENDAR_V1 (9-22) e SYNTHETIC_SELF_V1 (23-51). Nenhum código de produção o importa. Os consumidores são 40 arquivos de teste e o preview local src/student-portal-admin-preview/preview-fetch-v1.tsx:90, que já importa outras fixtures direto de tests/ (linhas 6-11 e 82). Mantê-lo junto dos contratos mistura dados de teste com o contrato compartilhado (critério C2). Além disso, SYNTHETIC_QR_V1 repete a origem 'https://aluno.escolaieda.com' como literal em vez de usar PORTAL_ORIGIN_V1 (core-v1.ts:4).

**Correção necessária (passo a passo, linha a linha)**

1) Mover com git mv shared/student-portal-contracts/fixtures-v1.ts para tests/student-portal/fixtures/contracts-fixtures-v1.ts e ajustar os imports internos do arquivo (linhas 1-4) para os novos caminhos relativos: '../../../shared/school-time-zone-v1', '../../../shared/student-portal-contracts/policy-v1' e '../../../shared/student-portal-contracts/self-v1'.
2) Atualizar os 40 arquivos de tests/ que importam 'shared/student-portal-contracts/fixtures-v1' (listar com: grep -rln "contracts/fixtures-v1" tests) para o novo caminho relativo.
3) src/student-portal-admin-preview/preview-fetch-v1.tsx:90: 'import { SYNTHETIC_QR_V1 } from "../../tests/student-portal/fixtures/contracts-fixtures-v1";' (o preview já depende de tests/).
4) Linha 8 do arquivo movido: trocar o literal por `${PORTAL_ORIGIN_V1}/access#v1.${'a'.repeat(43)}.1.${'b'.repeat(43)}`, importando PORTAL_ORIGIN_V1 de shared/student-portal-contracts/core-v1.
5) Conferir que nenhum entrypoint de produção (vite.config.ts, vite.student-portal.config.ts, workers/*, functions/*) passa a importar de tests/. Só o preview (vite.admin-preview.config.ts) já faz isso. Validar com npm run verify.

**Ganho**

shared/ fica só com contrato de produção; o QR sintético segue a origem oficial.

**Risco / cuidados da correção**

Baixo: mudança mecânica de caminhos, conferida pelo typecheck.

<details><summary>Notas da verificação</summary>

Verificador: O fato principal procede: o arquivo é declaradamente sintético (linha 6), não tem importador de produção e só é usado por testes e pelo preview local (preview-fetch-v1.tsx:90, que já importa fixtures de tests/ nas linhas 6-11 e 82). Mas a contagem está errada: são 40 arquivos de teste que importam o módulo, não 92 (Grep 'contracts/fixtures-v1' em tests/). O ganho é só organizacional, porque o módulo não entra em nenhum bundle de produção. O risco de importação por engano é especulativo, e uma troca futura de PORTAL_ORIGIN_V1 seria detectada pelos próprios testes. A severidade correta é info.

</details>

---

### ENX-246 · INFO · Parametrizações que não variam nada: it.each com largura ignorada pelo JSDOM e it.each de um único caso

| Campo | Valor |
|---|---|
| Local | [`tests/live-data/stable-read-status-v1.test.tsx:8-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/stable-read-status-v1.test.tsx#L8-L35) |
| Categoria | simplificacao |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`tests/observability/system-health-ui-v1.test.tsx:115`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/system-health-ui-v1.test.tsx#L115) |

**Evidência**

`````tsx
stable-read-status-v1.test.tsx:8 `it.each([250, 1200])('keeps the same text footprint and following content at width %i', (width) => {` com `<section style={{ width }}>` e o comentário da linha 34 `// JSDOM proves stable DOM/CSS visibility, not browser geometry or cumulative layout shift.`
system-health-ui-v1.test.tsx:115 `it.each(['area.saude'])('does not read monitoring without %s', async (capability) => {`
`````

**Problema**

No primeiro caso, o JSDOM não faz layout, então as duas execuções são idênticas e a largura não muda nada: o teste roda duas vezes à toa e sugere uma cobertura geométrica que não existe. No segundo, o it.each tem um caso só, provavelmente resto de uma lista anterior.

**Correção necessária (passo a passo, linha a linha)**

stable-read-status-v1.test.tsx:8-15: ANTES `it.each([250, 1200])('… at width %i', (width) => { const View = … <section style={{ width }}>` → DEPOIS `it('keeps the same text footprint and following content', () => { const View = … <section>`.
system-health-ui-v1.test.tsx:115-126: ANTES `it.each(['area.saude'])('does not read monitoring without %s', async (capability) => {` → DEPOIS `it('does not read monitoring without area.saude', async () => { const capability = 'area.saude';`.
Validação: `npx vitest run tests/live-data/stable-read-status-v1.test.tsx tests/observability/system-health-ui-v1.test.tsx`.

**Ganho**

Testes mais claros, sem uma execução duplicada.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. tests/live-data/stable-read-status-v1.test.tsx:8 parametriza a largura (`it.each([250, 1200])` e `<section style={{ width }}>`), mas o jsdom não calcula layout, como o próprio comentário da linha 34 admite. As duas execuções são idênticas. tests/observability/system-health-ui-v1.test.tsx:115 tem `it.each(['area.saude'])` com um único caso. A correção é trivial e sem risco, e a severidade info é adequada.

</details>

---
