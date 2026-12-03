# CI/CD, dependências, interface e manutenção

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 98 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 8 · BAIXA: 87 · INFO: 3

Parte 2 de 2.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [MAN-069](06-ci-dependencias-e-manutencao-parte-2.md#man-069--baixa--descrição-acessível-errada-em-todos-os-dateinputv1-e-textos-explicativos-além-do-necessário-regra-846) | BAIXA | Descrição acessível errada em todos os DateInputV1 e textos explicativos além do necessário (regra #846) | [`src/features/student-portal-admin/settings/settings-editors-v1.tsx:144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L144) |
| [MAN-070](06-ci-dependencias-e-manutencao-parte-2.md#man-070--baixa--id-da-ficha-restaurado-do-histórico-usa-regex-própria-em-vez-do-validador-de-uuid-de-panel-hash) | BAIXA | Id da ficha restaurado do histórico usa regex própria em vez do validador de UUID de panel-hash | [`src/features/student-portal-admin/student-portal-admin-page.tsx:376-389`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L376-L389) |
| [MAN-071](06-ci-dependencias-e-manutencao-parte-2.md#man-071--baixa--a-tela-de-entrada-reinterpreta-as-mensagens-do-fluxo-comparando-prefixos-de-texto-em-português-acoplamento-frágil-e-textos-duplicados) | BAIXA | A tela de entrada reinterpreta as mensagens do fluxo comparando prefixos de texto em português (acoplamento frágil e textos duplicados) | [`src/features/student-portal/auth/student-auth-v1.tsx:164-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L164-L216) |
| [MAN-072](06-ci-dependencias-e-manutencao-parte-2.md#man-072--baixa--etapa-de-verificação-do-portal-repete-a-explicação-nota-não-é-um-erro-redundante-com-riskintrov1-846) | BAIXA | Etapa de verificação do Portal repete a explicação: nota 'Não é um erro' redundante com RiskIntroV1 (#846) | [`src/features/student-portal/auth/student-auth-v1.tsx:530-538`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L530-L538) |
| [MAN-073](06-ci-dependencias-e-manutencao-parte-2.md#man-073--baixa--widget-turnstile-repete-literais-de-contrato-do-servidor-hostname-e-action-e-deixa-o-temporizador-de-120-s-ativo-após-falha-ou-expiração) | BAIXA | Widget Turnstile repete literais de contrato do servidor (hostname e action) e deixa o temporizador de 120 s ativo após falha ou expiração | [`src/features/student-portal/auth/turnstile-widget-v1.tsx:29-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/turnstile-widget-v1.tsx#L29-L69) |
| [MAN-074](06-ci-dependencias-e-manutencao-parte-2.md#man-074--baixa--redesign-v3cssdts-declara-um-export-default-inexistente-css-é-importado-só-por-efeito-colateral) | BAIXA | redesign-v3.css.d.ts declara um export default inexistente (CSS é importado só por efeito colateral) | [`src/features/student-portal/redesign/redesign-v3.css.d.ts:1-2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css.d.ts#L1-L2) |
| [MAN-075](06-ci-dependencias-e-manutencao-parte-2.md#man-075--baixa--aviso-sem-aula-hoje-aparece-duas-vezes-na-mesma-tela-do-horário) | BAIXA | Aviso 'Sem aula hoje' aparece duas vezes na mesma tela do Horário | [`src/features/student-portal/redesign/schedule-page-v3.tsx:1069-1070`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L1069-L1070) |
| [MAN-076](06-ci-dependencias-e-manutencao-parte-2.md#man-076--baixa--rótulos-mínimo-x-do-medidor-e-selo-no-cabeçalho-do-trimestre-com-contraste-abaixo-de-451) | BAIXA | Rótulos 'mínimo X' do medidor e 'selo' no cabeçalho do trimestre com contraste abaixo de 4,5:1 | [`src/features/student-portal/workspace/student-workspace-v1.css:2024-2035`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L2024-L2035) |
| [MAN-077](06-ci-dependencias-e-manutencao-parte-2.md#man-077--baixa--portal-fixa-o-mínimo-em-60-no-navegador-e-o-confere-por-heurística-contrariando-o-contrato-de-apresentação) | BAIXA | Portal fixa o mínimo em 60% no navegador e o confere por heurística, contrariando o contrato de apresentação | [`src/features/student-portal/workspace/student-workspace-v1.tsx:63-108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L63-L108) |
| [MAN-078](06-ci-dependencias-e-manutencao-parte-2.md#man-078--baixa--descrições-lidas-por-leitor-de-tela-no-banco-expõem-detalhes-internos-e-duplicam-o-catálogo-de-notessections) | BAIXA | Descrições lidas por leitor de tela no Banco expõem detalhes internos e duplicam o catálogo de notesSections | [`src/platform/gradebook-workspace-shell.tsx:24-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L24-L62) |
| [MAN-079](06-ci-dependencias-e-manutencao-parte-2.md#man-079--baixa--com-edição-pendente-voltar-entre-áreas-e-a-pesquisa-perguntam-descartar-edição-mas-o-menu-lateral-e-as-abas-de-seção-recusam-o-clique-em-silêncio) | BAIXA | Com edição pendente, 'Voltar' entre áreas e a pesquisa perguntam 'Descartar edição?', mas o menu lateral e as abas de seção recusam o clique em silêncio | [`src/platform/navigation.tsx:141-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L141-L143) |
| [MAN-080](06-ci-dependencias-e-manutencao-parte-2.md#man-080--baixa--tela-de-carregamento-do-centro-mostra-jargão-técnico-shell-snapshot-autorizado) | BAIXA | Tela de carregamento do Centro mostra jargão técnico ('shell', 'snapshot autorizado') | [`src/platform/pages.tsx:322-355`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L322-L355) |
| [MAN-081](06-ci-dependencias-e-manutencao-parte-2.md#man-081--baixa--leitor-http-da-saúde-copiado-em-6-lugares-no-painel-de-capacidade-a-negativa-de-acesso-é-perdida-ao-ocultar-a-aba) | BAIXA | Leitor HTTP da Saúde copiado em 6 lugares; no painel de capacidade a negativa de acesso é perdida ao ocultar a aba | [`src/platform/system-health-capacity-panel-v1.tsx:66-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-capacity-panel-v1.tsx#L66-L131) |
| [MAN-082](06-ci-dependencias-e-manutencao-parte-2.md#man-082--baixa--textos-de-interface-com-notas-de-implantação-e-detalhes-internos-regra-846) | BAIXA | Textos de interface com notas de implantação e detalhes internos (regra #846) | [`src/platform/system-health-page-v1.tsx:136-173`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L136-L173) |
| [MAN-083](06-ci-dependencias-e-manutencao-parte-2.md#man-083--baixa--css-do-centro-e-do-portal-importa-tailwindcss-e-tw-animate-css-mas-nenhum-dos-dois-está-declarado-no-packagejson-chegam-só-como-dependências-transitivas-ou-de-peer) | BAIXA | CSS do Centro e do Portal importa 'tailwindcss' e 'tw-animate-css', mas nenhum dos dois está declarado no package.json (chegam só como dependências transitivas ou de peer) | [`src/styles.css:5-6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L5-L6) |
| [MAN-084](06-ci-dependencias-e-manutencao-parte-2.md#man-084--baixa--regras-do-desempenho-e-do-conselho-espalhadas-no-stylescss-global-sobrepostas-pelo-css-do-módulo-cores-de-delta-por-barra-e-regra-legenda-nunca-aplicadas) | BAIXA | Regras do Desempenho e do Conselho espalhadas no styles.css global, sobrepostas pelo CSS do módulo; cores de delta por barra e regra 'Legenda' nunca aplicadas | [`src/styles.css:2046-2060`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L2046-L2060) |
| [MAN-085](06-ci-dependencias-e-manutencao-parte-2.md#man-085--baixa--testes-importam-esbuild-que-não-é-dependência-declarada-vem-só-transitivamente-pelo-wrangler) | BAIXA | Testes importam 'esbuild', que não é dependência declarada: vem só transitivamente pelo wrangler | [`tests/collector/runtime-fetch-workerd.test.ts:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/collector/runtime-fetch-workerd.test.ts#L4) |
| [MAN-086](06-ci-dependencias-e-manutencao-parte-2.md#man-086--baixa--harnesses-de-workerd-rodam-com-compatibility_date-diferente-da-produção-com-flag-de-despacho-divergente) | BAIXA | Harnesses de workerd rodam com compatibility_date diferente da produção, com flag de despacho divergente | [`tests/student-portal/load/local-harness-v1.ts:45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/local-harness-v1.ts#L45) |
| [MAN-087](06-ci-dependencias-e-manutencao-parte-2.md#man-087--baixa--smoke-do-portal-em-produção-usa-compatibility-date-fixa-2026-09-11-diferente-da-produção-2026-09-15) | BAIXA | Smoke do Portal em 'produção' usa compatibility date fixa 2026-09-11, diferente da produção (2026-09-15) | [`tests/student-portal/smoke/composition.postgres.ts:107-119`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/smoke/composition.postgres.ts#L107-L119) |
| [MAN-088](06-ci-dependencias-e-manutencao-parte-2.md#man-088--baixa--readmes-de-testsstudent-portaluiaccounts-e-uiauth-descrevem-comportamento-e-testes-que-não-existem-mais) | BAIXA | READMEs de tests/student-portal/ui/accounts e ui/auth descrevem comportamento e testes que não existem mais | [`tests/student-portal/ui/accounts/README.md:27-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/accounts/README.md#L27-L85) |
| [MAN-089](06-ci-dependencias-e-manutencao-parte-2.md#man-089--baixa--readmes-de-handoff-dentro-de-tests-descrevem-telas-e-props-que-não-existem-mais-e-contradizem-os-próprios-testes) | BAIXA | READMEs de handoff dentro de tests/ descrevem telas e props que não existem mais e contradizem os próprios testes | [`tests/student-portal/ui/credentials/README.md:11-94`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/README.md#L11-L94) |
| [MAN-090](06-ci-dependencias-e-manutencao-parte-2.md#man-090--baixa--a-csp-da-demonstração-pública-está-duplicada-em-dois-arquivos-e-fora-do-teste-que-acompanha-a-hash-do-react-aria) | BAIXA | A CSP da demonstração pública está duplicada em dois arquivos e fora do teste que acompanha a hash do React Aria | [`vite.public-demo.config.ts:9-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/vite.public-demo.config.ts#L9-L17) |
| [MAN-091](06-ci-dependencias-e-manutencao-parte-2.md#man-091--baixa--notas_max_workbook_bytes-é-interpretado-de-dois-jeitos-a-prévia-valida-o-coordenador-não) | BAIXA | NOTAS_MAX_WORKBOOK_BYTES é interpretado de dois jeitos: a prévia valida, o coordenador não | [`workers/notas-onedrive-sync/index.ts:219-224`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L219-L224) |
| [MAN-092](06-ci-dependencias-e-manutencao-parte-2.md#man-092--baixa--o-authorityschema-do-worker-da-demo-duplica-à-mão-o-tipo-compartilhado-publicdemoauthorityv1) | BAIXA | O authoritySchema do worker da demo duplica à mão o tipo compartilhado PublicDemoAuthorityV1 | [`workers/public-portal-demo/index.ts:14-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/public-portal-demo/index.ts#L14-L22) |
| [MAN-093](06-ci-dependencias-e-manutencao-parte-2.md#man-093--baixa--o-readme-do-runtime-do-portal-afirma-estados-que-o-código-contradiz-cron-sem-agenda-rotas-indisponíveis-cpu-de-1000-ms-nenhuma-conta) | BAIXA | O README do runtime do Portal afirma estados que o código contradiz (cron sem agenda, rotas indisponíveis, CPU de 1000 ms, nenhuma conta) | [`workers/student-portal/README.md:3-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/README.md#L3-L57) |
| [MAN-094](06-ci-dependencias-e-manutencao-parte-2.md#man-094--baixa--build-edgemjs-fixa-a-data-e-as-flags-de-compatibilidade-do-edge-duplicando-o-wranglerstudent-portal-edgejsonc-e-os-testes-executam-o-edge-com-a-data-do-worker-principal) | BAIXA | build-edge.mjs fixa a data e as flags de compatibilidade do edge, duplicando o wrangler.student-portal-edge.jsonc, e os testes executam o edge com a data do Worker principal | [`workers/student-portal/build-edge.mjs:12-34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/build-edge.mjs#L12-L34) |
| [MAN-095](06-ci-dependencias-e-manutencao-parte-2.md#man-095--baixa--gradebook_production_enabled-liga-o-banco-de-notas-em-produção-mas-não-está-versionada) | BAIXA | GRADEBOOK_PRODUCTION_ENABLED liga o Banco de Notas em produção, mas não está versionada | [`wrangler.jsonc:13-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.jsonc#L13-L32) |
| [MAN-096](06-ci-dependencias-e-manutencao-parte-2.md#man-096--info--o-reset-do-ano-mantém-três-listas-paralelas-de-tabelas-lock-contagem-e-exclusão-sincronizadas-à-mão) | INFO | O reset do ano mantém três listas paralelas de tabelas (lock, contagem e exclusão) sincronizadas à mão | [`server/gradebook/application/settings/year-reset-v1.ts:30-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L30-L72) |
| [MAN-097](06-ci-dependencias-e-manutencao-parte-2.md#man-097--info--top-10-e-10-maiores-somatórios-fixos-na-interface-desconectados-de-performance_ranking_places_v5) | INFO | "Top 10" e "10 maiores somatórios" fixos na interface, desconectados de PERFORMANCE_RANKING_PLACES_V5 | [`src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx:518-615`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx#L518-L615) |
| [MAN-098](06-ci-dependencias-e-manutencao-parte-2.md#man-098--info--limite-de-10-min-do-desafio-de-criação-de-senha-duplicado-como-constante-solta-no-cliente-do-portal) | INFO | Limite de 10 min do desafio de criação de senha duplicado como constante solta no cliente do Portal | [`src/features/student-portal/auth/auth-flow-v1.ts:10-11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L10-L11) |

## Achados

### MAN-069 · BAIXA · Descrição acessível errada em todos os DateInputV1 e textos explicativos além do necessário (regra #846)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/settings/settings-editors-v1.tsx:144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L144) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C35 |
| Outros locais | [`src/features/student-portal-admin/settings/student-settings-v1.tsx:98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.tsx#L98)<br>[`src/features/student-portal-admin/settings/security-duration-v1.tsx:4-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/security-duration-v1.tsx#L4-L19)<br>[`src/features/student-portal-admin/settings/settings-editors-v1.tsx:144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/settings-editors-v1.tsx#L144)<br>[`src/features/student-portal-admin/audit/student-audit-v1.tsx:195-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/audit/student-audit-v1.tsx#L195-L196)<br>[`src/features/student-portal-admin/settings/schedule-editor-v1.tsx:146`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/schedule-editor-v1.tsx#L146) |

**Evidência**

`````tsx
school-bells-editor-v1.tsx:249-253
```tsx
<Card.Description>
  Vale para a escola inteira. O Portal mostra a hora de cada aula, o intervalo e a
  parada no lugar certo e a aula de agora. A ordem se ajusta sozinha pela hora de
  início.
</Card.Description>
```
:280-281 `Estes são os horários de 2026 (folhas de 22/06). Confira e clique em Salvar horários...` (proveniência interna).
student-settings-v1.tsx:98 `risk: 'Os limites de sessão e proteção são uma configuração única. A sessão curta não pode exceder a persistente; a verificação deve começar antes do bloqueio.'`, exibido no card de Segurança (171-175), repete as dicas de cada campo em security-duration-v1.tsx:7-8 ('Não pode ser maior que o tempo acima.') e :11-12 ('Deve ser maior que o número para pedir verificação.').
settings-editors-v1.tsx:144 `aria-description="Horário de Brasília. O encerramento ocorre no instante informado."` é aplicado a todo DateInputV1, inclusive aos filtros "Desde"/"Até" da auditoria (student-audit-v1.tsx:195-196) e aos agendamentos de abertura (schedule-editor-v1.tsx:146).
`````

**Problema**

1) settings-editors-v1.tsx:144 aplica `aria-description="Horário de Brasília. O encerramento ocorre no instante informado."` a todo DateInputV1. Em produção, os únicos consumidores são os filtros 'Desde'/'Até' da auditoria (student-audit-v1.tsx:195-196) e o campo 'Em' dos agendamentos de abertura e fechamento (schedule-editor-v1.tsx:146-151). O leitor de tela anuncia 'o encerramento ocorre no instante informado' em campos que não são encerramento (filtro 'Desde', agendamento 'Abrir'), o que é informação errada.

2) school-bells-editor-v1.tsx:249-253: a descrição do card explica o funcionamento do Portal ('O Portal mostra a hora de cada aula, o intervalo e a parada no lugar certo e a aula de agora. A ordem se ajusta sozinha pela hora de início.'). A regra #846 do AGENTS.md pede não acrescentar explicações de funcionamento às telas.

3) school-bells-editor-v1.tsx:280-281: '(folhas de 22/06)' é proveniência interna. O alerta só aparece quando não há horário salvo (saved.version === 0), e a produção já tem a linha (school_bells_v1 = 1), então hoje não é exibido; é limpeza trivial.

4) student-settings-v1.tsx:98: a ajuda visível do card de Segurança começa com 'Os limites de sessão e proteção são uma configuração única.', que é detalhe interno do modelo de override. As restrições seguintes ('A sessão curta não pode exceder a persistente; a verificação deve começar antes do bloqueio') são úteis, porque as dicas por campo (security-duration-v1.tsx:4-19) só aparecem em popovers InfoV1 (settings-editors-v1.tsx:337).

**Correção necessária (passo a passo, linha a linha)**

1) settings-editors-v1.tsx:144: `aria-description="Horário de Brasília. O encerramento ocorre no instante informado."` → `aria-description="Horário de Brasília."`. Alternativa: aceitar uma prop opcional `description` e só passar a frase de encerramento onde ela for verdadeira; hoje não há esse caso em produção.

2) school-bells-editor-v1.tsx:249-253: `<Card.Description>Vale para a escola inteira. O Portal mostra ... início.</Card.Description>` → `<Card.Description>Vale para a escola inteira.</Card.Description>`.

3) school-bells-editor-v1.tsx:280-281: 'Estes são os horários de 2026 (folhas de 22/06). Confira e clique em Salvar horários para valerem no Portal.' → 'Estes são os horários de 2026. Confira e clique em Salvar horários para valerem no Portal.'

4) student-settings-v1.tsx:98: `risk: 'Os limites de sessão e proteção são uma configuração única. A sessão curta não pode exceder a persistente; a verificação deve começar antes do bloqueio.'` → `risk: 'A sessão curta não pode exceder a persistente; a verificação deve começar antes do bloqueio.'`.

5) Testes: `rg "encerramento ocorre|aula de agora|folhas de 22/06|configuração única" tests` não encontra nada; nenhum ajuste é necessário.

Validação: revisão visual das abas Calendário e Segurança. Com leitor de tela (ou inspecionando o atributo aria-description no DevTools), conferir os filtros da Auditoria e o campo 'Em' dos agendamentos de Acesso.

**Ganho**

Interface mais enxuta, alinhada à regra #846, e descrição acessível correta.

**Risco / cuidados da correção**

Muito baixo; apenas texto.

<details><summary>Notas da verificação</summary>

Verificador: A descrição acessível errada é o ponto mais concreto. Em produção, DateInputV1 só é usado nos filtros 'Desde'/'Até' da auditoria e no campo 'Em' dos agendamentos de Abrir/Fechar (o editor de datas legado é só de teste, achado 2). A frase 'O encerramento ocorre no instante informado' está errada em todos os usos reais. Ajustei duas premissas. (1) A ajuda de Segurança não é duplicação pura: as dicas por campo (RISK_HELP_V1) só aparecem dentro de popovers InfoV1 (settings-editors-v1.tsx:337), então as restrições do card são o único lugar visível; só a primeira frase é detalhe interno. (2) O alerta '(folhas de 22/06)' só aparece com saved.version === 0, e a produção já tem a linha salva (snapshot: school_bells_v1 = 1); a limpeza é trivial. Nenhum teste depende desses textos.

</details>

---

### MAN-070 · BAIXA · Id da ficha restaurado do histórico usa regex própria em vez do validador de UUID de panel-hash

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal-admin/student-portal-admin-page.tsx:376-389`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L376-L389) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C31 |
| Outros locais | [`src/features/student-portal-admin/shared/panel-hash-v1.ts:22-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/panel-hash-v1.ts#L22-L26)<br>[`src/features/student-portal-admin/student-portal-admin-page.tsx:199-202`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/student-portal-admin-page.tsx#L199-L202) |

**Evidência**

`````tsx
student-portal-admin-page.tsx:379-387
      const turma =
        typeof stored.turma === 'number' && Number.isSafeInteger(stored.turma) && stored.turma > 0
          ? stored.turma
          : null;
      const turno = PANEL_SHIFTS_V1.find((item) => item === stored.turno) ?? null;
      const ficha =
        typeof stored.ficha === 'string' && /^[0-9a-f-]{36}$/u.test(stored.ficha)
          ? stored.ficha
          : null;

shared/panel-hash-v1.ts:22-26
  const ACCOUNT_ID_V1 = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
  export function panelHashAccountIdV1(key: string): string | null {
    const value = readPanelHashParamV1(key);
    return value && ACCOUNT_ID_V1.test(value) ? value.toLowerCase() : null;

A regra da turma também está repetida em page.tsx:199-202.
`````

**Problema**

O id da conta aberta na ficha é validado por duas regras. O parse do histórico (page.tsx:384-387) aceita qualquer sequência de 36 caracteres hexadecimais ou hífens e não normaliza maiúsculas. O leitor do endereço (panel-hash-v1.ts:22-26) exige o formato UUID e normaliza para minúsculas. Hoje isso não causa defeito observável: o history.state é escrito pelo próprio app (useHistoryStepV1, page.tsx:348-350) a partir de ids já válidos e minúsculos. Ainda assim, são duas regras para o mesmo dado, e a do histórico é mais frouxa. A regra 'inteiro seguro positivo' da turma também está repetida (page.tsx:199-202 e 379-382).

**Correção necessária (passo a passo, linha a linha)**

1) src/features/student-portal-admin/shared/panel-hash-v1.ts: exportar `export function panelAccountIdV1(value: unknown): string | null { return typeof value === 'string' && ACCOUNT_ID_V1.test(value) ? value.toLowerCase() : null; }` e reescrever panelHashAccountIdV1 como `return panelAccountIdV1(readPanelHashParamV1(key));`.
2) student-portal-admin-page.tsx:384-387. ANTES: `const ficha = typeof stored.ficha === 'string' && /^[0-9a-f-]{36}$/u.test(stored.ficha) ? stored.ficha : null;`. DEPOIS: `const ficha = panelAccountIdV1(stored.ficha);`. Ajustar o import de './shared/panel-hash-v1'.
3) Opcional: `const positiveIdV1 = (value: unknown) => (typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : null);`, usado em page.tsx:199-202 (com `Number(readPanelHashParamV1('turma'))`) e em 379-382.
4) Validar com os testes que usam panel-hash e useHistoryStepV1 (grep em tests/ por 'panel-hash' e 'panel-scope') e `npm run verify`. O comportamento não muda para os ids que o app grava hoje.

**Ganho**

Uma única regra de validação para o mesmo dado, sem divergência entre recarga e navegação pelo histórico.

**Risco / cuidados da correção**

Nulo.

<details><summary>Notas da verificação</summary>

Verificador: As duas regras existem e divergem: `/^[0-9a-f-]{36}$/u` em student-portal-admin-page.tsx:384-387 e ACCOUNT_ID_V1 com toLowerCase em panel-hash-v1.ts:22-26. Mas o impacto descrito não se realiza. O valor validado em page.tsx:376-389 vem de window.history.state, escrito pelo próprio app (useHistoryStepV1, linhas 348-350) a partir de openedAccount.id. Esse id vem do servidor (UUID minúsculo do PostgreSQL) ou de panelHashAccountIdV1, que já normaliza. Não há caminho em que um id 'de 36 hífens' ou maiúsculo chegue ao parse, então recarregar a página e usar o botão Voltar não se comportam diferente hoje. Resta só uma limpeza de consistência, de ganho pequeno.

</details>

---

### MAN-071 · BAIXA · A tela de entrada reinterpreta as mensagens do fluxo comparando prefixos de texto em português (acoplamento frágil e textos duplicados)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/student-auth-v1.tsx:164-216`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L164-L216) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C36 |
| Outros locais | [`src/features/student-portal/auth/auth-flow-v1.ts:28-39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L28-L39)<br>[`src/features/student-portal/auth/auth-flow-v1.ts:92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L92)<br>[`src/features/student-portal/auth/auth-flow-v1.ts:230`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L230)<br>[`src/features/student-portal/auth/auth-flow-v1.ts:247`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L247)<br>[`tests/student-portal/ui/auth/auth-flow-v1.test.ts:28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/auth-flow-v1.test.ts#L28) |

**Evidência**

`````tsx
student-auth-v1.tsx:174 `if (message.startsWith('Muitas tentativas'))`, :180 `if (message === 'Acesso ao Portal fechado.')`, :182 `if (message.startsWith('O serviço de acesso'))`, :188 `if (message.startsWith('Não foi possível conectar'))`, :196/203/209 `if (message.startsWith('Não foi possível entrar') ...)`.
auth-flow-v1.ts:28-39 `failureMessage` gera exatamente esses textos ('Muitas tentativas. Aguarde antes de tentar novamente.', 'O serviço de acesso está temporariamente indisponível. Tente novamente.' etc.), que nunca são exibidos nos casos mapeados: AuthNoticeV1 (linhas 230-240) mostra notice.title/notice.text.
`````

**Problema**

O 'contrato' entre o fluxo e a tela é o texto em português. Se alguém corrigir uma frase em failureMessage (por exemplo trocar 'Muitas tentativas' por 'Tentativas demais'), o aviso cai silenciosamente no ramo padrão (`{ tone: 'info', title: message }`). Some o tom correto e o texto amigável, e nenhum erro de tipo avisa. Há também duas camadas de texto para o mesmo estado: o fluxo escreve frases que só servem de chave, e a tela escreve as frases exibidas.

**Correção necessária (passo a passo, linha a linha)**

1. auth-flow-v1.ts:14-22: em StudentAuthStateV1, trocar `message?: string` por `notice?: 'rate-limited' | 'access-closed' | 'unavailable' | 'network' | 'wrong' | 'create-failed' | 'expired' | 'qr-replaced'`.
2. auth-flow-v1.ts:28-39: renomear failureMessage para `failureNoticeV1(error, attemptedStep)`, que devolve o código ('rate-limited', 'access-closed', 'unavailable', 'network', 'create-failed' quando attemptedStep==='create', senão 'wrong'). Ajustar emit/reset nas linhas 68-72, 92 ('expired'), 117, 230 ('qr-replaced'), 237 e 247 ('expired').
3. student-auth-v1.tsx:169-216: `noticeOfV1(notice, step)` vira um switch sobre o código. Os textos dos casos hoje não mapeados ('Não foi possível concluir o acesso. Leia o QR novamente.', 'O prazo para criar a senha terminou...', 'Não foi possível usar este QR...') passam para essa função. O invalidQr (linha 665) vira o código 'invalid-qr'.
4. student-auth-v1.tsx:489: `state.message && ...` → `state.notice && ...`.
5. Testes: tests/student-portal/ui/auth/auth-flow-v1.test.ts:28, 89, 211 e 226-233 passam a verificar `notice`. student-auth-v1.test.ts continua verificando o texto exibido ('Cartão não reconhecido').
Validação: npm run verify, mais os dois arquivos de teste de auth.

**Ganho**

Remove a duplicação de textos e torna a correspondência verificada pelo TypeScript. Uma mudança de redação não quebra mais o aviso.

**Risco / cuidados da correção**

Baixo, restrito ao fluxo de entrada do Portal e aos seus testes.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. noticeOfV1 (student-auth-v1.tsx:169-216) escolhe o aviso comparando prefixos das frases geradas por failureMessage (auth-flow-v1.ts:28-39) e por reset (linhas 92, 230 e 247). A própria tela admite isso no comentário das linhas 164-168 ('The flow's messages stay the contract'). Os testes não cobrem a ligação: auth-flow-v1.test.ts:221-238 verifica só o texto do fluxo, e student-auth-v1.test.ts verifica só 'Cartão não reconhecido'. Por isso, uma mudança de redação em 'Muitas tentativas', 'O serviço de acesso' ou 'Não foi possível conectar' cairia em silêncio no ramo padrão (`{ tone: 'info', title: message }`), sem erro de tipo nem de teste. Os únicos consumidores de `state.message` são student-auth-v1.tsx:489 e 665, então a troca por um código tipado fica restrita ao fluxo de entrada e aos seus dois arquivos de teste, como o roteiro indica. Arquivo, linhas e severidade baixa estão corretos.

</details>

---

### MAN-072 · BAIXA · Etapa de verificação do Portal repete a explicação: nota 'Não é um erro' redundante com RiskIntroV1 (#846)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/student-auth-v1.tsx:530-538`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L530-L538) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C36 |
| Outros locais | [`src/features/student-portal/auth/student-auth-v1.tsx:586-599`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.tsx#L586-L599)<br>[`src/features/student-portal/auth/student-auth-v1.css:634-642`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.css#L634-L642)<br>[`src/features/student-portal/auth/student-auth-v1.css:717-721`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.css#L717-L721) |

**Evidência**

`````tsx
student-auth-v1.tsx:530-538:
      {state.step === 'risk' ? (
        <p className="pa-risk-note">
          <Info size={15} aria-hidden="true" />
          <span>
            Essa verificação aparece de vez em quando, por exemplo depois de várias tentativas ou
            numa conexão nova. Não é um erro.
          </span>
        </p>
      ) : null}
Na mesma etapa: eyebrow 'Só um instante' (linha 548), título 'Verificação rápida' (555) e RiskIntroV1 (593-596): 'Para proteger sua conta, precisamos confirmar que é você mesmo usando o portal. Leva só alguns segundos.'
`````

**Problema**

A etapa 'risk' tem quatro camadas de texto para o mesmo fato. A nota final é justificativa do comportamento do sistema (quando a verificação aparece e por quê), o tipo de texto que a regra #846 manda deixar fora da tela, e repete o que RiskIntroV1 já diz. Num celular, ela empurra o botão para baixo sem acrescentar ação.

**Correção necessária (passo a passo, linha a linha)**

1. student-auth-v1.tsx: remover as linhas 530-538. O import `Info` (linha 17) continua necessário por NOTICE_ICONS_V1 (linha 223).
2. student-auth-v1.css: remover `.pa-auth-card .pa-risk-note {...}` (634-638), `.pa-risk-note svg {...}` (639-642) e o seletor `.pa-auth-card .pa-risk-note,` da linha 718.
3. `grep -rn "pa-risk-note\|Não é um erro" src tests` deve ficar vazio (hoje nenhum teste usa).
Validação: npm run verify, mais o teste tests/student-portal/ui/auth/student-auth-v1.test.ts.

**Ganho**

Etapa de verificação mais curta e conforme a regra de textos mínimos.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. Na etapa 'risk' aparecem eyebrow 'Só um instante' (student-auth-v1.tsx:548), título 'Verificação rápida' (555), RiskIntroV1 (587-599, 'Para proteger sua conta… Leva só alguns segundos.') e, no fim do formulário, a nota das linhas 530-538, que explica quando e por que a verificação aparece ('depois de várias tentativas ou numa conexão nova. Não é um erro.'). É justificativa de comportamento do sistema e repete o que RiskIntroV1 já diz, exatamente o tipo de texto que a regra #846 manda tirar da tela. O import `Info` continua necessário por NOTICE_ICONS_V1. Os seletores CSS citados (634-638, 639-642 e o `.pa-auth-card .pa-risk-note,` da linha 718) existem e só servem a esse bloco. Nenhum teste referencia 'pa-risk-note' ou 'Não é um erro'. Risco baixíssimo e severidade baixa adequada.

</details>

---

### MAN-073 · BAIXA · Widget Turnstile repete literais de contrato do servidor (hostname e action) e deixa o temporizador de 120 s ativo após falha ou expiração

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/turnstile-widget-v1.tsx:29-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/turnstile-widget-v1.tsx#L29-L69) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C37, C18 |
| Outros locais | [`server/student-portal/auth/turnstile-v1.ts:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/turnstile-v1.ts#L8)<br>[`server/student-portal/auth/turnstile-v1.ts:74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/turnstile-v1.ts#L74)<br>[`server/student-portal/runtime/http-v1.ts:81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/http-v1.ts#L81)<br>[`server/student-portal/runtime/http-v1.ts:119`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/http-v1.ts#L119)<br>[`shared/student-portal-contracts/core-v1.ts:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/core-v1.ts#L4) |

**Evidência**

`````tsx
41         action: 'student_portal_auth',
68   const timer = setTimeout(fail, 120000);
69   if (!sitekey || location.hostname !== 'aluno.escolaieda.com') fail();
29   const fail = () => {
30     if (!disposed) callbacks.unavailable();

Servidor: server/student-portal/auth/turnstile-v1.ts:8 `export const TURNSTILE_ACTION_V1 = 'student_portal_auth';` e 74 `result.hostname === 'aluno.escolaieda.com' && result.action === TURNSTILE_ACTION_V1`. Contrato compartilhado já existente: shared/student-portal-contracts/core-v1.ts:4 `export const PORTAL_ORIGIN_V1 = 'https://aluno.escolaieda.com';`.
`````

**Problema**

O servidor só aceita um token cujo `hostname` seja 'aluno.escolaieda.com' e cujo `action` seja TURNSTILE_ACTION_V1 (server/student-portal/auth/turnstile-v1.ts:8 e 74). O cliente repete esses valores como literais soltos: `action: 'student_portal_auth'` (41) e `location.hostname !== 'aluno.escolaieda.com'` (69). Se um lado mudar sem o outro, todo login com verificação de risco passa a falhar com "A verificação de segurança está indisponível.", sem erro de compilação. Já existe `PORTAL_ORIGIN_V1` no contrato compartilhado (shared/student-portal-contracts/core-v1.ts:4), usado inclusive por auth-v1.ts:29. O mesmo literal de origem aparece ainda em server/student-portal/runtime/http-v1.ts:81 e 119. TURNSTILE_ACTION_V1 também é importado pelos testes (tests/student-portal/auth/turnstile-v1.test.ts:4, 14, 26 e 73). Além disso, `const timer = setTimeout(fail, 120000)` (68) só é cancelado no `callback` de token (50) e no cleanup (81). Quando `fail()` roda pelo hostname (69), pela falha do script (76) ou pelo `error-callback`, ou quando o `timeout-callback` chama `callbacks.expired()` (59-61), o temporizador continua ativo e, ao vencer, chama `callbacks.unavailable()`. No caso do timeout, isso troca a orientação correta "A verificação terminou. Faça uma nova verificação." por "A verificação de segurança está indisponível.", além de repetir onToken(null).

**Correção necessária (passo a passo, linha a linha)**

1) shared/student-portal-contracts/auth-v1.ts, contrato já compartilhado entre cliente e servidor: acrescentar `export const TURNSTILE_ACTION_V1 = 'student_portal_auth';`.
2) server/student-portal/auth/turnstile-v1.ts:8: ANTES `export const TURNSTILE_ACTION_V1 = 'student_portal_auth';`; DEPOIS `import { TURNSTILE_ACTION_V1 } from '../../../shared/student-portal-contracts/auth-v1';` e `export { TURNSTILE_ACTION_V1 };`. A reexportação mantém o import de tests/student-portal/auth/turnstile-v1.test.ts:4. Linha 74: ANTES `result.hostname === 'aluno.escolaieda.com'`; DEPOIS `result.hostname === PORTAL_HOSTNAME_V1`, com `const PORTAL_HOSTNAME_V1 = new URL(PORTAL_ORIGIN_V1).hostname;` no topo do módulo e PORTAL_ORIGIN_V1 importado de core-v1.
3) turnstile-widget-v1.tsx: importar `PORTAL_ORIGIN_V1` de core-v1 e `TURNSTILE_ACTION_V1` de auth-v1, e declarar `const PORTAL_HOSTNAME_V1 = new URL(PORTAL_ORIGIN_V1).hostname;`. Linha 41: ANTES `action: 'student_portal_auth',`; DEPOIS `action: TURNSTILE_ACTION_V1,`. Linha 69: ANTES `location.hostname !== 'aluno.escolaieda.com'`; DEPOIS `location.hostname !== PORTAL_HOSTNAME_V1`.
4) Temporizador: declarar `let timer: ReturnType<typeof setTimeout> | undefined;` antes de `fail` (linha 29), com `const fail = () => { clearTimeout(timer); if (!disposed) callbacks.unavailable(); };`. No 'expired-callback' e no 'timeout-callback' (56-61), chamar `clearTimeout(timer)` antes de `callbacks.expired()`. Na linha 68: `timer = setTimeout(fail, 120_000);`. O `clearTimeout(timer)` do token (50) e do cleanup (81) continua.
5) Opcional: em server/student-portal/runtime/http-v1.ts:81 e 119, trocar `origin !== 'https://aluno.escolaieda.com'` por `origin !== PORTAL_ORIGIN_V1`.
6) Validar com `npx vitest run tests/student-portal/auth/turnstile-v1.test.ts tests/student-portal/ui/auth/student-auth-v1.test.ts` (este monta StudentRiskWidgetV1) e depois `npm run verify`. Os valores não mudam, então não há impacto em CSP, configuração Cloudflare ou sitekey.

**Ganho**

Elimina a classe de falha "login quebrado por divergência de literal" entre cliente e servidor e evita callbacks duplicados após falha.

**Risco / cuidados da correção**

Muito baixo: os valores não mudam, só passam a vir de uma fonte única.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C18** — Turnstile: hostname e action escritos como literais separados no servidor e no cliente, em vez de derivar do contrato ([`server/student-portal/auth/turnstile-v1.ts:73-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/turnstile-v1.ts#L73-L74))

  Correção proposta por esse lote:

  1) Mover `TURNSTILE_ACTION_V1` para shared/student-portal-contracts/auth-v1.ts e importá-lo em turnstile-v1.ts (que pode reexportar para os testes atuais em tests/student-portal/auth/turnstile-v1.test.ts) e em turnstile-widget-v1.tsx:41 (`action: TURNSTILE_ACTION_V1`).
  2) turnstile-v1.ts:74 → `result.hostname === new URL(PORTAL_ORIGIN_V1).hostname`, com a constante calculada uma vez no módulo: `const PORTAL_HOSTNAME_V1 = new URL(PORTAL_ORIGIN_V1).hostname;`.
  3) Opcional: runtime/http-v1.ts:81 e 119 comparam com o literal 'https://aluno.escolaieda.com' e podem usar PORTAL_ORIGIN_V1.
  Validar com tests/student-portal/auth/turnstile-v1.test.ts e npm run verify.

</details>

<details><summary>Notas da verificação</summary>

Verificador: A duplicação de literais é real. O cliente usa 'student_portal_auth' (turnstile-widget-v1.tsx:41) e 'aluno.escolaieda.com' (69), e o servidor confere esses mesmos valores (turnstile-v1.ts:8 e 74), sem fonte comum, embora PORTAL_ORIGIN_V1 já exista em shared/student-portal-contracts/core-v1.ts:4. O temporizador de 120 s também continua ativo depois de fail(). Duas correções no texto do achado: (1) TURNSTILE_ACTION_V1 não é usado só no próprio arquivo; tests/student-portal/auth/turnstile-v1.test.ts:4, 14, 26 e 73 o importam do servidor, e por isso a reexportação proposta é necessária. (2) O efeito do temporizador não é só repetir callbacks. Se o 'timeout-callback' ocorrer antes de 120 s da montagem, a mensagem "A verificação terminou. Faça uma nova verificação." é trocada depois por "A verificação de segurança está indisponível.", que é uma orientação errada. Severidade baixa mantida.

</details>

---

### MAN-074 · BAIXA · redesign-v3.css.d.ts declara um export default inexistente (CSS é importado só por efeito colateral)

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/redesign-v3.css.d.ts:1-2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css.d.ts#L1-L2) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C38 |
| Outros locais | [`src/features/gradebook/import/frequency-panel-v2.css.d.ts:1-2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/frequency-panel-v2.css.d.ts#L1-L2)<br>[`src/features/student-portal-admin/shared/admin-page-v1.css.d.ts:1-2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/admin-page-v1.css.d.ts#L1-L2)<br>[`src/features/student-portal-admin/overview/student-operations-v1.css.d.ts:1-2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/student-operations-v1.css.d.ts#L1-L2) |

**Evidência**

`````ts
redesign-v3.css.d.ts:1-2
declare const styles: { readonly [key: string]: string };
export default styles;
O arquivo é importado apenas como efeito colateral (portal-pages-v3.tsx:17 `import './redesign-v3.css';`), não é CSS Module (nome sem `.module.css`), e o par do mesmo lote portal-notices-v1.css.d.ts:1-2 usa `/** CSS side-effect module ... */ export {};` — padrão seguido por student-shell-v1.css.d.ts, student-grades-v1.css.d.ts etc.
`````

**Problema**

A declaração de tipos promete `import styles from './redesign-v3.css'` com um mapa de classes, o que não existe em tempo de execução (o Vite não gera mapa para CSS comum). Um uso futuro compilaria sem erro e quebraria silenciosamente (classes `undefined`). É uma divergência entre tipo e runtime.

**Correção necessária (passo a passo, linha a linha)**

Substituir o conteúdo de src/features/student-portal/redesign/redesign-v3.css.d.ts por:
/** CSS side-effect module shared by browser builds and the server test typecheck. */
export {};
Conferir com Grep que não há `import ... from './redesign-v3.css'` com default (hoje não há). O mesmo padrão incorreto existe em src/features/gradebook/import/frequency-panel-v2.css.d.ts, src/features/student-portal-admin/shared/admin-page-v1.css.d.ts, student-avatar-v1.css.d.ts, credentials/student-credentials-v1.css.d.ts e overview/student-operations-v1.css.d.ts — verificar em cada um se o CSS é importado só por efeito colateral antes de trocar.
Validação: `npx tsc -p <tsconfig do servidor/testes> --noEmit` (o typecheck citado no comentário) e `npm run verify` no head final.

**Ganho**

Tipos fiéis ao runtime, evitando erros silenciosos de classes indefinidas.

**Risco / cuidados da correção**

Nulo se nenhum import default existir (confirmado por Grep).

<details><summary>Notas da verificação</summary>

Verificador: redesign-v3.css.d.ts:1-2 declara `export default styles` com um mapa de classes, mas o arquivo é importado só por efeito colateral (portal-pages-v3.tsx:17), não é CSS Module e não há nenhum `import x from '...css'` no repositório (Grep em src e tests). Os outros mais de 20 `.css.d.ts` do Portal e do ADM usam `export {};` (por exemplo, portal-notices-v1.css.d.ts e student-shell-v1.css.d.ts). A divergência entre tipo e runtime é real e a correção, trivial e sem risco. A ressalva de verificar os outros arquivos com default (frequency-panel-v2, admin-page-v1, student-avatar-v1, student-credentials-v1, student-operations-v1) antes de trocá-los está correta. Severidade baixa adequada.

</details>

---

### MAN-075 · BAIXA · Aviso 'Sem aula hoje' aparece duas vezes na mesma tela do Horário

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/schedule-page-v3.tsx:1069-1070`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L1069-L1070) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C38 |
| Outros locais | [`src/features/student-portal/redesign/schedule-page-v3.tsx:924`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L924)<br>[`src/features/student-portal/redesign/schedule-page-v3.tsx:1131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L1131)<br>[`tests/student-portal/ui/redesign/schedule-page-v3.test.tsx:192-207`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/redesign/schedule-page-v3.test.tsx#L192-L207) |

**Evidência**

`````tsx
schedule-page-v3.tsx:1069-1070
          {/* Today without school: why (ADM calendar). Otherwise the lesson going on now. */}
          {todayOff ? <DayOffV3 day={todayOff} today /> : null}
E, para o mesmo dia, no painel do celular (924): `{dayOff ? <DayOffV3 day={dayOff} today={isToday(weekday)} /> : null}` e na coluna do computador (1131): `{dayOff ? <DayOffV3 day={dayOff} today={isToday(day.weekday)} /> : null}`.
O teste confirma a duplicidade: tests/student-portal/ui/redesign/schedule-page-v3.test.tsx:198 `expect(screen.getAllByText('Sem aula hoje')[0]).toBeTruthy();`
`````

**Problema**

Num dia útil marcado como sem aula no calendário do ADM, `todayOff` (1049) é mostrado no topo da página (`{todayOff ? <DayOffV3 day={todayOff} today /> : null}`, 1070). O painel do dia de hoje, aberto por padrão no celular porque `shown` começa em hoje (1041), mostra o mesmo Alert 'Sem aula hoje' + 'Feriado · …' (dayPanelV3, 924). No computador (≥1140 px), o alerta do topo repete o da coluna de hoje (1131). É o alerta do painel/coluna que sustenta o horário esmaecido logo abaixo (`.pa3-schedule-off + .pa3-schedule-list { opacity: 0.6 }`, redesign-v3.css:771-774), então o do topo é a repetição. Pela regra #846, a interface deve ter só textos indispensáveis, e um aviso repetido na mesma tela não é. Com duas turmas, o painel de cada turma também traz o seu, mas cada um acompanha o horário da própria turma.

**Correção necessária (passo a passo, linha a linha)**

1. schedule-page-v3.tsx:1069-1070: remover o comentário `{/* Today without school: why (ADM calendar). Otherwise the lesson going on now. */}` e a linha `{todayOff ? <DayOffV3 day={todayOff} today /> : null}`. Manter a variável `todayOff` (1049), ainda usada em `lessonsToday` (1051). Não aplicar a alternativa de esconder o alerta do painel/coluna quando o dia é hoje: o horário de hoje perderia o esmaecimento, que depende do seletor irmão `.pa3-schedule-off + .pa3-schedule-list`.
2. Teste em tests/student-portal/ui/redesign/schedule-page-v3.test.tsx, no caso 'on a day without school says why…' (linhas 192-212). Logo depois do `render` (197), acrescentar uma checagem que impeça a duplicação de voltar (`within` já está importado na linha 2):
   expect(document.querySelector('.pa3-schedule > .pa3-schedule-off')).toBeNull();
   const todayPanel = document.querySelector<HTMLElement>('.pa3-schedule-day .pa3-day-panel:not([aria-hidden])')!;
   expect(within(todayPanel).getAllByText('Sem aula hoje')).toHaveLength(1);
   O Alert do HeroUI aplica `className` à raiz (alert.js, slots.base). Hoje o primeiro expect falha e passa depois da correção. Manter as linhas 198-199.
Validação: `npx vitest run tests/student-portal/ui/redesign/schedule-page-v3.test.tsx` e conferência visual no preview num feriado (relógio em 2026-10-12): no celular deve haver um único 'Sem aula hoje', dentro do painel de hoje e com o horário esmaecido abaixo; no computador, só na coluna de hoje.

**Ganho**

Tela mais limpa e alinhada à regra #846; menos elementos renderizados por segundo.

**Risco / cuidados da correção**

Baixo; apenas remoção de um alerta repetido.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação visível é real. No celular, `shown` começa em hoje (1041), então o painel aberto mostra o mesmo DayOffV3 do topo; no computador, a coluna de hoje repete o alerta. Três pontos precisavam de ajuste. (1) A evidência do teste (`getAllByText(...)[0]`) não prova a duplicação, porque no jsdom as colunas do computador e os painéis vizinhos também são renderizados. (2) A alternativa proposta (esconder o alerta do painel quando o dia é hoje) quebraria o esmaecimento do horário, que depende de `.pa3-schedule-off + .pa3-schedule-list` (redesign-v3.css:771-774, pedido da responsável de 01/11/2026); por isso foi retirada. (3) O teste sugerido, `screen.getByRole('list', { name: 'Aulas de segunda-feira' })`, lançaria erro: no jsdom há mais de uma lista com esse nome, a do painel e a da coluna do computador.

</details>

---

### MAN-076 · BAIXA · Rótulos 'mínimo X' do medidor e 'selo' no cabeçalho do trimestre com contraste abaixo de 4,5:1

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:2024-2035`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L2024-L2035) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C40 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.tsx:829-848`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L829-L848)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:2259-2263`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L2259-L2263) |

**Evidência**

`````css
2024 .pa-score-meter-minimum-label {
2025   position: absolute;
2026   top: calc(100% + 0.2rem);
2027   color: var(--pa-head-ink, #0f2747);
2028   font-size: 0.55rem;
2029   font-weight: 650;
...
2032   opacity: 0.6;
...
2045 .pa-score-head--brilliant .pa-score-meter-value,
2046 .pa-score-head--brilliant .pa-score-meter-minimum-label {
2047   color: #854f0b;
...
1975 .pa-status-seal {
...
1979   color: #a2620f;
1980   font-size: 0.48em;
`````

**Problema**

O texto visível "mínimo 18,0" sob o medidor (TSX 843–848) tem 0,55rem (~8,8 px) com `opacity: 0.6`. Contrastes calculados pela fórmula WCAG sobre o fundo real do cabeçalho (`--pa-head-fill`): acima do mínimo, #0c447c a 60% sobre #eaf3fc = 3,22:1; abaixo do mínimo, #791f1f a 60% sobre #fcefef = 3,44:1; Brilhante, #854f0b a 60% sobre o dourado (#fff3d6/#fde9b5/#fac775) = 2,66/2,55/2,24:1. O "selo" (1975–1984), #a2620f sobre o mesmo dourado, fica em 4,44/4,08/3,14:1. A WCAG 1.4.3 exige 4,5:1 para texto pequeno, e o próprio arquivo registra metas AA (linhas 266–267 e 282–283). O aria-label do medidor (TSX 832) atende leitores de tela, mas quem tem baixa visão lê o texto visível. Em segundo plano, #854f0b (2047 e 2259–2263) cai a 4,32:1 na parada #fac775 do gradiente.

**Correção necessária (passo a passo, linha a linha)**

1) 2027–2032. ANTES: `color: var(--pa-head-ink, #0f2747); ... opacity: 0.6;` DEPOIS: `color: var(--pa-head-soft, #475569);` e apagar `opacity: 0.6;` (linha 2032). Ficam #185fa5 sobre #eaf3fc = 5,82:1 e #a32d2d sobre #fcefef = 6,31:1, mantendo a hierarquia pelo tamanho e pela cor mais suave.
2) 2047: `color: #854f0b;` → `color: #7a4a0a;` (≥ 4,80:1 em todas as paradas douradas). Aplicar a mesma troca em 2262 (rótulo, legenda da nota e tendência do cabeçalho Brilhante).
3) 1979: `color: #a2620f;` → `color: #7a4a0a;`.
Nada muda em TSX, testes ou contratos.
Validação: medir com o seletor de contraste do DevTools ou com o axe na tela Disciplina para cada faixa (acima, abaixo e Brilhante, com o gradiente em movimento).

**Ganho**

Texto informativo legível para quem tem baixa visão (WCAG 1.4.3 AA), mantendo o visual.

**Risco / cuidados da correção**

Visual leve: o rótulo fica um pouco mais escuro. Validar com o responsável.

<details><summary>Notas da verificação</summary>

Verificador: Recalculei pela fórmula WCAG. O rótulo `mínimo X` (TSX 843–848, CSS 2024–2035, `opacity: 0.6`) dá #0c447c a 60% sobre #eaf3fc = 3,22:1 e #791f1f a 60% sobre #fcefef = 3,45:1. No Brilhante, #854f0b a 60% fica em 2,65, 2,54 e 2,24:1 sobre #fff3d6, #fde9b5 e #fac775. O 'selo' (1979, #a2620f) fica em 4,44, 4,08 e 3,14:1. #854f0b cheio cai a 4,32:1 na parada #fac775. O rótulo fica fora da trilha (`top: calc(100% + 0.2rem)`), portanto sobre `--pa-head-fill` ou sobre o gradiente dourado, como afirma o achado. O aria-label do medidor (832) não supre o texto visível para quem tem baixa visão. As cores propostas atingem o mínimo: #185fa5 sobre #eaf3fc = 5,82:1, #a32d2d sobre #fcefef = 6,31:1 e #7a4a0a ≥ 4,80:1 em todas as paradas douradas. A regra `.pa-score-head--brilliant .pa-score-meter-minimum-label` (0,2,0) continua vencendo a cor-base. Nenhum teste é afetado. Severidade baixa adequada.

</details>

---

### MAN-077 · BAIXA · Portal fixa o mínimo em 60% no navegador e o confere por heurística, contrariando o contrato de apresentação

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.tsx:63-108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L63-L108) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | C41, C39, X9 |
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

A tela fixa o mínimo em 60%: `METER_MINIMUM_PERCENT_V1 = 60` (linha 811). Com isso calcula no navegador o limiar em pontos, que aparece como "Mín. 18 · Máx. 30" sob a aba do trimestre (linhas 98-105) e como "mínimo 18,0" com o entalhe no medidor (825-847). Para não mostrar um mínimo errado, `agreesWithSixtyPercentV1` (84-88) compara cada nota com 60%, com tolerância 1e-9, e esconde o "Mín." quando o `meetsMinimum` do servidor discorda. Isso contraria docs/gradebook/CONTRACTS.md:50-52 ("Frontend #750 apenas mapeia true/false/null [...] nenhum cálculo ou política acadêmica no browser") e CONSUMER_MAP.md:43 ("sem fórmula no schema ou UI"). TERM_VALUE_V1 (69) também espelha SIMPLIFIED_TERM_MAXIMUM_MILLI_V1.

Impacto atual: nenhum valor errado é exibido. O importador cria todo ano letivo com `minimo_aprovacao = 60000` (server/gradebook/application/import/relational-import-writer.ts:623). Nenhuma tela ou função altera esse valor: a migration 0017_drop_ano_letivo_historico_v1.sql:1-2 registra isso e remove a tabela de histórico. CONTRACTS.md:44-46 proíbe editar o mínimo atual. Por isso a heurística sempre "concorda" em produção.

Risco latente: o servidor lê o mínimo do banco (academic-reader-v1.ts:367) e o schema aceita outros valores (CHECK >= 0 em migrations/gradebook-simplified/0001_current_schema.sql:207). Se o mínimo deixar de ser 60.000, a heurística só percebe a diferença quando alguma nota cai entre 60% e o mínimo real. Exemplo sintético: com mínimo 50.000, as notas 12/30 (false/false) e 24/30 (true/true) concordam, e a aba mostraria "Mín. 18" quando o limiar seria 15. A mesma heurística existe em annual-goal-v1.tsx:14-25, que tem achado próprio sobre a Meta do ano.

**Correção necessária (passo a passo, linha a linha)**

Pré-requisito: abrir uma issue [BN][CONTRATO] própria. markV1 e academicMarkSchemaV1 são contratos compartilhados, e o AGENTS.md proíbe ampliá-los dentro de outra tarefa.

1) shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts:12-20. O ramo `score` é `.strict()`. Acrescentar `minimumMilli: milli.nullable().optional()`.

2) shared/student-portal-contracts/self-v1.ts:7-13. No ramo `score`, acrescentar `minimum: z.number().finite().nonnegative().nullable().optional()`. O campo é opcional para abas com bundle antigo e para parciais.

3) src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts. Exportar uma função pura irmã:
`export function resolveStudentMarkThresholdV1({ maximumMilli, minimumApprovalMilli }) { if (maximumMilli == null || maximumMilli <= 0 || minimumApprovalMilli == null) return null; const product = BigInt(maximumMilli) * BigInt(minimumApprovalMilli); return product % annualMaximum === 0n ? Number(product / annualMaximum) : null; }`
Ela devolve null quando a divisão não é exata, para nunca arredondar o limiar (CONTRACTS.md:28). Com máximos 30.000 ou 40.000 e mínimo múltiplo de 10, o resultado é sempre exato: 60.000 dá 18.000 e 24.000; 75.000 dá 22.500.

4) server/student-portal/academic/academic-reader-v1.ts.
- `mark()` (155-172): acrescentar o parâmetro `withThreshold = false`. Quando for verdadeiro, incluir `minimumMilli: resolveStudentMarkThresholdV1({ maximumMilli, minimumApprovalMilli })`.
- Passar `true` apenas nas notas finais de trimestre e REC: chamadas das linhas 413 e 183. Não passar nas parciais (429) nem em officialAnnual (503).
- Em `academicToSelfV1`, função `convert` (251-259), acrescentar `...(value.minimumMilli !== undefined ? { minimum: value.minimumMilli === null ? null : value.minimumMilli / 1000 } : {})`.

5) UI, student-workspace-v1.tsx.
- Apagar agreesWithSixtyPercentV1 e minimumIsSixtyPercentV1 (79-93) e METER_MINIMUM_PERCENT_V1 (810-811), com seus comentários.
- Em termValueV1 (70-78), devolver também o `minimum` da primeira nota `score` do período.
- Em TermValueV1 (102-105): ANTES `const passing = (value * METER_MINIMUM_PERCENT_V1) / 100;` e `minimumIsSixtyPercentV1(subjects, period) ? 'Mín. ' + ...`. DEPOIS mostrar `'Mín. ' + number.format(minimum) + ' · '` somente quando `minimum != null`.
- Em ScoreMeterV1 (825-827): ANTES `agreesWithSixtyPercentV1(mark) ? trimesterNumber.format((mark.maximum * METER_MINIMUM_PERCENT_V1) / 100) : null`. DEPOIS `mark.minimum == null ? null : trimesterNumber.format(mark.minimum)`.
- Nas linhas 841 e 845: ANTES `left: `${METER_MINIMUM_PERCENT_V1}%``. DEPOIS `left: `${(mark.minimum! / mark.maximum) * 100}%``.

6) annual-goal-v1.tsx:14-25 fica para o achado da Meta do ano. Se for feito na mesma issue, deve usar o mesmo campo.

7) Testes.
- tests/student-portal/ui/workspace/term-value-v1.test.tsx:21-41: fixture com `minimum: 18` mostra "Mín. 18 · Máx. 30"; com `minimum: 22.5` mostra "Mín. 22,5 · Máx. 30"; sem `minimum` mostra "Máx. 30".
- Casos do medidor em tests/student-portal/ui/workspace/student-workspace-v1.test.tsx.
- tests/student-portal/academic/academic-reader-v1.test.ts com mínimo sintético 75.000: verificar `minimum: 22.5` na final do T1 e ausência do campo nas parciais.
- Teste unitário da função nova: divisão não exata devolve null.
- Se a demo deve mostrar o mínimo, atualizar shared/student-portal-contracts/fixtures-v1.ts e src/student-portal/portal-demo-app-v1.tsx.

Alternativa sem mudar contrato: retirar o "Mín." de TermValueV1 e o entalhe e a legenda do ScoreMeterV1, mantendo as cores de meetsMinimum. Exige aceite do responsável, porque "Mín. 18 · Máx. 30" foi pedido dele em 01/11/2026 (term-value-v1.test.tsx:9).

Validação: npm run verify no head final.

**Ganho**

Tira do navegador uma política acadêmica (o mínimo), cumprindo CONTRACTS.md e AGENTS ("uma regra acadêmica em um único núcleo"). O mínimo exibido passa a ser sempre o do Banco, sem informar errado quanto falta para passar, e somem duas heurísticas duplicadas e duas constantes espelhadas.

**Risco / cuidados da correção**

A mudança de contrato precisa de uma issue [BN][CONTRATO]. Abas abertas com o bundle antigo continuam usando a heurística até recarregar, o que é inofensivo porque o campo é opcional.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C39** — Meta do ano duplica no navegador o mínimo (60) e os máximos (30/30/40) do motor; hoje acerta só porque o mínimo é fixo na importação ([`src/features/student-portal/workspace/annual-goal-v1.tsx:8-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/annual-goal-v1.tsx#L8-L78))

  Correção proposta por esse lote:

  Executar agora, para cumprir a regra do núcleo único, e obrigatoriamente antes de qualquer tela ou SQL que altere `gradebook.ano_letivo.minimo_aprovacao`.
  1) Abrir uma issue [BN][CONTRATO], porque a mudança altera dois contratos compartilhados (AGENTS.md).
  2) Núcleo: em src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1.ts, exportar uma função pura `resolveSimplifiedAnnualGoalV1({ t1Milli, t2Milli, minimumApprovalMilli })` que devolve `{ state, soFarMilli, neededMilli, minimumApprovalMilli }`, com `soFarMilli = t1Milli + t2Milli` e `neededMilli = minimumApprovalMilli - soFarMilli`. O estado é 'reached' se `neededMilli <= 0`, 'beyond' se `neededMilli > SIMPLIFIED_TERM_MAXIMUM_MILLI_V1[3]` e 'reachable' nos demais casos. Testar em tests/gradebook/engine/simplified/resolve-simplified-academic-engine-v1.test.ts com os casos atuais de tests/student-portal/ui/workspace/annual-goal-v1.test.ts e mais os casos de mínimo 50 e 70 (T1 25000, T2 15000, mínimo 70000 → needed 30000).
  3) Contrato acadêmico: em shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts (academicSubjectSchemaV1, linha 28), acrescentar `annualGoal: z.object({ state: z.enum(['reached','reachable','beyond']), soFarMilli: milli, neededMilli: z.number().int(), minimumApprovalMilli: milli }).strict().optional()`. Em server/student-portal/academic/academic-reader-v1.ts, dentro de projectPreparedSourceV2, onde já existem `minimum` (l.367) e `offer.closure?.am1/am2` (l.410-417), preencher o campo só nas condições de hoje (annual-goal-v1.tsx:52-59): perfil 'regular', `result === 'in-progress'`, annualSituation do perfil ausente ou 'in-recovery', disciplina sem annualSituation/officialOutcome, am1 e am2 não nulos.
  4) Self: em shared/student-portal-contracts/self-v1.ts (subjectV1, linha 20), acrescentar o mesmo campo opcional, em pontos ou milli conforme o padrão do self. Mapeá-lo em academicToSelfV1 (academic-reader-v1.ts:246). Em server/student-portal/publication/scoped-self-v2.ts, mergePeriodSubjectsV2 (l.111-127) hoje copia só `periods`: passar a levar `annualGoal` apenas da edição cujo `period === 'T2'`, para que a meta use exatamente o T1+T2 publicado. Em orderedSubjectsV2 (l.140 em diante), descartar o campo quando a disciplina tiver officialOutcome/annualSituation.
  5) Cliente: em annual-goal-v1.tsx, apagar as linhas 14-25 e 38-78. Em student-workspace-v1.tsx:1704, ANTES `const annualGoal = active === 'T2' ? annualGoalV1(subject, profile) : null;` → DEPOIS `const annualGoal = active === 'T2' ? (subject.annualGoal ?? null) : null;`. Nas linhas 115, 118 e 164, trocar o '60' por `points(goal.minimumApprovalMilli)`. Trocar `left: 60%` (annual-goal-v1.css:133 e :199) por `style={{ left: percentOfYear(goal.minimumApprovalMilli) }}` no marcador e no rótulo da meta. Sem o campo, o card não aparece. Avaliar o mesmo tratamento para METER_MINIMUM_PERCENT_V1 (student-workspace-v1.tsx:811).
  6) Testes e dados: atualizar SYNTHETIC_SELF_V1 (shared/student-portal-contracts/fixtures-v1.ts), a demo (src/student-portal/portal-demo-app-v1.tsx) e os testes de contrato. As edições já gravadas continuam válidas porque o campo é opcional.
  7) Deploy em duas etapas: primeiro aceitar o campo, depois emiti-lo. Validar com `npm run verify` no head final e conferir no Portal que o card continua igual com mínimo 60.
- **X9** — 'Meta do ano' e a faixa 'Mín.' do Boletim adivinham no navegador o mínimo de aprovação com constantes fixas (60/30/30/40) e heurísticas, em vez de receber o mínimo oficial ([`src/features/student-portal/workspace/annual-goal-v1.tsx:8-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/annual-goal-v1.tsx#L8-L77))

  Correção proposta por esse lote:

  1) Abrir issue [BN][CONTRATO], porque o Self é contrato compartilhado. Em shared/student-portal-contracts/self-v1.ts (perfil), acrescentar o campo opcional `minimumApprovalMilli: z.number().int().positive().optional()`, com o mesmo campo no contrato interno shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts (profile).
  2) server/student-portal/academic/academic-reader-v1.ts: incluir `minimumApprovalMilli: minimum` no profile montado pelo leitor e projetá-lo em academicToSelfV1 (linhas 246-301). Não usar terms[].roundedMilli: a meta continua somando só as notas publicadas e exibidas (periods[].final).
  3) src/features/student-portal/workspace/annual-goal-v1.tsx: remover ANNUAL_MINIMUM_MILLI_V1 (14) e agreesWithAnnualMinimumV1 (16-25). annualGoalV1 recebe `profile.minimumApprovalMilli` (devolve null se ausente, compatível com servidor antigo durante o deploy) e calcula `neededMilli = profile.minimumApprovalMilli - soFarMilli` (linha 69). Acrescentar 'minimumApprovalMilli' ao Pick da assinatura (linha 50).
  4) src/features/student-portal/workspace/student-workspace-v1.tsx: remover agreesWithSixtyPercentV1/minimumIsSixtyPercentV1 (84-92) e METER_MINIMUM_PERCENT_V1 (811). O 'Mín.' passa a `maximum * minimumApprovalMilli / 100_000` com o valor do perfil e é ocultado se o campo vier ausente.
  5) TERM_VALUE_V1 (69) e TERM_MAXIMUM_MILLI_V1 podem ficar como fallback de exibição do máximo, que já vem em cada nota (`final.maximum`).
  6) Testes: em tests/student-portal/ui, cobrir o card da meta e 'Mín. 18 · Máx. 30' com minimumApprovalMilli = 60000 (mesmo resultado de hoje) e sem o campo (card oculto). Em tests/student-portal/academic, conferir que o Self carrega o mínimo do ano. Validar com `npx vitest run` desses dois arquivos.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O código existe como descrito: a constante de 60% está nas linhas 69, 84-108 e 810-847, e a heurística com tolerância 1e-9 também. Isso contraria CONTRACTS.md:50-52 e CONSUMER_MAP.md:43. Mas o impacto descrito não ocorre hoje. O mínimo de produção é sempre 60.000: o importador cria o ano com `VALUES ($1, 60000, 2)` (relational-import-writer.ts:623). A migration 0017_drop_ano_letivo_historico_v1.sql:1-2 registra que nenhuma tela ou função altera esse valor. Ela também apagou a tabela ano_letivo_historico, que o achado cita como existente. CONTRACTS.md:44-46 diz que o perfil 75.000 só testa a parametrização e não autoriza editar o mínimo. Com 60.000, "Mín. 18" está certo e agreesWithSixtyPercentV1 sempre devolve true. O risco é latente: é divergência de contrato entre cliente e servidor, não um valor errado exibido hoje. Por isso a severidade cai de média para baixa e a categoria passa a manutenção. A correção também foi ajustada. Ela inclui o schema interno `.strict()` que também precisa do campo. O limiar só é emitido quando é exato, para nunca arredondar (CONTRACTS.md:28). A Meta do ano tem achado próprio, então aqui só é citada.

</details>

---

### MAN-078 · BAIXA · Descrições lidas por leitor de tela no Banco expõem detalhes internos e duplicam o catálogo de notesSections

| Campo | Valor |
|---|---|
| Local | [`src/platform/gradebook-workspace-shell.tsx:24-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L24-L62) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C42 |
| Outros locais | [`src/platform/notes-module.ts:35-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/notes-module.ts#L35-L85)<br>[`tests/gradebook/centers-retirement-v1.test.tsx:41-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/centers-retirement-v1.test.tsx#L41-L43) |

**Evidência**

`````tsx
28:     description: 'Importe e reconheça planilhas sem persistir dados acadêmicos no navegador.',
33:     description: 'Explore as lentes oficiais de desempenho sem recalcular resultados na interface.',
39:       'Abra a fila oficial, registre decisões humanas e feche a turma institucionalmente.',
45:       'Entenda pendências atuais da fonte e as ações sugeridas, sem correção automática.',
60:     description: 'Administre com segurança o ciclo de vida dos anos letivos materializados.',
...
400:         <p className="sr-only">{surface.description}</p>

src/platform/notes-module.ts:35-85 (mesmas 7 seções com outros textos):
39:     description: 'Importar e reconhecer planilhas de notas XLSB, XLSX e XLS.',
81:     description: 'Administrar o ciclo de vida dos anos letivos do Banco de Notas.',
`````

**Problema**

Cada painel do Banco começa com um parágrafo sr-only (linha 400) que o leitor de tela anuncia ao entrar na área. Os textos são notas de implementação ('sem persistir dados acadêmicos no navegador', 'sem recalcular resultados na interface', 'anos letivos materializados', 'sem correção automática'), exatamente o tipo de detalhe interno que a regra #846 (AGENTS.md, 'Textos nas interfaces') manda manter fora das telas. O nome do painel já vem do rótulo da área.

Além disso, GRADEBOOK_WORKSPACE_SURFACES repete id/rótulo/descrição das mesmas sete seções que notes-module.ts:notesSections, com textos diferentes ('Importação' × 'Importação manual', descrições distintas). Um teste (centers-retirement-v1.test.tsx:41-43) só garante que os ids coincidem. Nenhum teste lê essas descrições (grep confirma).

**Correção necessária (passo a passo, linha a linha)**

1) gradebook-workspace-shell.tsx:24-62: remover o campo `description` de todos os itens, deixando `{ id, label }`.
2) Linha 400: apagar `<p className="sr-only">{surface.description}</p>`.
3) (Opcional, menos duplicação) Derivar ids e rótulos de notesSections: `export const GRADEBOOK_WORKSPACE_SURFACES = notesSections.map(({ id, label }) => ({ id, label: id === defaultNotesSectionId ? 'Importação' : label }))`. Isso exige tipar `id` em notes-module.ts como união literal (`as const satisfies NotesSection[]`) para manter GradebookWorkspaceSurfaceId. Se fizer, o teste centers-retirement-v1.test.tsx:41-43 vira redundante e pode ser simplificado.
4) Conferir com `grep -rn "description" src/platform/gradebook-workspace-shell.tsx` que não sobra uso.
Validação: com leitor de tela (NVDA/VoiceOver), abrir #/banco-de-notas?area=audit e conferir que só o rótulo da área é anunciado.

**Ganho**

Cumpre a regra #846, tira jargão técnico do que o leitor de tela anuncia e elimina 15 linhas de textos paralelos ao catálogo oficial de seções.

**Risco / cuidados da correção**

Muito baixo; não há teste nem consumidor desses textos.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. `<p className="sr-only">{surface.description}</p>` (gradebook-workspace-shell.tsx:400) entrega ao leitor de tela textos que são notas de implementação ('sem persistir dados acadêmicos no navegador', 'sem recalcular resultados na interface', 'anos letivos materializados', 'sem correção automática'). A regra #846 proíbe esse tipo de texto na interface. `surface.description` não tem outro consumidor, e nenhum teste lê esses textos: o único consumidor externo, centers-retirement-v1.test.tsx:41-43, compara só os ids. Esses textos são lidos na ordem de leitura, não anunciados automaticamente, mas isso não muda o achado. A duplicação com notesSections (notes-module.ts:35-85, com textos diferentes) também é real. A remoção é segura.

</details>

---

### MAN-079 · BAIXA · Com edição pendente, 'Voltar' entre áreas e a pesquisa perguntam 'Descartar edição?', mas o menu lateral e as abas de seção recusam o clique em silêncio

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. O problema continua em navigation.tsx, section-links-v1.tsx, draft-navigation-v1.ts e nas telas do Painel do Aluno, que a #1559 não toca. Mas o hook do Conselho deixa de importar allowDraftNavigationV1 e não tem mais rascunho: o passo de histórico (agora nas linhas 332-342) só chama selectClass. Tirar use-relational-council-v3.ts:212 das other_locations e do passo 3 da correção.

| Campo | Valor |
|---|---|
| Local | [`src/platform/navigation.tsx:141-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L141-L143) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | C44 |
| Outros locais | [`src/platform/navigation.tsx:141-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L141-L143)<br>[`src/platform/section-links-v1.tsx:79-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/section-links-v1.tsx#L79-L81)<br>[`src/shared/ui/history-step-v1.ts:160-164`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/history-step-v1.ts#L160-L164)<br>[`src/features/gradebook/council/use-relational-council-v3.ts:212`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/use-relational-council-v3.ts#L212)<br>[`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:709`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L709)<br>[`src/platform/gradebook-workspace-shell.tsx:270`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L270)<br>[`tests/platform-settings-and-navigation-1287.test.tsx:214-226`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-settings-and-navigation-1287.test.tsx#L214-L226) |

**Evidência**

`````tsx
draft-navigation-v1.ts:33-35
export function allowDraftNavigationV1(): boolean {
  return window.dispatchEvent(new Event(EVENT, { cancelable: true }));
}
:55 `const allowLeaving = () => allowDraftNavigationV1() || window.confirm(DISCARD_DRAFT_PROMPT_V1);` (usado só no popstate/hashchange e na pesquisa)
:136 `const prevent = (event: Event) => event.preventDefault();`
:141-152 o clique em qualquer <a href> recebe preventDefault sem aviso.
navigation.tsx:141-143 `const guardDraft = (event) => { if (!allowDraftNavigationV1()) event.preventDefault(); };`
section-links-v1.tsx:79-81 idem.
history-step-v1.ts:160-164: a recusa de um passo (apply → false) só faz history.forward().
Apply devolve false via `!allowDraftNavigationV1()` em use-relational-council-v3.ts:212, student-accounts-v1.tsx:709, policy-layout-v1.tsx:143, student-reconciliation-v1.tsx:437 e student-portal-admin-page.tsx:352.
`````

**Problema**

A mesma intenção (sair de uma área com edição não salva) recebe duas respostas diferentes.

O 'Voltar' do navegador e do celular entre endereços e o resultado da pesquisa perguntam 'Descartar edição? As alterações não salvas serão perdidas.' (draft-navigation-v1.ts:55, 61, 81 e 111; search.tsx:131-137).

O clique no menu lateral (navigation.tsx:141-143, usado na linha 249) e nas abas de seção (section-links-v1.tsx:79-81) só chama preventDefault, assim como o handler de captura de qualquer <a href> (draft-navigation-v1.ts:141-152). O operador clica e nada acontece, sem mensagem: não sabe por que a navegação falhou nem pode escolher descartar.

Os passos dentro da mesma tela (turma, período, perspectiva via useHistoryStepV1) também são recusados em silêncio (history-step-v1.ts:160-164; use-relational-council-v3.ts:212 etc.). Nesses casos o silêncio protege o rascunho, que continuaria montado com outro contexto, por isso eles ficam fora desta correção.

**Correção necessária (passo a passo, linha a linha)**

Use, no menu e nas abas, o mesmo caminho que a pesquisa já usa (search.tsx:131-137): perguntar uma vez com allowLeavingToV1 e navegar com goToHashV1.

1) src/platform/navigation.tsx:19. Importe `allowDraftNavigationV1, allowLeavingToV1` de '../shared/forms/draft-navigation-v1' e `goToHashV1` de './back-closes-overlay-v1'.

2) navigation.tsx:141-143.
ANTES:
```ts
const guardDraft = (event: MouseEvent<HTMLAnchorElement>) => {
  if (!allowDraftNavigationV1()) event.preventDefault();
};
```
DEPOIS:
```ts
const guardDraft = (event: MouseEvent<HTMLAnchorElement>) => {
  if (allowDraftNavigationV1()) return;
  event.preventDefault();
  const href = event.currentTarget.getAttribute('href');
  if (href?.startsWith('#') && allowLeavingToV1(href)) goToHashV1(href);
};
```
O handler de captura de draft-navigation-v1.ts:141-152 continua cancelando o clique nativo. allowLeavingToV1 atualiza shownHash (linha 63), então o hashchange seguinte não pergunta de novo (linha 111). A área de destino desmonta a tela antiga, e o cleanup do guard (linhas 157-163) libera o resto.

3) src/platform/section-links-v1.tsx:2 e 79-81. Mesmos imports. No onClick, troque `if (!allowDraftNavigationV1()) event.preventDefault();` por `if (allowDraftNavigationV1()) return; event.preventDefault(); if (allowLeavingToV1(item.href)) goToHashV1(item.href);`.

4) Não altere os apply de passos (use-relational-council-v3.ts:212; student-accounts-v1.tsx:709; policy-layout-v1.tsx:143; src/features/student-portal-admin/accounts/student-reconciliation-v1.tsx:437; student-portal-admin-page.tsx:352). Ali a tela continua montada com o rascunho, e confirmar trocaria o contexto sob a edição. Isso exigiria uma decisão e uma revisão de cada tela.

5) Testes:
- tests/platform-settings-and-navigation-1287.test.tsx:214-226. Acrescente `vi.spyOn(window, 'confirm').mockReturnValue(false)`. O `block` passa a ser chamado 2 vezes por clique (em guardDraft e dentro de allowLeavingToV1): ajuste `toHaveBeenCalledTimes` para 2 e 4. Acrescente o caso com confirm=true, esperando que o hash mude para '#/banco-de-notas?area=…' de Configurações.
- tests/platform-shell-isolation-v2.test.tsx:97-102. Mock de confirm=false mantém o hash. Acrescente confirm=true e espere o hash de 'Painel do Aluno'.

6) Validação: com um rascunho aberto em Painel > Configurações, clique em outra área do menu. Deve aparecer a pergunta. Cancelar mantém a tela e o rascunho; confirmar abre a área.

**Ganho**

Comportamento previsível e consistente para quem tem rascunho aberto. Acaba o 'Voltar' do celular que não responde.

**Risco / cuidados da correção**

Médio. O efeito toca vários pontos de navegação e depende de cada formulário aceitar ser desmontado após a confirmação. Por isso a recomendação é aplicar primeiro no menu/abas (navigation.tsx e section-links) e depois nos passos. É uma decisão de produto: os testes atuais codificam a recusa silenciosa.

<details><summary>Notas da verificação</summary>

Verificador: A inconsistência é real. allowLeaving pergunta em popstate/hashchange e na pesquisa (draft-navigation-v1.ts:55, 61, 81 e 111), mas o menu (navigation.tsx:141-143), as abas (section-links-v1.tsx:79-81) e o handler de captura de links (draft-navigation-v1.ts:141-152) só fazem preventDefault, sem nenhuma mensagem. A correção proposta, porém, não funciona como descrita. Se o usuário confirmar, o handler de captura no document já cancelou o clique. A flag `released`, consumida no próximo hashchange, não evita uma segunda pergunta, porque onHashChange (linha 111) chama allowLeaving de novo com o guard ainda ativo. O caminho correto já existe em src/platform/search.tsx:131-137: allowLeavingToV1(href) pergunta uma vez e atualiza shownHash, e depois goToHashV1(href) navega. Mudar os passos de histórico (apply das telas) é arriscado: a tela continua montada com o rascunho e só troca de turma ou período, então deve ficar fora desta correção. Ajustes adicionais: o caminho de student-reconciliation-v1.tsx é src/features/student-portal-admin/accounts/, e o teste 1287 conta as chamadas do listener 'ecossistema-before-navigation', contagem que dobra com a correção.

</details>

---

### MAN-080 · BAIXA · Tela de carregamento do Centro mostra jargão técnico ('shell', 'snapshot autorizado')

| Campo | Valor |
|---|---|
| Local | [`src/platform/pages.tsx:322-355`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L322-L355) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C42 |
| Outros locais | [`src/App.tsx:600`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L600) |

**Evidência**

`````tsx
334:         <Chip color="accent" variant="soft" size="sm" className="mt-5">
335:           Preparando o Centro
336:         </Chip>
337:         <h2 className="mt-4 text-2xl font-semibold tracking-[-0.04em]">
338:           Carregando dados institucionais
339:         </h2>
340:         <p className="mt-2 max-w-md text-sm leading-6 text-muted">
341:           O shell já está disponível enquanto o snapshot autorizado é preparado.
342:         </p>
`````

**Problema**

LoadingWorkspace aparece em toda abertura do Centro (App.tsx:600, enquanto loadState é 'loading'). O parágrafo da linha 341 descreve a arquitetura ('shell', 'snapshot autorizado') para a secretaria, o que a regra #846 proíbe: detalhes internos não devem aparecer na tela, e o resto do bloco já informa o estado. O chip 'Preparando o Centro' só repete o título 'Carregando dados institucionais'. Nenhum teste lê esses textos: administrative-shell-839 e platform-shell-isolation-v2 substituem o componente por mock.

**Correção necessária (passo a passo, linha a linha)**

src/platform/pages.tsx:
1) Apagar as linhas 340-342 (parágrafo técnico).
2) Apagar as linhas 334-336 (chip redundante); ajustar `mt-4` do h2 para `mt-5` se quiser manter o espaçamento.
3) Manter o h2 'Carregando dados institucionais', o Spinner e os Skeletons, além do role="status" e do aria-label.
4) Conferir que `Chip` continua importado por SessionDurationSetting (linha 136), para não deixar import órfão.
Validação: abrir o Centro com a rede limitada (DevTools › Slow 3G) e conferir que só o título e o indicador aparecem.

**Ganho**

Remove jargão técnico de uma tela vista em toda abertura, conforme a regra de textos mínimos.

**Risco / cuidados da correção**

Nenhum funcional.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. LoadingWorkspace (pages.tsx:322-355) aparece em toda abertura enquanto `loadState.status === 'loading'` (App.tsx:600). A linha 341 ('O shell já está disponível enquanto o snapshot autorizado é preparado.') é jargão interno, vetado pela regra #846, e o chip 'Preparando o Centro' (334-336) repete o título. Os testes que tocam o componente o substituem por mock (administrative-shell-839.test.tsx:16, platform-shell-isolation-v2.test.tsx:13), e os testes que leem pages.tsx (production-release.test.ts:39, ui-hardening.test.ts) não dependem desses textos. `Chip` continua usado na linha 136.

</details>

---

### MAN-081 · BAIXA · Leitor HTTP da Saúde copiado em 6 lugares; no painel de capacidade a negativa de acesso é perdida ao ocultar a aba

| Campo | Valor |
|---|---|
| Local | [`src/platform/system-health-capacity-panel-v1.tsx:66-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-capacity-panel-v1.tsx#L66-L131) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C43 |
| Outros locais | [`src/platform/system-health-on-demand-v1.tsx:34-94`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-on-demand-v1.tsx#L34-L94)<br>[`src/platform/system-health-history-panel-v1.tsx:45-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-history-panel-v1.tsx#L45-L74)<br>[`src/platform/system-health-history-panel-v1.tsx:101-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-history-panel-v1.tsx#L101-L153)<br>[`src/platform/system-health-signals-panel-v1.tsx:43-104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-signals-panel-v1.tsx#L43-L104)<br>[`src/platform/system-health-controller-v1.ts:66-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-controller-v1.ts#L66-L91)<br>[`src/platform/sidebar-health-v1.ts:36-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/sidebar-health-v1.ts#L36-L57) |

**Evidência**

`````tsx
capacity-panel:88-89 `if (response.status === 401 || response.status === 403) throw new CapacityAccessError();\n if (!response.ok) throw new Error('capacity-unavailable');` e 112-116 `const hide = () => { active.current?.abort(); active.current = null; setState(initial()); };`. Já system-health-on-demand-v1.tsx:78 faz `setState({ ...initial<T>(), error: denied.current ? 'denied' : null });`, e system-health-controller-v1.ts:77-84 cancela o corpo (`void response.body?.cancel().catch(() => undefined); throw denied;`). sidebar-health-v1.ts:36-57 repete o fetch POST '/api/platform/system-health' de controller-v1.ts:66-91 (mesmo método, corpo, credentials, cache, redirect, headers, readHealthJsonV1 e isSystemHealthSnapshotV1).
`````

**Problema**

O mesmo leitor (POST JSON com credentials same-origin, cache no-store, redirect error; healthDeadlineV1; 401/403 tratado como acesso negado; readHealthJsonV1 com limite de bytes; validação do contrato), com a mesma máquina de estados (active/denied/pagehide/relógio de 15 s), está copiado em capacity-panel:66-131, system-health-on-demand-v1.tsx:34-94, system-health-history-panel-v1.tsx:45-74 e 101-153, system-health-signals-panel-v1.tsx:43-104, system-health-controller-v1.ts:66-91 e sidebar-health-v1.ts:36-57. As cópias já divergem: (a) no painel de capacidade, hide() (linhas 112-116) faz `setState(initial())` e apaga o erro 'denied', mas `denied.current` continua true. Depois de um 401/403, basta ocultar e voltar à aba do navegador, ou disparar pagehide, para a tela mostrar 'Consulte os dados para obter uma medição.' (linha 62) com o botão 'Atualizar medição' desabilitado para sempre (`isDisabled={state.loading || denied.current}`, linha 143): uma instrução impossível de seguir. O leitor genérico (on-demand:78), o histórico (143) e as ocorrências (94) preservam o 'denied'. O caso é raro, porque onDenied → recheck (page:504) normalmente desmonta a área quando a capability foi perdida. Ele persiste quando /api/me mantém area.saude e a rota recusa por outra razão, como as verificações de origem e host de system-health-http-v1.ts:57-75. (b) Só o controller e a sidebar cancelam o corpo das respostas de erro (controller:78 e 82; sidebar:48). Capacidade (88-89), histórico (60-61), ocorrências (61-62) e leitor genérico (51-52) lançam o erro sem cancelar. O painel de capacidade (cerca de 130 linhas) repete o HealthOnDemandPanelV1 com outra chave de data (observedAt) e a mesma regra de frescor (120 s, tolerância de -5 s: capacitySampleFreshV1 em shared/portal-capacity-v1.ts:52-59 e freshMs=120_000 em on-demand:27,95-96). Qualquer correção nesse leitor precisa ser repetida em seis lugares.

**Correção necessária (passo a passo, linha a linha)**

1) Correção mínima do defeito (pode ir sozinha): src/platform/system-health-capacity-panel-v1.tsx:112-116. ANTES: `const hide = () => { active.current?.abort(); active.current = null; setState(initial()); };`. DEPOIS: `const hide = () => { active.current?.abort(); active.current = null; setState({ ...initial(), error: denied.current ? 'denied' : null }); };`, igual a on-demand:78, history:143 e signals:94. Teste em tests/observability/portal-capacity-ui-v1.test.tsx, no caso `it.each([401, 403])` (linhas 85-99): depois do 403, `await act(async () => window.dispatchEvent(new Event('pagehide')))` e conferir que 'Acesso à medição não autorizado.' continua visível e que o botão continua desabilitado.
2) Consolidação recomendada, sem arquivo novo: em src/platform/system-health-controller-v1.ts, exportar `export class HealthAccessErrorV1 extends Error {}` e `export async function postHealthV1<T>(route: string, body: unknown, bytes: number | undefined, validate: (v: unknown) => v is T, signal: AbortSignal, fetcher: typeof fetch = fetch): Promise<T> { const response = await fetcher(route, { method: 'POST', body: JSON.stringify(body), credentials: 'same-origin', cache: 'no-store', redirect: 'error', headers: { 'Content-Type': 'application/json' }, signal }); if (!response.ok) { void response.body?.cancel().catch(() => undefined); if (response.status === 401 || response.status === 403) throw new HealthAccessErrorV1(); throw new Error('health-unavailable'); } const value = await readHealthJsonV1(response, signal, bytes); if (!validate(value)) throw new Error('health-contract'); return value; }`. JSON.stringify({}) gera '{}', que o servidor exige (system-health-http-v1.ts:218-219). Usar essa função: (a) controller:66-91, dentro do healthDeadlineV1, removendo o `Symbol` da linha 14 e trocando `error === denied` (linha 96) por `error instanceof HealthAccessErrorV1`; (b) sidebar-health-v1.ts:36-57; (c) on-demand:40-59; (d) history:49-73, mantendo depois da chamada a checagem de `before` das linhas 63-68; (e) signals:50-73, mantendo a checagem de `before` das linhas 64-68.
3) src/platform/system-health-on-demand-v1.tsx: linha 5, `type Sample = { state: string; generatedAt: string };` → `type Sample = { state: string; generatedAt?: string; observedAt?: string };`. Linha 95: `const stamp = state.data?.generatedAt ?? state.data?.observedAt; const age = stamp ? now - Date.parse(stamp) : Infinity;`. Linha 106: usar `stamp!` no lugar de `state.data.generatedAt`.
4) src/platform/system-health-capacity-panel-v1.tsx: apagar CapacityAccessError, State, initial, messageFor e CapacityReader (linhas 14-20 e 56-167) e os imports que ficarem sem uso (healthDeadlineV1, readHealthJsonV1, capacitySampleFreshV1, useCallback, useEffect, useRef, useState, Button). Manter CapacityValues (22-55). Reescrever o export (168-195): `export function SystemHealthCapacityPanelV1({ onDenied }: Readonly<{ onDenied: () => void }>) { return (<HealthOnDemandPanelV1 title="Banco de dados e conexões" description="Supabase / PostgreSQL" openLabel="Ver banco e conexões" refreshLabel="Atualizar medição" route={CAPACITY_ROUTE_V1} bytes={CAPACITY_BODY_BYTES_V1} validate={isPortalCapacitySampleV1} onDenied={onDenied}>{(data) => data.state === 'ok' ? (<><CapacityValues metrics={data.metrics} /><p className="text-xs text-muted">Conexões não são alunos online e incluem esta consulta. Limites configurados não indicam vagas livres ou cotas do plano.</p></>) : null}</HealthOnDemandPanelV1>); }`. É obrigatório preservar esse aviso de interpretação. capacitySampleFreshV1 continua em shared/portal-capacity-v1.ts, porque server/student-portal/composition/capacity-v1.ts:19,26 o usa.
5) Testes em tests/observability/portal-capacity-ui-v1.test.tsx: linha 80, 'Medição desatualizada. Atualize os dados.' → 'Consulta desatualizada. Atualize para consultar os dados.'; linha 117, 'Fechar medição' → 'Fechar consulta'; linha 136, 'Medição indisponível. Nenhum valor foi estimado.' → 'Consulta indisponível. Nenhum valor foi estimado.'. Conferir tests/observability/system-health-core-v1.test.ts, que usa createHealthMonitorV1. Validar com `npx vitest run tests/observability/portal-capacity-ui-v1.test.tsx` durante o trabalho e `npm run verify` no head final.

**Ganho**

Remove cerca de 200 linhas duplicadas, corrige o estado contraditório do painel de capacidade depois de uma negativa de acesso e faz todas as leituras de saúde terem o mesmo comportamento de cancelamento, negativa e ocultação.

**Risco / cuidados da correção**

Baixo. Muda os textos de status do painel de capacidade para os do leitor genérico, e os testes que conferem textos precisam ser ajustados.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe: o mesmo bloco (POST JSON, healthDeadlineV1, 401/403 tratado como negado, readHealthJsonV1 e validação) aparece em capacity-panel:77-96, on-demand:40-59, history:49-73, signals:50-73, controller:66-91 e sidebar:36-57. A divergência (a) também existe: em capacity-panel:112-116, hide() volta o estado para initial() (error null), mas denied.current continua true. Por isso a linha 62 mostra 'Consulte os dados para obter uma medição.' enquanto a linha 143 deixa o botão desabilitado. On-demand:78, history:143 e signals:94 preservam o 'denied'. Esse estado contraditório, porém, é raro. Em toda negativa, onDenied chama recheck (page:504; platform-identity-v1.ts:155-157), e esse recheck desmonta o Workspace quando a capability foi perdida. Ele só persiste se /api/me continuar concedendo area.saude, por exemplo num 403 vindo de guardedRequestV1 (system-health-http-v1.ts:57-75: sec-fetch-site, host, x-forwarded-host). Por isso a severidade cai para baixa. Os pontos (b) e (d) são diferenças de desenho e texto, não defeitos. A correção proposta tem lacunas: (1) apaga o aviso de interpretação 'Conexões não são alunos online…' (linhas 159-162), que é um aviso operacional essencial; (2) não ajusta o teste que clica em 'Fechar medição' (portal-capacity-ui-v1.test.tsx:117), cujo rótulo passaria a ser 'Fechar consulta'; (3) não oferece a correção mínima de uma linha para o defeito real.

</details>

---

### MAN-082 · BAIXA · Textos de interface com notas de implantação e detalhes internos (regra #846)

| Campo | Valor |
|---|---|
| Local | [`src/platform/system-health-page-v1.tsx:136-173`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L136-L173) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C43 |
| Outros locais | [`src/platform/system-health-page-v1.tsx:193-200`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L193-L200)<br>[`src/platform/system-health-page-v1.tsx:294`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L294)<br>[`src/platform/system-health-page-v1.tsx:327`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L327)<br>[`src/platform/system-health-page-v1.tsx:458-474`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L458-L474)<br>[`src/platform/system-health-capacity-panel-v1.tsx:185`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-capacity-panel-v1.tsx#L185)<br>[`src/platform/system-health-providers-panel-v1.tsx:49-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-providers-panel-v1.tsx#L49-L52)<br>[`src/platform/system-health-history-panel-v1.tsx:286`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-history-panel-v1.tsx#L286)<br>[`src/platform/system-health-signals-panel-v1.tsx:244`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-signals-panel-v1.tsx#L244) |

**Evidência**

`````tsx
page:136-173 COVERAGE com `source: 'Teste funcional: não configurado', limit: 'Verificação autenticada protegida ainda pendente.'`, `source: 'Recepção e agregação implementadas'` e `limit: 'CPU, memória, tráfego e cotas da conta ainda não integrados.'`, exibidos em 458-474 sob 'Cobertura e preparação para a abertura'. page:193-195 chip fixo 'Cobertura parcial'; 198-200 'Login completo e telas no navegador ainda não verificados.'; 294 'Caminho Portal → Hyperdrive → PostgreSQL. ...'; 327 '... Ausência da estrutura não é tratada como zero.'. capacity-panel:185 'Supabase / PostgreSQL · consulta sob demanda · medições reutilizadas por até 60 segundos'. providers-panel:50-51 '... CPU, memória, tráfego e cotas da conta ainda não estão integrados.'. history:286 e signals:244 '... · 6 registros por página'.
`````

**Problema**

AGENTS.md ('Textos nas interfaces', #846) proíbe nas telas notas sobre implantação ('ainda não integrados', 'ainda pendente', 'implementadas', 'preparação para a abertura'), justificativas técnicas e detalhes internos de cálculo ou cache ('medições reutilizadas por até 60 segundos', 'Caminho Portal → Hyperdrive → PostgreSQL', 'Ausência da estrutura não é tratada como zero'). Esses textos descrevem o estado do projeto, não o estado operacional, ficam desatualizados a cada entrega e repetem-se (a nota sobre CPU/memória aparece na COVERAGE e no painel de fornecedores). O texto '6 registros por página' repete o que a paginação já mostra ('1–6 de N').

**Correção necessária (passo a passo, linha a linha)**

1) system-health-page-v1.tsx: remover a constante COVERAGE (136-173) e o bloco `<details>` 'Cobertura e preparação para a abertura' (458-474). Remover o Chip 'Cobertura parcial' (193-195) e o parágrafo das linhas 198-200. Na prop `detail` de DatabaseMetric (294), manter só 'Leitura do Portal ao banco.' ou remover o `<details>` de Metric quando não houver detalhe operacional. Na linha 327, remover a frase 'Ausência da estrutura não é tratada como zero.'.
2) system-health-capacity-panel-v1.tsx:185: `Supabase / PostgreSQL · consulta sob demanda · medições reutilizadas por até 60 segundos` → `Supabase / PostgreSQL`.
3) system-health-providers-panel-v1.tsx:49-52: remover a segunda frase ('CPU, memória, tráfego e cotas da conta ainda não estão integrados.') e manter 'Um incidente global não comprova impacto no Portal.' se o responsável considerar o aviso essencial.
4) system-health-history-panel-v1.tsx:286 → 'Últimos 30 dias'; system-health-signals-panel-v1.tsx:244 → 'Últimos 30 dias'.
5) Registrar a cobertura pendente (teste funcional autenticado, métricas de CPU/memória) em docs/observability/ ou na issue, não na tela.
Testes: Grep em tests/ não encontrou asserção desses textos. Rodar `npx vitest run tests/observability` e revisar visualmente a Saúde.

**Ganho**

Tela mais curta e só com informação operacional, conforme a regra #846, sem textos que envelhecem a cada entrega.

**Risco / cuidados da correção**

Baixo: remove apenas texto. Confirmar com o responsável se 'Um incidente global não comprova impacto no Portal.' fica como aviso essencial.

<details><summary>Notas da verificação</summary>

Verificador: Os textos estão nas linhas citadas: COVERAGE (136-173) renderizado em 458-474, o chip 'Cobertura parcial' (193-195), a nota 'ainda não verificados' (198-200), o detalhe técnico do caminho Portal → Hyperdrive → PostgreSQL (294), 'Ausência da estrutura não é tratada como zero' (327), 'medições reutilizadas por até 60 segundos' (capacity-panel:185), 'ainda não estão integrados' (providers-panel:49-52) e '6 registros por página' (history:286, signals:244). São notas de implantação, cache e cálculo vedadas pela regra #846 do AGENTS.md. A ressalva de que a entrada pública não confirma login já existe no detalhe do cartão (page:253 e 273), e o painel de ocorrências já diz que as observações não representam todos os acessos (signals:105), então a remoção não perde aviso essencial. Grep em tests/ não encontrou asserções desses textos. O status 'Cobertura parcial' do painel de resumo (review-panel:56,65) não é afetado pela correção.

</details>

---

### MAN-083 · BAIXA · CSS do Centro e do Portal importa 'tailwindcss' e 'tw-animate-css', mas nenhum dos dois está declarado no package.json (chegam só como dependências transitivas ou de peer)

| Campo | Valor |
|---|---|
| Local | [`src/styles.css:5-6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L5-L6) |
| Categoria | dependencias |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | X5 |
| Outros locais | [`src/features/student-portal/shared/styles.css:4-5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shared/styles.css#L4-L5)<br>[`package.json:38-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L38-L62)<br>[`package-lock.json:1320-1327`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package-lock.json#L1320-L1327) |

**Evidência**

`````css
src/styles.css:5-6 `@import 'tailwindcss';` e `@import 'tw-animate-css';`; src/features/student-portal/shared/styles.css:4-5 `@import 'tailwindcss' source(none);` e `@import 'tw-animate-css';`. O package.json não tem nenhum dos dois em dependencies ou devDependencies (só '@tailwindcss/vite' e '@heroui/styles'). package-lock.json:1320-1327: `"node_modules/@heroui/styles": { ... "tw-animate-css": "1.4.0"`. tailwindcss 4.3.3 entra por `node_modules/@tailwindcss/node` (lock :2615-2628) e `node_modules/@tailwindcss/vite` (lock :3199-3208). Os utilitários do tw-animate-css são usados pelo próprio CSS do HeroUI (ex.: node_modules/@heroui/styles/dist/components/alert-dialog.css:52 `@apply animate-in duration-150 ease-out fade-in-0;`), então o import é necessário.
`````

**Problema**

src/styles.css:5-6 (`@import 'tailwindcss';` e `@import 'tw-animate-css';`) e src/features/student-portal/shared/styles.css:4-5 (`@import 'tailwindcss' source(none);` e `@import 'tw-animate-css';`) importam diretamente dois pacotes que o package.json não declara. Hoje eles se resolvem por hoisting do npm:
- tailwindcss 4.3.3 vem como dependência exata de @tailwindcss/vite e @tailwindcss/node, e também é peerDependency ('>=4.0.0') de @heroui/styles, que espera que o consumidor o declare;
- tw-animate-css 1.4.0 vem como dependência exata de @heroui/styles (package-lock.json, entrada node_modules/@heroui/styles).
Os utilitários do tw-animate-css são usados pelo próprio CSS do HeroUI (por exemplo `@apply animate-in ... fade-in-0` em alert-dialog.css), então o import é necessário. Se uma atualização de @heroui/styles retirar ou mudar a versão de tw-animate-css, ou se um conflito de versões fizer o npm aninhar o pacote em vez de içá-lo para a raiz, o `@import` dos CSS do projeto quebra o build ou muda as animações dos diálogos, sem nenhuma alteração visível no package.json do projeto. O mesmo vale para tailwindcss em relação a @tailwindcss/vite.

**Correção necessária (passo a passo, linha a linha)**

1) package.json, em devDependencies, ao lado de '@tailwindcss/vite' (são insumos de build do Vite, e o bundle final não os carrega em runtime): acrescentar `"tailwindcss": "4.3.3"` e `"tw-animate-css": "1.4.0"`, exatamente as versões já resolvidas no lock, para que a árvore não mude. Como @tailwindcss/vite exige tailwindcss exatamente igual à sua versão, atualizar os dois juntos daqui em diante.
2) Rodar `npm install --package-lock-only` (ou `npm install`) e conferir com `git diff package-lock.json` que só mudaram as entradas da raiz (`packages[""].devDependencies`) e, no máximo, a flag `dev` dessas duas entradas, sem nenhuma versão diferente.
3) Nenhum arquivo .css muda.
4) Validar com `npm ci && npm run verify:build`, que compila o Centro, o Portal e a demo pública, e comparar o tamanho dos CSS gerados antes e depois: deve ser idêntico. Fechar com `npm run verify`.

**Ganho**

O build passa a depender só de pacotes declarados e com versão controlada pelo projeto; uma atualização transitiva deixa de quebrar o CSS do Centro e do Portal sem aviso.

**Risco / cuidados da correção**

Muito baixo: as versões declaradas são as mesmas já instaladas.

<details><summary>Notas da verificação</summary>

Verificador: O fato central confere. src/styles.css:5-6 e src/features/student-portal/shared/styles.css:4-5 importam 'tailwindcss' e 'tw-animate-css'. O package.json declara só '@heroui/styles' (dependencies, linha 38) e '@tailwindcss/vite' (devDependencies, linha 55). No lock, tailwindcss 4.3.3 entra por @tailwindcss/vite e @tailwindcss/node (dependência exata '4.3.3'), e tw-animate-css 1.4.0 entra por @heroui/styles (dependência exata '1.4.0'). Há uma evidência a mais que reforça o achado: @heroui/styles declara `tailwindcss` como peerDependency ('>=4.0.0'), ou seja, a própria biblioteca espera que o projeto consumidor declare o pacote. O node_modules/@heroui/styles/dist/index.css:6-7 tem os mesmos dois @import que os CSS do projeto espelham. Um erro factual do problema foi corrigido: o repositório não tem .github/dependabot.yml, então a menção a 'o npm/Dependabot não acusa' não se aplica como escrita. O npm não acusa porque a resolução por hoisting funciona enquanto as versões forem compatíveis. A severidade baixa é justa e a correção é segura.

</details>

---

### MAN-084 · BAIXA · Regras do Desempenho e do Conselho espalhadas no styles.css global, sobrepostas pelo CSS do módulo; cores de delta por barra e regra 'Legenda' nunca aplicadas

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 apaga de src/styles.css as regras council-* (antigas l.446-499, incluindo .council-kpi--danger e .council-timeline) e passa council-kpi/council-queue-card para council-v3.css (l.96-155 e 213-248). Com isso, a parte do Conselho no item 4 já está feita. As sobras do Desempenho continuam, com as linhas depois da 443 deslocadas em 55: delta l.1991-2005, regra 'Legenda' l.992-995, font-size da rosca l.970; as l.369/375 não mudam.

| Campo | Valor |
|---|---|
| Local | [`src/styles.css:2046-2060`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L2046-L2060) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | C24 |
| Outros locais | [`src/features/gradebook/performance/performance-v2.css:1044-1083`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L1044-L1083)<br>[`src/features/gradebook/performance/performance-v2.css:1339-1349`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-v2.css#L1339-L1349)<br>[`src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx:180-207`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx#L180-L207)<br>[`src/features/gradebook/council/council-v3.css:14-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/council-v3.css#L14-L52)<br>[`src/styles.css:329-510`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L329-L510)<br>[`src/styles.css:935-1050`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L935-L1050) |

**Evidência**

`````css
styles.css:2052 /* Up is blue, down is red, whatever bar it sits on. */
2053 .performance-delta[data-change='up'] { background: ...--performance-above...; color: var(--performance-above); }
2057 .performance-delta[data-change='down'] { ... --performance-below ... }
2046 .performance-delta[data-change='none'] { ... color: var(--muted); }

performance-v2.css:1044 .performance-delta--above { background: ...; color: var(--performance-above); }
performance-v2.css:1049 .performance-delta--below { ... }
performance-dashboard-widgets-v5.tsx:180 /** The change of one bar ... in the colour of the bar. */
:199  className={`performance-delta performance-delta--${bucket}`}
:200  data-change={direction}

styles.css:361-371 .performance-donut { ... width: 7.5rem; }  ×  performance-v2.css:1339 .performance-widget--panorama .performance-donut { width: 10rem; }
styles.css:373-379 .performance-donut__center strong { font-size: 1.25rem ... } × performance-v2.css:1343 (1.55rem)
styles.css:1023-1026 .performance-donut__center span { font-size: 0.65rem } × performance-v2.css:1347 (0.72rem)
`````

**Problema**

Cerca de 170 linhas de src/styles.css (329-444, 446-510, 935-1050, 2046-2109) estilizam só o Desempenho (performance-*) e o Conselho (council-*). Esses módulos já têm CSS próprio, carregado sob demanda: performance-v2.css (importado em relational-performance-page-v2.tsx:1) e council-v3.css (relational-council-page-v3.tsx:1). O mesmo componente fica com regras nos dois lugares, e o resultado depende da especificidade e da ordem de carga dos chunks, porque todas estão fora de camada. Sobras concretas: (a) DeltaV5 (performance-dashboard-widgets-v5.tsx:181-207) sempre define data-change ('up'|'down'|'none'). As regras globais `.performance-delta[data-change=…]` (styles.css:2046-2060, especificidade 0,2,0) sempre vencem `.performance-delta--above/--below` de performance-v2.css:1044-1053 (0,1,0), que nunca valem, e o comentário do TSX (linha 180, 'in the colour of the bar') contradiz o comportamento real (azul sobe, vermelho desce, comentário de styles.css:2052). A prop `bucket`, passada em widgets-v5.tsx:403-408 e 670-675, só serve para essa classe morta. (b) A rosca só é renderizada dentro de `.performance-widget--panorama` (widgets-v5.tsx:594 e 622), então a largura 7.5rem (styles.css:369), o font-size 1.25rem (375) e o font-size 0.65rem (1025) são sempre sobrepostos por performance-v2.css:1339-1349. (c) A regra `.performance-widget__header [aria-label='Legenda']` (styles.css:1047-1050) não corresponde a nenhum elemento: nenhum componente do Banco usa aria-label='Legenda', e o único do repositório (frequency-page-v3.tsx:1067) é do Portal, fora desse cabeçalho.

**Correção necessária (passo a passo, linha a linha)**

1) Cor do delta (manter a atual, azul sobe e vermelho desce): apague performance-v2.css:1044-1053 (`.performance-delta--above` e `--below`). Em performance-dashboard-widgets-v5.tsx: tire a prop `bucket` da assinatura e do tipo de DeltaV5 (184 e 189), troque a linha 199 `className={`performance-delta performance-delta--${bucket}`}` por `className="performance-delta"`, tire `bucket={bucket}` (cerca da linha 406) e `bucket={tone === 'below' ? 'below' : 'above'}` (cerca da 673), e corrija o comentário da linha 180 para 'up is blue, down is red'.
2) Apague a regra morta styles.css:1047-1050 (`.performance-widget__header [aria-label='Legenda'] {…}`).
3) Rosca: passe os valores efetivos para a regra base e apague a sobreposição. ANTES: styles.css:369 `width: 7.5rem;`, 375 `font-size: 1.25rem;`, 1025 `font-size: 0.65rem;`. DEPOIS: `width: 10rem;`, `font-size: 1.55rem;`, `font-size: 0.72rem;`, e apague performance-v2.css:1339-1349. A outra opção é apagar as três declarações globais e manter as do módulo.
4) Mova para performance-v2.css os demais blocos performance-* de styles.css (329-444, 501-510, 935-1050, 1075-1092, 2046-2109) e para council-v3.css os blocos council-* (446-499), junto de `.council-kpi` (council-v3.css:24-52). Preserve a especificidade de cada seletor; o import do CSS do módulo vem depois do styles.css, então empates passam a favorecer o módulo, como hoje.
5) Grep `performance-delta--`, `aria-label='Legenda'` e `bucket=` para confirmar que não sobra referência. Ajuste as asserções de texto de CSS em tests/gradebook/performance-ui/*.test.ts que citem trechos movidos (performance-dashboard-v5-ui.test.ts confere `.performance-lens-tabs > .tabs__list-container`, que está em styles.css:432 e passa a estar em performance-v2.css se for movido).
6) Validação: capturas do preview do ADM (Desempenho > painel com trimestre anterior, para ver deltas; Conselho > fila) em 1440px e 375px, antes e depois, sem diferença visual. Feche com `npm run verify`.

**Ganho**

Cada módulo passa a ter uma única fonte de estilo, saem declarações mortas e acaba a dependência da ordem de carga dos chunks. O CSS inicial do Centro diminui, porque essas regras só carregam com o módulo.

**Risco / cuidados da correção**

Médio-baixo. Mudar a ordem de cascata pode alterar empates de especificidade, por isso a comparação visual é necessária.

<details><summary>Notas da verificação</summary>

Verificador: O núcleo procede. DeltaV5 sempre define data-change (performance-dashboard-widgets-v5.tsx:193-200), e as regras globais `.performance-delta[data-change=…]` (styles.css:2046-2060, especificidade 0,2,0) sempre vencem `.performance-delta--above/--below` (performance-v2.css:1044-1053, 0,1,0); os dois arquivos estão fora de camada. A rosca só existe dentro de `.performance-widget--panorama` (widgets-v5.tsx:594 e 622), então os valores de 369, 375 e 1025 são sempre sobrepostos por performance-v2.css:1339-1349. Mas o item (c) e o passo 4 da correção estão errados: nenhum elemento do Desempenho tem aria-label='Legenda'. O único no repositório é do Portal (src/features/student-portal/redesign/frequency-page-v3.tsx:1067, fora de `.performance-widget__header`). A regra 1047-1050 não é acoplamento a texto, é CSS morto, e deve ser apagada em vez de trocada por classe. Também faltava indicar os dois chamadores de DeltaV5 que passam `bucket`.

</details>

---

### MAN-085 · BAIXA · Testes importam 'esbuild', que não é dependência declarada: vem só transitivamente pelo wrangler

| Campo | Valor |
|---|---|
| Local | [`tests/collector/runtime-fetch-workerd.test.ts:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/collector/runtime-fetch-workerd.test.ts#L4) |
| Categoria | dependencias |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T1, T7 |
| Outros locais | [`tests/gradebook/fixtures/reader-candidate-v1.ts:42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/fixtures/reader-candidate-v1.ts#L42)<br>[`tests/student-portal/runtime/system-health-public-entry.workerd.ts:2`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/system-health-public-entry.workerd.ts#L2)<br>[`scripts/gradebook/benchmark-workbook-workers-v1.mjs:6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/benchmark-workbook-workers-v1.mjs#L6)<br>[`scripts/gradebook/benchmark-workbook-reader-v1.mjs:6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/benchmark-workbook-reader-v1.mjs#L6) |

**Evidência**

`````ts
4 import { build } from 'esbuild';

tests/gradebook/fixtures/reader-candidate-v1.ts:42
  const { build } = createRequire(import.meta.url)('esbuild') as typeof import('esbuild');

package.json devDependencies: sem 'esbuild'. package-lock.json:6408 (node_modules/wrangler) "esbuild": "0.28.2"; vite 8 só o declara como peerDependency opcional (package-lock.json:6139,6157).
`````

**Problema**

Os testes dependem de uma dependência fantasma. Se o wrangler trocar de bundler, mudar a versão do esbuild ou o npm deixar de içá-lo para node_modules/esbuild, runtime-fetch-workerd.test.ts e o laboratório do leitor quebram sem nenhuma mudança no repositório. dependency-security.test.ts:25-29 confere que o lock e o manifest estão sincronizados, mas não pega esse caso, porque o esbuild não está no manifest.

**Correção necessária (passo a passo, linha a linha)**

1) Declare a dependência fixando a mesma versão já resolvida: em package.json, `devDependencies`, acrescente `"esbuild": "0.28.2"` em ordem alfabética.
2) Regenere o lock com `npm install --save-dev --save-exact esbuild@0.28.2`. Só a entrada raiz `packages[''].devDependencies` deve mudar, já que node_modules/esbuild 0.28.2 já existe. dependency-security.test.ts:28 exige que o lock e o manifest batam.
3) Se a opção A do achado do leitor candidato for aplicada, o único consumidor nos testes do lote passa a ser runtime-fetch-workerd.test.ts (também usado em tests/student-portal/runtime/system-health-public-entry.workerd.ts e scripts/gradebook/benchmark-*.mjs).
Para validar: `npm ci && npm test -- tests/collector/runtime-fetch-workerd.test.ts tests/dependency-security.test.ts`.

**Ganho**

Builds e testes reprodutíveis, sem depender do içamento de uma dependência transitiva.

**Risco / cuidados da correção**

Baixo. A versão é a mesma já instalada.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **T7** — esbuild é importado diretamente em testes e scripts sem estar declarado no package.json ([`tests/student-portal/runtime/system-health-public-entry.workerd.ts:1-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/system-health-public-entry.workerd.ts#L1-L20))

  Correção proposta por esse lote:

  1) package.json: em devDependencies, adicionar `"esbuild": "0.28.2"`, a mesma versão exata que o wrangler fixa. O npm reaproveita a cópia já instalada e o package-lock só ganha a declaração na raiz (`npm install -D esbuild@0.28.2 --save-exact`). Ao atualizar o wrangler, alinhar a versão do esbuild no mesmo PR.
  2) tests/student-portal/runtime/system-health-public-entry.workerd.ts:19: apagar o comentário 'esbuild is already supplied by Wrangler, with no additional test dependency.', que deixa de ser verdade.
  3) Opcional, para não sugerir uma prova inexistente: remover o objeto `headers` das linhas 77-80 (`runtime.dispatchFetch('https://admin.escolaieda.com/health-fixture')`). Manter as asserções `cookie: null, authorization: null` das linhas 94-95 e os campos de `outgoing`, que detectam credenciais adicionadas por publicEntryV1.
  4) Validar com `npm ci --ignore-scripts`, `npm run build:student-portal:bundle && npm run test:student-portal-runtime` e `npx vitest run tests/collector/runtime-fetch-workerd.test.ts`.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: o package.json (devDependencies, linhas 51-75) não declara esbuild, mas há imports diretos em tests/collector/runtime-fetch-workerd.test.ts:4, tests/student-portal/runtime/system-health-public-entry.workerd.ts, tests/gradebook/fixtures/reader-candidate-v1.ts:42, scripts/gradebook/benchmark-workbook-reader-v1.mjs:6 e benchmark-workbook-workers-v1.mjs:6. A versão 0.28.2 vem pelo wrangler (package-lock.json:6408) e é içada para node_modules/esbuild (lock:4160-4161). O vite 8 a declara só como peer opcional `^0.27.0 || ^0.28.0` (lock:6139), compatível com 0.28.2. tests/dependency-security.test.ts:25-29 compara o manifesto com o lock e não detecta dependência fantasma. A correção (declarar 0.28.2 exata e regenerar o lock) está certa e não conflita com o teste de sincronia. A severidade baixa é justa.

</details>

---

### MAN-086 · BAIXA · Harnesses de workerd rodam com compatibility_date diferente da produção, com flag de despacho divergente

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/load/local-harness-v1.ts:45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/local-harness-v1.ts#L45) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | T6 |
| Outros locais | [`tests/student-portal/frontend-foundation/harness-v1.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-foundation/harness-v1.ts#L30)<br>[`tests/student-portal/frontend-integration/harness-v1.ts:104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/harness-v1.ts#L104)<br>[`tests/student-portal/frontend-integration/harness-v1.ts:127`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/harness-v1.ts#L127)<br>[`tests/student-portal/frontend-integration/wrangler.harness.jsonc:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/wrangler.harness.jsonc#L4)<br>[`tests/student-portal/load/wrangler.harness.jsonc:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/wrangler.harness.jsonc#L4)<br>[`tests/student-portal/crypto/wrangler.proof.jsonc:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/crypto/wrangler.proof.jsonc#L4) |

**Evidência**

`````ts
tests/student-portal/load/local-harness-v1.ts:45        compatibilityDate: '2026-09-11',  (executa código do Portal; produção wrangler.student-portal.jsonc:5 "compatibility_date": "2026-09-15")
tests/student-portal/frontend-foundation/harness-v1.ts:29-30  scriptPath: 'node_modules/.cache/student-portal-edge/_worker.js', compatibilityDate: config.compatibility_date,  (config = wrangler.student-portal.jsonc → 2026-09-15; edge real wrangler.student-portal-edge.jsonc:5 → 2026-09-11)
tests/student-portal/frontend-integration/harness-v1.ts:104 (edge) e :127 (caller com functions/[[path]] do ADM) → config.compatibility_date 2026-09-15; ADM real wrangler.jsonc:4 → 2026-08-24
tests/student-portal/frontend-integration/wrangler.harness.jsonc:4, load/wrangler.harness.jsonc:4, crypto/wrangler.proof.jsonc:4 → "2026-09-11"
`````

**Problema**

As datas de compatibilidade de produção são: wrangler.student-portal.jsonc:5 = 2026-09-15 (Portal), wrangler.student-portal-edge.jsonc:5 = 2026-09-11 (edge) e wrangler.jsonc:4 = 2026-08-24 (Pages do ADM). Os harnesses fixam datas à mão ou reaproveitam a do worker errado: tests/student-portal/load/local-harness-v1.ts:45 roda o código do Portal com `compatibilityDate: '2026-09-11'`; frontend-foundation/harness-v1.ts:30 e frontend-integration/harness-v1.ts:104 rodam o edge com `config.compatibility_date` lido de wrangler.student-portal.jsonc (2026-09-15); frontend-integration/harness-v1.ts:127 roda o caller com o handler Pages do ADM também em 2026-09-15; runtime/crypto.workerd.ts:30 usa '2026-09-11' literal. Os arquivos de build também têm literais: frontend-integration/wrangler.harness.jsonc:4, load/wrangler.harness.jsonc:4, crypto/wrangler.proof.jsonc:4 e smoke/wrangler.caller.jsonc:4 = 2026-09-11. A divergência tem efeito concreto: o workerd instalado (1.20261102.1) ativa por data, em 2026-09-15, a flag `spec_compliant_dispatch_exceptions`, que muda como exceções de despacho se propagam. Em produção, ela está ligada só no Portal; nos testes, fica ligada no edge e no ADM e desligada no Portal do harness de carga. Um comportamento de erro em service binding (edge→PortalSelfEntrypoint, caller→PortalAdminEntrypoint) pode diferir entre teste e produção, e cada atualização de compatibility_date exige lembrar de vários literais espalhados.

**Correção necessária (passo a passo, linha a linha)**

1) Ler a data do wrangler de produção correspondente, como frontend-foundation/harness-v1.ts:22 já faz para o Portal:
   - frontend-foundation/harness-v1.ts:30 e frontend-integration/harness-v1.ts:104 (worker 'edge'): `const edge = JSON.parse(readFileSync('wrangler.student-portal-edge.jsonc', 'utf8'));` e `compatibilityDate: edge.compatibility_date, compatibilityFlags: edge.compatibility_flags`. Os arquivos .jsonc atuais já são JSON válido para JSON.parse, que o código usa hoje para wrangler.student-portal.jsonc.
   - frontend-integration/harness-v1.ts:127 (worker 'caller', que embute functions/ do ADM): `const adm = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'));` e `compatibilityDate: adm.compatibility_date`. Se wrangler.jsonc tiver comentários, usar o mesmo parser JSONC já empregado no repositório.
   - load/local-harness-v1.ts:45 e runtime/crypto.workerd.ts:30 (código do Portal): `compatibilityDate: JSON.parse(readFileSync('wrangler.student-portal.jsonc', 'utf8')).compatibility_date`.
2) Alinhar os literais de build: frontend-integration/wrangler.harness.jsonc:4 → "2026-08-24" (caller do ADM); load/wrangler.harness.jsonc:4 e crypto/wrangler.proof.jsonc:4 → "2026-09-15" (código do Portal); smoke/wrangler.caller.jsonc:4 conforme o worker que ele simula.
3) Para impedir nova deriva, acrescentar em tests/student-portal/runtime (já executado no verify) um caso que leia os *.harness.jsonc, wrangler.proof.jsonc e wrangler.caller.jsonc e compare a compatibility_date de cada um com a do wrangler de produção correspondente.
4) Validar: `npm run test:student-portal-runtime` e, no banco descartável, `npm run test:student-portal-postgres`. Se algum teste mudar de comportamento por causa de spec_compliant_dispatch_exceptions, investigar, porque é exatamente a diferença que hoje fica escondida.

**Ganho**

Os testes passam a rodar com o runtime que a produção usa, e uma mudança de compatibility_date passa a ter efeito imediato nos harnesses.

**Risco / cuidados da correção**

Baixo; se alguma flag mudar comportamento entre as datas, o teste vai revelar, o que é o objetivo.

<details><summary>Notas da verificação</summary>

Verificador: Procede, e há evidência mais forte que a do achado original. O binário workerd instalado (node_modules/@cloudflare/workerd-linux-64, 1.20261102.1) traz a flag `spec_compliant_dispatch_exceptions` com data de ativação 2026-09-15, dentro do intervalo divergente. Ela fica ligada no Portal de produção (2026-09-15) e desligada no edge (2026-09-11) e no ADM (2026-08-24). Os testes invertem isso: o edge e o caller do ADM rodam com 2026-09-15 (frontend-foundation/harness-v1.ts:30; frontend-integration/harness-v1.ts:104/127), e o código do Portal roda com 2026-09-11 no harness de carga (local-harness-v1.ts:45). O comportamento de exceções no despacho de service bindings, caminho exercitado edge→portal, é diferente entre teste e produção. Também faltavam locais: tests/student-portal/runtime/crypto.workerd.ts:30 ('2026-09-11') e tests/student-portal/smoke/wrangler.caller.jsonc:4.

</details>

---

### MAN-087 · BAIXA · Smoke do Portal em 'produção' usa compatibility date fixa 2026-09-11, diferente da produção (2026-09-15)

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/smoke/composition.postgres.ts:107-119`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/smoke/composition.postgres.ts#L107-L119) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X6 |
| Outros locais | [`workers/student-portal/build-edge.mjs:24-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/build-edge.mjs#L24-L27)<br>[`.github/workflows/validate-pull-request.yml:154`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/validate-pull-request.yml#L154)<br>[`tests/student-portal/runtime/admin-pages-rate-limit.workerd.ts:48-49`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/admin-pages-rate-limit.workerd.ts#L48-L49)<br>[`tests/student-portal/runtime/crypto.workerd.ts:30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/crypto.workerd.ts#L30)<br>[`wrangler.student-portal.jsonc:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal.jsonc#L5) |

**Evidência**

`````ts
tests/student-portal/smoke/composition.postgres.ts:114-119:
          name: 'portal',
          modules: true,
          script: readFileSync(join(directory, 'index.js'), 'utf8'),
          compatibilityDate: '2026-09-11',

wrangler.student-portal.jsonc:5:
  "compatibility_date": "2026-09-15",

validate-pull-request.yml:154:
  ... --compatibility-date 2026-08-24 --compatibility-flags nodejs_compat

workers/student-portal/build-edge.mjs:24-27,31:
    '--compatibility-date',
    '2026-09-11',
    '--compatibility-flags',
    'nodejs_compat',
...
const config = JSON.parse(await readFile('wrangler.student-portal-edge.jsonc', 'utf8'));
`````

**Problema**

A suíte smoke, executada no gate PostgreSQL via package.json:25, carrega o bundle do Worker do Portal com `PORTAL_ENVIRONMENT: 'production'` (linha 122), mas fixa `compatibilityDate: '2026-09-11'` (linha 118). A produção usa '2026-09-15' (wrangler.student-portal.jsonc:5). O arquivo já lê esse config na linha 107 (`workerConfig`) e usa dele só os ratelimits. Comportamentos ligados a compatibility flags dessa janela não são exercitados pelo gate que pretende reproduzir a composição de produção, e a cópia literal envelhece sem aviso quando a data do wrangler muda. Os demais harnesses do Portal já leem a data do config (foundation.workerd.ts:8/63, frontend-foundation/harness-v1.ts:22/30, monitoring-969.postgres.ts:158/167). As outras cópias citadas estão hoje alinhadas com as próprias fontes: build-edge.mjs:25 = wrangler.student-portal-edge.jsonc:5; validate-pull-request.yml:154 e admin-pages-rate-limit.workerd.ts:49/71/79/86 = wrangler.jsonc:4; crypto.workerd.ts:30 = tests/student-portal/crypto/wrangler.proof.jsonc:4. Elas são duplicação com risco futuro, não divergência atual.

**Correção necessária (passo a passo, linha a linha)**

1) tests/student-portal/smoke/composition.postgres.ts:118-119. ANTES: `compatibilityDate: '2026-09-11',` / `compatibilityFlags: ['nodejs_compat'],`. DEPOIS: `compatibilityDate: workerConfig.compatibility_date,` / `compatibilityFlags: workerConfig.compatibility_flags,`. Reaproveita o `workerConfig` já lido na linha 107, sem nova leitura. O worker 'caller' (linhas 157-158) foi empacotado a partir de tests/student-portal/smoke/wrangler.caller.jsonc (data 2026-09-11); manter assim ou ler a data desse mesmo arquivo, nunca a do Portal.
2) Opcional, para eliminar cópias que hoje estão alinhadas: em workers/student-portal/build-edge.mjs, mover a linha 31 (`const config = JSON.parse(await readFile('wrangler.student-portal-edge.jsonc', 'utf8'));`) para antes do `execFileSync` (linha 12) e trocar as linhas 25 e 27 por `config.compatibility_date` e `config.compatibility_flags.join(',')`. Em tests/student-portal/runtime/admin-pages-rate-limit.workerd.ts:49/71/79/86, ler `compatibility_date` de wrangler.jsonc com JSON.parse, que funciona porque o arquivo é JSON puro, já lido assim em deploy-cloudflare-pages.yml:183. Não é necessário mexer em validate-pull-request.yml:154.
3) Validação: com PostgreSQL local, `npx vitest run --config tests/student-portal/smoke/vitest.smoke.config.ts`, ou o job 'Portal native PostgreSQL and role isolation' no PR. Se a troca de data mudar algum comportamento, o smoke vai acusar, e é esse o objetivo.

**Ganho**

O gate passa a exercitar o Portal com a mesma data/flags de produção, e uma única fonte de verdade evita divergência silenciosa a cada atualização de runtime.

**Risco / cuidados da correção**

Baixo. Se a mudança de 09-11 para 09-15 alterar algum comportamento, o smoke vai acusar, e é justamente essa a intenção.

<details><summary>Notas da verificação</summary>

Verificador: A divergência real e atual está só em composition.postgres.ts:118 (09-11 contra 09-15 da produção). As outras cópias citadas batem hoje com as próprias fontes. Ajustei a severidade para baixa, o impacto é especulativo enquanto nenhuma flag relevante entra nessa janela. Simplifiquei a correção para reaproveitar o `workerConfig` já lido na linha 107 e corrigi a orientação do caller, que tem config própria e não deve receber a data do Portal.

</details>

---

### MAN-088 · BAIXA · READMEs de tests/student-portal/ui/accounts e ui/auth descrevem comportamento e testes que não existem mais

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/accounts/README.md:27-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/accounts/README.md#L27-L85) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T7 |
| Outros locais | [`tests/student-portal/ui/auth/README.md:11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/README.md#L11)<br>[`src/features/student-portal-admin/accounts/account-detail-v1.tsx:61-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/account-detail-v1.tsx#L61-L63)<br>[`tests/student-portal/ui-quality/manual-refresh.test.tsx:96-119`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui-quality/manual-refresh.test.tsx#L96-L119) |

**Evidência**

`````md
ui/accounts/README.md:27 'Slots opcionais birth/credentials/sessions/publication/audit/settings' — o tipo atual (src/features/student-portal-admin/accounts/account-detail-v1.tsx:61-63) é 'credentials' | 'sessions' | 'publication' | 'closing' | 'audit' | 'settings' (sem 'birth', com 'closing').
:45 'em America/Sao_Paulo' — o código usa SCHOOL_TIME_ZONE_V1 = 'America/Bahia' (shared/school-time-zone-v1.ts:7).
:83-85 'O caso de resumo excessivo inclui criar/remover 5.001 contas sintéticas…' — não há esse teste (grep 5001/5_001 em tests/student-portal sem resultado).
ui/auth/README.md:11 'Não há polling, assinatura WebSocket, releitura por foco, troca de aba, retorno da internet…' — contrariado por manual-refresh.test.tsx:96-100 (socket /api/student/live?purpose=security) e :112-119 (releitura da frequência ao voltar após 10 min) e por student-security-hidden-v1.test.ts.
`````

**Problema**

Documentação de código já alterado (C5) dentro da pasta de testes: orienta errado quem mantém os slots, o fuso e o canal de segurança, e cita evidência de teste inexistente.

**Correção necessária (passo a passo, linha a linha)**

1) ui/accounts/README.md: trocar a lista da linha 27 pela atual (credentials/sessions/publication/closing/audit/settings), 'America/Sao_Paulo' por 'fuso da escola (SCHOOL_TIME_ZONE_V1, America/Bahia)' e remover o parágrafo :83-85 (ou apontar para tests/student-portal/admin/README-read-v2.md:11, onde o limite de 5.000 está descrito).
2) ui/auth/README.md:11: reescrever para o estado atual — dados acadêmicos não são relidos automaticamente; existe apenas o canal de segurança (WebSocket purpose=security, revalidação de sessão) e a releitura da frequência após 10 min oculta; citar #1102.
3) Alternativa de menor manutenção: apagar os dois READMEs (o histórico fica nas issues #753/#749) — AGENTS manda registrar histórico em issues/PRs, não em arquivos paralelos.
Validar por leitura cruzada com os arquivos citados.

**Ganho**

Evita decisões baseadas em descrição obsoleta.

**Risco / cuidados da correção**

Nenhum (somente documentação).

<details><summary>Notas da verificação</summary>

Verificador: Conferi cada afirmação no código atual. ui/accounts/README.md:27 lista 'birth' e omite 'closing', mas o tipo AccountSlotsV1 (account-detail-v1.tsx:61-66) é 'credentials' | 'sessions' | 'publication' | 'closing' | 'audit' | 'settings'. A linha 45 cita America/Sao_Paulo, mas o código usa SCHOOL_TIME_ZONE_V1 = 'America/Bahia' (shared/school-time-zone-v1.ts:7, usado em record-origin-v1.tsx:17), e Sao_Paulo só existe como LEGACY_SCHOOL_TIME_ZONE_V1. As linhas 83-85 citam um teste de 5.001 contas que não existe (grep sem resultado). ui/auth/README.md:11 nega WebSocket e releitura por foco/aba, o que manual-refresh.test.tsx:96-119 contradiz (canal purpose=security e releitura da frequência depois de 10 min). O limite de 5.000 está descrito em admin/README-read-v2.md:11. A correção é só de documentação.

</details>

---

### MAN-089 · BAIXA · READMEs de handoff dentro de tests/ descrevem telas e props que não existem mais e contradizem os próprios testes

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/credentials/README.md:11-94`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/README.md#L11-L94) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T8 |
| Outros locais | [`tests/student-portal/ui/settings/README.md:23-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/README.md#L23-L29)<br>[`tests/student-portal/ui/overview/README.md:1-137`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/overview/README.md#L1-L137)<br>[`tests/student-portal/ui/publication/README.md:1-97`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/publication/README.md#L1-L97)<br>[`src/features/student-portal-admin/credentials/student-credentials-v1.tsx:10-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/student-credentials-v1.tsx#L10-L22) |

**Evidência**

`````md
credentials/README.md:11-14: "`StudentCredentialsV1` recebe … catálogo opcional no escopo escola … Escola exige escolher uma turma do catálogo BN existente". Porém StudentCredentialsPropsV1 (src/.../credentials/student-credentials-v1.tsx:10-22) não tem `catalog`.
:29 "Preparar PDF: `qr-batch` até100…" contra student-credentials-v1.test.ts:89 `expect(screen.queryByRole('button', { name: 'Preparar PDF' })).toBeNull();`.
:90 "AlertDialog permite Escape, Cancelar recebe foco inicial…" contra student-credentials-v1.test.ts:88 `expect(screen.queryByRole('alertdialog')).toBeNull();`.
settings/README.md:23 "Os sete campos mostram a origem recebida": settingsFixtureV1 (settings/fixtures-v1.ts:12-26) tem 13 campos.
settings/README.md:28-29 "Horário civil usa `America/Sao_Paulo`" contra student-settings-v1.test.ts:220 `timezone: 'America/Bahia'` e shared/school-time-zone-v1.ts:7.
overview/README.md e publication/README.md são relatos de QA e handoff das issues #752/#756 ("Browser Act bloqueado pela política Windows", "Delta para o integrador #757").
`````

**Problema**

São notas de entrega de setembro/2026 que viraram documentação desatualizada dentro da pasta de testes. Elas descrevem uma composição (catálogo, Preparar PDF, AlertDialog, sete campos, fuso de São Paulo) que os próprios testes afirmam não existir. Quem mantém os testes é induzido a erro, e isso fere a diretriz do AGENTS.md de manter histórico e evidências em issues, PRs e docs.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar tests/student-portal/ui/credentials/README.md, overview/README.md, publication/README.md e settings/README.md. O histórico continua nas issues #751, #752, #755 e #756 e no git.
2) Se quiser documentação local, deixar no máximo um README curto e atual por pasta, no estilo de tests/student-portal/ui/grades/README.md: o que a fixture monta, que é sintética e sem fetch.
3) Não há referências a esses arquivos em código. Confirmar com `grep -rn "ui/credentials/README\|ui/settings/README\|ui/overview/README\|ui/publication/README" .` (sem resultados esperados) e checar links em docs/.
Validação: `npm run lint` (prettier não formata .md) e revisão do diff.

**Ganho**

Remove cerca de 440 linhas de documentação obsoleta e contraditória da pasta de testes.

**Risco / cuidados da correção**

Nenhum para o código.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. credentials/README.md:11-14 descreve um 'catálogo opcional', mas StudentCredentialsPropsV1 (student-credentials-v1.tsx:10-22) não tem `catalog`. O README cita 'Preparar PDF' (29) e um AlertDialog (90), enquanto student-credentials-v1.test.ts:88-89 afirma que nenhum dos dois existe. settings/README.md:28 diz que o horário civil usa `America/Sao_Paulo`, mas o fuso oficial é `America/Bahia` (shared/school-time-zone-v1.ts:7; Sao_Paulo só aparece como valor legado na linha 9). overview/README.md:108/127 e publication/README.md:87 são relatos de QA e handoff (Browser Act bloqueado, 'Delta para o integrador #757'). Nenhum código, YAML ou JSON referencia esses quatro READMEs; só aparecem em docs/auditoria. São 439 linhas no total. Isso contraria a diretriz do AGENTS.md de manter histórico em issues e PRs. Severidade baixa adequada.

</details>

---

### MAN-090 · BAIXA · A CSP da demonstração pública está duplicada em dois arquivos e fora do teste que acompanha a hash do React Aria

| Campo | Valor |
|---|---|
| Local | [`vite.public-demo.config.ts:9-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/vite.public-demo.config.ts#L9-L17) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C05, X8, X4, X6, C46 |
| Outros locais | [`workers/public-portal-demo/index.ts:23-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/public-portal-demo/index.ts#L23-L31)<br>[`tests/frontend-security/react-aria-style-csp.test.ts:28-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/frontend-security/react-aria-style-csp.test.ts#L28-L37)<br>[`AGENTS.md:23`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/AGENTS.md#L23) |

**Evidência**

`````ts
vite.public-demo.config.ts:9-12:
const headers = {
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self'; style-src 'self' 'sha256-38RhXrc7EdReTKsOm23ZPOCUgniTUUcjky8QOOrQx6o='; ...",
workers/public-portal-demo/index.ts:23-26 repete a mesma CSP e os mesmos cabeçalhos (const securityHeaders = {...}).
O teste tests/frontend-security/react-aria-style-csp.test.ts:28-37 confere só 'public/_headers', 'server/http/security.ts', 'Portal edge' e 'Portal assets (build-edge.mjs)'. AGENTS.md:23 fala em "quatro lugares". A demo também usa React Aria (browserBoundaryV1('student') em vite.public-demo.config.ts:41).
`````

**Problema**

Ao atualizar react-aria, o teste aponta a hash nova só nos 4 lugares listados. As duas cópias da demo ficam com a hash antiga sem nenhum aviso, e a regra de estilo do React Aria passa a ser bloqueada na demo publicada (perde o touch-action dos elementos pressionáveis). As duas cópias também podem divergir entre si: o _headers emitido pelo build e o cabeçalho aplicado pelo Worker.

**Correção necessária (passo a passo, linha a linha)**

1) Criar shared/public-demo-security-headers-v1.ts com export const PUBLIC_DEMO_SECURITY_HEADERS_V1 = { 'Cache-Control': 'no-store', 'Content-Security-Policy': "..." (texto atual), 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' } as const.
2) vite.public-demo.config.ts:9-17, ANTES: const headers = { ... }; → DEPOIS: import { PUBLIC_DEMO_SECURITY_HEADERS_V1 as headers } from './shared/public-demo-security-headers-v1.ts'. As linhas 18-32 (outputHeaders) e 47 (preview.headers) continuam usando headers.
3) workers/public-portal-demo/index.ts:23-31, ANTES: const securityHeaders = { ... }; → DEPOIS: import { PUBLIC_DEMO_SECURITY_HEADERS_V1 as securityHeaders } from '../../shared/public-demo-security-headers-v1'.
4) tests/frontend-security/react-aria-style-csp.test.ts:28-37: acrescentar 'Public demo': PUBLIC_DEMO_SECURITY_HEADERS_V1['Content-Security-Policy'] ao objeto policies.
5) AGENTS.md:23: incluir o módulo compartilhado da demo na lista de lugares da CSP.
6) O módulo só é importado pela config e pelo Worker, não pelo bundle do navegador, então build/public-demo-boundary-v1.ts não é afetado. Validar com npm run typecheck, o teste de CSP e npm run build:public-demo:bundle && npm run test:public-demo-runtime.

**Ganho**

Uma única fonte para a CSP da demo, coberta pelo teste de hash: uma atualização do React Aria não quebra mais a demo em silêncio.

**Risco / cuidados da correção**

Baixo: mesmos valores, só centralizados.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X8** — CSP da demo pública duplicada em dois arquivos fora dos 'quatro lugares' e fora do teste de hash do React Aria; o _headers emitido pelo Vite é redundante ([`workers/public-portal-demo/index.ts:23-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/public-portal-demo/index.ts#L23-L31))

  Correção proposta por esse lote:

  1. Definir a política uma vez em shared/public-demo-control-v1.ts: `export const PUBLIC_DEMO_SECURITY_HEADERS_V1 = { 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; ... style-src 'self' 'sha256-...'; ...", 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Permissions-Policy': '...' } as const;`.
  2. workers/public-portal-demo/index.ts:23-31 ANTES `const securityHeaders = { ... }` → DEPOIS `import { PUBLIC_DEMO_SECURITY_HEADERS_V1 as securityHeaders } from '../../shared/public-demo-control-v1';` (o arquivo já importa desse módulo na linha 3).
  3. vite.public-demo.config.ts: :9-17 substituir o objeto pelo import da constante; apagar o plugin outputHeaders (:18-32) e sua entrada em plugins (:43); manter `preview: { ..., headers }` usando a constante.
  4. tests/frontend-security/react-aria-style-csp.test.ts:28-37 acrescentar `'Demo pública': PUBLIC_DEMO_SECURITY_HEADERS_V1['Content-Security-Policy'],` ao mapa policies e corrigir o comentário ('three' → lista atual). Atualizar a regra do AGENTS.md para citar o quinto local (constante da demo).
  Validação: `npm run build:public-demo:bundle`, `npm run test:public-demo-runtime` e o teste de CSP; abrir a demo com a ativação ligada e conferir no console que não há violação de style-src.
- **X4** — CSP da demo pública copia a hash do React Aria em dois lugares fora do teste; o _headers gerado é redundante ([`workers/public-portal-demo/index.ts:23-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/public-portal-demo/index.ts#L23-L31))

  Correção proposta por esse lote:

  1) tests/frontend-security/react-aria-style-csp.test.ts:28-37: acrescentar ao objeto `policies`:
  ```ts
  'Public demo worker': readFileSync('workers/public-portal-demo/index.ts', 'utf8')
    .match(/'Content-Security-Policy':\s*"([^"]+)"/u)?.[1] ?? '',
  ```
  2) vite.public-demo.config.ts: remover o plugin outputHeaders (18-32) e sua entrada em `plugins` (43). Manter `headers` (9-17) só para `preview.headers` (47), ou importar a política do worker em uma constante compartilhada (por exemplo, exportar `PUBLIC_DEMO_SECURITY_HEADERS_V1` de shared/public-demo-control-v1.ts e usá-la nos dois arquivos). Assim sobra uma cópia só.
  3) AGENTS.md (regra de CSP nos 4 lugares): incluir a demo pública na lista, ou dizer que ela importa a constante compartilhada.
  4) Validação: rodar só o arquivo de teste (vitest run tests/frontend-security/react-aria-style-csp.test.ts) e `npm run build` da demo; conferir que node_modules/.cache/public-portal-demo/_headers deixou de existir e que os headers da resposta do Worker continuam iguais.
- **X6** — Teste da hash CSP do React Aria não cobre as duas cópias da demo pública ([`tests/frontend-security/react-aria-style-csp.test.ts:28-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/frontend-security/react-aria-style-csp.test.ts#L28-L37))

  Correção proposta por esse lote:

  1) tests/frontend-security/react-aria-style-csp.test.ts, dentro de `policies` (depois da linha 36), acrescentar:
  ```ts
      'Public demo Worker': readFileSync('workers/public-portal-demo/index.ts', 'utf8').match(/'Content-Security-Policy':\s*"([^"]+)"/u)?.[1] ?? '',
      'Public demo assets (vite.public-demo.config.ts)': readFileSync('vite.public-demo.config.ts', 'utf8').match(/'Content-Security-Policy':\s*"([^"]+)"/u)?.[1] ?? '',
  ```
  2) Linha 13: ANTES `update the hash in the three policies below.` → DEPOIS `update the hash in every policy listed below.`
  3) AGENTS.md (seção CSP): incluir `vite.public-demo.config.ts` e `workers/public-portal-demo/index.ts` na lista de lugares.
  4) (Opcional, para enxugar) Exportar `securityHeaders` de um módulo único da demo e importá-lo no vite.public-demo.config.ts, o que reduz 2 cópias a 1.
  5) Validação: `npx vitest run tests/frontend-security/react-aria-style-csp.test.ts` verde. Trocar um caractere da hash na demo e conferir que o teste falha.
- **C46** — A CSP da demo pública repete a hash do React Aria num quinto local, fora do teste que avisa a troca da hash ([`workers/public-portal-demo/index.ts:23-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/public-portal-demo/index.ts#L23-L31))

  Correção proposta por esse lote:

  1) tests/frontend-security/react-aria-style-csp.test.ts:28-37: acrescentar ao objeto `policies`:
     `'Public demo worker': readFileSync('workers/public-portal-demo/index.ts', 'utf8').match(/'Content-Security-Policy':\s*"([^"]+)"/u)?.[1] ?? '',`
     `'Public demo build (vite)': readFileSync('vite.public-demo.config.ts', 'utf8').match(/'Content-Security-Policy':\s*"([^"]+)"/u)?.[1] ?? '',`
     Atualizar o comentário da linha 13 ("update the hash in the ... policies below").
  2) Opcional, para tirar a duplicação: exportar `PUBLIC_DEMO_SECURITY_HEADERS_V1` de shared/public-demo-control-v1.ts (que o worker já importa) e usá-lo em index.ts:23-31 e em vite.public-demo.config.ts:9-17. Nesse caso, o teste lê a constante importada.
  3) AGENTS.md: mencionar a demo na regra de CSP (requer o fluxo normal de alteração do AGENTS).
  Validação: `npx vitest run tests/frontend-security/react-aria-style-csp.test.ts` e `npm run test:public-demo-runtime`.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Conferido: a mesma CSP, com a hash do React Aria, está em vite.public-demo.config.ts:9-17 (usada no _headers emitido, linhas 18-32, e no preview, linha 47) e em workers/public-portal-demo/index.ts:23-31 (aplicada pelo Worker em secured()). O teste tests/frontend-security/react-aria-style-csp.test.ts:28-37 só confere os quatro lugares do AGENTS.md:23, e o comentário dele ainda fala em 'three policies'. Grep pela hash encontra exatamente esses seis arquivos. A demo usa a UI do aluno (browserBoundaryV1('student')), então uma atualização do react-aria deixaria as duas cópias com a hash antiga sem nenhum aviso. Centralizar os cabeçalhos é viável: o Worker já importa de ../../shared/ (index.ts:3-7), a config da demo já importa .ts com extensão, e tsconfig.public-demo.json inclui transitivamente os módulos importados. A correção é correta e de baixo risco. Como alternativa ainda menor, sem módulo novo, bastaria ler as duas strings no teste por regex, como já se faz com o Portal edge.

</details>

---

### MAN-091 · BAIXA · NOTAS_MAX_WORKBOOK_BYTES é interpretado de dois jeitos: a prévia valida, o coordenador não

| Campo | Valor |
|---|---|
| Local | [`workers/notas-onedrive-sync/index.ts:219-224`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L219-L224) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C45, C12 |
| Outros locais | [`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:199`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L199)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:692`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L692)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:1198`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L1198)<br>[`wrangler.notas-onedrive-sync.jsonc:42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.notas-onedrive-sync.jsonc#L42) |

**Evidência**

`````ts
index.ts:102: const DEFAULT_MAX_WORKBOOK_BYTES = 8 * 1024 * 1024;
index.ts:219-224:
  const configured = Number(env.NOTAS_MAX_WORKBOOK_BYTES);
  return Number.isSafeInteger(configured) && configured > 0 ? configured : DEFAULT_MAX_WORKBOOK_BYTES;
server/gradebook/onedrive-sync/sync-coordinator-v1.ts:199: const DEFAULT_MAX_BYTES = 8 * 1024 * 1024;
sync-coordinator-v1.ts:692 e 1198: const maxBytes = Number(this.env.NOTAS_MAX_WORKBOOK_BYTES) || DEFAULT_MAX_BYTES;
sync-coordinator-v1.ts:1200-1201: if (file.size > maxBytes) { this.saveFile({ ... lastOutcome: 'too-large', code 'FILE-TOO-LARGE' ...
`````

**Problema**

O mesmo limite de tamanho de planilha é lido em três pontos, com duas regras e duas constantes padrão iguais (index.ts:102 e server/gradebook/onedrive-sync/sync-coordinator-v1.ts:199). A prévia do painel (index.ts:219-224, usada na linha 255) aceita apenas inteiro seguro positivo e, fora disso, usa 8 MB. O coordenador, que faz as leituras reais (sync-coordinator-v1.ts:692 e 1198), usa `Number(this.env.NOTAS_MAX_WORKBOOK_BYTES) || DEFAULT_MAX_BYTES`, que aceita qualquer número diferente de zero. Com um valor negativo ("-1") ou fracionário ("0.5"), o coordenador marcaria todas as planilhas como 'too-large'/FILE-TOO-LARGE já na listagem (linhas 1200-1201). Enquanto isso, a prévia mostraria o limite padrão de 8 MB e diria que a planilha de amostra está pronta. Com valores como "abc", "0" ou "1e3" os dois lados coincidem. Hoje o valor configurado é "8388608" (wrangler.notas-onedrive-sync.jsonc:42), então não há defeito ativo, mas a divergência é uma armadilha para a próxima mudança de configuração.

**Correção necessária (passo a passo, linha a linha)**

1) server/gradebook/onedrive-sync/sync-coordinator-v1.ts:199: mantenha a constante e exporte a regra única logo abaixo:
   const DEFAULT_MAX_BYTES = 8 * 1024 * 1024;
   export function maxWorkbookBytesV1(configured: string | undefined): number {
     const value = Number(configured);
     return Number.isSafeInteger(value) && value > 0 ? value : DEFAULT_MAX_BYTES;
   }
2) sync-coordinator-v1.ts:692 e :1198:
   ANTES:  const maxBytes = Number(this.env.NOTAS_MAX_WORKBOOK_BYTES) || DEFAULT_MAX_BYTES;
   DEPOIS: const maxBytes = maxWorkbookBytesV1(this.env.NOTAS_MAX_WORKBOOK_BYTES);
3) workers/notas-onedrive-sync/index.ts: remova a constante DEFAULT_MAX_WORKBOOK_BYTES (linha 102) e a função local maxWorkbookBytesV1 (linhas 219-224). Acrescente maxWorkbookBytesV1 ao import de valores já existente de '../../server/gradebook/onedrive-sync/sync-coordinator-v1' (linhas 36-41). Na linha 255:
   ANTES:  graphDownloadWorkbookV1(env, driveId, sample.id, maxWorkbookBytesV1(env))
   DEPOIS: graphDownloadWorkbookV1(env, driveId, sample.id, maxWorkbookBytesV1(env.NOTAS_MAX_WORKBOOK_BYTES))
   NOTAS_MAX_WORKBOOK_BYTES já está tipado em SyncCoordinatorEnvV1 (sync-coordinator-v1.ts:152). O Grep confirma que não há outras referências a DEFAULT_MAX_WORKBOOK_BYTES nem a NOTAS_MAX_WORKBOOK_BYTES além dessas e do wrangler.
4) Teste: em tests/gradebook/onedrive-sync/notas-sync-worker-v1.test.ts, que já importa sync-coordinator-v1, acrescente um caso: maxWorkbookBytesV1('8388608') → 8388608; '1e3' → 1000; '-1', '0', '0.5', 'abc' e undefined → 8388608.
5) Validação: npm run typecheck (inclui tsconfig.notas-onedrive-sync.json) e npx vitest run tests/gradebook/onedrive-sync/notas-sync-worker-v1.test.ts. Com a configuração atual o comportamento em produção é idêntico.

**Ganho**

Uma única regra para o limite de tamanho; a prévia do painel passa a refletir exatamente o comportamento do coordenador, e duas constantes duplicadas deixam de existir.

**Risco / cuidados da correção**

Baixo: com a configuração atual o resultado é idêntico.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C12** — Limite de tamanho de planilha duplicado e interpretado de formas diferentes pelo coordenador e pelo Worker ([`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:199`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L199))

  Correção proposta por esse lote:

  1) Criar uma única função, por exemplo em server/gradebook/onedrive-sync/sync-rules-v1.ts (função pura, sem relógio nem Graph):
  ```ts
  export const DEFAULT_MAX_WORKBOOK_BYTES_V1 = 8 * 1024 * 1024;
  export function maxWorkbookBytesV1(value: string | undefined): number {
    const n = Number(value);
    return Number.isSafeInteger(n) && n > 0 ? n : DEFAULT_MAX_WORKBOOK_BYTES_V1;
  }
  ```
  2) sync-coordinator-v1.ts: remover :199 e trocar :692 e :1198 por `const maxBytes = maxWorkbookBytesV1(this.env.NOTAS_MAX_WORKBOOK_BYTES);`, acrescentando o import de './sync-rules-v1'.
  3) workers/notas-onedrive-sync/index.ts: remover :102 e a função local :219-224, e em :255 usar `maxWorkbookBytesV1(env.NOTAS_MAX_WORKBOOK_BYTES)` importada de '../../server/gradebook/onedrive-sync/sync-rules-v1'. Conferir com `grep -rn "MAX_WORKBOOK_BYTES\|DEFAULT_MAX_BYTES"` que não sobrou outro uso.
  4) Teste curto em tests/gradebook/onedrive-sync/sync-rules-v1.test.ts: '8388608' → 8388608; '-1', '0.5', 'abc' e undefined → 8388608.
  Validar com `npx vitest run tests/gradebook/onedrive-sync/sync-rules-v1.test.ts` e `tsc`. Não há mudança de contrato nem de configuração (o valor em wrangler.notas-onedrive-sync.jsonc:42 continua igual).

</details>

<details><summary>Notas da verificação</summary>

Verificador: A divergência existe. index.ts:219-224 só aceita inteiro seguro positivo, enquanto sync-coordinator-v1.ts:692 e 1198 usam `Number(...) || DEFAULT_MAX_BYTES`, e as constantes padrão estão repetidas (index.ts:102 e sync-coordinator-v1.ts:199). O valor configurado hoje é "8388608" (wrangler.notas-onedrive-sync.jsonc:42), então não há defeito ativo. Um dos exemplos está errado: "1e3" vira 1000, que é inteiro seguro positivo, e os dois lados aceitam igualmente. A divergência real aparece com valores negativos ("-1"), não inteiros ("0.5", "1.5") ou acima de Number.MAX_SAFE_INTEGER. A correção também pode ser mais simples: index.ts já importa valores de sync-coordinator-v1 (linhas 36-41), enquanto o import de sync-rules-v1 (linhas 42-45) é só de tipos. Exportar a função do próprio coordenador evita um novo import de valor e mantém sync-rules-v1 só com regras de estado.

</details>

---

### MAN-092 · BAIXA · O authoritySchema do worker da demo duplica à mão o tipo compartilhado PublicDemoAuthorityV1

| Campo | Valor |
|---|---|
| Local | [`workers/public-portal-demo/index.ts:14-22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/public-portal-demo/index.ts#L14-L22) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C46 |
| Outros locais | [`shared/public-demo-control-v1.ts:12-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/public-demo-control-v1.ts#L12-L18)<br>[`server/platform/public-demo-http-v1.ts:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/public-demo-http-v1.ts#L52) |

**Evidência**

`````ts
public-portal-demo/index.ts:14-22: `const authoritySchema = z.object({ actorId: z.uuid(), tenantId: z.uuid(), requestId: z.uuid(), authenticatedAt: z.iso.datetime({ offset: true }), capability: z.enum(['platform.settings.read', 'platform.settings.write']) }).strict();`
shared/public-demo-control-v1.ts:12-18: `export type PublicDemoAuthorityV1 = { actorId: string; tenantId: string; requestId: string; authenticatedAt: string; capability: 'platform.settings.read' | 'platform.settings.write'; };`
O ADM monta esse objeto em server/platform/public-demo-http-v1.ts:52 tipado só pelo type.
`````

**Problema**

O mesmo contrato existe em duas formas independentes: um type TypeScript usado pelo ADM e um schema zod `.strict()` usado pelo worker. Se o ADM acrescentar ou renomear um campo (por exemplo, uma nova capability), o type compila, mas o worker rejeita com 'forbidden' e o controle da demo para de funcionar sem erro de tipo. O arquivo shared já usa zod para os outros dois contratos (publicDemoStateSchemaV1, publicDemoChangeSchemaV1), e esse ficou de fora.

**Correção necessária (passo a passo, linha a linha)**

1) shared/public-demo-control-v1.ts:12-18. ANTES: `export type PublicDemoAuthorityV1 = { ... };` DEPOIS:
   `export const publicDemoAuthoritySchemaV1 = z.object({ actorId: z.uuid(), tenantId: z.uuid(), requestId: z.uuid(), authenticatedAt: z.iso.datetime({ offset: true }), capability: z.enum(['platform.settings.read', 'platform.settings.write']) }).strict();`
   `export type PublicDemoAuthorityV1 = z.infer<typeof publicDemoAuthoritySchemaV1>;`
2) workers/public-portal-demo/index.ts:14-22: remover authoritySchema e importar `publicDemoAuthoritySchemaV1` junto com os outros imports das linhas 3-7. Na linha 87, usar `publicDemoAuthoritySchemaV1.safeParse(authority)`. O import de `z` (linha 2) deixa de ser necessário no worker.
3) Se possível, validar com o mesmo schema em server/platform/public-demo-http-v1.ts antes da chamada, para falhar cedo no ADM.
Validação: `npm run typecheck` e `npm run test:public-demo-runtime` (o teste 'exposes only private authenticated control and enforces capability, tenant, freshness and CAS' continua valendo).

**Ganho**

Uma única fonte para o contrato de autoridade da demo: uma divergência entre ADM e worker vira erro de compilação, não um 'forbidden' em produção.

**Risco / cuidados da correção**

Muito baixo: mesma validação, só muda de lugar.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. shared/public-demo-control-v1.ts:12-18 declara PublicDemoAuthorityV1 como type manual, enquanto workers/public-portal-demo/index.ts:14-22 mantém um schema zod `.strict()` independente com os mesmos campos, usado em DemoControl.authorize (linha 87). O ADM monta o objeto só pelo type (server/platform/public-demo-http-v1.ts:48-54). Os outros dois contratos do mesmo arquivo já seguem o padrão schema + z.infer (linhas 5-11), e o arquivo já importa zod. Se um campo for acrescentado ou renomeado no ADM, o type compila e o worker responde 'forbidden' em produção. A correção proposta (exportar publicDemoAuthoritySchemaV1 e inferir o type) mantém a mesma validação. O `z` do worker só é usado no authoritySchema (grep confirma), então o import da linha 2 pode sair. Não é contrato [BN], então não exige issue de contrato do Banco. O ganho é pequeno e real, e a severidade baixa está correta.

</details>

---

### MAN-093 · BAIXA · O README do runtime do Portal afirma estados que o código contradiz (cron sem agenda, rotas indisponíveis, CPU de 1000 ms, nenhuma conta)

| Campo | Valor |
|---|---|
| Local | [`workers/student-portal/README.md:3-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/README.md#L3-L57) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C46 |
| Outros locais | [`wrangler.student-portal.jsonc:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal.jsonc#L10)<br>[`wrangler.student-portal.jsonc:46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal.jsonc#L46)<br>[`wrangler.student-portal.jsonc:72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal.jsonc#L72)<br>[`server/student-portal/composition/scheduled-v1.ts:8-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/scheduled-v1.ts#L8-L31)<br>[`workers/student-portal/edge/[[path]].ts:82-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/edge/%5B%5Bpath%5D%5D.ts#L82-L88) |

**Evidência**

`````md
README.md:3: "Defaults escolares inicializados explicitamente, acesso desligado e calendário vazio; nenhuma conta criada." Mas wrangler.student-portal.jsonc:46 tem PORTAL_SERVING_ENABLED "true" e o snapshot do banco mostra contas em student_portal.account.
README.md:5: "Cron1/min tem até5 reconciliações,1 materialização e100 expurgos por família." Mas o cron é "2-59/5" (wrangler.student-portal.jsonc:72), só como reserva do notas-onedrive-sync (index.ts:202-209), e scheduled-v1.ts:18-19 diz "Retention is the only scheduled work", a cada 10 min (scheduled-v1.ts:8 e 31).
README.md:37: "O workflow `deploy-student-portal.yml` contém neste estágio somente o gate SQL nativo". O workflow tem também gradebook-postgres e runtime-proof (deploy-student-portal.yml:105-176).
README.md:49: "CPU limitada inicialmente a1000ms por invocação". O config tem `"limits": { "cpu_ms": 10000 }` (wrangler.student-portal.jsonc:10).
README.md:53: "O artefato avançado _worker.js encaminha a requisição original somente para PortalSelfEntrypoint". O edge serve a página e a 'Página não encontrada' a partir de ASSETS (edge/[[path]].ts:82-88), e os assets vêm direto do Pages (build-edge.mjs:40-43).
README.md:57: "As rotas de negócio continuam indisponíveis nesta fundação. ... Cron continua sem agenda e sem efeitos."
`````

**Problema**

O README fica ao lado do código dos entrypoints e é o primeiro texto que um agente ou mantenedor lê sobre o runtime. As seções "Runtime Portal" (linhas 3-7) e "Provisionamento real... (incremento atual)" (47-59) se apresentam como estado atual, mas descrevem a fundação de setembro. Quem confiar nelas vai concluir que o cron não tem efeito, que o limite de CPU é 1000 ms ou que o edge só encaminha, e pode tomar decisões erradas sobre o agendador, a capacidade e o roteamento de assets. As partes históricas já estão nas issues #705/#715 e no git.

**Correção necessária (passo a passo, linha a linha)**

1) README.md:3-7: trocar por um resumo curto do estado atual. Entrypoints: PortalSelfEntrypoint (edge), PortalAdminEntrypoint (ADM e sync), PortalSchedulerEntrypoint (minuto pedido pelo notas-onedrive-sync) e cron 2-59/5 de reserva (index.ts:174-210). Limite de CPU 10000 ms. Rate limits conforme wrangler.student-portal.jsonc. Retenção a cada 10 min e poda à meia-noite da escola (scheduled-v1.ts).
2) README.md:37, 49, 53 e 57: remover as frases desatualizadas ou corrigi-las. Exemplos: linha 49, ANTES "CPU limitada inicialmente a1000ms por invocação", DEPOIS "CPU limitada a 10000 ms (wrangler.student-portal.jsonc)". Linha 57, remover "As rotas de negócio continuam indisponíveis nesta fundação" e "Cron continua sem agenda e sem efeitos". Linha 53, descrever que o edge serve / e /access de ASSETS e encaminha /healthz, o diagnóstico e /api/student/* ao PortalSelfEntrypoint, e que /assets/* vem direto do Pages.
3) Mover as seções puramente históricas (9-45 e 61-69) para a issue #705 ou apagá-las, mantendo no máximo um link.
Validação: revisar cada afirmação restante contra wrangler.student-portal.jsonc, index.ts e edge/[[path]].ts.

**Ganho**

A documentação de referência deixa de contradizer o comportamento do agendador, a capacidade e o roteamento, o que reduz decisões erradas de manutenção.

**Risco / cuidados da correção**

Nenhum risco funcional. Só documentação.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. O README tem afirmações apresentadas como estado atual que o código contradiz: linha 5 ("Cron1/min ... até5 reconciliações") contra o cron '2-59/5' só de reserva (wrangler.student-portal.jsonc:74, não :72 como citado na evidência; index.ts:201-210); linha 49 ("CPU limitada inicialmente a1000ms") contra `"limits": { "cpu_ms": 10000 }` (wrangler.student-portal.jsonc:10, herdado pelo env de produção); linha 53 (o _worker.js "encaminha a requisição original somente para PortalSelfEntrypoint") contra edge/[[path]].ts:82-88, que serve a página e a 404 a partir de ASSETS, com /assets/* vindo direto do Pages (build-edge.mjs:40-43); linha 57 ("As rotas de negócio continuam indisponíveis... Cron continua sem agenda e sem efeitos") contra o comportamento real; linha 37, sobre o workflow, contra os jobs gradebook-postgres/runtime-proof (deploy-student-portal.yml:105-176). Só as linhas 9-19 estão marcadas como registro histórico (linha 11). As seções 3-7 e 47-59 ("incremento atual") se apresentam como atuais. A correção é só documentação, sem risco, e evita decisões erradas sobre agendador, capacidade e roteamento. A severidade baixa é adequada. A única imprecisão é o número de linha do cron na evidência (74), que não muda o achado nem a correção.

</details>

---

### MAN-094 · BAIXA · build-edge.mjs fixa a data e as flags de compatibilidade do edge, duplicando o wrangler.student-portal-edge.jsonc, e os testes executam o edge com a data do Worker principal

| Campo | Valor |
|---|---|
| Local | [`workers/student-portal/build-edge.mjs:12-34`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/build-edge.mjs#L12-L34) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C46 |
| Outros locais | [`wrangler.student-portal-edge.jsonc:5-6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal-edge.jsonc#L5-L6)<br>[`tests/student-portal/frontend-foundation/harness-v1.ts:22-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-foundation/harness-v1.ts#L22-L31)<br>[`wrangler.student-portal.jsonc:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal.jsonc#L5) |

**Evidência**

`````js
build-edge.mjs:24-27: `'--compatibility-date', '2026-09-11', '--compatibility-flags', 'nodejs_compat',`
build-edge.mjs:31: `const config = JSON.parse(await readFile('wrangler.student-portal-edge.jsonc', 'utf8'));` (lido só depois do build e copiado como wrangler.jsonc do deploy, linhas 33-34)
wrangler.student-portal-edge.jsonc:5-6: `"compatibility_date": "2026-09-11", "compatibility_flags": ["nodejs_compat"]`
tests/student-portal/frontend-foundation/harness-v1.ts:22 e 30-31 executam o bundle do edge com `config.compatibility_date` de wrangler.student-portal.jsonc, que é "2026-09-15" (wrangler.student-portal.jsonc:5).
`````

**Problema**

A data e as flags de compatibilidade do edge estão em dois lugares que precisam mudar juntos. Um é o argumento do `wrangler pages functions build` (build-edge.mjs:24-27: `'--compatibility-date', '2026-09-11', '--compatibility-flags', 'nodejs_compat'`), que define como o bundle é empacotado, inclusive os polyfills de nodejs_compat. O outro é o wrangler.jsonc publicado (wrangler.student-portal-edge.jsonc:5-6, lido em build-edge.mjs:31 e copiado nas linhas 33-34), que define o runtime do Pages em produção. Se alguém atualizar só o .jsonc, o bundle sai empacotado para a data antiga e roda na nova, sem aviso. Além disso, todos os testes workerd que executam o bundle do edge (`node_modules/.cache/student-portal-edge/_worker.js`) usam `config.compatibility_date`/`compatibility_flags` de wrangler.student-portal.jsonc, cuja data é "2026-09-15" (linha 5), e não a data de produção do edge (2026-09-11). Isso acontece em tests/student-portal/frontend-foundation/harness-v1.ts:22 e 29-31, tests/student-portal/frontend-integration/harness-v1.ts:43 e 103-105, e tests/student-portal/runtime/foundation.workerd.ts:8 e 62-64. Uma diferença de comportamento entre as duas datas passaria pelos testes e só apareceria em produção. Hoje os valores efetivos do build coincidem com os do .jsonc.

**Correção necessária (passo a passo, linha a linha)**

1) workers/student-portal/build-edge.mjs: mover `const config = JSON.parse(await readFile('wrangler.student-portal-edge.jsonc', 'utf8'));` (linha 31) para antes do `execFileSync` (linha 12) e trocar as linhas 24-27. ANTES:
```js
'--compatibility-date',
'2026-09-11',
'--compatibility-flags',
'nodejs_compat',
```
DEPOIS:
```js
'--compatibility-date',
config.compatibility_date,
...config.compatibility_flags.flatMap((flag) => ['--compatibility-flags', flag]),
```
O `delete config.$schema` e a escrita do wrangler.jsonc (33-34) continuam depois do build, sem mudança.
2) Testes que executam o bundle do edge: ler também `const edgeConfig = JSON.parse(readFileSync('wrangler.student-portal-edge.jsonc', 'utf8'));` e usar `compatibilityDate: edgeConfig.compatibility_date, compatibilityFlags: edgeConfig.compatibility_flags` só nos workers do edge:
- tests/student-portal/frontend-foundation/harness-v1.ts:29-31 (workers 'edge' e 'preview');
- tests/student-portal/frontend-integration/harness-v1.ts:103-105 (worker 'edge');
- tests/student-portal/runtime/foundation.workerd.ts:62-64 (worker que carrega `student-portal-edge/_worker.js`; conferir também os demais workers do edge no mesmo arquivo, linhas 48-104).
Os workers 'portal' e 'caller' continuam com wrangler.student-portal.jsonc.
3) Opcional: em tests/student-portal/runtime/edge-static-assets-v1.test.ts, impedir que a data volte a ser literal: `expect(build).not.toMatch(/'--compatibility-date',\s*'\d{4}-/u)`.
Validação: `npm run build:student-portal:bundle` (o comando do wrangler deve mostrar a mesma data e as mesmas flags) e `npm run test:student-portal-runtime`, depois `npm run verify`/CI no head final. Risco muito baixo: os valores efetivos de hoje são idênticos (2026-09-11 / nodejs_compat).

**Ganho**

Uma única fonte para a data e as flags do edge, e testes rodando com o mesmo runtime da produção.

**Risco / cuidados da correção**

Muito baixo: o valor resultante hoje é idêntico (2026-09-11 / nodejs_compat).

<details><summary>Notas da verificação</summary>

Verificador: O problema é real: build-edge.mjs:24-27 fixa '2026-09-11' e 'nodejs_compat', valores que duplicam wrangler.student-portal-edge.jsonc:5-6, e o config só é lido depois do build (linha 31). Os testes executam o bundle do edge com a data do Worker principal, 2026-09-15 (wrangler.student-portal.jsonc:5). A correção, porém, está incompleta: além de tests/student-portal/frontend-foundation/harness-v1.ts:29-31, o edge também roda com a data errada em tests/student-portal/runtime/foundation.workerd.ts:62-64 e em tests/student-portal/frontend-integration/harness-v1.ts:103-105. O harness de frontend-integration foi citado só de forma genérica, e foundation.workerd.ts não foi citado. Precisão adicional: quem define o runtime em produção é o wrangler.jsonc copiado (build-edge.mjs:33-34, usado em deploy-cloudflare-pages.yml:269); a data literal afeta só o empacotamento do `pages functions build`. A severidade baixa se mantém.

</details>

---

### MAN-095 · BAIXA · GRADEBOOK_PRODUCTION_ENABLED liga o Banco de Notas em produção, mas não está versionada

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 mantém a condição GRADEBOOK_PRODUCTION_ENABLED em council-routes-v1.ts, mas ela vai da linha 79 para a 69 com a retirada do afterCommit. Nos testes, relational-council-service-v3.test.ts:478 vira :763, e live-after-commit-http-v1.test.ts perde os casos do Conselho, então das linhas 113/138 resta apenas a 100. A correção deve usar essas linhas novas; wrangler.jsonc e server/env.ts não mudam.

| Campo | Valor |
|---|---|
| Local | [`wrangler.jsonc:13-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.jsonc#L13-L32) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | X6 |
| Outros locais | [`server/gradebook/http/council-routes-v1.ts:79`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/council-routes-v1.ts#L79)<br>[`server/gradebook/http/performance-routes-v1.ts:93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L93)<br>[`server/gradebook/http/operational-workspace-routes-v1.ts:42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/operational-workspace-routes-v1.ts#L42)<br>[`server/student-identity/reconciliation/http-v1.ts:69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-identity/reconciliation/http-v1.ts#L69)<br>[`server/env.ts:18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/env.ts#L18) |

**Evidência**

`````jsonc
wrangler.jsonc:13-31 (vars): RUNTIME_ENVIRONMENT "production", ..., "GRADEBOOK_STORAGE_PROVIDER": "postgres", "COLLECTOR_ENABLED": "true"  (sem GRADEBOOK_PRODUCTION_ENABLED)

server/gradebook/http/assessment-names-routes-v1.ts:73-80:
    const environment = env.RUNTIME_ENVIRONMENT ?? 'production';
    if (
      env.GRADEBOOK_STORAGE_PROVIDER !== 'postgres' ||
      ...
      (environment === 'production' && env.GRADEBOOK_PRODUCTION_ENABLED !== 'true') ||
`````

**Problema**

Oito pontos do Banco e da conciliação respondem 503 ou null em produção quando `GRADEBOOK_PRODUCTION_ENABLED !== 'true'`: assessment-names-routes-v1.ts:77, council-routes-v1.ts:79, import-diagnostic-treatment-routes-v1.ts:89, operational-workspace-routes-v1.ts:42, performance-routes-v1.ts:93, view-preferences-routes-v1.ts:62, year-reset-routes-v1.ts:78 e student-identity/reconciliation/http-v1.ts:69. A chave não está nas vars de wrangler.jsonc (13-32), e nenhum workflow ou script a define. Com wrangler.jsonc como fonte das variáveis do Pages, ela só pode existir como secret do projeto, fora do repositório, o que contradiz a documentação histórica (docs/gradebook/D1_RUNTIME.md:23 diz 'permanece ausente/false'). Recriar o projeto, apagar o secret por engano ou montar outro ambiente a partir do repositório desliga em silêncio todo o Banco (503 'unavailable'). É um interruptor de ativação fora do controle de versão, contrário à orientação do AGENTS.md contra flags que ninguém pediu.

**Correção necessária (passo a passo, linha a linha)**

1) Confirmação, pelo responsável (leitura): `wrangler pages secret list --project-name ecossistema-escola`. Qualquer alteração de secret ou variável do projeto Pages exige autorização explícita (AGENTS.md: 'Não altere ... secrets ... recursos Cloudflare').
2) Opção preferida, se o valor em produção for 'true' (apagar vence acrescentar; pede issue [BN] porque toca rotas do Banco):
- Remover a linha `(environment === 'production' && env.GRADEBOOK_PRODUCTION_ENABLED !== 'true') ||` em assessment-names-routes-v1.ts:77, council-routes-v1.ts:79, import-diagnostic-treatment-routes-v1.ts:89, view-preferences-routes-v1.ts:62 e year-reset-routes-v1.ts:78.
- Remover `if (environment === 'production' && env.GRADEBOOK_PRODUCTION_ENABLED !== 'true') return null;` em performance-routes-v1.ts:93.
- Remover `(environment !== 'production' || env.GRADEBOOK_PRODUCTION_ENABLED === 'true') &&` em operational-workspace-routes-v1.ts:42 e reconciliation/http-v1.ts:69.
- Remover a chave de server/env.ts:18, 30 e 71.
- Testes que passam 'true': tirar a propriedade em tests/gradebook/http/legacy-retirement-1079.test.ts:76, live-after-commit-http-v1.test.ts:113/138/159, operational-workspace/teacher-assignment-maintenance-http-v1.test.ts:84 e tests/student-portal/frontend-integration/admin-worker.ts:75.
- Testes que passam 'false' para provar o 503 (import-diagnostic-treatment-service-v1.test.ts:278, relational-council-service-v3.test.ts:478, relational-workspace-v2.test.ts:435, relational-performance-v2.test.ts:497/777/954, year-reset-http-ui-v1.test.ts:101, names-http-v1.test.ts:65): trocar o motivo do 503 por provider diferente de 'postgres' ou ausência de GRADEBOOK_DATABASE, ou remover o caso.
- Depois do deploy, com autorização, apagar o secret.
3) Opção mínima, se o responsável quiser manter o interruptor: em wrangler.jsonc:31, ANTES `"COLLECTOR_ENABLED": "true"`, DEPOIS `"COLLECTOR_ENABLED": "true",` + `"GRADEBOOK_PRODUCTION_ENABLED": "true"`. O Pages pode recusar a mesma chave como variável e como secret, então apagar o secret logo antes desse deploy (a implantação ativa conserva o valor até ser substituída). Acrescentar a checagem `config.vars?.GRADEBOOK_PRODUCTION_ENABLED !== 'true'` junto da de GRADEBOOK_STORAGE_PROVIDER em deploy-cloudflare-pages.yml:183-185; tests/collector/production-bindings.test.ts já executa esse script.
4) Validação: `npm run typecheck`; `npx vitest run tests/gradebook tests/student-identity`; depois do deploy, abrir Desempenho, Conselho e Diagnóstico de importação no Centro e confirmar respostas 200.

**Ganho**

A produção passa a ser reproduzível a partir do repositório, sem um interruptor oculto capaz de derrubar o Banco de Notas.

**Risco / cuidados da correção**

Baixo na opção 2. Na opção 3, médio, porque toca 8 rotas e exige issue de escopo.

<details><summary>Notas da verificação</summary>

Verificador: O problema é real: os 8 pontos e server/env.ts:18/30/71 conferem, e a chave não existe em nenhum arquivo versionado de configuração ou workflow. Ajustei a correção em três pontos. A ordem de troca entre secret e var foi corrigida, porque deixar o secret e a var com o mesmo nome até depois do deploy pode fazer o deploy falhar. Registrei a exigência de autorização para mexer em secrets do Cloudflare. E listei de forma completa os testes afetados na opção de remoção, que é a mais coerente com o AGENTS.md.

</details>

---

### MAN-096 · INFO · O reset do ano mantém três listas paralelas de tabelas (lock, contagem e exclusão) sincronizadas à mão

> **PR #1559 (Conselho, rascunho):** o problema continua, mas a #1559 muda este trecho; ajuste a correção ao código dela. A #1559 tira das três listas do reset seis tabelas do Conselho (fechamento, fechamento_item, os três históricos e decisao_comando), além do UPDATE de fechamento_atual_id e do DELETE especial de fechamento_item. As três listas paralelas continuam. Novas linhas: RESET_TABLES_V1 41-66, loadCounts 92-121, removeYear 174-242, LOCK 288 e pós-condições 319/321; o array único proposto fica menor e sem o caso especial de FK.

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/settings/year-reset-v1.ts:30-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L30-L72) |
| Categoria | manutencao |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | muda com a #1559 — ajustar a correção |
| Lote(s) de origem | C11 |
| Outros locais | [`server/gradebook/application/settings/year-reset-v1.ts:98-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L98-L133)<br>[`server/gradebook/application/settings/year-reset-v1.ts:186-268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L186-L268)<br>[`server/attendance/service-v2.ts:2432-2470`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L2432-L2470) |

**Evidência**

`````ts
year-reset-v1.ts:41-72 (`RESET_TABLES_V1`, usada no `LOCK TABLE` das linhas 313-316); 98-133 (loadCounts com um subselect à mão por tabela, por exemplo `(SELECT count(*) FROM gradebook.conselho_votacao c,y WHERE c.ano=y.ano)`); 186-268 (removeYear com a ordem de DELETE escrita à mão, por exemplo `await run('DELETE FROM gradebook.vinculo WHERE ano=$1');`).
O módulo de frequência já usa uma única lista declarativa para contar e excluir: server/attendance/service-v2.ts:2432-2470 (`yearlyTables` + `yearPredicate(table)` alimentando `frequencyYearCountsV2` e `resetFrequencyYearV2`).
`````

**Problema**

Toda tabela nova com escopo de ano letivo precisa entrar em três lugares do código mais destrutivo do sistema. As pós-condições `deletedRows !== counts.totalRows` (linha 345) e `remaining.totalRows !== 0` (linha 347) pegam esquecimentos parciais e falham de forma segura, mas uma tabela esquecida nas três listas não é detectada, e uma omissão só no LOCK não aparece em nenhum teste. Hoje as três listas estão consistentes (conferi tabela a tabela).

**Correção necessária (passo a passo, linha a linha)**

Fazer isso só junto da próxima tabela anual, dado o risco: declarar um único array ordenado, por exemplo `const YEAR_TABLES_V1 = [{ table: 'nota_historico', count: 'h JOIN gradebook.instrumento i ON i.id=h.instrumento_id JOIN gradebook.oferta o ON o.id=i.oferta_id WHERE o.ano=$1', remove: 'h USING gradebook.instrumento i,gradebook.oferta o WHERE i.id=h.instrumento_id AND o.id=i.oferta_id AND o.ano=$1', group: 'histories' }, ...]`, e derivar dele o LOCK (linha 314), os subselects de loadCounts agrupados por `group` (linhas 100-131) e o laço de DELETE de removeYear (linhas 224-266), no padrão de attendance/service-v2.ts:2432-2470. Manter as pós-condições. Validar com tests/gradebook/settings (testes de year-reset), a integração tests/gradebook/recovery/* em PostgreSQL descartável e `npm run verify`.

**Ganho**

Incluir uma tabela no reset passa a ser uma linha num lugar só, com menor chance de lock ou contagem esquecidos.

**Risco / cuidados da correção**

Médio: mexe numa operação destrutiva. Só vale fazer com a integração em PostgreSQL descartável e de preferência junto da próxima tabela anual.

<details><summary>Notas da verificação</summary>

Verificador: Conferido. RESET_TABLES_V1 (year-reset-v1.ts:41-72, usada no LOCK das linhas 313-316), os subselects de loadCounts (linhas 98-131) e a sequência de DELETE de removeYear (linhas 186-268) são três listas mantidas à mão. Conferi tabela a tabela: as 36 tabelas excluídas aparecem nas três, e student_reconciliation_scope_v1 só é travada e atualizada. As pós-condições das linhas 345 e 347 pegam esquecimentos parciais, mas não uma tabela ausente das três listas, nem uma omissão só no LOCK. O padrão declarativo citado existe em server/attendance/service-v2.ts:2432-2470. Como observação info, com a recomendação de aplicar só junto da próxima tabela anual e com integração em PostgreSQL descartável, o achado é adequado.

</details>

---

### MAN-097 · INFO · "Top 10" e "10 maiores somatórios" fixos na interface, desconectados de PERFORMANCE_RANKING_PLACES_V5

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx:518-615`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx#L518-L615) |
| Categoria | manutencao |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C28 |
| Outros locais | [`shared/gradebook-contracts/performance/performance-dashboard-v5.ts:19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/performance/performance-dashboard-v5.ts#L19) |

**Evidência**

`````tsx
performance-dashboard-widgets-v5.tsx:519-521 `<Chip size="sm" variant="soft" color="accent">Top 10</Chip>`
:606 `aria-label="Classificação da turma: 10 maiores somatórios"`
:613-615 `<Chip ...>Top 10</Chip>`
shared/gradebook-contracts/performance/performance-dashboard-v5.ts:19 `export const PERFORMANCE_RANKING_PLACES_V5 = 10;` e :31-35 (rankingCutV5 mantém todos os empatados no 10º lugar, então a lista pode ter mais de 10 alunos). A análise de código morto confirma que a constante só é usada dentro do próprio contrato.
`````

**Problema**

O corte da classificação é definido por uma constante do contrato, mas a interface repete o número 10 em três textos. Se a constante mudar, os rótulos ficam errados sem nenhum erro de compilação. Com empate no 10º lugar, "10 maiores somatórios" já não descreve exatamente a lista exibida.

**Correção necessária (passo a passo, linha a linha)**

performance-dashboard-widgets-v5.tsx: importar PERFORMANCE_RANKING_PLACES_V5 junto com rankingPlacesV5 (linhas 18-21) e usar:
  :520 e :614 → {`Top ${PERFORMANCE_RANKING_PLACES_V5}`}
  :606 → aria-label={`Classificação da turma: ${PERFORMANCE_RANKING_PLACES_V5} maiores somatórios`}
O texto continua idêntico, então os testes que procuram o aria-label (tests/gradebook/performance/relational-performance-ui-v2.test.ts:837, performance-ranking-ties-ui-v1.test.tsx:59, performance-count-proof-852-ui.test.tsx:562) seguem passando.
Validação: `npx vitest run tests/gradebook/performance/performance-ranking-ties-ui-v1.test.tsx`.

**Ganho**

Uma só fonte para o tamanho da classificação; a constante do contrato passa a ter consumidor fora do próprio arquivo.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: performance-dashboard-widgets-v5.tsx:519-521, 606 e 613-615 fixam 'Top 10' e '10 maiores somatórios', enquanto o corte é PERFORMANCE_RANKING_PLACES_V5 (performance-dashboard-v5.ts:19), hoje usado só dentro do próprio contrato (rankingCutV5, :31-35). O import já traz rankingPlacesV5 do mesmo módulo (linhas 18-21). Usar a constante mantém o texto idêntico, então os testes que procuram o aria-label continuam passando. Severidade info é adequada.

</details>

---

### MAN-098 · INFO · Limite de 10 min do desafio de criação de senha duplicado como constante solta no cliente do Portal

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/auth-flow-v1.ts:10-11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L10-L11) |
| Categoria | manutencao |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C36 |
| Outros locais | [`shared/student-portal-contracts/policy-v1.ts:15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/policy-v1.ts#L15)<br>[`src/features/student-portal/auth/auth-flow-v1.ts:84-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L84-L89) |

**Evidência**

`````ts
auth-flow-v1.ts:10-11:
/** The longest password-creation lifetime an admin can set (riskPolicyV1.challengeTtlSeconds). */
const CHALLENGE_TTL_MAX_MS_V1 = 600_000;
shared/student-portal-contracts/policy-v1.ts:15: `challengeTtlSeconds: z.number().int().min(30).max(600),`
Uso em auth-flow-v1.ts:84-89 para decidir quanto tempo manter a prova.
`````

**Problema**

`const CHALLENGE_TTL_MAX_MS_V1 = 600_000;` (auth-flow-v1.ts:11) repete o máximo de `challengeTtlSeconds: z.number().int().min(30).max(600)` (shared/student-portal-contracts/policy-v1.ts:15). O comentário da linha 10 aponta a fonte, mas o valor foi copiado. Em challengeResult (linhas 84-89), um prazo restante acima desse máximo é tratado como relógio do celular errado e trocado por 600 s. Se o contrato um dia aceitar mais (por exemplo 900 s), o cliente vai descartar aos 10 minutos uma prova ainda válida e mandar o aluno ler o QR de novo, sem nenhum erro de compilação ou teste.

**Correção necessária (passo a passo, linha a linha)**

1. shared/student-portal-contracts/auth-v1.ts, módulo já carregado pelo Portal do Aluno e que só importa zod e core-v1: acrescentar perto do topo `/** Longest password-creation challenge an administrator can set, in seconds. */ export const CHALLENGE_TTL_MAX_SECONDS_V1 = 600;`.
2. shared/student-portal-contracts/policy-v1.ts: acrescentar `import { CHALLENGE_TTL_MAX_SECONDS_V1 } from './auth-v1';`. Não há ciclo, porque auth-v1 não importa policy-v1. Linha 15: ANTES `challengeTtlSeconds: z.number().int().min(30).max(600),` → DEPOIS `challengeTtlSeconds: z.number().int().min(30).max(CHALLENGE_TTL_MAX_SECONDS_V1),`.
3. src/features/student-portal/auth/auth-flow-v1.ts: no import existente de '../../../../shared/student-portal-contracts/auth-v1' (linhas 1-5), acrescentar `CHALLENGE_TTL_MAX_SECONDS_V1`. Linhas 10-11: ANTES `const CHALLENGE_TTL_MAX_MS_V1 = 600_000;` → DEPOIS `const CHALLENGE_TTL_MAX_MS_V1 = CHALLENGE_TTL_MAX_SECONDS_V1 * 1000;`, ajustando o comentário para apontar a constante. Não importar policy-v1 no fluxo do aluno, para não puxar os esquemas de política para o chunk de entrada.
4. É uma mudança aditiva num contrato compartilhado, sem alteração de schema nem de comportamento. Registrar no PR conforme a regra de contratos do AGENTS.md.
Validação: rodar tests/student-portal/ui/auth/auth-flow-v1.test.ts e os testes de contrato de tests/student-portal/contracts/. Depois, npm run verify. Opcionalmente, comparar o tamanho do chunk de entrada do Portal antes e depois do build, que não deve crescer.

**Ganho**

Uma única fonte para o limite do desafio entre servidor e cliente.

**Risco / cuidados da correção**

Nulo.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação é real. auth-flow-v1.ts:11 copia em milissegundos o `.max(600)` de shared/student-portal-contracts/policy-v1.ts:15, e a lógica das linhas 84-89 trataria um prazo válido acima de 600 s como relógio errado. Mas a correção proposta importa policy-v1.ts no fluxo de entrada do aluno, e hoje nenhum arquivo de src/features/student-portal nem de src/student-portal importa policy-v1, nem de forma transitiva: só admin-v1, customizations-v1, admin-read-v2, ports-v1 e fixtures-v1 o importam. O módulo constrói esquemas zod no topo (riskPolicyV1, calendários, períodos) e importa access-schedule-v1 e school-time-zone-v1. O package.json não declara `sideEffects`, então o Rollup manteria essas chamadas no chunk de entrada do Portal só por causa de uma constante. O lugar certo é auth-v1.ts, que o bundle do aluno já carrega (5 imports em src/features/student-portal) e que só depende de core-v1. Assim policy-v1 importa a constante sem criar ciclo.

</details>

---
