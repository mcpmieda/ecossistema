# Segurança

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).



**Total:** 32 achados — CRÍTICA: 0 · ALTA: 2 · MÉDIA: 11 · BAIXA: 17 · INFO: 2

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [SEG-001](01-seguranca.md#seg-001--alta--atualização-de-vínculos-lê-com-a-permissão-da-aplicação-qualquer-arquivo-do-onedrive-da-secretaria-apontado-por-uma-planilha-de-professor) | ALTA | Atualização de vínculos lê, com a permissão da aplicação, qualquer arquivo do OneDrive da secretaria apontado por uma planilha de professor | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:231-251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L231-L251) |
| [SEG-002](01-seguranca.md#seg-002--alta--revogação-de-sessão-do-adm-sair-nunca-é-lida-como-revogada-o-adaptador-converte-boolean-em-1-e-a-checagem-compara-com-true) | ALTA | Revogação de sessão do ADM ("Sair") nunca é lida como revogada: o adaptador converte boolean em 1 e a checagem compara com true | [`server/gradebook/persistence/postgres/postgres-database-v1.ts:150-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/postgres-database-v1.ts#L150-L153) |
| [SEG-003](01-seguranca.md#seg-003--média--trava-de-imagens-da-demo-pública-é-ineficaz-o-hook-load-nunca-recebe-as-imagens-prova-executada) | MÉDIA | Trava de imagens da demo pública é ineficaz: o hook load nunca recebe as imagens (prova executada) | [`build/public-demo-boundary-v1.ts:25-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/build/public-demo-boundary-v1.ts#L25-L35) |
| [SEG-004](01-seguranca.md#seg-004--média--sair-do-centro-não-encerra-a-sessão-microsoft-em-computador-compartilhado-entrar-reabre-a-conta-administrativa-sem-senha) | MÉDIA | “Sair” do Centro não encerra a sessão Microsoft: em computador compartilhado, “Entrar” reabre a conta administrativa sem senha | [`functions/[[path]].ts:359-369`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L359-L369) |
| [SEG-005](01-seguranca.md#seg-005--média--autorização-do-coletor-em-um-clique-permite-phishing-de-pareamento-vincular-o-computador-de-um-atacante) | MÉDIA | Autorização do coletor em um clique permite phishing de pareamento (vincular o computador de um atacante) | [`server/collector/routes-v1.ts:240-373`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L240-L373) |
| [SEG-006](01-seguranca.md#seg-006--média--endpoints-anônimos-do-coletor-abrem-conexão-e-executam-sql-de-escrita-em-qualquer-caminho-sem-limite-de-taxa) | MÉDIA | Endpoints anônimos do coletor abrem conexão e executam SQL de escrita em qualquer caminho, sem limite de taxa | [`server/collector/routes-v1.ts:494-531`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L494-L531) |
| [SEG-007](01-seguranca.md#seg-007--média--vínculos-o-worker-segue-qualquer-origem-do-onedrive-da-secretaria-indicada-na-planilha-do-professor-confused-deputy) | MÉDIA | Vínculos: o Worker segue qualquer origem do OneDrive da secretaria indicada na planilha do professor (confused deputy) | [`server/gradebook/onedrive-sync/links/graph-links-v1.ts:72-103`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/graph-links-v1.ts#L72-L103) |
| [SEG-008](01-seguranca.md#seg-008--média--atualização-de-vínculos-entre-planilhas-lê-qualquer-arquivo-do-onedrive-da-secretaria-com-a-identidade-do-app-a-partir-de-endereços-escritos-dentro-da-planilha-inclusive-com) | MÉDIA | Atualização de vínculos entre planilhas lê qualquer arquivo do OneDrive da secretaria com a identidade do app, a partir de endereços escritos dentro da planilha (inclusive com “..”) | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:208-251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L208-L251) |
| [SEG-009](01-seguranca.md#seg-009--média--leitor-zip-próprio-descompacta-partes-da-planilha-sem-limite-de-tamanho-zip-bomb-derruba-o-worker-de-sincronização) | MÉDIA | Leitor ZIP próprio descompacta partes da planilha sem limite de tamanho (zip bomb derruba o Worker de sincronização) | [`server/gradebook/onedrive-sync/links/zip-package-v1.ts:107-127`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/zip-package-v1.ts#L107-L127) |
| [SEG-010](01-seguranca.md#seg-010--média--cota-administrativa-contornável-com-barra-final-ou-maiúsculas-nas-rotas-de-pages-functions-import-persistence-import-diagnostics-bootstrap) | MÉDIA | Cota administrativa contornável com barra final ou maiúsculas nas rotas de Pages Functions (import-persistence, import-diagnostics, bootstrap) | [`server/http/admin-rate-limit-v1.ts:274-280`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L274-L280) |
| [SEG-011](01-seguranca.md#seg-011--média--delegado-de-área-recebe-platformsettingswrite-sem-ter-a-capability-a-checagem-no-portal-virou-tautologia) | MÉDIA | Delegado de área recebe 'platform.settings.write' sem ter a capability; a checagem no Portal virou tautologia | [`server/student-portal/admin-client/pages-context-v1.ts:25-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin-client/pages-context-v1.ts#L25-L36) |
| [SEG-012](01-seguranca.md#seg-012--média--dados-com-aparência-real-prenomes-de-docentes-em-teste-público-de-uma-migration-pontual-já-superada) | MÉDIA | Dados com aparência real (prenomes de docentes) em teste público de uma migration pontual já superada | [`tests/gradebook/import/qualitative-corrections-855-migration.test.ts:18-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/qualitative-corrections-855-migration.test.ts#L18-L162) |
| [SEG-013](01-seguranca.md#seg-013--média--nome-próprio-completo-com-aparência-de-pessoa-real-em-fixture-de-teste-repositório-público) | MÉDIA | Nome próprio completo com aparência de pessoa real em fixture de teste (repositório público) | [`tests/student-portal/admin/admin-failure-detail-v1.test.ts:8-12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/admin-failure-detail-v1.test.ts#L8-L12) |
| [SEG-014](01-seguranca.md#seg-014--baixa--verificação-de-cache-e-pool-do-hyperdrive-no-deploy-ignora-o-collector_db) | BAIXA | Verificação de cache e pool do Hyperdrive no deploy ignora o COLLECTOR_DB | [`.github/workflows/deploy-cloudflare-pages.yml:229-237`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L229-L237) |
| [SEG-015](01-seguranca.md#seg-015--baixa--endurecimento-de-workflows-token-persistido-em-jobs-que-executam-o-código-do-repositório-e-expressão--vars--interpolada-em-run) | BAIXA | Endurecimento de workflows: token persistido em jobs que executam o código do repositório e expressão ${{ vars.* }} interpolada em run: | [`.github/workflows/deploy-student-portal.yml:151-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-student-portal.yml#L151-L165) |
| [SEG-016](01-seguranca.md#seg-016--baixa--sair-revoga-o-sid-só-até-o-exp-do-cookie-atual-uma-cópia-selada-antes-de-encurtar-a-duração-volta-a-valer-depois) | BAIXA | "Sair" revoga o sid só até o exp do cookie atual; uma cópia selada antes de encurtar a duração volta a valer depois | [`functions/[[path]].ts:359-369`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L359-L369) |
| [SEG-017](01-seguranca.md#seg-017--baixa--apiplatformsettingssession-lê-o-corpo-inteiro-sem-limite-nem-checagem-de-content-type-única-rota-que-não-usa-readboundedjson) | BAIXA | /api/platform/settings/session lê o corpo inteiro sem limite nem checagem de Content-Type (única rota que não usa readBoundedJson) | [`functions/[[path]].ts:399-409`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L399-L409) |
| [SEG-018](01-seguranca.md#seg-018--baixa--migration-0010-e-seu-teste-publicam-primeiros-nomes-reais-de-professores-e-o-nome-de-uma-planilha-real-de-notas) | BAIXA | Migration 0010 e seu teste publicam primeiros nomes reais de professores e o nome de uma planilha real de notas | [`migrations/gradebook-simplified/0010_qualitative_corrections_2026_v1.sql:21-155`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0010_qualitative_corrections_2026_v1.sql#L21-L155) |
| [SEG-019](01-seguranca.md#seg-019--baixa--inventário-de-rate-limits-ainda-checa-colisão-só-na-faixa-da-1249-e-ignora-3101260-100715-e-200715-do-portal) | BAIXA | Inventário de rate limits ainda checa colisão só na faixa da #1249 e ignora 3101260, 100715 e 200715 do Portal | [`scripts/cloudflare-rate-limit-inventory-v1.ts:10`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/cloudflare-rate-limit-inventory-v1.ts#L10) |
| [SEG-020](01-seguranca.md#seg-020--baixa--laço-sem-limite-sobre-o-intervalo-de-abas-de-uma-referência-xti-vinda-do-arquivo-xlsb-na-leitura-de-fórmulas) | BAIXA | Laço sem limite sobre o intervalo de abas de uma referência XTI vinda do arquivo (.xlsb) na leitura de fórmulas | [`server/gradebook/onedrive-sync/links/formula-references-v1.ts:275-285`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/formula-references-v1.ts#L275-L285) |
| [SEG-021](01-seguranca.md#seg-021--baixa--readzipentryv1-descompacta-partes-da-planilha-sem-limite-e-só-confere-o-tamanho-declarado-no-fim-a-atualização-de-vínculos-pode-estourar-a-memória-do-worker-de-sincronização) | BAIXA | readZipEntryV1 descompacta partes da planilha sem limite e só confere o tamanho declarado no fim; a atualização de vínculos pode estourar a memória do Worker de sincronização | [`server/gradebook/onedrive-sync/links/zip-package-v1.ts:107-127`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/zip-package-v1.ts#L107-L127) |
| [SEG-022](01-seguranca.md#seg-022--baixa--respostas-5xx-do-banco-expõem-diagnóstico-interno-do-postgresql-em-cabeçalho-http-que-nenhum-cliente-lê) | BAIXA | Respostas 5xx do Banco expõem diagnóstico interno do PostgreSQL em cabeçalho HTTP que nenhum cliente lê | [`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:22-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L22-L76) |
| [SEG-023](01-seguranca.md#seg-023--baixa--busca-de-pessoa-no-entra-duplicada-acessos-e-grupos-e-só-uma-das-cópias-recusa-caracteres-que-o-graph-lê-como-parte-do-endereço) | BAIXA | Busca de pessoa no Entra duplicada (Acessos e Grupos) e só uma das cópias recusa caracteres que o Graph lê como parte do endereço | [`server/platform/groups/groups-graph-v1.ts:146-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-graph-v1.ts#L146-L162) |
| [SEG-024](01-seguranca.md#seg-024--baixa--verifiedpagescontextv1-não-usa-write-para-autorizar-o-servidor-não-aplica-a-regra-de-somente-leitura-do-adm-falha-latente-e-a-documentação-descreve-uma-checagem-que-não-existe) | BAIXA | verifiedPagesContextV1 não usa `write` para autorizar: o servidor não aplica a regra de 'somente leitura' do ADM (falha latente) e a documentação descreve uma checagem que não existe | [`server/student-portal/admin-client/pages-context-v1.ts:25-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin-client/pages-context-v1.ts#L25-L27) |
| [SEG-025](01-seguranca.md#seg-025--baixa--diagnóstico-de-front-end-usa-uma-chave-global-de-rate-limit-sem-limite-por-par-de-rede-um-cliente-esgota-a-cota-da-escola-e-injeta-falsas-falhas-de-navegador) | BAIXA | Diagnóstico de front-end usa uma chave global de rate limit sem limite por par de rede: um cliente esgota a cota da escola e injeta falsas falhas de navegador | [`server/student-portal/composition/observed-self-v1.ts:49-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/observed-self-v1.ts#L49-L83) |
| [SEG-026](01-seguranca.md#seg-026--baixa--durable-object-único-do-live-aceita-sockets-ilimitados-por-conta-e-só-fecha-os-expirados-quando-há-publicação) | BAIXA | Durable Object único do live aceita sockets ilimitados por conta e só fecha os expirados quando há publicação | [`server/student-portal/live/live-updates-v1.ts:143-186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L143-L186) |
| [SEG-027](01-seguranca.md#seg-027--baixa--portalsessionjsonv1-entrega-frequência-horário-e-ocorrências-sem-os-cabeçalhos-de-proteção-de-portaljsonv1) | BAIXA | portalSessionJsonV1 entrega frequência, horário e ocorrências sem os cabeçalhos de proteção de portalJsonV1 | [`server/student-portal/runtime/http-v1.ts:21-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/http-v1.ts#L21-L30) |
| [SEG-028](01-seguranca.md#seg-028--baixa--página-de-erro-de-entrada-mostra-qualquer-texto-vindo-do-parâmetro-correlationid-da-url) | BAIXA | Página de erro de entrada mostra qualquer texto vindo do parâmetro correlationId da URL | [`src/App.tsx:57-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L57-L62) |
| [SEG-029](01-seguranca.md#seg-029--baixa--relatório-smecel-é-lido-por-inteiro-antes-do-limite-de-linhas-falta-sheetrows-na-leitura) | BAIXA | Relatório Smecel é lido por inteiro antes do limite de linhas: falta sheetRows na leitura | [`src/features/gradebook/import/student-report-reader-v1.ts:207-220`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/student-report-reader-v1.ts#L207-L220) |
| [SEG-030](01-seguranca.md#seg-030--baixa--fixture-sintética-do-coletor-usa-cpf-com-dígitos-verificadores-válidos-e-telefones-plausíveis-do-ddd-73-em-repositório-público) | BAIXA | Fixture 'sintética' do Coletor usa CPF com dígitos verificadores válidos e telefones plausíveis do DDD 73 em repositório público | [`tests/attendance/synthetic-fixture-v2.ts:75-113`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/synthetic-fixture-v2.ts#L75-L113) |
| [SEG-031](01-seguranca.md#seg-031--info--revoke_device_admin_v2-recebe-p_admin-e-só-testa-null-o-autor-da-revogação-fica-registrado-apenas-8-dias-em-attendancereceipt_v2) | INFO | revoke_device_admin_v2 recebe p_admin e só testa NULL; o autor da revogação fica registrado apenas 8 dias em attendance.receipt_v2 | [`migrations/collector/0017_revoke_device_session_v2.sql:14-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0017_revoke_device_session_v2.sql#L14-L26) |
| [SEG-032](01-seguranca.md#seg-032--info--bloqueio-por-tentativas-zera-a-cada-ciclo-com-o-pin-igual-ao-ano-de-nascimento-a-ativação-depende-só-do-sigilo-do-cartão-qr) | INFO | Bloqueio por tentativas zera a cada ciclo; com o PIN igual ao ano de nascimento, a ativação depende só do sigilo do cartão QR | [`server/student-portal/auth/auth-service-v1.ts:63-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/auth-service-v1.ts#L63-L91) |

## Achados

### SEG-001 · ALTA · Atualização de vínculos lê, com a permissão da aplicação, qualquer arquivo do OneDrive da secretaria apontado por uma planilha de professor

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:231-251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L231-L251) |
| Categoria | seguranca |
| Severidade | ALTA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C13 |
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

Usar uma lista explícita de origens permitidas, escolhida no painel do mesmo jeito que os destinos. Pelo AGENTS.md, antes é preciso abrir uma issue [BN][CONTRATO] própria.
1) shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts
- Ao lado de 'links-add-target'/'links-remove-target' (≈48-56), acrescentar as ações `links-add-source` ({ itemId: graphIdV1, kind: 'folder'|'file', path }) e `links-remove-source` ({ itemId }).
- Em oneDriveLinksStatusSchemaV1 (≈127-140), acrescentar `sources`, opcional, no mesmo formato de `targets`.
2) link-rules-v1.ts:19-26. Acrescentar `readonly sources?: Readonly<Record<string, LinkTargetV1>>;` a LinkSettingsV1.
3) refresh-links-v1.ts, ao lado de resolveLinkSourcesV1. Criar a função pura:
```ts
/** A source the panel allows: a chosen workbook (by id) or one directly inside a chosen folder. */
export function allowedLinkSourceV1(
  item: { readonly id: string; readonly folderPath: string | null },
  allowed: readonly { readonly itemId: string; readonly kind: 'folder' | 'file'; readonly path: string }[],
): boolean {
  const norm = (path: string) => path.replace(/^\/+|\/+$/gu, '').toLocaleUpperCase('pt-BR');
  const folder = norm(item.folderPath ?? '');
  return allowed.some((s) => (s.kind === 'file' ? s.itemId === item.id : norm(s.path) === folder));
}
```
Pasta vale só para os filhos diretos, a mesma regra de linkTargetOfV1. A comparação ignora maiúsculas, como o OneDrive.
4) run-link-refresh-v1.ts
- Linhas 14-30: acrescentar `readonly allowedSources: readonly { itemId: string; kind: 'folder' | 'file'; path: string }[];` a LinkRefreshInputV1.
- Linha 210:
ANTES: `if (item && item.id !== this.input.itemId) return item;`
DEPOIS: `if (item && item.id !== this.input.itemId && allowedLinkSourceV1(item, this.input.allowedSources)) return item;`
Uma origem recusada cai no caminho atual de `!item`: unavailable++ e 'vínculo sem origem acessível', sem download.
5) workers/notas-onedrive-sync/index.ts, em linkRefreshInputV1 (≈398-420). Validar `allowedSources` como array de { itemId, kind, path } com strings.
6) sync-coordinator-v1.ts
- Em startLinkRefreshes (703-714), passar `allowedSources: Object.values(settings.sources ?? {})`.
- Tratar as duas ações novas junto de 'links-add-target' (≈537-562).
- Expor `sources` em linksStatus (≈905-913).
7) Painel (src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx). Seletor de origens igual ao de destinos, só com rótulos (regra #846).
8) Não usar settings.targets nem this.sources() como lista implícita, porque elas mantêm a leitura cruzada entre planilhas de professores.
9) Implantação. Com a lista vazia, todos os vínculos ficam 'sem origem acessível'. O responsável cadastra no painel a Relação 2026 e os 3 simulados. Registrar esse passo operacional no PR.
10) Atualizar o comentário de refresh-links-v1.ts:231-235 e a seção Limites de docs/gradebook/NOTAS_ONEDRIVE_SYNC.md (≈166-168).
11) Testes
- links-v1.test.ts: uma origem fora da lista dá unavailableLinks 1 e nenhum download dela; uma origem na lista funciona como hoje.
- Teste unitário de allowedLinkSourceV1: a pasta 'A/B' não aceita 'A/BC/x.xlsb' nem 'A/B/C/x.xlsb'; um arquivo só é aceito pelo id.
- notas-sync-worker-v1.test.ts: a entrada de /vinculos sem allowedSources é recusada.
12) Validar com o vitest de links-v1, notas-sync-worker-v1 e onedrive-sync-route-v1 e com `npm run verify`. Depois de publicar, conferir no painel que as 18 planilhas não ganharam vínculos indisponíveis.

**Ganho**

Impede a leitura privilegiada de arquivos arbitrários do OneDrive da secretaria a partir de conteúdo que qualquer pessoa com edição numa planilha controla. O alcance fica restrito às origens aprovadas.

**Risco / cuidados da correção**

Uma origem legítima fora das pastas listadas passa a aparecer como 'vínculo sem origem acessível' até ser incluída. Antes de publicar, confirmar onde ficam a Relação e os 3 simulados.

<details><summary>Notas da verificação</summary>

Verificador: O problema existe. resolveLinkSourcesV1 (refresh-links-v1.ts:236-251) aceita qualquer item do drive: pelo id do cache, pelo endereço ou por caminho relativo com '..' (219-229). SourceLoaderV1.find (run-link-refresh-v1.ts:204-213) só recusa o próprio arquivo. A aplicação tem papel write em Sites.Selected sobre o site inteiro (NOTAS_ONEDRIVE_SYNC.md:149), e quem tem edição pode até subir um .xlsb montado à mão. A correção proposta, porém, é incompleta. A lista permitida que ela sugere junta settings.targets e this.sources(), e as duas incluem a própria pasta 'CONTROLE DE NOTAS 2026' com as planilhas dos professores. Assim, um professor continuaria podendo puxar a planilha de outro, que é justamente um dos exemplos de vazamento do próprio achado. Também passaria a liberar as fontes de outros anos. O correto é uma lista explícita, escolhida no painel e tratada numa issue [BN][CONTRATO]. Mantenho a severidade alta.

</details>

---

### SEG-002 · ALTA · Revogação de sessão do ADM ("Sair") nunca é lida como revogada: o adaptador converte boolean em 1 e a checagem compara com true

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/persistence/postgres/postgres-database-v1.ts:150-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/postgres-database-v1.ts#L150-L153) |
| Categoria | seguranca |
| Severidade | ALTA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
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

1) server/auth/session-revocation-v1.ts:51-55. Pare de depender de boolean.
ANTES:
  const rows = await db.query<{ revoked: unknown }>(
    'SELECT EXISTS (SELECT 1 FROM admin_session.revoked_v1 WHERE sid=$1) AS revoked',
    [sid],
  );
  return rows[0]?.revoked === true;
DEPOIS:
  const rows = await db.query<{ revoked: unknown }>(
    'SELECT 1 AS revoked FROM admin_session.revoked_v1 WHERE sid=$1 LIMIT 1',
    [sid],
  );
  return rows.length > 0;
2) Não mude a conversão global em postgres-database-v1.ts:153: o teste da linha 196 e vários consumidores dependem de 1/0. Basta acrescentar, acima da linha 150, um JSDoc dizendo que boolean vira 1/0 e que quem chama nunca deve comparar com `=== true`.
3) Teste de regressão em tests/admin-session-revocation-v1.test.ts: faça `vi.mock('../server/gradebook/persistence/postgres/postgres-database-v1', ...)` de modo que createGradebookPostgresDatabaseV1 devolva `createGradebookPostgresDatabaseFromSqlV1({ unsafe: async () => Object.assign([{ revoked: true }], { count: 1 }) })`. Use env com `PROD_DB: { connectionString: 'postgres://synthetic' }` e chame setSessionRevocationPortForTestsV1(undefined). Espere isSessionRevokedV1(env, sid, exp) === true; com a resposta [] (nenhuma linha), espere false.
4) Validação: rode `npm run verify`. Depois do deploy: faça login, copie o cookie para outro navegador ou rede, clique em "Sair" no primeiro, espere mais de 30 s (NOT_REVOKED_CACHE_MS_V1) e chame /api/me com a cópia. O esperado é 401.

**Ganho**

O controle de segurança passa a funcionar de fato: o logout invalida a sessão em todas as instâncias, não só na que atendeu o "Sair".

**Risco / cuidados da correção**

Baixo. Muda só uma consulta, e o índice PK de sid continua sendo usado.

<details><summary>Notas da verificação</summary>

Verificador: O bug existe. postgres.js 3.4.9 converte o OID 16 em boolean JS (node_modules/postgres/cf/src/types.js:23-28, `parse: x => x === 't'`). Os parsers padrão continuam ativos com fetch_types:false (types.js:184). Na fachada, normalizeValue (postgres-database-v1.ts:153) troca boolean por 1/0, e o teste fixa esse comportamento (postgres-database-v1.test.ts: `available: true` vira `available: 1`). session-revocation-v1.ts:55 compara `rows[0]?.revoked === true`, o que sempre dá false quando a resposta vem do banco. O cache em memória só guarda `revoked: true` na instância que atendeu o "Sair" (revokeSessionV1). Em qualquer outra instância, readSession (session.ts:143) aceita o cookie copiado até `exp`. Os testes de revogação (tests/admin-session-revocation-v1.test.ts) substituem a porta por um falso em memória e por isso não detectam o problema. Os outros `=== true` do repositório (signal-store-v1, health-history-v1, account-*) usam o SQL próprio do Portal, não esta fachada. A severidade alta é justa: um controle de segurança anunciado não funciona entre instâncias. A correção (`SELECT 1 ... LIMIT 1` mais `rows.length > 0`) é mínima e segura. No teste de regressão, use `vi.mock(path, async (importOriginal) => { const actual = await importOriginal(); return { ...actual, createGradebookPostgresDatabaseV1: async () => actual.createGradebookPostgresDatabaseFromSqlV1(...) }; })`. Sem importOriginal, a função FromSql do próprio módulo mockado fica indefinida. O defeito está na comparação em session-revocation-v1.ts:55; as linhas citadas da fachada mostram a causa.

</details>

---

### SEG-003 · MÉDIA · Trava de imagens da demo pública é ineficaz: o hook load nunca recebe as imagens (prova executada)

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

### SEG-004 · MÉDIA · “Sair” do Centro não encerra a sessão Microsoft: em computador compartilhado, “Entrar” reabre a conta administrativa sem senha

| Campo | Valor |
|---|---|
| Local | [`functions/[[path]].ts:359-369`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L359-L369) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### SEG-005 · MÉDIA · Autorização do coletor em um clique permite phishing de pareamento (vincular o computador de um atacante)

| Campo | Valor |
|---|---|
| Local | [`server/collector/routes-v1.ts:240-373`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L240-L373) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X4 |
| Outros locais | [`server/collector/pairing-store-v1.ts:93-145`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/pairing-store-v1.ts#L93-L145)<br>[`migrations/collector/0009_atomic_pairing_admission_v2.sql:8-60`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/collector/0009_atomic_pairing_admission_v2.sql#L8-L60)<br>[`docs/infra/COLLECTOR_AUTH_PREPARATION.md:9-11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/COLLECTOR_AUTH_PREPARATION.md#L9-L11) |

**Evidência**

`````ts
connectPage (242-297) mostra a qualquer ADMINISTRADOR que abra `/frequency-collector/connect?pairing=<id>` o botão 'Autorizar este computador'. O código do Coletor aparece só para conferência (290: `O Coletor deste computador deve estar mostrando o código <strong>${escaped(String(view.display_code))}</strong>. Autorize somente se foi você quem abriu este pedido no Coletor.`). confirmConnect (321-373) valida o cookie CSRF, a sessão e o diretório, mas nada liga o pedido à máquina que o criou. O pareamento é criado de forma anônima por quem tiver qualquer par de chaves (pairingRequest 410-446; verifyCollectorPairingV1 só prova a posse da chave autogerada). docs/infra/COLLECTOR_AUTH_PREPARATION.md:9-11 registra: 'Não há código a digitar, caixa a marcar nem novo login da Microsoft.'
`````

**Problema**

Este é o ataque clássico de phishing de código de dispositivo. O atacante roda o Coletor (ou um script) na própria máquina, cria um pareamento e envia o link browserUrl para um funcionário da Secretaria, por exemplo 'confira a autorização do coletor'. Um clique no botão autoriza o dispositivo do atacante, e o grant renova sozinho a cada 5 minutos enquanto o funcionário estiver no grupo. O dispositivo passa então a enviar 'collect', 'incident-collect' e 'student-report-collect' (frequency-http-v2.ts:281-282), escrevendo frequência, ocorrências e relatórios de todos os alunos: risco de integridade em dados acadêmicos. O único controle é o texto de aviso.

**Correção necessária (passo a passo, linha a linha)**

É possível manter a decisão de um clique e ligar o pedido à rede de origem do Coletor:
1) Migration nova `migrations/collector/0019_pairing_origin_scope_v1.sql`: `ALTER TABLE collector_auth.pairings ADD COLUMN client_scope text;` e `CREATE OR REPLACE FUNCTION collector_auth.create_pairing_limited_v2(...)` com a mesma assinatura, gravando `p_scope` (que a função já recebe, 0009:9) na nova coluna do INSERT. Grants inalterados.
2) pairing-store-v1.ts `browserView` (93-100): incluir `client_scope` no SELECT. `authorize` (103-145): acrescentar o parâmetro `clientScope` e, no CTE `pending` (120-123), a condição `AND client_scope=$9`.
3) routes-v1.ts: em confirmConnect, depois da linha 352, `const scope = await pairingScopeV1(request, env);` e passar `clientScope: scope` para `runtime.pairings.authorize` (372). Em connectPage (249-255), comparar `view.client_scope` com `await pairingScopeV1(request, env)`. Se forem diferentes, não mostrar o botão: devolver page('Abra este pedido no computador do Coletor', ...) com 403. Alternativa menos rígida: só nesse caso exigir que o código de 6 dígitos seja digitado. O fluxo normal continua com um clique.
4) Risco de falso bloqueio: o cliente HTTP do Coletor e o navegador da mesma máquina podem sair por IPv4 e IPv6 diferentes (dual-stack). Medir antes, com log apenas do resultado da comparação (igual/diferente, sem IP), e preferir a variante 'digitar o código quando diferente'.
5) Como a mudança toca a decisão do responsável de 17/11/2026, registrar na issue e pedir confirmação antes de publicar.
6) Testes: em tests/collector/routes-v1.test.ts, caso com CF-Connecting-IP diferente entre a criação e a confirmação → recusa ou exige o código; caso com o mesmo IP → um clique continua funcionando.

**Ganho**

Impede que um link enviado por terceiros vincule um dispositivo externo com permissão de escrita em dados de frequência e ocorrências de toda a escola.

**Risco / cuidados da correção**

Médio: muda função SQL e fluxo de autorização; em redes dual-stack pode haver falso bloqueio, mitigado pela variante 'digitar o código quando o IP divergir'.

---

### SEG-006 · MÉDIA · Endpoints anônimos do coletor abrem conexão e executam SQL de escrita em qualquer caminho, sem limite de taxa

| Campo | Valor |
|---|---|
| Local | [`server/collector/routes-v1.ts:494-531`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L494-L531) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X4 |
| Outros locais | [`server/collector/http-v1.ts:127-145`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/http-v1.ts#L127-L145)<br>[`server/collector/runtime-v1.ts:87-135`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/runtime-v1.ts#L87-L135)<br>[`server/collector/routes-v1.ts:101-111`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L101-L111)<br>[`server/collector/routes-v1.ts:182-211`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/collector/routes-v1.ts#L182-L211) |

**Evidência**

`````ts
routes-v1.ts:500-503 trata como do coletor QUALQUER caminho que comece com '/api/frequency-collector/' ou '/frequency-collector/'. Em seguida, sem nenhuma autenticação, 517-521 faz `const runtime = await createCollectorRuntimeV1(env, dependencies, { pairingRoute });`. Essa chamada (runtime-v1.ts:97-116) abre uma conexão COLLECTOR_DB e executa `await pairings.retireExpiredUnclaimed();` (um UPDATE com CTE FOR UPDATE). Nas rotas de pareamento roda também `purgeFinished()`, que soma mais 3 consultas. Só DEPOIS disso runtimeRoute (471-491) descobre que o caminho não existe: pairingRequest devolve 405 em 407 (`if (request.method !== 'POST') return notAllowed();`) ou 404 em 468. Rotas com o mesmo custo: '/api/frequency-collector/config' (482-485), que devolve um JSON quase estático; '/challenge', '/access' e '/revoke' (http-v1.ts:127-145), que fazem SELECT com qualquer deviceId; e '/pairings/poll|cancel|claim'. 'device-status' (191-192) roda ANTES de `requireAuth` (195), embora o comentário em 101 diga 'A verified application session can only ask the revocation status'. O ADM (Pages) não tem binding RateLimit (docs/student-portal/SECURITY_1249.md: 'Pages não lista binding RateLimit'), e o papel collector_runtime tem connlimit 8 (snapshot do banco).
`````

**Problema**

Qualquer pessoa na Internet pode disparar em massa GET/POST para /api/frequency-collector/<qualquer coisa>. Cada pedido abre uma conexão Hyperdrive para o papel collector_runtime (limite de 8 conexões na origem) e roda ao menos um UPDATE antes de ser recusado. Esse flood degrada ou derruba a coleta de frequência dos computadores legítimos: as requisições deles ficam na fila, estouram o timeout e a coleta é interrompida. É um DoS barato e sem credencial. O comentário de deviceStatus está errado: a rota é anônima.

**Correção necessária (passo a passo, linha a linha)**

1) Validar caminho e método ANTES de abrir o runtime. Em routes-v1.ts, logo depois da linha 516 (o desvio de revoke/device-status), acrescentar uma tabela estática:
```ts
const RUNTIME_ROUTES_V1 = new Map<string, readonly string[]>([
  ['/frequency-collector/connect', ['GET', 'POST']],
  ['/api/frequency-collector/config', ['GET']],
  ['/api/frequency-collector/frequency', ['POST']],
  ['/api/frequency-collector/challenge', ['POST']],
  ['/api/frequency-collector/access', ['POST']],
  ['/api/frequency-collector/revoke', ['POST']],
  ['/api/frequency-collector/pairings', ['POST']],
  ['/api/frequency-collector/pairings/poll', ['POST']],
  ['/api/frequency-collector/pairings/cancel', ['POST']],
  ['/api/frequency-collector/pairings/claim', ['POST']],
]);
const methods = RUNTIME_ROUTES_V1.get(url.pathname);
if (!methods) return json({ error: 'Not found' }, 404);
if (!methods.includes(request.method)) return notAllowed();
if (request.method === 'POST' && foreignOrigin(request, env)) return denied();
```
Com isso, 405/404/origem estrangeira não tocam o banco. O `return json({ error: 'Not found' }, 404)` em 468 continua como defesa.
2) Aplicar o achado "manutenção do pareamento a cada requisição" (runtime-v1.ts:113-116): assim cada pedido anônimo válido passa a custar uma conexão e um SELECT, sem UPDATE.
3) Limite de taxa: como Pages não tem binding RateLimit, a forma mínima é uma regra de rate limiting do WAF da Cloudflare para `/api/frequency-collector/*` e `/frequency-collector/*`, por IP (por exemplo, 120 req/min). Pela regra do AGENTS.md, ela só pode ser criada com autorização explícita do responsável. A alternativa em código é um RPC anônimo no Portal reaproveitando checkPortalOperationV1, mas isso muda contrato (ports-v1) e exige issue própria.
4) Em routes-v1.ts:101, corrigir o comentário para 'Rota anônima: responde só se o par deviceId+keyThumbprint está revogado'. Se não houver consumidor que precise dela anônima, mover a rota para depois de requireAuth.
5) Testes: em tests/collector/routes-v1.test.ts, acrescentar casos 'GET /api/frequency-collector/xyz → 404' e 'GET /api/frequency-collector/challenge → 405', com uma fábrica `dependencies.database` que falha se for chamada. Os casos existentes continuam passando.
6) Validação: npm run verify. Em produção, conferir que pg_stat_user_tables.seq_scan de collector_auth.pairings para de crescer com pedidos inválidos.

**Ganho**

Fecha um vetor de DoS anônimo contra a coleta de frequência e elimina conexões e escritas no banco causadas por tráfego inválido.

**Risco / cuidados da correção**

Baixo. O mapa precisa listar todas as rotas reais do coletor; se faltar alguma, ela passa a dar 404. A lista acima saiu de runtimeRoute/pairingRequest/http-v1.

---

### SEG-007 · MÉDIA · Vínculos: o Worker segue qualquer origem do OneDrive da secretaria indicada na planilha do professor (confused deputy)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/graph-links-v1.ts:72-103`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/graph-links-v1.ts#L72-L103) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C12 |
| Outros locais | [`server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts:203-219`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts#L203-L219)<br>[`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:231-252`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L231-L252)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:703-714`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L703-L714)<br>[`docs/gradebook/NOTAS_ONEDRIVE_SYNC.md:149`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/NOTAS_ONEDRIVE_SYNC.md#L149) |

**Evidência**

`````ts
graph-links-v1.ts:86-103 `export function graphLinkItemByPathV1(env, driveId, path, ...) { const encoded = path.split('/')...; return itemOrNullV1(env, `/drives/${encodeURIComponent(driveId)}/root:/${encoded}?$select=...`) }` e :72-83 graphLinkItemV1 por id — resolvem qualquer item do drive, sem lista de origens permitidas.
refresh-links-v1.ts:231-252 resolveLinkSourcesV1: 'Anything outside the drive is not followed' — dentro do drive, o endereço/caminho relativo gravado no vínculo (Target do externalLinkPath) vira candidato.
run-link-refresh-v1.ts:203-212 `const item = ref.kind === 'item' ? await this.ports.item(this.input.driveId, ref.itemId) : await this.ports.itemByPath(this.input.driveId, ref.path); if (item && item.id !== this.input.itemId) return item;` e :218 download da origem.
docs/gradebook/NOTAS_ONEDRIVE_SYNC.md:149 'Papel write do app Graph Backend (Sites.Selected) no site do OneDrive da secretaria'; :105 'Uma área grande, como coluna inteira ou PROCV, é percorrida pelas células que a origem tem'; :110 até 50.000 células novas por vínculo.
`````

**Problema**

As planilhas de destino (as dos professores, na pasta escolhida no painel) são editáveis pelos professores, mas quem decide de onde vêm os valores é o conteúdo da própria planilha: o Worker lê o vínculo, procura a origem por id ou caminho em todo o OneDrive da secretaria, baixa-a com a identidade do app (acesso a todo o site) e copia para o cache do vínculo as células que as fórmulas usam (acrescentando até 50.000 células). Um professor que crie, na sua planilha, uma referência externa para outro arquivo do OneDrive da secretaria ao qual ele não tem acesso (ex.: algo em ADMINISTRATIVO/, como a Relação com dados pessoais de alunos ou planilhas administrativas) recebe esses valores na próxima atualização, ao abrir a planilha. O Worker atua com privilégio maior que o do autor do vínculo, sem restrição de origem e sem trilha além do registro técnico 'links'. Hoje as origens legítimas são só a Relação 2026 e 3 simulados (doc :136).

**Correção necessária (passo a passo, linha a linha)**

Restringir as origens a uma lista permitida, verificada no próprio refresh:
1) run-link-refresh-v1.ts (LinkRefreshInputV1, :15-…): acrescentar `allowedSources: { readonly itemIds: readonly string[]; readonly parentIds: readonly string[] }`.
2) graph-links-v1.ts:18-56: incluir `parentId` em LinkItemV1 (o $select já traz parentReference — ler `parentReference.id`).
3) run-link-refresh-v1.ts:203-212 — ANTES `if (item && item.id !== this.input.itemId) return item;` DEPOIS `if (item && item.id !== this.input.itemId && allowedSourceV1(item, this.input.allowedSources)) return item;` (com `allowedSourceV1 = (item, allowed) => allowed.itemIds.includes(item.id) || (item.parentId !== null && allowed.parentIds.includes(item.parentId))`). Origem fora da lista cai no caminho já existente de 'vínculo sem origem acessível' (unavailableLinks).
4) sync-coordinator-v1.ts:703-714 (startLinkRefreshes): montar allowedSources a partir da configuração. Opção sem mudar contrato: ids das fontes de leitura do tipo 'file' (this.sources(), ex.: a Relação) e das pastas de fontes/destinos do tipo 'folder'. Se os simulados ficarem em pasta não cadastrada, é preciso uma lista explícita 'Origens permitidas' em LinkSettingsV1 com ações `links-add-source`/`links-remove-source` em shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts:44-56 — mudança de contrato compartilhado: abrir issue [BN][CONTRATO] antes.
5) Antes de ativar a verificação, cadastrar as 4 origens atuais e rodar 'Conferir tudo' para confirmar zero 'sem origem acessível' nas 18 planilhas.
Testes: tests/gradebook/onedrive-sync/links-v1.test.ts — destino com vínculo para um arquivo fora da lista: bytes inalterados e unavailableLinks = 1; dentro da lista: cache atualizado como hoje.

**Ganho**

Impede que a automação com permissão de escrita em todo o site seja usada para copiar dados de arquivos administrativos para planilhas de professores; alinha o alcance do Worker ao uso aprovado (Relação e simulados).

**Risco / cuidados da correção**

Médio: vínculo legítimo não cadastrado deixa de ser atualizado (aparece como sem origem acessível). Mitigar cadastrando as origens atuais antes de publicar.

---

### SEG-008 · MÉDIA · Atualização de vínculos entre planilhas lê qualquer arquivo do OneDrive da secretaria com a identidade do app, a partir de endereços escritos dentro da planilha (inclusive com “..”)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:208-251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L208-L251) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
| Outros locais | [`server/gradebook/onedrive-sync/links/graph-links-v1.ts:86-103`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/graph-links-v1.ts#L86-L103)<br>[`server/graph/request-policy-v1.ts:21-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/graph/request-policy-v1.ts#L21-L36)<br>[`server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts:204-218`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts#L204-L218)<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:703`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L703) |

**Evidência**

`````ts
refresh-links-v1.ts:208-215 (pathFromAddressV1)
  return raw.startsWith(base.pathname) ? decodedV1(raw.slice(base.pathname.length)) : null;   // sem normalizar: '/personal/<conta>/Documents/../../x' vira '../../x'
refresh-links-v1.ts:242-243
  if (link.cache.itemId && link.cache.driveId === drive.driveId)
    candidates.push({ kind: 'item', driveId: drive.driveId, itemId: link.cache.itemId });
graph-links-v1.ts:92-101
  const encoded = path.split('/').filter(Boolean).map((piece) => encodeURIComponent(piece)).join('/');
  ... `/drives/${encodeURIComponent(driveId)}/root:/${encoded}?$select=${LINK_ITEM_FIELDS_V1}`
server/graph/request-policy-v1.ts:21-35 (graphUrlV1): new URL(...) resolve '..' e só exige url.pathname.startsWith('/v1.0/').
Verificado com node: new URL('https://graph.microsoft.com/v1.0/drives/D/root:/../../../users/U/drive/root:/x.xlsx') → /v1.0/users/U/drive/root%3A/x.xlsx
run-link-refresh-v1.ts:204-218: find() aceita qualquer item diferente do destino; read() faz download(this.input.driveId, item.id) e os valores são gravados no destino.
`````

**Problema**

Os destinos são planilhas dos professores, editáveis por eles. Os alvos dos vínculos (xl/externalLinks/_rels/*.rels, TargetMode External) e o link.cache.itemId vêm do conteúdo do arquivo. O Worker resolve essas fontes com o app Graph Backend (papel write via Sites.Selected no OneDrive da secretaria, docs/gradebook/NOTAS_ONEDRIVE_SYNC.md:149) e copia os valores para a planilha do professor. Nada limita as fontes às pastas configuradas pelo administrador: quem edita uma planilha sincronizada pode criar um vínculo para outro arquivo do mesmo drive (planilha de outro professor, Relação com dados de alunos) e o refresh preenche as células com dados que essa pessoa não conseguiria abrir com as próprias permissões (confused deputy). Além disso, segmentos '..' escapam do drive na URL do Graph: Sites.Selected bloqueia outros drives, mas o app ainda emite GETs a endpoints arbitrários de /v1.0 (ex.: /users/{id}, /groups/{id}, cobertos por User.Read.All/GroupMember) escolhidos pelo conteúdo da planilha.

**Correção necessária (passo a passo, linha a linha)**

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

**Ganho**

Elimina a extração de dados entre arquivos do OneDrive da secretaria por quem edita uma planilha sincronizada e remove requisições ao Graph controladas pelo conteúdo da planilha.

**Risco / cuidados da correção**

Vínculos legítimos para fontes fora das pastas configuradas deixam de atualizar até o administrador cadastrar essas pastas.

---

### SEG-009 · MÉDIA · Leitor ZIP próprio descompacta partes da planilha sem limite de tamanho (zip bomb derruba o Worker de sincronização)

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/zip-package-v1.ts:107-127`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/zip-package-v1.ts#L107-L127) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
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

O tamanho descompactado declarado (entry.size) é conhecido antes, mas o código infla a parte inteira na memória e só depois compara. Uma planilha sincronizada (professores podem subir nova versão) com uma parte xl/externalLinks/*.xml ou xl/workbook.bin comprimida 1000:1 (poucos MB → GB) estoura os 128 MB do isolate do notas-onedrive-sync, derrubando também o trabalho concorrente (outros arquivos, alarme do coordenador), e o arquivo volta à fila a cada ciclo (negação de serviço persistente). O SheetJS usado em process-workbook e readSourceValuesV1 também não tem teto de descompressão.

**Correção necessária (passo a passo, linha a linha)**

1) zip-package-v1.ts: criar const MAX_PART_BYTES_V1 = 32 * 1024 * 1024 (ajustar ao maior part legítimo medido, com folga).
2) readZipEntryV1 (linhas 118-127):
ANTES:
  if (entry.method === 0) return entry.data;
  if (entry.method !== 8) throw new ZipFormatError(...);
  const inflated = await streamBytesV1(entry.data, new DecompressionStream('deflate-raw'));
DEPOIS:
  if (entry.size > MAX_PART_BYTES_V1) throw new ZipFormatError(`part too large: ${name}`);
  if (entry.method === 0) return entry.data;
  if (entry.method !== 8) throw new ZipFormatError(...);
  const inflated = await inflateBoundedV1(entry.data, entry.size);
onde inflateBoundedV1 lê transform.readable.getReader() em blocos, soma os bytes e faz reader.cancel() + throw ZipFormatError quando o total passa de entry.size (o tamanho declarado pode mentir). streamBytesV1 continua só para a compressão em rewriteZipPackageV1:164.
3) Antes de XLSX.read (process-workbook-v1 e readSourceValuesV1 usado em run-link-refresh-v1.ts:225), chamar readZipPackageV1(bytes) e recusar quando a soma de entry.size passar de um teto (varre só o diretório central, sem inflar).
4) Garantir que 'part too large' vire resultado permanente (codeOfV1 / permanentSourceErrorV1 em run-link-refresh-v1.ts) para não reprocessar a cada minuto.
5) Testes: zip com entry.size declarado de 1 GB → ZipFormatError sem alocar; zip com size declarado pequeno e inflação maior → abortado. Rodar tests/gradebook/onedrive-sync/links-v1.test.ts.

**Ganho**

Memória limitada e previsível no Worker de sincronização; um único arquivo malicioso ou corrompido deixa de derrubar a sincronização da escola.

**Risco / cuidados da correção**

Uma planilha legítima com parte acima do teto deixa de sincronizar; escolher o teto com folga e registrar o código no log.

---

### SEG-010 · MÉDIA · Cota administrativa contornável com barra final ou maiúsculas nas rotas de Pages Functions (import-persistence, import-diagnostics, bootstrap)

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

### SEG-011 · MÉDIA · Delegado de área recebe 'platform.settings.write' sem ter a capability; a checagem no Portal virou tautologia

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin-client/pages-context-v1.ts:25-36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin-client/pages-context-v1.ts#L25-L36) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X4 |
| Outros locais | [`server/student-portal/http/admin/handler-v1.ts:87-103`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/http/admin/handler-v1.ts#L87-L103)<br>[`server/student-portal/http/admin/handler-v1.ts:153-155`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/http/admin/handler-v1.ts#L153-L155)<br>[`server/student-portal/composition/admin-v1.ts:36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/admin-v1.ts#L36)<br>[`server/student-portal/admin/api-v1.ts:83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L83)<br>[`server/student-portal/admin/api-v1.ts:144`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L144)<br>[`server/student-portal/composition/reconciliation-v1.ts:27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/reconciliation-v1.ts#L27)<br>[`server/auth/capabilities.ts:34-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/capabilities.ts#L34-L42) |

**Evidência**

`````ts
pages-context-v1.ts:25-27: `const capability = write ? 'platform.settings.write' : 'platform.settings.read'; const capabilities = capabilitiesForSession(session); if (!areas.some((area) => capabilities.includes(areaCapabilityV1(area)))) return 'forbidden';`. A capability devolvida no contexto (34) é decidida pelo tipo de chamada, não pela sessão. Antes do commit fc6ceb2 (#1513) havia `if (!capabilitiesForRoles(session.roles).includes(capability)) return 'forbidden';`. handler-v1.ts:96 sempre pede write=true para comandos. Do lado do Portal, as barreiras continuam comparando esse campo: composition/admin-v1.ts:36 `(kind === 'command' && trusted.data.capability !== 'platform.settings.write')`, admin/api-v1.ts:83 e :144 (audit-detail/links-preview/bulk-preview) e composition/reconciliation-v1.ts:27. Comandos atendidos por esse caminho (admin-v1.ts contrato): 'links-close' (encerramento anual de vínculos), 'population-start', 'settings-set' em escopo escola, 'school-calendar-set', 'school-bells-set', 'qr-batch', 'sessions-revoke'.
`````

**Problema**

Quem recebeu só a área 'painel-do-aluno' recebe no RPC do Portal um contexto que afirma 'platform.settings.write', capability que a sessão não tem (capabilities.ts:9-24 dá essa capability apenas ao ADMINISTRADOR). Todas as checagens do Portal que dependem desse campo ficaram sem efeito, inclusive para comandos anuais e destrutivos, como encerrar todos os vínculos ou reiniciar a população. O commit de #1513 diz 'cada rota cobra a sua área'. Se a intenção for que o delegado opere todo o Painel, o campo continua enganoso e qualquer RPC futuro que use 'platform.settings.write' como 'é administrador' ficará aberto por engano. Se a intenção não for essa, é escalonamento de privilégio.

**Correção necessária (passo a passo, linha a linha)**

Confirmar com o responsável quais comandos o delegado de área pode executar. Depois:
1) pages-context-v1.ts:25-27: devolver a capability real e o tipo de autoridade:
```ts
const capabilities = capabilitiesForSession(session);
if (!areas.some((a) => capabilities.includes(areaCapabilityV1(a)))) return 'forbidden';
const administrator = capabilities.includes('platform.settings.write');
const capability = write && administrator ? 'platform.settings.write' : 'platform.settings.read';
```
Acrescentar `delegatedWrite: write && !administrator` ao contexto. Isso muda o contrato trustedAdminContextV1 (shared/student-portal-contracts/admin-v1.ts:39-49) e exige issue [CONTRATO] própria.
2) Mais simples, sem mudar contrato: em handler-v1.ts commandBindingV1 (87-103), recusar no ADM os comandos reservados ao administrador quando `!capabilitiesForSession(session).includes('platform.settings.write')`, com uma lista fechada, por exemplo `['links-close','population-start','school-calendar-set','school-bells-set']` e `settings-set`/`settings-inherit` quando `scope.kind === 'school'`. Para isso, verifiedPagesContextV1 passa a receber `requireAdministrator: boolean`, e a linha 27 ganha `if (requireAdministrator && !capabilities.includes('platform.settings.write')) return 'forbidden';`.
3) Nos dois casos, renomear ou comentar no Portal (composition/admin-v1.ts:36, api-v1.ts:83/144, reconciliation-v1.ts:27) que o campo significa 'chamada de escrita autorizada pela área', para não reaparecer como prova de administrador.
4) Testes: tests/admin-access-areas-v1.test.ts ganha um caso 'delegado da área painel-do-aluno não executa links-close' (se for essa a decisão). Os testes de handler-v1 continuam válidos.
5) Validação: npm run verify e um teste manual com uma conta delegada.

**Ganho**

Torna explícito e verificável quem pode executar operações anuais e destrutivas do Portal, e impede que o campo 'capability' seja usado por engano como prova de administrador.

**Risco / cuidados da correção**

Médio: pode retirar de delegados ações que hoje executam. Exige decisão do responsável sobre o escopo da área.

---

### SEG-012 · MÉDIA · Dados com aparência real (prenomes de docentes) em teste público de uma migration pontual já superada

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/import/qualitative-corrections-855-migration.test.ts:18-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/qualitative-corrections-855-migration.test.ts#L18-L162) |
| Categoria | seguranca |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T2 |
| Outros locais | [`migrations/gradebook-simplified/0010_qualitative_corrections_2026_v1.sql:21-33`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0010_qualitative_corrections_2026_v1.sql#L21-L33)<br>[`migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql:40`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/gradebook-simplified/0012_current_state_cleanup_v1.sql#L40) |

**Evidência**

`````ts
As linhas 20-21 inserem em gradebook.professor três prenomes próprios (não sintéticos, ao contrário do restante do repositório, que usa 'SINTETICO'/'TESTE'). Eles são idênticos aos da migration migrations/gradebook-simplified/0010_qualitative_corrections_2026_v1.sql:21-33, que corrige linhas de produção por `p.nome=c.professor` (linha 49). Por isso os nomes coincidem necessariamente com cadastros reais. O teste também afirma histórico: :106-112 `instrumento_historico` = 13 e :113-120 `nota_historico` = 12, mas a migration 0012_current_state_cleanup_v1.sql:40 executa `DELETE FROM gradebook.nota_historico` (o db-snapshot mostra nota_historico com 0 linhas). A 0010 já roda em cadeia em tests/gradebook/relational-schema/current-state-cleanup-863.test.ts:24 e function-execute-1128.test.ts.
`````

**Problema**

O repositório é público e o teste replica nomes de pessoas reais da escola. A regra do AGENTS.md proíbe dados reais (o critério A7 cobre PII em código). Além disso, o teste protege uma correção pontual de 2026 já aplicada, cujo efeito de histórico foi apagado depois pela 0012. Não protege comportamento atual (critério 1).

**Correção necessária (passo a passo, linha a linha)**

1) Apagar tests/gradebook/import/qualitative-corrections-855-migration.test.ts. A cadeia de migrations continua exercitada pelos testes 863/1128.
2) Abrir uma issue [BN] para decidir sobre os nomes na própria migration 0010 (linhas 21-33). É uma migration aplicada e referenciada em server/gradebook/recovery/current-gradebook-schema-v1.ts, então qualquer reescrita precisa considerar a integridade da recuperação. Não alterar sem autorização.
3) Se a correção da 0010 ainda precisar de cobertura, criar uma variante com um mapa sintético. Isso só é possível se a migration deixar de casar por nome; caso contrário, aceitar não ter o teste.
Validar com `npx vitest run tests/gradebook/relational-schema` e grep pelos prenomes em tests/ (deve retornar vazio).

**Ganho**

Tira PII aparente de uma cópia pública adicional e remove um teste de código pontual já superado (162 linhas).

**Risco / cuidados da correção**

Baixo para o teste. A mudança na migration exige decisão do responsável.

---

### SEG-013 · MÉDIA · Nome próprio completo com aparência de pessoa real em fixture de teste (repositório público)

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

### SEG-014 · BAIXA · Verificação de cache e pool do Hyperdrive no deploy ignora o COLLECTOR_DB

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/deploy-cloudflare-pages.yml:229-237`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L229-L237) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`scripts/hyperdrive-production-v1.ts:4-12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/hyperdrive-production-v1.ts#L4-L12)<br>[`wrangler.jsonc:51-54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.jsonc#L51-L54) |

**Evidência**

`````yaml
O passo "Verify dedicated Hyperdrive cache and pool budgets" (229-237) roda `node --experimental-strip-types scripts/hyperdrive-production-v1.ts --apply`. O script cobre só duas configurações (scripts/hyperdrive-production-v1.ts:4-12): `{ name: 'gradebook', id: '476b4175…' }` e `{ name: 'portal', id: '46ac2fcb…' }`. O mesmo workflow exige o binding `COLLECTOR_DB` = '74fa00272a0b420582ccb5e55be6356f' (linha 194), e docs/infra/COLLECTOR_AUTH_PREPARATION.md:75-77 define para ele "collector_runtime, cache desligado … limite Hyperdrive de 5 conexões".
`````

**Problema**

O deploy detecta e corrige deriva (cache ligado ou pool acima do orçamento) nos Hyperdrives do Banco e do Portal, mas não no do coletor, que atende autenticação de dispositivos (challenges, oauth_grants, pairings). Se o cache for religado no painel, o deploy segue verde e leituras SELECT de autenticação podem vir do cache do Hyperdrive. Um dispositivo revogado ou um desafio consumido podem aparecer válidos até o fim do max_age.

**Correção necessária (passo a passo, linha a linha)**

1) scripts/hyperdrive-production-v1.ts:4-12, acrescente ao array `configurations`:
```ts
  {
    name: 'collector',
    id: '74fa00272a0b420582ccb5e55be6356f',
    role: 'collector_runtime',
    maximum: 5,
  },
```
`hyperdrivePatchV1` já aceita o sufixo de role `.<ref-do-projeto-supabase>` e exige limite >= 5, compatível com o limite de 5 documentado.
2) Ajuste tests/hyperdrive-production-v1.test.ts: os mocks de fetch passam a ver 3 configurações e as asserções de `result` passam de 2 para 3 itens. A constante do ID do coletor já existe na linha 139.
3) Atenção, AGENTS.md: com `--apply`, o deploy passa a PATCHar o Hyperdrive do coletor se ele estiver fora do padrão, o que é uma alteração em recurso Cloudflare. Obtenha autorização explícita do responsável antes, ou rode primeiro sem `--apply` (modo só verificação) via o operador read-only.
4) Validação: `npx vitest run tests/hyperdrive-production-v1.test.ts`; no próximo deploy, o passo deve listar 3 configurações `verified`.

**Ganho**

A deriva do Hyperdrive dedicado à autenticação do coletor passa a ser detectada a cada deploy, com a mesma garantia já aplicada ao Banco e ao Portal.

**Risco / cuidados da correção**

Baixo. Se o token Hyperdrive não tiver acesso a essa configuração, o resultado `permission-required` aparece no próximo deploy.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. scripts/hyperdrive-production-v1.ts:4-12 lista só 'gradebook' e 'portal'. O deploy exige o binding COLLECTOR_DB=74fa00272a0b420582ccb5e55be6356f (deploy-cloudflare-pages.yml:194), e docs/infra/COLLECTOR_AUTH_PREPARATION.md:74-77 exige cache desligado e limite de 5 conexões. O coletor tem SELECTs puros de autorização e pareamento (server/collector/authorization-store-v1.ts:22, :137, :147 e pairing-store-v1.ts:95, :152) que seriam cacheáveis se o cache fosse religado. `hyperdrivePatchV1` aceita o sufixo de role e o mínimo de 5. No teste, o helper `stored()` e os mocks que hoje distinguem só gradebook/portal pela URL precisam passar a conhecer o role 'collector_runtime'; o ID já aparece em tests/hyperdrive-production-v1.test.ts:139. A correção registra corretamente que `--apply` passaria a alterar um recurso Cloudflare e que isso exige autorização (AGENTS.md). Severidade baixa adequada.

</details>

---

### SEG-015 · BAIXA · Endurecimento de workflows: token persistido em jobs que executam o código do repositório e expressão ${{ vars.* }} interpolada em run:

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/deploy-student-portal.yml:151-165`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-student-portal.yml#L151-L165) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Lote(s) de origem | C01 |
| Outros locais | [`.github/workflows/frequency-postgres-v2.yml:46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/frequency-postgres-v2.yml#L46)<br>[`.github/workflows/entra-maintenance.yml:518`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/entra-maintenance.yml#L518) |

**Evidência**

`````yaml
deploy-student-portal.yml:151-152, no job runtime-proof (`environment: production`), aparece `uses: actions/checkout@3d3c42e5…` SEM `with: persist-credentials: false`. Em seguida a linha 165 roda `npm run verify` (toda a suíte e todos os builds). O mesmo acontece em frequency-postgres-v2.yml:46 (`- uses: actions/checkout@3d3c42e5…` sem `with`). Todos os outros checkouts do lote usam `persist-credentials: false`, por exemplo validate-pull-request.yml:25-28. entra-maintenance.yml:518 interpola diretamente no shell: `ENTRA_MAINTENANCE_CLIENT_ID="${{ vars.ENTRA_MAINTENANCE_CLIENT_ID }}"  WEB_APPLICATION_OBJECT_ID="${{ vars.WEB_APPLICATION_OBJECT_ID }}" …`. Os demais passos do mesmo arquivo passam essas variáveis por `env:` (por exemplo 147-150 e 265-270).
`````

**Problema**

Com as credenciais persistidas, o GITHUB_TOKEN fica gravado em .git/config, ao alcance de qualquer processo que `npm run verify` ou os testes executem (contents: read; impacto baixo porque o repositório é público, mas destoa do padrão adotado no resto). A interpolação `${{ }}` dentro de `run:` é o padrão clássico de injeção em Actions. Aqui o valor vem de variável de repositório já validada como UUID em 232-235, o que limita o risco, mas o passo foge do padrão `env:` do resto do arquivo e o lint de segurança de workflows o sinaliza.

**Correção necessária (passo a passo, linha a linha)**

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

**Ganho**

Padrão de endurecimento uniforme em todos os workflows: nenhum token persistido em job que executa código e nenhuma expressão interpolada em shell.

**Risco / cuidados da correção**

Nenhum.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado. deploy-student-portal.yml:151-152 (job runtime-proof, environment production, roda `npm run verify` na linha 165) e frequency-postgres-v2.yml:46 fazem checkout sem `persist-credentials: false`, ao contrário de todos os outros checkouts do repositório (grep). entra-maintenance.yml:518 interpola `${{ vars.* }}` dentro de `run:`, enquanto o resto do arquivo usa `env:`. O risco real é pequeno: o token tem só `contents: read` num repositório público, e as vars são validadas como UUID em 231-235 antes de chegar a esse passo. Isso é coerente com a severidade baixa que o próprio achado atribui. O `git ls-remote origin` da linha 164 funciona anonimamente (repositório público). A correção é segura e uniformiza o endurecimento.

</details>

---

### SEG-016 · BAIXA · "Sair" revoga o sid só até o exp do cookie atual; uma cópia selada antes de encurtar a duração volta a valer depois

| Campo | Valor |
|---|---|
| Local | [`functions/[[path]].ts:359-369`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L359-L369) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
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

### SEG-017 · BAIXA · /api/platform/settings/session lê o corpo inteiro sem limite nem checagem de Content-Type (única rota que não usa readBoundedJson)

| Campo | Valor |
|---|---|
| Local | [`functions/[[path]].ts:399-409`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L399-L409) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### SEG-018 · BAIXA · Migration 0010 e seu teste publicam primeiros nomes reais de professores e o nome de uma planilha real de notas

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

### SEG-019 · BAIXA · Inventário de rate limits ainda checa colisão só na faixa da #1249 e ignora 3101260, 100715 e 200715 do Portal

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

### SEG-020 · BAIXA · Laço sem limite sobre o intervalo de abas de uma referência XTI vinda do arquivo (.xlsb) na leitura de fórmulas

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/formula-references-v1.ts:275-285`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/formula-references-v1.ts#L275-L285) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C12 |
| Outros locais | [`server/gradebook/onedrive-sync/links/formula-references-v1.ts:240-247`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/formula-references-v1.ts#L240-L247)<br>[`wrangler.notas-onedrive-sync.jsonc:16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.notas-onedrive-sync.jsonc#L16) |

**Evidência**

`````ts
formula-references-v1.ts:243-246 `out.xti.push({ book: u32(...), first: i32(data, 8 + i * 12), last: i32(data, 12 + i * 12) });` — valores lidos do BrtExternSheet da planilha.
:281-283 `if (!xti || !part || xti.first < 0) continue; for (let sheet = xti.first; sheet <= Math.max(xti.first, xti.last); sheet++) collector.add(part, sheet, area);` — `last` pode chegar a 2^31−1; collector.add só descarta abas fora da lista (:44-47) depois de iterar.
`````

**Problema**

Um .xlsb da pasta de destino com um XTI adulterado (last enorme) faz a leitura de uso iterar até ~2 bilhões de vezes por referência, estourando o limite de CPU (cpu_ms 30000 em wrangler.notas-onedrive-sync.jsonc:16) da invocação /vinculos. O vínculo falha como LINKS-UNREACHABLE e é tentado de novo com backoff, consumindo 30 s de CPU a cada tentativa. Exige arquivo forjado em pasta editável; impacto limitado à atualização de vínculos daquela planilha.

**Correção necessária (passo a passo, linha a linha)**

formula-references-v1.ts: limitar o intervalo ao número de abas que o vínculo lista.
1) Em UseCollectorV1 (:37-72) acrescentar `sheetCount(part: string): number { return this.sheets.get(part)?.length ?? 0; }`.
2) :282 ANTES `for (let sheet = xti.first; sheet <= Math.max(xti.first, xti.last); sheet++)` DEPOIS `const last = Math.min(Math.max(xti.first, xti.last), collector.sheetCount(part) - 1); for (let sheet = xti.first; sheet <= last; sheet++)`.
Comportamento idêntico para arquivos válidos (abas fora da lista já eram descartadas). Se workbook-model-v1 tiver laço equivalente sobre xti, aplicar o mesmo limite (ou resolver junto com a unificação dos leitores). Teste em tests/gradebook/onedrive-sync/links-v1.test.ts: rgce com PtgRef3d apontando para XTI {first: 0, last: 0x7fffffff} conclui rápido e registra só a aba 0.

**Ganho**

Remove um vetor de exaustão de CPU por arquivo malformado na atualização de vínculos.

**Risco / cuidados da correção**

Muito baixo.

---

### SEG-021 · BAIXA · readZipEntryV1 descompacta partes da planilha sem limite e só confere o tamanho declarado no fim; a atualização de vínculos pode estourar a memória do Worker de sincronização

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/zip-package-v1.ts:107-127`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/zip-package-v1.ts#L107-L127) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Lote(s) de origem | C14 |
| Outros locais | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L186),659,679<br>[`server/gradebook/onedrive-sync/links/formula-references-v1.ts:288-294`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/formula-references-v1.ts#L288-L294)<br>[`server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts:347-354`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/workbook-model-v1.ts#L347-L354) |

**Evidência**

`````ts
zip-package-v1.ts:118-126
  if (entry.method === 0) return entry.data;
  if (entry.method !== 8) throw new ZipFormatError(...);
  const inflated = await streamBytesV1(entry.data, new DecompressionStream('deflate-raw'));
  if (inflated.length !== entry.size || crc32V1(inflated) !== entry.crc32) throw ...
:114  const [out] = await Promise.all([new Response(transform.readable).arrayBuffer(), written]);
O limite NOTAS_MAX_WORKBOOK_BYTES (8 MiB por padrão, sync-coordinator-v1.ts:199) vale só para o arquivo compactado. As partes descompactadas (sheets, workbook.bin, externalLink*.bin) passam por readZipEntryV1 em refresh-links-v1.ts:186,659,679, formula-references-v1.ts:288-294,463-474 e workbook-model-v1.ts:347-354.
`````

**Problema**

O limite NOTAS_MAX_WORKBOOK_BYTES (8 MiB por padrão, sync-coordinator-v1.ts:199, aplicado em graph-drive-v1.ts:305-322) vale só para o arquivo compactado. Na atualização de vínculos, cada parte do pacote (link parts, workbook.bin, sheets) passa por readZipEntryV1. Ali, streamBytesV1 (linhas 107-116) acumula toda a saída do DecompressionStream em `new Response(...).arrayBuffer()` antes de comparar com entry.size e o CRC (linha 124). Uma parte muito compressível, ou com tamanho declarado falso, é inflada por inteiro e pode abortar o isolate do notas-onedrive-sync (128 MB). Os chamadores são refresh-links-v1.ts:186, 192, 659 e 679, formula-references-v1.ts:288-294 e 463-474 e workbook-model-v1.ts:347-354. Hoje esse aborto aparece como falha genérica, não como 'too-large'. Limitação: as mesmas planilhas também são lidas pelo SheetJS (teacher-workbook-preparation-v1.ts:62 e source-values-v1.ts:93), que infla sem limite. A correção abaixo cobre só o leitor ZIP próprio. Uma proteção completa do Worker exigiria inflar cada planilha duas vezes antes do SheetJS, um custo de CPU que não compensa para uma ameaça que depende de alguém interno com escrita na pasta.

**Correção necessária (passo a passo, linha a linha)**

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

**Ganho**

O consumo de memória do Worker de sincronização fica limitado, com falha limpa em vez de abortar o isolate.

**Risco / cuidados da correção**

Baixo; partes legítimas de planilhas escolares ficam muito abaixo de 48 MB.

<details><summary>Notas da verificação</summary>

Verificador: O ponto existe: readZipEntryV1 (zip-package-v1.ts:118-127) infla a parte inteira em memória e só depois compara com entry.size. O achado, porém, não diz que a mesma planilha também passa pelo SheetJS sem limite. As planilhas dos professores são lidas no import do sync (teacher-workbook-preparation-v1.ts:62 → createFastTeacherSheetJsV1, com fallback para xlsx.read) e as fontes dos vínculos em source-values-v1.ts:93. Por isso o limite em readZipEntryV1 só garante falha limpa na etapa de atualização de vínculos, não protege o Worker inteiro. O cenário exige alguém com escrita na pasta escolar. A severidade baixa é adequada, desde que o ganho seja descrito com esse alcance.

</details>

---

### SEG-022 · BAIXA · Respostas 5xx do Banco expõem diagnóstico interno do PostgreSQL em cabeçalho HTTP que nenhum cliente lê

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/persistence/postgres/official-gradebook-database-v1.ts:22-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/official-gradebook-database-v1.ts#L22-L76) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
| Outros locais | [`server/gradebook/persistence/postgres/postgres-database-v1.ts:108-142`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/postgres-database-v1.ts#L108-L142)<br>[`tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts:110`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts#L110) |

**Evidência**

`````ts
official-gradebook-database-v1.ts:22-31
export const GRADEBOOK_POSTGRES_FAILURE_HEADER_V1 = 'X-Gradebook-Postgres-Failure';
function withProviderHeader(response, provider, diagnostic = null) {
  const headers = new Headers(response.headers);
  headers.set('X-Gradebook-Storage-Provider', provider);
  if (diagnostic !== null)
    headers.set(GRADEBOOK_POSTGRES_FAILURE_HEADER_V1, JSON.stringify(diagnostic));
:72-76 response.status >= 500 ? database.lastFailure() : null
postgres-database-v1.ts:108-142 failureDiagnostic → { operation, relation (nome da tabela extraído do SQL), errorType, sqlState, category }.
grep: nenhum uso desses cabeçalhos em src/ (só em tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts).
`````

**Problema**

Em toda falha 5xx das rotas do Banco o navegador recebe nome de tabela, tipo do erro, SQLSTATE e categoria (permissão, relação inexistente, timeout). É detalhe interno de esquema entregue ao cliente (critério A7) sem nenhum consumidor; o X-Gradebook-Storage-Provider é constante ('postgres') e também não é lido.

**Correção necessária (passo a passo, linha a linha)**

1) official-gradebook-database-v1.ts:22-37 e 72-76: remover withProviderHeader e o export GRADEBOOK_POSTGRES_FAILURE_HEADER_V1; no lugar, quando response.status >= 500 e database.lastFailure() não for null, registrar no log do servidor:
  console.error(JSON.stringify({ message: 'gradebook_postgres_failure', ...database.lastFailure() }));
e devolver a resposta original (return response).
2) Linha 69: remover 'X-Gradebook-Storage-Provider': 'unconfigured' (manter Cache-Control).
3) Testes: tests/gradebook/postgres-cutover/official-gradebook-database-v1.test.ts linhas 9, 59, 110, 113, 135, 200 — trocar as asserções de cabeçalho por spy em console.error e por status/corpo.
4) Validação: provocar uma falha 5xx em preview e conferir que a resposta não tem X-Gradebook-* e que o log tem o diagnóstico.

**Ganho**

Diagnóstico continua disponível (no log) sem vazar estrutura do banco para o navegador; remove código sem consumidor.

**Risco / cuidados da correção**

Nenhum funcional; quem depurava pelo DevTools passa a usar os logs.

---

### SEG-023 · BAIXA · Busca de pessoa no Entra duplicada (Acessos e Grupos) e só uma das cópias recusa caracteres que o Graph lê como parte do endereço

| Campo | Valor |
|---|---|
| Local | [`server/platform/groups/groups-graph-v1.ts:146-162`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-graph-v1.ts#L146-L162) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X3 |
| Outros locais | [`server/platform/access-http-v1.ts:65-96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/access-http-v1.ts#L65-L96)<br>[`server/platform/groups/groups-http-v1.ts:70-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L70-L74)<br>[`server/platform/groups/groups-http-v1.ts:235-240`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/groups/groups-http-v1.ts#L235-L240) |

**Evidência**

`````ts
server/platform/access-http-v1.ts:65-70
/** Characters Graph would read as part of the address, not of the name. */
const UNSAFE_LOOKUP_V1 = /[/\\?#%$]/u;
async function findPersonV1(env, email) {
  if (UNSAFE_LOOKUP_V1.test(email)) return null;
  ... path: `/users/${encodeURIComponent(email)}?$select=id,userPrincipalName` ... fallback `mail eq '...'` com $top 2
server/platform/groups/groups-graph-v1.ts:146-162 (person):
  await get<GraphUserV1>(`/users/${encodeURIComponent(email)}?$select=${PERSON_FIELDS_V1}`)  // sem a guarda
  ... fallback `mail eq '${odataTextV1(email)}'`, $top '2', length === 1
server/platform/groups/groups-http-v1.ts:70-74: email só passa por /^[^\s@]{1,64}@[^\s@]{1,255}$/u (aceita / ? # % $).
groups-http-v1.ts:235-240: o id devolvido vai direto para graph.addMember(input.groupId, person.id).
`````

**Problema**

A mesma lógica (UPN → fallback por mail com $top 2) existe em dois lugares com regras divergentes. Os autores de Acessos registraram que o Graph interpreta caracteres codificados como parte do caminho; em Grupos a mesma entrada chega ao Graph sem essa proteção e o objeto devolvido é adicionado ao grupo pelo app (GroupMember.ReadWrite.All), inclusive aos grupos de papel como o de administradores. O risco é limitado (só administradores chamam), mas a divergência permite que um texto malformado resolva um objeto diferente de um usuário.

**Correção necessária (passo a passo, linha a linha)**

1) Unificar: exportar de server/platform/groups/groups-graph-v1.ts uma função findEntraPersonV1(env, email) com a guarda if (/[/\\?#%$]/u.test(email)) return null; antes do GET, mantendo o retorno completo de personFromGraphV1.
2) groups-graph-v1.ts:146-162 (person) passa a chamar essa função; access-http-v1.ts:65-96 remove UNSAFE_LOOKUP_V1/findPersonV1 e usa findEntraPersonV1, mapeando { oid: person.id.toLowerCase(), email: normalizeAccessEmailV1(person.email ?? email) } (person.email já vem de mail ?? userPrincipalName; para manter o UPN como hoje, acrescentar userPrincipalName ao retorno interno).
3) Opcional: em groups-graph-v1.ts:132 (members) já se filtra isUserV1; aplicar o mesmo filtro no retorno de person() para garantir que só #microsoft.graph.user seja aceito.
4) Testes: tests/admin-groups-v1.test.ts — add-member com email contendo '/' ou '%' → person-not-found sem chamada ao Graph; testes de Acessos continuam (setAccessPeopleForTestsV1 mantém a injeção).
5) Validação: adicionar e remover um membro e conceder uma área em produção.

**Ganho**

Uma única regra de busca no Entra, com a proteção aplicada nos dois fluxos; menos código duplicado.

**Risco / cuidados da correção**

Baixo; endereços com esses caracteres não são e-mails válidos no tenant.

---

### SEG-024 · BAIXA · verifiedPagesContextV1 não usa `write` para autorizar: o servidor não aplica a regra de 'somente leitura' do ADM (falha latente) e a documentação descreve uma checagem que não existe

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

### SEG-025 · BAIXA · Diagnóstico de front-end usa uma chave global de rate limit sem limite por par de rede: um cliente esgota a cota da escola e injeta falsas falhas de navegador

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/composition/observed-self-v1.ts:49-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/observed-self-v1.ts#L49-L83) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | C19 |
| Outros locais | [`server/student-portal/observability/signal-buffer-v1.ts:59`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/signal-buffer-v1.ts#L59)<br>[`server/student-portal/observability/anonymous-peer-v1.ts:36-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/anonymous-peer-v1.ts#L36-L43) |

**Evidência**

`````ts
observed-self-v1.ts:74-77: `const allowed = await env.PORTAL_AUTH_GLOBAL.limit({ key: 'student-portal:frontend-diagnostic:v1' });` é uma chave fixa compartilhada por todos os clientes (binding de 3000/min). A única proteção de origem é `request.headers.get('origin') !== env.PORTAL_ORIGIN` (linha 51), cabeçalho que qualquer cliente fora do navegador forja. Todas as outras rotas públicas chamam `checkPortalAnonymousV1(env, '<rota>-entry', request)` por par de rede (frequency-v2.ts:116, schedule-v1.ts:106, incidents-v1.ts:95, self-v1.ts:151, 211, 253, 273 e 323); esta não. Cada aceite grava `{ source: 'browser-*', outcome: 'failed' }` no DO (linha 79), limitado a 60 por intervalo pelo buffer (signal-buffer-v1.ts:59).
`````

**Problema**

Um único script anônimo pode (a) consumir as 3000 chamadas por minuto da chave global, fazendo os diagnósticos reais de toda a escola receberem 429 e se perderem, e (b) preencher o teto de 60 amostras 'browser-module/render/read failed' por intervalo, fazendo a revisão de saúde do ADM mostrar falhas de navegador inexistentes. O impacto se limita à telemetria, mas compromete a confiabilidade do painel usado para triagem.

**Correção necessária (passo a passo, linha a linha)**

1) observed-self-v1.ts:71-77: limite por par de rede com o mecanismo já existente, antes da chave global. DEPOIS: `if (!env.PORTAL_AUTH_GLOBAL || !env.PORTAL_LIVE) return reply(503); try { await checkPortalAnonymousV1(env, 'diagnostic-entry', request); const allowed = await env.PORTAL_AUTH_GLOBAL.limit({ key: 'student-portal:frontend-diagnostic:v1' }); ...} catch (error) { return reply(error instanceof PortalRateLimitErrorV1 && error.state === 'rate-limited' ? 429 : 503); }`. Importe `checkPortalAnonymousV1` (observability/anonymous-peer-v1) e `PortalRateLimitErrorV1`. 2) metrics-v1.ts:87-111: acrescente 'diagnostic-entry' ao enum de `portalOperationBurstMetricV1.operation`; sem isso a métrica do limite é descartada em silêncio, embora a checagem funcione. 3) Para reduzir ainda mais o efeito de uma chave compartilhada, a chave global pode virar por par: `key: 'student-portal:frontend-diagnostic:v1\0' + portalAnonymousSubjectV1(request)`. 4) Teste: em tests/student-portal (teste existente do diagnóstico), um par que excede o limite recebe 429 e outro par continua aceito. Validação: `npm run verify`.

**Ganho**

Diagnósticos legítimos deixam de poder ser bloqueados por um único cliente, e o painel de saúde fica menos sujeito a sinais forjados em massa.

**Risco / cuidados da correção**

Baixo: usa o mesmo binding e o mesmo padrão das demais rotas públicas.

---

### SEG-026 · BAIXA · Durable Object único do live aceita sockets ilimitados por conta e só fecha os expirados quando há publicação

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/live/live-updates-v1.ts:143-186`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/live/live-updates-v1.ts#L143-L186) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### SEG-027 · BAIXA · portalSessionJsonV1 entrega frequência, horário e ocorrências sem os cabeçalhos de proteção de portalJsonV1

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/runtime/http-v1.ts:21-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/runtime/http-v1.ts#L21-L30) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### SEG-028 · BAIXA · Página de erro de entrada mostra qualquer texto vindo do parâmetro correlationId da URL

| Campo | Valor |
|---|---|
| Local | [`src/App.tsx:57-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L57-L62) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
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

---

### SEG-029 · BAIXA · Relatório Smecel é lido por inteiro antes do limite de linhas: falta sheetRows na leitura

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

### SEG-030 · BAIXA · Fixture 'sintética' do Coletor usa CPF com dígitos verificadores válidos e telefones plausíveis do DDD 73 em repositório público

| Campo | Valor |
|---|---|
| Local | [`tests/attendance/synthetic-fixture-v2.ts:75-113`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/synthetic-fixture-v2.ts#L75-L113) |
| Categoria | seguranca |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | T1 |
| Outros locais | [`tests/attendance/postgres-v2.test.ts:1494`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/postgres-v2.test.ts#L1494)<br>[`tests/attendance/student-report-v2.test.ts:447`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/student-report-v2.test.ts#L447) |

**Evidência**

`````ts
80  cpf: '01234567890',
89  mobile: '73999990000',
90  cep: '05990000',
97  filiation1Phone: '73999990001',
101 guardianCpf: '00000000191',

Cálculo dos dígitos de 012.345.678-90: soma 156, 156 mod 11 = 2 => 1º DV 9 ✓; soma 210, 210 mod 11 = 1 => 2º DV 0 ✓ (CPF válido). 000.000.001-91 também passa nos dois DVs.
Contrato: shared/attendance-contracts/frequency-v2.ts:37 `cpf: profileDigits(/^\d{11}$/u)` (não valida DV).
`````

**Problema**

AGENTS.md proíbe dados reais de pessoas em fixtures (repositório público). '01234567890' e '00000000191' são CPFs com dígitos verificadores válidos e, portanto, podem ter sido atribuídos a pessoas reais. '7399999000x' são celulares plausíveis no DDD 73 (sul da Bahia, região da escola). O contrato só exige 11 dígitos, então valores reconhecidamente inválidos funcionariam igual. Os mesmos valores se espalham por postgres-v2.test.ts:1494 e student-report-v2.test.ts:447.

**Correção necessária (passo a passo, linha a linha)**

1) Em tests/attendance/synthetic-fixture-v2.ts, troque por valores impossíveis que ainda passam no contrato: `cpf: '11111111111'` (dígitos iguais nunca são emitidos), `guardianCpf: '22222222222'`, `mobile: '0000000000'`, `filiation1Phone: '0000000001'`, `cep: '00000000'`.
2) Em tests/attendance/postgres-v2.test.ts:1494 e tests/attendance/student-report-v2.test.ts:447, troque `'73999990002'` por `'0000000002'`.
3) O hash fixo `'UJiS35CRBdZZ0j-atvPpsO-81chuk_CexsuqK7DbnUI'` (student-report-v2.test.ts:388-398) é compartilhado com o Coletor (tests/test_student_report.py, PROFILE_SENT, conforme o comentário nas linhas 71-74 da fixture). Recalcule-o e atualize os dois repositórios no mesmo ciclo.
Para validar: `npx vitest run tests/attendance/student-report-v2.test.ts tests/attendance/postgres-v2.test.ts`.

**Ganho**

Elimina a chance de um CPF ou telefone de uma pessoa real ficar publicado como fixture.

**Risco / cuidados da correção**

Médio: exige mudança coordenada com o repositório do Coletor por causa do hash fixo compartilhado.

---

### SEG-031 · INFO · revoke_device_admin_v2 recebe p_admin e só testa NULL; o autor da revogação fica registrado apenas 8 dias em attendance.receipt_v2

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

### SEG-032 · INFO · Bloqueio por tentativas zera a cada ciclo; com o PIN igual ao ano de nascimento, a ativação depende só do sigilo do cartão QR

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/auth/auth-service-v1.ts:63-91`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/auth-service-v1.ts#L63-L91) |
| Categoria | seguranca |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | verificação pendente (aguardando o verificador adversarial) |
| Lote(s) de origem | X4 |
| Outros locais | [`server/student-portal/birth-year/canonical-pin-v1.ts:62-65`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/birth-year/canonical-pin-v1.ts#L62-L65)<br>[`shared/student-portal-contracts/policy-v1.ts:22-30`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/policy-v1.ts#L22-L30)<br>[`server/student-portal/auth/auth-service-v1.ts:109-142`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/auth/auth-service-v1.ts#L109-L142) |

**Evidência**

`````ts
auth-service-v1.ts:74-88: quando `previous.blockedUntil` já passou, attempts() devolve `failures: 0` (o contador recomeça a cada fim de bloqueio). O PIN é o ano de nascimento (birth-year/canonical-pin-v1.ts:62-65 `const verifier = await cryptoPort.deriveVerifier(String(year), pepperVersion);`; docs/student-portal/MASTER_SPEC.md D-042). Política padrão (shared/student-portal-contracts/policy-v1.ts DEFAULT_RISK_V1): challengeAfter 3, blockAfter 5, blockSeconds 900.
`````

**Problema**

Para quem tiver o cartão QR de uma conta pendente de ativação ou com senha redefinida, os anos de nascimento plausíveis de uma turma são poucos (2 a 5). Os 5 palpites da primeira janela (Turnstile a partir do 3º) costumam bastar para criar a senha e tomar a conta antes da família. Como o contador zera a cada ciclo de 15 minutos, nem uma lista maior seria barrada. Não é falha de implementação: é consequência da decisão D-042, e a segurança real do primeiro acesso é o sigilo do cartão.

**Correção necessária (passo a passo, linha a linha)**

Decisão do responsável (D-042 fica mantida). Medidas compatíveis com ela:
1) Contador acumulado para o passo 'pin': em attempts() (74-88), não zerar `failures` quando o bloqueio expira se a conta está em 'pending-activation'/'reset-required'. Depois de N bloqueios (por exemplo, 2), exigir 'account-reset' pelo Painel, gravando a auditoria `reason: 'pin-lockout'` já suportada pelo modelo de detalhe.
2) Sinalizar no Painel (Auditoria/Saúde) contas com falhas de PIN repetidas, usando os eventos 'login-failed' com `step: 'pin'` que já são gravados (failed() em 109-142), para a Secretaria agir antes da família.
3) Orientar na entrega do cartão (envelope, aviso de não fotografar). Não exige código.
Validação: testes de auth-service com 11 PINs errados em 3 janelas → a conta exige redefinição.

**Ganho**

Reduz a janela de tomada de conta com um cartão QR extraviado ou fotografado.

**Risco / cuidados da correção**

Médio: pode gerar mais pedidos de redefinição à Secretaria.

---
