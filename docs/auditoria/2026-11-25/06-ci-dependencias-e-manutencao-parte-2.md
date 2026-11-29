# CI/CD, dependências, interface e manutenção

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 99 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 8 · BAIXA: 87 · INFO: 4

Parte 2 de 2.

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [MAN-082](06-ci-dependencias-e-manutencao-parte-2.md#man-082--baixa--política-de-sessão-tipo-duplicado-no-cliente-sem-contrato-compartilhado-nem-validação-falha-derruba-toda-a-página-configurações) | BAIXA | Política de sessão: tipo duplicado no cliente sem contrato compartilhado nem validação; falha derruba toda a página Configurações | [`src/platform/pages.tsx:41-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L41-L118) |
| [MAN-083](06-ci-dependencias-e-manutencao-parte-2.md#man-083--baixa--tela-de-carregamento-do-centro-mostra-jargão-técnico-shell-snapshot-autorizado) | BAIXA | Tela de carregamento do Centro mostra jargão técnico ('shell', 'snapshot autorizado') | [`src/platform/pages.tsx:322-355`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L322-L355) |
| [MAN-084](06-ci-dependencias-e-manutencao-parte-2.md#man-084--baixa--textos-de-interface-com-notas-de-implantação-e-detalhes-internos-regra-846) | BAIXA | Textos de interface com notas de implantação e detalhes internos (regra #846) | [`src/platform/system-health-page-v1.tsx:136-173`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L136-L173) |
| [MAN-085](06-ci-dependencias-e-manutencao-parte-2.md#man-085--baixa--com-edição-pendente-o-voltar-entre-áreas-pergunta-descartar-edição-mas-menu-abas-e-voltar-entre-passos-da-mesma-tela-são-recusados-em-silêncio) | BAIXA | Com edição pendente, o 'Voltar' entre áreas pergunta 'Descartar edição?', mas menu, abas e 'Voltar' entre passos da mesma tela são recusados em silêncio | [`src/shared/forms/draft-navigation-v1.ts:32-55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L32-L55) |
| [MAN-086](06-ci-dependencias-e-manutencao-parte-2.md#man-086--baixa--regras-do-desempenho-e-do-conselho-espalhadas-no-stylescss-global-sobrepostas-pelo-css-do-módulo-cores-de-delta-por-barra-nunca-aplicadas) | BAIXA | Regras do Desempenho e do Conselho espalhadas no styles.css global, sobrepostas pelo CSS do módulo; cores de delta por barra nunca aplicadas | [`src/styles.css:2046-2060`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L2046-L2060) |
| [MAN-087](06-ci-dependencias-e-manutencao-parte-2.md#man-087--baixa--testes-importam-esbuild-que-não-é-dependência-declarada-vem-só-transitivamente-pelo-wrangler) | BAIXA | Testes importam 'esbuild', que não é dependência declarada: vem só transitivamente pelo wrangler | [`tests/collector/runtime-fetch-workerd.test.ts:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/collector/runtime-fetch-workerd.test.ts#L4) |
| [MAN-088](06-ci-dependencias-e-manutencao-parte-2.md#man-088--baixa--teste-trava-na-tela-de-importação-textos-técnicos-e-explicativos-que-contrariam-a-regra-846) | BAIXA | Teste trava na tela de importação textos técnicos e explicativos que contrariam a regra #846 | [`tests/gradebook/import/import-timing-copy-v1.test.tsx:256-279`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/import-timing-copy-v1.test.tsx#L256-L279) |
| [MAN-089](06-ci-dependencias-e-manutencao-parte-2.md#man-089--baixa--harnesses-de-workerd-rodam-com-compatibility_date-diferente-da-produção-com-flag-de-despacho-divergente) | BAIXA | Harnesses de workerd rodam com compatibility_date diferente da produção, com flag de despacho divergente | [`tests/student-portal/load/local-harness-v1.ts:45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/local-harness-v1.ts#L45) |
| [MAN-090](06-ci-dependencias-e-manutencao-parte-2.md#man-090--baixa--system-health-public-entryworkerdts-importa-esbuild-não-declarado-e-afirma-não-encaminhamento-de-credenciais-de-forma-tautológica) | BAIXA | system-health-public-entry.workerd.ts importa esbuild não declarado e afirma não-encaminhamento de credenciais de forma tautológica | [`tests/student-portal/runtime/system-health-public-entry.workerd.ts:1-108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/system-health-public-entry.workerd.ts#L1-L108) |
| [MAN-091](06-ci-dependencias-e-manutencao-parte-2.md#man-091--baixa--readmes-de-testsstudent-portaluiaccounts-e-uiauth-descrevem-comportamento-e-testes-que-não-existem-mais) | BAIXA | READMEs de tests/student-portal/ui/accounts e ui/auth descrevem comportamento e testes que não existem mais | [`tests/student-portal/ui/accounts/README.md:27-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/accounts/README.md#L27-L85) |
| [MAN-092](06-ci-dependencias-e-manutencao-parte-2.md#man-092--baixa--readmes-de-handoff-dentro-de-tests-descrevem-telas-e-props-que-não-existem-mais-e-contradizem-os-próprios-testes) | BAIXA | READMEs de handoff dentro de tests/ descrevem telas e props que não existem mais e contradizem os próprios testes | [`tests/student-portal/ui/credentials/README.md:11-94`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/README.md#L11-L94) |
| [MAN-093](06-ci-dependencias-e-manutencao-parte-2.md#man-093--baixa--a-csp-da-demonstração-pública-está-duplicada-em-dois-arquivos-e-fora-do-teste-que-acompanha-a-hash-do-react-aria) | BAIXA | A CSP da demonstração pública está duplicada em dois arquivos e fora do teste que acompanha a hash do React Aria | [`vite.public-demo.config.ts:9-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/vite.public-demo.config.ts#L9-L17) |
| [MAN-094](06-ci-dependencias-e-manutencao-parte-2.md#man-094--baixa--notas_max_workbook_bytes-é-interpretado-de-dois-jeitos-a-prévia-valida-o-coordenador-não) | BAIXA | NOTAS_MAX_WORKBOOK_BYTES é interpretado de dois jeitos: a prévia valida, o coordenador não | [`workers/notas-onedrive-sync/index.ts:219-224`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L219-L224) |
| [MAN-095](06-ci-dependencias-e-manutencao-parte-2.md#man-095--baixa--csp-da-demo-pública-duplicada-em-dois-arquivos-fora-dos-quatro-lugares-e-fora-do-teste-de-hash-do-react-aria-o-_headers-emitido-pelo-vite-é-redundante) | BAIXA | CSP da demo pública duplicada em dois arquivos fora dos 'quatro lugares' e fora do teste de hash do React Aria; o _headers emitido pelo Vite é redundante | [`workers/public-portal-demo/index.ts:23-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/public-portal-demo/index.ts#L23-L31) |
| [MAN-096](06-ci-dependencias-e-manutencao-parte-2.md#man-096--info--duas-fontes-de-fuso-no-sql-do-portal-hoje-segue-a-agenda-do-coletor-matrícula-e-validfrom-usam-americabahia-fixo) | INFO | Duas fontes de fuso no SQL do Portal: 'hoje' segue a agenda do Coletor, matrícula e validFrom usam America/Bahia fixo | [`migrations/attendance/0030_portal_frequency_pending_v2.sql:63-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0030_portal_frequency_pending_v2.sql#L63-L68) |
| [MAN-097](06-ci-dependencias-e-manutencao-parte-2.md#man-097--info--o-reset-do-ano-mantém-três-listas-paralelas-de-tabelas-lock-contagem-e-exclusão-sincronizadas-à-mão) | INFO | O reset do ano mantém três listas paralelas de tabelas (lock, contagem e exclusão) sincronizadas à mão | [`server/gradebook/application/settings/year-reset-v1.ts:30-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L30-L72) |
| [MAN-098](06-ci-dependencias-e-manutencao-parte-2.md#man-098--info--top-10-e-10-maiores-somatórios-fixos-na-interface-desconectados-de-performance_ranking_places_v5) | INFO | "Top 10" e "10 maiores somatórios" fixos na interface, desconectados de PERFORMANCE_RANKING_PLACES_V5 | [`src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx:518-615`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-widgets-v5.tsx#L518-L615) |
| [MAN-099](06-ci-dependencias-e-manutencao-parte-2.md#man-099--info--limite-de-10-min-do-desafio-de-criação-de-senha-duplicado-como-constante-solta-no-cliente) | INFO | Limite de 10 min do desafio de criação de senha duplicado como constante solta no cliente | [`src/features/student-portal/auth/auth-flow-v1.ts:10-11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L10-L11) |

## Achados

### MAN-082 · BAIXA · Política de sessão: tipo duplicado no cliente sem contrato compartilhado nem validação; falha derruba toda a página Configurações

| Campo | Valor |
|---|---|
| Local | [`src/platform/pages.tsx:41-118`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L41-L118) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C42 |
| Outros locais | [`functions/[[path]].ts:82-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L82-L96)<br>[`functions/[[path]].ts:484-485`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L484-L485) |

**Evidência**

`````tsx
41: type SessionPolicy = {
42:   version: 1;
43:   policy: 'absolute';
44:   defaultDurationHours: number;
45:   allowedDurationsHours: readonly number[];
...
77:         return (await response.json()) as SessionPolicy;
...
109:       const value = (await response.json()) as SessionPolicy;
...
178:                   {state.value.allowedDurationsHours.map((hours) => (

functions/[[path]].ts:82-96:
function sessionPolicyPayload(...) {
  return { version: 1, policy: 'absolute' as const, defaultDurationHours: ..., allowedDurationsHours: sessionDurationOptionsFor(...), ... };
`````

**Problema**

O formato da resposta de /api/platform/settings/session é definido duas vezes: pelo objeto literal em functions/[[path]].ts:82-96 e por um tipo à mão em pages.tsx:41-50. Não há tipo em shared/ nem validação. O cliente faz cast (`as SessionPolicy`) duas vezes, e qualquer divergência (campo renomeado ou ausente, resposta de erro 200 de um proxy) chega como undefined. Por exemplo, `allowedDurationsHours.map` lança na renderização. Como SessionDurationSetting divide o mesmo AreaErrorBoundaryV1 com Acessos, Grupos, Regras e Ano letivo (pages.tsx:309-311), essa exceção tira do ar a página Configurações inteira. Os campos version, policy, defaultDurationHours e authenticatedAt não são lidos pelo cliente.

**Correção necessária (passo a passo, linha a linha)**

1) Criar shared/platform-session-policy-v1.ts com `export const SESSION_POLICY_PATH_V1 = '/api/platform/settings/session'` e um schema zod `sessionPolicySchemaV1 = z.object({ allowedDurationsHours: z.array(z.number().int().positive()), currentDurationHours: z.number(), configured: z.boolean(), expiresAt: z.string() }).passthrough()` montado uma vez no módulo, como no padrão do commit 86583b7.
2) functions/[[path]].ts:82-96: tipar o retorno de sessionPolicyPayload com `satisfies z.input<typeof sessionPolicySchemaV1>` (ou o tipo exportado).
3) src/platform/pages.tsx:41-50: apagar o tipo local; em 77 e 109:
ANTES: return (await response.json()) as SessionPolicy;
DEPOIS: const parsed = sessionPolicySchemaV1.safeParse(await response.json()); if (!parsed.success) throw new Error('Não foi possível consultar a política de sessão.'); return parsed.data;
Trocar as duas strings '/api/platform/settings/session' (70 e 95) pela constante.
4) Testes: tests/platform-session-settings-ui.test.ts e tests/platform-settings-and-navigation-1287.test.tsx: acrescentar um caso em que a resposta vem sem allowedDurationsHours e conferir que aparece 'Configuração indisponível' e que os cartões de Acessos e Grupos continuam renderizados.

**Ganho**

O contrato cliente/servidor fica num só lugar, e uma resposta inesperada vira erro local do cartão em vez de derrubar Acessos, Grupos e Regras.

**Risco / cuidados da correção**

Baixo. Não muda o payload do servidor; o zod já está no bundle do Centro (platform-identity-v1 o usa).

---

### MAN-083 · BAIXA · Tela de carregamento do Centro mostra jargão técnico ('shell', 'snapshot autorizado')

| Campo | Valor |
|---|---|
| Local | [`src/platform/pages.tsx:322-355`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L322-L355) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### MAN-084 · BAIXA · Textos de interface com notas de implantação e detalhes internos (regra #846)

| Campo | Valor |
|---|---|
| Local | [`src/platform/system-health-page-v1.tsx:136-173`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-page-v1.tsx#L136-L173) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### MAN-085 · BAIXA · Com edição pendente, o 'Voltar' entre áreas pergunta 'Descartar edição?', mas menu, abas e 'Voltar' entre passos da mesma tela são recusados em silêncio

| Campo | Valor |
|---|---|
| Local | [`src/shared/forms/draft-navigation-v1.ts:32-55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/forms/draft-navigation-v1.ts#L32-L55) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C44 |
| Outros locais | [`src/platform/navigation.tsx:141-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/navigation.tsx#L141-L143)<br>[`src/platform/section-links-v1.tsx:79-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/section-links-v1.tsx#L79-L81)<br>[`src/shared/ui/history-step-v1.ts:160-164`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/ui/history-step-v1.ts#L160-L164)<br>[`src/features/gradebook/council/use-relational-council-v3.ts:212`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/use-relational-council-v3.ts#L212)<br>[`src/features/student-portal-admin/accounts/student-accounts-v1.tsx:709`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.tsx#L709)<br>[`src/platform/gradebook-workspace-shell.tsx:270`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/gradebook-workspace-shell.tsx#L270)<br>[`tests/platform-settings-and-navigation-1287.test.tsx:214-226`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-settings-and-navigation-1287.test.tsx#L214-L226) |

**Evidência**

`````ts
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

A mesma intenção (sair de uma tela com edição não salva) tem duas respostas diferentes. O botão 'Voltar' que muda de área pergunta 'Descartar edição? As alterações não salvas serão perdidas.' e a pesquisa também (allowLeavingToV1). Já o clique no menu lateral, nas abas de seção, nos links e o 'Voltar' do celular entre passos da mesma tela (turma, período, perspectiva) não fazem nada, sem mensagem. No celular, o usuário aperta 'Voltar' várias vezes e a tela não reage, o que parece travamento. O rascunho fica preservado, mas o operador não sabe por que a navegação falhou nem pode escolher descartar.

**Correção necessária (passo a passo, linha a linha)**

Use o mesmo caminho que pergunta (já existente) nas navegações explícitas do usuário. Não use nos filtros digitados, onde um confirm por tecla seria inaceitável.
1) draft-navigation-v1.ts:55: exporte `export const allowLeavingV1 = () => allowDraftNavigationV1() || window.confirm(DISCARD_DRAFT_PROMPT_V1);` e use-o em allowLeavingToV1 (linha 61) e nas linhas 81 e 111.
2) src/platform/navigation.tsx:142 e src/platform/section-links-v1.tsx:80. ANTES: `if (!allowDraftNavigationV1()) event.preventDefault();`. DEPOIS: `if (!allowLeavingV1()) event.preventDefault();`. Se o usuário confirmar, o guard ainda ativo vai interceptar o clique pelo handler de captura (linhas 141-153). Faça o handler `link` ignorar cliques já liberados, por exemplo com uma flag de módulo `released = true` ligada por allowLeavingV1 quando o confirm retornar true e consumida no próximo popstate/hashchange.
3) Passos de histórico: em use-relational-council-v3.ts:212, student-accounts-v1.tsx:709, policy-layout-v1.tsx:143, student-reconciliation-v1.tsx:437 e student-portal-admin-page.tsx:352, troque `!allowDraftNavigationV1()` por `!allowLeavingV1()` (esses apply só rodam em popstate, que é ação do usuário). Se confirmar, o formulário dono do guard deve descartar o rascunho: hoje ele só é desmontado quando a tela muda. Confirme isso em cada tela.
4) Testes: tests/platform-settings-and-navigation-1287.test.tsx:214-226 e tests/platform-shell-isolation-v2.test.tsx:97-102 afirmam a recusa silenciosa. Mantenha-os simulando `vi.spyOn(window,'confirm').mockReturnValue(false)` e acrescente o caso com true (navega).

**Ganho**

Comportamento previsível e consistente para quem tem rascunho aberto. Acaba o 'Voltar' do celular que não responde.

**Risco / cuidados da correção**

Médio. O efeito toca vários pontos de navegação e depende de cada formulário aceitar ser desmontado após a confirmação. Por isso a recomendação é aplicar primeiro no menu/abas (navigation.tsx e section-links) e depois nos passos. É uma decisão de produto: os testes atuais codificam a recusa silenciosa.

---

### MAN-086 · BAIXA · Regras do Desempenho e do Conselho espalhadas no styles.css global, sobrepostas pelo CSS do módulo; cores de delta por barra nunca aplicadas

| Campo | Valor |
|---|---|
| Local | [`src/styles.css:2046-2060`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L2046-L2060) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

Cerca de 170 linhas de styles.css (329-444, 446-510, 935-1050, 2046-2109) estilizam só o Desempenho (performance-*) e o Conselho (council-*). Esses módulos já têm CSS próprio, carregado sob demanda: performance-v2.css (importado em relational-performance-page-v2.tsx:1) e council-v3.css (relational-council-page-v3.tsx:1). O mesmo componente fica com regras nos dois lugares, e o resultado passa a depender da especificidade e da ordem de carga dos chunks. Há sobras e conflitos concretos: (a) DeltaV5 sempre define data-change ('up'|'down'|'none'). Por isso as regras globais [data-change] (especificidade 0,2,0) sempre vencem `.performance-delta--above/--below` (0,1,0) do módulo, que ficam mortas, e o comentário do TSX ('na cor da barra') contradiz o comportamento real ('azul sobe, vermelho desce'). (b) A rosca só é renderizada dentro de `.performance-widget--panorama` (widgets-v5.tsx:594 e 622), então a largura 7.5rem e os tamanhos de fonte das linhas 369, 375 e 1025 são sempre sobrepostos. (c) Algumas regras selecionam pelo texto de um rótulo (linha 1047, `[aria-label='Legenda']`), o que acopla o estilo a um texto da interface.

**Correção necessária (passo a passo, linha a linha)**

1) Decida a cor do delta. Para manter a atual (azul sobe, vermelho desce): apague performance-v2.css:1044-1053 (`--above/--below`) e, em performance-dashboard-widgets-v5.tsx:189 e 199, a prop `bucket` e a classe `performance-delta--${bucket}`. Ajuste os chamadores de DeltaV5 e o comentário da linha 180.
2) Mova para performance-v2.css os blocos performance-* de styles.css (329-444, 501-510, 935-1050, 1075-1092, 2046-2109) e apague o que já está sobreposto: a linha 369 (width), a linha 375 (font-size) e o font-size da linha 1025, ou passe os valores 10rem/1.55rem/0.72rem para a regra base e apague performance-v2.css:1339-1349.
3) Mova os blocos council-* (446-499) para council-v3.css, junto de `.council-kpi` (council-v3.css:24-52).
4) Troque o seletor da linha 1047 por uma classe (por exemplo `.performance-legend`) no componente que hoje recebe aria-label='Legenda'.
5) Teste: rode tests/gradebook/performance-ui/*.test.ts, ajustando as asserções de texto de CSS. Valide no preview do ADM (Desempenho > painel; Conselho > fila) que nada muda visualmente, comparando capturas antes e depois em 1440px e 375px.
6) Feche com `npm run verify`.

**Ganho**

Cada módulo passa a ter uma única fonte de estilo, saem declarações mortas e acaba a dependência da ordem de carga dos chunks. O CSS inicial do Centro diminui, porque essas regras só carregam com o módulo.

**Risco / cuidados da correção**

Médio-baixo. Mudar a ordem de cascata pode alterar empates de especificidade, por isso a comparação visual é necessária.

---

### MAN-087 · BAIXA · Testes importam 'esbuild', que não é dependência declarada: vem só transitivamente pelo wrangler

| Campo | Valor |
|---|---|
| Local | [`tests/collector/runtime-fetch-workerd.test.ts:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/collector/runtime-fetch-workerd.test.ts#L4) |
| Categoria | dependencias |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |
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

---

### MAN-088 · BAIXA · Teste trava na tela de importação textos técnicos e explicativos que contrariam a regra #846

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import/import-timing-copy-v1.test.tsx:256-279`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/import-timing-copy-v1.test.tsx#L256-L279) |
| Categoria | interface |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`src/features/gradebook/import/import-panel.tsx:266-268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L266-L268)<br>[`src/features/gradebook/import/import-panel.tsx:283-290`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L283-L290)<br>[`src/features/gradebook/import/import-panel.tsx:838-842`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L838-L842) |

**Evidência**

`````tsx
import-timing-copy-v1.test.tsx:269-277 `expect(...textContent).toContain(`${value.summary().discardedEvents} eventos recentes descartados`) ... toContain('2 retomadas intermediárias omitidas') ... getByText(/Tempos e contagens ficam somente em memória/u).textContent).toContain('recarregar ou fechar a tela apaga o histórico')`. Em produção, src/features/gradebook/import/import-panel.tsx:266-268 'Tempos e contagens ficam somente em memória. Novo lote substitui o relatório; recarregar ou fechar a tela apaga o histórico.' e :284-290 '· Diagnóstico parcial · N eventos recentes descartados · N retomadas intermediárias omitidas'. O painel aparece após qualquer importação: :838-842 `<TimingDiagnostics visible={batch.timingReportSummary.runOrdinal !== null} ...>`.
`````

**Problema**

A regra #846 (AGENTS.md) proíbe notas explicativas e detalhes internos na tela. São contadores de telemetria e uma explicação sobre memória exibidos a todo operador depois de cada lote, e o teste obriga a mantê-los.

**Correção necessária (passo a passo, linha a linha)**

1) import-panel.tsx: remover o parágrafo 266-268 e, em 283-290, os sufixos de eventos descartados e retomadas omitidas, mantendo `importStatusText(summary.status)` e o botão 'Copiar diagnóstico'. O relatório copiado continua com `discardedEvents`/`omittedResumes` (ImportTimingReportV1.snapshot).
2) import-timing-copy-v1.test.tsx:256-279: trocar as asserções de texto por `expect(getReport).not.toHaveBeenCalled()` e pela verificação de status ('Pausado'). As contagens já são testadas no JSON copiado em 121-156 e em import-timing-report-v1.test.ts:9-28.
3) Avaliar com o responsável se o painel deve aparecer só quando houver falha ou retomada.
Validar com `npx vitest run tests/gradebook/import/import-timing-copy-v1.test.tsx` e conferir a tela no preview.

**Ganho**

Tela de importação mais limpa e alinhada à #846, com a telemetria preservada no texto copiado.

**Risco / cuidados da correção**

Baixo. Mudança de texto visível, que precisa da validação do responsável.

---

### MAN-089 · BAIXA · Harnesses de workerd rodam com compatibility_date diferente da produção, com flag de despacho divergente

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

### MAN-090 · BAIXA · system-health-public-entry.workerd.ts importa esbuild não declarado e afirma não-encaminhamento de credenciais de forma tautológica

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/runtime/system-health-public-entry.workerd.ts:1-108`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/system-health-public-entry.workerd.ts#L1-L108) |
| Categoria | dependencias |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T7 |
| Outros locais | [`package.json:52-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L52-L76)<br>[`server/platform/system-health-source-v1.ts:80-89`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-source-v1.ts#L80-L89) |

**Evidência**

`````ts
:2 `import { build } from 'esbuild';` e :19 `// esbuild is already supplied by Wrangler, with no additional test dependency.` — package.json não declara esbuild (só chega hoisted como dependência de wrangler/vite, package-lock 'node_modules/esbuild' 0.28.2).
:76-81 `runtime.dispatchFetch('https://admin.escolaieda.com/health-fixture', { headers: { cookie: 'synthetic-session=never-forward', authorization: 'Bearer synthetic-never-forward' } })`, mas o harness (:25-28) chama `collectSystemHealthV1({ production: true })`, cuja entrada (server/platform/system-health-source-v1.ts:80-82, HealthSourcesV1) não recebe a requisição; logo `cookie: null, authorization: null` em :89-97 nunca poderia ser diferente.
O teste exercita o ADM (wrangler.jsonc, server/platform) mas mora em tests/student-portal/runtime e só roda pelo config do Portal.
`````

**Problema**

(a) Dependência transitiva usada diretamente: uma atualização de wrangler/vite que mude a versão ou o hoisting de esbuild quebra o teste sem mudança no repositório (A10/dependências). (b) A asserção de 'nunca encaminhar cookie/authorization' é tautológica e dá falsa garantia de segurança. (c) Localização enganosa (teste do ADM na suíte de runtime do Portal).

**Correção necessária (passo a passo, linha a linha)**

1) Declarar a dependência: `npm i -D esbuild@0.28.2` (mesma versão já resolvida no lock), ou trocar o bundle por `import { build } from 'vite'`/rolldown já declarados; preferir declarar esbuild (mudança mínima).
2) Remover os headers cookie/authorization de :76-81 e os campos `cookie`/`authorization` de `outgoing` (:9-15, :49-55, :93-95), ou — se a intenção for provar que a rota real do ADM não repassa credenciais — testar `server/platform/system-health-http-v1.ts` (que recebe a Request) em vez do coletor isolado.
3) Opcional: mover o arquivo para tests/platform/ com config próprio ou para tests/public-demo/… não; manter onde está se a intenção for só aproveitar o Miniflare do gate, mas registrar no cabeçalho do arquivo que é do ADM.
Validar: `npm ci && npm run test:student-portal-runtime`.

**Ganho**

Teste reprodutível independentemente do hoisting e asserções que significam o que dizem.

**Risco / cuidados da correção**

Baixo; adicionar devDependency altera package-lock (mesma versão).

---

### MAN-091 · BAIXA · READMEs de tests/student-portal/ui/accounts e ui/auth descrevem comportamento e testes que não existem mais

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/accounts/README.md:27-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/accounts/README.md#L27-L85) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### MAN-092 · BAIXA · READMEs de handoff dentro de tests/ descrevem telas e props que não existem mais e contradizem os próprios testes

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/credentials/README.md:11-94`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/README.md#L11-L94) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### MAN-093 · BAIXA · A CSP da demonstração pública está duplicada em dois arquivos e fora do teste que acompanha a hash do React Aria

| Campo | Valor |
|---|---|
| Local | [`vite.public-demo.config.ts:9-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/vite.public-demo.config.ts#L9-L17) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C05 |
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

<details><summary>Notas da verificação</summary>

Verificador: Conferido: a mesma CSP, com a hash do React Aria, está em vite.public-demo.config.ts:9-17 (usada no _headers emitido, linhas 18-32, e no preview, linha 47) e em workers/public-portal-demo/index.ts:23-31 (aplicada pelo Worker em secured()). O teste tests/frontend-security/react-aria-style-csp.test.ts:28-37 só confere os quatro lugares do AGENTS.md:23, e o comentário dele ainda fala em 'three policies'. Grep pela hash encontra exatamente esses seis arquivos. A demo usa a UI do aluno (browserBoundaryV1('student')), então uma atualização do react-aria deixaria as duas cópias com a hash antiga sem nenhum aviso. Centralizar os cabeçalhos é viável: o Worker já importa de ../../shared/ (index.ts:3-7), a config da demo já importa .ts com extensão, e tsconfig.public-demo.json inclui transitivamente os módulos importados. A correção é correta e de baixo risco. Como alternativa ainda menor, sem módulo novo, bastaria ler as duas strings no teste por regex, como já se faz com o Portal edge.

</details>

---

### MAN-094 · BAIXA · NOTAS_MAX_WORKBOOK_BYTES é interpretado de dois jeitos: a prévia valida, o coordenador não

| Campo | Valor |
|---|---|
| Local | [`workers/notas-onedrive-sync/index.ts:219-224`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts#L219-L224) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C45 |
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

O mesmo limite é lido em três pontos, com duas regras e duas constantes padrão. A prévia (index.ts) aceita apenas inteiro positivo. O coordenador, que faz a leitura real, aceita qualquer número truthy. Com um valor como "-1", "0.5" ou "1e3", o coordenador marcaria todas as planilhas como FILE-TOO-LARGE (ou passaria a baixar com um limite errado), enquanto a prévia do painel mostraria o limite padrão de 8 MB e diria que está tudo bem. Hoje o valor configurado é "8388608" (wrangler.notas-onedrive-sync.jsonc:42), então não há defeito ativo, mas a divergência é uma armadilha para a próxima mudança de configuração.

**Correção necessária (passo a passo, linha a linha)**

1) server/gradebook/onedrive-sync/sync-rules-v1.ts (módulo de regras puras, já importado pelo coordenador na linha 70 e pelos tipos de index.ts) — acrescente:
   const DEFAULT_MAX_WORKBOOK_BYTES_V1 = 8 * 1024 * 1024;
   export function maxWorkbookBytesV1(configured: string | undefined): number {
     const value = Number(configured);
     return Number.isSafeInteger(value) && value > 0 ? value : DEFAULT_MAX_WORKBOOK_BYTES_V1;
   }
2) sync-coordinator-v1.ts:692 e :1198 — ANTES: const maxBytes = Number(this.env.NOTAS_MAX_WORKBOOK_BYTES) || DEFAULT_MAX_BYTES;  DEPOIS: const maxBytes = maxWorkbookBytesV1(this.env.NOTAS_MAX_WORKBOOK_BYTES); Depois remova DEFAULT_MAX_BYTES (linha 199): o Grep confirma que não há outros usos.
3) workers/notas-onedrive-sync/index.ts — remova a linha 102 e a função das linhas 219-224, importe maxWorkbookBytesV1 de sync-rules-v1 e troque a linha 255 por graphDownloadWorkbookV1(env, driveId, sample.id, maxWorkbookBytesV1(env.NOTAS_MAX_WORKBOOK_BYTES)).
4) Teste: em tests/gradebook/onedrive-sync, um caso para maxWorkbookBytesV1 com '8388608' → 8388608 e com '-1', '0', '1.5', 'abc' e undefined → 8388608.
5) Validação: npm run typecheck (tsconfig.notas-onedrive-sync.json) e npx vitest run tests/gradebook/onedrive-sync.

**Ganho**

Uma única regra para o limite de tamanho; a prévia do painel passa a refletir exatamente o comportamento do coordenador, e duas constantes duplicadas deixam de existir.

**Risco / cuidados da correção**

Baixo: com a configuração atual o resultado é idêntico.

---

### MAN-095 · BAIXA · CSP da demo pública duplicada em dois arquivos fora dos 'quatro lugares' e fora do teste de hash do React Aria; o _headers emitido pelo Vite é redundante

| Campo | Valor |
|---|---|
| Local | [`workers/public-portal-demo/index.ts:23-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/public-portal-demo/index.ts#L23-L31) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X8, X4 |
| Outros locais | [`vite.public-demo.config.ts:9-32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/vite.public-demo.config.ts#L9-L32),43,47<br>[`tests/frontend-security/react-aria-style-csp.test.ts:28-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/frontend-security/react-aria-style-csp.test.ts#L28-L37)<br>[`shared/public-demo-control-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/public-demo-control-v1.ts) |

**Evidência**

`````ts
workers/public-portal-demo/index.ts:25-26 e vite.public-demo.config.ts:10-11 repetem literalmente "default-src 'none'; script-src 'self'; style-src 'self' 'sha256-38RhXrc7EdReTKsOm23ZPOCUgniTUUcjky8QOOrQx6o='; ...". tests/frontend-security/react-aria-style-csp.test.ts:28-37 confere só public/_headers, server/http/security.ts, o edge do Portal e build-edge.mjs (o comentário do teste diz 'update the hash in the three policies below'); AGENTS.md fala em 'quatro lugares'. Nenhum teste em tests/public-demo verifica CSP (grep 'Content-Security-Policy|_headers' vazio). vite.public-demo.config.ts:18-32 emite um arquivo _headers, mas o Worker roda antes dos assets (wrangler.public-demo.jsonc `run_worker_first: true`) e secured() (index.ts:32-45) sobrescreve todos os cabeçalhos em toda resposta.
`````

**Problema**

Se o react-aria for atualizado e o hash mudar, o teste aponta só os quatro lugares oficiais; a demo continuará com o hash antigo e o <style> injetado pelo React Aria será bloqueado apenas nela, sem nenhum teste falhar. Além disso há duas cópias da mesma política e um plugin Vite que gera um _headers que nunca prevalece.

**Correção necessária (passo a passo, linha a linha)**

1. Definir a política uma vez em shared/public-demo-control-v1.ts: `export const PUBLIC_DEMO_SECURITY_HEADERS_V1 = { 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; ... style-src 'self' 'sha256-...'; ...", 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Permissions-Policy': '...' } as const;`.
2. workers/public-portal-demo/index.ts:23-31 ANTES `const securityHeaders = { ... }` → DEPOIS `import { PUBLIC_DEMO_SECURITY_HEADERS_V1 as securityHeaders } from '../../shared/public-demo-control-v1';` (o arquivo já importa desse módulo na linha 3).
3. vite.public-demo.config.ts: :9-17 substituir o objeto pelo import da constante; apagar o plugin outputHeaders (:18-32) e sua entrada em plugins (:43); manter `preview: { ..., headers }` usando a constante.
4. tests/frontend-security/react-aria-style-csp.test.ts:28-37 acrescentar `'Demo pública': PUBLIC_DEMO_SECURITY_HEADERS_V1['Content-Security-Policy'],` ao mapa policies e corrigir o comentário ('three' → lista atual). Atualizar a regra do AGENTS.md para citar o quinto local (constante da demo).
Validação: `npm run build:public-demo:bundle`, `npm run test:public-demo-runtime` e o teste de CSP; abrir a demo com a ativação ligada e conferir no console que não há violação de style-src.

**Ganho**

Uma única fonte da política da demo, coberta pelo teste de hash; remove ~20 linhas e um artefato _headers inútil.

**Risco / cuidados da correção**

Baixo.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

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

</details>

---

### MAN-096 · INFO · Duas fontes de fuso no SQL do Portal: 'hoje' segue a agenda do Coletor, matrícula e validFrom usam America/Bahia fixo

| Campo | Valor |
|---|---|
| Local | [`migrations/attendance/0030_portal_frequency_pending_v2.sql:63-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0030_portal_frequency_pending_v2.sql#L63-L68) |
| Categoria | manutencao |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C02 |
| Outros locais | [`migrations/attendance/0013_portal_current_roster_v2.sql:36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0013_portal_current_roster_v2.sql#L36)<br>[`migrations/attendance/0020_portal_schedule_valid_from_v2.sql:32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0020_portal_schedule_valid_from_v2.sql#L32)<br>[`migrations/attendance/0012_portal_frequency_year_read_v2.sql:18-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0012_portal_frequency_year_read_v2.sql#L18-L19)<br>[`server/attendance/service-v2.ts:303-305`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L303-L305)<br>[`server/attendance/service-v2.ts:887-888`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L887-L888)<br>[`shared/attendance-contracts/frequency-v2.ts:83-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/attendance-contracts/frequency-v2.ts#L83-L100) |

**Evidência**

`````sql
0030:63-65:
  SELECT (clock_timestamp() AT TIME ZONE COALESCE(schedule_json->>'timezone','America/Bahia'))::date::text INTO v_today
   FROM attendance.school_state_v2 WHERE academic_year=2026;
  v_today:=coalesce(v_today,(clock_timestamp() AT TIME ZONE 'America/Bahia')::date::text);
0013:36 (portal_current_rows_v1, usada na mesma v4 em 0030:67): `(clock_timestamp() AT TIME ZONE 'America/Bahia')::date`
0020:32 (validFrom do horário): `(v.observed_at AT TIME ZONE 'America/Bahia')::date`
shared/school-time-zone-v1.ts: "The school's time zone: the only source for every date and time in the code" (SCHOOL_TIME_ZONE_V1 = 'America/Bahia').
shared/attendance-contracts/frequency-v2.ts:83-100 aceita qualquer zona IANA válida em schedule.timezone; src/features/gradebook/import/frequency-panel-v2.tsx:456 a exibe.
`````

**Problema**

Na mesma resposta de read_portal_frequency_v4, 'today' é calculado pelo fuso salvo na agenda (0030:63-65: `clock_timestamp() AT TIME ZONE COALESCE(schedule_json->>'timezone','America/Bahia')`), enquanto a decisão sobre a matrícula vigente vem de portal_current_rows_v1 com 'America/Bahia' fixo (0013:36, usada em 0030:67) e o validFrom do horário usa Bahia fixo (0020:32). O servidor também usa o fuso da agenda (service-v2.ts:303-305 e :887-888). O contrato aceita qualquer zona IANA válida na agenda e no agendamento do relatório (frequency-v2.ts:83-100 e :194). Se a agenda for salva com uma zona de outro deslocamento, o Portal mostra 'hoje' diferente da regra de matrícula e do validFrom, contrariando a fonte única do fuso (shared/school-time-zone-v1.ts, decisão de 14/11/2026). Hoje não há efeito porque Bahia e São Paulo têm o mesmo deslocamento.

**Correção necessária (passo a passo, linha a linha)**

Tratar em issue própria (contrato de frequência), em duas etapas:
1. Confirmar sem escrita o valor gravado: `SELECT schedule_json->>'timezone', report_schedule_json->>'timezone' FROM attendance.school_state_v2 WHERE academic_year=2026;` e conferir no repositório do Coletor qual zona ele envia em 'save-settings'/'save-report-settings'.
2. Restringir só a ESCRITA, mantendo a leitura tolerante: em shared/attendance-contracts/frequency-v2.ts, dentro do superRefine de frequencyScheduleWriteV2 (:148), acrescentar `if (schedule.timezone !== SCHOOL_TIME_ZONE_V1) ctx.addIssue({ code: 'custom', path: ['timezone'], message: 'Fuso horário inválido.' });`, e o mesmo refinamento em frequencyReportScheduleV2 (:192-194) — NÃO alterar frequencyScheduleV2.shape.timezone (:83), para que agendas antigas continuem legíveis (comentário :143-147). Importar SCHOOL_TIME_ZONE_V1 de shared/school-time-zone-v1.ts.
3. Só depois de toda agenda gravada estar em America/Bahia: na próxima recriação de read_portal_frequency_v4 (pode ser a mesma migration do achado da regra de sessão, como dono frequency_portal_bridge_v2, no molde de 0030:10-13/:76-78), substituir 0030:63-65 por `v_today:=(clock_timestamp() AT TIME ZONE 'America/Bahia')::date::text;`; e em server/attendance/service-v2.ts:305 e :887-888 trocar `COALESCE(...schedule_json->>'timezone'...,'${SCHOOL_TIME_ZONE_V1}')` por `'${SCHOOL_TIME_ZONE_V1}'`, mantendo o mesmo 'hoje' no Coletor, no servidor e no Portal. O GRANT/POLICY de leitura de school_state_v2 dado à ponte (0012:18-19) só pode ser retirado se nenhum outro leitor da ponte o usar (conferir por grep nas migrations).
Testes: caso novo de contrato (agenda com 'America/Manaus' recusada na escrita e aceita na leitura); tests/attendance/native-stack-v2.integration.test.ts (v4) e os testes de relógio da coleta em tests/attendance/postgres-v2.test.ts.
Validação: `npm run verify`; Portal (Frequência) e coleta respondendo normalmente.

**Ganho**

Um único fuso em todo o SQL e TS, sem risco de 'hoje' diferente na mesma tela; a ponte do Portal deixa de precisar ler school_state_v2.

**Risco / cuidados da correção**

Baixo, mas exige confirmar que o Coletor Windows envia/aceita só 'America/Bahia'.

<details><summary>Notas da verificação</summary>

Verificador: A dupla fonte existe: 0030:63-65 calcula 'hoje' pelo fuso da agenda do Coletor (schedule_json->>'timezone'), enquanto portal_current_rows_v1 (0013:36) e validFrom do horário (0020:32) usam 'America/Bahia' fixo, contrariando shared/school-time-zone-v1.ts ('the only source') e a decisão de 14/11/2026 registrada em migrations/attendance/0024_school_time_zone_bahia_v2.sql:1. O mesmo ocorre em server/attendance/service-v2.ts:303-305 e :887-888. Sem efeito hoje (Bahia e São Paulo são UTC−3). Mas a correção proposta é arriscada: trocar a forma de leitura frequencyScheduleV2 (frequency-v2.ts:78-100) por z.literal tornaria ilegível uma agenda já gravada com outro fuso, contra o comentário de :143-147 ('Reads stay on the tolerant frequencyScheduleV2 so an agenda stored earlier is never unreadable'). Além disso, 'save-settings' não é enviado pela tela do ADM (só exibe o fuso em frequency-panel-v2.tsx:456): a agenda vem do Coletor externo, que precisa ser conferido. O roteiro foi corrigido para restringir só a escrita.

</details>

---

### MAN-097 · INFO · O reset do ano mantém três listas paralelas de tabelas (lock, contagem e exclusão) sincronizadas à mão

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/settings/year-reset-v1.ts:30-72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/settings/year-reset-v1.ts#L30-L72) |
| Categoria | manutencao |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### MAN-098 · INFO · "Top 10" e "10 maiores somatórios" fixos na interface, desconectados de PERFORMANCE_RANKING_PLACES_V5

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

### MAN-099 · INFO · Limite de 10 min do desafio de criação de senha duplicado como constante solta no cliente

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/auth/auth-flow-v1.ts:10-11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/auth-flow-v1.ts#L10-L11) |
| Categoria | manutencao |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

O máximo existe em dois lugares: o próprio comentário aponta a fonte, mas o valor foi copiado. Se o contrato ampliar o limite (por exemplo para 900 s), o cliente passa a descartar provas válidas aos 10 min e manda o aluno ler o QR de novo, sem nenhum erro de compilação.

**Correção necessária (passo a passo, linha a linha)**

1. shared/student-portal-contracts/policy-v1.ts: antes do schema, exportar `export const CHALLENGE_TTL_MAX_SECONDS_V1 = 600;` e usar `.max(CHALLENGE_TTL_MAX_SECONDS_V1)` na linha 15.
2. auth-flow-v1.ts:10-11: ANTES `const CHALLENGE_TTL_MAX_MS_V1 = 600_000;` → DEPOIS `const CHALLENGE_TTL_MAX_MS_V1 = CHALLENGE_TTL_MAX_SECONDS_V1 * 1000;`, importando de '../../../../shared/student-portal-contracts/policy-v1'. O bundle do aluno já importa contratos de shared/student-portal-contracts.
Validação: npm run verify, mais tests/student-portal/ui/auth/auth-flow-v1.test.ts.

**Ganho**

Uma única fonte para o limite do desafio entre servidor e cliente.

**Risco / cuidados da correção**

Nulo.

---
