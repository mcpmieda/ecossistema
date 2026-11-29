# Código morto, desnecessário e simplificações

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 311 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 11 · BAIXA: 295 · INFO: 5

Parte 4 de 4.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [ENX-234](04-codigo-morto-e-enxugamento-parte-4.md#enx-234--baixa--transporte-http-duplicado-incidentsclient-v1ts-e-scheduleclient-v1ts-reimplementam-frequencyjsonv2-com-leitura-do-corpo-inteiro-antes-do-limite) | BAIXA | Transporte HTTP duplicado: incidents/client-v1.ts (e schedule/client-v1.ts) reimplementam frequencyJsonV2 com leitura do corpo inteiro antes do limite | [`src/features/student-portal/incidents/client-v1.ts:45-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/incidents/client-v1.ts#L45-L89) |
| [ENX-235](04-codigo-morto-e-enxugamento-parte-4.md#enx-235--baixa--agrupamento-de-aulas-e-marcas-por-dia-duplicado-na-página-de-frequência-com-mesclagem-de-turno-lido-duas-vezes-inalcançável-e-reordenações-redundantes) | BAIXA | Agrupamento de aulas e marcas por dia duplicado na página de Frequência, com mesclagem de "turno lido duas vezes" inalcançável e reordenações redundantes | [`src/features/student-portal/redesign/frequency-page-v3.tsx:132-959`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L132-L959) |
| [ENX-236](04-codigo-morto-e-enxugamento-parte-4.md#enx-236--baixa--abas-boletimdisciplina-do-workspace-são-sempre-renderizadas-e-sempre-ocultadas-por-redesign-v3css-navegação-testada-só-em-jsdom) | BAIXA | Abas 'Boletim/Disciplina' do workspace são sempre renderizadas e sempre ocultadas por redesign-v3.css (navegação testada só em jsdom) | [`src/features/student-portal/redesign/redesign-v3.css:102-105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L102-L105) |
| [ENX-237](04-codigo-morto-e-enxugamento-parte-4.md#enx-237--baixa--declarações-e-marcações-mortasredundantes-no-css-do-portal-cover-sempre-presente-fundo-nunca-visível-gap-sobrescrito-separador-escondido-classe-sem-regra) | BAIXA | Declarações e marcações mortas/redundantes no CSS do Portal (cover sempre presente, fundo nunca visível, gap sobrescrito, separador escondido, classe sem regra) | [`src/features/student-portal/redesign/redesign-v3.css:159-1850`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L159-L1850) |
| [ENX-238](04-codigo-morto-e-enxugamento-parte-4.md#enx-238--baixa--blocos-duplicados-do-relógio-compacto-pa3-now-e-pa3-countdown-em-redesign-v3css) | BAIXA | Blocos duplicados do relógio compacto (.pa3-now e .pa3-countdown) em redesign-v3.css | [`src/features/student-portal/redesign/redesign-v3.css:1025-1220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L1025-L1220) |
| [ENX-239](04-codigo-morto-e-enxugamento-parte-4.md#enx-239--baixa--campo-today-da-resposta-do-horário-é-calculado-no-sql-validado-e-devolvido-mas-nunca-usado) | BAIXA | Campo `today` da resposta do Horário é calculado no SQL, validado e devolvido, mas nunca usado | [`src/features/student-portal/schedule/client-v1.ts:43-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/schedule/client-v1.ts#L43-L89) |
| [ENX-240](04-codigo-morto-e-enxugamento-parte-4.md#enx-240--baixa--cliente-do-horário-duplica-o-requestv1-do-cliente-de-ocorrências-e-o-prazo-de-15-s-fica-pendurado-após-cada-resposta) | BAIXA | Cliente do Horário duplica o requestV1 do cliente de Ocorrências (e o prazo de 15 s fica pendurado após cada resposta) | [`src/features/student-portal/schedule/client-v1.ts:51-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/schedule/client-v1.ts#L51-L91) |
| [ENX-241](04-codigo-morto-e-enxugamento-parte-4.md#enx-241--baixa--avisos-do-portal-ajuste-de-relógio-duplicado-e-estado-entendi-sincronizado-por-efeito) | BAIXA | Avisos do Portal: ajuste de relógio duplicado e estado "Entendi" sincronizado por efeito | [`src/features/student-portal/shell/portal-notices-v1.tsx:27-306`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/portal-notices-v1.tsx#L27-L306) |
| [ENX-242](04-codigo-morto-e-enxugamento-parte-4.md#enx-242--baixa--declarações-base-do-herói-e-da-folha-sempre-sobrescritas-pelas-três-faixas-de-media-query-css-morto-e-lacuna-767768px) | BAIXA | Declarações-base do herói e da folha sempre sobrescritas pelas três faixas de media query (CSS morto e lacuna 767–768px) | [`src/features/student-portal/shell/student-shell-v1.css:129-553`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L129-L553) |
| [ENX-243](04-codigo-morto-e-enxugamento-parte-4.md#enx-243--baixa--prop-logo-nunca-é-passada-e-as-regras-css--div-para-ela-não-se-aplicam-a-nada) | BAIXA | Prop `logo` nunca é passada e as regras CSS `> div` para ela não se aplicam a nada | [`src/features/student-portal/shell/student-shell-v1.tsx:50-456`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L50-L456) |
| [ENX-244](04-codigo-morto-e-enxugamento-parte-4.md#enx-244--baixa--ramos-de-studentportalpagev1-que-a-produção-nunca-alcança-esqueleto-de-carregamento-estado-maintenance-e-hero-no-ramo-de-erro) | BAIXA | Ramos de StudentPortalPageV1 que a produção nunca alcança: esqueleto de carregamento, estado 'maintenance' e hero no ramo de erro | [`src/features/student-portal/shell/student-shell-v1.tsx:383-541`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L383-L541) |
| [ENX-245](04-codigo-morto-e-enxugamento-parte-4.md#enx-245--baixa--estilos-e-espaço-inferior-reservados-para-a-barra-flutuante-boletimdisciplina-que-está-sempre-oculta-em-produção) | BAIXA | Estilos e espaço inferior reservados para a barra flutuante Boletim/Disciplina, que está sempre oculta em produção | [`src/features/student-portal/workspace/student-workspace-v1.css:1-707`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1-L707) |
| [ENX-246](04-codigo-morto-e-enxugamento-parte-4.md#enx-246--baixa--seletor-que-nunca-casa-declarações-base-sempre-sobrescritas-e-bloco-de-movimento-reduzido-duplicado) | BAIXA | Seletor que nunca casa, declarações-base sempre sobrescritas e bloco de movimento reduzido duplicado | [`src/features/student-portal/workspace/student-workspace-v1.css:8-2639`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L8-L2639) |
| [ENX-247](04-codigo-morto-e-enxugamento-parte-4.md#enx-247--baixa--escadas-de-nth-child-para-os-atrasos-da-lista-do-boletim-podem-virar-uma-variável-por-linha) | BAIXA | Escadas de :nth-child para os atrasos da lista do Boletim podem virar uma variável por linha | [`src/features/student-portal/workspace/student-workspace-v1.css:143-1220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L143-L1220) |
| [ENX-248](04-codigo-morto-e-enxugamento-parte-4.md#enx-248--baixa--variáveis-css-definidas-e-nunca-lidas---pa-score--parte-de-data-band-e-var--pa-band-ink-que-sempre-cai-no-fallback) | BAIXA | Variáveis CSS definidas e nunca lidas (--pa-score-*, parte de [data-band]) e var(--pa-band-ink) que sempre cai no fallback | [`src/features/student-portal/workspace/student-workspace-v1.css:247-303`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L247-L303) |
| [ENX-249](04-codigo-morto-e-enxugamento-parte-4.md#enx-249--baixa--regras-dos-cartões-de-período-pa-period-tab-sobrescritas-ou-repetidas-sem-efeito) | BAIXA | Regras dos cartões de período (.pa-period-tab) sobrescritas ou repetidas sem efeito | [`src/features/student-portal/workspace/student-workspace-v1.css:1035-1477`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1035-L1477) |
| [ENX-250](04-codigo-morto-e-enxugamento-parte-4.md#enx-250--baixa--halo-pulsante-e-demais-estilos-base-do-chip-brilhante-e-parte-do-excelente-nunca-são-aplicados) | BAIXA | Halo pulsante e demais estilos-base do chip 'Brilhante' (e parte do 'Excelente') nunca são aplicados | [`src/features/student-portal/workspace/student-workspace-v1.css:1627-1768`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1627-L1768) |
| [ENX-251](04-codigo-morto-e-enxugamento-parte-4.md#enx-251--baixa--prop-profile-do-workspace-é-sempre-null-em-produção-código-usado-só-por-teste) | BAIXA | Prop `profile` do workspace é sempre null em produção (código usado só por teste) | [`src/features/student-portal/workspace/student-workspace-v1.tsx:408-465`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L408-L465) |
| [ENX-252](04-codigo-morto-e-enxugamento-parte-4.md#enx-252--baixa--fallback-para-o-campo-legado-closingsummary-nunca-é-usado-com-o-servidor-atual) | BAIXA | Fallback para o campo legado `closingSummary` nunca é usado com o servidor atual | [`src/features/student-portal/workspace/student-workspace-v1.tsx:458-461`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L458-L461) |
| [ENX-253](04-codigo-morto-e-enxugamento-parte-4.md#enx-253--baixa--markbandv1-duplica-a-regra-de-brilhante--90-que-já-existe-em-isbrilliantmarkv1) | BAIXA | markBandV1 duplica a regra de 'Brilhante' (≥ 90%) que já existe em isBrilliantMarkV1 | [`src/features/student-portal/workspace/student-workspace-v1.tsx:709-719`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L709-L719) |
| [ENX-254](04-codigo-morto-e-enxugamento-parte-4.md#enx-254--baixa--scoreheadv1-recalcula-periodstatusv1-seis-vezes-e-a-nota-de-referência-duas-vezes-por-render) | BAIXA | ScoreHeadV1 recalcula periodStatusV1 seis vezes e a nota de referência duas vezes por render | [`src/features/student-portal/workspace/student-workspace-v1.tsx:1497-1562`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1497-L1562) |
| [ENX-255](04-codigo-morto-e-enxugamento-parte-4.md#enx-255--baixa--condição-redundante-na-composição-do-quantitativo-com-a-para) | BAIXA | Condição redundante na composição do quantitativo com a PARA | [`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:213-219`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L213-L219) |
| [ENX-256](04-codigo-morto-e-enxugamento-parte-4.md#enx-256--baixa--avisos-calculados-pelo-motor-viajam-em-warningcodes-mas-nenhuma-tela-os-lê) | BAIXA | Avisos calculados pelo motor viajam em `warningCodes` mas nenhuma tela os lê | [`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:222-256`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L222-L256) |
| [ENX-257](04-codigo-morto-e-enxugamento-parte-4.md#enx-257--baixa--motor-tem-ramos-inalcançáveis-desde-que-a-cobertura-passou-a-ser-sempre-completa-bn-dec-042) | BAIXA | Motor tem ramos inalcançáveis desde que a cobertura passou a ser sempre completa (BN-DEC-042) | [`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:342-395`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L342-L395) |
| [ENX-258](04-codigo-morto-e-enxugamento-parte-4.md#enx-258--baixa--máximo-anual-e-fórmula-de-atinge-o-mínimo-reimplementados-fora-do-helper-único-do-núcleo) | BAIXA | Máximo anual e fórmula de 'atinge o mínimo' reimplementados fora do helper único do núcleo | [`src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts:7-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts#L7-L22) |
| [ENX-259](04-codigo-morto-e-enxugamento-parte-4.md#enx-259--baixa--auditpendingsnapshotv1-é-export-de-produção-usado-só-pelo-teste) | BAIXA | `auditPendingSnapshotV1` é export de produção usado só pelo teste | [`src/platform/audit-pending-v1.ts:35-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L35-L37) |
| [ENX-260](04-codigo-morto-e-enxugamento-parte-4.md#enx-260--baixa--três-arquivos-de-repasse-sem-lógica-brand-marktsx-gradebook-council-surfacetsx-e-gradebook-workspace-pagetsx) | BAIXA | Três arquivos de repasse sem lógica: brand-mark.tsx, gradebook-council-surface.tsx e gradebook-workspace-page.tsx | [`src/platform/gradebook-workspace-page.tsx:1-5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-page.tsx#L1-L5) |
| [ENX-261](04-codigo-morto-e-enxugamento-parte-4.md#enx-261--baixa--mapa-de-áreas-do-banco-repetido-em-quatro-estruturas-e-pré-carga-de-áreas-que-a-pessoa-não-pode-abrir) | BAIXA | Mapa de áreas do Banco repetido em quatro estruturas e pré-carga de áreas que a pessoa não pode abrir | [`src/platform/gradebook-workspace-shell.tsx:131-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L131-L160) |
| [ENX-262](04-codigo-morto-e-enxugamento-parte-4.md#enx-262--baixa--abas-internas-do-banco-tablist-teclado-refs-ficam-ocultas-por-css-em-produção-e-só-os-testes-as-usam) | BAIXA | Abas internas do Banco (tablist, teclado, refs) ficam ocultas por CSS em produção e só os testes as usam | [`src/platform/gradebook-workspace-shell.tsx:223-351`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L223-L351) |
| [ENX-263](04-codigo-morto-e-enxugamento-parte-4.md#enx-263--baixa--exports-sem-consumidor-externo-ou-usados-só-por-testes-nos-módulos-do-lote) | BAIXA | Exports sem consumidor externo ou usados só por testes nos módulos do lote | [`src/platform/groups-client-v1.ts:10-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/groups-client-v1.ts#L10-L79) |
| [ENX-264](04-codigo-morto-e-enxugamento-parte-4.md#enx-264--baixa--validação-de-e-mail-aviso-noticev1-e-normalização-de-texto-duplicados-nas-telas-de-acessosgrupos) | BAIXA | Validação de e-mail, aviso (NoticeV1) e normalização de texto duplicados nas telas de Acessos/Grupos | [`src/platform/groups-setting-v1.tsx:50-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/groups-setting-v1.tsx#L50-L93) |
| [ENX-265](04-codigo-morto-e-enxugamento-parte-4.md#enx-265--baixa--guarddraft-na-lateral-é-redundante-e-bloqueia-ctrlcmdclique-para-abrir-área-em-nova-aba) | BAIXA | guardDraft na lateral é redundante e bloqueia Ctrl/Cmd+clique para abrir área em nova aba | [`src/platform/navigation.tsx:141-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L141-L143) |
| [ENX-266](04-codigo-morto-e-enxugamento-parte-4.md#enx-266--baixa--duas-barreiras-de-erro-empilhadas-no-banco-a-externa-areaerrorboundaryv1-nunca-recebe-erros) | BAIXA | Duas barreiras de erro empilhadas no Banco: a externa (AreaErrorBoundaryV1) nunca recebe erros | [`src/platform/pages.tsx:313-318`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L313-L318) |
| [ENX-267](04-codigo-morto-e-enxugamento-parte-4.md#enx-267--baixa--correlationid-do-estado-de-erro-da-plataforma-nunca-é-preenchido-o-chip-correlação-do-app-é-inalcançável) | BAIXA | correlationId do estado de erro da plataforma nunca é preenchido; o chip 'Correlação' do App é inalcançável | [`src/platform/platform-data-v2.ts:7-10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/platform-data-v2.ts#L7-L10) |
| [ENX-268](04-codigo-morto-e-enxugamento-parte-4.md#enx-268--baixa--componente-emptystate-e-seu-css-não-são-usados-em-lugar-nenhum) | BAIXA | Componente EmptyState e seu CSS não são usados em lugar nenhum | [`src/platform/presentation.tsx:7-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/presentation.tsx#L7-L31) |
| [ENX-269](04-codigo-morto-e-enxugamento-parte-4.md#enx-269--baixa--categoria-configuração-e-ícone-configuration-da-busca-nunca-são-produzidos-ramo-morto) | BAIXA | Categoria 'Configuração' e ícone 'configuration' da busca nunca são produzidos (ramo morto) | [`src/platform/search-model.ts:10-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search-model.ts#L10-L22) |
| [ENX-270](04-codigo-morto-e-enxugamento-parte-4.md#enx-270--baixa--estilo-do-contador-de-pendências-duplicado-entre-a-coluna-lateral-e-as-abas-de-seção) | BAIXA | Estilo do contador de pendências duplicado entre a coluna lateral e as abas de seção | [`src/platform/section-links-v1.css:7-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/section-links-v1.css#L7-L22) |
| [ENX-271](04-codigo-morto-e-enxugamento-parte-4.md#enx-271--baixa--três-implementações-do-mesmo-leitor-periódico-da-coluna-lateral-saúde-conciliação-auditoria) | BAIXA | Três implementações do mesmo leitor periódico da coluna lateral (saúde, Conciliação, Auditoria) | [`src/platform/sidebar-health-v1.ts:16-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/sidebar-health-v1.ts#L16-L83) |
| [ENX-272](04-codigo-morto-e-enxugamento-parte-4.md#enx-272--baixa--aliases-birthpublication-em-studentportalhref-e-no-tipo-studentportalsection-só-são-exercitados-por-testes) | BAIXA | Aliases 'birth'/'publication' em studentPortalHref e no tipo StudentPortalSection só são exercitados por testes | [`src/platform/student-portal-module.ts:37-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/student-portal-module.ts#L37-L52) |
| [ENX-273](04-codigo-morto-e-enxugamento-parte-4.md#enx-273--baixa--seções-legadas-birth-e-publication-em-studentportalsection-só-são-exercitadas-pelo-teste-reconstruction-1101) | BAIXA | Seções legadas 'birth' e 'publication' em StudentPortalSection só são exercitadas pelo teste reconstruction-1101 | [`src/platform/student-portal-module.ts:37-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/student-portal-module.ts#L37-L51) |
| [ENX-274](04-codigo-morto-e-enxugamento-parte-4.md#enx-274--baixa--withstudentportalmodule-repete-no-cliente-o-filtro-que-o-servidor-já-aplica-ao-painel-do-aluno) | BAIXA | withStudentPortalModule repete no cliente o filtro que o servidor já aplica ao Painel do Aluno | [`src/platform/student-portal-module.ts:53-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/student-portal-module.ts#L53-L61) |
| [ENX-275](04-codigo-morto-e-enxugamento-parte-4.md#enx-275--baixa--dupla-ativação-nas-análises-da-saúde-aba-selecionada-e-dentro-dela-botão-ver) | BAIXA | Dupla ativação nas análises da Saúde: aba selecionada e, dentro dela, botão 'Ver …' | [`src/platform/system-health-analysis-v1.tsx:16-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-analysis-v1.tsx#L16-L40) |
| [ENX-276](04-codigo-morto-e-enxugamento-parte-4.md#enx-276--baixa--prop-intervalms-e-o-contexto-liverefreshintervalv1-de-liverefreshscopev1-são-usados-só-por-testes) | BAIXA | Prop `intervalMs` e o contexto LiveRefreshIntervalV1 de LiveRefreshScopeV1 são usados só por testes | [`src/shared/live-data/live-refresh-scope-v1.ts:3-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-scope-v1.ts#L3-L38) |
| [ENX-277](04-codigo-morto-e-enxugamento-parte-4.md#enx-277--baixa--campos-requested-e-settledat-do-agendador-são-gravados-e-nunca-lidos) | BAIXA | Campos `requested` e `settledAt` do agendador são gravados e nunca lidos | [`src/shared/live-data/live-refresh-v1.ts:10-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-v1.ts#L10-L216) |
| [ENX-278](04-codigo-morto-e-enxugamento-parte-4.md#enx-278--baixa--banco-de-notas-tem-dois-boundaries-de-erro-aninhados-com-comportamentos-opostos-o-areaerrorboundaryv1-externo-nunca-atua-e-seu-comentário-contradiz-o-interno) | BAIXA | Banco de notas tem dois boundaries de erro aninhados com comportamentos opostos; o AreaErrorBoundaryV1 externo nunca atua e seu comentário contradiz o interno | [`src/shared/ui/area-error-boundary-v1.tsx:18-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/area-error-boundary-v1.tsx#L18-L48) |
| [ENX-279](04-codigo-morto-e-enxugamento-parte-4.md#enx-279--baixa--exports-sem-consumidor-externo-pushstepv1-e-last_address_key_v1) | BAIXA | Exports sem consumidor externo: pushStepV1 e LAST_ADDRESS_KEY_V1 | [`src/shared/ui/history-step-v1.ts:73-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/history-step-v1.ts#L73-L81) |
| [ENX-280](04-codigo-morto-e-enxugamento-parte-4.md#enx-280--baixa--código-morto-e-duplicado-em-preview-fetch-v1-rota-apime-inalcançável-export-sem-uso-tipo-e-comentário-repetidos-ramo-null-impossível) | BAIXA | Código morto e duplicado em preview-fetch-v1: rota /api/me inalcançável, export sem uso, tipo e comentário repetidos, ramo null impossível | [`src/student-portal-admin-preview/preview-fetch-v1.tsx:262-268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal-admin-preview/preview-fetch-v1.tsx#L262-L268) |
| [ENX-281](04-codigo-morto-e-enxugamento-parte-4.md#enx-281--baixa--regra-do-percentual-de-frequência-arredondado-a-1-casa-reescrita-na-demonstração-em-vez-de-vir-de-um-único-núcleo) | BAIXA | Regra do percentual de frequência (arredondado a 1 casa) reescrita na demonstração em vez de vir de um único núcleo | [`src/student-portal/demo-data-v3.ts:189-214`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L189-L214) |
| [ENX-282](04-codigo-morto-e-enxugamento-parte-4.md#enx-282--baixa--demonstração-reimplementa-duas-vezes-o-helper-later-espera--abort-e-não-remove-o-listener-de-abort) | BAIXA | Demonstração reimplementa duas vezes o helper `later` (espera + abort) e não remove o listener de abort | [`src/student-portal/demo-data-v3.ts:274-478`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L274-L478) |
| [ENX-283](04-codigo-morto-e-enxugamento-parte-4.md#enx-283--baixa--lista-de-abas-própria-do-banco-de-notas-é-montada-com-teclado-e-refs-mas-sempre-escondida-pelo-shell) | BAIXA | Lista de abas própria do Banco de notas é montada, com teclado e refs, mas sempre escondida pelo shell | [`src/styles.css:264-327`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L264-L327) |
| [ENX-284](04-codigo-morto-e-enxugamento-parte-4.md#enx-284--baixa--cascata-do-shell-v2-em-camadas-de-sobrescrita-dezenas-de-declarações-sempre-anuladas-por-regras-posteriores) | BAIXA | Cascata do shell v2 em camadas de sobrescrita: dezenas de declarações sempre anuladas por regras posteriores | [`src/styles.css:1330-1762`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L1330-L1762) |
| [ENX-285](04-codigo-morto-e-enxugamento-parte-4.md#enx-285--baixa--elementos-sempre-renderizados-e-sempre-ocultos-pelo-css-do-shell-atalho-ctrl-k-e-selotítulo-do-pageheader) | BAIXA | Elementos sempre renderizados e sempre ocultos pelo CSS do shell: atalho 'Ctrl K' e selo/título do PageHeader | [`src/styles.css:1695-1698`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L1695-L1698) |
| [ENX-286](04-codigo-morto-e-enxugamento-parte-4.md#enx-286--baixa--gancho-de-depuração-morto-no-teste-de-rotas-do-coletor-collector_render_qa-grava-htmlcss-em-disco) | BAIXA | Gancho de depuração morto no teste de rotas do Coletor (COLLECTOR_RENDER_QA) grava HTML/CSS em disco | [`tests/collector/routes-v1.test.ts:203-212`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/collector/routes-v1.test.ts#L203-L212) |
| [ENX-287](04-codigo-morto-e-enxugamento-parte-4.md#enx-287--baixa--testes-lápide-e-asserções-duplicadas-sobre-superfícies-aposentadas-audit-workspace-v1-centrais-clientes-legados-do-conselho) | BAIXA | Testes 'lápide' e asserções duplicadas sobre superfícies aposentadas (Audit Workspace V1, Centrais, clientes legados do Conselho) | [`tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts:12-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts#L12-L42) |
| [ENX-288](04-codigo-morto-e-enxugamento-parte-4.md#enx-288--baixa--teste-do-mapa-de-versões-fixa-um-documento-desatualizado-exige-que-import-persistence-transport-v7-inexistente-continue-historicalmemory) | BAIXA | Teste do mapa de versões fixa um documento desatualizado: exige que import-persistence-transport-v7 (inexistente) continue 'HISTORICAL/MEMORY' | [`tests/gradebook/contracts/contract-version-map-v1.test.ts:10-16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/contracts/contract-version-map-v1.test.ts#L10-L16) |
| [ENX-289](04-codigo-morto-e-enxugamento-parte-4.md#enx-289--baixa--contratos-de-entidades-acadêmicas-sem-consumidor-o-único-uso-é-um-teste-que-verifica-valores-que-ele-mesmo-escreveu) | BAIXA | Contratos de entidades acadêmicas sem consumidor: o único 'uso' é um teste que verifica valores que ele mesmo escreveu | [`tests/gradebook/entity-contracts/entities.test.ts:1-187`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/entity-contracts/entities.test.ts#L1-L187) |
| [ENX-290](04-codigo-morto-e-enxugamento-parte-4.md#enx-290--baixa--funções-de-produção-do-import-batch-usadas-só-por-testes-mais-um-mock-morto-countworkbookoperationalclassesv1-workbookclasscomponentsv1-formatnote) | BAIXA | Funções de produção do import-batch usadas só por testes, mais um mock morto (countWorkbookOperationalClassesV1, workbookClassComponentsV1, formatNote) | [`tests/gradebook/import/synthetic-import-batch.test.ts:163-195`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/synthetic-import-batch.test.ts#L163-L195) |
| [ENX-291](04-codigo-morto-e-enxugamento-parte-4.md#enx-291--baixa--compatibilidade-com-clientes-antigos-no-analytics-v6-includelearning-e-includestudentdimensions-opcionais-só-é-exercitada-por-testes) | BAIXA | Compatibilidade com 'clientes antigos' no Analytics V6 (includeLearning e includeStudentDimensions opcionais) só é exercitada por testes | [`tests/gradebook/performance/performance-learning-opt-in-v1.test.ts:11-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-learning-opt-in-v1.test.ts#L11-L36) |
| [ENX-292](04-codigo-morto-e-enxugamento-parte-4.md#enx-292--baixa--binding-gradebook_d1-e-provider-d1-mantidos-no-env-só-para-os-testes-montarem-mocks-que-nunca-podem-ser-chamados) | BAIXA | Binding GRADEBOOK_D1 e provider 'd1' mantidos no env só para os testes montarem mocks que nunca podem ser chamados | [`tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts:116-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts#L116-L216) |
| [ENX-293](04-codigo-morto-e-enxugamento-parte-4.md#enx-293--baixa--production-releasetestts-repete-asserts-de-platform-contract-e-platform-snapshot) | BAIXA | production-release.test.ts repete asserts de platform-contract e platform-snapshot | [`tests/production-release.test.ts:16-33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/production-release.test.ts#L16-L33) |
| [ENX-294](04-codigo-morto-e-enxugamento-parte-4.md#enx-294--baixa--ramo-de-upgrade-websocket-status-101-em-withsecurityheaders-e-seu-teste-não-têm-mais-rota-no-adm) | BAIXA | Ramo de upgrade WebSocket (status 101) em withSecurityHeaders e seu teste não têm mais rota no ADM | [`tests/security.test.ts:94-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/security.test.ts#L94-L98) |
| [ENX-295](04-codigo-morto-e-enxugamento-parte-4.md#enx-295--baixa--janela-de-compatibilidade-de-selo-sem-propósito-v1-expirou-em-23112026-o-teste-só-exercita-ramo-morto) | BAIXA | Janela de compatibilidade de selo sem propósito (v1) expirou em 23/11/2026; o teste só exercita ramo morto | [`tests/session.test.ts:49-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/session.test.ts#L49-L83) |
| [ENX-296](04-codigo-morto-e-enxugamento-parte-4.md#enx-296--baixa--pt_br_up_to_3_decimals_v1-existe-só-para-o-teste-equivalências-comparam-intl-com-intl) | BAIXA | PT_BR_UP_TO_3_DECIMALS_V1 existe só para o teste; equivalências comparam Intl com Intl | [`tests/shared/locale-format-v1.test.ts:61-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/shared/locale-format-v1.test.ts#L61-L73) |
| [ENX-297](04-codigo-morto-e-enxugamento-parte-4.md#enx-297--baixa--iteach-de-um-único-caso-com-ramos-mortos-e-aftereachcleanup-redundante-em-reconciliation-ui) | BAIXA | it.each de um único caso com ramos mortos e afterEach(cleanup) redundante em reconciliation-ui | [`tests/student-identity/reconciliation-ui-v1.test.tsx:284-386`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/reconciliation-ui-v1.test.tsx#L284-L386) |
| [ENX-298](04-codigo-morto-e-enxugamento-parte-4.md#enx-298--baixa--leitor-de-identidade-compartilhado-existe-só-em-tests-contrato-de-produção-exporta-schema-usado-apenas-por-ele-e-a-doc-aponta-arquivo-inexistente) | BAIXA | Leitor de identidade 'compartilhado' existe só em tests/; contrato de produção exporta schema usado apenas por ele e a doc aponta arquivo inexistente | [`tests/student-identity/resolve-student-identity-helper.ts:12-66`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/resolve-student-identity-helper.ts#L12-L66) |
| [ENX-299](04-codigo-morto-e-enxugamento-parte-4.md#enx-299--baixa--teste-mantém-o-fallback-servidor-sem-leitura-conjunta-404405-do-photo-memory-compatibilidade-com-servidor-publicado-antes-da-leitura-em-lote) | BAIXA | Teste mantém o fallback 'servidor sem leitura conjunta' (404/405) do photo-memory, compatibilidade com servidor publicado antes da leitura em lote | [`tests/student-photos/photo-memory-v1.test.tsx:243-268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/photo-memory-v1.test.tsx#L243-L268) |
| [ENX-300](04-codigo-morto-e-enxugamento-parte-4.md#enx-300--baixa--mesma-bateria-de-guarda-de-origemsessão-do-adm-testada-duas-vezes-porque-allowed-está-copiado-em-dois-handlers) | BAIXA | Mesma bateria de guarda de origem/sessão do ADM testada duas vezes porque allowed() está copiado em dois handlers | [`tests/student-portal/admin/http-v1.test.ts:206-286`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/http-v1.test.ts#L206-L286) |
| [ENX-301](04-codigo-morto-e-enxugamento-parte-4.md#enx-301--baixa--preview-local-v1ts-é-helper-manual-sem-script-que-depende-de-esbuild-transitivo-e-mantém-readme-divergente) | BAIXA | preview-local-v1.ts é helper manual sem script, que depende de esbuild transitivo e mantém README divergente | [`tests/student-portal/frontend-integration/preview-local-v1.ts:1-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/preview-local-v1.ts#L1-L147) |
| [ENX-302](04-codigo-morto-e-enxugamento-parte-4.md#enx-302--baixa--reconciliation_fallback_1269_v1md-manda-executar-arquivos-de-preview-que-não-existem) | BAIXA | RECONCILIATION_FALLBACK_1269_V1.md manda executar arquivos de preview que não existem | [`tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md:19-128`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md#L19-L128) |
| [ENX-303](04-codigo-morto-e-enxugamento-parte-4.md#enx-303--baixa--turnstile-provider-proofts-nunca-é-executado-por-nenhum-config-script-ou-workflow) | BAIXA | turnstile-provider-proof.ts nunca é executado por nenhum config, script ou workflow | [`tests/student-portal/security/turnstile-provider-proof.ts:1-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/turnstile-provider-proof.ts#L1-L38) |
| [ENX-304](04-codigo-morto-e-enxugamento-parte-4.md#enx-304--baixa--fixture-de-nascimento-simula-escritas-birth-writebirth-batch-que-o-servidor-já-recusa-85-linhas-mortas-e-o-teste-duplica-a-validação-de-um-schema-aposentado) | BAIXA | Fixture de nascimento simula escritas birth-write/birth-batch que o servidor já recusa (≈85 linhas mortas) e o teste duplica a validação de um schema aposentado | [`tests/student-portal/ui/birth-year/fixtures-v1.ts:66-152`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/birth-year/fixtures-v1.ts#L66-L152) |
| [ENX-305](04-codigo-morto-e-enxugamento-parte-4.md#enx-305--baixa--ramos-e-opções-mortos-em-fixtures-e-helpers-de-teste-credenciais-publicação-personalizações) | BAIXA | Ramos e opções mortos em fixtures e helpers de teste (credenciais, publicação, personalizações) | [`tests/student-portal/ui/credentials/fixtures-v1.ts:83-195`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/fixtures-v1.ts#L83-L195) |
| [ENX-306](04-codigo-morto-e-enxugamento-parte-4.md#enx-306--baixa--mesma-classificação-de-falha-repetívelretry-after-implementada-em-5-controladores-e-testada-de-novo-em-4-arquivos) | BAIXA | Mesma classificação de falha repetível/Retry-After implementada em 5 controladores e testada de novo em 4 arquivos | [`tests/student-portal/ui/sessions/session-mutation-v1.test.ts:46-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/sessions/session-mutation-v1.test.ts#L46-L86) |
| [ENX-307](04-codigo-morto-e-enxugamento-parte-4.md#enx-307--info--restos-do-runtime-d1-aposentado-1079-e-documentação-atual-descrevendo-rotas-que-não-existem-mais) | INFO | Restos do runtime D1 aposentado (#1079) e documentação 'atual' descrevendo rotas que não existem mais | [`server/env.ts:17-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L17-L73) |
| [ENX-308](04-codigo-morto-e-enxugamento-parte-4.md#enx-308--info--telemetria-permanente-de-desempenho-da-importação-observador-sql-cabeçalho-x-gradebook-commit-diagnostics-e-painel-diagnóstico-de-tempo-é-candidata-a-enxugamento-agora-que-o-importador-está-homologado) | INFO | Telemetria permanente de desempenho da importação (observador SQL, cabeçalho X-Gradebook-Commit-Diagnostics e painel "Diagnóstico de tempo") é candidata a enxugamento agora que o importador está homologado | [`server/gradebook/persistence/postgres/import-performance-observer-v1.ts:166-462`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/import-performance-observer-v1.ts#L166-L462) |
| [ENX-309](04-codigo-morto-e-enxugamento-parte-4.md#enx-309--info--prop-renderartifact-de-studentcredentialsv1-existe-só-para-os-testes-e-faz-a-ui-nunca-exercitar-o-renderizador-real) | INFO | Prop renderArtifact de StudentCredentialsV1 existe só para os testes e faz a UI nunca exercitar o renderizador real | [`src/features/student-portal-admin/credentials/student-credentials-v1.tsx:19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/student-credentials-v1.tsx#L19) |
| [ENX-310](04-codigo-morto-e-enxugamento-parte-4.md#enx-310--info--com-admin_automatic_reads_v1--false-a-cadência-e-a-invalidação-por-evento-do-agendador-ao-vivo-são-inalcançáveis-em-produção) | INFO | Com ADMIN_AUTOMATIC_READS_V1 = false, a cadência e a invalidação por evento do agendador ao vivo são inalcançáveis em produção | [`src/shared/live-data/live-refresh-v1.ts:36-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-v1.ts#L36-L84) |
| [ENX-311](04-codigo-morto-e-enxugamento-parte-4.md#enx-311--info--parametrizações-que-não-variam-nada-iteach-com-largura-ignorada-pelo-jsdom-e-iteach-de-um-único-caso) | INFO | Parametrizações que não variam nada: it.each com largura ignorada pelo JSDOM e it.each de um único caso | [`tests/live-data/stable-read-status-v1.test.tsx:8-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/stable-read-status-v1.test.tsx#L8-L35) |

## Achados

### ENX-234 · BAIXA · Transporte HTTP duplicado: incidents/client-v1.ts (e schedule/client-v1.ts) reimplementam frequencyJsonV2 com leitura do corpo inteiro antes do limite

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/incidents/client-v1.ts:45-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/incidents/client-v1.ts#L45-L89) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C37 |
| Outros locais | [`src/features/student-portal/schedule/client-v1.ts:51-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/schedule/client-v1.ts#L51-L89)<br>[`src/features/student-portal/frequency/client-v2.ts:36-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/frequency/client-v2.ts#L36-L83)<br>[`src/features/student-portal/redesign/use-cached-read-v3.ts:2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/use-cached-read-v3.ts#L2) |

**Evidência**

`````ts
58 async function requestV1<T>(…): Promise<T> {
64   const response = await fetcher(path, { ...init, credentials: 'same-origin', cache: 'no-store', redirect: 'error', signal: requestSignalV1(init.signal) });
71   if (response.status === 401) throw new FrequencyClientErrorV2('unauthenticated');
72   if (response.status === 403) throw new FrequencyClientErrorV2('forbidden');
73   if (!response.headers.get('content-type')?.toLowerCase().startsWith('application/json'))
75   const text = await response.text();
77   if (text.length > 2_000_000) throw new FrequencyClientErrorV2('unavailable');
80     body = JSON.parse(text);
85   if (failed.success) throw new FrequencyClientErrorV2(failed.data.state);
87   if (!response.ok || !parsed.success) throw new FrequencyClientErrorV2('unavailable');
50   .passthrough();

Cópia quase literal em src/features/student-portal/schedule/client-v1.ts:65-89 (limite 200_000). Versão com leitura limitada por bytes em src/features/student-portal/frequency/client-v2.ts:36-83 (frequencyJsonV2: reader.read() com `size > 2_000_000`).
`````

**Problema**

Três implementações do mesmo transporte privado (status 401/403 → estado, exigência de JSON, limite de tamanho, JSON.parse, falha tipada) precisam ser mantidas em sincronia. As duas cópias são mais fracas que a original: `response.text()` baixa e decodifica a resposta inteira antes de checar o limite, e `text.length` conta unidades UTF-16, não bytes. Além disso, o erro de Ocorrências e de Horário se chama `FrequencyClientErrorV2`, importado de frequency/client-v2.ts, o que dá a falsa impressão de que essas páginas dependem da Frequência. `.passthrough()` está obsoleto no Zod 4 (o projeto usa ^4.6.7), que recomenda `z.looseObject`.

**Correção necessária (passo a passo, linha a linha)**

1) Em frequency/client-v2.ts, extrair das linhas 36-78 uma função de leitura sem regra de falha:
```ts
export async function portalJsonBodyV2(fetcher: typeof fetch, path: string, init: RequestInit, maxBytes = 2_000_000) {
  const response = await fetcher(path, { ...init, credentials: 'same-origin', cache: 'no-store', redirect: 'error', signal: requestSignalV1(init.signal) });
  // linhas 48-78 atuais, trocando 2_000_000 por maxBytes
  return { response, body };
}
export async function frequencyJsonV2(fetcher: typeof fetch, path: string, init: RequestInit) {
  const { response, body } = await portalJsonBodyV2(fetcher, path, init);
  const failure = failureV2.safeParse(body);
  if (failure.success) throw new FrequencyClientErrorV2(failure.data.state);
  if (!response.ok) throw new FrequencyClientErrorV2('unavailable');
  return body;
}
```
2) incidents/client-v1.ts:58-89: ANTES as 32 linhas de requestV1. DEPOIS:
```ts
async function requestV1<T>(fetcher: typeof fetch, path: string, init: RequestInit, schema: z.ZodType<T>) {
  const { response, body } = await portalJsonBodyV2(fetcher, path, init);
  const failed = failure.safeParse(body);
  if (failed.success) throw new FrequencyClientErrorV2(failed.data.state);
  const parsed = schema.safeParse(body);
  if (!response.ok || !parsed.success) throw new FrequencyClientErrorV2('unavailable');
  return parsed.data;
}
```
e linhas 45-50: `const failure = z.looseObject({ contractVersion: z.literal(1), state: z.enum([...]) });`.
3) schedule/client-v1.ts:65-87: mesmo padrão com `portalJsonBodyV2(fetcher, '/api/student/schedule', { signal }, 200_000)` e `z.looseObject` nas linhas 51-56.
4) Opcional, mudança mecânica ampla: renomear `FrequencyClientErrorV2` para um nome neutro (ex.: `PortalReadErrorV2`) num módulo compartilhado (src/features/student-portal/shared/), mantendo `export { PortalReadErrorV2 as FrequencyClientErrorV2 }` até migrar os imports (use-cached-read-v3.ts:2, incidents-page-v3.tsx:18, gradebook/import/frequency-client-v2.ts:9 e os testes listados pelo Grep).
5) Validar com `npx vitest run tests/student-portal/ui/incidents tests/student-portal/ui/redesign/incidents-page-v3.test.tsx tests/student-portal/ui/redesign/schedule-page-v3.test.tsx tests/student-portal/ui/frequency` e `npm run verify`.

**Ganho**

Cerca de 45 linhas duplicadas a menos, um único ponto para regras de transporte do Portal e limite de tamanho aplicado antes de bufferizar o corpo.

**Risco / cuidados da correção**

Baixo. Os mesmos estados de erro são preservados. A diferença é que o limite passa a ser aplicado em bytes durante o download.

<details><summary>Notas da verificação</summary>

Verificador: Verificado. incidents/client-v1.ts:58-89 e schedule/client-v1.ts:65-89 reimplementam quase literalmente o transporte de frequencyJsonV2 (client-v2.ts:36-83): 401/403 viram estado, exige-se content-type JSON, há limite de tamanho, JSON.parse e erro tipado. As duas cópias usam `response.text()` antes de checar o limite e medem `text.length` em unidades UTF-16, enquanto a original lê em fluxo e conta bytes. Ambas lançam FrequencyClientErrorV2, importado da pasta de Frequência. `.passthrough()` está marcado como @deprecated no Zod 4 instalado (node_modules/zod/v4/classic/schemas.d.ts:494, "Use z.looseObject() or .loose()"). A proposta separa corretamente o leitor de corpo da regra de falha, o que é necessário porque frequency usa contractVersion 2 com `.strict()` e incidents/schedule usam versão 1 com loose. Os estados de erro são preservados e use-cached-read-v3 continua recebendo FrequencyClientErrorV2. Severidade baixa adequada. Melhoria possível ao aplicar: colocar o leitor em src/features/student-portal/shared/, ao lado de request-signal-v1, em vez de frequency/client-v2.ts, para não manter o acoplamento com a Frequência.

</details>

---

### ENX-235 · BAIXA · Agrupamento de aulas e marcas por dia duplicado na página de Frequência, com mesclagem de "turno lido duas vezes" inalcançável e reordenações redundantes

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

### ENX-236 · BAIXA · Abas 'Boletim/Disciplina' do workspace são sempre renderizadas e sempre ocultadas por redesign-v3.css (navegação testada só em jsdom)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/redesign-v3.css:102-105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L102-L105) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C38 |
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

Código de produção renderizado e escondido incondicionalmente: um tablist inteiro com ícones, mais ~30 linhas de CSS de posicionamento, existem só para serem ocultados; os testes validam uma navegação que o usuário real nunca vê, dando falsa cobertura. Para leitores de tela, os tabpanels ficam rotulados por abas inexistentes na árvore de acessibilidade (display:none).

**Correção necessária (passo a passo, linha a linha)**

Opção mínima (sem mudar comportamento): remover o CSS morto em src/features/student-portal/workspace/student-workspace-v1.css:563-584 (`.pa-workspace-nav-surface`, `> *`, `.tabs__tab`), 679-681 e 705-707, mantendo a regra de ocultação em redesign-v3.css:102-105.
Opção completa (recomendada): em student-workspace-v1.tsx:2004-2027 substituir `<Tabs ...>` + `<Surface className="pa-workspace-nav-surface">...</Surface>` por renderização condicional por `area` (a troca de área já é feita por `goArea`/histórico nas linhas ~1960-2001), removendo `Tabs.Panel` em favor de `<div role="region">` com o mesmo conteúdo; então remover redesign-v3.css:102-105, o CSS citado acima e os imports `LayoutDashboard`/`BookOpenCheck`/`Surface` se ficarem sem uso (conferir com Grep). Atualizar tests/student-portal/ui/workspace/student-workspace-v1.test.tsx:34-56 para navegar pela ação real (abrir uma disciplina no boletim e voltar), não pela tablist.
Validação: `npx vitest run tests/student-portal/ui/workspace/student-workspace-v1.test.tsx` e conferência no preview de que abrir/voltar de uma disciplina continua igual (inclusive botão Voltar do navegador).

**Ganho**

Menos DOM e CSS no Portal, testes que refletem a navegação real e árvore de acessibilidade coerente.

**Risco / cuidados da correção**

Opção mínima: nulo. Opção completa: médio-baixo — React Aria Tabs também cuida do foco/seleção; é preciso preservar o foco ao trocar de área.

---

### ENX-237 · BAIXA · Declarações e marcações mortas/redundantes no CSS do Portal (cover sempre presente, fundo nunca visível, gap sobrescrito, separador escondido, classe sem regra)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/redesign-v3.css:159-1850`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L159-L1850) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

Regras e classes que não produzem efeito aumentam o CSS, confundem a manutenção (o comentário de 301 descreve um layout com barra superior que não existe mais) e mantêm marcação apenas para satisfazer testes (o separador ' · ' que o usuário nunca vê).

**Correção necessária (passo a passo, linha a linha)**

(a) redesign-v3.css: apagar 304-306 (`.pa3-app--cover .pa3-nav { top: 0; }`) e, em 311, trocar `top: 3.6rem;` por `top: 0;` (atualizar o comentário de 301 e 303); em 428 trocar `.pa3-app--cover .pa-shell--with-hero .pa-shell-content` por `.pa3-app .pa-shell--with-hero .pa-shell-content`; em portal-pages-v3.tsx:374 usar `className="pa3-app"`. Conferir com Grep que `pa3-app--cover` não resta em lugar algum.
(b) Em 206 trocar `background: var(--pa3-green-soft);` por `background: transparent;` e apagar `background: transparent;` de 215-217 e de 453; apagar 454-455 (`color`/`cursor` de `.pa3-kind--clear`, sempre sobrescritos). Resultado visual idêntico.
(c) Apagar a linha 161 (`gap: 0.7rem;`).
(d) Apagar 1848-1850 e, em incidents-page-v3.tsx:95, remover o span do separador (o período e os dias já ficam em células distintas da grade `.pa3-incident-leave`); ajustar tests/student-portal/ui/redesign/incidents-page-v3.test.tsx:73 e 82 para verificar os dois textos separadamente (ex.: 'De 22/10/2026 a 28/10/2026' e '3 dias').
(e) portal-notices-v1.tsx:103-106: remover o parâmetro `flap` de `half(...)` e o trecho `${flap ? ' pa-flip__flap' : ''}`, e os argumentos `true` em 112-113.
Validação: conferência visual de Frequência (calendário e legenda), Ocorrências (afastamento) e do menu lateral em ≥900 px; `npx vitest run tests/student-portal/ui/redesign/incidents-page-v3.test.tsx`.

**Ganho**

CSS e marcação mais enxutos e coerentes com o layout real; menos regras para revisar a cada ajuste visual.

**Risco / cuidados da correção**

Baixo: todas as mudanças preservam o resultado visual atual (verificado pela cascata e por Grep dos usos).

---

### ENX-238 · BAIXA · Blocos duplicados do relógio compacto (.pa3-now e .pa3-countdown) em redesign-v3.css

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/redesign-v3.css:1025-1220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L1025-L1220) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-239 · BAIXA · Campo `today` da resposta do Horário é calculado no SQL, validado e devolvido, mas nunca usado

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/schedule/client-v1.ts:43-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/schedule/client-v1.ts#L43-L89) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

O servidor calcula a data escolar no SQL, serializa, o cliente valida com zod (schema `.strict()` obrigatório) e repassa, mas a página do Horário deriva 'hoje' do relógio sincronizado (`now`). É contrato e processamento sem consumidor; além disso cria duas fontes para a mesma informação, convidando a divergências futuras.

**Correção necessária (passo a passo, linha a linha)**

Remover em duas etapas (o schema é `.strict()` e o campo é obrigatório):
1. Cliente primeiro — src/features/student-portal/schedule/client-v1.ts: remover as linhas 43-44 (`// The school's today...` e `today: z.iso.date(),`) e trocar 88-89 por `const { classes, now, daysOff, schoolYear } = parsed.data; return { classes, now, daysOff, schoolYear };`. Como o schema é `.strict()`, enquanto o servidor ainda enviar `today` o parse falharia: por isso, na mesma entrega, ajustar o servidor; se a publicação de cliente e servidor não for atômica, usar temporariamente `today: z.iso.date().optional()`.
2. Servidor — server/student-portal/composition/schedule-v1.ts:124: retirar `,(clock_timestamp() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date::text AS today` da consulta e a linha 141 `today: String(clock[0]!.today),`. Manter `active` e `now`.
3. Demo — src/student-portal/demo-data-v3.ts:391 remover `today: previewTodayV3(),` (verificar com Grep se `previewTodayV3` continua usado pela demo de Frequência; se não, remover também).
4. Testes — tests/student-portal/ui/schedule/portal-schedule-v1.test.ts:89 e 108 (remover `today` do mock e da expectativa) e tests/student-portal/ui/redesign/portal-read-recovery.test.tsx (conferir as respostas do Horário que incluem `today`).
Validação: `npx vitest run tests/student-portal/ui/schedule/portal-schedule-v1.test.ts tests/student-portal/ui/redesign/schedule-page-v3.test.tsx` (um por vez) e `npm run verify` no head final.

**Ganho**

Menos contrato a manter, uma expressão a menos por leitura no banco e uma única fonte para 'hoje' no Horário.

**Risco / cuidados da correção**

Baixo, desde que cliente e servidor sejam publicados juntos (ou o campo fique opcional durante a transição).

---

### ENX-240 · BAIXA · Cliente do Horário duplica o requestV1 do cliente de Ocorrências (e o prazo de 15 s fica pendurado após cada resposta)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/schedule/client-v1.ts:51-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/schedule/client-v1.ts#L51-L91) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C38 |
| Outros locais | [`src/features/student-portal/incidents/client-v1.ts:45-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/incidents/client-v1.ts#L45-L89)<br>[`src/features/student-portal/shared/request-signal-v1.ts:6-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shared/request-signal-v1.ts#L6-L20)<br>[`src/features/student-portal/frequency/client-v2.ts:10-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/frequency/client-v2.ts#L10-L83)<br>[`src/features/student-portal/redesign/use-cached-read-v3.ts:2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/use-cached-read-v3.ts#L2) |

**Evidência**

`````ts
schedule/client-v1.ts:65-87
      const response = await fetcher('/api/student/schedule', {
        credentials: 'same-origin',
        cache: 'no-store',
        redirect: 'error',
        signal: requestSignalV1(signal),
      });
      if (response.status === 401) throw new FrequencyClientErrorV2('unauthenticated');
      if (response.status === 403) throw new FrequencyClientErrorV2('forbidden');
      if (!response.headers.get('content-type')?.toLowerCase().startsWith('application/json'))
        throw new FrequencyClientErrorV2('unavailable');
      const text = await response.text();
      if (text.length > 200_000) throw new FrequencyClientErrorV2('unavailable');
      ... JSON.parse ... failure.safeParse ... answer.safeParse ...
incidents/client-v1.ts:58-89 (`async function requestV1<T>(fetcher, path, init, schema)`) contém exatamente a mesma sequência; os schemas `failure` também se repetem (schedule 51-56 e incidents 45-50, mesmo `contractVersion: 1`, `.passthrough()`).
request-signal-v1.ts:8-12 — o timer só é limpo quando o sinal é abortado: `controller.signal.addEventListener('abort', () => clearTimeout(timer), { once: true });`; numa resposta bem-sucedida o timer de 15 s e o listener no sinal pai continuam vivos até disparar.
Além disso, `text.length > 200_000` (linha 77) só é verificado depois de o corpo inteiro ter sido lido, ao contrário de frequency/client-v2.ts:52-63, que limita durante a leitura.
`````

**Problema**

Duas cópias da mesma rotina de requisição/validação (≈30 linhas cada) para rotas do mesmo contrato v1 do Portal, com divergências só em caminho e limite de tamanho. Qualquer correção (por exemplo, checar `Cache-Control: no-store` como transport-v1 faz, ou limitar o corpo durante a leitura) precisa ser feita em dois lugares. O erro genérico usado por ambos ainda se chama `FrequencyClientErrorV2` e mora no cliente de Frequência. Secundariamente, cada leitura deixa um timer de 15 s e um listener pendentes após terminar.

**Correção necessária (passo a passo, linha a linha)**

1. Mover o helper para um módulo já existente e compartilhado pelos três clientes: em src/features/student-portal/frequency/client-v2.ts (onde já estão `FrequencyClientErrorV2` e `frequencyJsonV2`, importados por ambos), exportar:
   export async function studentJsonV1<T>(fetcher: typeof fetch, path: string, init: RequestInit, schema: z.ZodType<T>, maxBytes: number): Promise<T>
   com o corpo de incidents/client-v1.ts:63-88 e o schema `failure` de incidents/client-v1.ts:45-50 (estados 'unauthenticated' | 'forbidden' | 'invalid-request' | 'unavailable' | 'changed'). Opcional: ler o corpo com o mesmo laço com limite de frequency/client-v2.ts:52-66 em vez de `response.text()`.
2. schedule/client-v1.ts: remover 51-56 (`const failure = ...`) e substituir o corpo de `read` (65-89) por:
   const { classes, today, now, daysOff, schoolYear } = await studentJsonV1(fetcher, '/api/student/schedule', { signal }, answer, 200_000);
   return { classes, today, now, daysOff, schoolYear };
   (retirar `today` se o achado sobre o campo for aplicado) e remover os imports agora sem uso (`requestSignalV1`).
3. incidents/client-v1.ts: remover 45-50 e 57-89 e trocar as chamadas `requestV1(...)` (96 e 100) por `studentJsonV1(..., 2_000_000)`.
4. Timer: em request-signal-v1.ts, aceitar que o helper limpe o prazo ao terminar — por exemplo, devolver `{ signal, done }` (`done = () => clearTimeout(timer)`) e chamar `done()` num `finally` dentro de `studentJsonV1` e de `frequencyJsonV2` (únicos chamadores restantes, conferido por Grep: frequency/client-v2.ts:46, incidents/client-v1.ts:69, schedule/client-v1.ts:69).
5. Opcional (manutenção): renomear `FrequencyClientErrorV2` para um nome neutro (ex.: `PortalReadErrorV1`) mantendo um alias exportado, já que é usado por use-cached-read-v3.ts:2,51 e pelos três clientes.
Testes: tests/student-portal/ui/redesign/portal-read-recovery.test.tsx (usa createStudentScheduleClientV1 com fetcher simulado) e os testes de incidentes devem continuar verdes sem alteração de comportamento. Validação: `npx vitest run tests/student-portal/ui/redesign/portal-read-recovery.test.tsx`.

**Ganho**

≈30 linhas a menos, um único ponto para regras de transporte das leituras do Portal e fim dos timers pendentes após cada leitura.

**Risco / cuidados da correção**

Baixo: comportamento externo idêntico; atenção apenas ao limite de tamanho diferente de cada rota (200 000 vs 2 000 000).

---

### ENX-241 · BAIXA · Avisos do Portal: ajuste de relógio duplicado e estado "Entendi" sincronizado por efeito

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/shell/portal-notices-v1.tsx:27-306`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/portal-notices-v1.tsx#L27-L306) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

A linha 42 repete à mão o que `syncPortalClockV1`, exportada no mesmo arquivo, já faz, só que sem a proteção `Number.isFinite`. Hoje a proteção não faz falta porque `serverNow` é validado como datetime ISO, mas são duas implementações da mesma regra. O estado `dismissed` é lido do localStorage duas vezes na montagem (inicializador e efeito) e mantido em sincronia por `useEffect`. Quando `key` muda, há uma pintura com o valor da chave anterior antes de o efeito corrigir, que é o padrão de estado derivado via efeito que o React desaconselha.

**Correção necessária (passo a passo, linha a linha)**

1) Linha 42: ANTES `clockOffsetMsV1 = Date.parse(response.serverNow) - Date.now();` → DEPOIS `syncPortalClockV1(response.serverNow);`.
2) Linhas 272-273: ANTES `const [dismissed, setDismissed] = useState(() => (key ? dismissedV1(key) : true)); useEffect(() => setDismissed(key ? dismissedV1(key) : true), [key]);` → DEPOIS `const [closedKey, setClosedKey] = useState<string | null>(null); const dismissed = key === null || closedKey === key || dismissedV1(key);`. Na linha 306: ANTES `setDismissed(true);` → DEPOIS `setClosedKey(key);`. Os imports continuam necessários (useEffect segue usado em usePortalNoticesV1, useNowV1 e FlipCardV1).
3) Validar rodando só tests/student-portal/ui/notices/portal-notices-v1.test.tsx (casos 'remembers "Entendi" on this device…' e 'counts down on the server clock…').

**Ganho**

Uma única função para o relógio do servidor, um efeito e uma leitura de localStorage a menos, e nenhum quadro com estado obsoleto quando a chave muda.

**Risco / cuidados da correção**

Muito baixo: comportamento equivalente, coberto pelo teste existente.

---

### ENX-242 · BAIXA · Declarações-base do herói e da folha sempre sobrescritas pelas três faixas de media query (CSS morto e lacuna 767–768px)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/shell/student-shell-v1.css:129-553`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L129-L553) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

As três faixas `(max-width: 767px)`, `(min-width: 768px) and (max-width: 1199px)` e `(min-width: 1200px)` cobrem toda largura inteira de viewport, e cada uma redefine as mesmas propriedades. As declarações-base listadas, umas 20, nunca valem em larguras inteiras. Só valem na lacuna fracionária entre 767 e 768px (zoom ou DPR fracionário), e aí o herói recebe um layout de duas colunas que não foi desenhado para nenhuma faixa. Além disso, `place-items: end center` aparece quatro vezes e `max-width: 14ch` é repetido em 879. É CSS morto que confunde quem mexe no herói, porque alterar a base não tem efeito visível.

**Correção necessária (passo a passo, linha a linha)**

Reescrever esses seletores em mobile-first, sem mudar o resultado nas larguras inteiras: 1) passar para as regras-base (129-150, 257-272, 279-292, 293-312, 523-530, 537-553) os valores do bloco `@media (max-width: 767px)` das linhas 676-766 e apagar esse bloco. Fazer o mesmo com os blocos 964-974 e 1018-1032, juntando-os às regras-base de `.pa-student-hero--arch .pa-hero-copy`, `.pa-hero-portrait--arch` e `.pa-student-name--long/--xlong`. Exemplo: ANTES `.pa-hero-portrait { position: relative; z-index: 2; display: grid; min-height: 15.8rem; align-self: stretch; place-items: end center; }` mais o bloco mobile com `position: absolute; right: -0.6rem; bottom: -1.2rem; width: 60%; min-height: 0; place-items: end center; pointer-events: none;` → DEPOIS `.pa-hero-portrait { position: absolute; z-index: 2; display: grid; right: -0.6rem; bottom: -1.2rem; width: 60%; place-items: end center; pointer-events: none; }`, e nas faixas de tablet/desktop apenas `right`, `bottom` e `width`. 2) Apagar as repetições de `place-items`, `min-height: 0` e `position: absolute` nas faixas 768-1199 e >=1200, e `max-width: 14ch` em 879. 3) Com isso a lacuna 767-768px passa a usar o layout de celular. Validar comparando capturas em 375px, 800px e 1280px antes e depois (preview do Portal) e rodar tests/student-portal/ui/shell/student-shell-v1.test.ts.

**Ganho**

Cerca de 40 linhas de CSS a menos, uma única fonte de verdade por faixa e o fim do layout quebrado na largura fracionária entre 767 e 768px.

**Risco / cuidados da correção**

Médio-baixo: é refatoração visual e exige conferência de capturas nas três faixas.

---

### ENX-243 · BAIXA · Prop `logo` nunca é passada e as regras CSS `> div` para ela não se aplicam a nada

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/shell/student-shell-v1.tsx:50-456`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L50-L456) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-244 · BAIXA · Ramos de StudentPortalPageV1 que a produção nunca alcança: esqueleto de carregamento, estado 'maintenance' e hero no ramo de erro

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/shell/student-shell-v1.tsx:383-541`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L383-L541) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

Os três chamadores de produção de StudentPortalPageV1 nunca passam `idle`/`loading`: app.tsx:179 e app.tsx:291 só chegam ali depois de `stillLoadingV1` devolver o splash, e a demo sempre passa `ready`. Por isso StudentPageSkeletonV1 (383-411) e `busy=true` só aparecem nos testes. O estado `{ state: 'maintenance' }` (413, 314, 335-340, 528-529) não é produzido por nenhum código: `PortalLoadStateV1` não o inclui e `failureV1` (core-v1.ts:96) não tem esse estado. Só tests/student-portal/ui/shell/student-shell-v1.test.ts:173 o cria. `hero` (450-461) só é definido quando `load.state === 'ready'`, e esse ramo retorna na linha 469, então `hero={hero}` na linha 539 é sempre undefined. Os estilos do esqueleto também estão mortos: student-shell-v1.css:611-659 (.pa-page-skeleton, .pa-profile-card, .pa-profile-content, .pa-profile-identity, .pa-skeleton-*), o seletor .pa-grades-title (587) e as linhas 924-925.

**Correção necessária (passo a passo, linha a linha)**

1) student-shell-v1.tsx: apagar StudentPageSkeletonV1 (383-411), a entrada `maintenance` de `messages` (335-340) e de `StudentMessageKindV1` (314). Trocar a linha 413 por `export type StudentPageStateV1 = PortalLoadStateV1<SelfResponseV1>;` (o tipo só é usado no próprio arquivo, então o `export` pode sair). Nas linhas 527-541: ANTES `let content: ReactNode = <StudentPageSkeletonV1 />; if (load.state === 'maintenance') … else if (load.state === 'error') {…} return (<StudentPortalShellV1 {...shell} hero={hero} busy={…}>` → DEPOIS `const kind = load.state === 'error' ? errorMessageKindV1(load.error.state) : null; return (<StudentPortalShellV1 {...shell} busy={kind === null}>{kind ? <StudentPortalMessageV1 kind={kind} onAction={kind === 'expired' ? onLogin : onRetry} /> : null}</StudentPortalShellV1>);`. Mover o cálculo de `hero` (450-461) para dentro do `if (load.state === 'ready')`. Isso mantém a garantia de nunca reter perfil ou notas durante carregamento ou erro.
2) student-shell-v1.css: apagar 611-659, tirar `.pa-grades-title` do seletor 586-587 (fica só `.pa-grades-section`) e tirar `.pa-page-skeleton .skeleton, .pa-page-skeleton .skeleton::after,` do bloco 923-929, mantendo `.pa-hero-copy`.
3) Testes em tests/student-portal/ui/shell/student-shell-v1.test.ts: nas linhas 146-150, trocar a busca pelo status 'Carregando perfil e notas' por `expect(screen.getByRole('main').getAttribute('aria-busy')).toBe('true')` mais as ausências que já existem. Remover as linhas 173-174 (maintenance).
4) Confirmar com Grep que não restam referências a 'maintenance' em src/features/student-portal e rodar esse arquivo de teste e `npm run verify`.

**Ganho**

Remove cerca de 45 linhas de TSX e 50 de CSS que só os testes exercitam, e o contrato de props passa a refletir os estados reais.

**Risco / cuidados da correção**

Baixo. Se um dia um chamador voltar a passar `loading`, a tela fica vazia com aria-busy em vez do esqueleto, sem expor dados.

---

### ENX-245 · BAIXA · Estilos e espaço inferior reservados para a barra flutuante Boletim/Disciplina, que está sempre oculta em produção

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:1-707`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1-L707) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C40 |
| Outros locais | [`src/features/student-portal/redesign/redesign-v3.css:102-105`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L102-L105)<br>[`src/features/student-portal/redesign/redesign-v3.css:426-433`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L426-L433)<br>[`src/features/student-portal/redesign/portal-pages-v3.tsx:360-363`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/portal-pages-v3.tsx#L360-L363)<br>[`src/features/student-portal/redesign/portal-pages-v3.tsx:391`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/portal-pages-v3.tsx#L391)<br>[`src/features/student-portal/shell/student-shell-v1.tsx:470-484`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.tsx#L470-L484)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:2013-2028`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L2013-L2028) |

**Evidência**

`````css
1 .pa-student-workspace {
...
5   padding-bottom: calc(5.75rem + env(safe-area-inset-bottom, 0px));
...
563 .pa-workspace-nav-surface {
564   position: fixed;
...
568   bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px));
...
674 @media (min-width: 760px) {
675   .pa-student-workspace {
676     padding-bottom: calc(5.75rem + env(safe-area-inset-bottom, 0px));
...
679   .pa-workspace-nav-surface {
680     width: 22rem;
...
705   .pa-workspace-nav-surface {
706     width: calc(100% - 1rem);

redesign-v3.css:103  .pa3-panel--grades .pa-workspace-nav-surface { display: none; }
redesign-v3.css:429  padding-bottom: calc(var(--pa3-nav-height) + env(safe-area-inset-bottom, 0px) + 1.75rem);
`````

**Problema**

StudentPortalWorkspaceV1 só é renderizado por StudentPortalPageV1 → PortalPagesV3 (student-shell-v1.tsx:470–484), dentro de `<section className="pa3-panel pa3-panel--grades">` (portal-pages-v3.tsx:391), tanto no app quanto na demo pública (src/student-portal/app.tsx e portal-demo-app-v1.tsx). Ali, redesign-v3.css:103 esconde `.pa-workspace-nav-surface`, e o comentário em portal-pages-v3.tsx:362 confirma ("its floating Boletim/Disciplina switch hidden: the menu replaces it"). Por isso as ~30 linhas de estilo da barra flutuante (563–584, 679–681, 705–707) nunca aparecem. O `padding-bottom: calc(5.75rem + safe-area)` da linha 5 (repetido idêntico em 676) servia para afastar o conteúdo dessa barra fixa. Com ela oculta, só acrescenta ~92 px mais a safe-area em branco no fim da página Notas, somados à reserva que o shell já faz para o menu pa3 (redesign-v3.css:429). Isso acontece inclusive em ≥ 900 px, onde o menu vira barra lateral. As outras páginas (Frequência, Horário) não têm esse vazio.

**Correção necessária (passo a passo, linha a linha)**

1) Linha 5: apagar `padding-bottom: calc(5.75rem + env(safe-area-inset-bottom, 0px));`.
2) Apagar 563–584 (`.pa-workspace-nav-surface`, `> *` e `.tabs__tab`).
3) No @media (min-width: 760px), 674–686: apagar as regras `.pa-student-workspace { padding-bottom ... }` (675–677) e `.pa-workspace-nav-surface { width: 22rem }` (679–681). Veja o achado de declarações redundantes sobre o `.pa-boletim-section` que sobra nesse bloco.
4) No @media (max-width: 420px): apagar 705–707.
5) Manter no TSX o Surface com o Tabs.List (student-workspace-v1.tsx:2013–2028), porque o RAC Tabs precisa da TabList para os painéis, e manter o display:none em redesign-v3.css:103 (ou movê-lo para cá como a única regra de `.pa-workspace-nav-surface`, já que o workspace só existe nesse painel).
Grep confirma que nenhum teste referencia `pa-workspace-nav-surface` nem `5.75rem`.
Validação: em 360 px e 1280 px, o fim da página Notas deve ter o mesmo respiro inferior da Frequência, o último cartão não pode ficar sob o menu fixo e a navegação por Tab até o último controle continua visível (scroll-padding-bottom de redesign-v3.css:432).

**Ganho**

~30 linhas de CSS morto a menos e sem o vazio extra no fim da página Notas no celular e no computador.

**Risco / cuidados da correção**

Baixo: muda só o espaço inferior da página Notas. Conferir em aparelho com safe-area (iPhone instalado como app).

---

### ENX-246 · BAIXA · Seletor que nunca casa, declarações-base sempre sobrescritas e bloco de movimento reduzido duplicado

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:8-2639`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L8-L2639) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-247 · BAIXA · Escadas de :nth-child para os atrasos da lista do Boletim podem virar uma variável por linha

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:143-1220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L143-L1220) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-248 · BAIXA · Variáveis CSS definidas e nunca lidas (--pa-score-*, parte de [data-band]) e var(--pa-band-ink) que sempre cai no fallback

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:247-303`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L247-L303) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

Grep no repositório: `var(--pa-score-accent`, `var(--pa-score-surface`, `var(--pa-score-maximum`, `var(--pa-score-status-surface` e `var(--pa-score-status-border` têm 0 leituras. São 13 declarações (248, 249, 251, 252, 269–273, 285–289, 298) que sobraram do cabeçalho antigo. Os comentários 266–267 e 282–283 descrevem cores e contrastes dessas variáveis mortas ("Stronger amber header"), enquanto o cabeçalho real (`--pa-head-*`) abaixo do mínimo é vermelho (#fcefef/#791f1f). Na paleta global `[data-band]` (1849–1878):
(a) `[data-band='brilliant']` inteiro é morto. Os chips Brilhante são excluídos em 1880–1883, e `.pa-score-head-status[data-band='brilliant']` só existe dentro de `.pa-score-head--brilliant`, cuja cor (2264–2266) vence `--pa-band-ink`.
(b) Em `excellent` e `needs-work`, `--pa-band-surface/text/line` (1856–1858 e 1874–1876) nunca são lidas: o chip Excelente é excluído em 1880–1883, e o chip Precisa melhorar recebe fundo, sombra e cor de `.pa-partials-list > li .pa-partial-feedback[data-band='needs-work']` (1069–1074, especificidade (0,3,1) > (0,3,0)), e PartialFeedbackV1 só aparece dentro de `.pa-partials-list`.
(c) `.pa-score-meter-fill` (2010) não tem ancestral com `data-band` (o atributo está no irmão `.pa-score-head-status`, TSX 1537–1541), então `var(--pa-band-ink, ...)` sempre cai em `--pa-head-soft`.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar as linhas 248, 249, 251, 252, 269–273, 285–289 e 298. Manter `--pa-score-border` (250, lida em 259 e 1897) e todas as `--pa-head-*`.
2) Reescrever ou remover os comentários 266–267 e 282–283 para descrever as `--pa-head-*` (o cabeçalho abaixo do mínimo é vermelho).
3) Apagar 1849–1854 (`[data-band='brilliant']`). Em `[data-band='excellent']` e `[data-band='needs-work']`, apagar surface/text/line (1856–1858 e 1874–1876) e manter só `--pa-band-ink`. Ajustar o comentário 1846–1848, que fala de "stronger shade" que nunca aparece.
4) Linha 2010. ANTES: `background: var(--pa-band-ink, var(--pa-head-soft));` DEPOIS: `background: var(--pa-head-soft);`.
Validação: o Grep de cada variável removida deve retornar só as definições restantes, e a comparação visual da tela Disciplina nas faixas (Precisa melhorar, Não foi muito bem, Foi bem, Excelente, Brilhante) não deve ter diferença. Não há contratos nem testes afetados (layout-964.test.ts só exige `.pa-score-card { width: 100%; min-width: 0 }`).

**Ganho**

Cerca de 25 declarações e comentários enganosos a menos, e uma paleta que reflete o que é realmente pintado.

**Risco / cuidados da correção**

Nenhum visual, se a remoção for exatamente a listada.

---

### ENX-249 · BAIXA · Regras dos cartões de período (.pa-period-tab) sobrescritas ou repetidas sem efeito

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:1035-1477`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1035-L1477) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-250 · BAIXA · Halo pulsante e demais estilos-base do chip 'Brilhante' (e parte do 'Excelente') nunca são aplicados

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:1627-1768`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1627-L1768) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

PartialFeedbackV1 (TSX 729–779) só é renderizado por PartialRowV1, dentro de `<ul className="pa-partials-list">` (TSX 1591–1600). Por isso `.pa-partials-list .pa-partial-feedback--brilliant` (0,2,0) sempre vence `.pa-partial-feedback--brilliant` (0,1,0) em animation, box-shadow e font-weight, e `.pa-partials-list .pa-partial-feedback` (395–402, (0,2,0)) vence o `gap`. Consequências: `@keyframes pa-brilliant-halo` (1756–1768) nunca roda, o comentário 1647–1648 ("the halo breathes slowly") é falso e font-weight 800, box-shadow forte e gap 0,25rem nunca aparecem. O mesmo vale para `.pa-partial-feedback--excellent`: `gap: 0.25rem` (1580) e `font-size: 0.7rem` (1589) perdem para 398 e 400 (0,18rem e 0,6rem). E a entrada `.pa-partial-feedback--brilliant` do movimento reduzido (1808) também perde, o que obrigou a duplicar em 2636.

**Correção necessária (passo a passo, linha a linha)**

1) Fundir a variante da lista na regra-base, em 1627–1654: trocar `font-weight: 800;` por `font-weight: 700;`, `box-shadow: 0 2px 12px -4px rgb(186 117 23 / 0.9);` por `box-shadow: 0 1px 5px -2px rgb(186 117 23 / 0.7);`, e o animation de 3 itens pelos 2 itens efetivos (`pa-brilliant-rise ... 250ms both, pa-gold-drift 14s ease-in-out infinite alternate`). Apagar `gap: 0.25rem;` (1631) e o comentário 1647–1648.
2) Apagar 1075–1081 (`.pa-partials-list .pa-partial-feedback--brilliant`) e o comentário 1066–1068.
3) Apagar `@keyframes pa-brilliant-halo` (1756–1768). Grep confirma que só este arquivo o cita.
4) Em 1577–1592, apagar `gap: 0.25rem;` (1580) e `font-size: 0.7rem;` (1589).
5) Com a fusão, a regra 1808 passa a vencer (mesma especificidade e vem depois), então dá para remover `.pa-partials-list .pa-partial-feedback--brilliant` de 2636 (veja o achado de blocos duplicados).
Validação: comparar a captura de uma atividade Brilhante e de uma Excelente antes e depois (devem ser idênticas) e conferir com prefers-reduced-motion. Não há testes nem contratos afetados.

**Ganho**

Remove ~25 linhas e uma animação "fantasma", e alinha o CSS ao que o aluno realmente vê.

**Risco / cuidados da correção**

Nenhum visual: só se removem valores que nunca vencem a cascata.

---

### ENX-251 · BAIXA · Prop `profile` do workspace é sempre null em produção (código usado só por teste)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.tsx:408-465`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L408-L465) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-252 · BAIXA · Fallback para o campo legado `closingSummary` nunca é usado com o servidor atual

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.tsx:458-461`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L458-L461) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C41 |
| Outros locais | [`server/student-portal/publication/term-closing-self-v1.ts:101-104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/term-closing-self-v1.ts#L101-L104)<br>[`server/student-portal/publication/term-closing-self-v1.ts:145`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/term-closing-self-v1.ts#L145)<br>[`shared/student-portal-contracts/self-v1.ts:122-125`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/self-v1.ts#L122-L125) |

**Evidência**

`````tsx
458:   // Each trimester tab shows its own summary, never another trimester's.
459:   const activeSummary =
460:     data.closingSummaries?.find((summary) => summary.period === active) ??
461:     (data.closingSummary?.period === active ? data.closingSummary : undefined);
Servidor (server/student-portal/publication/term-closing-self-v1.ts:101-104,145-146):
  const summaries = periods.map(...).filter(...);
  return { closings, summary: summaries.at(-1), summaries };
    ...(summary ? { closingSummary: summary } : {}),
    ...(summaries.length ? { closingSummaries: summaries } : {}),
`````

**Problema**

`summary` é sempre `summaries.at(-1)`, então o servidor nunca envia `closingSummary` sem `closingSummaries`, e a segunda metade da expressão (461) é inalcançável. O campo singular só foi mantido para "pages that only know the single field" durante a transição de 24/09/2026 (self-v1.ts:123-125). Dois meses depois, nenhuma página antiga sobrevive (as sessões expiram) e a UI atual não depende dele.

**Correção necessária (passo a passo, linha a linha)**

1) student-workspace-v1.tsx:459-461: ANTES (3 linhas acima), DEPOIS `const activeSummary = data.closingSummaries?.find((summary) => summary.period === active);`.
2) tests/student-portal/ui/workspace/student-workspace-v1.test.tsx:582-588 ('shows a trimester summary only on its own tab'): trocar `closingSummary: summary('T2')` por `closingSummaries: [summary('T2')]`.
3) Opcional, em issue de contrato do Portal: deixar de emitir `closingSummary` em term-closing-self-v1.ts:101-104 e 145 e retirá-lo de shared/student-portal-contracts/self-v1.ts:122. Ajustar tests/student-portal/academic/term-closing-v1.test.ts:478-482 e 522 e tests/student-portal/admin/atomic-publication-v2.postgres.ts:514 e 526.
Validação: npm run verify.

**Ganho**

Remove um caminho legado e mais um ponto de divergência entre os dois formatos de resumo. Com o item 3, a resposta /api/student/me deixa de duplicar o último resumo.

**Risco / cuidados da correção**

Nenhum para a UI. O item 3 muda o contrato do self e deve ser feito à parte.

---

### ENX-253 · BAIXA · markBandV1 duplica a regra de 'Brilhante' (≥ 90%) que já existe em isBrilliantMarkV1

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.tsx:709-719`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L709-L719) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C41 |

**Evidência**

`````tsx
713:   const milli = (amount: number) => Math.round(amount * 1000);
714:   // ≥ 90% ⇔ 10·value ≥ 9·maximum; ≥ 80% ⇔ 5·value ≥ 4·maximum; < 40% ⇔ 5·value < 2·maximum.
715:   if (meetsMinimum && brilliantAllowed && milli(value) * 10 >= milli(maximum) * 9)
716:     return 'brilliant';
shared/student-portal-contracts/brilliant-seal-v1.ts:31-35:
export function isBrilliantMarkV1(mark: MarkV1 | undefined): boolean {
  if (mark?.kind !== 'score' || mark.meetsMinimum !== true || !mark.maximum) return false;
  return Math.round(mark.value * 1000) * 10 >= Math.round(mark.maximum * 1000) * 9;
`````

**Problema**

A faixa Brilhante do cabeçalho e das AV e a regra que concede o selo (isBrilliantMarkV1, usada por earnsSealV1/earnsAssessmentSealV1, que este arquivo já importa nas linhas 37-40) são a mesma conta escrita duas vezes. O comentário de brilliant-seal-v1.ts:9 diz explicitamente "The same rule as the Brilhante band of the trimester header". Se o limiar mudar em um lugar só, a etiqueta "Brilhante" e o selo passam a discordar.

**Correção necessária (passo a passo, linha a linha)**

1) Linhas 37-40: acrescentar `isBrilliantMarkV1` ao import de '../../../../shared/student-portal-contracts/brilliant-seal-v1'.
2) Linhas 715-716: ANTES `if (meetsMinimum && brilliantAllowed && milli(value) * 10 >= milli(maximum) * 9) return 'brilliant';`, DEPOIS `if (brilliantAllowed && isBrilliantMarkV1(mark)) return 'brilliant';`. É equivalente: a linha 712 já garantiu `meetsMinimum !== null` e `maximum` verdadeiro, e isBrilliantMarkV1 exige `meetsMinimum === true`.
3) Ajustar o comentário 714 para citar só os limiares de 80% e 40%.
Validação: os testes de Brilhante em tests/student-portal/ui/workspace/student-workspace-v1.test.tsx e os de selo em tests/student-portal/admin/seals-read-v1.test.ts.

**Ganho**

Uma única definição de Brilhante para etiqueta, faixa e selo, sem risco de a tela mostrar "Brilhante" sem o selo correspondente por divergência de regra.

---

### ENX-254 · BAIXA · ScoreHeadV1 recalcula periodStatusV1 seis vezes e a nota de referência duas vezes por render

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.tsx:1497-1562`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1497-L1562) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-255 · BAIXA · Condição redundante na composição do quantitativo com a PARA

| Campo | Valor |
|---|---|
| Local | [`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:213-219`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L213-L219) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-256 · BAIXA · Avisos calculados pelo motor viajam em `warningCodes` mas nenhuma tela os lê

| Campo | Valor |
|---|---|
| Local | [`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:222-256`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L222-L256) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-257 · BAIXA · Motor tem ramos inalcançáveis desde que a cobertura passou a ser sempre completa (BN-DEC-042)

| Campo | Valor |
|---|---|
| Local | [`src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts:342-395`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts#L342-L395) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-258 · BAIXA · Máximo anual e fórmula de 'atinge o mínimo' reimplementados fora do helper único do núcleo

| Campo | Valor |
|---|---|
| Local | [`src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts:7-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts#L7-L22) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C41 |
| Outros locais | [`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L30)<br>[`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:131-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L131-L133)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L32)<br>[`server/gradebook/application/read-models/performance/performance-analytics-v6.ts:376-377`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analytics-v6.ts#L376-L377)<br>[`server/gradebook/application/results/relational-performance-facts-v2.ts:56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/results/relational-performance-facts-v2.ts#L56)<br>[`server/student-portal/academic/term-closing-v1.ts:23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/academic/term-closing-v1.ts#L23)<br>[`src/features/student-portal/workspace/annual-goal-v1.tsx:15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/annual-goal-v1.tsx#L15) |

**Evidência**

`````ts
7: const annualMaximum = BigInt(
8:   ([1, 2, 3] as const).reduce((sum, term) => sum + SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[term], 0),
22:   return BigInt(valueMilli) * annualMaximum >= BigInt(maximumMilli) * BigInt(minimumApprovalMilli);
Cópias:
server/gradebook/application/read-models/performance/performance-analysis-v3.ts:30: const ANNUAL_MAXIMUM = TERMS.reduce((sum, term) => sum + SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[term], 0);
performance-analysis-v3.ts:131-133:  BigInt(raw.valueMilli!) * BigInt(ANNUAL_MAXIMUM) >= BigInt(raw.maximumMilli!) * BigInt(minimum)
performance-analytics-v6.ts:32 (mesma soma) e :376-377: BigInt(fact.valueMilli!) * BigInt(ANNUAL_MAXIMUM) < BigInt(effectiveMaximum) * BigInt(minimum)
relational-performance-facts-v2.ts:56 (mesma soma)
server/student-portal/academic/term-closing-v1.ts:23: const ANNUAL_MAXIMUM_MILLI = 100_000;
`````

**Problema**

O máximo anual (30+30+40) é recalculado em quatro módulos e escrito literalmente como 100_000 em um quinto. A classificação de apresentação `valor * máximoAnual >= máximo * mínimo`, que o CONSUMER_MAP e o CONTRACTS.md:49 atribuem só a este helper, é reescrita inline no Desempenho (performance-analysis-v3:131 e performance-analytics-v6:376). Isso contraria a regra do AGENTS de que uma regra acadêmica existe em um único núcleo. Se os máximos dos trimestres mudarem, server/student-portal/academic/term-closing-v1.ts:23 fica divergente sem aviso, e qualquer ajuste do limiar precisa ser replicado à mão em três lugares.

**Correção necessária (passo a passo, linha a linha)**

1) resolve-simplified-academic-engine-v1.ts, após a linha 7: exportar `export const SIMPLIFIED_ANNUAL_MAXIMUM_MILLI_V1 = SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[1] + SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[2] + SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[3];`.
2) resolve-student-mark-presentation-v1.ts:7-9: ANTES `const annualMaximum = BigInt(([1, 2, 3] as const).reduce(...))`, DEPOIS `const annualMaximum = BigInt(SIMPLIFIED_ANNUAL_MAXIMUM_MILLI_V1);`.
3) Trocar as somas locais por esse import em performance-analysis-v3.ts:30, performance-analytics-v6.ts:32 e relational-performance-facts-v2.ts:56, e o literal em server/student-portal/academic/term-closing-v1.ts:23.
4) Em issue própria do Desempenho (CONTRACTS.md:53 pediu para não mexer nisso na #747): em performance-analysis-v3.ts:130-133, ANTES `} else if (BigInt(raw.valueMilli!) * BigInt(ANNUAL_MAXIMUM) >= BigInt(raw.maximumMilli!) * BigInt(minimum)) {`, DEPOIS `} else if (resolveStudentMarkPresentationV1({ valueMilli: raw.valueMilli, maximumMilli: raw.maximumMilli, minimumApprovalMilli: minimum }) === true) {`. Em performance-analytics-v6.ts:374-377, usar `=== false` no filtro `below`. O cálculo de `gapMilli` (452-458) é outra conta e só passa a usar a constante exportada.
5) annual-goal-v1.tsx:15 (UI, que não importa o núcleo) fica coberto pelo achado do mínimo de 60%.
Validação: npm run verify, mais tests/gradebook/performance/* e tests/student-portal/academic/term-closing-v1.test.ts.

**Ganho**

Uma única definição do máximo anual e da classificação de apresentação, cumprindo AGENTS e CONTRACTS.md. Fica impossível que Portal e Desempenho classifiquem a mesma nota de formas diferentes depois de uma mudança.

**Risco / cuidados da correção**

O helper valida a entrada com zod: `minimumApprovalMilli` precisa ser positivo, enquanto o CHECK do banco aceita 0. Com mínimo 0, as chamadas no Desempenho passariam a lançar erro. Tratar mínimo 0 antes da chamada ou confirmar que ele nunca ocorre (academic-reader-v1 já o rejeita).

---

### ENX-259 · BAIXA · `auditPendingSnapshotV1` é export de produção usado só pelo teste

| Campo | Valor |
|---|---|
| Local | [`src/platform/audit-pending-v1.ts:35-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L35-L37) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-260 · BAIXA · Três arquivos de repasse sem lógica: brand-mark.tsx, gradebook-council-surface.tsx e gradebook-workspace-page.tsx

| Campo | Valor |
|---|---|
| Local | [`src/platform/gradebook-workspace-page.tsx:1-5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-page.tsx#L1-L5) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-261 · BAIXA · Mapa de áreas do Banco repetido em quatro estruturas e pré-carga de áreas que a pessoa não pode abrir

| Campo | Valor |
|---|---|
| Local | [`src/platform/gradebook-workspace-shell.tsx:131-160`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L131-L160) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-262 · BAIXA · Abas internas do Banco (tablist, teclado, refs) ficam ocultas por CSS em produção e só os testes as usam

| Campo | Valor |
|---|---|
| Local | [`src/platform/gradebook-workspace-shell.tsx:223-351`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L223-L351) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C42 |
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

A classe `platform-shell--v2` é aplicada sempre (App.tsx:493), e styles.css:803-806 esconde `.gradebook-area-tabs` com display:none. Em produção, os seis botões role="tab" nunca aparecem e não recebem foco, então o tratamento de setas/Home/End (nextSurfaceFromKey, handleTabKeyDown), o Map de refs e o laço de renderização nunca rodam para o usuário. A navegação real é feita pelas abas da barra superior (navigation.tsx ShellSectionTabsV1 → SectionLinksV1). Esse código só continua vivo porque testes em jsdom, que ignora CSS, clicam nessas abas ou leem o texto do arquivo (centers-retirement-v1.test.tsx:91-140, workspace-epoch-refresh-v1.test.tsx:80 e 101, f9-shell-security-hardening.test.ts:73-81, wave-17-final-integration.test.ts:43, performance-dashboard-v5-ui.test.ts:45).

Há também um efeito colateral de acessibilidade: cada painel é role="tabpanel" com aria-labelledby apontando para um tab invisível, justamente a "relação tab-panel pendurada" que o comentário de ShellSectionTabsV1 (navigation.tsx:291) diz evitar. O CSS .gradebook-area-tab* (styles.css:272-330) também é morto.

**Correção necessária (passo a passo, linha a linha)**

1) gradebook-workspace-shell.tsx: remover NOTES_TABS_V1 (66), nextSurfaceFromKey (223-235), tabRefs (266), handleTabKeyDown (301-310) e o bloco `{activeSurface !== 'importacao' && (<div role="tablist" ...>...</div>)}` (321-351). Manter dentro de `.gradebook-area-nav` só `{activeSurface === 'performance' ? null : <GradebookYearContextBanner failureOnly />}`. Tirar do import da linha 3-14 `type KeyboardEvent` e `useRef` (que ficam sem uso).
2) WorkspaceSurfaceV1 (392-398):
ANTES: role={surface.id === 'importacao' ? undefined : 'tabpanel'} aria-labelledby={... `gradebook-tab-${surface.id}`}
DEPOIS: role={surface.id === 'importacao' ? undefined : 'region'} aria-label={surface.id === 'importacao' ? undefined : surface.label}
3) src/styles.css: apagar as regras 272-330 (.gradebook-area-tabs, ::-webkit-scrollbar, .gradebook-area-tab, :hover, --selected, ::after, :focus-visible) e, em 803-804, retirar `.platform-shell--v2 .gradebook-area-tabs` do seletor (manter `.pa-area-tabs`).
4) Testes: workspace-epoch-refresh-v1.test.tsx:80 e 101 → trocar o clique na aba por `window.location.hash = '#/banco-de-notas?area=performance'` + `dispatchEvent(new HashChangeEvent('hashchange'))` (o padrão já usado na linha 72-75); getByRole('tabpanel', …) → getByRole('region', …). centers-retirement-v1.test.tsx:91-96 → conferir a região visível em vez de aria-selected; apagar o caso 'preserva o teclado…' (122-140). f9-shell-security-hardening.test.ts:73-81, wave-17-final-integration.test.ts:43 e performance-dashboard-v5-ui.test.ts:45 → remover as asserções de 'role="tablist"', 'role="tab"', tabIndex e teclas.
Validação: rodar só os 5 arquivos de teste citados. No navegador, abrir #/banco-de-notas?area=audit e conferir no inspetor de acessibilidade a região "Auditoria" sem referência a elemento oculto.

**Ganho**

Cerca de 60 linhas de TSX e 60 de CSS a menos, sem mudar nada visível. Remove a relação ARIA quebrada e o custo de renderizar seis botões ocultos a cada render do shell. Os testes passam a cobrir o caminho real (hash/abas da barra superior).

**Risco / cuidados da correção**

Baixo para o usuário, porque o elemento já é invisível. O risco fica nos testes, que precisam ser reescritos para navegar por hash.

---

### ENX-263 · BAIXA · Exports sem consumidor externo ou usados só por testes nos módulos do lote

| Campo | Valor |
|---|---|
| Local | [`src/platform/groups-client-v1.ts:10-79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/groups-client-v1.ts#L10-L79) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

Um grep no repositório confirma: GroupsCallV1, GroupsClientStateV1, GROUPS_FAILURE_TEXT_V1, BACK_STEP_ATTRIBUTE_V1 e importPendingLabelV1 só são usados dentro do próprio arquivo, e o `export` é desnecessário (deadcode-unused.txt:206-210). auditPendingSnapshotV1 só é importado por tests/gradebook/audit-workspace-ui/audit-pending-badge-v1.test.ts. O re-export `export { shouldReloadFailedModuleV1 }` de gradebook-workspace-shell existe só para tests/gradebook/settings/stale-chunk-recovery-v1.test.ts:3, porque a função mora em src/shared/live-data/route-load-failure-v1.ts. Isso amplia a superfície pública dos módulos, dificulta detectar código morto e faz o teste depender do shell do Banco (que importa HeroUI e o painel de importação) para testar uma função pura.

**Correção necessária (passo a passo, linha a linha)**

1) groups-client-v1.ts:10, 17 e 57: remover a palavra `export`. Os tipos continuam usados internamente; GROUPS_FAILURE_TEXT_V1 só por failureTextV1.
2) back-closes-overlay-v1.ts:45: `export const BACK_STEP_ATTRIBUTE_V1` → `const BACK_STEP_ATTRIBUTE_V1`.
3) navigation.tsx:82: `export function importPendingLabelV1` → `function importPendingLabelV1`.
4) gradebook-workspace-shell.tsx:22: apagar `export { shouldReloadFailedModuleV1 };` e, em tests/gradebook/settings/stale-chunk-recovery-v1.test.ts:3, importar de '../../../src/shared/live-data/route-load-failure-v1'.
5) audit-pending-v1.ts:35-37: apagar auditPendingSnapshotV1. Em audit-pending-badge-v1.test.ts, verificar a contagem com `renderHook(() => useAuditPendingCountV1())` (ambiente jsdom) e o ano pelo efeito de publishAuditPendingV1 ignorando outro ano (count inalterado).
Validação: `npx tsc --noEmit`, `npm run lint` e os dois testes citados.

**Ganho**

Superfície pública menor e mais fácil de auditar, e o teste da recarga de módulo deixa de carregar o shell do Banco.

**Risco / cuidados da correção**

Nenhum em produção; só ajustes nos dois testes indicados.

---

### ENX-264 · BAIXA · Validação de e-mail, aviso (NoticeV1) e normalização de texto duplicados nas telas de Acessos/Grupos

| Campo | Valor |
|---|---|
| Local | [`src/platform/groups-setting-v1.tsx:50-93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/groups-setting-v1.tsx#L50-L93) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-265 · BAIXA · guardDraft na lateral é redundante e bloqueia Ctrl/Cmd+clique para abrir área em nova aba

| Campo | Valor |
|---|---|
| Local | [`src/platform/navigation.tsx:141-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L141-L143) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C42 |
| Outros locais | [`src/shared/forms/draft-navigation-v1.ts:125-163`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L125-L163) |

**Evidência**

`````tsx
141: const guardDraft = (event: MouseEvent<HTMLAnchorElement>) => {
142:   if (!allowDraftNavigationV1()) event.preventDefault();
143: };
...
249:                         onClick={guardDraft}

src/shared/forms/draft-navigation-v1.ts:141-155 (registrado junto com o mesmo guard):
    const link = (event: MouseEvent) => {
      ...
      if (anchor && anchor.href !== window.location.href && !event.ctrlKey && !event.metaKey && anchor.target !== '_blank') {
        event.preventDefault();
      }
    };
    window.addEventListener(EVENT, prevent);
    ...
    document.addEventListener('click', link, true);
`````

**Problema**

allowDraftNavigationV1() só devolve false quando algum useDraftNavigationGuardV1 está ativo. Esse mesmo efeito registra, em captura no document, o listener `link`, que já cancela qualquer clique em <a href> que mudaria o endereço. Como o listener de captura no document roda antes do onClick delegado do React, `event.defaultPrevented` já é true quando guardDraft executa, e seu preventDefault não tem efeito. A única diferença real piora o comportamento: `link` deixa passar Ctrl/Cmd+clique (abrir em nova aba não destrói o rascunho), mas guardDraft cancela esse clique. Com uma edição pendente, o usuário não consegue abrir outra área do Centro em nova aba pela lateral.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/navigation.tsx: apagar guardDraft (141-143) e o atributo `onClick={guardDraft}` (249).
2) Linha 2: `import type { MouseEvent, ReactNode } from 'react';` → `import type { ReactNode } from 'react';`.
3) Linha 19: o import de allowDraftNavigationV1 fica sem uso; remover.
4) Teste (tests/platform-navigation-v2.test.ts ou novo): renderizar ShellSidebarV3 com renderHook(() => useDraftNavigationGuardV1(true)); um clique simples no link de área deve terminar com defaultPrevented=true (bloqueado pelo guard central) e um clique com ctrlKey deve terminar com defaultPrevented=false.
Validação: com uma edição pendente em Banco › Configurações (nomes de avaliações), Ctrl+clique em 'Painel do Aluno' na lateral abre nova aba, e um clique simples continua sem navegar.

**Ganho**

Um único ponto de proteção de rascunho, como já ocorre em toda a aplicação, e o Ctrl/Cmd+clique volta a funcionar.

**Risco / cuidados da correção**

Muito baixo: a proteção continua garantida pelo listener central de draft-navigation-v1.

---

### ENX-266 · BAIXA · Duas barreiras de erro empilhadas no Banco: a externa (AreaErrorBoundaryV1) nunca recebe erros

| Campo | Valor |
|---|---|
| Local | [`src/platform/pages.tsx:313-318`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L313-L318) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C42 |
| Outros locais | [`src/platform/notes-page.tsx:21-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/notes-page.tsx#L21-L102)<br>[`src/shared/ui/area-error-boundary-v1.tsx:16-21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/area-error-boundary-v1.tsx#L16-L21)<br>[`src/App.tsx:631`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L631) |

**Evidência**

`````tsx
313:     default:
314:       return (
315:         <AreaErrorBoundaryV1 key="banco-de-notas" label="Banco de notas">
316:           <NotesPage />
317:         </AreaErrorBoundaryV1>
318:       );

src/platform/notes-page.tsx:79-82:
export function NotesPage() {
  return (
    <GradebookRouteBoundary>
      <Suspense

src/shared/ui/area-error-boundary-v1.tsx:19-21:
 * ... A missing file reloads the page once by itself, as the Banco de notas does.
`````

**Problema**

NotesPage tem como primeiro elemento a sua própria barreira GradebookRouteBoundary (notes-page.tsx:23-77), que captura qualquer erro de carga ou de render do Banco e mostra 'Banco de notas indisponível' com os códigos BN-CARGA/BN-TELA (decisão do incidente #839). Por isso, o AreaErrorBoundaryV1 que pages.tsx coloca em volta nunca é acionado para o Banco: nem a mensagem dele nem a recarga automática única de módulo velho (componentDidCatch) se aplicam. A `key="banco-de-notas"` também é redundante, porque App.tsx:631 já remonta tudo com `<div key={route}>`. O comentário de area-error-boundary-v1.tsx ('as the Banco de notas does') sugere comportamento igual, mas a barreira do Banco, por decisão, não recarrega sozinha.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/pages.tsx:313-318:
ANTES:
    default:
      return (
        <AreaErrorBoundaryV1 key="banco-de-notas" label="Banco de notas">
          <NotesPage />
        </AreaErrorBoundaryV1>
      );
DEPOIS:
    default:
      // NotesPage owns its boundary (BN-CARGA/BN-TELA, #839).
      return <NotesPage />;
2) src/shared/ui/area-error-boundary-v1.tsx:19-21: ajustar o comentário para não afirmar que o Banco recarrega sozinho.
3) Testes: tests/adm-shell-review-followups-v1.test.tsx:83-86 ('a failure in the Banco de notas page stays in its area') continua passando, porque o título vem de GradebookRouteBoundary. Rodar também tests/live-data/notes-route-resilience-839.test.tsx.

**Ganho**

Uma camada a menos e o comportamento de erro do Banco fica explícito num único lugar.

**Risco / cuidados da correção**

Muito baixo. Só um erro lançado pela própria renderização de fallback de GradebookRouteBoundary deixaria de ser contido, e então cairia no AreaErrorBoundaryV1 'whole' do App.

---

### ENX-267 · BAIXA · correlationId do estado de erro da plataforma nunca é preenchido; o chip 'Correlação' do App é inalcançável

| Campo | Valor |
|---|---|
| Local | [`src/platform/platform-data-v2.ts:7-10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/platform-data-v2.ts#L7-L10) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-268 · BAIXA · Componente EmptyState e seu CSS não são usados em lugar nenhum

| Campo | Valor |
|---|---|
| Local | [`src/platform/presentation.tsx:7-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/presentation.tsx#L7-L31) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-269 · BAIXA · Categoria 'Configuração' e ícone 'configuration' da busca nunca são produzidos (ramo morto)

| Campo | Valor |
|---|---|
| Local | [`src/platform/search-model.ts:10-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search-model.ts#L10-L22) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-270 · BAIXA · Estilo do contador de pendências duplicado entre a coluna lateral e as abas de seção

| Campo | Valor |
|---|---|
| Local | [`src/platform/section-links-v1.css:7-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/section-links-v1.css#L7-L22) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C43 |
| Outros locais | [`src/styles.css:2016-2030`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L2016-L2030) |

**Evidência**

`````css
section-links-v1.css:7 `/* Pending count beside a section name (the Auditoria): same badge as the side column. */` e 8-22 `.shell-sections__count { ... min-width: 1.35rem; height: 1.25rem; ... padding: 0 0.4rem; ... border-radius: 999px; background: #f59e0b; color: #451a03; ... font-weight: 700; font-variant-numeric: tabular-nums; ...}`. Em src/styles.css:2016-2030, `.shell-side__count { min-width: 1.35rem; height: 1.25rem; ... padding: 0 0.4rem; border-radius: 999px; background: #f59e0b; color: #451a03; ... font-variant-numeric: tabular-nums; font-weight: 700; ...}`.
`````

**Problema**

O próprio comentário declara que é o mesmo selo da coluna lateral, mas cores, raio, tamanho e tipografia estão copiados com valores fixos em dois arquivos. Mudar a cor ou o tamanho do selo, por exemplo para tokens de tema, exige editar os dois lugares, e eles já diferem em font-size (0.7rem contra 0.68rem) e line-height.

**Correção necessária (passo a passo, linha a linha)**

1) src/styles.css:2016: trocar o seletor por `.shell-side__count,\n.shell-sections__count {` com as propriedades comuns (min-width, height, padding, border-radius, background, color, font-weight, font-variant-numeric, text-align). Manter em `.shell-side__count` só `flex: none; margin-left: auto; line-height: 1.25rem; font-size: 0.68rem;`.
2) src/platform/section-links-v1.css:7-22 → manter só `.shell-sections__count { display: inline-grid; place-items: center; margin-left: 0.4rem; line-height: 1; }`.
3) Validar visualmente a coluna lateral (normal e recolhida) e a aba Importação › Auditoria/Conciliação com pendências. Conferir tests/platform-section-links-styles.d.ts e `npm run build`.

**Ganho**

Uma única definição visual do selo de pendências.

**Risco / cuidados da correção**

Baixo: só CSS. Requer conferência visual.

---

### ENX-271 · BAIXA · Três implementações do mesmo leitor periódico da coluna lateral (saúde, Conciliação, Auditoria)

| Campo | Valor |
|---|---|
| Local | [`src/platform/sidebar-health-v1.ts:16-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/sidebar-health-v1.ts#L16-L83) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C43 |
| Outros locais | [`src/platform/reconciliation-pending-v1.ts:43-101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/reconciliation-pending-v1.ts#L43-L101)<br>[`src/platform/audit-pending-v1.ts:61-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L61-L102) |

**Evidência**

`````ts
sidebar-health-v1.ts:21-31 `let active: AbortController | undefined; let last = -Infinity; let stopped = false; const read = async () => { if (stopped || active || document.visibilityState === 'hidden' || Date.now() - last < SIDEBAR_HEALTH_EVERY_MS_V1) return;` e 65-82 (setInterval + visibilitychange + setTimeout inicial + cleanup). reconciliation-pending-v1.ts:51-99 tem a mesma estrutura linha a linha (`let stopped = false; let active...; const timer = setInterval(...); document.addEventListener('visibilitychange', visible); const first = setTimeout(...)`), com o mesmo comentário 'After the page itself has its data: the ... never competes with the first open.' (sidebar 72 / reconciliation 86). audit-pending-v1.ts:61-102 é uma terceira variante.
`````

**Problema**

O padrão 'ler a cada 5 min enquanto visível, na volta da visibilidade e um pouco depois da abertura, abortando no desmonte' existe três vezes, com regras diferentes. A saúde e a Conciliação limitam a leitura na volta da visibilidade a uma a cada 5 min. A Auditoria (audit-pending-v1.ts:91 `const visible = () => void read();`) lê a cada alternância de aba do navegador, sem intervalo mínimo. Cada correção, como a da leitura abortada na Conciliação, precisa ser repetida nas três. Na página Saúde, a bolinha da coluna e a página leem o mesmo endpoint sem compartilhar o resultado, então a bolinha pode mostrar outro estado por até 5 min depois de um 'Atualizar'.

**Correção necessária (passo a passo, linha a linha)**

1) Extrair para src/platform/reconciliation-pending-v1.ts, ou para um arquivo já existente de src/shared/live-data/, um único hook `useVisibleReaderV1(read: (signal: AbortSignal) => Promise<void>, { enabled, everyMs, firstMs, gapOnVisitMs, visit })` com o corpo de reconciliation-pending-v1.ts:46-100, já com a correção do abort.
2) sidebar-health-v1.ts:16-83 → `useVisibleReaderV1(async (signal) => setState(systemHealthStateV1(await postHealthV1('/api/platform/system-health', {}, SYSTEM_HEALTH_BODY_BYTES_V1, isSystemHealthSnapshotV1, signal), Date.now())), { enabled, everyMs: 5*60_000, firstMs: 3_000 })`, mais o reset para null em falha.
3) reconciliation-pending-v1.ts:43-101 → chamada ao hook com `gapOnVisitMs: 30_000`.
4) audit-pending-v1.ts:87-99 → chamada ao hook. Isso aplica o mesmo intervalo mínimo de 5 min na volta da visibilidade e elimina a leitura a cada Alt+Tab.
5) Opcional: na página Saúde, publicar o estado calculado por systemHealthStateV1 num store simples, como o de reconciliation-pending-v1.ts:12-24, que a bolinha lê.
Testes: os casos existentes da coluna lateral (tests/platform-navigation-v2.test.ts e tests/live-data/administrative-shell-839.test.tsx) devem continuar verdes. Validar com `npx vitest run tests/platform-navigation-v2.test.ts tests/live-data`.

**Ganho**

Remove cerca de 80 linhas duplicadas, unifica o intervalo mínimo (a Auditoria deixa de gerar uma requisição a cada troca de aba) e concentra as correções num único lugar.

**Risco / cuidados da correção**

Baixo e médio: a Auditoria também publica por ano e escuta o live-refresh. O hook comum deve aceitar o `read` específico sem mudar essa semântica.

---

### ENX-272 · BAIXA · Aliases 'birth'/'publication' em studentPortalHref e no tipo StudentPortalSection só são exercitados por testes

| Campo | Valor |
|---|---|
| Local | [`src/platform/student-portal-module.ts:37-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/student-portal-module.ts#L37-L52) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C43 |
| Outros locais | [`tests/student-portal/ui/reconstruction-1101.test.tsx:66-67`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/reconstruction-1101.test.tsx#L66-L67)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:221`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L221) |

**Evidência**

`````ts
student-portal-module.ts:37-38 `export type StudentPortalSection =\n  (typeof studentPortalSections)[number]['id'] | 'birth' | 'publication';` e 47-52 `let area: string = section;\n  if (section === 'birth') area = 'credentials';\n  else if (section === 'publication') area = 'audit';`. portalSectionFromHash (42-43) já converte esses valores e nunca os retorna. Os chamadores de produção (navigation.tsx:99, search-model.ts:74, student-portal-admin-page.tsx:425 e 545) passam só ids de studentPortalSections. O único uso é tests/student-portal/ui/reconstruction-1101.test.tsx:66-67.
`````

**Problema**

Os ramos 'birth'/'publication' de studentPortalHref e os membros extras da união são inalcançáveis em produção (C2/C3): nenhum código gera esses valores. Eles alargam o tipo usado pela página do Painel (student-portal-admin-page.tsx:221) com estados que nunca ocorrem. O redirecionamento de endereços antigos (?area=birth, ?area=publication) é feito por portalSectionFromHash e pode continuar.

**Correção necessária (passo a passo, linha a linha)**

1) student-portal-module.ts:37-38 → `export type StudentPortalSection = (typeof studentPortalSections)[number]['id'];`.
2) Linhas 46-52 → `export const studentPortalHref = (section: StudentPortalSection) => '#/painel-do-aluno?area=' + section;` (remover também o comentário da linha 46 ou movê-lo para portalSectionFromHash).
3) Manter as linhas 42-43 (compatibilidade com links antigos).
4) tests/student-portal/ui/reconstruction-1101.test.tsx:66-67: remover as duas asserções de studentPortalHref('birth'/'publication') e manter as de portalSectionFromHash (64-65).
5) Validar com `npx tsc --noEmit` e `npx vitest run tests/student-portal/ui/reconstruction-1101.test.tsx`.

**Ganho**

Tipo e função menores, sem ramos que só existem para teste.

**Risco / cuidados da correção**

Nenhum em produção: nenhum chamador passa esses valores.

---

### ENX-273 · BAIXA · Seções legadas 'birth' e 'publication' em StudentPortalSection só são exercitadas pelo teste reconstruction-1101

| Campo | Valor |
|---|---|
| Local | [`src/platform/student-portal-module.ts:37-51`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/student-portal-module.ts#L37-L51) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T8 |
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

O tipo e os ramos existem só para o teste. O redirecionamento `area=birth → credentials` (linha 42) aponta para uma área que já não mostra nascimento, então o comentário da linha 46 está errado.

**Correção necessária (passo a passo, linha a linha)**

1) src/platform/student-portal-module.ts:
   ANTES (37-38): `export type StudentPortalSection = (typeof studentPortalSections)[number]['id'] | 'birth' | 'publication';`
   DEPOIS: `export type StudentPortalSection = (typeof studentPortalSections)[number]['id'];`
   ANTES (46-52): comentário, mais `let area…; if (section === 'birth') …; else if (section === 'publication') …; return '#/painel-do-aluno?area=' + area;`
   DEPOIS: `export const studentPortalHref = (section: StudentPortalSection) => '#/painel-do-aluno?area=' + section;`
   Linha 42 (`if (selected === 'birth') return 'credentials';`): remover. Sem ela, `area=birth` cai em 'overview' pela linha 44. Manter a linha 43 (publication → audit) só se o responsável quiser preservar links antigos.
2) tests/student-portal/ui/reconstruction-1101.test.tsx:63-68: apagar as linhas 66-67. Ajustar ou remover a 64 conforme a decisão sobre a linha 42, e renomear o teste para o que ainda verifica.
3) Nenhum chamador muda: navigation.tsx:99,120, search-model.ts:74 e student-portal-admin-page.tsx:98,221,289,319,425,545 já usam ids válidos.
Validação: `npm run typecheck` e `npx vitest run tests/student-portal/ui/reconstruction-1101.test.tsx tests/platform-settings-and-navigation-1287.test.tsx`.

**Ganho**

Remove um tipo e ramos mortos e um redirecionamento semanticamente errado, e o tipo da seção passa a refletir só as áreas reais.

**Risco / cuidados da correção**

Baixo: links antigos com area=birth passam a abrir a Visão geral em vez de Credenciais, que de todo modo não mostra mais nascimento.

---

### ENX-274 · BAIXA · withStudentPortalModule repete no cliente o filtro que o servidor já aplica ao Painel do Aluno

| Campo | Valor |
|---|---|
| Local | [`src/platform/student-portal-module.ts:53-61`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/student-portal-module.ts#L53-L61) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-275 · BAIXA · Dupla ativação nas análises da Saúde: aba selecionada e, dentro dela, botão 'Ver …'

| Campo | Valor |
|---|---|
| Local | [`src/platform/system-health-analysis-v1.tsx:16-40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-analysis-v1.tsx#L16-L40) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C43 |
| Outros locais | [`src/platform/system-health-capacity-panel-v1.tsx:168-195`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-capacity-panel-v1.tsx#L168-L195)<br>[`src/platform/system-health-history-panel-v1.tsx:269-296`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-history-panel-v1.tsx#L269-L296)<br>[`src/platform/system-health-signals-panel-v1.tsx:227-254`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-signals-panel-v1.tsx#L227-L254)<br>[`src/platform/system-health-on-demand-v1.tsx:128-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-on-demand-v1.tsx#L128-L153) |

**Evidência**

`````tsx
analysis:25 `const Panel = panels[selected - 1]!;` e 36 `<Panel key={selected} onDenied={onDenied} />`: só o painel da aba escolhida é montado e trocar de aba o desmonta. Mesmo assim, cada painel tem seu próprio estado de abertura: capacity:169-192 `const [open, setOpen] = useState(false); ... {open ? 'Fechar medição' : 'Ver banco e conexões'} ... {open ? (<Card.Content><CapacityReader .../>`; history:270-293; signals:228-252; on-demand:129-151 (usado por Resumo e Fornecedores).
`````

**Problema**

Escolher a aba já é a demanda explícita da pessoa, mas o conteúdo só aparece depois de um segundo clique no botão interno ('Ver histórico', 'Ver ocorrências', 'Ver banco e conexões', 'Consultar fornecedores'). Os cinco painéis repetem o mesmo estado `open` e o mesmo cabeçalho com botão, cerca de 15 linhas cada. Esse arranjo vem de quando os painéis ficavam empilhados na página (docs/observability/PORTAL_CAPACITY_1095.md:3 descreve o caminho sem abas). Nas abas 2 a 5 a etapa extra não evita nenhuma leitura.

**Correção necessária (passo a passo, linha a linha)**

1) Nas abas 2 a 5, montar o leitor diretamente. system-health-history-panel-v1.tsx:269-296: remover `open`/`setOpen` e o Button (276-283) e renderizar `<Card.Content className="p-0"><HistoryReader onDenied={onDenied} /></Card.Content>` sempre. Fazer o mesmo em system-health-signals-panel-v1.tsx:227-254, system-health-capacity-panel-v1.tsx:168-195 e system-health-on-demand-v1.tsx:128-153, removendo a prop `openLabel` do tipo Props (12) e dos chamadores (review:131, providers:24).
2) Para não acrescentar uma leitura automática ao abrir a Saúde, iniciar SystemHealthAnalysisV1 sem aba selecionada (`useState<number | null>(null)` na linha 17, renderizando o Panel só quando `selected !== null`) ou manter o botão apenas na aba 1. Confirmar a preferência com o responsável.
3) Testes: remover os cliques em 'Ver histórico' (system-health-history-pagination-v1.test.tsx:26, system-health-history-ui-v1.test.tsx), 'Ver ocorrências' (portal-signals-ui-v1.test.tsx:72, 88, 107, 118), 'Ver banco e conexões' (portal-capacity-ui-v1.test.tsx) e os de health-consolidated-ui-v1.test.tsx, selecionando a aba no lugar. Validar com `npx vitest run tests/observability`.

**Ganho**

Um clique a menos por consulta e cerca de 60 linhas a menos (estado e botões repetidos), sem aumentar as leituras.

**Risco / cuidados da correção**

Médio e baixo: muda um fluxo de uso que os testes descrevem. Exige decidir o comportamento da aba inicial.

---

### ENX-276 · BAIXA · Prop `intervalMs` e o contexto LiveRefreshIntervalV1 de LiveRefreshScopeV1 são usados só por testes

| Campo | Valor |
|---|---|
| Local | [`src/shared/live-data/live-refresh-scope-v1.ts:3-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-scope-v1.ts#L3-L38) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-277 · BAIXA · Campos `requested` e `settledAt` do agendador são gravados e nunca lidos

| Campo | Valor |
|---|---|
| Local | [`src/shared/live-data/live-refresh-v1.ts:10-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-v1.ts#L10-L216) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-278 · BAIXA · Banco de notas tem dois boundaries de erro aninhados com comportamentos opostos; o AreaErrorBoundaryV1 externo nunca atua e seu comentário contradiz o interno

| Campo | Valor |
|---|---|
| Local | [`src/shared/ui/area-error-boundary-v1.tsx:18-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/area-error-boundary-v1.tsx#L18-L48) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-279 · BAIXA · Exports sem consumidor externo: pushStepV1 e LAST_ADDRESS_KEY_V1

| Campo | Valor |
|---|---|
| Local | [`src/shared/ui/history-step-v1.ts:73-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/history-step-v1.ts#L73-L81) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-280 · BAIXA · Código morto e duplicado em preview-fetch-v1: rota /api/me inalcançável, export sem uso, tipo e comentário repetidos, ramo null impossível

| Campo | Valor |
|---|---|
| Local | [`src/student-portal-admin-preview/preview-fetch-v1.tsx:262-268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal-admin-preview/preview-fetch-v1.tsx#L262-L268) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

O mock do preview do Centro acumula resíduos que confundem quem o mantém. (a) A resposta '/api/me' nunca é usada: a identidade vem de adm-preview/main.tsx:19-27 e a lista de capacidades das linhas 262-268 está desatualizada, então quem a editar não verá efeito. (b) `localStorage`-like `localStudents` é exportado sem consumidor externo e amplia a superfície do módulo que lida com dados pessoais locais. (c) PreviewCommandV1 e o comentário aparecem duas vezes; se o comando ganhar um campo, as duas cópias podem divergir. (d) O ramo `: null` do calendário nunca executa.

**Correção necessária (passo a passo, linha a linha)**

1) preview-fetch-v1.tsx:262-268 — remova o bloco `if (path === '/api/me') return opJsonV1({...});`. previewPlatformFetchV1 continua chamada apenas na linha 894 e passa a tratar só '/api/gradebook/operational-workspace'. Atualize o doc-comment da linha 260 para 'The class search of the shell.'
2) Linha 114 — ANTES: export const localStudents = ...  DEPOIS: const localStudents = ... (usos internos: linhas 120-125, 193-197, 506-507).
3) Linhas 437-444 — ANTES: const command = JSON.parse(scalarTextV1(init.body)) as { operation: string; ... expectedVersion?: number; };  DEPOIS: const command = JSON.parse(scalarTextV1(init.body)) as PreviewCommandV1; Apague também o comentário duplicado da linha 436 (o da 293 permanece). Os usos de PreviewCommandV1 nas linhas 303, 328, 343 e 357 não mudam.
4) Linhas 789-791 — ANTES: calendar: previewCalendar.version ? { ... } : null,  DEPOIS: calendar: { academicYear: 2026, version: previewCalendar.version, days: previewCalendar.days },
5) Não há testes que importem este arquivo (Grep em tests/ vazio).
6) Validação: npm run typecheck e npm run lint. Em npm run dev:admin-preview, abra #/painel-do-aluno e confira a busca de turmas, o calendário escolar, a impressão de QR e o 'Encerrar conta' (comportamento igual ao atual).

**Ganho**

Cerca de 15 linhas a menos num mock de 929 linhas, um único tipo de comando e nenhuma resposta fantasma que pareça controlar a identidade do preview.

**Risco / cuidados da correção**

Muito baixo: arquivo usado só no preview local (npm run dev:admin-preview); não entra em build publicado.

---

### ENX-281 · BAIXA · Regra do percentual de frequência (arredondado a 1 casa) reescrita na demonstração em vez de vir de um único núcleo

| Campo | Valor |
|---|---|
| Local | [`src/student-portal/demo-data-v3.ts:189-214`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L189-L214) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-282 · BAIXA · Demonstração reimplementa duas vezes o helper `later` (espera + abort) e não remove o listener de abort

| Campo | Valor |
|---|---|
| Local | [`src/student-portal/demo-data-v3.ts:274-478`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/demo-data-v3.ts#L274-L478) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-283 · BAIXA · Lista de abas própria do Banco de notas é montada, com teclado e refs, mas sempre escondida pelo shell

| Campo | Valor |
|---|---|
| Local | [`src/styles.css:264-327`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L264-L327) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C24 |
| Outros locais | [`src/platform/gradebook-workspace-shell.tsx:66`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L66)<br>[`src/platform/gradebook-workspace-shell.tsx:223-235`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L223-L235)<br>[`src/platform/gradebook-workspace-shell.tsx:265`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L265)<br>[`src/platform/gradebook-workspace-shell.tsx:299-351`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L299-L351)<br>[`src/platform/gradebook-workspace-shell.tsx:393-396`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L393-L396)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:548`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L548)<br>[`tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts:44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts#L44)<br>[`src/styles.css:512-517`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L512-L517)<br>[`src/styles.css:802-815`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L802-L815) |

**Evidência**

`````css
styles.css:802 /* The tabs of the top bar replace the area tabs; the year selector and its warning stay. */
803 .platform-shell--v2 .pa-area-tabs,
804 .platform-shell--v2 .gradebook-area-tabs {
805   display: none;
264-327 .gradebook-area-nav / .gradebook-area-tabs / .gradebook-area-tab / --selected / ::after / :focus-visible
512-517 @media (max-width: 767px) .gradebook-area-nav { flex-direction: column-reverse; }

gradebook-workspace-shell.tsx:322-350
  <div role="tablist" aria-label="Áreas do Banco de notas" className="gradebook-area-tabs ...">
    {NOTES_TABS_V1.map((surface) => { ... <button ref=... className={`gradebook-area-tab ...`} onKeyDown={(event) => handleTabKeyDown(surface.id, event)}>
:265 const tabRefs = useRef(new Map<...>());
:299-308 const handleTabKeyDown = (...) => { const next = nextSurfaceFromKey(surfaceId, event); ... }
`````

**Problema**

GradebookWorkspaceShell só é usado dentro do AdminShell (gradebook-workspace-page.tsx; pages.tsx), que sempre tem `platform-shell--v2`, e o comentário de 679-680 ('para uso autônomo') não corresponde a nenhum ponto de montagem. Ainda assim, a cada renderização o componente monta um tablist com botões, refs (tabRefs) e navegação por setas/Home/End (nextSurfaceFromKey, 223-235), que a linha 804 esconde sempre. As regras 264-327 (cerca de 60 linhas) estilizam esses botões invisíveis, e 264-270 são ainda anuladas por 807-811. Os tabpanels (397-399) usam role="tabpanel" e aria-labelledby apontando para abas que nunca são exibidas. O mesmo padrão existe em `pa-area-tabs` (student-portal-admin-page.tsx:548), mas ali o Tabs do React Aria precisa do TabList, então a remoção exige refatoração.

**Correção necessária (passo a passo, linha a linha)**

1) gradebook-workspace-shell.tsx: apague o bloco 321-351 (tablist), tabRefs (265), handleTabKeyDown (299-308), nextSurfaceFromKey (223-235) e NOTES_TABS_V1 (66) se ficar sem uso. Em WorkspaceSurfaceV1 (393-396), tire `role="tabpanel"` e `aria-labelledby` (o painel passa a ser uma região simples, com o título sr-only da linha 317).
2) styles.css: apague 272-327 (tabs e tab) e 804 (`.platform-shell--v2 .gradebook-area-tabs` da lista); junte 264-270 com 807-815, ficando só a regra efetiva de `.gradebook-area-nav` (min-height 0, justify-content flex-end, border-bottom 0, oculto sem .gradebook-year-current); apague 512-517.
3) Atualize tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts:44, que exige a string 'gradebook-area-tabs max-w-full overflow-x-auto'.
4) Grep 'gradebook-area-tab' e 'gradebook-tab-' para confirmar que não sobra referência.
5) Validação: no preview, a navegação entre Desempenho, Conselho e Configurações pelas abas do topo e pelo endereço continua funcionando, e o aviso de ano ilegível continua aparecendo. Depois, `npm run verify`.

**Ganho**

Remove cerca de 100 linhas de TSX e CSS que não aparecem para ninguém e corrige a semântica ARIA de painéis ligados a abas invisíveis.

**Risco / cuidados da correção**

Baixo. A troca de superfície continua pelo hash (listener em 284-297).

---

### ENX-284 · BAIXA · Cascata do shell v2 em camadas de sobrescrita: dezenas de declarações sempre anuladas por regras posteriores

| Campo | Valor |
|---|---|
| Local | [`src/styles.css:1330-1762`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L1330-L1762) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C24 |
| Outros locais | [`src/styles.css:188-192`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L188-L192)<br>[`src/styles.css:681-703`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L681-L703)<br>[`src/styles.css:739-801`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L739-L801)<br>[`src/styles.css:1098-1147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L1098-L1147)<br>[`src/styles.css:1943-2008`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L1943-L2008)<br>[`src/App.tsx:498`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L498) |

**Evidência**

`````css
Topo ≥901px redefinido 5 vezes: 1352-1359 (grid-template-columns: minmax(0,1fr) auto; areas 'path tools') → 1554-1560 (min-height 4rem; padding 0 1.25rem 0 0.5rem) → 1613-1618 (auto minmax(0,1fr) auto; 'collapse path tools'; padding-left .25rem) → 1668-1670 (padding-right .6rem) → 1714-1716 (min-height 3.5rem).
Busca: 1390-1391 width 17rem → 1583-1585 width 20rem → 1736-1738 width 17rem; 1587-1591 height 2.6rem, background rgb(255 255 255/.85) → 1739-1742 height 2.1rem → 1766-1770 (@supports backdrop-filter) background var(--glass).
Área na barra: 1568-1574 font-size 1.05rem/700 → 1721-1726 0.8rem/650 → 1887-1889 0.85rem.
1104 --shell-gap: 0.75rem; 1338 padding: var(--shell-gap) 0 0; → 1549 padding-top: 0 (variável e regra mortas). 1343 grid-row: 1 / span 3 → 1552 grid-row: 2 / span 2.
Perfil: 1677-1693 2.6rem/2.4rem → 1750-1757 2.1rem/2rem. Main: 1384 padding → 1663 padding.
188-192 .platform-topbar (border-bottom/background/box-shadow) anulado por .platform-shell--v2 .shell-topbar 1143-1146; 683-688 (.shell-topbar 'brand nav tools', gap, padding) anulados por 1138-1142; 693 grid-area: brand (não existe essa área no v2); 790-796 .shell-main anulado por .shell-main--service (sempre presente, App.tsx:598).
1953-1978 .shell-side__status (margin-left:auto, box-shadow, top/right no recolhido) → 1990-2008 (position absolute, margin 0, box-shadow, left).
1945-1946 margin: 0 0 0.35rem 0.8rem; margin-bottom: 0.45rem;
`````

**Problema**

O único shell renderizado é o v2 (App.tsx:493; o adm-preview usa o mesmo App). Ainda assim, o arquivo acumula o shell base anterior e vários ajustes posteriores escritos como novos blocos @media no fim do arquivo, em vez de editar os existentes. Para saber o valor efetivo de uma propriedade é preciso seguir até 5 regras espalhadas por 400 linhas, e quem edita a primeira (por exemplo 1390, 1555 ou 1568) não vê nenhum efeito. A propriedade custom `--shell-gap` só é consumida numa declaração anulada, e `.platform-topbar` (classe ainda aplicada em App.tsx:498) não tem nenhuma declaração efetiva. Isso não muda o visual hoje, mas é dívida que leva a correções erradas.

**Correção necessária (passo a passo, linha a linha)**

1) Consolide um bloco por faixa. Para o topo em ≥901px, apague 1352-1359 (as propriedades de grid), 1554-1560, 1613-1618 (mantenha `.shell-collapse-button`), 1668-1670 e 1713-1716 (topbar), e escreva um bloco só:
@media (min-width: 901px) {
  .platform-shell--v2 > .shell-topbar {
    position: relative; top: auto; grid-row: 1; grid-column: 2;
    grid-template-columns: auto minmax(0, 1fr) auto;
    grid-template-areas: 'collapse path tools';
    gap: 0 0.5rem; min-height: 3.5rem; align-items: center;
    padding: 0 0.6rem 0 0.25rem; border-radius: 0; background: transparent;
  }
}
2) Faça o mesmo com a busca (fique só com width 17rem, height 2.1rem e o vidro do @supports), `.shell-path`/`.shell-path__area` (valores finais 0.8rem/0.85rem/650), o perfil (2.1rem/2rem), `.shell-main--service` (padding 0.75rem 0.4rem 0.75rem 0.6rem) e `.shell-side__status` (só o bloco 1990-2008 mais as cores de estado).
3) Apague 188-192 e tire `platform-topbar` de App.tsx:498. Apague 693, 1104, a declaração `padding` da linha 1338 e a linha 1343. Reduza 681-690 a display/align-items/position e 790-796 ao que `.shell-main--service` não redefine. Junte 1945-1946 numa margin só.
4) Teste: tests/ui-hardening.test.ts:65-73 verifica '--shell-top: 3.25rem;' e 'shell-topbar', ambos preservados.
5) Validação: capturas do preview do ADM antes e depois em 375, 820, 1024 e 1440px, com a coluna lateral aberta e recolhida e o menu do celular aberto; as imagens devem ser idênticas. Depois, `npm run verify`.

**Ganho**

Remove cerca de 120 linhas de CSS morto, deixa um valor efetivo por propriedade e por faixa, e acaba com edições sem efeito.

**Risco / cuidados da correção**

Médio-baixo. A consolidação precisa preservar a especificidade efetiva, por isso a comparação visual é indispensável.

---

### ENX-285 · BAIXA · Elementos sempre renderizados e sempre ocultos pelo CSS do shell: atalho 'Ctrl K' e selo/título do PageHeader

| Campo | Valor |
|---|---|
| Local | [`src/styles.css:1695-1698`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L1695-L1698) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

(1) O Kbd 'Ctrl K' é montado em toda renderização da busca de desktop (search.tsx:196, showShortcut), mas a regra 1696 (especificidade 0,4,0) o esconde sempre no único shell existente. Isso torna sem efeito as regras 215-217, 747, 1409-1411 e 1597-1600, além da prop showShortcut e do import de Kbd. O atalho de teclado (search.tsx:164-180) não depende do elemento. (2) O PageHeader sempre renderiza um Chip `eyebrow` escondido pela linha 899, e todos os três chamadores passam `titleInBar`: o h2 é sempre sr-only, o ramo visual (presentation.tsx:53) nunca executa e as regras 902-906 estilizam um título recortado. A base `.platform-page-header` (128-141) também é quase toda anulada por 888-898.

**Correção necessária (passo a passo, linha a linha)**

1) search.tsx: apague a prop `showShortcut` (linhas 86 e 196) e o bloco 102-106; tire `Kbd` do import do '@heroui/react'. Em styles.css apague 215-217, a linha `.shell-tools .platform-search-shortcut` do seletor 744-749, 1409-1411, 1597-1600 e 1695-1698. Atualize tests/ui-hardening.test.ts:21, que hoje exige '<Kbd.Content>Ctrl K</Kbd.Content>', para verificar o atalho pelo comportamento (Ctrl+K foca a busca).
2) presentation.tsx:34-61: tire as props `eyebrow` e `titleInBar` e o Chip (48-50); o h2 vira sempre `className="sr-only"`. Ajuste pages.tsx:246-250 e system-health-page-v1.tsx:445 e 487, removendo `eyebrow=` e `titleInBar`. Em styles.css apague 899-906 e reduza 128-141 ao que 888-898 não redefine (ou junte os dois blocos num só).
3) Grep 'eyebrow' e 'platform-search-shortcut' para confirmar que não sobra uso.
4) Validação: capturas do preview em Configurações e Saúde sem diferença visual; Ctrl+K continua abrindo a busca. Depois, `npm run verify`.

**Ganho**

Menos nós no DOM, menos CSS morto e props sem efeito, e o código passa a refletir o que a tela mostra.

**Risco / cuidados da correção**

Baixo. Nada visível muda; é preciso ajustar o teste estático da linha 21.

---

### ENX-286 · BAIXA · Gancho de depuração morto no teste de rotas do Coletor (COLLECTOR_RENDER_QA) grava HTML/CSS em disco

| Campo | Valor |
|---|---|
| Local | [`tests/collector/routes-v1.test.ts:203-212`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/collector/routes-v1.test.ts#L203-L212) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-287 · BAIXA · Testes 'lápide' e asserções duplicadas sobre superfícies aposentadas (Audit Workspace V1, Centrais, clientes legados do Conselho)

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts:12-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts#L12-L42) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

O arquivo inteiro guarda código já removido: confere que arquivos apagados continuam inexistentes e que nomes aposentados não aparecem em fontes. As linhas 35-38 repetem literalmente relational-current-audit-ui-v2.test.ts:13-16. Esses testes não protegem comportamento: um arquivo removido que voltasse sem importador seria apontado por lint/análise de código morto, e com importador apareceria no diff. O efeito prático é travar caminhos e nomes, por exemplo ao recriar um arquivo com o mesmo nome para outro fim. O mesmo padrão aparece em centers-retirement-v1.test.tsx:51-61 e relational-council-ui-v3.test.ts:390-396.

**Correção necessária (passo a passo, linha a linha)**

1) Apague tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts. As únicas asserções não duplicadas são as das linhas 39 e 46-47 da versão completa (client contém '/api/gradebook/import-diagnostics' e "cache: 'no-store'"). Mova-as para tests/gradebook/audit-workspace-ui/relational-current-audit-ui-v2.test.ts, porque o guarda no-store do F9 (f9-shell-security-hardening.test.ts:124-134) só varre surfaceRoots e não inclui src/features/gradebook/import.
2) Em tests/gradebook/centers-retirement-v1.test.tsx, apague as linhas 51-61 (existsSync dos arquivos removidos e regex em performance-student-detail-v2.tsx). Mantenha 41-50, que verificam o catálogo de navegação real, e os testes de favoritos antigos.
3) Em tests/gradebook/council-v3/relational-council-ui-v3.test.ts, apague o `it` das linhas 390-396 e remova o import de `readFileSync` (linha 4), se não restar uso.
4) Em relational-current-audit-ui-v2.test.ts:23, remova a frase fixa (ver achado F9/#846).
Para validar, rode `npx vitest run tests/gradebook/audit-workspace-ui tests/gradebook/centers-retirement-v1.test.tsx tests/gradebook/council-v3`.

**Ganho**

Menos um arquivo de teste e menos asserções que travam nomes e caminhos sem proteger comportamento.

**Risco / cuidados da correção**

Muito baixo.

---

### ENX-288 · BAIXA · Teste do mapa de versões fixa um documento desatualizado: exige que import-persistence-transport-v7 (inexistente) continue 'HISTORICAL/MEMORY'

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/contracts/contract-version-map-v1.test.ts:10-16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/contracts/contract-version-map-v1.test.ts#L10-L16) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |

**Evidência**

`````ts
11    for (let version = 1; version <= 9; version += 1) {
12      expect(map).toContain(`import-persistence-transport-v${version}.ts`);
13    }
14    expect(map).toContain('import-persistence-transport-v9.ts` | **CURRENT**');
15    expect(map).toContain('import-persistence-transport-v7.ts` | HISTORICAL/MEMORY');

docs/gradebook/CONTRACT_VERSION_MAP.md:28 `import-persistence-transport-v5.ts` | COMPATIBILITY | v6 | cadeia de transportes ...
docs/gradebook/CONTRACT_VERSION_MAP.md:29 `import-persistence-transport-v6.ts` | COMPATIBILITY | v7/v8 ...
docs/gradebook/CONTRACT_VERSION_MAP.md:30 `import-persistence-transport-v7.ts` | HISTORICAL/MEMORY ...

`find . -name 'import-persistence-transport-v*'` => só shared/gradebook-contracts/imports/import-persistence-transport-v9.ts
`````

**Problema**

O teste só confere se um Markdown contém certas frases. Ele não verifica se a classificação corresponde ao código. Hoje a documentação canônica classifica v5 e v6 como COMPATIBILITY e v7 como HISTORICAL/MEMORY, mas os três arquivos já foram removidos (só a v9 existe). Pior: a linha 15 obriga o documento a continuar dizendo que a v7 é HISTORICAL/MEMORY, de modo que corrigir o mapa (marcar REMOVIDO) quebra o teste. É um teste que trava a evolução da documentação canônica (que AGENTS.md diz governar as issues [BN]) e ainda protege uma informação falsa.

**Correção necessária (passo a passo, linha a linha)**

1) Corrija docs/gradebook/CONTRACT_VERSION_MAP.md:28-30 (e a referência na linha 116) para `REMOVIDO`, como as linhas 24-27 e 31 já fazem com v1-v4 e v8.
2) Troque o conteúdo de tests/gradebook/contracts/contract-version-map-v1.test.ts:10-16 por uma checagem estrutural contra o disco. Leia as linhas da tabela com `/^\| `([^`]+\.ts)` \| ([^|]+)\|/gmu` e, para cada linha: se o status começa com 'REMOVIDO', `expect(existsSync(join('shared/gradebook-contracts/imports', file))).toBe(false)`; caso contrário, `toBe(true)`. Com isso, o teste reprova exatamente a inconsistência atual.
3) As frases das linhas 19-22, 26-35 e 38-40 ("capacidades aditivas", "excluem `Aprendizados/**`") só fixam a redação. Remova-as ou converta-as para a mesma checagem de existência de arquivo.
Para validar, rode o arquivo. Com o documento ainda antigo ele deve reprovar (v5, v6 e v7 ausentes) e, depois do passo 1, passar.

**Ganho**

O teste deixa de proteger informação falsa e passa a detectar divergência real entre o mapa canônico e o código.

**Risco / cuidados da correção**

Baixo. Mexe em documentação canônica do Banco de Notas: registre na issue [BN] correspondente.

---

### ENX-289 · BAIXA · Contratos de entidades acadêmicas sem consumidor: o único 'uso' é um teste que verifica valores que ele mesmo escreveu

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/entity-contracts/entities.test.ts:1-187`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/entity-contracts/entities.test.ts#L1-L187) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |

**Evidência**

`````ts
29 const academicYear = {
30   id: academicYearId,
32   year: 2026,
...
36 } satisfies AcademicYearV1;
...
85    expect(academicYear.year).toBe(2026);
86    expect(class6A.academicYearId).toBe(academicYear.id);
...
159    expect(outgoing.sourceText).toBe('FOI PARA 6B');

Consumidores fora de shared/gradebook-contracts/entities/index.ts (src, server, shared, functions, workers, scripts): AcademicYearV1 0, TeacherV1 0, TeachingAssignmentV1 0, StudentV1 0, EnrollmentV1 0, StudentStatusEventV1 0, EffectivePeriodV1 0, SchoolId 0 (ClassGroupV1/SubjectV1 só aparecem como aliases locais homônimos em spreadsheet-recognizer.ts:849 e student-workspace-v1.tsx:48).
`````

**Problema**

Todas as asserções de runtime são tautológicas: o teste cria literais e verifica que contêm o que acabou de escrever. A única verificação real é o `satisfies`, que roda no typecheck. Nenhum código de produção usa as interfaces AcademicYearV1, TeacherV1, ClassGroupV1, SubjectV1, TeachingAssignmentV1, StudentV1, EnrollmentV1, StudentTransferContextV1, StudentStatusEventV1 nem os tipos de status em shared/gradebook-contracts/entities/index.ts:23-113. Só os IDs com marca (linhas 4-21) são usados, por shared/gradebook-contracts/imports/import-contract-v1.ts:1-15 e import-ids-v1.ts:1. O teste mantém vivo um modelo de entidades anterior ao modelo relacional da #613, que AGENTS.md diz governar o Banco.

**Correção necessária (passo a passo, linha a linha)**

Como é contrato compartilhado, abra antes uma issue [BN][CONTRATO] (regra do AGENTS.md). Depois:
1) Apague tests/gradebook/entity-contracts/entities.test.ts.
2) Em shared/gradebook-contracts/entities/index.ts, remova as linhas 23-113 (tipos de status, EffectivePeriodV1 e as interfaces de entidade), mantendo `EntityIdV1` e os aliases *Id das linhas 1-21, ainda usados por imports/import-contract-v1.ts e import-ids-v1.ts. `SchoolId` (linha 9) também só é usado pelas interfaces removidas e pode sair.
3) tests/gradebook/import-audit-contracts/import-audit-contract-v1.test.ts:3 importa só AcademicYearId e StudentId, que continuam existindo.
4) As únicas referências documentais ficam em docs/gradebook/history/pre-final-1/CONTRACTS.md (memória, sem autoridade). Não é preciso alterá-las.
Para validar: `npm run typecheck && npx vitest run tests/gradebook/import-audit-contracts`.

**Ganho**

Remove cerca de 90 linhas de contrato morto e um teste de 187 linhas que não testa comportamento, reduzindo a confusão com o modelo relacional vigente.

**Risco / cuidados da correção**

Baixo, mas formalmente exige issue [BN][CONTRATO].

---

### ENX-290 · BAIXA · Funções de produção do import-batch usadas só por testes, mais um mock morto (countWorkbookOperationalClassesV1, workbookClassComponentsV1, formatNote)

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import/synthetic-import-batch.test.ts:163-195`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/synthetic-import-batch.test.ts#L163-L195) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |

**Evidência**

`````ts
synthetic-import-batch.test.ts:163 `it('UI: conta qualquer D<n> como componente distinto ...')` chama `countWorkbookOperationalClassesV1(summary)` e `workbookClassComponentsV1(classroom)`. Busca em src/server/shared/functions/workers: o único resultado é a definição em src/features/gradebook/import/import-batch.ts:119 e 124, sem nenhum consumidor de UI. bounded-import-queue.test.ts:36 ainda simula `countWorkbookOperationalClassesV1: () => 1`, mas use-import-batch.ts:10-16 nem importa esse nome. `formatNote` (spreadsheet-recognizer.ts:967-971) é usado só em decimal-grades-837.test.ts:8 e 28. Também `noteCount` (973-975) e `trimesterSheets` (977-983) não são usados em lugar nenhum (o deadcode-unused os lista por causa do `import * as` de synthetic-import-batch.test.ts:18).
`````

**Problema**

Código de produção mantido só para testes (critério C2) e um mock de export inexistente no consumidor. O título 'UI:' do teste é enganoso: a interface não usa mais a contagem.

**Correção necessária (passo a passo, linha a linha)**

1) src/features/gradebook/import/import-batch.ts: remover `interface WorkbookOperationalComponentV1` (80-83), `isOperationalTermSheet` (105-109), `operationalComponentKey` (111-117), `countWorkbookOperationalClassesV1` (119-122), `workbookClassComponentsV1` (124-141) e o import `normalizeStudentNameV1 as normalizeOperationalLabel` (25), usado só ali (linhas 113, 114, 135).
2) synthetic-import-batch.test.ts: remover o teste 163-195, o helper `operationalSheet` (64-85) e os imports `countWorkbookOperationalClassesV1`/`workbookClassComponentsV1` (5, 9) e `ClassRecognition`/`GradeSheetRecognition`/`WorkbookSummary` (13-15).
3) bounded-import-queue.test.ts:36: remover `countWorkbookOperationalClassesV1: () => 1,`.
4) spreadsheet-recognizer.ts: remover `formatNote` (967-971), `noteCount` (973-975) e `trimesterSheets` (977-983). Em decimal-grades-837.test.ts, remover o import da linha 8 e o assert 28 (o valor 0.1 já é verificado em 23-27 e 31-38).
Validar com `npm run typecheck`, `npm run lint` e `npx vitest run tests/gradebook/import`.

**Ganho**

Cerca de 60 linhas de produção a menos, sem exportação sustentada só por teste.

**Risco / cuidados da correção**

Baixo. Grep confirma que não há consumidores.

---

### ENX-291 · BAIXA · Compatibilidade com 'clientes antigos' no Analytics V6 (includeLearning e includeStudentDimensions opcionais) só é exercitada por testes

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/performance/performance-learning-opt-in-v1.test.ts:11-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-learning-opt-in-v1.test.ts#L11-L36) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T3 |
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

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O único cliente (use-performance-analytics-v6.ts:36-37) sempre envia includeLearning e includeStudentDimensions como true. buildPerformanceAnalyticsV6/createPerformanceAnalyticsV6 só são chamados pela rota V6 (performance-routes-v1.ts:137-139) e por testes. O contrato (performance-analytics-v6.ts:95-102 e 302-304) e o servidor (386-390, 548-553, 564, 581 e 593-594) mantêm os dois formatos só para abas abertas antes de um deploy antigo. O fixture performance-analytics-fixture-v6.ts:110 usa os padrões true/true, então continua válido. A correção, condicionada a uma issue [BN][CONTRATO], está correta.

</details>

---

### ENX-292 · BAIXA · Binding GRADEBOOK_D1 e provider 'd1' mantidos no env só para os testes montarem mocks que nunca podem ser chamados

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts:116-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts#L116-L216) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T3 |
| Outros locais | [`server/env.ts:17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L17)<br>[`server/env.ts:31-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L31-L32)<br>[`server/env.ts:72-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L72-L73)<br>[`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L59)<br>[`tests/gradebook/operational-workspace/relational-workspace-v2.test.ts:440-444`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/operational-workspace/relational-workspace-v2.test.ts#L440-L444)<br>[`tests/gradebook/http/legacy-retirement-1079.test.ts:81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/http/legacy-retirement-1079.test.ts#L81)<br>[`tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts:166`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts#L166) |

**Evidência**

`````ts
Teste: `const legacy = { prepare: vi.fn(), exec: vi.fn() }; ... { GRADEBOOK_STORAGE_PROVIDER: provider, GRADEBOOK_D1: legacy } ... expect(legacy.prepare).not.toHaveBeenCalled();` (120-137). Mais `it.each(['local','preview'])('rejects D1 without I/O ...', ... GRADEBOOK_STORAGE_PROVIDER: 'd1', GRADEBOOK_D1: d1` (170-205) e `GRADEBOOK_D1: database()` (209). Produção: o único código que toca GRADEBOOK_D1 é a máscara `GRADEBOOK_D1: { value: undefined, enumerable: true, configurable: true },` (official-gradebook-database-v1.ts:59). O tipo e o schema continuam com `| 'GRADEBOOK_D1'` (env.ts:17), `GRADEBOOK_STORAGE_PROVIDER?: 'd1' | 'postgres';` (31), `GRADEBOOK_D1?: unknown;` (32), `z.enum(['d1', 'postgres'])` (72) e `GRADEBOOK_D1: z.unknown().optional()` (73). wrangler.jsonc define `"GRADEBOOK_STORAGE_PROVIDER": "postgres"`, e tests/cloudflare-paid-runtime.test.ts:32 garante que o config não contém GRADEBOOK_D1.
`````

**Problema**

O runtime D1 foi retirado (#1079), mas o tipo e o schema de ambiente ainda aceitam o binding e o valor 'd1'. Os testes criam objetos `{prepare, exec}` e verificam que 'não foram chamados', o que é tautológico: nenhum código os lê. O mesmo vale para operational-workspace-http-v1:21/99/120, teacher-assignment-maintenance-http-v1:58/85/104, performance-routes-v1:127 e relational-workspace-v2:441. Isso mantém vivos um tipo e uma máscara que não fazem nada.

**Correção necessária (passo a passo, linha a linha)**

1) server/env.ts: remover a linha 17 (`| 'GRADEBOOK_D1'`) e a 32. Na linha 31, ANTES `'d1' | 'postgres'` DEPOIS `'postgres'`. Na linha 72, ANTES `z.enum(['d1', 'postgres']).optional()` DEPOIS `z.literal('postgres').optional()`. Remover a linha 73.
2) official-gradebook-database-v1.ts: remover a linha 59 e ajustar o comentário da linha 55.
3) Testes: em official-gradebook-database-v1.test.ts, apagar o defineProperty 41-46 e a linha 50. Em 116-139, reduzir o it.each a `[undefined]` e remover `legacy`. Apagar 170-205 (o caso 'provider ausente' já está em 116-139). Na linha 209, remover `GRADEBOOK_D1: database()`. Em relational-workspace-v2.test.ts:440-444, ANTES `{ GRADEBOOK_STORAGE_PROVIDER: 'd1' }` DEPOIS `{ GRADEBOOK_STORAGE_PROVIDER: undefined }`. Em legacy-retirement-1079.test.ts:81 e 150, retirar 'GRADEBOOK_D1' da lista. Em f9-shell-security-hardening.test.ts:166, remover `expect(runtime).toContain('GRADEBOOK_D1: { value: undefined')`. Os arquivos operational-workspace-http-v1, teacher-assignment-maintenance e performance-routes:127 desaparecem com o achado de duplicação.
4) Validar com `npx tsc --noEmit`, `npx vitest run tests/gradebook/postgres-cutover tests/gradebook/http tests/gradebook/f9-hardening tests/gradebook/operational-workspace` e com um deploy de preview (o workflow já exige 'postgres').

**Ganho**

Um tipo e um schema de ambiente fiéis à infraestrutura real, e cerca de 60 linhas de mocks tautológicos a menos.

**Risco / cuidados da correção**

Baixo: se algum ambiente local (.dev.vars) ainda usar GRADEBOOK_STORAGE_PROVIDER=d1, validateEnv passa a recusar com erro, em vez de responder 503 'unconfigured'.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Fora dos testes, o Grep acha GRADEBOOK_D1 apenas em server/env.ts:17, 32 e 73 e na máscara official-gradebook-database-v1.ts:59. O valor 'd1' aparece só em env.ts:31 e 72. wrangler.jsonc:30 fixa 'postgres', o workflow de deploy (deploy-cloudflare-pages.yml:184) recusa outro valor e tests/cloudflare-paid-runtime.test.ts:32 garante a ausência do binding. worker-configuration.d.ts não declara GRADEBOOK_D1, então remover a chave do Omit é seguro. A correção é completa, inclusive em legacy-retirement-1079.test.ts:81/150 e f9:166, e o risco declarado (.dev.vars com 'd1') está correto.

</details>

---

### ENX-293 · BAIXA · production-release.test.ts repete asserts de platform-contract e platform-snapshot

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

### ENX-294 · BAIXA · Ramo de upgrade WebSocket (status 101) em withSecurityHeaders e seu teste não têm mais rota no ADM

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

### ENX-295 · BAIXA · Janela de compatibilidade de selo sem propósito (v1) expirou em 23/11/2026; o teste só exercita ramo morto

| Campo | Valor |
|---|---|
| Local | [`tests/session.test.ts:49-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/session.test.ts#L49-L83) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T4 |
| Outros locais | [`server/auth/sealed.ts:23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L23)<br>[`server/auth/sealed.ts:72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L72)<br>[`server/auth/sealed.ts:77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L77) |

**Evidência**

`````ts
server/auth/sealed.ts:23 `export const UNBOUND_SEAL_ACCEPTED_UNTIL_V1 = Date.UTC(2026, 10, 23);` (23/11/2026; hoje é 25/11/2026).
sealed.ts:72 `if (envelope.v === 1 && Date.now() >= UNBOUND_SEAL_ACCEPTED_UNTIL_V1) return null;`
sealed.ts:77 `...(envelope.v === 2 ? { additionalData: purposeData(purpose) } : {}),`
session.test.ts:76 `vi.setSystemTime(UNBOUND_SEAL_ACCEPTED_UNTIL_V1 - 1);`, que volta o relógio para antes do prazo para conseguir abrir um token v1.
`````

**Problema**

Depois do prazo, todo envelope v1 devolve null na linha 72, então o ramo que decifra sem additionalData (linha 77, lado `: {}`) e o `z.literal(1)` do schema ficaram inalcançáveis em produção. O teste das linhas 49-83 retrocede o relógio só para manter esse fallback legado coberto (C3). A export UNBOUND_SEAL_ACCEPTED_UNTIL_V1 existe apenas para esse teste.

**Correção necessária (passo a passo, linha a linha)**

server/auth/sealed.ts:
- Remover as linhas 19-23 (comentário e constante).
- Linhas 25-29: ANTES `v: z.union([z.literal(1), z.literal(2)]),` → DEPOIS `v: z.literal(2),`.
- Remover a linha 72.
- Linha 77: ANTES `...(envelope.v === 2 ? { additionalData: purposeData(purpose) } : {}),` → DEPOIS `additionalData: purposeData(purpose),`.
tests/session.test.ts:
- Linha 5: ANTES `import { seal, UNBOUND_SEAL_ACCEPTED_UNTIL_V1, unseal }` → DEPOIS `import { seal, unseal }`.
- Substituir as linhas 49-83 por um caso curto: `it('rejects an envelope without purpose (v1)', async () => { const token = encodeBase64Url(new TextEncoder().encode(JSON.stringify({ v: 1, iv: 'AAAA', ct: 'AAAA' }))); await expect(unseal(token, testEnv.SESSION_SECRET, 'admin-session')).resolves.toBeNull(); });`
O comportamento observável não muda: hoje v1 já devolve null, e a preferência de sessão antiga continua caindo no padrão, como diz o comentário removido. Grep: UNBOUND_SEAL_ACCEPTED_UNTIL_V1 só aparece em sealed.ts e session.test.ts.
Validação: `npx vitest run tests/session.test.ts tests/session-policy.test.ts tests/routes.test.ts`.

**Ganho**

Menos ramos no código de autenticação, que é sensível, e sai um teste que manipula o relógio para testar código morto.

**Risco / cuidados da correção**

Baixo. Nenhum selo v1 válido pode existir após o prazo, e mesmo que existisse já seria recusado.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. server/auth/sealed.ts:23 `Date.UTC(2026, 10, 23)` corresponde a 2026-11-23T00:00:00Z (o mês 10 é novembro), e hoje é 25/11/2026. Depois do prazo, a linha 72 devolve null para todo envelope v1, o que torna inalcançáveis o ramo sem additionalData da linha 77 e o `z.literal(1)` da linha 26. seal() só emite v: 2 (linha 55). UNBOUND_SEAL_ACCEPTED_UNTIL_V1 aparece apenas em sealed.ts e tests/session.test.ts:5/76/80. Com `v: z.literal(2)`, um envelope v1 falha no parse e cai no catch → null, o mesmo comportamento observável de hoje. O caso de teste proposto também resolve para null. A correção é completa e segura.

</details>

---

### ENX-296 · BAIXA · PT_BR_UP_TO_3_DECIMALS_V1 existe só para o teste; equivalências comparam Intl com Intl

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

### ENX-297 · BAIXA · it.each de um único caso com ramos mortos e afterEach(cleanup) redundante em reconciliation-ui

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

### ENX-298 · BAIXA · Leitor de identidade 'compartilhado' existe só em tests/; contrato de produção exporta schema usado apenas por ele e a doc aponta arquivo inexistente

| Campo | Valor |
|---|---|
| Local | [`tests/student-identity/resolve-student-identity-helper.ts:12-66`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/resolve-student-identity-helper.ts#L12-L66) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`shared/student-identity/student-identity-v1.ts:26-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-identity/student-identity-v1.ts#L26-L45)<br>[`docs/student-identity/README.md:84-97`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/student-identity/README.md#L84-L97)<br>[`tests/student-identity/identity-migration-v1.test.ts:108-123`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/identity-migration-v1.test.ts#L108-L123)<br>[`tests/student-portal/admin/student-identity-1114.postgres.ts:132-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/student-identity-1114.postgres.ts#L132-L147) |

**Evidência**

`````ts
resolve-student-identity-helper.ts:12-17 `/** Internal reader. The caller must authorize ... */ export async function resolveStudentIdentitiesV1(` — usado só por tests/student-identity/identity-migration-v1.test.ts:9,111-123 e tests/student-portal/admin/student-identity-1114.postgres.ts:9,135-146. shared/student-identity/student-identity-v1.ts:26-45 `export const studentIdentityResolutionV1 = ...` e `export type StudentIdentityResolutionV1` só são importados por esse helper (grep). docs/student-identity/README.md:86 `- Leitor: \`server/student-identity/resolve-student-identity-v1.ts\`.` — o diretório server/student-identity/ só tem `reconciliation/`. A resolução real de produção é SQL `student_photos.resolve_student_v1` (catalog-repository-v1, ver avatar-batch-v1.test.ts:214).
`````

**Problema**

Os testes 'returns the same UID through both authorized lookup paths' e 'resolves canonical non-RFC UUIDs ...' validam uma função de teste, não um leitor de produção; o contrato compartilhado carrega um schema morto e a documentação orienta consumidores para um arquivo que não existe.

**Correção necessária (passo a passo, linha a linha)**

1) identity-migration-v1.test.ts:108-123 e student-identity-1114.postgres.ts:132-147: substituir a chamada ao helper por SQL direto, ex.: `SELECT student_uid::text FROM gradebook.aluno WHERE ano=2026 AND id=101` e `SELECT student_uid::text FROM student_portal.account WHERE id=$1::uuid`, comparando os dois valores (ou, se o objetivo é o resolvedor real, chamar `new PhotoCatalogRepositoryV1(db).resolve({ source, academicYear, ... })` como em photo-runtime-catalog-1119.postgres.ts:142-147).
2) Apagar tests/student-identity/resolve-student-identity-helper.ts.
3) shared/student-identity/student-identity-v1.ts: remover linhas 26-45 (`studentIdentityResolutionV1` e o tipo); MANTER `studentIdentityRequestV1` (usado por shared/student-photos/admin-http-v1.ts:2,17) e `STUDENT_NAME_MAX_LENGTH_V1`.
4) docs/student-identity/README.md:84-97: trocar 'Leitor: server/student-identity/resolve-student-identity-v1.ts' pela referência real (`student_photos.resolve_student_v1` via `PhotoCatalogRepositoryV1.resolve`) ou remover a seção.
Validação: `npx tsc -b tsconfig.server.json tsconfig.app.json`, `npx vitest run tests/student-identity`, `npm run test:student-portal-postgres`.

**Ganho**

Remove ~90 linhas de código só-teste, um export morto do contrato e documentação enganosa.

**Risco / cuidados da correção**

Baixo.

<details><summary>Notas da verificação</summary>

Verificador: Conferido: `resolveStudentIdentitiesV1` existe só em tests/student-identity/resolve-student-identity-helper.ts e é usado apenas por identity-migration-v1.test.ts:111-123 e student-identity-1114.postgres.ts:135-146. `studentIdentityResolutionV1` e o tipo correspondente (shared/student-identity/student-identity-v1.ts:26-45) só são importados por esse helper, enquanto `studentIdentityRequestV1` segue usado por shared/student-photos/admin-http-v1.ts:2 e :17. docs/student-identity/README.md:86 cita `server/student-identity/resolve-student-identity-v1.ts`, mas server/student-identity/ só contém reconciliation/. O roteiro preserva o que é usado e a severidade baixa é adequada.

</details>

---

### ENX-299 · BAIXA · Teste mantém o fallback 'servidor sem leitura conjunta' (404/405) do photo-memory, compatibilidade com servidor publicado antes da leitura em lote

| Campo | Valor |
|---|---|
| Local | [`tests/student-photos/photo-memory-v1.test.tsx:243-268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/photo-memory-v1.test.tsx#L243-L268) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`src/features/student-photos/photo-memory-v1.ts:42-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/photo-memory-v1.ts#L42-L43)<br>[`src/features/student-photos/photo-memory-v1.ts:101-104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/photo-memory-v1.ts#L101-L104)<br>[`src/features/student-photos/photo-memory-v1.ts:162-166`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-photos/photo-memory-v1.ts#L162-L166) |

**Evidência**

`````tsx
Teste :243 `it('falls back to one read per student when the server has no joint read, and reads a given revision alone'` com `init?.method === 'POST' ? new Response('{}', { status: 404 }) : image()`. Produção: src/features/student-photos/photo-memory-v1.ts:42-43 `// A server published before the joint read answers "not found": single reads then serve the page. let together = true;`, :101-104 `if (response.status === 404 || response.status === 405) { ... return undefined; }`, :162-166 `if (!images) { together = false; requeueV1(items); return; }`, e o flag em :148, :207, :244. O endpoint existe no mesmo deploy: shared/student-photos/avatar-batch-v1.ts:11 `PHOTO_AVATAR_BATCH_PATH_V1 = '/api/student-photos/admin/avatars'` servido por server/student-photos/http/runtime-v1.ts:41; SPA e Pages Functions do ADM publicam juntos.
`````

**Problema**

O ramo só serve para um cliente novo falando com servidor antigo, o que não ocorre em publicação atômica do Pages (salvo rollback manual). Mantém estado global mutável (`together`) e um caminho de requeue que só o teste exercita.

**Correção necessária (passo a passo, linha a linha)**

1) photo-memory-v1.ts: remover `let together = true;` (:43) e o comentário (:42); em :148 `if (items.length === 1 && !(together && first.entry.subject))` → `if (items.length === 1 && !first.entry.subject)`; em :207 `if (together && entry.subject)` → `if (entry.subject)`; remover `together = true;` em :244; em downloadTogetherV1 :101-104 apagar o ramo 404/405 (cai no `throw new Error('student-photo-unavailable')` de :105-108, que já leva a `failV1`); em loadV1 :162-166 apagar `if (!images) {...}` e ajustar o tipo de retorno de downloadTogetherV1 para `Promise<PhotoAvatarBatchItemV1[]>` (:89-91 e comentário :87).
2) Teste :243-268: apagar a parte 244-258 (fallback) e manter, como teste próprio, só a leitura com `revision` (:259-267).
Validação: `npx vitest run tests/student-photos/photo-memory-v1.test.tsx`; `npx tsc -b tsconfig.app.json`.

**Ganho**

Menos estado global e menos ramos no carregador de fotos.

**Risco / cuidados da correção**

Baixo; se o responsável usar rollback do Pages para versão anterior à leitura em lote, os avatares mostrariam o fallback colorido até o redeploy.

<details><summary>Notas da verificação</summary>

Verificador: Conferido: photo-memory-v1.ts:42-43 (`let together = true`), :101-104 (404/405 → `undefined`), :162-166 (`together = false; requeueV1`), :148, :207 e :244. O endpoint em lote é servido no mesmo deploy (runtime-v1.ts:41; shared/student-photos/avatar-batch-v1.ts:11), e o preview local também o implementa (student-portal-admin-preview/preview-fetch-v1.tsx:239). O handler não devolve 404 no uso normal: `avatarFamilies` devolve `null` para referência não resolvida (catalog-repository-v1.ts:88) e falhas de leitura por item viram 'unavailable' (avatar-batch-service-v1.ts:44-45), então o fallback só atende a um rollback para versão sem leitura em lote. A remoção é segura, o risco está registrado e a severidade baixa é adequada.

</details>

---

### ENX-300 · BAIXA · Mesma bateria de guarda de origem/sessão do ADM testada duas vezes porque allowed() está copiado em dois handlers

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/admin/http-v1.test.ts:206-286`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/http-v1.test.ts#L206-L286) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T5 |
| Outros locais | [`tests/student-photos/admin-http-v1.test.ts:65-166`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/admin-http-v1.test.ts#L65-L166)<br>[`server/student-portal/http/admin/handler-v1.ts:29-48`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/http/admin/handler-v1.ts#L29-L48)<br>[`server/student-photos/http/admin-v1.ts:72-95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/admin-v1.ts#L72-L95) |

**Evidência**

`````ts
http-v1.test.ts:263-271 lista `{ origin: 'https://attacker.invalid' }, { origin: 'null' }, { origin: '' }, { host: 'attacker.invalid' }, { 'x-forwarded-host': ... }, { 'x-original-url': ... }, { 'sec-fetch-site': 'cross-site' }` → 403; :209-218 cookies '', forjado, expirado, duplicado → 401; :232-259 ExpiringRequest. tests/student-photos/admin-http-v1.test.ts:89-98 repete a mesma lista (+ 'x-student-photo-request'), :71-78 os mesmos cookies, :154-166 o mesmo ExpiringRequest. A causa: server/student-portal/http/admin/handler-v1.ts:29-48 e server/student-photos/http/admin-v1.ts:72-95 têm a mesma função `allowed()` linha a linha (diferença única: `request.headers.get('x-student-photo-request') !== '1'`).
`````

**Problema**

Duplicação de produção (lógica de segurança em dois lugares que podem divergir) espelhada em ~80 linhas de teste duplicadas; uma correção em um handler não chega ao outro e os testes não revelam a divergência.

**Correção necessária (passo a passo, linha a linha)**

1) Extrair para server/student-portal/admin-client/pages-context-v1.ts (já compartilhado pelos dois handlers) `export function allowedAdminRequestV1(request: Request, env: RuntimeEnv, requiredHeader?: string): boolean` com o corpo de handler-v1.ts:29-48 e, quando `requiredHeader` existir, `request.headers.get(requiredHeader) === '1'`.
2) handler-v1.ts:29-48 → usar `allowedAdminRequestV1(request, env)`; student-photos/http/admin-v1.ts:72-95 → `allowedAdminRequestV1(request, env, 'x-student-photo-request')`.
3) Criar um teste unitário único para `allowedAdminRequestV1` com a lista de cabeçalhos e o caso de query string; nos dois arquivos de teste manter só 1 caso negativo de origem + o caso específico de cada handler (cabeçalho X-Student-Photo-Request no de fotos), removendo as listas http-v1.test.ts:263-275 e admin-http-v1.test.ts:89-104. Os testes de cookie/expiração podem ficar num só arquivo, pois `verifiedPagesContextV1` já é comum.
Validação: `npx vitest run tests/student-portal/admin/http-v1.test.ts tests/student-photos/admin-http-v1.test.ts`.

**Ganho**

Uma única implementação da guarda de segurança e menos testes redundantes.

**Risco / cuidados da correção**

Baixo, desde que o teste unitário cubra todos os ramos da função extraída.

<details><summary>Notas da verificação</summary>

Verificador: Conferido: `allowed()` em server/student-portal/http/admin/handler-v1.ts:29-48 e em server/student-photos/http/admin-v1.ts:72-95 é igual linha a linha, salvo o cabeçalho `x-student-photo-request`. As listas de teste em http-v1.test.ts:262-275 e admin-http-v1.test.ts:88-104 se repetem. pages-context-v1.ts já é importado pelos dois handlers e é um local adequado. Observação complementar: há variantes próximas da mesma guarda em server/student-photos/http/runtime-v1.ts:67-80 e server/platform/system-health-http-v1.ts:56-75, que podem ser avaliadas na mesma extração, mas o achado e o roteiro estão corretos como estão.

</details>

---

### ENX-301 · BAIXA · preview-local-v1.ts é helper manual sem script, que depende de esbuild transitivo e mantém README divergente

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

### ENX-302 · BAIXA · RECONCILIATION_FALLBACK_1269_V1.md manda executar arquivos de preview que não existem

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

### ENX-303 · BAIXA · turnstile-provider-proof.ts nunca é executado por nenhum config, script ou workflow

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/security/turnstile-provider-proof.ts:1-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/turnstile-provider-proof.ts#L1-L38) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-304 · BAIXA · Fixture de nascimento simula escritas birth-write/birth-batch que o servidor já recusa (≈85 linhas mortas) e o teste duplica a validação de um schema aposentado

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/birth-year/fixtures-v1.ts:66-152`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/birth-year/fixtures-v1.ts#L66-L152) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

A fixture mantém um simulador completo de idempotência, CAS e lote com limite de KDF para dois comandos que o servidor responde sempre com invalid-request, e nenhum teste usa esse simulador. Ela documenta um comportamento que não existe mais e induz a achar que a escrita de nascimento ainda é suportada. O teste de birthYearV1 repete o teste de contrato e só protege o schema do comando aposentado. A asserção de `writes` vazio na linha 80 é tautológica.

**Correção necessária (passo a passo, linha a linha)**

1) tests/student-portal/ui/birth-year/fixtures-v1.ts:
   - Remover `BIRTH_CLASS_V1` (14), a opção `write?:` (27), `bodies` (66), `receipts` (67), `apply` (69-93) e `defaultWrite` (94-152). Remover do retorno `bodies`, `defaultWrite` e `props` (214, 217, 220-227). Remover `AdminResponseV1` do import (linha 3).
   - Trocar o ramo de comando do fetcher (196-202):
     ANTES:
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
   - Manter `births`, `scopeVersion`, `defaultQuery`, `queries`, `writes`, `accounts`, `client` e `reader`, que record-birth-v1.test.tsx:5-56 e birth-read-v1.test.ts usam.
2) tests/student-portal/ui/birth-year/birth-read-v1.test.ts: apagar as linhas 5-6 (import de birthYearV1 e validBirthYearV1) e o teste das linhas 36-53, já coberto por contracts-v1.test.ts:331-334. Apagar também a linha 80, porque a asserção de conflito na linha 79 é a que importa.
3) Abrir uma issue [BN][CONTRATO] separada para retirar `birth-write`/`birth-batch` e `birthYearV1`/`birthWriteV1` de shared/student-portal-contracts/admin-v1.ts:51-122 e api-v1.ts:360-362, com os testes ligados a eles: tests/student-portal/admin/admin-v1.test.ts:556-565, birth-fast-ack-v1.postgres.ts:73/130, runtime/migrations.postgres.ts:1560-1913 e operation-limit-v1.test.ts:159. A regra do AGENTS.md impede mudar o contrato dentro desta tarefa.
Validação: `npx vitest run tests/student-portal/ui/birth-year tests/student-portal/ui/accounts/record-birth-v1.test.tsx` e `npm run typecheck`.

**Ganho**

Remove cerca de 90 linhas de fixture sem uso, um teste duplicado e uma asserção tautológica, e deixa de sugerir que existe escrita de ano de nascimento pelo ADM.

**Risco / cuidados da correção**

Baixo: só muda código de teste. Os dois consumidores da fixture não usam as partes removidas.

---

### ENX-305 · BAIXA · Ramos e opções mortos em fixtures e helpers de teste (credenciais, publicação, personalizações)

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/credentials/fixtures-v1.ts:83-195`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/fixtures-v1.ts#L83-L195) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### ENX-306 · BAIXA · Mesma classificação de falha repetível/Retry-After implementada em 5 controladores e testada de novo em 4 arquivos

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/sessions/session-mutation-v1.test.ts:46-86`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/sessions/session-mutation-v1.test.ts#L46-L86) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T8 |
| Outros locais | [`tests/student-portal/ui/settings/settings-mutation-v1.test.ts:58-92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/settings-mutation-v1.test.ts#L58-L92)<br>[`tests/student-portal/ui/credentials/qr-operation-v1.test.ts:112-159`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/qr-operation-v1.test.ts#L112-L159)<br>[`tests/student-portal/ui/publication/publication-controller-v1.test.ts:170-213`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/publication/publication-controller-v1.test.ts#L170-L213)<br>[`src/features/student-portal-admin/sessions/session-mutation-v1.ts:54-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/sessions/session-mutation-v1.ts#L54-L62)<br>[`src/features/student-portal-admin/settings/settings-mutation-v1.ts:42-50`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-mutation-v1.ts#L42-L50)<br>[`src/features/student-portal-admin/accounts/account-mutation-v1.ts:92-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-mutation-v1.ts#L92-L100)<br>[`src/features/student-portal-admin/publication/publication-controller-v1.ts:202-209`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/publication/publication-controller-v1.ts#L202-L209)<br>[`src/features/student-portal-admin/credentials/qr-operation-v1.ts:240-252`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-operation-v1.ts#L240-L252) |

**Evidência**

`````ts
Código idêntico em produção:
session-mutation-v1.ts:54-62 / settings-mutation-v1.ts:42-50 / account-mutation-v1.ts:92-100 / publication-controller-v1.ts:202-209:
  const failure = error instanceof PortalClientErrorV1 ? error : new PortalClientErrorV1('network-error');
  const retryable = ['network-error','invalid-response','unavailable','rate-limited'].includes(failure.state);
  retryAt = now() + (failure.retryAfterSeconds ?? 0) * 1000;
qr-operation-v1.ts:240-252 repete a mesma lista e o mesmo cálculo de retryAt.
Os testes repetem os mesmos cenários: session-mutation-v1.test.ts:46-86 (Retry-After 30 s e it.each conflict/forbidden/unauthenticated sem replay), settings-mutation-v1.test.ts:58-92 (conflito sem retry, Retry-After), qr-operation-v1.test.ts:112-159 (Retry-After, it.each conflict/forbidden/unauthenticated) e publication-controller-v1.test.ts:170-213 (conflito sem repetir, Retry-After).
`````

**Problema**

A política de quais falhas podem ser repetidas e de quando liberar a repetição está copiada em cinco lugares, e cada cópia exige seu próprio teste. Uma mudança na política, por exemplo tratar um novo estado de timeout como repetível, precisa de cinco edições sincronizadas e quatro testes atualizados. Se uma cópia ficar para trás, as telas do ADM passam a se comportar diferente entre si.

**Correção necessária (passo a passo, linha a linha)**

1) Em src/features/student-portal/shared/transport-v1.ts, que já exporta PortalClientErrorV1 e isAmbiguousPortalResponseV1, acrescentar uma função pura:
   export function portalRetryV1(error: unknown, now: number) {
     const failure = error instanceof PortalClientErrorV1 ? error : new PortalClientErrorV1('network-error');
     const retryable = ['network-error','invalid-response','unavailable','rate-limited'].includes(failure.state);
     return { failure, retryable, retryAt: now + (failure.retryAfterSeconds ?? 0) * 1000 };
   }
2) Trocar os blocos ANTES (citados na evidência) por `const { failure, retryable, retryAt: at } = portalRetryV1(error, now());` em session-mutation-v1.ts:54-62, settings-mutation-v1.ts:42-50, account-mutation-v1.ts:92-100, publication-controller-v1.ts:202-209 e qr-operation-v1.ts:240-252.
3) Testar a classificação uma única vez com it.each sobre os estados (repetível ou não, retryAt com e sem retryAfterSeconds) em tests/student-portal/frontend-foundation/transport-v1.test.ts.
4) Nos testes de controlador, manter só o que é específico de cada um: os 23 h de recibo (session e qr), o dispose de settings e a observação de publication. Apagar os it.each repetidos de estados não repetíveis (session-mutation-v1.test.ts:72-86 e qr-operation-v1.test.ts:136-159), ou reduzir cada um a um único caso de 409.
Validação: `npm run typecheck` e `npx vitest run tests/student-portal/ui/sessions tests/student-portal/ui/settings tests/student-portal/ui/credentials tests/student-portal/ui/publication tests/student-portal/frontend-foundation/transport-v1.test.ts`.

**Ganho**

Uma única fonte para a política de repetição, cerca de 40 linhas a menos em produção e testes de controlador mais curtos e focados no que cada um tem de próprio.

**Risco / cuidados da correção**

Médio-baixo: toca cinco controladores de produção. A troca é mecânica e os testes existentes de cada controlador continuam cobrindo o fluxo.

---

### ENX-307 · INFO · Restos do runtime D1 aposentado (#1079) e documentação 'atual' descrevendo rotas que não existem mais

| Campo | Valor |
|---|---|
| Local | [`server/env.ts:17-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L17-L73) |
| Categoria | codigo-morto |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X8 |
| Outros locais | [`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:55-59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L55-L59)<br>[`.github/workflows/deploy-cloudflare-pages.yml:218`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L218),222<br>[`docs/gradebook/STORAGE_RUNTIME_MAP.md:45-54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/STORAGE_RUNTIME_MAP.md#L45-L54) |

**Evidência**

`````ts
server/env.ts:31 `GRADEBOOK_STORAGE_PROVIDER?: 'd1' | 'postgres';`, :32 `GRADEBOOK_D1?: unknown;`, :72 `z.enum(['d1', 'postgres'])`, :73 `GRADEBOOK_D1: z.unknown().optional()`, :17 omite 'GRADEBOOK_D1' de Cloudflare.Env (a chave nem existe em worker-configuration.d.ts). official-gradebook-database-v1.ts:55-59 ainda sobrescreve `GRADEBOOK_D1: { value: undefined, ... }`. .github/workflows/deploy-cloudflare-pages.yml:218 `d1_databases: [],` e :222 `delete config.d1_databases;` (wrangler.jsonc não declara D1). docs/gradebook/STORAGE_RUNTIME_MAP.md:45-54 ('Mapa atual') afirma que `/api/gradebook/admin/persistence/*` 'permanecem iguais' implementadas em `http/persistence-admin-routes-v1.ts` — o arquivo não existe e functions/[[path]].ts não roteia esse caminho (hoje 404).
`````

**Problema**

O D1 foi retirado e o provider é sempre 'postgres' (o deploy até recusa outro valor), mas o tipo e o validador ainda aceitam 'd1', há uma propriedade sombra e o workflow ainda limpa um binding que não existe. São linhas e testes de 'fail-closed' para uma configuração impossível. O documento que se apresenta como mapa atual descreve endpoints inexistentes, o que confunde manutenção e auditorias futuras.

**Correção necessária (passo a passo, linha a linha)**

1. server/env.ts: :17 remover `| 'GRADEBOOK_D1'`; :31 ANTES `'d1' | 'postgres'` → DEPOIS `'postgres'`; :32 remover `GRADEBOOK_D1?: unknown;`; :72 ANTES `z.enum(['d1', 'postgres'])` → DEPOIS `z.literal('postgres')`; :73 remover.
2. server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:55-59: remover a linha `GRADEBOOK_D1: { value: undefined, enumerable: true, configurable: true },` e o comentário sobre 'legacy-binding getter'.
3. .github/workflows/deploy-cloudflare-pages.yml:218 remover `d1_databases: [],` e :222 remover `delete config.d1_databases;`.
4. Testes que exercitam provider 'd1' ou GRADEBOOK_D1 (tests/cloudflare-paid-runtime.test.ts, tests/gradebook/http/legacy-retirement-1079.test.ts, tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts, tests/gradebook/performance-http/performance-routes-v1.test.ts, tests/gradebook/operational-workspace/*.test.ts, tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts, tests/gradebook/student-experience/names-http-v1.test.ts, tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts): trocar por 'provider ausente' quando o objetivo for o fail-closed.
5. docs/gradebook/STORAGE_RUNTIME_MAP.md:45-54: substituir a seção 'Admin de persistência' por 'As rotas /api/gradebook/admin/persistence/* foram retiradas e respondem 404'.
Validação: `npm run typecheck` e os testes citados.

**Ganho**

Limpeza pequena: menos ramos de configuração impossível e documentação coerente com o código.

**Risco / cuidados da correção**

Baixo.

---

### ENX-308 · INFO · Telemetria permanente de desempenho da importação (observador SQL, cabeçalho X-Gradebook-Commit-Diagnostics e painel "Diagnóstico de tempo") é candidata a enxugamento agora que o importador está homologado

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/persistence/postgres/import-performance-observer-v1.ts:166-462`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/import-performance-observer-v1.ts#L166-L462) |
| Categoria | desnecessario |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C14 |
| Outros locais | [`functions/api/gradebook/import-persistence.ts:24-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L24-L74),152-265<br>[`src/features/gradebook/import/import-panel.tsx:216-290`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L216-L290),838-842<br>[`src/features/gradebook/import/import-timing-report-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-timing-report-v1.ts)<br>[`shared/gradebook-contracts/imports/import-commit-diagnostics-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-commit-diagnostics-v1.ts) |

**Evidência**

`````ts
import-performance-observer-v1.ts tem 463 linhas. Classifica todo SQL do import com regex (category :80-111, marker :55-77, directMutation :124-159), faz JSON.parse de cada lote de instrumento só para contar as linhas (:233-257, contagem que o chamador já tem em chunk.rows) e usa um Proxy sobre a porta do banco (:374-384). Consumidores: functions/api/gradebook/import-persistence.ts:57-74,152-263 (cabeçalho e console.info), server/gradebook/onedrive-sync/write-prepared-v1.ts:122-128 e, no navegador, src/features/gradebook/import/import-persistence-client-v9.ts:42-55 → import-timing-report-v1.ts → import-panel.tsx:216-290. Esse painel mostra ao usuário textos técnicos ("Diagnóstico de tempo", "Tempos e contagens ficam somente em memória…", "Copiar diagnóstico"). O tipo TransactionPortV1 (:28-30) também repete GradebookPostgresTransactionalPortV1 (postgres-database-v1.ts:64-66).
`````

**Problema**

import-performance-observer-v1.ts (462 linhas) classifica cada SQL da importação com regex (linhas 55-159), faz JSON.parse de cada lote JSON só para contar linhas (measureJsonBody, linhas 233-257) e envolve a porta do banco num Proxy (linhas 374-384). Os resultados vão para:
- o cabeçalho X-Gradebook-Commit-Diagnostics e o console.info em functions/api/gradebook/import-persistence.ts (linhas 27, 36, 48, 57-74, 152-172 e 228-263);
- o log do sync (write-prepared-v1.ts:122-128, emitImportPerformanceV1);
- no navegador, import-persistence-client-v9.ts:42-52 → use-import-batch.ts (timingReport, linhas 373-477 e 1476-1477) → import-panel.tsx:216-290 e 838-842 (TimingDiagnostics).
O painel aparece depois de toda importação, com textos técnicos ("Diagnóstico de tempo", "Tempos e contagens ficam somente em memória. Novo lote substitui o relatório; recarregar ou fechar a tela apaga o histórico.", "Copiar diagnóstico"). O AGENTS.md pede evitar "camadas permanentes sem utilidade comprovada", e a regra #846 pede evitar textos explicativos e detalhes internos na tela. Por outro lado, docs/gradebook/IMPORT_AUDIT_551.md:102 ainda usa o diagnóstico de tempo no procedimento de falha transitória. Por isso a remoção é decisão do responsável.

**Correção necessária (passo a passo, linha a linha)**

Decisão do responsável. Há três níveis.
A) Mínimo, sem decisão funcional: em import-panel.tsx:266-269, remova o parágrafo explicativo "Tempos e contagens ficam somente em memória…" (regra #846), mantendo o título, o botão e as mensagens de estado. Em import-performance-observer-v1.ts:233-257, troque o JSON.parse de measureJsonBody pela contagem já conhecida (passe `chunk.rows` de groupedRun, relational-import-write-buffer-v11.ts:487-490, ao observador em vez de reparsear o JSON).
B) Manter só o log do servidor: mantenha createImportPerformanceObserverV1 e emitImportPerformanceV1 (o sync usa em write-prepared-v1.ts:122-128). Remova o cabeçalho (import-persistence.ts:36, 57-74), shared/gradebook-contracts/imports/import-commit-diagnostics-v1.ts, import-persistence-client-v9.ts:9-12, 19, 40-52 e 87, src/features/gradebook/import/import-timing-report-v1.ts, o timingReport de use-import-batch.ts (linhas 42, 373-477, 1476-1477) e TimingDiagnostics (import-panel.tsx:216-290 e 838-842).
C) Remoção total: além de B, apague import-performance-observer-v1.ts, o parâmetro observer de createGradebookImportService (import-service.ts:160-165), as chamadas `this.observer?.…` do buffer (relational-import-write-buffer-v11.ts:149, 184-185, 213-218, 356 e 488-497) e o uso em import-persistence.ts:152-172 e 228-263. Em write-prepared-v1.ts:122-128, chame `createGradebookImportService(database, undefined, actorId)`.
Em B ou C, ajuste os testes import-performance-observer-v1.test.ts, import-commit-diagnostics-v1.test.ts, import-commit-diagnostics-http-v1.test.ts, import-timing-report-v1.test.ts, import-timing-copy-v1.test.tsx, bounded-import-queue.test.ts, relational-import-performance-v11.test.ts e a fixture tests/gradebook/fixtures/relational-import-idempotency-v11.ts. Atualize também a documentação que cita o diagnóstico (docs/gradebook/IMPORT_AUDIT_551.md:102 e docs/gradebook/IMPORT_PERFORMANCE_V11.md:154 e 552), trocando a orientação por "consultar o evento nos Workers Logs". Validação: `npm run verify` e, depois do deploy, uma importação real conduzida pelo responsável, conferindo o evento no log quando B for a opção escolhida.

**Ganho**

Centenas de linhas a menos entre servidor, contrato e UI, menos trabalho por comando SQL da importação e menos texto técnico na tela.

**Risco / cuidados da correção**

Médio: mexe em vários arquivos, embora sem efeito acadêmico. Exige decisão do responsável.

<details><summary>Notas da verificação</summary>

Verificador: Observação válida como info e decisão do responsável. As referências conferem: o observador tem 462 linhas (não 463), o Proxy fica nas linhas 374-384, o JSON.parse de measureJsonBody nas linhas 233-257, o painel em import-panel.tsx:216-290 e 838-842, e o cliente em import-persistence-client-v9.ts:42-52. Ficaram de fora da correção, porém, a documentação operacional que hoje manda usar o diagnóstico de tempo (docs/gradebook/IMPORT_AUDIT_551.md:102 manda correlacionar o "diagnóstico de tempo" com os logs; docs/gradebook/IMPORT_PERFORMANCE_V11.md:154 e 552 descrevem o relatório e o cabeçalho) e o uso no sync (write-prepared-v1.ts:122-128 emite emitImportPerformanceV1 nos logs do Worker). Também ficaram de fora os testes import-timing-report-v1.test.ts, import-timing-copy-v1.test.tsx, bounded-import-queue.test.ts e a fixture relational-import-idempotency-v11.ts. O texto explicativo do painel ("Tempos e contagens ficam somente em memória…") é exatamente o tipo de texto que a regra #846 desaconselha, mesmo que o painel seja mantido.

</details>

---

### ENX-309 · INFO · Prop renderArtifact de StudentCredentialsV1 existe só para os testes e faz a UI nunca exercitar o renderizador real

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/credentials/student-credentials-v1.tsx:19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/student-credentials-v1.tsx#L19) |
| Categoria | codigo-morto |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T8 |
| Outros locais | [`src/features/student-portal-admin/credentials/qr-batch-tools-v1.tsx:141-234`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/qr-batch-tools-v1.tsx#L141-L234)<br>[`src/features/student-portal-admin/credentials/class-qr-v1.tsx:119`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/class-qr-v1.tsx#L119)<br>[`src/features/student-portal-admin/credentials/individual-qr-v1.tsx:77-115`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/individual-qr-v1.tsx#L77-L115)<br>[`tests/student-portal/ui/credentials/fixtures-v1.ts:188`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/fixtures-v1.ts#L188)<br>[`tests/student-portal/ui/credentials/student-credentials-v1.test.ts:216-232`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/student-credentials-v1.test.ts#L216-L232) |

**Evidência**

`````tsx
student-credentials-v1.tsx:19 `renderArtifact?: QrRendererV1;`
qr-batch-tools-v1.tsx:185 `if (renderArtifact) return renderArtifact(cards, format, signal, progress);` e :234 `if (canWrite && !renderArtifact) void import('./qr-access-card-pdf-v1')…`
tests/student-portal/ui/credentials/README.md:15 "`renderArtifact` é uma injeção local para testes; omitir na composição produtiva."
A composição de produção (student-portal-admin-page.tsx:126-134) não passa a prop. A fixture sempre a injeta (credentials/fixtures-v1.ts:188 `renderArtifact: syntheticQrRendererV1`).
`````

**Problema**

A API de produção tem um ponto de injeção e ramos (qr-batch-tools-v1.tsx:141,156,185,216,234; class-qr-v1.tsx:119; individual-qr-v1.tsx:77,111,115) que só os testes usam. Como todos os testes de UI de credenciais injetam o renderizador sintético, o caminho real (renderQrAccessCardsPdfV1, com o throttle de progresso e o stopArt) nunca roda nesses testes de componente.

**Correção necessária (passo a passo, linha a linha)**

Opcional, porque a injeção funciona, mas pode ser simplificada:
1) Nos testes, trocar a injeção por vi.mock dos módulos dinâmicos: `vi.mock('../../../../src/features/student-portal-admin/credentials/qr-access-card-pdf-v1', () => ({ renderQrAccessCardsPdfV1: async (cards, _y, signal, progress) => syntheticQrRendererV1(cards, 'pdf', signal, progress) }))` e o equivalente para qr-artifacts-v1 (renderQrPdfV1 e o renderer padrão de qr-operation-v1.ts:45/95).
2) Remover `renderArtifact` de StudentCredentialsPropsV1 (19), de class-qr-v1.tsx:119, de individual-qr-v1.tsx:77,111,115 e de qr-batch-tools-v1.tsx:141,156,185,216,234 (na 234 fica só `if (canWrite)`).
3) Remover `renderArtifact` de credentials/fixtures-v1.ts:188. Em student-credentials-v1.test.ts:216-232, que injeta um renderer que falha na primeira vez, usar `vi.mocked(renderQrAccessCardsPdfV1).mockRejectedValueOnce(...)`.
4) Apagar a linha 15 do README (ou o README inteiro, conforme o achado sobre READMEs).
Validação: `npx vitest run tests/student-portal/ui/credentials tests/live-data/credentials-live-v1.test.tsx` e `npm run typecheck`.

**Ganho**

Menos ramos de produção existentes só para teste, e os testes de UI passam pelo mesmo caminho de renderização que a produção, até o limite do módulo mockado.

**Risco / cuidados da correção**

Baixo a médio: exige reescrever um teste (repetição de renderização) com vi.mocked.

---

### ENX-310 · INFO · Com ADMIN_AUTOMATIC_READS_V1 = false, a cadência e a invalidação por evento do agendador ao vivo são inalcançáveis em produção

| Campo | Valor |
|---|---|
| Local | [`src/shared/live-data/live-refresh-v1.ts:36-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-v1.ts#L36-L84) |
| Categoria | codigo-morto |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C44 |
| Outros locais | [`src/App.tsx:51-54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L51-L54)<br>[`src/App.tsx:681`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L681)<br>[`src/platform/audit-pending-v1.ts:5-13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L5-L13)<br>[`src/platform/audit-pending-v1.ts:88-101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/audit-pending-v1.ts#L88-L101)<br>[`src/shared/live-data/live-refresh-scope-v1.ts:40-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-scope-v1.ts#L40-L57) |

**Evidência**

`````ts
App.tsx:51-54 `export const ADMIN_AUTOMATIC_READS_V1 = false;` e :681 `<LiveRefreshAutomaticV1Provider enabled={ADMIN_AUTOMATIC_READS_V1}>` envolvem todo o ADM. Todos os consumidores de useLiveRefreshV1 (gradebook, student-portal-admin, platform/audit-pending) estão sob esse provider.
live-refresh-v1.ts:36-38
function nextCadenceAt(entry, from) { return entry.automatic() ? from + entry.interval + jitter() : Number.POSITIVE_INFINITY; }
:81-82 `if (entry.domains.includes(domain) && entry.automatic()) request(entry);`
Como `request(entry, true)` só é chamado a partir de invalidate, `dirty` (linhas 62 e 126) e MIN_GAP (linha 68) nunca são exercitados. LIVE_HEAVY_READ_INTERVAL_V1 (linha 5) passa a influir apenas no backoff de erro.
audit-pending-v1.ts:5-9 promete leitura 'every five minutes' e por isso mantém um setInterval próprio (linhas 88-91), que contorna a flag.
`````

**Problema**

O agendador mantém um conjunto inteiro de comportamento (relógio por intervalo, coalescência de mudanças, MIN_GAP, intervalos 'pesados') que a flag constante desliga em todo o produto. Esse código é testado só em isolamento. Comentários de consumidores descrevem uma cadência que não existe, e um consumidor recriou um relógio próprio por fora do agendador. Na prática, a regra 'sem relógio' que a flag documenta não vale em todo lugar.

**Correção necessária (passo a passo, linha a linha)**

Decisão do responsável, registrada em issue: (a) manter a flag e corrigir os comentários e o relógio paralelo, removendo o setInterval/visibilitychange de src/platform/audit-pending-v1.ts:88-97 (o useLiveRefreshV1 da linha 101 já relê no foco), ou (b) remover a capacidade automática. Neste caso, apague LiveRefreshAutomaticV1Provider/useLiveRefreshAutomaticV1 (live-refresh-scope-v1.ts:40-57), o campo `automatic` e nextCadenceAt (live-refresh-v1.ts:15-16, 36-38, 82, 194, 205), `dirty`/MIN_GAP (6, 25, 62, 101, 126), LIVE_HEAVY_READ_INTERVAL_V1 (5; consumidores: use-performance-analytics-v6.ts:12,91, use-relational-performance-v2.ts:30,323, brilliant-seals-v1.ts:8,253), App.tsx:51-54 e 681/692, e os testes de cadência em tests/live-data/live-refresh-v1.test.ts e draft-and-cadence-839.test.tsx. Antes de qualquer remoção, use Grep para listar os pontos.

**Ganho**

Menos código mantido sem uso, e a documentação no código passa a refletir o comportamento real do ADM.

**Risco / cuidados da correção**

Na opção (b) a remoção é ampla e elimina a possibilidade de religar a cadência por flag. A opção (a) é pontual.

---

### ENX-311 · INFO · Parametrizações que não variam nada: it.each com largura ignorada pelo JSDOM e it.each de um único caso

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
