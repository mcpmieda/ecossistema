# Segurança

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 22 achados — CRÍTICA: 0 · ALTA: 1 · MÉDIA: 6 · BAIXA: 13 · INFO: 2

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [SEG-001](01-seguranca.md#seg-001--alta--atualização-de-vínculos-lê-com-a-permissão-da-aplicação-qualquer-arquivo-do-onedrive-da-secretaria-apontado-por-uma-planilha-de-professor) | ALTA | Atualização de vínculos lê, com a permissão da aplicação, qualquer arquivo do OneDrive da secretaria apontado por uma planilha de professor | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:231-251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L231-L251) |
| [SEG-002](01-seguranca.md#seg-002--média--trava-de-imagens-da-demo-pública-é-ineficaz-o-hook-load-nunca-recebe-as-imagens-prova-executada) | MÉDIA | Trava de imagens da demo pública é ineficaz: o hook load nunca recebe as imagens (prova executada) | [`build/public-demo-boundary-v1.ts:25-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/build/public-demo-boundary-v1.ts#L25-L35) |
| [SEG-003](01-seguranca.md#seg-003--média--sair-do-centro-não-encerra-a-sessão-microsoft-em-computador-compartilhado-entrar-reabre-a-conta-administrativa-sem-senha) | MÉDIA | “Sair” do Centro não encerra a sessão Microsoft: em computador compartilhado, “Entrar” reabre a conta administrativa sem senha | [`functions/[[path]].ts:359-369`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L359-L369) |
| [SEG-004](01-seguranca.md#seg-004--média--autorização-do-coletor-em-um-clique-permite-phishing-de-pareamento-vincular-o-computador-de-um-atacante) | MÉDIA | Autorização do coletor em um clique permite phishing de pareamento (vincular o computador de um atacante) | [`server/collector/routes-v1.ts:240-373`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L240-L373) |
| [SEG-005](01-seguranca.md#seg-005--média--revogação-de-sessão-do-adm-sair-nunca-é-lida-como-revogada-o-adaptador-converte-boolean-em-1-e-a-checagem-compara-com-true) | MÉDIA | Revogação de sessão do ADM ("Sair") nunca é lida como revogada: o adaptador converte boolean em 1 e a checagem compara com true | [`server/gradebook/persistence/postgres/postgres-database-v1.ts:150-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/postgres-database-v1.ts#L150-L153) |
| [SEG-006](01-seguranca.md#seg-006--média--cota-administrativa-contornável-com-barra-final-ou-maiúsculas-nas-rotas-de-pages-functions-import-persistence-import-diagnostics-bootstrap) | MÉDIA | Cota administrativa contornável com barra final ou maiúsculas nas rotas de Pages Functions (import-persistence, import-diagnostics, bootstrap) | [`server/http/admin-rate-limit-v1.ts:274-280`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L274-L280) |
| [SEG-007](01-seguranca.md#seg-007--média--nome-próprio-completo-com-aparência-de-pessoa-real-em-fixture-de-teste-repositório-público) | MÉDIA | Nome próprio completo com aparência de pessoa real em fixture de teste (repositório público) | [`tests/student-portal/admin/admin-failure-detail-v1.test.ts:8-12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/admin-failure-detail-v1.test.ts#L8-L12) |
| [SEG-008](01-seguranca.md#seg-008--baixa--checkouts-que-guardam-o-github_token-no-disco-e-workflow-de-frequência-sem-concurrency) | BAIXA | Checkouts que guardam o GITHUB_TOKEN no disco e workflow de frequência sem concurrency | [`.github/workflows/frequency-postgres-v2.yml:46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/frequency-postgres-v2.yml#L46) |
| [SEG-009](01-seguranca.md#seg-009--baixa--sair-revoga-o-sid-só-até-o-exp-do-cookie-atual-uma-cópia-selada-antes-de-encurtar-a-duração-volta-a-valer-depois) | BAIXA | "Sair" revoga o sid só até o exp do cookie atual; uma cópia selada antes de encurtar a duração volta a valer depois | [`functions/[[path]].ts:359-369`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L359-L369) |
| [SEG-010](01-seguranca.md#seg-010--baixa--apiplatformsettingssession-lê-o-corpo-inteiro-sem-limite-nem-checagem-de-content-type-única-rota-que-não-usa-readboundedjson) | BAIXA | /api/platform/settings/session lê o corpo inteiro sem limite nem checagem de Content-Type (única rota que não usa readBoundedJson) | [`functions/[[path]].ts:399-409`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L399-L409) |
| [SEG-011](01-seguranca.md#seg-011--baixa--migration-0010-e-seu-teste-publicam-primeiros-nomes-reais-de-professores-e-o-nome-de-uma-planilha-real-de-notas) | BAIXA | Migration 0010 e seu teste publicam primeiros nomes reais de professores e o nome de uma planilha real de notas | [`migrations/gradebook-simplified/0010_qualitative_corrections_2026_v1.sql:21-155`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0010_qualitative_corrections_2026_v1.sql#L21-L155) |
| [SEG-012](01-seguranca.md#seg-012--baixa--inventário-de-rate-limits-ainda-checa-colisão-só-na-faixa-da-1249-e-ignora-3101260-100715-e-200715-do-portal) | BAIXA | Inventário de rate limits ainda checa colisão só na faixa da #1249 e ignora 3101260, 100715 e 200715 do Portal | [`scripts/cloudflare-rate-limit-inventory-v1.ts:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-rate-limit-inventory-v1.ts#L10) |
| [SEG-013](01-seguranca.md#seg-013--baixa--laços-sem-limite-sobre-o-intervalo-de-abas-de-uma-referência-xti-vinda-do-arquivo-xlsb-leitura-de-uso-e-recálculo-dos-vínculos) | BAIXA | Laços sem limite sobre o intervalo de abas de uma referência XTI vinda do arquivo .xlsb (leitura de uso e recálculo dos vínculos) | [`server/gradebook/onedrive-sync/links/formula-references-v1.ts:275-285`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/formula-references-v1.ts#L275-L285) |
| [SEG-014](01-seguranca.md#seg-014--baixa--leitor-zip-próprio-infla-cada-parte-da-planilha-sem-teto-e-só-depois-confere-o-tamanho-declarado-zip-bomb-derruba-a-invocação-do-vínculo) | BAIXA | Leitor ZIP próprio infla cada parte da planilha sem teto e só depois confere o tamanho declarado (zip bomb derruba a invocação do vínculo) | [`server/gradebook/onedrive-sync/links/zip-package-v1.ts:107-127`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/zip-package-v1.ts#L107-L127) |
| [SEG-015](01-seguranca.md#seg-015--baixa--verifiedpagescontextv1-não-usa-write-para-autorizar-o-servidor-não-aplica-a-regra-de-somente-leitura-do-adm-falha-latente-e-a-documentação-descreve-uma-checagem-que-não-existe) | BAIXA | verifiedPagesContextV1 não usa `write` para autorizar: o servidor não aplica a regra de 'somente leitura' do ADM (falha latente) e a documentação descreve uma checagem que não existe | [`server/student-portal/admin-client/pages-context-v1.ts:25-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin-client/pages-context-v1.ts#L25-L27) |
| [SEG-016](01-seguranca.md#seg-016--baixa--diagnóstico-de-front-end-usa-só-uma-chave-global-de-rate-limit-um-cliente-esgota-a-cota-e-injeta-falsas-falhas-de-navegador) | BAIXA | Diagnóstico de front-end usa só uma chave global de rate limit: um cliente esgota a cota e injeta falsas falhas de navegador | [`server/student-portal/composition/observed-self-v1.ts:49-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/observed-self-v1.ts#L49-L83) |
| [SEG-017](01-seguranca.md#seg-017--baixa--durable-object-único-do-live-aceita-sockets-ilimitados-por-conta-e-só-fecha-os-expirados-quando-há-publicação) | BAIXA | Durable Object único do live aceita sockets ilimitados por conta e só fecha os expirados quando há publicação | [`server/student-portal/live/live-updates-v1.ts:143-186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L143-L186) |
| [SEG-018](01-seguranca.md#seg-018--baixa--portalsessionjsonv1-entrega-frequência-horário-e-ocorrências-sem-os-cabeçalhos-de-proteção-de-portaljsonv1) | BAIXA | portalSessionJsonV1 entrega frequência, horário e ocorrências sem os cabeçalhos de proteção de portalJsonV1 | [`server/student-portal/runtime/http-v1.ts:21-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/http-v1.ts#L21-L30) |
| [SEG-019](01-seguranca.md#seg-019--baixa--página-de-erro-de-entrada-mostra-qualquer-texto-vindo-do-parâmetro-correlationid-da-url) | BAIXA | Página de erro de entrada mostra qualquer texto vindo do parâmetro correlationId da URL | [`src/App.tsx:57-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L57-L62) |
| [SEG-020](01-seguranca.md#seg-020--baixa--relatório-smecel-é-lido-por-inteiro-antes-do-limite-de-linhas-falta-sheetrows-na-leitura) | BAIXA | Relatório Smecel é lido por inteiro antes do limite de linhas: falta sheetRows na leitura | [`src/features/gradebook/import/student-report-reader-v1.ts:207-220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-reader-v1.ts#L207-L220) |
| [SEG-021](01-seguranca.md#seg-021--info--revoke_device_admin_v2-recebe-p_admin-e-só-testa-null-o-autor-da-revogação-fica-registrado-apenas-8-dias-em-attendancereceipt_v2) | INFO | revoke_device_admin_v2 recebe p_admin e só testa NULL; o autor da revogação fica registrado apenas 8 dias em attendance.receipt_v2 | [`migrations/collector/0017_revoke_device_session_v2.sql:14-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0017_revoke_device_session_v2.sql#L14-L26) |
| [SEG-022](01-seguranca.md#seg-022--info--contador-de-falhas-zera-a-cada-fim-de-bloqueio-com-o-pin-igual-ao-ano-de-nascimento-o-primeiro-acesso-depende-só-do-sigilo-do-cartão-qr) | INFO | Contador de falhas zera a cada fim de bloqueio; com o PIN igual ao ano de nascimento, o primeiro acesso depende só do sigilo do cartão QR | [`server/student-portal/auth/auth-service-v1.ts:63-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/auth-service-v1.ts#L63-L91) |

## Achados

### SEG-001 · ALTA · Atualização de vínculos lê, com a permissão da aplicação, qualquer arquivo do OneDrive da secretaria apontado por uma planilha de professor

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:231-251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L231-L251) |
| Categoria | seguranca |
| Severidade | ALTA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial; reconfirmado por 2ª verificação independente (impacto real) |
| Lote(s) de origem | C13, X3, C12 |
| Outros locais | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:218-229`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L218-L229)<br>[`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:338-392`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L338-L392)<br>[`server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts:204-212`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts#L204-L212)<br>[`server/gradebook/onedrive-sync/links/graph-links-v1.ts:85-104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/graph-links-v1.ts#L85-L104)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:703-714`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L703-L714)<br>[`docs/gradebook/NOTAS_ONEDRIVE_SYNC.md:149`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/NOTAS_ONEDRIVE_SYNC.md#L149) |

**Evidência**

`````ts
refresh-links-v1.ts:234 traz o comentário: `Anything outside the drive is not followed.` Dentro do drive, porém, qualquer arquivo é aceito:
```ts
242  if (link.cache.itemId && link.cache.driveId === drive.driveId)
243    candidates.push({ kind: 'item', driveId: drive.driveId, itemId: link.cache.itemId });
246    ...link.targets.map((raw) => pathFromAddressV1(raw, base)),
247    ...link.targets.map((raw) => pathFromRelativeV1(raw, destinationFolder)),
```
refresh-links-v1.ts:224-226. `..` sobe até a raiz do drive:
```ts
224  for (const piece of decoded.split(/[\\/]/u)) {
225    if (piece === '..') parts.pop();
```
run-link-refresh-v1.ts:210. A única exclusão é o próprio arquivo: `if (item && item.id !== this.input.itemId) return item;`
refresh-links-v1.ts:338-359 e 384-387. Toda célula usada pelas fórmulas do destino é preenchida com o valor da origem, e as áreas grandes são lidas inteiras por `yield* values.cellsIn(sheet, area)`. O limite é de 50.000 células novas por vínculo (linha 307).
graph-links-v1.ts:107. O drive é o OneDrive pessoal da secretaria (".../personal/<user>/Documents"). docs/gradebook/NOTAS_ONEDRIVE_SYNC.md:149 registra o papel `write` (Sites.Selected) no site inteiro.
`````

**Problema**

Os destinos são as planilhas das pastas escolhidas no painel. Hoje são as 18 planilhas dos professores em PEDAGÓGICO/CONTROLE DE NOTAS/CONTROLE DE NOTAS 2026, e quem as edita são os professores. A origem de cada vínculo sai do próprio arquivo, por um destes caminhos:
- itemId/driveId do cache (refresh-links-v1.ts:242-243);
- endereço web (pathFromAddressV1, 208-216);
- caminho relativo (pathFromRelativeV1, 219-229), em que '..' sobe até a raiz do drive.
SourceLoaderV1.find (run-link-refresh-v1.ts:204-213) só recusa o próprio arquivo. Qualquer outro item do OneDrive da secretaria é baixado com a permissão da aplicação, que é o papel write em Sites.Selected no site inteiro (docs/gradebook/NOTAS_ONEDRIVE_SYNC.md:149).
Quem pode editar uma planilha de destino consegue explorar isso de duas formas: escrever uma fórmula externa, como ='https://…/personal/<secretaria>/Documents/OUTRA PASTA/[Arquivo.xlsx]Plan1'!A1:Z2000 ou '../../OUTRA PASTA/…', ou subir um .xlsb montado à mão com uma parte externalLink apontando para qualquer caminho. Na atualização seguinte, o Worker grava dentro dessa planilha os valores que as fórmulas usam. O limite é de 50.000 células novas por vínculo (MAX_NEW_CELLS_PER_LINK_V1, linha 307), e áreas grandes são lidas pelas células da origem (384-387).
Com isso, a pessoa passa a ler arquivos da secretaria que não pode abrir no OneDrive: documentos administrativos, o cadastro completo de alunos, planilhas de outros professores. É um caso de deputado confuso (A2/A6), e a única barreira hoje é a origem estar fora do drive.
Uma lista de origens montada com as pastas de destino (settings.targets) ou com as fontes de leitura de notas (this.sources()) não resolve, porque as duas incluem a própria pasta das planilhas dos professores.

**Correção necessária (passo a passo, linha a linha)**

Lista explícita de origens permitidas, comparada por ID da Graph e reaproveitando a regra que já existe para os destinos. Pelo AGENTS.md, abra antes uma issue [BN][CONTRATO] própria.

1) Contrato (shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts)
- Ao lado de 'links-add-target'/'links-remove-target' (linhas 48-56), acrescentar:
  - `{ action: 'links-add-source', itemId: graphIdV1, kind: z.enum(['folder','file']), path: z.string().min(1).max(400) }`
  - `{ action: 'links-remove-source', itemId: graphIdV1 }`
- No status de vínculos (perto da linha 130, junto de `targets`), acrescentar `sources`, opcional, no mesmo formato de `targets`.

2) link-rules-v1.ts:19-24
- Acrescentar `readonly sources?: Readonly<Record<string, LinkTargetV1>>;` a LinkSettingsV1. `path` serve só para exibição; a comparação é sempre por ID.

3) graph-links-v1.ts
- Em GraphLinkItemV1 (linha 25), trocar `parentReference?: { path?: unknown }` por `parentReference?: { path?: unknown; id?: unknown }`.
- Acrescentar `readonly parentId: string | null` a LinkItemV1 (7-16) e preenchê-lo em linkItemV1 (32-56) com `typeof data.parentReference?.id === 'string' ? data.parentReference.id : null`.
- O `$select` já inclui parentReference (linha 28).

4) run-link-refresh-v1.ts
- Em LinkRefreshInputV1 (14-30), acrescentar `readonly allowedSources: Readonly<Record<string, { readonly itemId: string; readonly kind: 'folder' | 'file' }>>;`.
- Em find (linha 210), trocar:
  - ANTES: `if (item && item.id !== this.input.itemId) return item;`
  - DEPOIS: `if (item && item.id !== this.input.itemId && linkTargetOfV1({ id: item.id, parentId: item.parentId }, this.input.allowedSources)) return item;`
- Ajustar a assinatura de linkTargetOfV1 para aceitar `Pick<LinkTargetV1, 'itemId' | 'kind'>`. Assim vale a mesma regra dos destinos: um arquivo pelo seu ID, uma pasta só para os filhos diretos e pelo ID da pasta.
- O filtro fica antes do download. Uma origem recusada cai no caminho atual de `!item`: unavailable++ e 'vínculo sem origem acessível'. Ela também não entra em `sources`, porque find devolve null.

5) workers/notas-onedrive-sync/index.ts, em linkRefreshInputV1 (404-424)
- Exigir `allowedSources` como objeto cujos valores tenham `itemId` string e `kind` igual a 'folder' ou 'file'. Sem isso, responder 400 e recusar a entrada.

6) sync-coordinator-v1.ts
- Em startLinkRefreshes (703-714), passar `allowedSources: settings.sources ?? {}`.
- Tratar 'links-add-source' e 'links-remove-source' junto de 'links-add-target' (537-562), gravando em `linkSettings.sources` com setBy e setAt. Nas duas ações, chamar `this.refreshAllLinks(now)`.
- Expor `sources` em linksStatus (906-913).

7) Painel (src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx)
- Seletor de origens igual ao de destinos, só com rótulos e sem texto explicativo (regra #846).

8) Não derivar a lista de settings.targets nem das fontes de leitura de notas. As duas incluem a pasta das planilhas dos professores e manteriam a leitura cruzada entre elas.

9) Implantação
- Com a lista vazia, todo vínculo fica 'sem origem acessível', e nada é baixado.
- O responsável cadastra no painel a Relação 2026 e os 3 simulados, por arquivo ou pela pasta que os contém diretamente. Antes, confirmar onde eles ficam. Registrar esse passo no PR.
- Depois de publicar, conferir no painel que as 18 planilhas não ganharam vínculos indisponíveis.

10) Risco residual, a registrar na mesma issue
- Dentro de uma origem permitida, qualquer aba ou área ainda pode ser puxada. Exemplo: a Relação inteira, com todas as turmas e situações.
- Se isso não for aceitável, acrescentar no mesmo contrato um campo opcional `sheets` por origem e filtrar `sheets` em refreshOneLinkV1 (refresh-links-v1.ts:592) por essa lista.

11) Atualizar o comentário de refresh-links-v1.ts:231-235 e as linhas 112 e 167-168 de docs/gradebook/NOTAS_ONEDRIVE_SYNC.md.

12) Testes pontuais
- links-v1:
  - origem por `../` fora da lista: unavailableLinks 1 e nenhuma chamada de download;
  - itemId de outro arquivo do drive: recusado;
  - origem na lista: funciona como hoje.
- Regra: uma pasta permitida não aceita neto nem pasta irmã; um arquivo só é aceito pelo ID.
- notas-sync-worker-v1: /vinculos sem allowedSources responde 400.
- Rodar o vitest desses arquivos e `npm run verify` no head final.

**Ganho**

Impede a leitura privilegiada de arquivos arbitrários do OneDrive da secretaria a partir de conteúdo que qualquer pessoa com edição numa planilha controla. O alcance fica restrito às origens aprovadas.

**Risco / cuidados da correção**

Uma origem legítima fora das pastas listadas passa a aparecer como 'vínculo sem origem acessível' até ser incluída. Antes de publicar, confirmar onde ficam a Relação e os 3 simulados.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **X3** — Atualização de vínculos entre planilhas lê qualquer arquivo do OneDrive da secretaria com a identidade do app, a partir de endereços escritos dentro da planilha (inclusive com “..”) ([`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:208-251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L208-L251))

  Correção proposta por esse lote:

  1) Restringir fontes às pastas configuradas. Em run-link-refresh-v1.ts (tipo LinkRefreshInputV1, ~linha 17) acrescentar allowedFolders: readonly string[]; preencher em server/gradebook/onedrive-sync/sync-coordinator-v1.ts:703 (chamada refreshLinksV1) com os caminhos já guardados pelo coordenador (path de links-add-target e de add-source/set-folder do ano). Em run-link-refresh-v1.ts:210:
  ANTES: if (item && item.id !== this.input.itemId) return item;
  DEPOIS: if (item && item.id !== this.input.itemId && insideAllowedV1(item.folderPath, this.input.allowedFolders)) return item;
  com insideAllowedV1 = (folder, roots) => folder !== null && roots.some((root) => folder === root || folder.startsWith(root + '/')). Fonte fora conta em unavailable (contador existente), sem texto novo de interface. Ajustar o worker workers/notas-onedrive-sync/index.ts (linkRefreshInputV1, ~linha 405) para validar o novo campo como array de strings.
  2) Recusar travessia antes do Graph — graph-links-v1.ts:92-97:
  ANTES: const encoded = path.split('/').filter(Boolean).map((piece) => encodeURIComponent(piece)).join('/');
  DEPOIS: const pieces = path.split('/').filter(Boolean); if (pieces.some((p) => p === '.' || p === '..')) return Promise.resolve(null); const encoded = pieces.map(encodeURIComponent).join('/');
  E em refresh-links-v1.ts:208-215 devolver null quando o caminho decodificado tiver segmento '..' (mesma regra de pathFromRelativeV1, linhas 218-228).
  3) Defesa em profundidade em server/graph/request-policy-v1.ts:21-26: antes do new URL, rejeitar caminho relativo cujo trecho antes de '?' contenha segmento '.' ou '..' (throw new Error('Graph URL is outside the approved API')). Vale para todo chamador do Graph.
  4) Testes em tests/gradebook/onedrive-sync/links-v1.test.ts: endereço absoluto com '/../', com '%2F..%2F', cache.itemId de arquivo fora das pastas → fonte indisponível; teste de graphUrlV1 com '/drives/x/root:/../../users' → lança.
  5) Validação: antes do deploy, listar os vínculos atuais (painel de links) e confirmar que todas as fontes legítimas estão dentro de pastas configuradas; depois, um vínculo para fora aparece como indisponível.
- **C12** — Vínculos: o Worker segue qualquer origem do OneDrive da secretaria indicada na planilha do professor (confused deputy) ([`server/gradebook/onedrive-sync/links/graph-links-v1.ts:72-103`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/graph-links-v1.ts#L72-L103))

  Correção proposta por esse lote:

  Restringir as origens a uma lista permitida, verificada no próprio refresh:
  1) run-link-refresh-v1.ts (LinkRefreshInputV1, :15-…): acrescentar `allowedSources: { readonly itemIds: readonly string[]; readonly parentIds: readonly string[] }`.
  2) graph-links-v1.ts:18-56: incluir `parentId` em LinkItemV1 (o $select já traz parentReference — ler `parentReference.id`).
  3) run-link-refresh-v1.ts:203-212 — ANTES `if (item && item.id !== this.input.itemId) return item;` DEPOIS `if (item && item.id !== this.input.itemId && allowedSourceV1(item, this.input.allowedSources)) return item;` (com `allowedSourceV1 = (item, allowed) => allowed.itemIds.includes(item.id) || (item.parentId !== null && allowed.parentIds.includes(item.parentId))`). Origem fora da lista cai no caminho já existente de 'vínculo sem origem acessível' (unavailableLinks).
  4) sync-coordinator-v1.ts:703-714 (startLinkRefreshes): montar allowedSources a partir da configuração. Opção sem mudar contrato: ids das fontes de leitura do tipo 'file' (this.sources(), ex.: a Relação) e das pastas de fontes/destinos do tipo 'folder'. Se os simulados ficarem em pasta não cadastrada, é preciso uma lista explícita 'Origens permitidas' em LinkSettingsV1 com ações `links-add-source`/`links-remove-source` em shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts:44-56 — mudança de contrato compartilhado: abrir issue [BN][CONTRATO] antes.
  5) Antes de ativar a verificação, cadastrar as 4 origens atuais e rodar 'Conferir tudo' para confirmar zero 'sem origem acessível' nas 18 planilhas.
  Testes: tests/gradebook/onedrive-sync/links-v1.test.ts — destino com vínculo para um arquivo fora da lista: bytes inalterados e unavailableLinks = 1; dentro da lista: cache atualizado como hoje.

</details>

<details><summary>Notas da verificação</summary>

Verificador: O problema existe. resolveLinkSourcesV1 (refresh-links-v1.ts:236-251) aceita qualquer item do drive: pelo id do cache, pelo endereço ou por caminho relativo com '..' (219-229). SourceLoaderV1.find (run-link-refresh-v1.ts:204-213) só recusa o próprio arquivo. A aplicação tem papel write em Sites.Selected sobre o site inteiro (NOTAS_ONEDRIVE_SYNC.md:149), e quem tem edição pode até subir um .xlsb montado à mão. A correção proposta, porém, é incompleta. A lista permitida que ela sugere junta settings.targets e this.sources(), e as duas incluem a própria pasta 'CONTROLE DE NOTAS 2026' com as planilhas dos professores. Assim, um professor continuaria podendo puxar a planilha de outro, que é justamente um dos exemplos de vazamento do próprio achado. Também passaria a liberar as fontes de outros anos. O correto é uma lista explícita, escolhida no painel e tratada numa issue [BN][CONTRATO]. Mantenho a severidade alta.

2ª verificação: Confirmei o problema seguindo o fluxo inteiro. O HEAD é 3eead67, mas os arquivos citados não mudaram desde f0b1f6c, então as linhas do achado continuam valendo.

1) Destino controlado pelo atacante. O coordenador lista as planilhas das pastas escolhidas como destino (sync-coordinator-v1.ts:596-598, com linkTargetOfV1 em link-rules-v1.ts:417-425). Hoje são as 18 planilhas dos professores (NOTAS_ONEDRIVE_SYNC.md:137), e os próprios professores as editam no Excel online e no do PC (NOTAS_ONEDRIVE_SYNC.md:3 e 60-61). O drive é o do site configurado em NOTAS_SITE_ID, um site pessoal `*-my.sharepoint.com` (wrangler.notas-onedrive-sync.jsonc:41). A aplicação tem o papel `write` em Sites.Selected nesse site inteiro (NOTAS_ONEDRIVE_SYNC.md:149), ou seja, enxerga todo o OneDrive da secretaria.

2) A origem sai do arquivo. readDestinationLinksV1 (refresh-links-v1.ts:179-196) aceita qualquer parte `xl/externalLinks/externalLinkN` e qualquer `Target` do .rels. resolveLinkSourcesV1 (236-251) monta os candidatos de três formas: pelo itemId do cache, pelo endereço dentro do drive (208-216) ou por caminho relativo. No caminho relativo, `..` sobe até a raiz (224-225). A única restrição é ficar no mesmo drive.

3) Nada filtra a origem. SourceLoaderV1.find (run-link-refresh-v1.ts:204-213) só recusa o próprio arquivo: `if (item && item.id !== this.input.itemId) return item;`. Depois disso, load baixa a origem com o token da aplicação (218) e a lê com o SheetJS (224). Procurei proteção nas outras camadas e não encontrei. linkRefreshInputV1 (workers/notas-onedrive-sync/index.ts:404-424) não traz nenhuma lista de origens, e startLinkRefreshes (sync-coordinator-v1.ts:703-714) só passa driveId, webUrl e itemId do destino.

4) Os valores voltam para o atacante. usedLinkCellsV1 (338-359) acrescenta ao cache toda célula que as fórmulas do destino usam, e as áreas grandes são percorridas pelas células da origem (384-387). O teto é de 50.000 células novas por parte de vínculo (307, 631), mas o atacante pode criar quantas partes quiser. O Worker grava o arquivo (334-339), e o professor vê os valores ao abrir a planilha ou ao descompactá-la.

Reprodução mental. Um professor com edição na própria planilha cria uma fórmula com referência externa a `../../ADMINISTRATIVO/<pasta>/[Arquivo.xlsx]Planilha1!A1:Z3000`, ou edita o `Target` no .rels dentro do ZIP (no .xlsb, o .rels também é XML), e salva. Salvar o próprio destino não dispara atualização (observedLinkFileV1, link-rules-v1.ts:382-393). Mas a conferência das 03:00, o 'Conferir tudo' ou uma nova planilha criada na pasta pedem a atualização completa (onlySources null). Na rodada seguinte o Worker baixa o arquivo administrativo e grava os valores na planilha do professor.

Limites reais, que reduzem mas não eliminam o risco:
- O atacante precisa ter edição numa planilha de destino.
- Precisa saber o caminho e o nome da aba. Não há como listar pastas: itemByPath só devolve arquivos (graph-links-v1.ts:40), e aba inexistente dá `sheet-missing`.
- A origem tem de ter até 8 MiB e ser legível pelo SheetJS.
- Pode levar até cerca de 24 h.
- O repositório é público e documenta a estrutura de pastas (por exemplo `ADMINISTRATIVO/LINHA DO TEMPO/2026/RELAÇÃO 2026.xlsb`, NOTAS_ONEDRIVE_SYNC.md:81), o que facilita adivinhar caminhos.

Por que alta. Um funcionário autenticado com o menor privilégio do fluxo (edição de uma planilha) passa a ler, com a credencial da aplicação, arquivos da secretaria que o OneDrive lhe nega. Isso inclui dados pessoais de menores e documentos administrativos, sem alerta e sem trilha que aponte a origem lida. Não é crítica porque exige um interno, conhecer os caminhos e não tem escrita fora do próprio arquivo.

A correção proposta vai na direção certa, uma lista explícita de origens tratada numa issue [BN][CONTRATO], mas tem dois problemas. Primeiro, ela compara pastas pelo caminho em texto, o que quebra com renomeação e contraria a regra do projeto de guardar fontes pelo ID da Graph (NOTAS_ONEDRIVE_SYNC.md:26). Segundo, ela duplica a regra que linkTargetOfV1 já tem. Abaixo vai a versão completa.

</details>

---

### SEG-002 · MÉDIA · Trava de imagens da demo pública é ineficaz: o hook load nunca recebe as imagens (prova executada)

| Campo | Valor |
|---|---|
| Local | [`build/public-demo-boundary-v1.ts:25-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/build/public-demo-boundary-v1.ts#L25-L35) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`vite.public-demo.config.ts:42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/vite.public-demo.config.ts#L42)<br>[`src/student-portal/portal-demo-app-v1.tsx:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/portal-demo-app-v1.tsx#L14)<br>[`src/shared/brand/school-mark-v1.tsx:7-10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/brand/school-mark-v1.tsx#L7-L10)<br>[`src/features/student-portal/shell/student-shell-v1.css:142`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css#L142) |

**Evidência**

`````ts
Linhas 25-35:
```ts
    load(id) {
      const file = id.split('?')[0]!;
      if (/\.(?:webp|png|jpe?g|svg|gif|avif)$/iu.test(file)) {
        if (
          path.dirname(path.resolve(file)) !== imageDirectory ||
          !PUBLIC_DEMO_IMAGES_V1[path.basename(file)]
        )
          this.error('Unreviewed image in public demo');
      }
      return null;
    },
```
O plugin não tem `enforce: 'pre'` e `load` é um hook do tipo "first": o plugin de núcleo `vite:asset` responde antes e os plugins normais nem são chamados. Prova (Vite 8.3.5, plugin real, build com `rollupOptions.input`): uma entrada com `import img from "./evil.png"` (arquivo fora de src/student-portal/assets) terminou em `BUILD SUCCEEDED; emitted: assets/entry-BvRk9kiK.js, assets/evil-CiECho7S.png`. O hook só recebeu `style.css?inline`. Além disso, todas as imagens reais da demo chegam por caminhos que não passam por `load`: `new URL('./assets/demo-student-boy.webp', import.meta.url)` em src/student-portal/portal-demo-app-v1.tsx:14, `new URL('../../student-portal/assets/school-logo.webp', import.meta.url)` em src/shared/brand/school-mark-v1.tsx:7-10 e `url(...)` de CSS em src/features/student-portal/shell/student-shell-v1.css:142 e :691. Nenhum teste exercita o plugin: grep por 'Unreviewed image' e por 'publicDemoBoundary' em tests/ não encontra nada. `PUBLIC_DEMO_IMAGES_V1` (linha 7) é exportado, mas só é usado no próprio arquivo.
`````

**Problema**

O plugin `publicDemoBoundaryV1` (registrado em vite.public-demo.config.ts:42) tenta barrar imagens não revisadas no hook `load` (linhas 25-35):
```ts
    load(id) {
      const file = id.split('?')[0]!;
      if (/\.(?:webp|png|jpe?g|svg|gif|avif)$/iu.test(file)) {
        if (path.dirname(path.resolve(file)) !== imageDirectory || !PUBLIC_DEMO_IMAGES_V1[path.basename(file)])
          this.error('Unreviewed image in public demo');
```
`load` é um hook do tipo "first", e o plugin não tem `enforce: 'pre'`. O plugin de núcleo `vite:asset` fica antes dos plugins normais e responde ao `load` de qualquer import de imagem, então este hook nunca é chamado para imagens. As imagens reais da demo nem passam por `load`: chegam por `new URL('./assets/demo-student-boy.webp', import.meta.url)` (src/student-portal/portal-demo-app-v1.tsx:14), por `new URL('../../student-portal/assets/school-logo.webp', import.meta.url)` (src/shared/brand/school-mark-v1.tsx:7-10) e por `url(...)` de CSS (src/features/student-portal/shell/student-shell-v1.css:65, 142 e 691).

Prova reexecutada nesta verificação (Vite 8.3.5, plugin real, build com write:false): uma entrada com `import img from './evil.png'`, arquivo fora de src/student-portal/assets, terminou em `BUILD SUCCEEDED; emitted: ... assets/evil-CiECho7S.png`, e o hook `load` só recebeu o style.css.

Consequência: o controle que deveria impedir imagens não revisadas no bundle público ("never copy public/ wholesale", linha 6) não barra nenhuma imagem. Qualquer componente compartilhado que passe a importar outra imagem, inclusive um retrato não sintético, é publicado na demo pública sem erro. Só a checagem em `buildStart` (18-24) funciona, e ela confere os 4 arquivos aprovados no disco, não o que de fato entra no bundle. Nenhum teste exercita o plugin (grep por 'Unreviewed image' e 'publicDemoBoundary' em tests/ não encontra nada). `PUBLIC_DEMO_IMAGES_V1` (linha 7) é exportado, mas só é usado no próprio arquivo (linhas 19 e 30).

**Correção necessária (passo a passo, linha a linha)**

1) build/public-demo-boundary-v1.ts:7
ANTES: `export const PUBLIC_DEMO_IMAGES_V1: Readonly<Record<string, string>> = {`
DEPOIS: `const PUBLIC_DEMO_IMAGES_V1: Readonly<Record<string, string>> = {`
O grep confirma que não há importador externo; os usos são só as linhas 19 e 30.

2) Logo depois da linha 12, acrescente `const IMAGE_FILE_V1 = /\.(?:webp|png|jpe?g|svg|gif|avif)$/iu;`.

3) Substitua o hook `load` (linhas 25-35) pela verificação do que é realmente emitido, por hash:
```ts
    generateBundle(_options, bundle) {
      const reviewed = new Set(Object.values(PUBLIC_DEMO_IMAGES_V1));
      for (const output of Object.values(bundle)) {
        if (output.type !== 'asset' || !IMAGE_FILE_V1.test(output.fileName)) continue;
        const digest = createHash('sha256').update(output.source).digest('hex');
        if (!reviewed.has(digest)) this.error(`Unreviewed image in public demo: ${output.fileName}`);
      }
    },
```
Mantenha `buildStart` (18-24) e `moduleParsed` (36-43). Esse modo cobre import em JS, `new URL(..., import.meta.url)` e `url()` de CSS. vite.public-demo.config.ts:52 (`assetsInlineLimit: 0`) garante que nenhuma imagem importada vire data: URI. O `data:image/svg+xml` literal de student-shell-v1.css:420 é texto CSS, não um asset emitido, e não é afetado.
Validação já feita nesta verificação: o build com a config real (write:false) e esse `generateBundle` emitiu exatamente demo-student-boy, hero-cover, hero-cover-mobile e school-logo, todos com hash aprovado. O mesmo guard fez falhar o build com evil.png.

4) Teste novo, tests/public-demo/public-demo-boundary.test.ts. Ele é incluído por vitest.config.ts (`tests/**/*.test.{ts,tsx}`):
```ts
// @vitest-environment node
import { readFileSync } from 'node:fs';
import { build, type Plugin } from 'vite';
import { expect, it } from 'vitest';
import { publicDemoBoundaryV1 } from '../../build/public-demo-boundary-v1';

function bundle(bytes: Uint8Array) {
  const fixture: Plugin = {
    name: 'synthetic-demo-image',
    resolveId: (id) => (id === '/synthetic/entry.js' ? id : null),
    load: (id) => (id === '/synthetic/entry.js' ? 'export const ok = 1;' : null),
    buildStart() { this.emitFile({ type: 'asset', fileName: 'assets/x.png', source: bytes }); },
  };
  return build({ configFile: false, envFile: false, publicDir: false, logLevel: 'silent',
    plugins: [fixture, publicDemoBoundaryV1(process.cwd())],
    build: { write: false, rollupOptions: { input: '/synthetic/entry.js' } } });
}
it('rejects an unreviewed image in the public demo bundle', async () => {
  await expect(bundle(new Uint8Array([1, 2, 3]))).rejects.toThrow('Unreviewed image in public demo');
});
it('accepts a reviewed synthetic image', async () => {
  await expect(bundle(readFileSync('src/student-portal/assets/demo-student-boy.webp'))).resolves.toBeDefined();
});
```

5) Validação: `npx vitest run tests/public-demo/public-demo-boundary.test.ts`, `npm run typecheck` (tsconfig.public-demo.json inclui o arquivo) e `npm run build:public-demo:bundle` verde no CI. O CSP da demo (vite.public-demo.config.ts:11) não muda.

**Ganho**

A barreira de privacidade da demo pública passa a funcionar e fica coberta por teste. Remove um export sem uso.

**Risco / cuidados da correção**

Baixo. Se o build da demo hoje emitir alguma imagem fora das 4 aprovadas, ele vai falhar, que é justamente o comportamento desejado; nesse caso, revise a imagem e acrescente o hash ao mapa.

<details><summary>Notas da verificação</summary>

Verificador: O problema é real e foi reproduzido de novo: com o plugin real (Vite 8.3.5), `import img from './evil.png'` foi emitido como assets/evil-CiECho7S.png sem erro, e o `load` só recebeu o style.css. A correção por hash em `generateBundle` também foi validada. Com a config real (vite.public-demo.config.ts, write:false), o build emite exatamente 4 imagens, todas com hash aprovado. A mesma verificação fez falhar a entrada com evil.png. Ajustes: `assetsInlineLimit: 0` está na linha 52 de vite.public-demo.config.ts, não na 48; o hook recebeu `style.css`, e não `style.css?inline`; o teste proposto precisava de um fixture que resolva e carregue a entrada sintética.

</details>

---

### SEG-003 · MÉDIA · “Sair” do Centro não encerra a sessão Microsoft: em computador compartilhado, “Entrar” reabre a conta administrativa sem senha

| Campo | Valor |
|---|---|
| Local | [`functions/[[path]].ts:359-369`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L359-L369) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | X3 |
| Outros locais | [`server/auth/oidc.ts:91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/oidc.ts#L91)<br>[`server/http/security.ts:9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/security.ts#L9)<br>[`public/`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d/public)_headers:2<br>[`src/App.tsx:302`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L302)<br>[`src/App.tsx:541`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L541)<br>[`tests/routes.test.ts:13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/routes.test.ts#L13)<br>[`tests/admin-session-revocation-v1.test.ts:72`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/admin-session-revocation-v1.test.ts#L72) |

**Evidência**

`````ts
functions/[[path]].ts:359-369
async function serveAuthLogoutV1(request: Request, env: ValidEnvV1): Promise<Response> {
  method(request, ['POST']);
  enforceWriteOrigin(request, env);
  const session = await readSession(request, env).catch(() => null);
  if (session?.sid) await revokeSessionV1(env, session.sid, session.exp);
  const headers = new Headers({ Location: env.OFFICIAL_ORIGIN });
  headers.append('Set-Cookie', clearCookie(SESSION_COOKIE));
  headers.append('Set-Cookie', clearCookie(AUTH_COOKIE));
  return new Response(null, { status: 303, headers });
}
server/auth/oidc.ts:91  ...(options.loginHint ? { login_hint: options.loginHint } : { prompt: 'select_account' }),
server/auth/session-revocation-v1.ts:6-9 (comentário): 'A copy of the cookie kept on a shared computer stops working...'
server/http/security.ts:9 e public/_headers:2: "... form-action 'self'; ..."
`````

**Problema**

O logout só apaga os cookies do Centro e revoga o sid. A sessão do Entra ID (cookies do login.microsoftonline.com) continua viva no navegador. Na próxima vez que alguém clicar em “Entrar” no mesmo computador (/auth/login com prompt=select_account), o seletor mostra a conta do administrador anterior e, ao escolhê-la, o SSO conclui sem senha nem MFA, entregando uma sessão ADMINISTRADOR completa (Grupos, Acessos, Painel do Aluno, Banco). O próprio código declara o computador compartilhado como ameaça (comentário da revogação), mas a revogação cobre só a cópia do cookie, não a sessão do provedor de identidade.

**Correção necessária (passo a passo, linha a linha)**

1) functions/[[path]].ts:365 — mandar o navegador ao logout do Entra.
ANTES: const headers = new Headers({ Location: env.OFFICIAL_ORIGIN });
DEPOIS:
  const signOut = new URL(`https://login.microsoftonline.com/${env.TENANT_ID}/oauth2/v2.0/logout`);
  const headers = new Headers({ Location: signOut.toString() });
Sem post_logout_redirect_uri a Microsoft mostra a própria página de saída (nenhum texto novo no Centro). Para voltar ao Centro depois, acrescentar signOut.searchParams.set('post_logout_redirect_uri', env.OFFICIAL_ORIGIN) somente depois de registrar essa URL no app Web do Entra — alteração de aplicação Entra que, pelo AGENTS.md, exige autorização explícita.
2) CSP: o “Sair” é um <form method=post action=/auth/logout> (src/App.tsx:302 e :541) e os navegadores aplicam form-action também ao 303 que segue o POST. Em server/http/security.ts:9 e public/_headers:2 trocar "form-action 'self'" por "form-action 'self' https://login.microsoftonline.com". Os CSPs do Portal (workers/student-portal/edge/[[path]].ts:120 e build-edge.mjs:45 ASSET_CSP_V1) não mudam porque o Portal não usa Entra; registrar na PR que essa diferença é intencional. Nada de 'unsafe-inline'; o hash do React Aria permanece.
3) Testes: tests/routes.test.ts (pedido de logout em :13) e tests/admin-session-revocation-v1.test.ts:72 — ajustar a expectativa de Location para começar com https://login.microsoftonline.com/<TENANT_ID>/oauth2/v2.0/logout e manter a verificação dos dois Set-Cookie de limpeza e da revogação. tests/admin-rate-limit-v1.test.ts:142 não muda.
4) Validação: em produção, Entrar → Sair → Entrar: a Microsoft deve pedir credencial; DevTools sem violação de CSP form-action.
Alternativa se o responsável não quiser derrubar Outlook/Teams web no mesmo navegador: manter o logout local e, em server/auth/oidc.ts:91, usar prompt: 'login' no /auth/login do Centro (exige credencial a cada entrada; não mexe na CSP).

**Ganho**

Fecha a reentrada sem credencial em computadores compartilhados e completa a intenção já documentada da revogação de sessão.

**Risco / cuidados da correção**

“Sair” passa a encerrar a sessão Microsoft do navegador inteiro (Outlook/Teams web pedem login). Se a CSP não for ajustada junto, o redirecionamento é bloqueado e o usuário vê página em branco (com os cookies já limpos).

<details><summary>Notas da verificação</summary>

Verificador: O problema existe no código atual. serveAuthLogoutV1 (functions/[[path]].ts:359-369) só revoga o sid e limpa os dois cookies do Centro, depois redireciona para OFFICIAL_ORIGIN. Nada encerra a sessão do Entra. authorizationUrl (server/auth/oidc.ts:91) usa prompt=select_account quando não há loginHint, e o seletor conclui por SSO enquanto o cookie do login.microsoftonline.com estiver válido. O comentário de session-revocation-v1.ts:6-9 coloca o computador compartilhado como ameaça. A correção proposta está certa: o 'Sair' é um <form method=post action=/auth/logout> (src/App.tsx:302 e :541), e o Chrome aplica form-action ao redirecionamento 303 que segue o POST. Por isso é preciso acrescentar https://login.microsoftonline.com em form-action em server/http/security.ts:9 e em public/_headers:2, sem tocar no hash do React Aria nem usar 'unsafe-inline'. Também está certa a exigência de autorização para registrar post_logout_redirect_uri no app Entra. Os testes citados (tests/routes.test.ts:13 e tests/admin-session-revocation-v1.test.ts:72) existem. O teste workerd admin-pages-rate-limit.workerd.ts:142 só confere 303 e Max-Age=0 e não muda. Severidade média é justa: exige computador compartilhado e sessão Entra ainda viva, mas entrega uma sessão ADMINISTRADOR completa. O achado não está fora de escopo.

</details>

---

### SEG-004 · MÉDIA · Autorização do coletor em um clique permite phishing de pareamento (vincular o computador de um atacante)

| Campo | Valor |
|---|---|
| Local | [`server/collector/routes-v1.ts:240-373`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L240-L373) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X4 |
| Outros locais | [`server/collector/pairing-store-v1.ts:93-145`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/pairing-store-v1.ts#L93-L145)<br>[`migrations/collector/0009_atomic_pairing_admission_v2.sql:8-60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0009_atomic_pairing_admission_v2.sql#L8-L60)<br>[`docs/infra/COLLECTOR_AUTH_PREPARATION.md:9-11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/COLLECTOR_AUTH_PREPARATION.md#L9-L11) |

**Evidência**

`````ts
connectPage (242-297) mostra a qualquer ADMINISTRADOR que abra `/frequency-collector/connect?pairing=<id>` o botão 'Autorizar este computador'. O código do Coletor aparece só para conferência (290: `O Coletor deste computador deve estar mostrando o código <strong>${escaped(String(view.display_code))}</strong>. Autorize somente se foi você quem abriu este pedido no Coletor.`). confirmConnect (321-373) valida o cookie CSRF, a sessão e o diretório, mas nada liga o pedido à máquina que o criou. O pareamento é criado de forma anônima por quem tiver qualquer par de chaves (pairingRequest 410-446; verifyCollectorPairingV1 só prova a posse da chave autogerada). docs/infra/COLLECTOR_AUTH_PREPARATION.md:9-11 registra: 'Não há código a digitar, caixa a marcar nem novo login da Microsoft.'
`````

**Problema**

connectPage (routes-v1.ts:242-297) mostra a qualquer sessão ADMINISTRADOR que abra /frequency-collector/connect?pairing=<id> o botão 'Autorizar este computador'. O código do Coletor aparece só para conferência (linha 290). confirmConnect (321-373) valida o cookie CSRF, a sessão e o diretório, mas nada liga o pedido ao computador que o criou. O pareamento é criado de forma anônima por qualquer par de chaves (pairingRequest 410-446; verifyCollectorPairingV1 só prova a posse da chave autogerada). É o phishing clássico de código de dispositivo: o atacante roda o Coletor ou um script na própria máquina, cria o pareamento e envia o browserUrl a alguém da Secretaria. Um clique autoriza o dispositivo do atacante, e o vínculo se renova a cada 5 minutos enquanto essa pessoa estiver no grupo (COLLECTOR_AUTH_PREPARATION.md:14-17). O dispositivo passa então a enviar operações do coletor por handleCollectorFrequencyRequestV2 (frequency-http-v2.ts:111-133), incluindo 'collect', 'incident-collect' e 'student-report-collect' (lista em 151-161): risco de integridade em frequência, ocorrências e relatórios. O único controle é o texto de aviso. O fluxo esperado é o Coletor abrir o navegador no mesmo computador (COLLECTOR_AUTH_PREPARATION.md:8-11), e isso permite ligar o pedido à rede de origem sem perder o clique único.

**Correção necessária (passo a passo, linha a linha)**

Mantém o clique único no fluxo normal e liga o pedido à rede de origem:
1) Migration nova migrations/collector/0019_pairing_origin_scope_v1.sql (BEGIN; SET LOCAL lock_timeout='5s'): `ALTER TABLE collector_auth.pairings ADD COLUMN client_scope text;` e `CREATE OR REPLACE FUNCTION collector_auth.create_pairing_limited_v2(...)` com a mesma assinatura de 0009:8-16, gravando p_scope no INSERT da linha 62-63 (`INSERT INTO collector_auth.pairings(id,...,expires_at,client_scope) VALUES(...,p_scope)`). Grants inalterados, porque a assinatura é a mesma.
2) server/collector/pairing-store-v1.ts: em browserView (93-100), incluir client_scope no SELECT. Em authorize (103-145), receber `clientScope: string` em CollectorPairingAuthorizationV1 (20-24) e acrescentar `AND client_scope=$9` ao CTE pending (120-123), passando o valor como 9º parâmetro.
3) server/collector/routes-v1.ts: em connectPage, depois da linha 255, calcular `const scope = await pairingScopeV1(request, env);`. Se `view.client_scope !== scope`, não mostrar o formulário: devolver `page('Abra este pedido no computador do Coletor', ..., 403)`. Variante menos rígida: só nesse caso exigir que o código de 6 dígitos seja digitado. Em confirmConnect, depois da linha 352, calcular o mesmo scope e passá-lo a runtime.pairings.authorize (372).
4) Pedidos pendentes no deploy ficam com client_scope NULL e seriam recusados, mas expiram em 10 minutos e basta refazer no Coletor. Registrar isso no roteiro.
5) Risco de falso bloqueio em redes dual-stack (o cliente HTTP do Coletor e o navegador saindo por IPv4 e IPv6 diferentes): antes de impor, registrar só o resultado da comparação (igual/diferente, sem IP) e, se houver divergência legítima, preferir a variante de digitar o código.
6) A mudança altera a decisão do responsável de 17/11/2026: registrar na issue e obter confirmação antes de publicar.
7) Testes em tests/collector/routes-v1.test.ts: pedido criado com CF-Connecting-IP A e confirmado com B, recusado (ou exige o código); mesmo IP, um clique continua funcionando. Os testes atuais sem CF-Connecting-IP usam o escopo 'unknown' nos dois lados e continuam passando. tests/collector/pairing-store-v1.test.ts e pairing-admission-v2.integration.test.ts devem passar o clientScope em authorize.
8) Validação: npm run verify e um pareamento real no computador do Coletor.

**Ganho**

Impede que um link enviado por terceiros vincule um dispositivo externo com permissão de escrita em dados de frequência e ocorrências de toda a escola.

**Risco / cuidados da correção**

Médio: muda função SQL e fluxo de autorização; em redes dual-stack pode haver falso bloqueio, mitigado pela variante 'digitar o código quando o IP divergir'.

<details><summary>Notas da verificação</summary>

Verificador: O risco existe e é inerente à decisão de um clique de 17/11/2026. connectPage (routes-v1.ts:242-297) mostra o botão a qualquer ADMINISTRADOR que abra o link, e nada liga o pedido à máquina que o criou: pairingRequest (410-446) é anônimo e só prova a posse de uma chave autogerada. A severidade média se justifica, porque o vínculo dá escrita de frequência, ocorrências e relatórios. A evidência cita uma linha que não existe: frequency-http-v2.ts tem 173 linhas. As operações aceitas pelo coletor passam por handleCollectorFrequencyRequestV2 (111-133), e a lista de operações do coletor aparece em 151-161. A correção precisa tratar os pareamentos já pendentes no deploy, que terão client_scope NULL, e exige confirmação do responsável porque altera a decisão registrada em docs/infra/COLLECTOR_AUTH_PREPARATION.md:3-13.

</details>

---

### SEG-005 · MÉDIA · Revogação de sessão do ADM ("Sair") nunca é lida como revogada: o adaptador converte boolean em 1 e a checagem compara com true

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/persistence/postgres/postgres-database-v1.ts:150-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/postgres-database-v1.ts#L150-L153) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial; reconfirmado por 2ª verificação independente (impacto real) |
| Lote(s) de origem | C14 |
| Outros locais | [`server/auth/session-revocation-v1.ts:50-55`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session-revocation-v1.ts#L50-L55)<br>[`server/auth/session.ts:143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session.ts#L143)<br>[`tests/gradebook/postgres-adapters/postgres-database-v1.test.ts:185-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-adapters/postgres-database-v1.test.ts#L185-L196) |

**Evidência**

`````ts
postgres-database-v1.ts:150-153
  function normalizeValue(column: string, value: unknown): unknown {
    if (value instanceof Date) return value.toISOString();
    if (typeof value === 'bigint') return safeInteger(value);
    if (typeof value === 'boolean') return value ? 1 : 0;

server/auth/session-revocation-v1.ts:50-55 (usa createGradebookPostgresDatabaseV1, ou seja, esta fachada)
  const rows = await db.query<{ revoked: unknown }>(
    'SELECT EXISTS (SELECT 1 FROM admin_session.revoked_v1 WHERE sid=$1) AS revoked',
    [sid],
  );
  return rows[0]?.revoked === true;

O postgres.js 3.4.9 converte o OID 16 em boolean JS (node_modules/postgres/cf/src/types.js:23-28: `parse: x => x === 't'`). O próprio teste fixa a conversão: tests/gradebook/postgres-adapters/postgres-database-v1.test.ts:185 (`available: true`) → :196 (`available: 1`). No snapshot de produção, admin_session.revoked_v1 tem 1 linha e idx_scan 4328: as leituras acontecem, mas sempre voltam como "não revogada".
`````

**Problema**

O EXISTS devolve true. normalizeRow → normalizeValue troca para 1, e `1 === true` é falso, então isRevoked() sempre retorna false. Só a instância que processou o "Sair" bloqueia o cookie, porque revokeSessionV1 grava `revoked: true` no cache em memória dela (session-revocation-v1.ts:176). Em qualquer outro isolate ou colo do Cloudflare, a consulta ao banco diz "não revogada". Uma cópia do cookie, por exemplo num computador compartilhado, continua aceita por session.ts:143 até o fim de `exp` (horas). Isso contradiz o objetivo declarado em session-revocation-v1.ts:5-10. Os testes não pegam a falha porque trocam a porta por um falso (setSessionRevocationPortForTestsV1). Nenhum outro consumidor da fachada compara só com `=== true`: os demais já aceitam 1 (year-reset-v1.ts:175, import-diagnostics-snapshot-v1.ts:130, relational-performance-v2.ts:339, attendance/service-v2.ts:92).

**Correção necessária (passo a passo, linha a linha)**

1) server/auth/session-revocation-v1.ts:49-56. A decisão deixa de depender do valor boolean, que a fachada converte em 1/0 (postgres-database-v1.ts:153).
ANTES:
    isRevoked: (sid) =>
      withDatabase(async (db) => {
        const rows = await db.query<{ revoked: unknown }>(
          'SELECT EXISTS (SELECT 1 FROM admin_session.revoked_v1 WHERE sid=$1) AS revoked',
          [sid],
        );
        return rows[0]?.revoked === true;
      }),
DEPOIS:
    isRevoked: (sid) =>
      withDatabase(async (db) => {
        const rows = await db.query<{ revoked: unknown }>(
          'SELECT 1 AS revoked FROM admin_session.revoked_v1 WHERE sid=$1 LIMIT 1',
          [sid],
        );
        return rows.length > 0;
      }),
Não acrescente filtro por expires_at: a validade já vem do `exp` do cookie, conferido em session.ts:138-142.

2) Não altere normalizeValue em server/gradebook/persistence/postgres/postgres-database-v1.ts:150-153. O teste tests/gradebook/postgres-adapters/postgres-database-v1.test.ts:196 e vários consumidores dependem da conversão para 1/0. O JSDoc avisando para nunca comparar com `=== true` é opcional.

3) Teste de regressão em um arquivo novo, tests/admin-session-revocation-postgres-v1.test.ts. Precisa ser um arquivo separado porque o vi.mock vale para o arquivo inteiro e não deve afetar os testes atuais com memoryPort. O teste passa pela fachada real, incluindo normalizeRow:

// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';

const driver = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[] }));
vi.mock('../server/gradebook/persistence/postgres/postgres-database-v1', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../server/gradebook/persistence/postgres/postgres-database-v1')>();
  return {
    ...actual,
    createGradebookPostgresDatabaseV1: async () =>
      actual.createGradebookPostgresDatabaseFromSqlV1({
        unsafe: async () => Object.assign([...driver.rows], { count: driver.rows.length }),
        end: async () => undefined,
      } as never),
  };
});

import { isSessionRevokedV1, setSessionRevocationPortForTestsV1 } from '../server/auth/session-revocation-v1';
import { testEnv } from './fixtures';

const env = { ...testEnv, PROD_DB: { connectionString: 'postgres://synthetic' } } as never;
const exp = Math.floor(Date.now() / 1000) + 3600;
afterEach(() => setSessionRevocationPortForTestsV1(undefined));

it('lê como revogada a sessão gravada no banco, atravessando a fachada real', async () => {
  setSessionRevocationPortForTestsV1(undefined); // usa a porta Postgres e limpa o cache
  driver.rows = [{ revoked: 1 }]; // o driver devolve int4 para SELECT 1
  expect(await isSessionRevokedV1(env, 'AAAAAAAAAAAAAAAAAAAAAA', exp)).toBe(true);
});

it('não revoga quando o banco não tem o sid', async () => {
  setSessionRevocationPortForTestsV1(undefined);
  driver.rows = [];
  expect(await isSessionRevokedV1(env, 'BBBBBBBBBBBBBBBBBBBBBB', exp)).toBe(false); // sid diferente: o cache por sid não interfere
});

Rode o primeiro caso também com `driver.rows = [{ revoked: true }]`, que é a forma que o driver entrega para EXISTS. No código atual ele falha, porque a fachada converte em 1 e a comparação é `=== true`; com a correção, passa.

4) Validação: rode `npm run verify` no head final e publique pelo workflow oficial. Depois, em produção: faça login, copie o cookie para outro navegador em outra rede e clique em "Sair" no primeiro. Espere mais de 30 s (NOT_REVOKED_CACHE_MS_V1) e chame /api/me com a cópia. O esperado é 401.

**Ganho**

O controle de segurança passa a funcionar de fato: o logout invalida a sessão em todas as instâncias, não só na que atendeu o "Sair".

**Risco / cuidados da correção**

Baixo. Muda só uma consulta, e o índice PK de sid continua sendo usado.

<details><summary>Notas da verificação</summary>

Verificador: O bug existe. postgres.js 3.4.9 converte o OID 16 em boolean JS (node_modules/postgres/cf/src/types.js:23-28, `parse: x => x === 't'`). Os parsers padrão continuam ativos com fetch_types:false (types.js:184). Na fachada, normalizeValue (postgres-database-v1.ts:153) troca boolean por 1/0, e o teste fixa esse comportamento (postgres-database-v1.test.ts: `available: true` vira `available: 1`). session-revocation-v1.ts:55 compara `rows[0]?.revoked === true`, o que sempre dá false quando a resposta vem do banco. O cache em memória só guarda `revoked: true` na instância que atendeu o "Sair" (revokeSessionV1). Em qualquer outra instância, readSession (session.ts:143) aceita o cookie copiado até `exp`. Os testes de revogação (tests/admin-session-revocation-v1.test.ts) substituem a porta por um falso em memória e por isso não detectam o problema. Os outros `=== true` do repositório (signal-store-v1, health-history-v1, account-*) usam o SQL próprio do Portal, não esta fachada. A severidade alta é justa: um controle de segurança anunciado não funciona entre instâncias. A correção (`SELECT 1 ... LIMIT 1` mais `rows.length > 0`) é mínima e segura. No teste de regressão, use `vi.mock(path, async (importOriginal) => { const actual = await importOriginal(); return { ...actual, createGradebookPostgresDatabaseV1: async () => actual.createGradebookPostgresDatabaseFromSqlV1(...) }; })`. Sem importOriginal, a função FromSql do próprio módulo mockado fica indefinida. O defeito está na comparação em session-revocation-v1.ts:55; as linhas citadas da fachada mostram a causa.

2ª verificação: O defeito existe e ocorre sempre em produção. A severidade justa é média, não alta: explorar a falha exige que o cookie já tenha sido roubado antes, e a janela de uso continua limitada. Conferi no HEAD 3eead67; nesses caminhos ele é idêntico ao f0b1f6c, porque o diff entre os dois não mostra mudança em server/auth nem em server/gradebook/persistence/postgres.

O fluxo completo:
1) POST /auth/logout (functions/[[path]].ts:359-364) chama readSession e, depois, revokeSessionV1(env, sid, exp).
2) revokeSessionV1 (server/auth/session-revocation-v1.ts:176) grava `revoked: true` só no Map em memória do isolate que atendeu o pedido e insere o sid em admin_session.revoked_v1 (linhas 59-63).
3) Em qualquer outro pedido, readSession (server/auth/session.ts:143, `if (session.sid !== undefined && (await isSessionRevokedV1(env, session.sid, exp))) return null;`) consulta postgresRevocationV1.isRevoked. Ele executa `SELECT EXISTS (...) AS revoked` e retorna `rows[0]?.revoked === true` (session-revocation-v1.ts:51-55).
4) Essa consulta passa pela fachada createGradebookPostgresDatabaseV1. O método query chama executeNative, que monta as linhas com `Array.from(result, normalizeRow)` (postgres-database-v1.ts:236). Em normalizeRow, normalizeValue converte boolean com `if (typeof value === 'boolean') return value ? 1 : 0;` (linha 153).
5) O driver postgres 3.4.9 continua convertendo o OID 16 em boolean JS mesmo com `fetch_types: false`. O parser `boolean: { from: 16, parse: x => x === 't' }` está em node_modules/postgres/cf/src/types.js e entra pelo mergeUserTypes em index.js:500. fetch_types só controla a busca dos tipos de array. Portanto EXISTS chega como `true`, vira `1`, e `1 === true` é falso. isRevoked devolve false para qualquer sid lido do banco.
6) O próprio teste da fachada fixa a conversão: tests/gradebook/postgres-adapters/postgres-database-v1.test.ts:185 (`available: true`) espera :196 (`available: 1`). Os testes de revogação substituem a porta por memoryPort (tests/admin-session-revocation-v1.test.ts:26-39) e nunca exercitam esse caminho.
7) O snapshot de produção mostra a tabela ativa: `admin_session.revoked_v1: 1 / ins 1 / del 0 / idx 4328`. As leituras acontecem, mas todas são interpretadas como "não revogada".

Nenhuma outra camada compensa: não há outra checagem de revogação, e o middleware aceita o cookie selado válido até `exp`. O cache em memória só protege o isolate que atendeu o "Sair". No Cloudflare Pages Functions, pedidos de outra rede, colo ou isolate não enxergam esse cache. O resultado é que o recurso anunciado (session-revocation-v1.ts:5-10 e migrations/admin-session/0001_revoked_session_v1.sql) não funciona entre instâncias.

Por que média e não alta:
a) O ataque exige um cookie já copiado, e esse cookie é `__Host-`, HttpOnly e Secure, com CSP estrita sem 'unsafe-inline'. Para tê-lo, o atacante precisa de malware, de acesso físico ao navegador com a sessão aberta ou de outra falha. O "Sair" no próprio computador compartilhado continua apagando o cookie daquele navegador (clearCookie em functions/[[path]].ts:366-367). Quem usa o computador depois não herda a sessão.
b) A falha só faz diferença no caso em que a vítima clica em "Sair" depois do roubo. Se a vítima não sai, o cookie roubado valeria até `exp` de qualquer forma. O sistema volta ao comportamento anterior à decisão A25, sem abrir um acesso novo.
c) A janela é limitada. Sessões com poder de escrita, por papel ou por área, têm teto de 8 h (WRITE_SESSION_MAX_HOURS em session.ts:47, aplicado nas linhas 138-143 e 151-153). Sessões somente leitura vão no máximo a 12 h (SESSION_DURATION_OPTIONS_HOURS = [4, 8, 12]).

É uma falha determinística de um controle de defesa em profundidade em um painel com dados de estudantes. Merece correção prioritária, mas não tem a explorabilidade direta de uma falha alta.

A correção proposta no achado é correta no essencial: `SELECT 1 ... LIMIT 1` mais `rows.length > 0` resolve, usa o índice da PK e não altera a conversão global, da qual dependem year-reset-v1, import-diagnostics-snapshot-v1, relational-performance-v2 e attendance/service-v2. O passo 3 (teste de regressão), porém, está incompleto. Um vi.mock sem importOriginal deixa createGradebookPostgresDatabaseFromSqlV1 indefinida dentro do módulo mockado. Além disso, o cache por sid faz o segundo caso herdar o resultado do primeiro se o mesmo sid for reutilizado. O campo fix traz a versão completa.

</details>

---

### SEG-006 · MÉDIA · Cota administrativa contornável com barra final ou maiúsculas nas rotas de Pages Functions (import-persistence, import-diagnostics, bootstrap)

| Campo | Valor |
|---|---|
| Local | [`server/http/admin-rate-limit-v1.ts:274-280`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L274-L280) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C15 |
| Outros locais | [`functions/api/gradebook/import-persistence.ts:126-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L126-L133)<br>[`functions/api/gradebook/import-diagnostics.ts:146-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-diagnostics.ts#L146-L153)<br>[`functions/api/platform/bootstrap.ts:13-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/platform/bootstrap.ts#L13-L19)<br>[`node_modules/wrangler/templates/pages-template-worker.ts:121-133`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/node_modules/wrangler/templates/pages-template-worker.ts#L121-L133)<br>[`tests/admin-rate-limit-coverage-v1.test.ts:28-46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/admin-rate-limit-coverage-v1.test.ts#L28-L46) |

**Evidência**

`````ts
admin-rate-limit-v1.ts:278-280:
```
const path = new URL(request.url).pathname;
const route = routes[path];
if (!route) return null;
```
A busca é exata e diferencia maiúsculas. Já o roteador de Pages (node_modules/wrangler/templates/pages-template-worker.ts:121-123) usa `match(route.routePath, { end: true })` do path-to-regexp 6.3.0, que por padrão é `sensitive:false` e `strict:false`. Testado localmente com esse pacote: `match('/api/gradebook/import-persistence',{end:true})` aceita '/api/gradebook/import-persistence/' e '/API/Gradebook/Import-Persistence'. A Function functions/api/gradebook/import-persistence.ts:126-133 não confere o pathname (vai de `request.method !== 'POST'` direto para `enforceOfficialOrigin`, `requireAuth` e `authorizeGradebookRuntimeV1`). O mesmo vale para functions/api/gradebook/import-diagnostics.ts:146-153 e functions/api/platform/bootstrap.ts:13-19. O teste tests/admin-rate-limit-coverage-v1.test.ts:28-46 só verifica a grafia canônica.
`````

**Problema**

Uma sessão autenticada com a área 'importacao' consegue chamar `POST /api/gradebook/import-persistence/` (ou a mesma rota com outra caixa) e executar a importação completa sem passar por `limitOperation`, contornando a cota `PORTAL_ADMIN_IMPORT` de 120/min (wrangler.student-portal.jsonc:67). O mesmo vale para gravar snapshots de diagnóstico e para o bootstrap. Autenticação e autorização dos handlers continuam valendo; o que se perde é a proteção contra abuso e DoS (A9) de um script fora de controle ou de uma conta comprometida, justamente na operação mais pesada do Banco.

**Correção necessária (passo a passo, linha a linha)**

1) server/http/admin-rate-limit-v1.ts:278-280
   ANTES:
   ```
   const path = new URL(request.url).pathname;
   const route = routes[path];
   if (!route) return null;
   ```
   DEPOIS:
   ```
   const raw = new URL(request.url).pathname;
   const path = raw.toLowerCase().replace(/\/+$/u, '') || '/';
   const route = routes[path];
   if (!route) return null;
   // Pages also routes other spellings to the same Function; only the canonical one is served.
   if (path !== raw) return denied(path, {}, 404);
   ```
   (Nenhum cliente usa outra grafia: todos chamam as constantes de shared/.)
2) Defesa adicional, opcional: no início de `handle` em functions/api/gradebook/import-persistence.ts:128, de import-diagnostics.ts:151 e de `onRequest` em functions/api/platform/bootstrap.ts:16, acrescente `if (new URL(request.url).pathname !== '<rota>') throw new HttpError(404, 'Not found');`.
3) Testes: em tests/admin-rate-limit-v1.test.ts, inclua casos com '/api/gradebook/import-persistence/' e '/API/GRADEBOOK/IMPORT-PERSISTENCE' esperando 404 e `limitOperation` não chamado. Em tests/admin-rate-limit-coverage-v1.test.ts, acrescente uma asserção de que `guardAdminOperationV1` recusa as variantes de cada caminho da tabela.
4) Validação: `npm run verify`. Em produção, um POST autenticado em '/api/gradebook/import-persistence/' deve responder 404.

**Ganho**

A cota administrativa passa a valer em todas as grafias que o roteador de Pages aceita. Fecha um contorno de rate limit na rota de importação.

**Risco / cuidados da correção**

Baixo: só recusa grafias não canônicas, que nenhum cliente usa.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado no código e no roteador real. public/_routes.json inclui "/api/*", então toda requisição sob /api chega ao middleware. guardAdminOperationV1 (admin-rate-limit-v1.ts:278-280) busca `routes[path]` com o caminho exato e devolve null para qualquer outra grafia, e aí `context.next()` (functions/_middleware.ts:8) entrega a requisição à Function. O template de Pages (node_modules/wrangler/templates/pages-template-worker.ts:119-128) usa `match(route.routePath, { end: true })` do path-to-regexp 6.3.0. Testei com o pacote instalado: '/api/gradebook/import-persistence/' casa com a rota, e a mesma rota com maiúsculas também (sensitive:false, strict:false). Já '/api/gradebook//import-persistence' não casa. O `handle` de functions/api/gradebook/import-persistence.ts:120-133, o de import-diagnostics.ts:146-153 e functions/api/platform/bootstrap.ts:13-20 não conferem o pathname. Para comparação, audit-treatment confere em server/gradebook/http/import-diagnostic-treatment-routes-v1.ts:63, e os demais caminhos passam pelo catch-all com comparação exata. Com uma barra final (ou caixa diferente depois de '/api/'), uma sessão com 'importacao' executa a importação sem `limitOperation` e escapa da cota PORTAL_ADMIN_IMPORT de 120/min (wrangler.student-portal.jsonc:67). Autenticação e autorização continuam valendo. A severidade média é justa. A correção é segura: as constantes de rota são minúsculas e sem barra final (GROUPS_PATH_V1, RECONCILIATION_ROUTE_V1, PUBLIC_DEMO_ADMIN_PATH_V1 e as literais), e nenhum cliente usa outra grafia.

</details>

---

### SEG-007 · MÉDIA · Nome próprio completo com aparência de pessoa real em fixture de teste (repositório público)

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/admin/admin-failure-detail-v1.test.ts:8-12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/admin-failure-detail-v1.test.ts#L8-L12) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | T5 |

**Evidência**

`````ts
Linha 8: `z.object({ name: z.string().max(3) }).safeParse({ name: '<PRENOME SOBRENOME>' })` — o valor real é um prenome + sobrenome em maiúsculas (omitido aqui de propósito); linha 12 repete o prenome em `expect(JSON.stringify(detail)).not.toContain('<PRENOME>')`. Todo o restante do lote usa o padrão 'SYNTHETIC ...' (ex.: http-fixture-v1.ts:87 'SYNTHETIC HTTP ADMIN', read-fixture-v2.ts:50 'SYNTHETIC READ STUDENT'). Varredura do lote encontrou só esta ocorrência.
`````

**Problema**

AGENTS.md proíbe nomes reais de estudantes em código/fixtures; o valor tem formato de nome real de aluno, diferente da convenção sintética, e está em repositório público. Mesmo que seja inventado, não há como provar isso pelo código, e o teste ensina o padrão errado.

**Correção necessária (passo a passo, linha a linha)**

admin-failure-detail-v1.test.ts:8 ANTES `.safeParse({ name: '<nome atual>' })` → DEPOIS `.safeParse({ name: 'SYNTHETIC FULL NAME' })`; :12 ANTES `.not.toContain('<prenome atual>')` → DEPOIS `.not.toContain('SYNTHETIC')`. O teste continua provando que `adminFailureDetailV1` devolve só `{ kind: 'schema', issues: ['name:too_big'] }`. Confirmar com o responsável se o nome corresponde a aluno real; em caso positivo, tratar a remoção do histórico do Git como decisão própria dele. Validação: `npx vitest run tests/student-portal/admin/admin-failure-detail-v1.test.ts`.

**Ganho**

Elimina possível PII pública e alinha o teste à convenção sintética.

**Risco / cuidados da correção**

Nenhum: troca de literal.

<details><summary>Notas da verificação</summary>

Verificador: Conferido: admin-failure-detail-v1.test.ts:8 usa um prenome e sobrenome com aparência de nome real, e :12 repete o prenome. É a única ocorrência no repositório (git grep), fora da convenção 'SYNTHETIC ...' do restante da suíte, num repositório público, o que contraria a regra do AGENTS.md. A troca de literal é segura e o teste continua provando que `adminFailureDetailV1` devolve só `{ kind: 'schema', issues: ['name:too_big'] }`. Severidade média aceitável diante da incerteza sobre a origem do nome. O relatório não deve reproduzir o valor.

</details>

---

### SEG-008 · BAIXA · Checkouts que guardam o GITHUB_TOKEN no disco e workflow de frequência sem concurrency

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/frequency-postgres-v2.yml:46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/frequency-postgres-v2.yml#L46) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | X6, C01 |
| Outros locais | [`.github/workflows/deploy-student-portal.yml:151-152`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-student-portal.yml#L151-L152)<br>[`.github/workflows/entra-maintenance.yml:518`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L518)<br>[`.github/workflows/frequency-postgres-v2.yml:58-64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/frequency-postgres-v2.yml#L58-L64) |

**Evidência**

`````yaml
frequency-postgres-v2.yml:46:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1

deploy-student-portal.yml:151-152 (job runtime-proof, environment: production, com CLOUDFLARE_DEPLOY_TOKEN):
      - name: Checkout
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1

entra-maintenance.yml:518:
          GRAPH_ACCESS_TOKEN="$token"             ENTRA_MAINTENANCE_CLIENT_ID="${{ vars.ENTRA_MAINTENANCE_CLIENT_ID }}" ...
`````

**Problema**

Todos os outros checkouts usam `persist-credentials: false`; estes dois não. Neles o GITHUB_TOKEN fica gravado em .git/config, legível por qualquer script ou dependência executada no job. No runtime-proof, o job roda `npm run verify` (todo o código e os testes do repositório) num ambiente que também recebe CLOUDFLARE_DEPLOY_TOKEN. O token é só `contents: read`, por isso a severidade é baixa, mas a exceção quebra o padrão do repositório. O frequency-postgres-v2.yml também não tem `concurrency`: cada push num PR dispara mais 3 jobs com PostgreSQL sem cancelar os anteriores. O artefato dele (linhas 58-64) fica com a retenção padrão de 90 dias. E entra-maintenance.yml:518 interpola `${{ vars.* }}` direto no `run:`, enquanto o resto do arquivo passa valores por `env:`.

**Correção necessária (passo a passo, linha a linha)**

1) frequency-postgres-v2.yml:46: ANTES `      - uses: actions/checkout@3d3c42e5…` → DEPOIS o mesmo `uses:` seguido de `        with:\n          persist-credentials: false`. Se o achado 'Suítes nativas…' for aplicado, isso vai junto para o novo job.
2) deploy-student-portal.yml:152: acrescentar `        with:\n          persist-credentials: false`. O passo da linha 164 usa `git ls-remote origin`, que funciona sem credencial porque o repositório é público.
3) frequency-postgres-v2.yml, depois da linha 17: `concurrency:\n  group: frequency-postgres-${{ github.event.pull_request.number || github.ref }}\n  cancel-in-progress: true`. Na linha 64, acrescentar `          retention-days: 14`.
4) entra-maintenance.yml:518: acrescentar ao bloco `env:` do passo (linhas 454-459) `ENTRA_MAINTENANCE_CLIENT_ID: ${{ vars.ENTRA_MAINTENANCE_CLIENT_ID }}`, `WEB_APPLICATION_OBJECT_ID: ${{ vars.WEB_APPLICATION_OBJECT_ID }}` e `GRAPH_APPLICATION_OBJECT_ID: ${{ vars.GRAPH_APPLICATION_OBJECT_ID }}`, e trocar na linha 518 por `"$ENTRA_MAINTENANCE_CLIENT_ID"` etc.
5) Validação: `bash infra/validation/run-actionlint.sh`. Rodar o workflow de frequência num PR e o runtime-proof por dispatch.

**Ganho**

Padroniza a higiene de credenciais nos workflows e reduz jobs duplicados por push.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C01** — Endurecimento de workflows: token persistido em jobs que executam o código do repositório e expressão ${{ vars.* }} interpolada em run: ([`.github/workflows/deploy-student-portal.yml:151-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-student-portal.yml#L151-L165))

  Correção proposta por esse lote:

  1) deploy-student-portal.yml:152, depois de `uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1`, acrescente:
  ```yaml
          with:
            persist-credentials: false
  ```
  (o `git ls-remote origin` da linha 164 funciona anonimamente porque o repositório é público).
  2) frequency-postgres-v2.yml:46, a mesma alteração.
  3) entra-maintenance.yml:455-459: acrescente ao `env:` do passo "Repair orphan certificate…":
  ```yaml
            ENTRA_MAINTENANCE_CLIENT_ID: ${{ vars.ENTRA_MAINTENANCE_CLIENT_ID }}
            WEB_APPLICATION_OBJECT_ID: ${{ vars.WEB_APPLICATION_OBJECT_ID }}
            GRAPH_APPLICATION_OBJECT_ID: ${{ vars.GRAPH_APPLICATION_OBJECT_ID }}
  ```
  e, na linha 518, troque `"${{ vars.ENTRA_MAINTENANCE_CLIENT_ID }}"`, `"${{ vars.WEB_APPLICATION_OBJECT_ID }}"` e `"${{ vars.GRAPH_APPLICATION_OBJECT_ID }}"` por `"$ENTRA_MAINTENANCE_CLIENT_ID"`, `"$WEB_APPLICATION_OBJECT_ID"` e `"$GRAPH_APPLICATION_OBJECT_ID"`.
  4) Validação: actionlint (job static) e, para o item 3, um `workflow_dispatch` de `repair-orphan` em estado limpo, que deve terminar com `status=already-clean`.

</details>

<details><summary>Notas da verificação</summary>

Verificador: Verificado. Os únicos checkouts do próprio repositório sem `persist-credentials: false` são frequency-postgres-v2.yml:46 e deploy-student-portal.yml:151-152 (job runtime-proof, environment production, que roda `npm run verify` com CLOUDFLARE_DEPLOY_TOKEN no ambiente). Todos os outros, inclusive os de terceiros em student-photo-codec-proof.yml e cloudflare-on-demand.yml, têm a opção. frequency-postgres-v2.yml não tem bloco `concurrency`, e o upload (58-64) fica sem `retention-days`. entra-maintenance.yml:518 interpola `${{ vars.* }}` direto no `run:`, enquanto o resto do arquivo usa `env:` (linhas 106-109, 148-150 etc.). O risco é baixo, já que vars são controladas pelo dono, e o achado é de padronização. O `git ls-remote origin` da linha 164 funciona sem credencial porque o repositório é público. Severidade baixa adequada.

</details>

---

### SEG-009 · BAIXA · "Sair" revoga o sid só até o exp do cookie atual; uma cópia selada antes de encurtar a duração volta a valer depois

| Campo | Valor |
|---|---|
| Local | [`functions/[[path]].ts:359-369`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L359-L369) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | C02 |
| Outros locais | [`server/auth/session.ts:83-98`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session.ts#L83-L98)<br>[`server/auth/session.ts:137-170`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session.ts#L137-L170)<br>[`server/auth/session-revocation-v1.ts:57-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session-revocation-v1.ts#L57-L69)<br>[`server/auth/session-revocation-v1.ts:171-191`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/session-revocation-v1.ts#L171-L191)<br>[`tests/admin-session-revocation-v1.test.ts:64`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/admin-session-revocation-v1.test.ts#L64) |

**Evidência**

`````ts
functions/[[path]].ts:363-364:
  const session = await readSession(request, env).catch(() => null);
  if (session?.sid) await revokeSessionV1(env, session.sid, session.exp);
functions/[[path]].ts:412-423 (troca de duração): `reconfigureApplicationSession(currentSession, input.durationHours, now)` sela um cookie NOVO com o MESMO sid.
server/auth/session.ts:83-87: "changing the length keeps it (the same session)" `sid: sid ?? newSessionIdV1()`, `exp: authenticatedAt + hours * 60 * 60`.
server/auth/session-policy.ts:7 `SESSION_DURATION_OPTIONS_HOURS = [4, 8, 12]`.
server/auth/session-revocation-v1.ts:65-67: a cada "Sair" `DELETE FROM admin_session.revoked_v1 WHERE expires_at < statement_timestamp()`; :176 o cache da instância também só vale `until: expiresAtSeconds * 1000`.
`````

**Problema**

A revogação grava expires_at = exp do cookie apresentado no logout (functions/[[path]].ts:363-364). O mesmo sid pode existir em cópias com exp maior: ao trocar a duração de 8 h para 4 h (POST /api/platform/settings/session, [[path]].ts:411-420), reconfigureApplicationSession mantém o sid (server/auth/session.ts:84) e sela exp = authenticatedAt + 4 h; uma cópia anterior (8 h) do cookie continua válida criptograficamente. Depois do exp curto, a linha de admin_session.revoked_v1 é apagada no próximo 'Sair' de qualquer pessoa (session-revocation-v1.ts:65-67) e o cache da instância expira (:176), então a cópia antiga volta a abrir o Centro até o seu próprio exp (até 4 h a mais). O mesmo vale quando readSession limita o exp a 8 h por área aberta (session.ts:149-160) e a área é retirada depois. Requer cookie já copiado (HttpOnly), por isso o impacto é baixo, mas a promessa da A25 ('a copy of this cookie stops working', [[path]].ts:362) não se cumpre nesse caso.

**Correção necessária (passo a passo, linha a linha)**

1. functions/[[path]].ts: acrescentar SESSION_DURATION_OPTIONS_HOURS ao import já existente de '../server/auth/session-policy' (ou usar a constante 12 com comentário).
2. functions/[[path]].ts:363-364:
ANTES:
  const session = await readSession(request, env).catch(() => null);
  if (session?.sid) await revokeSessionV1(env, session.sid, session.exp);
DEPOIS:
  const session = await readSession(request, env).catch(() => null);
  if (session?.sid) {
    // Every copy of this sid was sealed from the same sign-in: none outlives the longest length.
    const longest = (session.authenticatedAt ?? session.exp) + Math.max(...SESSION_DURATION_OPTIONS_HOURS) * 60 * 60;
    await revokeSessionV1(env, session.sid, Math.max(session.exp, longest));
  }
   Sem migration: a linha de revoked_v1 passa a viver no máximo 12 h desde o login.
3. tests/admin-session-revocation-v1.test.ts:80: ANTES `expect(memory.revoked.get(session.sid!)).toBe(session.exp);` → DEPOIS `expect(memory.revoked.get(session.sid!)).toBe(session.authenticatedAt! + 12 * 60 * 60);`.
4. Novo caso no mesmo arquivo: selar sessão de 8 h (cópia A), obter cookie B com reconfigureApplicationSession(A, 4) e seal, fazer logout com B, conferir que o port.revoke recebeu authenticatedAt + 12 h; avançar o relógio (vi.setSystemTime) para depois do exp de B, chamar revokeSessionV1 com outro sid (dispara a purga do port de memória, se simulada) e confirmar que readSession com A continua null.
Validação: `npm run verify`; manual: duas sessões do mesmo login (cookie copiado em outro navegador), encurtar a duração em uma, sair, aguardar o exp curto e confirmar 401 em /api/me na outra.

**Ganho**

Fecha a janela em que uma cópia de cookie de administrador volta a valer depois de "Sair".

**Risco / cuidados da correção**

Muito baixo: só aumenta a validade da linha de revogação (no máximo 12 h desde o login).

<details><summary>Notas da verificação</summary>

Verificador: O mecanismo existe: functions/[[path]].ts:363-364 revoga até session.exp do cookie apresentado; reconfigureApplicationSession (server/auth/session.ts:91-99) sela um cookie novo com o mesmo sid (:84) e exp menor; server/auth/session-revocation-v1.ts:65-67 apaga linhas vencidas a cada 'Sair' e isRevoked (:52) só consulta a existência da linha; o cache local vale até expiresAtSeconds (:176). Logo, uma cópia do cookie antigo (8 h) volta a valer depois do exp curto (4 h) quando outra pessoa fizer logout. Porém a exploração exige uma cópia já exfiltrada do cookie HttpOnly antes da troca de duração (no mesmo navegador o Set-Cookie substitui o cookie) e que a troca seja para uma duração menor; o cenário com área aberta/retirada é ainda mais improvável. Severidade rebaixada para baixa. A correção proposta está certa, mas quebra a asserção existente em tests/admin-session-revocation-v1.test.ts:80 (`expect(memory.revoked.get(session.sid!)).toBe(session.exp)`), que o roteiro não citava.

</details>

---

### SEG-010 · BAIXA · /api/platform/settings/session lê o corpo inteiro sem limite nem checagem de Content-Type (única rota que não usa readBoundedJson)

| Campo | Valor |
|---|---|
| Local | [`functions/[[path]].ts:399-409`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L399-L409) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | X3 |
| Outros locais | [`server/http/admin-rate-limit-v1.ts:36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L36)<br>[`src/platform/pages.tsx:95-99`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L95-L99) |

**Evidência**

`````ts
functions/[[path]].ts:399-401
  enforceWriteOrigin(request, env);
  requireCapability(capabilities, 'platform.settings.write');
  const input = (await request.json().catch(() => null)) as { durationHours?: unknown } | null;
server/http/admin-rate-limit-v1.ts:36
  '/api/platform/settings/session': { methods: ['GET', 'POST'], operation: 'write' },   // sem bodyBytes: a cota também não lê nem limita o corpo
`````

**Problema**

Todas as outras rotas do Centro usam readBoundedJson com teto e exigência de application/json; esta aceita corpo de qualquer tamanho (até o limite da plataforma) e qualquer Content-Type, mantendo tudo em memória. O impacto é limitado (só sessão administrativa com Origin correto), mas é a lacuna de A9 no núcleo de sessão.

**Correção necessária (passo a passo, linha a linha)**

1) functions/[[path]].ts:401:
ANTES: const input = (await request.json().catch(() => null)) as { durationHours?: unknown } | null;
DEPOIS: const input = (await readBoundedJson(request, 256).catch(() => null)) as { durationHours?: unknown } | null;
(importar readBoundedJson de '../server/http/security' junto com enforceOfficialOrigin na linha 43-48). O cliente já envia Content-Type: application/json (src/platform/pages.tsx:99).
2) server/http/admin-rate-limit-v1.ts:36: acrescentar bodyBytes: 256 para que a cota recuse cedo um corpo grande.
3) Teste: em tests/routes.test.ts, POST com corpo > 256 bytes → 400 'Invalid session duration' (o catch vira null) ou 413 se preferir propagar o HttpError.
4) Validação: alterar a duração da sessão em Configurações continua funcionando.

**Ganho**

Fecha a última leitura de corpo sem limite do Centro e uniformiza a validação de entrada.

**Risco / cuidados da correção**

Nenhum para o cliente atual.

<details><summary>Notas da verificação</summary>

Verificador: Conferido. functions/[[path]].ts:401 é a única leitura de corpo sem limite em functions/ e server/: o grep por request.json/text/arrayBuffer/formData só encontra essa linha. A rota não tem bodyBytes em ADMIN_OPERATION_ROUTES_V1 (admin-rate-limit-v1.ts:36), então a cota também não lê nem limita o corpo. O alcance é pequeno, porque platform.settings.write é exclusiva de ADMINISTRADOR (server/auth/capabilities.ts:10-19), daí severidade baixa. A correção funciona: readBoundedJson existe em server/http/security.ts:117-129 e falta só importá-lo na linha 43-48. Com bodyBytes: 256, classificationPayload exige application/json e recusa cedo com 413. O cliente já envia JSON.

</details>

---

### SEG-011 · BAIXA · Migration 0010 e seu teste publicam primeiros nomes reais de professores e o nome de uma planilha real de notas

| Campo | Valor |
|---|---|
| Local | [`migrations/gradebook-simplified/0010_qualitative_corrections_2026_v1.sql:21-155`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0010_qualitative_corrections_2026_v1.sql#L21-L155) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C03 |
| Outros locais | [`tests/gradebook/import/qualitative-corrections-855-migration.test.ts:20-21`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/qualitative-corrections-855-migration.test.ts#L20-L21)<br>[`docs/infra/supabase-reconciliation/migration-map.json:845`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/migration-map.json#L845)<br>[`docs/infra/supabase-reconciliation/review-evidence.json:609`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/review-evidence.json#L609) |

**Evidência**

`````sql
0010:18-33: `INSERT INTO qualitative_correction_855_v1 (professor,turma,disciplina,trimestre,slot,expected_max,...) VALUES ('<NOME_PROFESSOR_1>','6A','ÉTICA',2,12,3000,'2ª ATIVIDADE',6000,'2ª ATIVIDADE','maximum'), ('<NOME_PROFESSOR_2>','6B','RELIGIÃO',1,16,NULL,'EX',NULL,NULL,'suppress'), ... ('<NOME_PROFESSOR_3>','8C','CIÊNCIAS',1,13,3000,'II ATIV',NULL,NULL,'suppress');` (nomes mascarados aqui; no arquivo são os primeiros nomes reais, em maiúsculas). 0010:153-160: `DELETE FROM gradebook.importacao_diagnostico WHERE ano=2026 AND arquivo='NOTAS <NOME_PROFESSOR_1> 2026.xlsb' AND turma_codigo='6A' AND disciplina='ÉTICA' ...`. Verificação por contagem, sem imprimir os nomes: os três nomes aparecem na migration (11, 2 e 1 ocorrências) e em tests/gradebook/import/qualitative-corrections-855-migration.test.ts (fixture `INSERT INTO gradebook.professor (id,ano,nome) VALUES (1,2026,...)`). Em banco vazio a migration não faz nada: 0010:69-72 `IF v_resolved = 0 THEN RETURN; END IF;`.
`````

**Problema**

O repositório é público (AGENTS.md). Nas linhas 21-33, a migration 0010 grava 13 tuplas com o primeiro nome real de três professores (um deles em 11 tuplas), além de turma, componente, trimestre, slot e máximos. Na linha 155, o DELETE em gradebook.importacao_diagnostico usa o nome real de uma planilha de notas, no formato 'NOTAS <NOME> 2026.xlsb'. A fixture da linha 21 de tests/gradebook/import/qualitative-corrections-855-migration.test.ts (INSERT INTO gradebook.professor) repete os três nomes. A migration já foi aplicada (README.md:16; versão 20260918115606 em docs/infra/supabase-reconciliation/migration-map.json:843) e não faz nada em banco vazio (linhas 69-72: IF v_resolved = 0 THEN RETURN). Os nomes não têm função técnica: rótulos sintéticos coerentes com a fixture produzem o mesmo teste. O AGENTS.md cita só dados de estudantes, mas o nome de um servidor ligado à sua alocação também é dado pessoal. A exposição é limitada: são primeiros nomes e alocação, sem notas, e os nomes continuam no histórico do Git e no source_url fixado no commit 17e82f6 (migration-map.json:858).

**Correção necessária (passo a passo, linha a linha)**

1) migrations/gradebook-simplified/0010_qualitative_corrections_2026_v1.sql. Pseudonimizar sem mexer na lógica:
- Linhas 21-33: trocar o primeiro campo de cada tupla por rótulos sintéticos. ANTES `('<NOME_1>','6A','ÉTICA',2,12,3000,...)`, DEPOIS `('PROFESSOR_A','6A','ÉTICA',2,12,3000,...)`. Usar PROFESSOR_B nas 11 tuplas do segundo nome (linhas 22-32) e PROFESSOR_C na linha 33.
- Linha 155: ANTES `AND arquivo='NOTAS <NOME_1> 2026.xlsb'`, DEPOIS `AND arquivo='NOTAS PROFESSOR_A 2026.xlsb'`.
Produção não muda, porque a 0010 não roda de novo, e em banco vazio a migration continua sem efeito.
2) tests/gradebook/import/qualitative-corrections-855-migration.test.ts:21: trocar os três nomes da fixture `(1,2026,...),(2,2026,...),(3,2026,...)` pelos mesmos rótulos, mantendo a ordem dos ids 1/2/3 (os nomes só aparecem nessa linha).
3) Evidência de reconciliação: o arquivo deixa de ser igual ao statement do ledger.
- docs/infra/supabase-reconciliation/migration-map.json:845-855: atualizar git_blob_sha1, canonical_sql_sha256, canonical_sql_trimmed_sha256 e canonical_sql_bytes; manter ledger_body_sha256; trocar certainty/certainty_level 'H' por um nível que registre 'arquivo pseudonimizado após a aplicação; o ledger guarda a versão original'.
- docs/infra/supabase-reconciliation/review-evidence.json:609-614: atualizar blob, sha256, bytes e sha256_trim.
- docs/infra/supabase-reconciliation/REPORT.md:135: ajustar a letra H.
Nenhum teste nem script lê esses arquivos (grep vazio por git_blob_sha1 e migration-map.json em scripts/, tests/ e server/).
4) Não usar stub: ele apagaria a regressão do #855 e a equivalência com o ledger. GRADEBOOK_CURRENT_SCHEMA_PLAN_V1 (server/gradebook/recovery/current-gradebook-schema-v1.ts:83) e as listas de current-state-cleanup-863.test.ts:24 e function-execute-1128.test.ts:71 não mudam.
5) Reescrever o histórico do Git e trocar o source_url de migration-map.json:858 são decisões do responsável; registrar isso na issue.
Validação: para cada nome, `git grep -c -w <nome> -- migrations tests` deve voltar vazio, sem imprimir o nome em logs. Rodar `npx vitest run tests/gradebook/import/qualitative-corrections-855-migration.test.ts`; os outros dois testes que reaplicam a 0010 rodam no CI.

**Ganho**

Tira dados pessoais reais de servidores do código público e passa a cumprir o espírito da regra de dados reais do AGENTS.md, sem efeito em produção.

**Risco / cuidados da correção**

Baixo. A migration não roda de novo em produção. Só o teste e o hash documental mudam.

<details><summary>Notas da verificação</summary>

Verificador: O problema existe. As linhas 21-33 (VALUES) e 155 (nome do arquivo) da 0010 e a linha 21 do teste trazem três primeiros nomes reais. Contei as ocorrências sem imprimir os nomes. Ajustes: (1) a severidade cai para baixa, porque são só primeiros nomes e a alocação profissional, sem notas nem dados de alunos, e a exposição continua no histórico do Git e no source_url fixado em migration-map.json:858; (2) a correção original não considerou que migration-map.json:845-855, review-evidence.json:609-614 e REPORT.md:135 dão certeza H porque o SHA256 do arquivo é igual ao statement do ledger, e editar o arquivo quebra essa evidência; (3) no teste os nomes estão só na linha 21; (4) a opção de stub deve ser evitada, porque apaga a regressão e a equivalência com o ledger.

</details>

---

### SEG-012 · BAIXA · Inventário de rate limits ainda checa colisão só na faixa da #1249 e ignora 3101260, 100715 e 200715 do Portal

| Campo | Valor |
|---|---|
| Local | [`scripts/cloudflare-rate-limit-inventory-v1.ts:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-rate-limit-inventory-v1.ts#L10) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C06 |
| Outros locais | [`wrangler.student-portal.jsonc:58-73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.student-portal.jsonc#L58-L73)<br>[`docs/infra/CLOUDFLARE_OPERATOR.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/CLOUDFLARE_OPERATOR.md) (seção 'Rate-limit preflight for #1249')<br>[`tests/cloudflare-rate-limit-inventory-v1.test.ts:75`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/cloudflare-rate-limit-inventory-v1.test.ts#L75)<br>[`.github/workflows/cloudflare-on-demand.yml:286-291`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/cloudflare-on-demand.yml#L286-L291) |

**Evidência**

`````ts
scripts/cloudflare-rate-limit-inventory-v1.ts:10 `const TARGETS = Array.from({ length: 11 }, (_, index) => String(3101249 + index));` (gera 3101249..3101259)
:265-266 `function namespaceChecksV1(snapshots: SnapshotV1[]): RateLimitInventoryV1['namespaces'] {\n  return TARGETS.map((namespaceId) => {`
:342-344 `result.namespaces = namespaceChecksV1(snapshots);\n  result.complete = true;\n  result.state = 'accessible';`
wrangler.student-portal.jsonc:59-60 `{ "name": "PORTAL_AUTH_GLOBAL", "namespace_id": "100715", ... }`, `{ "name": "PORTAL_AUTH_SUBJECT", "namespace_id": "200715", ... }`
wrangler.student-portal.jsonc:72 `{ "name": "PORTAL_UNKNOWN_PEER", "namespace_id": "3101260", "simple": { "limit": 20000, "period": 60 } }`
`````

**Problema**

scripts/cloudflare-rate-limit-inventory-v1.ts:10 define `const TARGETS = Array.from({ length: 11 }, (_, index) => String(3101249 + index));`, e namespaceChecksV1 (265-283) calcula colisão apenas para esses 11 IDs. Esse escopo foi criado para o preflight da #1249 e está documentado assim em docs/infra/CLOUDFLARE_OPERATOR.md ('the candidate namespace range 3101249–3101259'). Depois disso o Portal passou a ligar 14 namespaces (wrangler.student-portal.jsonc:59-72): os 11 da faixa, mais 100715 (PORTAL_AUTH_GLOBAL), 200715 (PORTAL_AUTH_SUBJECT) e 3101260 (PORTAL_UNKNOWN_PEER, 20000/60 s, consumido por server/student-portal/observability/anonymous-peer-v1.ts:30). Namespaces de rate limit pertencem à conta: outro Worker que ligue o mesmo namespace_id compartilha os contadores, o que pode esgotar a cota do Portal ou diluí-la. Para esses três IDs, o diagnóstico do `/cloudflare portal` nunca conta referências estrangeiras. A tabela 'Namespace alvo' do comentário (.github/workflows/cloudflare-on-demand.yml:286-291) mostra só 11 linhas. A tabela 'Portal / origem' lista os 14 IDs, mas sem a contagem de outros Workers. O campo complete=true descreve a completude da listagem de scripts (linhas 342-344 e doc), não a cobertura de namespaces. Mesmo assim, quem lê o resultado completo pode supor que todos os namespaces do Portal foram checados. Hoje nenhum outro wrangler do repositório declara ratelimits, então não há colisão observada. É uma lacuna latente de cobertura de um diagnóstico manual.

**Correção necessária (passo a passo, linha a linha)**

1) scripts/cloudflare-rate-limit-inventory-v1.ts:265-266. Avaliar a união entre a faixa fixa e todo namespace efetivamente ligado ao Portal (settings e versões ativas), para que bindings futuros entrem automaticamente.
ANTES:
```ts
function namespaceChecksV1(snapshots: SnapshotV1[]): RateLimitInventoryV1['namespaces'] {
  return TARGETS.map((namespaceId) => {
```
DEPOIS:
```ts
function namespaceChecksV1(snapshots: SnapshotV1[]): RateLimitInventoryV1['namespaces'] {
  const portalIds = snapshots
    .filter((snapshot) => snapshot.script === PORTAL)
    .flatMap((snapshot) => snapshot.bindings.map((binding) => binding.namespaceId));
  const targets = [...new Set([...TARGETS, ...portalIds])].sort(
    (a, b) => a.length - b.length || a.localeCompare(b),
  );
  return targets.map((namespaceId) => {
```
O restante da função (267-283) não muda. O estado inicial 'unverified' (303-308) pode continuar usando TARGETS: em qualquer falha o resultado já sai complete=false.
2) tests/cloudflare-rate-limit-inventory-v1.test.ts. A expectativa da linha 75 (`toHaveLength(11)`) continua válida porque o fixture padrão não liga rate limit no Portal. A da linha 110 (namespaces[0] = 3101249) também continua, porque o Portal do fixture só liga 3101249. Acrescentar dois casos: (a) Portal e 'other-worker' ligando '3101260', esperando `{ namespaceId: '3101260', state: 'collision', foreignWorkers: 1 }`; (b) Portal ligando '100715' sozinho, esperando `state: 'portal-only'` e que o 100715 apareça antes de 3101249, pela ordenação por tamanho.
3) docs/infra/CLOUDFLARE_OPERATOR.md (seção 'Rate-limit preflight for #1249'): trocar 'the candidate namespace range 3101249–3101259' por 'the candidate range 3101249–3101259 plus every namespace bound by the Portal'.
4) .github/workflows/cloudflare-on-demand.yml:286-291: nenhuma mudança. O laço já itera `rates.namespaces` e passa a mostrar as linhas extras.
Validação: `npm test -- tests/cloudflare-rate-limit-inventory-v1.test.ts`. Depois, o responsável comenta `/cloudflare portal` numa issue própria e confere que a tabela traz 100715, 200715 e 3101260 com estado 'portal-only'.

**Ganho**

O diagnóstico de colisão passa a cobrir todos os namespaces do Portal, inclusive os que forem acrescentados depois, e deixa de dar garantia falsa de completude para os IDs AUTH e UNKNOWN_PEER.

**Risco / cuidados da correção**

Baixo: só amplia a lista de namespaces avaliados. O contrato de saída continua o mesmo, com mais linhas.

<details><summary>Notas da verificação</summary>

Verificador: O problema existe, mas a severidade estava alta demais e a leitura de complete=true estava imprecisa. TARGETS (linha 10) gera só 3101249..3101259, e namespaceChecksV1 (265-283) calcula colisão apenas para essa faixa. O Portal declara 14 bindings (wrangler.student-portal.jsonc:59-72), e 3101260 (PORTAL_UNKNOWN_PEER, usado em server/student-portal/observability/anonymous-peer-v1.ts:30), 100715 e 200715 nunca passam pela checagem de referência estrangeira. Dois ajustes no texto original: (1) o escopo fixo está documentado como preflight da #1249 ('the candidate namespace range 3101249–3101259', docs/infra/CLOUDFLARE_OPERATOR.md); (2) complete=true descreve a completude da listagem de scripts, não a cobertura de namespaces. A frase 'Any foreign reference ... blocks deployment' vale para esse preflight, não como regra geral. Nenhum outro wrangler do repositório declara ratelimits e o diagnóstico é manual, sem uso como gate, então o risco é latente. Por isso a severidade correta é baixa. A correção proposta está certa e é segura: amplia as linhas avaliadas sem mudar o contrato, e o teste da linha 75 continua válido.

</details>

---

### SEG-013 · BAIXA · Laços sem limite sobre o intervalo de abas de uma referência XTI vinda do arquivo .xlsb (leitura de uso e recálculo dos vínculos)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/formula-references-v1.ts:275-285`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/formula-references-v1.ts#L275-L285) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C12 |
| Outros locais | [`server/gradebook/onedrive-sync/links/formula-references-v1.ts:240-247`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/formula-references-v1.ts#L240-L247)<br>[`wrangler.notas-onedrive-sync.jsonc:16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.notas-onedrive-sync.jsonc#L16) |

**Evidência**

`````ts
formula-references-v1.ts:243-246 `out.xti.push({ book: u32(...), first: i32(data, 8 + i * 12), last: i32(data, 12 + i * 12) });` — valores lidos do BrtExternSheet da planilha.
:281-283 `if (!xti || !part || xti.first < 0) continue; for (let sheet = xti.first; sheet <= Math.max(xti.first, xti.last); sheet++) collector.add(part, sheet, area);` — `last` pode chegar a 2^31−1; collector.add só descarta abas fora da lista (:44-47) depois de iterar.
`````

**Problema**

Os valores first/last de cada XTI vêm do registro BrtExternSheet da própria planilha de destino: formula-references-v1.ts:240-247 e recalc/workbook-model-v1.ts:236-244, ambos com i32, até 2^31−1. (1) Em formula-references-v1.ts:281-283, `for (let sheet = xti.first; sheet <= Math.max(xti.first, xti.last); sheet++) collector.add(part, sheet, area);` itera por todo o intervalo, e collector.add só descarta índices fora da lista do vínculo depois de cada chamada (:44-47). Com `last` próximo de 2^31, uma única referência gasta bilhões de iterações e estoura o limite de CPU da invocação /vinculos (`"cpu_ms": 30000` em wrangler.notas-onedrive-sync.jsonc:16). (2) Em recalc/recalc-v1.ts:368-371, para referência a abas do próprio arquivo, `for (let s = xti.first; s <= xti.last; s++) store.push(s, token);` acrescenta 20 bytes por iteração ao Uint32Array de PrecedentsV1 (:120-138), que dobra de tamanho, e esgota a memória da invocação. Isso só acontece com 'Recalcular células' ligado. Nos dois casos, a atualização de vínculos daquela planilha falha (LINKS-UNREACHABLE ou falha de memória) e é tentada de novo com espera, consumindo CPU ou memória a cada tentativa. O Excel não grava esses valores: a exploração exige um arquivo adulterado numa pasta de destino editável, e o impacto se limita à atualização de vínculos daquela planilha.

**Correção necessária (passo a passo, linha a linha)**

1) formula-references-v1.ts — limitar ao número de abas que o vínculo lista:
 a) Em UseCollectorV1 (:37-72), acrescentar `sheetCount(part: string): number { return this.sheets.get(part)?.length ?? 0; }`.
 b) :282 ANTES `for (let sheet = xti.first; sheet <= Math.max(xti.first, xti.last); sheet++)` DEPOIS:
```ts
const last = Math.min(Math.max(xti.first, xti.last), collector.sheetCount(part) - 1);
for (let sheet = xti.first; sheet <= last; sheet++)
```
O comportamento é idêntico para arquivos válidos (índices fora da lista já eram descartados).
2) recalc/recalc-v1.ts:370 — limitar às abas do modelo. ANTES `for (let s = xti.first; s <= xti.last; s++) store.push(s, token);` DEPOIS:
```ts
const last = Math.min(xti.last, model.sheets.length - 1);
for (let s = xti.first; s <= last; s++) store.push(s, token);
```
(model.sheets é o array de abas do WorkbookModelV1, workbook-model-v1.ts:100.)
Testes: em tests/gradebook/onedrive-sync/links-v1.test.ts, rgce com PtgRef3d apontando para XTI {first: 0, last: 0x7fffffff} conclui rapidamente e registra só a aba 0. Em recalc-v1.test.ts, um caso equivalente para referência interna não esgota a memória. Validar com `npx vitest run` nesses dois arquivos.

**Ganho**

Remove um vetor de exaustão de CPU por arquivo malformado na atualização de vínculos.

**Risco / cuidados da correção**

Muito baixo.

<details><summary>Notas da verificação</summary>

Verificador: O laço existe: formula-references-v1.ts:282 itera de xti.first até `Math.max(xti.first, xti.last)` com valores vindos do arquivo (:243-246, i32 até 2^31−1), e collector.add só descarta a aba depois de cada iteração (:44-47). Exige um .xlsb forjado à mão numa pasta de destino editável, então a severidade baixa é adequada. O achado deixou de fora um laço equivalente e pior em recalc/recalc-v1.ts:368-371. Para referência a abas do próprio arquivo (book não externo), `for (let s = xti.first; s <= xti.last; s++) store.push(s, token)` grava 5×u32 por iteração em PrecedentsV1 (:120-138), dobrando o Uint32Array. Com `last` enorme, a memória (128 MB) se esgota rápido. Esse caminho só roda com 'Recalcular células' ligado. A correção deve cobrir os dois pontos. Campos ajustados.

</details>

---

### SEG-014 · BAIXA · Leitor ZIP próprio infla cada parte da planilha sem teto e só depois confere o tamanho declarado (zip bomb derruba a invocação do vínculo)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/zip-package-v1.ts:107-127`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/zip-package-v1.ts#L107-L127) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X3, C14 |
| Outros locais | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L186)<br>[`server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts:173`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts#L173)<br>[`server/gradebook/onedrive-sync/links/formula-references-v1.ts:93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/formula-references-v1.ts#L93)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:692`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L692) |

**Evidência**

`````ts
zip-package-v1.ts:107-116
async function streamBytesV1(input, transform) {
  const writer = transform.writable.getWriter();
  const written = writer.write(input).then(() => writer.close());
  const [out] = await Promise.all([new Response(transform.readable).arrayBuffer(), written]);
  return new Uint8Array(out);
}
zip-package-v1.ts:118-126
export async function readZipEntryV1(pkg, name) {
  ...
  const inflated = await streamBytesV1(entry.data, new DecompressionStream('deflate-raw'));
  if (inflated.length !== entry.size || crc32V1(inflated) !== entry.crc32)
    throw new ZipFormatError(`checksum mismatch in ${name}`);
Chamadores com conteúdo da planilha: refresh-links-v1.ts:186,192,659,679; recalc/workbook-model-v1.ts:152,173,347,354; formula-references-v1.ts:93. O limite NOTAS_MAX_WORKBOOK_BYTES (sync-coordinator-v1.ts:692) vale só para o arquivo comprimido baixado.
`````

**Problema**

readZipEntryV1 (zip-package-v1.ts:118-127) chama streamBytesV1 (107-116), que junta toda a saída do DecompressionStream em memória (new Response(transform.readable).arrayBuffer()). Só na linha 124 compara inflated.length com entry.size. O tamanho declarado (entry.size, lido do diretório central na linha 88) já é conhecido antes de inflar e nunca é usado como limite. NOTAS_MAX_WORKBOOK_BYTES (padrão 8 MiB, sync-coordinator-v1.ts:692) limita só o arquivo comprimido. Com razão de ~1000:1 do deflate, uma parte xl/externalLinks/externalLinkN.xml/.bin ou xl/workbook.bin pode exigir GB e estoura os 128 MB da invocação. Os chamadores com conteúdo vindo da planilha são refresh-links-v1.ts:186 e 192, recalc/workbook-model-v1.ts e formula-references-v1.ts:93. O XLSX.read do SheetJS (readSourceValuesV1, chamado em run-link-refresh-v1.ts:224, e a leitura de notas) também não tem teto de descompressão. O impacto é limitado. Cada atualização roda numa invocação própria (env.SELF → /vinculos, sync-coordinator-v1.ts:131-143), então o coordenador sobrevive e registra a falha. link-rules-v1.ts:281-284 tenta no máximo 4 vezes (5, 15 e 60 min) e desiste até a próxima mudança ou a conferência das 03:00. Quem edita a planilha consegue derrubar a atualização dela e, eventualmente, pedidos simultâneos no mesmo isolate. Isso é um risco de robustez, sem negação de serviço persistente da sincronização.

**Correção necessária (passo a passo, linha a linha)**

1) server/gradebook/onedrive-sync/links/zip-package-v1.ts: criar `const MAX_PART_BYTES_V1 = 64 * 1024 * 1024;`. A medição em NOTAS_ONEDRIVE_SYNC.md:199 deu de 40 a 80 MB para a invocação inteira. Ajustar ao maior part legítimo medido nas planilhas reais, com folga e abaixo de 128 MB.
2) readZipEntryV1 (linhas 118-127):
ANTES:
  if (entry.method === 0) return entry.data;
  if (entry.method !== 8) throw new ZipFormatError(`unsupported compression in ${name}`);
  const inflated = await streamBytesV1(entry.data, new DecompressionStream('deflate-raw'));
DEPOIS:
  if (entry.size > MAX_PART_BYTES_V1) throw new ZipFormatError(`part too large: ${name}`);
  if (entry.method === 0) return entry.data;
  if (entry.method !== 8) throw new ZipFormatError(`unsupported compression in ${name}`);
  const inflated = await inflateBoundedV1(entry.data, entry.size);
inflateBoundedV1 escreve entry.data no DecompressionStream, lê transform.readable.getReader() em blocos e copia para um Uint8Array(entry.size) pré-alocado. Se o total passar de entry.size (o tamanho declarado pode mentir), faz reader.cancel() e lança ZipFormatError('part too large: ' + name). A conferência de CRC da linha 124 continua. streamBytesV1 passa a ser usado só na compressão de rewriteZipPackageV1:164.
3) Antes de XLSX.read em readSourceValuesV1 (source-values-v1.ts, chamado em run-link-refresh-v1.ts:224) e na leitura de notas, chamar readZipPackageV1(bytes) e recusar quando a soma de entry.size passar de um teto. Isso só percorre o diretório central, sem inflar.
4) Tornar a recusa permanente para não gastar as 4 tentativas. run-link-refresh-v1.ts:349:
ANTES: return result(cause instanceof WorkbookTooLargeError ? 'too-large' : 'failed', codeOfV1(cause));
DEPOIS: const tooLarge = cause instanceof WorkbookTooLargeError || (cause instanceof ZipFormatError && cause.message.includes('part too large'));
        return result(tooLarge ? 'too-large' : 'failed', tooLarge ? 'FILE-TOO-LARGE' : codeOfV1(cause));
O ramo default de link-rules-v1.ts:296-318 deixa o arquivo ocioso até a próxima mudança. Nas fontes, read() já devolve null quando readSourceValuesV1 lança (run-link-refresh-v1.ts:223-227), e a fonte conta como indisponível.
5) Testes em tests/gradebook/onedrive-sync/links-v1.test.ts: (a) ZIP com entry.size declarado de 1 GB → ZipFormatError sem alocar; (b) ZIP com size declarado pequeno e conteúdo que infla mais → abortado durante a leitura; (c) resultado 'too-large'/'FILE-TOO-LARGE' sem nova tentativa. Durante o trabalho, rodar só esse arquivo; no head final, npm run verify.
6) Validação: 'Conferir tudo' no painel Vínculos entre planilhas. As 18 planilhas devem continuar 'unchanged' ou 'written' como antes, e o Histórico não deve mostrar FILE-TOO-LARGE para arquivos legítimos.

**Ganho**

Memória limitada e previsível no Worker de sincronização; um único arquivo malicioso ou corrompido deixa de derrubar a sincronização da escola.

**Risco / cuidados da correção**

Uma planilha legítima com parte acima do teto deixa de sincronizar; escolher o teto com folga e registrar o código no log.

<details><summary>Também apontado por outros lotes (unificado aqui)</summary>

- **C14** — readZipEntryV1 descompacta partes da planilha sem limite e só confere o tamanho declarado no fim; a atualização de vínculos pode estourar a memória do Worker de sincronização ([`server/gradebook/onedrive-sync/links/zip-package-v1.ts:107-127`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/zip-package-v1.ts#L107-L127))

  Correção proposta por esse lote:

  zip-package-v1.ts:
  1) Acima de readZipEntryV1, defina um limite por parte e uma inflação que para no tamanho declarado:
    const MAX_PART_BYTES_V1 = 48 * 1024 * 1024;
    async function inflateBoundedV1(input: Uint8Array, limit: number, name: string): Promise<Uint8Array> {
      const reader = new Blob([input as Uint8Array<ArrayBuffer>]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
      const out = new Uint8Array(limit);
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return out.subarray(0, size);
        if (size + value.length > limit) { await reader.cancel(); throw new ZipFormatError(`part larger than declared: ${name}`); }
        out.set(value, size);
        size += value.length;
      }
    }
  2) readZipEntryV1, linha 123:
    ANTES: const inflated = await streamBytesV1(entry.data, new DecompressionStream('deflate-raw'));
    DEPOIS: if (entry.size > MAX_PART_BYTES_V1) throw new ZipFormatError(`part too large: ${name}`);
            const inflated = await inflateBoundedV1(entry.data, entry.size, name);
    Mantenha a checagem de tamanho e CRC da linha 124. streamBytesV1 continua sendo usado só na compressão (linha 164).
  3) run-link-refresh-v1.ts:348-349 (catch): mapeie esse caso para 'too-large':
    ANTES: return result(cause instanceof WorkbookTooLargeError ? 'too-large' : 'failed', codeOfV1(cause));
    DEPOIS: const tooLarge = cause instanceof WorkbookTooLargeError || (cause instanceof ZipFormatError && /too large|larger than declared/u.test(cause.message)); return result(tooLarge ? 'too-large' : 'failed', codeOfV1(cause));
  4) Teste em tests/gradebook/onedrive-sync/links-v1.test.ts: monte um ZIP sintético em que o diretório central declara size 10 para uma parte cujo deflate gera 1 MB, e espere ZipFormatError ('larger than declared'). Monte outro com size acima de 48 MiB declarado, e espere 'too large' sem inflar.
  5) Validação: `npx vitest run tests/gradebook/onedrive-sync/links-v1.test.ts tests/gradebook/onedrive-sync/recalc-v1.test.ts` e `npm run verify`. Registre na PR que os caminhos SheetJS continuam sem limite próprio.

</details>

<details><summary>Notas da verificação</summary>

Verificador: A falta de teto existe: readZipEntryV1 infla a parte inteira e só depois compara com entry.size. Mas o impacto foi exagerado. Cada atualização de vínculo roda numa invocação própria (refreshLinksV1 via env.SELF em sync-coordinator-v1.ts:131-143; NotasSyncReaderV1 em workers/notas-onedrive-sync/index.ts:427-434). O coordenador não cai: a falha vira 'LINKS-UNREACHABLE'/'failed'. Além disso, link-rules-v1.ts:85-87 e 281-284 limitam a 4 tentativas (5, 15 e 60 min) e depois desistem até a próxima mudança ou a conferência noturna. Não há reprocessamento a cada ciclo nem 'derrubar o alarme do coordenador'. O dano atinge a atualização da própria planilha manipulada e, no máximo, pedidos que dividam o mesmo isolate. A severidade passa para baixa e a correção ganha o tratamento do erro como permanente na linha real (run-link-refresh-v1.ts:349).

</details>

---

### SEG-015 · BAIXA · verifiedPagesContextV1 não usa `write` para autorizar: o servidor não aplica a regra de 'somente leitura' do ADM (falha latente) e a documentação descreve uma checagem que não existe

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin-client/pages-context-v1.ts:25-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin-client/pages-context-v1.ts#L25-L27) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C18 |
| Outros locais | [`src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx:115`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx#L115)<br>[`server/student-portal/admin/api-v1.ts:83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L83)<br>[`server/student-portal/admin/api-v1.ts:143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L143)<br>[`server/student-portal/admin/bulk-v1.ts:100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/bulk-v1.ts#L100)<br>[`server/student-portal/composition/admin-v1.ts:36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/admin-v1.ts#L36)<br>[`server/student-portal/composition/reconciliation-v1.ts:27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/reconciliation-v1.ts#L27)<br>[`server/student-photos/http/runtime-v1.ts:109`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-photos/http/runtime-v1.ts#L109)<br>[`docs/student-photos/ADMIN_HTTP_V1.md:67`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/student-photos/ADMIN_HTTP_V1.md#L67) |

**Evidência**

`````ts
pages-context-v1.ts:25-27:
  const capability = write ? 'platform.settings.write' : 'platform.settings.read';
  const capabilities = capabilitiesForSession(session);
  if (!areas.some((area) => capabilities.includes(areaCapabilityV1(area)))) return 'forbidden';
...e devolve `capability` (linha 34). Regra do cliente em src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx:115-120:
  identity.capabilities.includes('platform.settings.write') ||
  (identity.capabilities.includes('area.painel-do-aluno') && !identity.capabilities.includes('platform.settings.read'))
Checagens a jusante que dependem do rótulo: api-v1.ts:83 `(write && value.capability !== 'platform.settings.write')`, api-v1.ts:143-146 (audit-detail com IP bruto, links-preview, bulk-preview), bulk-v1.ts:100, composition/admin-v1.ts:36, composition/reconciliation-v1.ts:27. Em student-photos/http/runtime-v1.ts:109-121, `mayWriteV1` chama verifiedPagesContextV1(..., true, ...) esperando uma checagem de escrita. A doc docs/student-photos/ADMIN_HTTP_V1.md:67-68 afirma que a capacidade `platform.settings.write` é exigida.
`````

**Problema**

Desde o commit fc6ceb2 (#1513), `verifiedPagesContextV1` não exige mais a capacidade ligada a `write`. Antes, a função fazia `if (!capabilitiesForRoles(session.roles).includes(capability)) return 'forbidden'`. Hoje a linha 25 só escolhe o rótulo (`const capability = write ? 'platform.settings.write' : 'platform.settings.read'`) e a linha 27 exige apenas uma das áreas da rota. Consequências: (a) o servidor não segue a regra do cliente `panelCanWriteV1` (src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx:115-120), em que quem tem `platform.settings.read` sem `.write` fica somente leitura. Para essa pessoa, o ADM esconderia os comandos, mas `/api/student-portal/admin/command` (http/admin/handler-v1.ts:96), a escrita de fotos (student-photos/http/admin-v1.ts:102) e a conciliação (student-identity/reconciliation/http-v1.ts:229) aceitariam a escrita. (b) `mayWriteV1` (student-photos/http/runtime-v1.ts:109-121) equivale a 'pode ler'. (c) docs/student-photos/ADMIN_HTTP_V1.md:67-68 diz que a capacidade `platform.settings.write` é exigida. As checagens `capability !== 'platform.settings.write'` a jusante (admin/api-v1.ts:83 e 143-146, bulk-v1.ts:100, composition/admin-v1.ts:36, composition/reconciliation-v1.ts:27) não são inúteis. Elas marcam o tipo de operação na fronteira do service binding, e um contexto criado para leitura comum é recusado em comando. Mas não verificam a permissão da pessoa. Hoje a falha está latente: em server/auth/capabilities.ts:9-24, só ADMINISTRADOR tem settings.read, e ele também tem settings.write. capabilitiesForSession (34-42) dá a quem recebe área apenas `platform.snapshot.read` e `area.*`, sem settings.read. O defeito passa a valer quando algum papel ou perfil receber settings.read sem write.

**Correção necessária (passo a passo, linha a linha)**

1) shared/platform-contract.ts, depois da linha 38 (areaCapabilityV1): criar a regra única usada pelos dois lados:
   export const areaWriteAllowedV1 = (capabilities: readonly string[], areas: readonly AccessArea[]) =>
     capabilities.includes('platform.settings.write') ||
     (areas.some((area) => capabilities.includes(areaCapabilityV1(area))) && !capabilities.includes('platform.settings.read'));
2) server/student-portal/admin-client/pages-context-v1.ts:25-27
   ANTES:
     const capability = write ? 'platform.settings.write' : 'platform.settings.read';
     const capabilities = capabilitiesForSession(session);
     if (!areas.some((area) => capabilities.includes(areaCapabilityV1(area)))) return 'forbidden';
   DEPOIS:
     const capabilities = capabilitiesForSession(session);
     if (!areas.some((area) => capabilities.includes(areaCapabilityV1(area)))) return 'forbidden';
     if (write && !areaWriteAllowedV1(capabilities, areas)) return 'forbidden';
     const capability = write ? 'platform.settings.write' : 'platform.settings.read';
   (importar areaWriteAllowedV1 de '../../../shared/platform-contract').
3) src/features/student-portal-admin/shared/portal-admin-gate-v1.tsx:115-121: corpo de panelCanWriteV1 → `return areaWriteAllowedV1(identity.capabilities, ['painel-do-aluno']);`.
4) Manter as checagens a jusante (api-v1.ts:83 e 143-146, bulk-v1.ts:100, composition/admin-v1.ts:36, composition/reconciliation-v1.ts:27). Elas continuam marcando o tipo de operação e não custam nada. As assinaturas não mudam; os chamadores ficam como estão: http/admin/handler-v1.ts:76, 96 e 153; student-photos/http/admin-v1.ts:102; student-photos/http/runtime-v1.ts:115 e 130; student-identity/reconciliation/http-v1.ts:206 e 229. `mayWriteV1` passa a ter significado real.
5) docs/student-photos/ADMIN_HTTP_V1.md:67-68: trocar 'capacidade `platform.settings.write`' por 'área da rota (#1513) e, para escrita, a regra areaWriteAllowedV1'.
6) Alternativa, se o responsável decidir que a área sempre concede escrita e que nunca existirá perfil só de leitura: remover o terceiro ramo de panelCanWriteV1 e corrigir a documentação. O importante é que cliente e servidor tenham a mesma regra.
7) Testes: criar tests/student-portal/admin-client/pages-context-v1.test.ts com readSession mockado cobrindo quatro casos: (i) só a área → write=true permitido; (ii) área + settings.read sem write → write=true 'forbidden' e write=false permitido; (iii) ADMINISTRADOR → permitido; (iv) sem área → 'forbidden'. Rodar também tests/student-identity/reconciliation-http-v1.test.ts e, no head final, npm run verify. Com os papéis atuais o resultado é idêntico.

**Ganho**

Autorização de escrita explícita e igual no ADM e no servidor. As cinco checagens a jusante deixam de ser enganosas e a doc passa a corresponder ao código.

**Risco / cuidados da correção**

Baixo: com os papéis atuais o resultado é idêntico (ninguém tem settings.read sem write). O risco está só na escolha semântica do passo 5, que precisa de confirmação do responsável.

<details><summary>Notas da verificação</summary>

Verificador: O defeito existe: o commit fc6ceb2 trocou a checagem de capacidade pela de área, e `write` virou apenas um rótulo. Mas o achado exagera em dois pontos. (1) Está latente: nenhum papel tem settings.read sem settings.write (capabilities.ts:9-24), e as áreas não concedem settings.read (34-42). Por isso 'media' é alto e a severidade fica em baixa. (2) As checagens a jusante não são tautológicas no sentido de 'nunca negam nada': elas recusam um contexto rotulado como leitura usado em comando, servindo de marcador de operação na fronteira do binding. Sugerir removê-las, como no passo 5 original, tiraria uma defesa barata. A correção foi ajustada para manter essas checagens e unificar a regra num só lugar.

</details>

---

### SEG-016 · BAIXA · Diagnóstico de front-end usa só uma chave global de rate limit: um cliente esgota a cota e injeta falsas falhas de navegador

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/composition/observed-self-v1.ts:49-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/observed-self-v1.ts#L49-L83) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C19 |
| Outros locais | [`server/student-portal/observability/signal-buffer-v1.ts:59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/signal-buffer-v1.ts#L59)<br>[`server/student-portal/observability/anonymous-peer-v1.ts:36-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/anonymous-peer-v1.ts#L36-L43) |

**Evidência**

`````ts
observed-self-v1.ts:74-77: `const allowed = await env.PORTAL_AUTH_GLOBAL.limit({ key: 'student-portal:frontend-diagnostic:v1' });` é uma chave fixa compartilhada por todos os clientes (binding de 3000/min). A única proteção de origem é `request.headers.get('origin') !== env.PORTAL_ORIGIN` (linha 51), cabeçalho que qualquer cliente fora do navegador forja. Todas as outras rotas públicas chamam `checkPortalAnonymousV1(env, '<rota>-entry', request)` por par de rede (frequency-v2.ts:116, schedule-v1.ts:106, incidents-v1.ts:95, self-v1.ts:151, 211, 253, 273 e 323); esta não. Cada aceite grava `{ source: 'browser-*', outcome: 'failed' }` no DO (linha 79), limitado a 60 por intervalo pelo buffer (signal-buffer-v1.ts:59).
`````

**Problema**

serveStudentDiagnosticV1 aceita POST anônimo. A única checagem de origem é `request.headers.get('origin') !== env.PORTAL_ORIGIN` (linha 51), que qualquer cliente fora do navegador forja. O único limite é uma chave fixa compartilhada no PORTAL_AUTH_GLOBAL (linhas 74-76, 3000/min por local da Cloudflare). As demais rotas públicas limitam por par de rede (frequency-v2.ts:116, schedule-v1.ts:106, incidents-v1.ts:95, self-v1.ts:151, 211, 253, 273 e 323); esta não. Um único script pode (a) consumir a chave e fazer os diagnósticos legítimos que passam pelo mesmo local receberem 429 e se perderem, e (b) gravar {source: 'browser-*', outcome: 'failed'} no DO (linha 79) até o teto de 60 amostras por intervalo de 5 minutos (signal-buffer-v1.ts:59). Com isso, a revisão de saúde do ADM mostra falhas de navegador inexistentes. O impacto se limita à telemetria usada na triagem.

**Correção necessária (passo a passo, linha a linha)**

1) server/student-portal/composition/observed-self-v1.ts:71-83: antes da chave global, aplique um limite por par num binding de cota baixa que já existe. Não use checkPortalAnonymousV1: ele usa o PORTAL_AUTH_GLOBAL, que é 3000/60 s por chave, e não impediria um único IP de esgotar a chave global. Use o PORTAL_AUTH_SUBJECT (30/60 s por chave, wrangler.student-portal.jsonc:60). DEPOIS:
`if (!env.PORTAL_AUTH_GLOBAL || !env.PORTAL_AUTH_SUBJECT || !env.PORTAL_LIVE) return reply(503); try { await checkPortalOperationV1(env.PORTAL_AUTH_SUBJECT, 'diagnostic-entry', portalAnonymousSubjectV1(request)); const allowed = await env.PORTAL_AUTH_GLOBAL.limit({ key: 'student-portal:frontend-diagnostic:v1' }); if (!allowed.success) return reply(429); await record(env, { source: browserSources[input.category], outcome: 'failed', elapsedMs: 0 }); return reply(204); } catch (error) { return reply(error instanceof PortalRateLimitErrorV1 && error.state === 'rate-limited' ? 429 : 503); }`
Importe checkPortalOperationV1, PortalRateLimitErrorV1 e portalAnonymousSubjectV1 de '../observability/operation-burst-v1'. A chave gerada (sha256 de 'student-portal:operation:v1\0diagnostic-entry\0<par>') não colide com as chaves 'activation'/'qr' do mesmo binding.
2) server/student-portal/observability/metrics-v1.ts:87-111: acrescente 'diagnostic-entry' ao enum de portalOperationBurstMetricV1.operation. Sem isso, emitPortalOperationBurstMetricV1 descarta a métrica em silêncio, embora o limite funcione.
3) Registre a limitação residual: a 30/min por par, o teto de 60 amostras browser-* por intervalo ainda pode ser preenchido por um único par. Esse teto é a contenção existente; diagnóstico de página que falhou ao carregar não tem como ser autenticado.
4) Teste: em tests/observability/frontend-diagnostic-v1.test.ts ou portal-signals-http-v1.test.ts, com um PORTAL_AUTH_SUBJECT falso que responde { success: false }, a resposta deve ser 429 e nada deve ser gravado no DO; outro par continua recebendo 204.
Validação: npm run verify.

**Ganho**

Diagnósticos legítimos deixam de poder ser bloqueados por um único cliente, e o painel de saúde fica menos sujeito a sinais forjados em massa.

**Risco / cuidados da correção**

Baixo: usa o mesmo binding e o mesmo padrão das demais rotas públicas.

<details><summary>Notas da verificação</summary>

Verificador: O problema existe: a chave fixa 'student-portal:frontend-diagnostic:v1' (observed-self-v1.ts:74-76) é a única defesa além do cabeçalho Origin. A correção proposta não resolve. checkPortalAnonymousV1 usa o binding PORTAL_AUTH_GLOBAL, que é 3000/60 s por chave (wrangler.student-portal.jsonc:59), então um único par continuaria podendo gastar 3000/min e esgotar a chave global. O limite por par precisa vir de um binding de cota baixa já existente, o PORTAL_AUTH_SUBJECT (30/60 s). O impacto (b), o teto de 60 amostras por intervalo de 5 min (signal-buffer-v1.ts:59), não é eliminado por limite por par e deve ficar registrado como limitação. Severidade baixa mantida.

</details>

---

### SEG-017 · BAIXA · Durable Object único do live aceita sockets ilimitados por conta e só fecha os expirados quando há publicação

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/live/live-updates-v1.ts:143-186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L143-L186) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | X4 |
| Outros locais | [`server/student-portal/live/live-connect-v1.ts:26-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-connect-v1.ts#L26-L29)<br>[`server/student-portal/composition/self-v1.ts:197-245`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/self-v1.ts#L197-L245)<br>[`server/student-portal/live/live-updates-v1.ts:277-306`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L277-L306) |

**Evidência**

`````ts
Todos os alunos compartilham uma instância: live-connect-v1.ts:28 `env.PORTAL_LIVE.idFromName(`${audience}:2026`)`. Em fetch (143-186), cada conexão é aceita sem teto (170: `this.ctx.acceptWebSocket(server, [parsed.data.audience, ...connectionId])`). O único limite é o rate limit PORTAL_LIVE_ACCOUNT de 120/min por conta (wrangler.student-portal.jsonc). Sockets com prazo vencido só são fechados em publish (252-257) ou quando chega mensagem (322-325). Sockets de segurança não enviam mensagens: o ping é auto-resposta (90-92). Depois do achado da outbox, publish também ficará raro.
`````

**Problema**

Um aluno autenticado e mal-intencionado pode abrir até 120 sockets por minuto, que ficam hibernados no DO único sem expirar. Isso aumenta indefinidamente a lista percorrida em publish e presence para toda a escola e se aproxima do limite de WebSockets por DO, degradando o canal de segurança (revogação imediata) de todos os alunos.

**Correção necessária (passo a passo, linha a linha)**

1) live-updates-v1.ts:170-173: incluir a tag `'account:' + parsed.data.accountId` quando houver accountId. Antes de aceitar: `const own = this.ctx.getWebSockets('account:' + parsed.data.accountId); if (own.length >= 10) own.sort(byAuthorizedAt)[0]?.close(4409, 'too-many-connections');`, ordenando pelo authorizedAt de deserializeAttachment.
2) Fechar sockets expirados nos laços que já leem o attachment: em presence (277-306) e renewSecurity (189-222), `if (Date.parse(identity.expiresAt) <= now) { socket.close(4401, 'authorization-expired'); continue; }`. Também dá para usar um alarm do DO a cada 5 minutos que percorre `getWebSockets('student')`.
3) Testes: em tests/student-portal/runtime/live-updates.workerd.ts, abrir 11 conexões da mesma conta e verificar que só 10 permanecem; um socket expirado é fechado na próxima chamada de presence.
4) Validação: no Painel, a presença continua correta com várias abas abertas (até 10 por conta).

**Ganho**

Limita o consumo do Durable Object compartilhado por uma única conta e mantém a lista de sockets enxuta.

**Risco / cuidados da correção**

Baixo: famílias com mais de 10 abas abertas veriam a mais antiga reconectar.

<details><summary>Notas da verificação</summary>

Verificador: Conferido. Todos os alunos usam a mesma instância (live-connect-v1.ts:26-29, idFromName('student:2026')). fetch (live-updates-v1.ts:143-186) aceita a conexão sem teto por conta. O único limite por conta é PORTAL_LIVE_ACCOUNT, de 120/min (wrangler.student-portal.jsonc:63, aplicado em self-v1.ts:213-214), além do limite anônimo por IP 'live-entry'. Sockets vencidos só são fechados em publish (252-257) ou ao receber mensagem (322-325). presence (285-292) apenas os ignora, sem fechar. Sockets de segurança não disparam webSocketMessage, porque o ping é auto-resposta (90-92). A exploração exige uma conta autenticada mantendo conexões abertas, por isso a severidade baixa é adequada. A correção (tag por conta com teto e fechamento de vencidos em presence/renewSecurity) é proporcional. Detalhe menor: ordenar por authorizedAt pode escolher um socket recém-invalidado (reauthorizeV1 zera authorizedAt). Guardar um connectedAt no attachment deixa a escolha do mais antigo exata.

</details>

---

### SEG-018 · BAIXA · portalSessionJsonV1 entrega frequência, horário e ocorrências sem os cabeçalhos de proteção de portalJsonV1

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/runtime/http-v1.ts:21-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/http-v1.ts#L21-L30) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C20 |
| Outros locais | [`server/student-portal/composition/frequency-v2.ts:93`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/frequency-v2.ts#L93)<br>[`server/student-portal/composition/schedule-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/schedule-v1.ts)<br>[`server/student-portal/composition/incidents-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/incidents-v1.ts)<br>[`workers/student-portal/edge/[[path]].ts:140`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/edge/%5B%5Bpath%5D%5D.ts#L140) |

**Evidência**

`````ts
portalJsonV1 (9-19) define `'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'"`. portalSessionJsonV1 (21-30) só define `'Cache-Control': 'no-store, no-cache, private, must-revalidate', Pragma: 'no-cache', Vary: 'Cookie, Authorization'`. portalSessionJsonV1 responde as leituras com dados pessoais de frequência (composition/frequency-v2.ts:93 `const response = portalSessionJsonV1;`), horário (schedule-v1.ts) e ocorrências (incidents-v1.ts). A borda não acrescenta cabeçalhos às APIs: workers/student-portal/edge/[[path]].ts:140 diz "Health, diagnostics and the student API go to the self service untouched."
`````

**Problema**

O endurecimento é inconsistente: /me (notas) sai com nosniff e CSP restritiva, mas frequência e ocorrências do mesmo aluno não. Hoje o risco é baixo (Content-Type application/json e ORB/CORB nos navegadores atuais), mas a diferença mostra que a política de cabeçalhos de API não está num lugar só, e respostas com PII ficam sem a mesma defesa em profundidade (A4/A7).

**Correção necessária (passo a passo, linha a linha)**

Em runtime/http-v1.ts, extraia `const PORTAL_API_SECURITY_HEADERS_V1 = { 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'" } as const;`, use-o em portalJsonV1 (12-17) e acrescente em portalSessionJsonV1. DEPOIS: `headers: { ...PORTAL_API_SECURITY_HEADERS_V1, 'Cache-Control': 'no-store, no-cache, private, must-revalidate', Pragma: 'no-cache', Vary: 'Cookie, Authorization' }`. Essa CSP de JSON (`default-src 'none'`) não é um dos 4 locais de style-src do AGENTS.md e não usa 'unsafe-inline'. Validação: acrescente asserts de cabeçalho nos testes de frequência, horário e ocorrências (Grep por servePortalFrequencyV2 em tests/) e rode `npm run verify`.

**Ganho**

Todas as respostas JSON de API do Portal passam a ter a mesma proteção e uma única definição de cabeçalhos.

**Risco / cuidados da correção**

Baixo. Só acrescenta cabeçalhos a respostas JSON consumidas por fetch do próprio Portal.

<details><summary>Notas da verificação</summary>

Verificador: portalJsonV1 (runtime/http-v1.ts:9-19) define Referrer-Policy, X-Content-Type-Options e uma CSP restritiva. portalSessionJsonV1 (21-30) define só Cache-Control, Pragma e Vary, e é a função de resposta de frequency-v2.ts:93, schedule-v1.ts:92 e incidents-v1.ts:39. A borda encaminha as APIs sem tocar nos cabeçalhos (workers/student-portal/edge/[[path]].ts:140-158), e workers/student-portal/index.ts não os acrescenta. Nenhum teste fixa o conjunto exato de cabeçalhos dessas respostas. A CSP proposta (`default-src 'none'`) vale para respostas JSON, não é um dos quatro locais de style-src do AGENTS.md e não usa 'unsafe-inline'. Risco atual baixo, como o próprio achado reconhece.

</details>

---

### SEG-019 · BAIXA · Página de erro de entrada mostra qualquer texto vindo do parâmetro correlationId da URL

| Campo | Valor |
|---|---|
| Local | [`src/App.tsx:57-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L57-L62) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| PR #1559 (Conselho) | não afetado pela #1559 |
| Lote(s) de origem | C24 |
| Outros locais | [`functions/[[path]].ts:176-178`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L176-L178)<br>[`functions/[[path]].ts:535`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L535) |

**Evidência**

`````tsx
57 function authFailureFromUrl(): AuthFailure | null {
58   const params = new URLSearchParams(window.location.search);
59   if (params.get('authError') !== '1') return null;
60   const correlationId = params.get('correlationId')?.trim();
61   return { correlationId: correlationId || undefined };
...
273 {correlationId && (
274   <p className="mt-5 break-all text-xs leading-5 text-muted">
275     Correlação: <span className="font-mono">{correlationId}</span>

O servidor só gera UUID: functions/[[path]].ts:535 `const correlationId = crypto.randomUUID();` e :178 `location.searchParams.set('correlationId', correlationId);`
`````

**Problema**

O valor de correlationId sai da query string e aparece sem validação na tela oficial "Entrada não concluída" (Alert danger e botão "Entrar novamente"). O React escapa o HTML, então não há XSS. Mesmo assim, um link montado por terceiros (`/?authError=1&correlationId=Ligue para ...`) exibe texto arbitrário dentro da página institucional autêntica, no domínio oficial. É falsificação de conteúdo, útil para golpes de suporte. O servidor nunca produz nada além de um UUID, então aceitar outro formato não serve a nenhum caso legítimo.

**Correção necessária (passo a passo, linha a linha)**

1) src/App.tsx:56-62: valide o formato antes de exibir.
ANTES:
  const correlationId = params.get('correlationId')?.trim();
  return { correlationId: correlationId || undefined };
DEPOIS:
  const CORRELATION_ID_V1 = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu; // no topo do módulo
  const raw = params.get('correlationId')?.trim();
  return { correlationId: raw && CORRELATION_ID_V1.test(raw) ? raw : undefined };
2) Não mude a linha 273: com o valor validado, o bloco continua igual.
3) Teste: em tests/platform-session-entry.test.tsx, acrescente um caso com `?authError=1&correlationId=texto%20qualquer`. Verifique que "Correlação:" não aparece e que, com um UUID válido, aparece.
4) Rode o arquivo de teste e depois `npm run verify`. O servidor e o contrato ficam como estão.

**Ganho**

Remove um vetor de injeção de texto na página oficial de entrada, sem custo para o caso legítimo.

**Risco / cuidados da correção**

Mínimo. Se o servidor um dia passar a gerar outro formato de correlação, a regex precisa acompanhar.

<details><summary>Notas da verificação</summary>

Verificador: Confirmei no código atual (o HEAD 3eead67 só difere de f0b1f6c em docs e .claude). Em src/App.tsx:57-62, authFailureFromUrl lê `correlationId` da query string sem validar nada, e AuthErrorExperience mostra o valor em 273-276 ('Correlação: ...'). O servidor só gera crypto.randomUUID() (functions/[[path]].ts:535) e o grava com searchParams.set em 177-178. O React escapa o HTML, então não há XSS. Ainda assim, dá para injetar texto arbitrário na página oficial de erro de entrada. A severidade baixa é justa, a regex de UUID cobre o único formato legítimo e nenhum teste ou contrato depende de outro formato (tests/routes.test.ts:182 só confere authError=1).

</details>

---

### SEG-020 · BAIXA · Relatório Smecel é lido por inteiro antes do limite de linhas: falta sheetRows na leitura

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/student-report-reader-v1.ts:207-220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-reader-v1.ts#L207-L220) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C27 |
| Outros locais | [`src/features/gradebook/import/student-report-reader-v1.ts:187`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-reader-v1.ts#L187)<br>[`shared/student-identity/reconciliation-v1.ts:15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-identity/reconciliation-v1.ts#L15) |

**Evidência**

`````ts
student-report-reader-v1.ts:208 `if (!/\.(xlsx|xls|xlsb)$/iu.test(file.name) || file.size === 0 || file.size > 25 * 1024 * 1024) {`
:211-219 `const workbook = xlsx.read(await file.arrayBuffer(), { type: 'array', cellDates: false, cellFormula: true, cellHTML: false, cellNF: false, cellStyles: false, cellText: false, });`
:186-189 `const range = xlsx.utils.decode_range(reference); if (range.s.r !== 0 || range.e.r > REPORT_MAX_ROWS_V1 || range.e.c > 300) { throw new Error('Dimensões do relatório fora do limite permitido.'); }`
shared/student-identity/reconciliation-v1.ts:15 `export const REPORT_MAX_ROWS_V1 = 10000;`
`````

**Problema**

Um arquivo de até 25 MB compactado pode expandir para centenas de milhares de linhas; o SheetJS cria todas as células na memória da aba antes de a dimensão ser verificada. O limite de 10.000 linhas só rejeita depois do custo todo, podendo travar a aba do navegador do administrador (A9). O teto de linhas pode ser imposto já na leitura.

**Correção necessária (passo a passo, linha a linha)**

1) student-report-reader-v1.ts:211-219: acrescentar `sheetRows: REPORT_MAX_ROWS_V1 + 2` às opções. Com isso, uma planilha maior chega com '!ref' truncado em e.r = REPORT_MAX_ROWS_V1 + 1 e a verificação existente (187) continua rejeitando com a mesma mensagem, sem criar o restante das células.
2) Opcional: reaproveitar ACCEPTED_EXTENSIONS/fileExtension de spreadsheet-recognizer.ts em vez do regex local (208).
3) Teste em tests/student-identity/student-report-reader-v1.test.ts: planilha sintética com REPORT_MAX_ROWS_V1 + 5 linhas lida via readStudentReportV1 → erro 'Dimensões do relatório fora do limite permitido.'; planilha no limite continua aceita.

**Ganho**

Rejeição precoce de relatórios superdimensionados e menor pico de memória no navegador.

**Risco / cuidados da correção**

Baixo; conferir que um relatório com exatamente REPORT_MAX_ROWS_V1 linhas de dados continua aceito.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. readStudentReportV1 (207-220) chama xlsx.read sem sheetRows, e a verificação de REPORT_MAX_ROWS_V1 (186-189) só ocorre depois de o SheetJS criar todas as células. Com sheetRows = REPORT_MAX_ROWS_V1 + 2 = 10002, o SheetJS trunca '!ref' para e.r = 10001 quando há mais linhas, e a regra existente (e.r > 10000) continua rejeitando com a mesma mensagem. Um relatório com cabeçalho + 10000 linhas (e.r = 10000) continua aceito. O '+2' é necessário: com '+1' o truncamento aceitaria em silêncio um relatório cortado. O padrão já é usado no leitor de planilhas de professor (WORKBOOK_READ_OPTIONS.sheetRows: 50). A categoria segurança corresponde ao critério A9 (parsing/descompressão de XLSX). Como o arquivo é escolhido pelo próprio administrador autenticado, a severidade baixa é adequada.

</details>

---

### SEG-021 · INFO · revoke_device_admin_v2 recebe p_admin e só testa NULL; o autor da revogação fica registrado apenas 8 dias em attendance.receipt_v2

| Campo | Valor |
|---|---|
| Local | [`migrations/collector/0017_revoke_device_session_v2.sql:14-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0017_revoke_device_session_v2.sql#L14-L26) |
| Categoria | seguranca |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C03 |
| Outros locais | [`migrations/collector/0004_frequency_bridge_v2.sql:30-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0004_frequency_bridge_v2.sql#L30-L42)<br>[`server/attendance/service-v2.ts:1414-1417`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/attendance/service-v2.ts#L1414-L1417)<br>[`migrations/collector/0001_device_authorization.sql:28-39`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0001_device_authorization.sql#L28-L39) |

**Evidência**

`````sql
0017:14-20: `CREATE OR REPLACE FUNCTION collector_auth.revoke_device_admin_v2(p_device uuid,p_tenant uuid,p_admin uuid) ... IF p_admin IS NULL OR p_tenant IS NULL THEN RETURN false; END IF; SELECT grant_id INTO v_grant FROM collector_auth.devices WHERE id=p_device AND tenant_id=p_tenant FOR UPDATE; ... UPDATE collector_auth.devices SET revoked_at=coalesce(revoked_at,clock_timestamp()),generation=generation+1 WHERE id=p_device;`. p_admin só é testado contra NULL e não é gravado. O chamador passa o OID do administrador: server/attendance/service-v2.ts:1414-1417 `SELECT collector_auth.revoke_device_admin_v2($1::uuid,$2::uuid,$3::uuid) AS revoked`, com `[input.deviceId, actor.tenantId, actor.actorId]`. collector_auth.devices (0001:28-39) não tem coluna de autor, e service-v2.ts não grava auditoria para 'revoke-device' (grep por audit/insert perto das linhas 1398-1430 e 2164).
`````

**Problema**

collector_auth.revoke_device_admin_v2(p_device,p_tenant,p_admin) usa p_admin só na guarda `IF p_admin IS NULL ... RETURN false` (0017:17) e não o grava. collector_auth.devices (0001:28-39) só tem revoked_at. O chamador passa o OID do administrador (server/attendance/service-v2.ts:1414-1417). Existe uma trilha: runOperation → finishMutation (service-v2.ts:2311-2347, 2274-2290) grava em attendance.receipt_v2 o actor_id, o request_id, o payload_hash e o result_json com operation='revoke-device' e o deviceId. Mas o receipt_cleanup do job (0016:51-58) apaga recibos com mais de 8 dias sem batch, e revogação nunca gera batch. Depois disso não há como saber quem revogou um coletor, ação que corta a coleta de frequência. A assinatura também sugere um registro durável que não existe.

**Correção necessária (passo a passo, linha a linha)**

Opção A, sem schema: aceitar a trilha de 8 dias e deixar claro, no comentário da função, numa migration futura que já for tocá-la, que p_admin é só guarda. Nenhuma ação agora.
Opção B, autoria durável, aditiva: criar uma migration do coletor (combinar o número com as outras propostas 0019) no padrão da 0017.
```
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
ALTER TABLE collector_auth.devices ADD COLUMN revoked_by uuid;   -- como dono da tabela, antes da troca de papel
GRANT UPDATE(revoked_by) ON collector_auth.devices TO frequency_bridge_v2;
GRANT CREATE ON SCHEMA collector_auth TO frequency_bridge_v2;   -- igual a 0017:8-12
GRANT frequency_bridge_v2 TO CURRENT_USER;
SELECT set_config('collector_auth.migration_role',current_user,true);
SET LOCAL ROLE frequency_bridge_v2;
CREATE OR REPLACE FUNCTION collector_auth.revoke_device_admin_v2(p_device uuid,p_tenant uuid,p_admin uuid)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
 DECLARE v_grant uuid; BEGIN
  IF p_admin IS NULL OR p_tenant IS NULL THEN RETURN false; END IF;
  SELECT grant_id INTO v_grant FROM collector_auth.devices WHERE id=p_device AND tenant_id=p_tenant FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  UPDATE collector_auth.devices SET revoked_by=CASE WHEN revoked_at IS NULL THEN p_admin ELSE revoked_by END,
    revoked_at=coalesce(revoked_at,clock_timestamp()),generation=generation+1 WHERE id=p_device;
  -- restante idêntico a 0017:21-25
 END $$;
DO $$ BEGIN EXECUTE format('SET LOCAL ROLE %I',current_setting('collector_auth.migration_role')); END $$;
REVOKE CREATE ON SCHEMA collector_auth FROM frequency_bridge_v2;
REVOKE frequency_bridge_v2 FROM CURRENT_USER;
COMMIT;
```
A policy frequency_bridge_update_v2 (0011:18) já cobre o UPDATE. Assinatura, dono e grants não mudam, então service-v2.ts:1414-1417 fica igual. A migration é aplicada automaticamente por tests/attendance/native-stack-v2.integration.test.ts (readdir sem exclusão, porque não usa pg_cron). Acrescentar ali uma asserção: revogar como administrador sintético e conferir revoked_by.
Validação: `npx vitest run tests/attendance/native-stack-v2.integration.test.ts` no ambiente descartável que esse teste exige, e postflight read-only `SELECT column_name FROM information_schema.columns WHERE table_schema='collector_auth' AND table_name='devices' AND column_name='revoked_by'`.

**Ganho**

Rastreabilidade de quem revogou cada coletor, sem nova tabela nem serviço, e uma assinatura de função que corresponde ao comportamento.

**Risco / cuidados da correção**

Baixo. Coluna nula aditiva e função com a mesma assinatura.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado que p_admin só é testado contra NULL (0017:17) e não fica gravado. Mas a afirmação de que nenhuma trilha registra quem revogou é falsa. Toda mutação 'revoke-device' passa por runOperation → finishMutation (server/attendance/service-v2.ts:2311-2347 e 2274-2290), que insere em attendance.receipt_v2 o actor_id do administrador, o request_id e o result_json com operation='revoke-device' e deviceId. A lacuna real é a duração: o job remove esses recibos depois de 8 dias (0016:51-58), e então só resta devices.revoked_at, sem autor. A severidade cai para info.

</details>

---

### SEG-022 · INFO · Contador de falhas zera a cada fim de bloqueio; com o PIN igual ao ano de nascimento, o primeiro acesso depende só do sigilo do cartão QR

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/auth/auth-service-v1.ts:63-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/auth-service-v1.ts#L63-L91) |
| Categoria | seguranca |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | X4 |
| Outros locais | [`server/student-portal/birth-year/canonical-pin-v1.ts:62-65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/birth-year/canonical-pin-v1.ts#L62-L65)<br>[`shared/student-portal-contracts/policy-v1.ts:22-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/policy-v1.ts#L22-L30)<br>[`server/student-portal/auth/auth-service-v1.ts:109-142`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/auth-service-v1.ts#L109-L142) |

**Evidência**

`````ts
auth-service-v1.ts:74-88: quando `previous.blockedUntil` já passou, attempts() devolve `failures: 0` (o contador recomeça a cada fim de bloqueio). O PIN é o ano de nascimento (birth-year/canonical-pin-v1.ts:62-65 `const verifier = await cryptoPort.deriveVerifier(String(year), pepperVersion);`; docs/student-portal/MASTER_SPEC.md D-042). Política padrão (shared/student-portal-contracts/policy-v1.ts DEFAULT_RISK_V1): challengeAfter 3, blockAfter 5, blockSeconds 900.
`````

**Problema**

attempts() (auth-service-v1.ts:63-91) devolve `failures: 0` quando `previous.blockedUntil` já passou (74-88), então o contador recomeça depois de cada bloqueio. O PIN do primeiro acesso, e do acesso depois de redefinir senha ou conta, é o ano de nascimento (server/student-portal/birth-year/canonical-pin-v1.ts:26-28: `cryptoPort.deriveVerifier(String(year), pepperVersion)`; decisão D-042 em docs/student-portal/MASTER_SPEC.md:107). A política padrão (shared/student-portal-contracts/policy-v1.ts:25-28) usa challengeAfter 3 (Turnstile a partir da 3ª falha), blockAfter 5 e blockSeconds 900. Para quem tem o cartão QR de uma conta pendente de ativação ou em redefinição, os anos plausíveis de uma turma são poucos, e as 5 tentativas da primeira janela costumam bastar para criar a senha antes da família. Como o contador zera a cada 15 minutos, nem uma lista maior seria barrada de forma duradoura. Não é falha de implementação: é consequência da decisão D-042, e a segurança real do primeiro acesso é o sigilo do cartão. As falhas já são auditadas como 'login-failed' com step 'pin' (failed(), 109-142).

**Correção necessária (passo a passo, linha a linha)**

Decisão do responsável; a D-042 fica mantida. Medidas compatíveis com ela:
1) Contador acumulado no passo PIN: em attempts() (auth-service-v1.ts:74-88), não zerar failures quando o bloqueio expira se a conta estiver em ativação pendente ou em redefinição (estado da conta diferente de 'active'). Depois de N bloqueios (por exemplo 2, ou seja, failures >= 2*blockAfter), recusar até 'account-reset' pelo Painel. Na auditoria, usar o motivo já existente 'temporarily-blocked' de AUDIT_REASONS_V1 (shared/student-portal-contracts/admin-v1.ts:356-370). Um motivo novo como 'pin-lockout' não existe hoje e exige issue [CONTRATO] própria.
2) Sinalizar no Painel (Auditoria/Saúde) as contas com falhas de PIN repetidas, a partir dos eventos 'login-failed' com detail.step='pin', que já são gravados, para a Secretaria agir antes da família.
3) Orientação operacional na entrega do cartão (envelope, aviso para não fotografar), sem código.
Testes (se a medida 1 for aprovada): em tests/student-portal/auth/auth-service-v1.test.ts, 11 PINs errados em 3 janelas fazem a conta pendente exigir redefinição, enquanto uma conta ativa mantém o comportamento atual. Validação: npm run verify.

**Ganho**

Reduz a janela de tomada de conta com um cartão QR extraviado ou fotografado.

**Risco / cuidados da correção**

Médio: pode gerar mais pedidos de redefinição à Secretaria.

<details><summary>Notas da verificação</summary>

Verificador: A observação procede como consequência da decisão D-042 (MASTER_SPEC.md:107). attempts() (auth-service-v1.ts:74-88) zera failures quando blockedUntil já passou, e a política padrão é challengeAfter 3, blockAfter 5, blockSeconds 900 (policy-v1.ts:25-28). Três ajustes. (1) O trecho citado de canonical-pin-v1.ts:62-65 não existe: o arquivo tem 38 linhas, e a derivação do PIN pelo ano está em 26-28. (2) O roteiro diz que reason 'pin-lockout' já é suportado pelo modelo de detalhe, mas AUDIT_REASONS_V1 (shared/student-portal-contracts/admin-v1.ts:356-370) não o contém. É preciso usar 'temporarily-blocked', que já existe, ou abrir issue [CONTRATO] para um motivo novo. (3) Vale registrar que, com poucos anos plausíveis, a primeira janela de 5 tentativas já costuma bastar, então o contador acumulado ajuda só contra listas maiores. A proteção real continua sendo o sigilo do cartão.

</details>

---
