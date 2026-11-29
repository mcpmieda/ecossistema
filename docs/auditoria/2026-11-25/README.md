# Auditoria completa do ecossistema — 25/11/2026

Commit auditado: [`f0b1f6c55224595d80b9ff2590a7336d7f80581d`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d) (branch `main`). Todas as referências de linha apontam para esse commit.

**Estado:** versão em atualização. Todos os lotes listados na tabela de cobertura foram auditados; achados marcados como "verificação pendente" ainda aguardam o verificador adversarial e podem ser refutados — este relatório será atualizado nesta mesma PR quando a verificação terminar.

Este relatório é **somente diagnóstico**: nenhuma linha de código, migration, configuração ou dado foi alterada. Cada achado traz o local exato (link para a linha no commit auditado), a evidência, o problema, a correção passo a passo e o ganho. Ficaram fora de escopo, por pedido do responsável: sugestões de backup, mudança de plano Supabase/Cloudflare e a trava do ano atual.

**Como usar:** comece pela tabela de achados críticos e altos abaixo; depois percorra cada documento por severidade. Cada correção deve virar uma entrega própria (issue/PR curta), conforme o AGENTS.md. Nada aqui autoriza alterar produção sem a validação de sempre (`npm run verify`, CI e revisão).

## Números

- Achados publicados: **775** (CRÍTICA: 0 · ALTA: 4 · MÉDIA: 119 · BAIXA: 631 · INFO: 21).
- Achados brutos dos auditores: 823; refutados pelos verificadores adversariais: 38; derrubados na 2ª verificação de graves: 0; unificados por duplicidade: 10.
- Por categoria: codigo-morto 171 · testes 105 · desnecessario 93 · bug 91 · simplificacao 75 · manutencao 62 · performance 49 · logica 35 · seguranca 32 · interface 31 · banco-dados 12 · retencao-dados 10 · ci-cd 7 · dependencias 2.

## Documentos

- [Segurança](01-seguranca.md) — 32 achados (CRÍTICA: 0 · ALTA: 2 · MÉDIA: 11 · BAIXA: 17 · INFO: 2)
- [Bugs e lógica](02-bugs-e-logica.md), [parte 2](02-bugs-e-logica-parte-2.md) — 126 achados (CRÍTICA: 0 · ALTA: 2 · MÉDIA: 48 · BAIXA: 73 · INFO: 3)
- [Banco de dados e retenção de dados](03-banco-de-dados.md) — 22 achados (CRÍTICA: 0 · ALTA: 0 · MÉDIA: 1 · BAIXA: 19 · INFO: 2)
- [Código morto, desnecessário e simplificações](04-codigo-morto-e-enxugamento.md), [parte 2](04-codigo-morto-e-enxugamento-parte-2.md), [parte 3](04-codigo-morto-e-enxugamento-parte-3.md), [parte 4](04-codigo-morto-e-enxugamento-parte-4.md) — 311 achados (CRÍTICA: 0 · ALTA: 0 · MÉDIA: 11 · BAIXA: 295 · INFO: 5)
- [Desempenho e rapidez](05-desempenho.md) — 49 achados (CRÍTICA: 0 · ALTA: 0 · MÉDIA: 12 · BAIXA: 37 · INFO: 0)
- [CI/CD, dependências, interface e manutenção](06-ci-dependencias-e-manutencao.md), [parte 2](06-ci-dependencias-e-manutencao-parte-2.md) — 99 achados (CRÍTICA: 0 · ALTA: 0 · MÉDIA: 8 · BAIXA: 87 · INFO: 4)
- [Testes](07-testes.md), [parte 2](07-testes-parte-2.md) — 96 achados (CRÍTICA: 0 · ALTA: 0 · MÉDIA: 16 · BAIXA: 79 · INFO: 1)
- [Volume de código: por que tantas linhas e o que enxugar](08-volume-de-codigo.md) — 40 achados (CRÍTICA: 0 · ALTA: 0 · MÉDIA: 12 · BAIXA: 24 · INFO: 4)

## Achados críticos e altos (corrigir primeiro)

| ID | Sev. | Título | Local |
|---|---|---|---|
| [BUG-001](02-bugs-e-logica.md#bug-001--alta--recálculo-grava-resultado-errado-sem-aviso-quando-uma-fórmula-da-cadeia-não-pode-ser-decodificada) | ALTA | Recálculo grava resultado errado, sem aviso, quando uma fórmula da cadeia não pode ser decodificada | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:455-474`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L455-L474) |
| [BUG-002](02-bugs-e-logica.md#bug-002--alta--estado-público-dos-fornecedores-sempre-status-não-confirmado-redirect-error-é-recusado-pelo-workerd) | ALTA | Estado público dos fornecedores sempre 'Status não confirmado': `redirect: 'error'` é recusado pelo workerd | [`server/platform/system-health-providers-v1.ts:58-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-providers-v1.ts#L58-L80) |
| [SEG-001](01-seguranca.md#seg-001--alta--atualização-de-vínculos-lê-com-a-permissão-da-aplicação-qualquer-arquivo-do-onedrive-da-secretaria-apontado-por-uma-planilha-de-professor) | ALTA | Atualização de vínculos lê, com a permissão da aplicação, qualquer arquivo do OneDrive da secretaria apontado por uma planilha de professor | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:231-251`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L231-L251) |
| [SEG-002](01-seguranca.md#seg-002--alta--revogação-de-sessão-do-adm-sair-nunca-é-lida-como-revogada-o-adaptador-converte-boolean-em-1-e-a-checagem-compara-com-true) | ALTA | Revogação de sessão do ADM ("Sair") nunca é lida como revogada: o adaptador converte boolean em 1 e a checagem compara com true | [`server/gradebook/persistence/postgres/postgres-database-v1.ts:150-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/postgres-database-v1.ts#L150-L153) |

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
| C10 | server/gradebook, server/gradebook/application/audit, server/gradebook/application/council … | 14 | 4484 | 14 | 4484 | 11 | 0 | 11 | pendente |
| C11 | server/gradebook/application/read-models, server/gradebook/application/results, server/gradebook/application/settings … | 21 | 4323 | 21 | 4323 | 15 | 0 | 15 | pendente |
| C12 | server/gradebook/onedrive-sync, server/gradebook/onedrive-sync/links | 9 | 4463 | 9 | 4463 | 11 | 0 | 11 | pendente |
| C13 | server/gradebook/onedrive-sync/links | 8 | 4350 | 8 | 4358 | 21 | 2 | 19 | sim |
| C14 | server/gradebook/onedrive-sync/links, server/gradebook/persistence/postgres, server/gradebook/recovery | 17 | 4008 | 17 | 4008 | 14 | 2 | 12 | sim |
| C15 | server/graph, server/http, server/platform … | 20 | 3306 | 20 | 3306 | 16 | 0 | 16 | sim |
| C16 | server/student-identity/reconciliation | 10 | 3102 | 10 | 3102 | 10 | 1 | 9 | sim |
| C17 | server/student-photos, server/student-photos/http, server/student-portal/academic … | 21 | 4388 | 21 | 4388 | 19 | 3 | 16 | sim |
| C18 | server/student-portal/admin, server/student-portal/admin-client, server/student-portal/auth … | 25 | 4422 | 25 | 4422 | 17 | 0 | 17 | sim |
| C19 | server/student-portal/birth-year, server/student-portal/composition, server/student-portal/crypto … | 42 | 4480 | 42 | 4480 | 17 | 0 | 17 | pendente |
| C20 | server/student-portal/observability, server/student-portal/persistence, server/student-portal/photos … | 22 | 4391 | 22 | 4391 | 16 | 0 | 16 | pendente |
| C21 | shared, shared/attendance-contracts, shared/gradebook-contracts … | 32 | 4479 | 32 | 4479 | 13 | 0 | 13 | pendente |
| C22 | shared/gradebook-contracts/onedrive-sync, shared/gradebook-contracts/operational-workspace, shared/gradebook-contracts/performance … | 20 | 3173 | 20 | 3173 | 11 | 0 | 11 | pendente |
| C23 | shared/student-identity, shared/student-photos, shared/student-portal-contracts | 29 | 4492 | 29 | 4492 | 12 | 0 | 12 | pendente |
| C24 | shared/student-portal-contracts, src | 6 | 3331 | 6 | 3331 | 16 | 0 | 16 | pendente |
| C25 | src/adm-preview, src/features/gradebook/audit-workspace, src/features/gradebook/council … | 16 | 4444 | 16 | 4444 | 14 | 2 | 12 | sim |
| C26 | src/features/gradebook/import | 14 | 4192 | 14 | 4192 | 17 | 2 | 15 | sim |
| C27 | src/features/gradebook/import, src/features/gradebook/onedrive-sync | 7 | 3591 | 7 | 3598 | 20 | 3 | 17 | sim |
| C28 | src/features/gradebook/onedrive-sync, src/features/gradebook/operational-workspace, src/features/gradebook/performance | 13 | 4081 | 13 | 4081 | 14 | 0 | 14 | sim |
| C29 | src/features/gradebook/performance | 13 | 4482 | 13 | 4482 | 13 | 1 | 12 | sim |
| C30 | src/features/gradebook/performance, src/features/gradebook/settings, src/features/student-photos | 22 | 4481 | 22 | 4481 | 13 | 0 | 13 | sim |
| C31 | src/features/student-photos, src/features/student-portal-admin, src/features/student-portal-admin/accounts | 21 | 3606 | 21 | 3606 | 13 | 1 | 12 | sim |
| C32 | src/features/student-portal-admin/accounts, src/features/student-portal-admin/audit, src/features/student-portal-admin/birth-year … | 12 | 4435 | 12 | 4435 | 11 | 1 | 10 | sim |
| C33 | src/features/student-portal-admin/credentials, src/features/student-portal-admin/overview, src/features/student-portal-admin/publication | 26 | 4409 | 26 | 4409 | 12 | 0 | 12 | sim |
| C34 | src/features/student-portal-admin/publication, src/features/student-portal-admin/sessions, src/features/student-portal-admin/settings | 22 | 4363 | 22 | 4363 | 14 | 0 | 14 | pendente |
| C35 | src/features/student-portal-admin/settings, src/features/student-portal-admin/shared | 15 | 4409 | 15 | 4409 | 12 | 0 | 12 | pendente |
| C36 | src/features/student-portal-admin/shared, src/features/student-portal/auth | 27 | 4437 | 27 | 4437 | 10 | 0 | 10 | pendente |
| C37 | src/features/student-portal/auth, src/features/student-portal/frequency, src/features/student-portal/grades … | 17 | 3961 | 17 | 3961 | 10 | 1 | 9 | sim |
| C38 | src/features/student-portal/redesign, src/features/student-portal/schedule, src/features/student-portal/shared … | 15 | 4297 | 15 | 4297 | 11 | 0 | 11 | pendente |
| C39 | src/features/student-portal/shell, src/features/student-portal/workspace | 8 | 2363 | 8 | 2363 | 7 | 0 | 7 | pendente |
| C40 | src/features/student-portal/workspace | 2 | 2640 | 2 | 2642 | 11 | 0 | 11 | pendente |
| C41 | src/features/student-portal/workspace, src/gradebook-domain/calculations/simplified | 8 | 3054 | 8 | 3054 | 10 | 0 | 10 | pendente |
| C42 | src/lib, src/platform | 21 | 4436 | 21 | 4436 | 15 | 0 | 15 | pendente |
| C43 | src/platform | 18 | 2573 | 18 | 2573 | 12 | 0 | 12 | pendente |
| C44 | src/public-portal-demo, src/shared/brand, src/shared/forms … | 36 | 3387 | 36 | 3387 | 14 | 0 | 14 | pendente |
| C45 | src/student-portal, src/student-portal-admin-preview, workers/notas-onedrive-sync | 7 | 2842 | 7 | 2849 | 8 | 0 | 8 | pendente |
| T1 | testes: adm-shell-review-followups-v1.test.tsx … gradebook/fixtures | 79 | 16814 | 79 | 16814 | 21 | 0 | 21 | pendente |
| T2 | testes: gradebook/fixtures … gradebook/integration | 65 | 16987 | 65 | 16987 | 19 | 0 | 19 | pendente |
| T3 | testes: gradebook/integration … gradebook/relational-schema | 74 | 16903 | 74 | 18900 | 20 | 1 | 19 | sim |
| T4 | testes: gradebook/relational-schema … student-identity/reconciliation-remove-ui-v1.test.tsx | 117 | 16033 | 117 | 16033 | 21 | 3 | 18 | sim |
| T5 | testes: student-identity/reconciliation-ui-v1.test.tsx … student-portal/admin | 89 | 16972 | 89 | 16972 | 19 | 3 | 16 | sim |
| T6 | testes: student-portal/admin … student-portal/runtime | 102 | 16942 | 102 | 16942 | 15 | 2 | 13 | sim |
| T7 | testes: student-portal/runtime … student-portal/ui | 85 | 16974 | 85 | 16974 | 15 | 0 | 15 | pendente |
| T8 | testes: student-portal/ui … ui-hardening.test.ts | 75 | 11432 | 75 | 11432 | 14 | 0 | 14 | pendente |
| X3 | Segurança do Centro de Administração | tema | repo | 92 | 10800 | 18 | 0 | 18 | pendente |
| X4 | Segurança do Portal do Aluno, coletor e demo | tema | repo | 98 | 12900 | 15 | 0 | 15 | pendente |
| X8 | Funcionalidades possivelmente desnecessárias | tema | repo | 96 | 8300 | 11 | 0 | 11 | pendente |
| X9 | Regras acadêmicas duplicadas, datas e fuso | tema | repo | 60 | 9800 | 13 | 0 | 13 | sim |

"Arquivos/linhas lidos (relatado)" é o que cada auditor declarou ter lido; lotes X1–X9 e V1–V4 são temas transversais (leem o repositório inteiro conforme o tema). "Publicados" já descontam os achados refutados pelo verificador e os derrubados na 2ª verificação, antes da unificação de duplicados.
