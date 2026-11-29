# Volume de código: por que tantas linhas e o que enxugar

> Auditoria completa do ecossistema — 25/11/2026 — commit [`f0b1f6c`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d). Voltar ao [índice](README.md).

**Pergunta do responsável:** por que tantas linhas para um sistema de uma escola, e o que pode sair sem fazer falta a nenhuma função vital?

**Números medidos (commit `f0b1f6c`):**

| Tipo | Linhas |
|---|---|
| Código de produção (TS/TSX/JS) | ~137,5 mil |
| CSS | ~14,9 mil |
| Migrations SQL | ~10,3 mil |
| Scripts e CI | ~10,2 mil |
| Testes | ~129,1 mil |
| Documentação (`docs/`, `Aprendizados/`, `.md`) | ~51,7 mil (36,7 mil só em `docs/infra/`, quase tudo JSON/SQL de snapshot) |

Por subsistema (produção / testes): Portal do Aluno ~65,5 mil / ~55,8 mil; Banco de Notas ~54,3 mil / ~41,6 mil; Plataforma/ADM ~14,4 mil / ~8,8 mil; Frequência/coletor ~6,8 mil / ~6,7 mil; Fotos ~5,9 mil / ~4,7 mil; Identidade/reconciliação ~4,2 mil / ~4,2 mil.

**Leitura dos números:** a duplicação literal no código de produção é baixa (~1%); o volume vem de (1) muitas funcionalidades reais, (2) camadas defensivas e de compatibilidade acumuladas por versões (-v1/-v2/-v3), (3) CSS grande escrito à mão ao lado do HeroUI/Tailwind, (4) uma suíte de testes quase do tamanho do produto, com testes por issue que se sobrepõem, e (5) documentação histórica e snapshots versionados que o histórico do Git já preserva. Cada proposta abaixo indica as linhas que deixam de existir e se o corte é seguro ("nenhum" impacto em função vital) ou precisa de decisão do responsável ("avaliar").

### Diagnóstico V1

MEDIÇÃO (git ls-files + wc -l no commit f0b1f6c, sem contar png/webp). O Portal do Aluno tem 64.165 linhas de produção nos 11 diretórios do escopo e 55.262 linhas de testes (55.049 em tests/student-portal e 213 em tests/public-demo). Somam-se 3.367 linhas de migrations (36 arquivos em migrations/student-portal), 2.061 de docs/student-portal e 1.095 linhas de Markdown guardadas dentro de pastas de código e de teste. No total são cerca de 120 mil linhas. É o maior subsistema do repositório.

ONDE ESTÁ O VOLUME DE PRODUÇÃO (64.165 linhas)
1) ADM do Portal (src/features/student-portal-admin): 22.411 linhas, 35% (19.774 de TS/TSX e 2.637 de CSS).
   - settings: 7.023 (inclui o editor de calendário com 912 linhas mais 240 de CSS, o editor de horários/sinais com 467, o plano de acesso com 409, a aba de notas com 370 e as personalizações por turno, turma e aluno)
   - accounts: 5.729 (lista com 1.089, reconciliação com 1.087, ficha com 649, operação em lote com 406+313)
   - credentials (cartões QR e PDF): 2.980
   - publication: 1.614 | shared: 1.382 | overview: 1.288 | sessions: 815 | audit: 804
2) Servidor (server/student-portal): 15.114 linhas, 24%.
   - admin: 3.539 | composition: 1.877 | auth: 1.733 (QR, PIN, senha, Turnstile e scrypt) | publication: 1.455 | observability: 1.207 | policies: 1.197 | academic: 969 | persistence: 868 | live: 706
   - 650 dessas linhas trazem SQL embutido e há 217 `throw new Error` de guarda.
3) Interface do aluno (src/features/student-portal): 18.813 linhas, 29% (11.428 de TS/TSX e 7.385 de CSS).
   - redesign (Frequência, Horário, Ocorrências e navegação): 3.845 de TSX + 1.923 de CSS
   - workspace (Notas): 2.452 de TSX + 3.009 de CSS
   - auth: 2.844 + 1.137 de CSS | shell: 872 + 1.210 de CSS
4) Contratos zod compartilhados (shared/student-portal-contracts): 3.341 linhas, 5%.
5) Entradas, previews e demo: 3.829 linhas, 6%. Destas, 3.328 são só preview ou demo:
   - portal-demo-app-v1: 1.248 | demo-data-v3: 478 | login-preview: 401 | preview-fetch do ADM: 928 | relógio e arrasto de preview: 83 | demo pública: 176
6) Workers: 657 linhas.

POR NATUREZA
- Interface (TSX do ADM e do aluno): 31.202 linhas (49%).
- Regras, SQL e segurança (servidor + contratos): 18.455 linhas (29%).
- CSS: 10.022 linhas (16%). Destas, 1.289 são só animação: 960 linhas de @keyframes (61 animações) e 329 de prefers-reduced-motion.
- Previews e demo: 3.328 linhas (5%).
- Caminhos de compatibilidade ainda vivos: pouco, cerca de 300 linhas:
  - PublicationServiceV1 com a bandeira scopedPublication;
  - as consultas V1 'accounts' e 'sessions', já substituídas pela V2;
  - os comandos de nascimento aposentados, ainda presentes no contrato.
- Comentários ocupam só 3–8% por diretório, e a duplicação literal fica em torno de 1% (janelas de 8 linhas). Ou seja, o volume não vem de copiar e colar nem de comentários.
- Há 285 arquivos com sufixo -vN, mas não há versões concorrentes de um mesmo módulo:
  - queries-v1 e queries-v2 se completam;
  - workspace/ (Notas) e redesign/ (demais páginas) são páginas diferentes, as duas montadas por student-shell-v1.tsx:23-43 e 484.
- Nenhum módulo TS do escopo está órfão: todos têm quem os importe em produção.

FUNCIONALIDADES NÃO VITAIS (APROVADAS) QUE PESAM
| Funcionalidade | Produção | Testes |
|---|---|---|
| Selos Brilhante | 1.030 | 1.046 |
| Fechamento do trimestre e meta anual | 1.595 | 681 |
| Monitoramento e saúde | 1.635 | 1.764 |
| Tempo real (Durable Object, outbox e canal de segurança) | 1.088 | — |
| Cartões QR/PDF | 2.980 | — |

TESTES (55.262 linhas, 1.469 casos, 0,86 linha de teste por linha de produção)
- Por pasta: ui 15.885 | admin 10.665 | runtime 8.286 | load 2.129 | security 1.714 | academic 1.677
- Por tipo:
  - 35 arquivos em PostgreSQL real: 12.727
  - .test.ts (PGlite e unitários): 26.527
  - .test.tsx (interface): 7.924
  - workerd: 1.735
  - fixtures e helpers: 5.145
  - Markdown: 953
- O excesso vem de quatro fontes:
  1. Montagem de banco repetida: 55 arquivos gastam 6.135 linhas antes do primeiro `it`. Cada um recria à mão os papéis, o banco descartável e a sequência de migrations (53 aplicam migrations por conta própria, 21 fazem CREATE ROLE).
  2. Cerca de 1.300 linhas testam um gravador de ano de nascimento que não existe mais em produção.
  3. Cerca de 830 linhas testam o próprio harness, duplicam testes ou são ferramentas manuais que nenhum teste chama.
  4. Cerca de 900 linhas são relatórios de entrega em Markdown.

POR QUE É TANTO PARA UMA ESCOLA PEQUENA
O "Portal" são, na prática, três aplicações:
- o app do aluno, com 4 páginas e entrada por QR, PIN e senha;
- o painel do ADM, com 8 áreas;
- o Worker, com cron, Durable Object, publicação por escopo, auditoria, limites de taxa e monitoramento.

Somam-se a isso a demo pública e os previews. O desenho é muito defensivo:
- zod nos dois lados;
- controle de versão (CAS) em toda escrita;
- RLS e papéis separados;
- recibos idempotentes.

E o acabamento visual é alto, com 10 mil linhas de CSS. A maior parte do volume é funcional: não existe um bloco grande de código morto em produção.

O QUE DÁ PARA ENXUGAR
- Cerca de 3.400 linhas saem sem afetar função vital: montagem de banco, documentação histórica, testes órfãos e arrasto duplicado.
- Outras cerca de 4.200 linhas dependem de decisão do responsável: gravador de nascimento e contrato, previews, CSS decorativo, compatibilidade no servidor e demo pública.
- Juntas são cerca de 7.600 linhas, uns 6% do subsistema. Ir muito além disso exigiria cortar funcionalidades (selos, animações, monitoramento, demo), o que é decisão de produto, não limpeza.

### Diagnóstico V2

MEDIÇÃO (git ls-files + wc -l no commit f0b1f6c). O Banco de Notas tem 51.585 linhas de produção nos 6 diretórios do escopo: server/gradebook 21.628 (69 arquivos), src/features/gradebook 22.011 (67 arquivos: 11.128 TSX, 8.480 TS e 2.395 CSS), shared/gradebook-contracts 5.159, scripts/gradebook 1.563, src/gradebook-domain 670 e workers/notas-onedrive-sync 554. Fora desses diretórios ainda há cerca de 1.950 linhas ligadas a ele: functions/api/gradebook 551, src/platform/gradebook-* 685 e prévias do ADM (build/adm-preview-gradebook-v1.ts 304, src/adm-preview/onedrive-sync-preview-v1.ts 253, audit-preview-v1.ts 157). Isso fecha os ~54 mil citados. Os testes somam 41.396 linhas em 185 arquivos, ou 0,8 linha de teste por linha de produção. A pasta docs/gradebook tem outras 9.899.

VOLUME POR ÁREA (produção, aproximado):
- Importação: ~15,7 mil (30%). Leitura e tela no navegador 8.973 (use-import-batch.ts sozinho tem 1.479; spreadsheet-recognizer 988; import-panel 845; import-diagnostics-v1 757; canonical-import-v9 686). Serviço e planos 2.724. Camadas V11 de leitura em lote e buffer sobre o escritor PostgreSQL 2.231. Contratos 1.309. Functions 495.
  - Dentro de import/ há código que não é do Banco: Frequência/coletor (frequency-panel-v2 781 + frequency-client-v2 221 + CSS 115 = 1.117) e Relatório de alunos/identidade (651).
  - Cerca de 1.500 linhas são telemetria de tempo.
- Desempenho: ~13,1 mil (25%). Seis contratos convivem: V2 grade, V3 lentes, V4 comparação, V5 painel, V6 perspectivas e aprendizagem V1/PDF. São 8.818 linhas de interface (2.025 de CSS), 2.473 de servidor, 1.592 de contratos e 240 de rota.
- Sincronização OneDrive: ~12,1 mil (23%).
  - Coordenador e leitura: 3.387.
  - Vínculos entre planilhas: 3.548, com leitores próprios de ZIP, BIFF12 e XML.
  - Motor próprio de fórmulas Excel: 3.217. Está "em teste, começa desligado" (docs/gradebook/NOTAS_ONEDRIVE_SYNC.md:174).
  - Worker 554, tela 1.193, contrato 243.
- Conselho: 3.039.
- Configurações (zerar ano, nomes, preferências): ~1.800.
- Recuperação: 1.047.
- Workspace operacional: 766.
- Auditoria: tela de 488 linhas, mais uma API de tratamento de 662 linhas que nenhuma tela usa.
- Scripts de benchmark: 1.563.
- O núcleo da regra acadêmica (src/gradebook-domain) tem só 670 linhas, 1,2% do total.

POR NATUREZA (aproximado):
- Lógica essencial: ~14 mil. Inclui motor, reconhecedor, canônico, regras de auditoria, escritor e planos, serviço do Conselho, coordenador e vínculos.
- Interface: ~13,5 mil (TSX + CSS).
- Contratos e validação defensiva: ~5,2 mil. Há 532 linhas de zod. Cada resposta é validada no servidor e de novo no cliente, com limites de bytes e casamento pedido/resposta.
- Esqueleto HTTP repetido: ~1,4 mil. São 8 rotas (949 linhas) e 9 clientes (412 linhas) com o mesmo molde. A checagem `GRADEBOOK_PRODUCTION_ENABLED !== 'true'` aparece 6 vezes.
- Recurso opcional em teste: ~3,5 mil (recálculo).
- Telemetria: ~1,5 mil.
- Código sem consumidor: ~0,8 mil.
- Scripts de uso único: 1,56 mil.
- Frequência e identidade hospedadas no diretório: ~1,8 mil.
- Comentários e linhas em branco: 8,6%.

A duplicação literal é baixa: 1,0% em janelas de 8 linhas. O volume não vem de copiar e colar. Vem da amplitude de funções, de formatos implementados à mão (xlsb, zip, fórmulas), de camadas defensivas em cada requisição e de recursos opcionais e experimentos que ficaram no código.

TESTES (41.396 linhas):
- Importação 13.429 (32%). O maior é bounded-import-queue.test.ts com 1.589 linhas, acoplado à telemetria.
- Desempenho 8.522 (21%). Inclui 1.953 linhas de prova de contagens entre V3 e V6.
- OneDrive 4.270, mais 1.786 de fixtures.
- Conselho 1.548, experiência do aluno 1.213.
- Integração/documental 1.177, que testa texto de documentos e de código-fonte.
- Workspace 1.127, frequência na raiz 782.
- 10.099 linhas estão em arquivos que sobem PGlite/Postgres.
- 33 arquivos (3.943 linhas) leem código ou documentos com readFileSync para conferir texto.
- A duplicação nos testes é de 4,6%, quase toda nos dois testes de interface do Conselho.

NÃO MEXER (vital ou gate):
- motor acadêmico; escritor e camadas V11 (importador homologado);
- coordenador e vínculos do OneDrive; Conselho;
- recuperação (é gate de CI em deploy-student-portal.yml:138-141);
- frequência; Relatório de alunos;
- guardas de segurança (f9-hardening, retired-d1-boundary);
- tabela e migrations já aplicadas.

POTENCIAL:
- Remoções seguras (vital_impact "nenhum"): ~3,9 mil linhas.
- Itens "avaliar", que dependem de decisão do responsável: até ~17 mil, a maior parte em recálculo, telemetria, perspectivas opcionais de Desempenho e documentação histórica.

### Diagnóstico V3

ESCOPO MEDIDO (git ls-files + wc -l, commit f0b1f6c): 587 arquivos e 107.820 linhas em plataforma/ADM, auth/http/graph, coletor, frequência, fotos, identidade, functions/, migrations/ (todas), scripts/ (sem gradebook), .github/, build/, configs da raiz e os testes correspondentes.

POR NATUREZA:
1) Arquivos gerados ou de lock: 21.732 linhas (20%). worker-configuration.d.ts tem 15.092 linhas, das quais 15.062 (linhas 31–15092) são tipos do runtime Cloudflare copiados à mão ("Existing ADM runtime declarations retained", linha 30). O pacote @cloudflare/workers-types 5.20261102.1 já entrega esses tipos e já está em tsconfig.server.json:14 e tsconfig.notas-onedrive-sync.json:6. O package-lock.json tem 6.640 linhas e é necessário. Sozinho, o .d.ts gerado pesa mais que todo o código de servidor do escopo.
2) Testes: 31.926 linhas (30%), proporção de cerca de 1:1 com o código de produção. Distribuição: raiz 8.064 (58 arquivos), student-photos 4.692, student-identity 4.124, attendance 4.020 (postgres-v2.test.ts sozinho tem 2.124), observability 3.990 (30 arquivos), collector 2.697, entra 1.783, live-data 1.780, outros 776. Parte do volume vem de código de apoio repetido: 14 arquivos do escopo (31 no repositório) recriam stubs de matchMedia/ResizeObserver, e 4 testes do shell recriam o mesmo roteador de fetch (/api/me, /api/platform/bootstrap). Também há padrão de 4 a 5 arquivos de teste por recurso de monitoramento (v1, composition, http, boundaries, ui).
3) Código de produção TS/TSX: 31.789 linhas (29,5%).
   - Domínios vitais (frequência, coletor, fotos, identidade/conciliação): 13.643 linhas, ou 43% do código do escopo. service-v2.ts tem 2.470 linhas e frequency-v2.ts (contrato) tem 858. São lógica essencial com desenho defensivo: contratos zod, idempotência, diário de escrita das fotos e trilhas imutáveis.
   - Auth, HTTP, Graph e roteador: 2.170 linhas, mais 1.190 de functions/ (o roteador [[path]].ts tem 571; os dois arquivos de importação do Banco somam 495).
   - Shell do ADM: cerca de 6.000 linhas (src/platform 3.283, App/main 710, src/shared+lib 1.824, contratos).
   - Grupos/Acessos (#1513/#1530): 3.604 linhas de servidor+UI. É autorização recém-entregue (17–18/11) e não proponho corte, apesar de admin_access.area_grant_v1 ter 0 linhas vivas no snapshot de produção.
   - Saúde do sistema: cerca de 3.260 linhas de produção e 3.990 de testes. Há 4 leitores de UI que repetem a mesma máquina de fetch/abort/visibilidade e 4 respostas HTTP quase idênticas.
   - Preview/demonstração local: 1.319 linhas (src/adm-preview e build/adm-preview-gradebook-v1.ts), mais 928 de src/student-portal-admin-preview, fora do escopo.
   - Camada de bootstrap: o servidor devolve uma lista estática de 3 módulos que o cliente já recalcula pelas capacidades recebidas de /api/me. Com testes de resiliência, são cerca de 800 linhas.
4) Migrations: 10.409 linhas em 130 arquivos (9,7%). Cerca de 1.296 linhas são corpos de funções redefinidos depois: prune_superseded_evidence_v2 foi reescrita 5 vezes (516 linhas) e read_portal_frequency_v4 4 vezes (159). migrations/postgres tem 1.160 linhas do esquema antigo streams/versions, que o README chama de "memória". Todas estão aplicadas ou registradas no ledger, e vários testes as reexecutam em sequência. Não se cortam.
5) Scripts, CI, build e configs: 10.002 linhas (9,3%).
   - Gates de deploy: cerca de 2.000 linhas (provenance, gradebook-postgres-gate 702, hyperdrive, codec, deploy-*.yml 464, validate 206).
   - Operação Entra (rotação de certificado e auditoria diária): 2.107 linhas de scripts, 795 de workflows e 1.783 de testes. É segurança e não proponho corte.
   - Operador Cloudflare (citado no AGENTS): 1.109 linhas de scripts e 318 de workflow.
   - Ensaios sintéticos fora do deploy: 1.036 linhas.
   - Codemods pontuais do Sonar: 755 linhas mais um JSON de 77 KB.
   - Scripts locais PowerShell: 206 linhas.
   - Os 968 de configs se explicam por 5 alvos de deploy: 5 wrangler, 6 tsconfig e 4 vite.
6) CSS: 2.328 linhas. src/styles.css tem 2.141, das quais cerca de 1.100 são do shell (platform-shell 665, shell-* cerca de 400) e cerca de 400 são de telas do Banco no arquivo global. Ao cruzar 139 classes com o código, só sobram falsos positivos (classes internas do HeroUI) e o EmptyState morto.

ONDE NÃO HÁ GORDURA: neste escopo não há duas versões vivas da mesma base. O sufixo -vN é só nomenclatura. Os caminhos de compatibilidade são poucos: o envelope v1 de sealed.ts venceu em 23/11/2026, e os redirecionamentos de endereço são recentes. A duplicação textual medida é baixa: cerca de 1% em src/server/shared, 3,8% nos testes e 11,6% nas migrations, onde é histórica.

POTENCIAL ESTIMADO: cerca de 19,7 mil linhas no escopo (18%). Dessas, 15,06 mil são do .d.ts gerado e cerca de 4,6 mil são de código, testes ou ferramentas escritos à mão. Há ainda cerca de 32,8 mil linhas de docs/infra/supabase-current-baseline-v1 que ficam sem consumidor quando os ensaios saem; essa decisão cabe à análise de docs. O núcleo vital continua grande porque o desenho é deliberadamente defensivo, e reduzi-lo exigiria mudar contratos homologados. Isso não é recomendado aqui.

### Diagnóstico V4

ESCOPO MEDIDO (commit f0b1f6c, git ls-files + wc -l): docs/ = 50.531 linhas em 152 arquivos; Aprendizados/ = 480 em 8; CSS = 14.870 em 33; tests/ = 128.371 em 686 (inclui 953 linhas de .md). Juntos são ~194 mil linhas, mais que todo o código TS/TSX de produção (src+server+shared+functions+workers = 135.347).

(a) DOCUMENTAÇÃO: 70,6% de docs/ (35.669 linhas) é JSON/SQL gerado por máquina, não texto para pessoas. docs/infra/supabase-current-baseline-v1 sozinho tem 32.817 linhas: snapshot.json 28.710, baseline.sql 3.540, manifest.json 393, native-results.json 112 e outros. docs/infra/supabase-reconciliation tem 3.047 linhas, das quais 2.759 em migration-map.json e review-evidence.json. Quem lê essas pastas: somente scripts/ci/supabase-current-baseline-v1/run.mjs:8 e dois workflows que rodam apenas quando os próprios caminhos mudam. Nenhum teste, código, migration, AGENTS.md ou README.md as cita, e elas não fazem parte do gate validate-pull-request.yml nem dos deploys. A fotografia, capturada em 11/10/2026 (manifest.json:3), já está desatualizada: snapshot.json ainda tem 66 ocorrências de boletim_snapshot e baseline.sql tem 25 de ano_letivo_historico, tabelas removidas depois pelas migrations 0022 e 0017.

O Markdown/YAML soma 14.862 linhas. docs/gradebook tem 9.899 em 85 arquivos:
- ~3.500 linhas são autoridade ou documentação operacional: README, PROJECT_STATE, DECISIONS, CONSUMER_MAP, CONTRACTS, SOURCE_CONTRACT, TEST_MATRIX, AGENT_PROTOCOL, COMECE_AQUI, CONTRACT_VERSION_MAP, POSTFLIGHT_*, NOTAS_ONEDRIVE_SYNC, STORAGE_RUNTIME_MAP, os documentos citados por migrations/gradebook-simplified/README.md e TERM_COMPARISON_2026_V4 (citado em student-workspace-v1.tsx:195).
- 4.394 linhas em 48 arquivos são relatórios de entrega por issue ou do D1 aposentado. Os sete D1_*.md (951 linhas) se declaram "Documento histórico". IMPORT_PERFORMANCE_V11.md tem 1.017 linhas, quase todas log de experimentos.
- history/pre-final-1 tem 1.863 linhas. Delas, DECISIONS.md (315) continua sendo autoridade, porque guarda BN-DEC-001–021.
- PROJECT_STATE.yaml dedica as linhas 129–379 (251) ao bloco imutável historical_checkpoint_668.

Os testes travam a limpeza: 11 arquivos de teste (1.062 linhas) leem docs/ ou Aprendizados/. final-1-documentation.test.ts fixa os blob hashes de history/ e uma lista de 25 páginas. Por isso nenhum documento sai sem editar testes. Há ainda 953 linhas de relatórios .md dentro de tests/ que nada referencia.

(b) CSS: 14.870 linhas.
- Distribuição: Portal do Aluno 7.385 (50%; student-workspace-v1.css 2.639, redesign-v3.css 1.923, student-shell-v1.css 1.056, student-auth-v1.css 730), admin do Portal 2.637, Banco de Notas 2.395 (performance-v2.css 1.453), shell do ADM em src/styles.css 2.141, outros 312.
- Natureza: 1.141 linhas em @keyframes (só student-workspace-v1.css tem 38 keyframes em 500 linhas), 462 em blocos prefers-reduced-motion, 1.599 em media queries de largura, 654 de comentários e ~652 em regras que ajustam classes geradas pelo HeroUI (.card__content, .tabs__tab etc.).
- Seletores realmente sem uso são poucos (~20 linhas), depois de descontar as classes que o HeroUI gera e os modificadores montados em código (ex.: 'pa-score-card--' + tom). Blocos idênticos entre arquivos somam ~139 linhas.
- O volume vem de estilo próprio extenso, animações decorativas do Portal e camadas de ajuste anexadas ao longo do tempo. Em styles.css, 136 de 330 regras redefinem um seletor já definido no arquivo; `.platform-shell--v2` aparece 114 vezes, embora só exista um shell (App.tsx:493); e há 13 blocos `@media (min-width: 901px)` separados.
- Não há CSS legado grande para apagar. Cortes grandes dependem de decisão de produto (animações).

(c) TESTES: 128.371 linhas, 0,95 vez o código de produção.
- Por camada: PGlite em 68 arquivos (21.777 linhas); PostgreSQL nativo em 35 *.postgres.ts (12.727), que são gate de deploy do Portal via `test:student-portal-postgres` em deploy-student-portal.yml:85; workerd em 13 (1.937); UI em jsdom com 99 .tsx (17.950) mais 15 .ts com Testing Library (4.365); fixtures e apoio em 85 arquivos (7.948).
- Organização por issue: 83 arquivos levam número de issue no nome (15.428 linhas), e a mesma funcionalidade se espalha por camadas. A #839 tem 11 arquivos (1.534 linhas), a #848 tem 6 (1.270), a #1119 tem 5 (1.336) e a #1102 tem 7 (946).
- Código repetido:
  - 1.708 linhas de preparação de banco descartável (guarda da URL, CREATE/DROP DATABASE, aplicação de migrations) copiadas em 35 arquivos nativos.
  - 256 leituras de migrations dentro dos testes; 0001_current_schema.sql é lido em 48 lugares.
  - ~4.894 linhas significativas duplicadas entre arquivos de teste. O maior caso são ~298 linhas idênticas de setup entre council-v3/relational-council-review-fixes-v3 e relational-council-ui-v3.
- Testes de texto, "aposentadoria" e checkpoint: 41 arquivos (3.620 linhas) não importam código de produção e só leem arquivos como texto, com 245 asserções negativas (not.toContain/not.toMatch). Desses, 16 arquivos (1.327 linhas) são "ondas", checkpoints de documentação ou tombstones (existsSync(...).toBe(false)). Eles travam docs e detalhes de implementação, mas também carregam 4–5 invariantes reais que precisam ser preservados: hash do gate de CI, ausência de armazenamento acadêmico no navegador, PROD_DB sem D1, no-store e uma ponte por endpoint.
- Há também testes da própria ferramenta de teste: harness-diagnostics-v1.test.ts (527 linhas).
- Proteção real que NÃO entra no corte: os oráculos independentes de Desempenho (performance-count-proof-852: 1.348 + 605), as suítes nativas de concorrência e segurança (migrations.postgres.ts: 2.468) e os testes HTTP de endpoints aposentados (legacy-retirement-1079).

CONCLUSÃO: cerca de 36 mil linhas (docs/infra) e 4,5 mil (relatórios do Banco de Notas) saem sem tocar função vital. Nos testes, o ganho vem de consolidar (~3,5–4,5 mil linhas) mantendo a mesma proteção. No CSS, ~350 linhas são seguras; outras ~700 dependem de decisão visual.

**Total:** 40 achados — CRÍTICA: 0 · ALTA: 0 · MÉDIA: 12 · BAIXA: 24 · INFO: 4

## Índice desta parte

| ID | Sev. | Título | Local |
|---|---|---|---|
| [VOL-001](08-volume-de-codigo.md#vol-001--média--três-ensaios-sintéticos-de-ci-baseline-supabase-reconciliação-auth-do-coletor-sem-papel-em-deploy) | MÉDIA | Três ensaios sintéticos de CI (baseline Supabase, reconciliação, auth do coletor) sem papel em deploy | [`.github/workflows/supabase-current-baseline-v1.yml:1-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/supabase-current-baseline-v1.yml#L1-L62) |
| [VOL-002](08-volume-de-codigo.md#vol-002--média--relatórios-de-entrega-por-issue-e-do-d1-aposentado-em-docsgradebook-48-arquivos--diagnóstico-externo-antigo) | MÉDIA | Relatórios de entrega por issue e do D1 aposentado em docs/gradebook (48 arquivos) + diagnóstico externo antigo | [`docs/gradebook/D1_RUNTIME.md:1-215`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/D1_RUNTIME.md#L1-L215) |
| [VOL-003](08-volume-de-codigo.md#vol-003--média--fotografia-estrutural-supabase-de-11102026-33-mil-linhas-versionada-em-docsinfra-com-workflow-próprio) | MÉDIA | Fotografia estrutural Supabase de 11/10/2026 (33 mil linhas) versionada em docs/infra com workflow próprio | [`docs/infra/supabase-current-baseline-v1/snapshot.json:1-28710`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1/snapshot.json#L1-L28710) |
| [VOL-004](08-volume-de-codigo.md#vol-004--média--scripts-de-benchmark-e-patch-do-sheetjs-já-rejeitado-com-um-teste-de-566-linhas-que-roda-em-todo-ci) | MÉDIA | Scripts de benchmark e patch do SheetJS já rejeitado, com um teste de 566 linhas que roda em todo CI | [`scripts/gradebook/benchmark-workbook-workers-v1.mjs:1-902`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/benchmark-workbook-workers-v1.mjs#L1-L902) |
| [VOL-005](08-volume-de-codigo.md#vol-005--média--api-de-tratamento-da-auditoria-reconheceranotar-sem-nenhuma-tela-que-a-use-desde-a-bn-dec-046) | MÉDIA | API de 'tratamento' da Auditoria (reconhecer/anotar) sem nenhuma tela que a use desde a BN-DEC-046 | [`server/gradebook/application/audit/import-diagnostic-treatment-v1.ts:1-304`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/audit/import-diagnostic-treatment-v1.ts#L1-L304) |
| [VOL-006](08-volume-de-codigo.md#vol-006--média--motor-próprio-de-fórmulas-excel-recálculo-das-células-dos-vínculos-recurso-opcional-em-teste-e-desligado-por-padrão) | MÉDIA | Motor próprio de fórmulas Excel (recálculo das células dos vínculos): recurso opcional, em teste e desligado por padrão | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:1-1079`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L1-L1079) |
| [VOL-007](08-volume-de-codigo.md#vol-007--média--telemetria-de-tempo-da-importação-painel-diagnóstico-de-tempo-relatório-no-navegador-observador-sql-e-cabeçalho-x-gradebook-commit-diagnostics) | MÉDIA | Telemetria de tempo da importação: painel 'Diagnóstico de tempo', relatório no navegador, observador SQL e cabeçalho X-Gradebook-Commit-Diagnostics | [`src/features/gradebook/import/import-timing-report-v1.ts:1-413`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-timing-report-v1.ts#L1-L413) |
| [VOL-008](08-volume-de-codigo.md#vol-008--média--camada-de-bootstrap-busca-do-servidor-uma-lista-estática-de-módulos-que-o-cliente-já-recalcula) | MÉDIA | Camada de bootstrap busca do servidor uma lista estática de módulos que o cliente já recalcula | [`src/platform/platform-data-v2.ts:1-242`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/platform-data-v2.ts#L1-L242) |
| [VOL-009](08-volume-de-codigo.md#vol-009--média--testes-de-onda-checkpoint-de-documentação-e-tombstones-16-arquivos-1327-linhas-que-fixam-texto-de-docs-e-de-código) | MÉDIA | Testes de 'onda', checkpoint de documentação e tombstones (16 arquivos, 1.327 linhas) que fixam texto de docs e de código | [`tests/gradebook/integration/final-1-documentation.test.ts:1-243`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/final-1-documentation.test.ts#L1-L243) |
| [VOL-010](08-volume-de-codigo.md#vol-010--média--montagem-de-banco-de-teste-repetida-à-mão-em-55-arquivos-6135-linhas-antes-do-primeiro-teste) | MÉDIA | Montagem de banco de teste repetida à mão em 55 arquivos: 6.135 linhas antes do primeiro teste | [`tests/student-portal/admin/signals-1093.postgres.ts:55-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/signals-1093.postgres.ts#L55-L88) |
| [VOL-011](08-volume-de-codigo.md#vol-011--média--gravador-manual-de-ano-de-nascimento-já-aposentado-continua-vivo-como-fixture-de-teste-453-linhas-e-sustenta-1300-linhas-de-testes-e-partes-mortas-do-contrato) | MÉDIA | Gravador manual de ano de nascimento já aposentado continua vivo como fixture de teste (453 linhas) e sustenta ~1.300 linhas de testes e partes mortas do contrato | [`tests/student-portal/birth-year/legacy-birth-fixture-v1.ts:1-453`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/birth-year/legacy-birth-fixture-v1.ts#L1-L453) |
| [VOL-012](08-volume-de-codigo.md#vol-012--média--worker-configurationdts-carrega-15-mil-linhas-de-tipos-do-runtime-já-fornecidos-por-cloudflareworkers-types) | MÉDIA | worker-configuration.d.ts carrega 15 mil linhas de tipos do runtime já fornecidos por @cloudflare/workers-types | [`worker-configuration.d.ts:30-15092`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/worker-configuration.d.ts#L30-L15092) |
| [VOL-013](08-volume-de-codigo.md#vol-013--baixa--memória-histórica-docsgradebookhistory-exceto-decisions-aprendizados-e-bloco-historical_checkpoint_668-do-project_state) | BAIXA | Memória histórica: docs/gradebook/history (exceto DECISIONS), Aprendizados/ e bloco historical_checkpoint_668 do PROJECT_STATE | [`docs/gradebook/history/pre-final-1/CONTRACTS.md:1-498`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/history/pre-final-1/CONTRACTS.md#L1-L498) |
| [VOL-014](08-volume-de-codigo.md#vol-014--baixa--evidência-json-e-ensaio-sintético-da-reconciliação-do-ledger-supabase-31-mil-linhas) | BAIXA | Evidência JSON e ensaio sintético da reconciliação do ledger Supabase (3,1 mil linhas) | [`docs/infra/supabase-reconciliation/migration-map.json:1-1403`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/migration-map.json#L1-L1403) |
| [VOL-015](08-volume-de-codigo.md#vol-015--baixa--codemods-pontuais-do-sonar-e-script-local-de-uma-issue-antiga-continuam-versionados) | BAIXA | Codemods pontuais do Sonar e script local de uma issue antiga continuam versionados | [`scripts/sonar/`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar) |
| [VOL-016](08-volume-de-codigo.md#vol-016--baixa--código-morto-pequeno-e-compatibilidade-vencida-emptystate-envelope-v1-do-sealed-wrapper-brandmark-formatador-só-de-teste) | BAIXA | Código morto pequeno e compatibilidade vencida (EmptyState, envelope v1 do sealed, wrapper BrandMark, formatador só de teste) | [`server/auth/sealed.ts:20-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L20-L77) |
| [VOL-017](08-volume-de-codigo.md#vol-017--baixa--mesmo-esqueleto-de-rota-origem-método-autenticação-corpo-limitado-gate-de-ambiente-503-copiado-em-8-rotas-do-banco) | BAIXA | Mesmo esqueleto de rota (origem, método, autenticação, corpo limitado, gate de ambiente, 503) copiado em 8 rotas do Banco | [`server/gradebook/http/year-reset-routes-v1.ts:44-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/year-reset-routes-v1.ts#L44-L83) |
| [VOL-018](08-volume-de-codigo.md#vol-018--baixa--servidor-módulos-quase-idênticos-calendário-e-sinais-caches-de-monitoramento-e-caminho-legado-de-publicação-que-produção-não-usa) | BAIXA | Servidor: módulos quase idênticos (calendário e sinais, caches de monitoramento) e caminho legado de publicação que produção não usa | [`server/student-portal/admin/school-bells-v1.ts:1-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/school-bells-v1.ts#L1-L100) |
| [VOL-019](08-volume-de-codigo.md#vol-019--baixa--modo-de-leitura-automática-cadência-e-eventos-do-live-refresh-está-permanentemente-desligado-no-único-consumidor) | BAIXA | Modo de leitura automática (cadência e eventos) do live-refresh está permanentemente desligado no único consumidor | [`src/App.tsx:54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L54) |
| [VOL-020](08-volume-de-codigo.md#vol-020--baixa--preview-local-do-adm-api-sintética-no-navegador-e-pglite-é-um-ambiente-paralelo-não-vital) | BAIXA | Preview local do ADM (API sintética no navegador e PGlite) é um ambiente paralelo não vital | [`src/adm-preview/main.tsx:1-286`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/main.tsx#L1-L286) |
| [VOL-021](08-volume-de-codigo.md#vol-021--baixa--resíduos-pequenos-contrato-v5-sem-importador-funções-do-reconhecedor-sem-uso-e-helpers-usados-só-por-teste) | BAIXA | Resíduos pequenos: contrato v5 sem importador, funções do reconhecedor sem uso e helpers usados só por teste | [`src/features/gradebook/import/spreadsheet-recognizer.ts:457-988`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L457-L988) |
| [VOL-022](08-volume-de-codigo.md#vol-022--baixa--clientes-json-do-navegador-repetem-o-mesmo-fetch-com-validação-8-arquivos-quase-idênticos) | BAIXA | Clientes JSON do navegador repetem o mesmo fetch com validação (8 arquivos quase idênticos) | [`src/features/gradebook/performance/performance-dashboard-client-v5.ts:10-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-client-v5.ts#L10-L41) |
| [VOL-023](08-volume-de-codigo.md#vol-023--baixa--arrasto-de-páginas-reimplementado-no-horário-daysliderv3-em-vez-de-reaproveitar-usedragswipev1-que-já-serve-notas-e-frequência) | BAIXA | Arrasto de páginas reimplementado no Horário (DaySliderV3) em vez de reaproveitar useDragSwipeV1, que já serve Notas e Frequência | [`src/features/student-portal/redesign/schedule-page-v3.tsx:232-370`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L232-L370) |
| [VOL-024](08-volume-de-codigo.md#vol-024--baixa--css-do-aluno-dois-sistemas-de-animação-para-os-mesmos-ícones-de-disciplina-e-cadeias-de-seletores-repetidas-para-vencer-o-heroui) | BAIXA | CSS do aluno: dois sistemas de animação para os mesmos ícones de disciplina e cadeias de seletores repetidas para vencer o HeroUI | [`src/features/student-portal/workspace/student-workspace-v1.css:741-1033`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L741-L1033) |
| [VOL-025](08-volume-de-codigo.md#vol-025--baixa--saúde-do-sistema-quatro-leitores-de-ui-e-quatro-respostas-http-com-a-mesma-lógica-copiada) | BAIXA | Saúde do sistema: quatro leitores de UI e quatro respostas HTTP com a mesma lógica copiada | [`src/platform/system-health-history-panel-v1.tsx:44-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-history-panel-v1.tsx#L44-L153) |
| [VOL-026](08-volume-de-codigo.md#vol-026--baixa--previews-só-locais-login-preview-e-servidor-falso-do-adm-do-portal-somam-1344-linhas-fora-do-produto-publicado) | BAIXA | Previews só locais (login-preview e servidor falso do ADM do Portal) somam 1.344 linhas fora do produto publicado | [`src/student-portal-admin-preview/preview-fetch-v1.tsx:1-928`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal-admin-preview/preview-fetch-v1.tsx#L1-L928) |
| [VOL-027](08-volume-de-codigo.md#vol-027--baixa--css-do-shell-do-adm-em-camadas-de-ajuste-platform-shell--v2-em-114-ocorrências-13-blocos-de-901px--seletores-mortos-e-blocos-repetidos) | BAIXA | CSS do shell do ADM em camadas de ajuste (.platform-shell--v2 em 114 ocorrências, 13 blocos de 901px) + seletores mortos e blocos repetidos | [`src/styles.css:679-2141`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L679-L2141) |
| [VOL-028](08-volume-de-codigo.md#vol-028--baixa--setup-de-teste-copiado-entre-arquivos-irmãos-e-cenários-iguais-em-pglite-e-postgresql-nativo) | BAIXA | Setup de teste copiado entre arquivos irmãos e cenários iguais em PGlite e PostgreSQL nativo | [`tests/gradebook/council-v3/relational-council-ui-v3.test.ts:9-308`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-ui-v3.test.ts#L9-L308) |
| [VOL-029](08-volume-de-codigo.md#vol-029--baixa--dois-testes-de-interface-do-conselho-copiam-300-linhas-de-dados-e-utilitários-de-montagem) | BAIXA | Dois testes de interface do Conselho copiam ~300 linhas de dados e utilitários de montagem | [`tests/gradebook/council-v3/relational-council-ui-v3.test.ts:14-308`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-ui-v3.test.ts#L14-L308) |
| [VOL-030](08-volume-de-codigo.md#vol-030--baixa--testes-que-congelam-texto-de-documentos-e-de-código-fonte-mais-documentação-histórica-d1-history-que-eles-prendem) | BAIXA | Testes que congelam texto de documentos e de código-fonte, mais documentação histórica (D1, history/) que eles prendem | [`tests/gradebook/integration/final-1-documentation.test.ts:1-243`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/final-1-documentation.test.ts#L1-L243) |
| [VOL-031](08-volume-de-codigo.md#vol-031--baixa--testes-de-ui-repetem-stubs-de-navegador-e-o-roteador-de-fetch-do-shell-em-cada-arquivo) | BAIXA | Testes de UI repetem stubs de navegador e o roteador de fetch do shell em cada arquivo | [`tests/platform-settings-and-navigation-1287.test.tsx:37-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-settings-and-navigation-1287.test.tsx#L37-L85) |
| [VOL-032](08-volume-de-codigo.md#vol-032--baixa--preparação-de-banco-postgresql-descartável-copiada-em-35-suítes-nativas-1708-linhas-e-256-leituras-avulsas-de-migrations) | BAIXA | Preparação de banco PostgreSQL descartável copiada em 35 suítes nativas (1.708 linhas) e 256 leituras avulsas de migrations | [`tests/student-portal/admin/student-photo-1119.postgres.ts:46-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/student-photo-1119.postgres.ts#L46-L102) |
| [VOL-033](08-volume-de-codigo.md#vol-033--baixa--953-linhas-de-relatórios-de-entrega-em-markdown-dentro-de-tests) | BAIXA | 953 linhas de relatórios de entrega em Markdown dentro de tests/ | [`tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md:1-157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md#L1-L157) |
| [VOL-034](08-volume-de-codigo.md#vol-034--baixa--camada-de-diagnóstico-do-harness-de-carga-e-o-teste-da-própria-ferramenta-713-linhas) | BAIXA | Camada de diagnóstico do harness de carga e o teste da própria ferramenta (713 linhas) | [`tests/student-portal/load/harness-diagnostics-v1.test.ts:1-527`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/harness-diagnostics-v1.test.ts#L1-L527) |
| [VOL-035](08-volume-de-codigo.md#vol-035--baixa--testes-e-ferramentas-que-não-protegem-produção-teste-do-próprio-harness-utilitários-manuais-que-nenhum-teste-chama-e-cópia-pglite-de-um-teste-já-feito-em-postgres-real) | BAIXA | Testes e ferramentas que não protegem produção: teste do próprio harness, utilitários manuais que nenhum teste chama e cópia PGlite de um teste já feito em Postgres real | [`tests/student-portal/security/security-outbox-1102.test.ts:1-123`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/security-outbox-1102.test.ts#L1-L123) |
| [VOL-036](08-volume-de-codigo.md#vol-036--baixa--relatórios-históricos-de-entrega-em-markdown-dentro-de-tests-server-e-workers-1100-linhas-a-maioria-desatualizada) | BAIXA | Relatórios históricos de entrega em Markdown dentro de tests/, server/ e workers/ (~1.100 linhas, a maioria desatualizada) | [`tests/student-portal/ui/overview/README.md:1-136`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/overview/README.md#L1-L136) |
| [VOL-037](08-volume-de-codigo.md#vol-037--info--migrations-volume-histórico-que-não-deve-ser-cortado-só-o-teste-textual-do-esquema-legado-é-dispensável) | INFO | Migrations: volume histórico que não deve ser cortado; só o teste textual do esquema legado é dispensável | [`migrations/attendance/0007_superseded_evidence_pruning_v2.sql:1-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0007_superseded_evidence_pruning_v2.sql#L1-L80) |
| [VOL-038](08-volume-de-codigo.md#vol-038--info--desempenho-transportes-v3v4-avulsos-sem-cliente-e-perspectivas-analíticas-opcionais-v6aprendizagem-que-somam-5-mil-linhas) | INFO | Desempenho: transportes V3/V4 avulsos sem cliente e perspectivas analíticas opcionais (V6/aprendizagem) que somam ~5 mil linhas | [`server/gradebook/http/performance-routes-v1.ts:154-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L154-L196) |
| [VOL-039](08-volume-de-codigo.md#vol-039--info--animações-decorativas-do-portal-do-aluno-1141-linhas-de-keyframes-e-462-de-prefers-reduced-motion) | INFO | Animações decorativas do Portal do Aluno: 1.141 linhas de @keyframes e 462 de prefers-reduced-motion | [`src/features/student-portal/workspace/student-workspace-v1.css:799-1810`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L799-L1810) |
| [VOL-040](08-volume-de-codigo.md#vol-040--info--demo-pública-do-portal-worker-build-ci-e-controle-no-adm-somam-780-linhas-próprias-só-se-o-responsável-decidir-retirá-la) | INFO | Demo pública do Portal: worker, build, CI e controle no ADM somam ~780 linhas próprias (só se o responsável decidir retirá-la) | [`workers/public-portal-demo/index.ts:1-134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/public-portal-demo/index.ts#L1-L134) |

## Achados

### VOL-001 · MÉDIA · Três ensaios sintéticos de CI (baseline Supabase, reconciliação, auth do coletor) sem papel em deploy

| Campo | Valor |
|---|---|
| Local | [`.github/workflows/supabase-current-baseline-v1.yml:1-62`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/supabase-current-baseline-v1.yml#L1-L62) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 711 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V3 |
| Outros locais | [`.github/workflows/supabase-reconciliation-trial.yml`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/supabase-reconciliation-trial.yml)<br>[`.github/workflows/collector-auth-trial.yml`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/collector-auth-trial.yml)<br>[`scripts/ci/supabase-current-baseline-v1/run.mjs`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/supabase-current-baseline-v1/run.mjs)<br>[`scripts/ci/supabase-reconciliation-trial/run.mjs`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/supabase-reconciliation-trial/run.mjs)<br>[`scripts/ci/collector-auth-trial/run.mjs`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/collector-auth-trial/run.mjs)<br>[`scripts/ci/collector-auth-trial/peer-fixture-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/collector-auth-trial/peer-fixture-v1.ts)<br>.gitattributes:4<br>[`docs/infra/supabase-current-baseline-v1/`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1)<br>[`docs/infra/supabase-reconciliation/SYNTHETIC_TRIAL.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/SYNTHETIC_TRIAL.md)<br>[`docs/infra/COLLECTOR_AUTH_PREPARATION.md:112`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/COLLECTOR_AUTH_PREPARATION.md#L112) |

**Evidência**

`````yaml
Arquivos e linhas (wc -l), total de 1.036:
- .github/workflows/supabase-current-baseline-v1.yml 62, scripts/ci/supabase-current-baseline-v1/run.mjs 366 e incremental.sql 2.
- .github/workflows/supabase-reconciliation-trial.yml 57, scripts/ci/supabase-reconciliation-trial/run.mjs 217 e candidate.sql 7.
- .github/workflows/collector-auth-trial.yml 51, scripts/ci/collector-auth-trial/run.mjs 234 e peer-fixture-v1.ts 40.

Os próprios arquivos se declaram experimentos:
- reconciliation run.mjs:1 'Synthetic CI experiment only; not a production migration runner.'
- candidate.sql:1 'Synthetic fixture only. Never a production migration.'
- incremental.sql:1 'Synthetic incremental experiment; not approved for any live database.'
- collector run.mjs:1 'Synthetic GitHub CI only.'
- O ledger usa 54 pares 'synthetic_N' (reconciliation run.mjs:13-16).
- O README da baseline diz que 'valida o mecanismo transacional proposto ... não um executor de produção' e que 'A integração deve permanecer desligada'.

Gatilhos: os workflows supabase-* só rodam quando mudam os próprios arquivos (paths). O deploy consulta apenas validate-pull-request.yml e deploy-student-portal.yml (deploy-cloudflare-pages.yml:113-114).

O ensaio do coletor fixa por SHA as migrations 0001–0003 (run.mjs:9-26), que estão congeladas. peer-fixture-v1.ts não é importado por ninguém: grep 'peer' em run.mjs não acha nada, e só aparece em .gitattributes:4 e docs/infra/COLLECTOR_AUTH_PREPARATION.md:112.

A cobertura real já existe em outros lugares:
- tests/attendance/native-stack-v2.integration.test.ts:146-163 aplica todas as migrations/collector e checa privilégios de collector_runtime (linhas 243, 266, 470).
- tests/collector/pairing-admission-v2.integration.test.ts:28-35 aplica 0001/0002/0006/0009/0015/0018 em PostgreSQL nativo via frequency-postgres-v2.yml.
`````

**Problema**

São provas pontuais de um mecanismo de migration que não foi adotado, mais um ensaio de estado histórico já coberto por testes nativos. Mantêm 1.036 linhas de scripts e workflows sob análise do Sonar (.sonarcloud.properties:8 inclui scripts e .github) e ancoram 32.817 linhas de docs/infra/supabase-current-baseline-v1 (snapshot.json 28.710, baseline.sql 3.540), cujos únicos consumidores são esse workflow e esse run.mjs.

**Correção necessária (passo a passo, linha a linha)**

1) Leitura do GitHub, feita nesta verificação e a repetir antes do PR:
   - `gh api repos/<repo>/rulesets` deve listar só o ruleset do Copilot
   - `gh api repos/<repo>/branches/main` deve mostrar required_status_checks vazio
   - Se algum check estiver exigido, NÃO alterar o ruleset sem autorização do responsável.
2) Remoção segura (711 linhas):
   - .github/workflows/supabase-current-baseline-v1.yml
   - scripts/ci/supabase-current-baseline-v1/run.mjs e incremental.sql
   - .github/workflows/supabase-reconciliation-trial.yml
   - scripts/ci/supabase-reconciliation-trial/run.mjs e candidate.sql
3) Coletor (avaliar com o responsável):
   a) Manter scripts/ci/collector-auth-trial/peer-fixture-v1.ts e .gitattributes:4 até o responsável confirmar que o QA do coletor Windows (CNG) não usa mais esse peer. Se for mantido sem workflow, pode ir para scripts/collector/peer-fixture-v1.ts; nesse caso, atualizar .gitattributes:4 e COLLECTOR_AUTH_PREPARATION.md:112. Continua sendo checado pelo `include` 'scripts' de tsconfig.server.json.
   b) Para remover .github/workflows/collector-auth-trial.yml (51) e run.mjs (234), primeiro levar as 3 travas de SHA-256 (run.mjs:9-26) para um teste vitest existente. tests/collector/authorization-store-v1.test.ts já lê a 0001 na linha 16. São cerca de 8 linhas, e o CI comum passa a acusar edição dessas migrations aplicadas.
4) Docs (coordenar com a análise de docs):
   - marcar docs/infra/supabase-reconciliation/SYNTHETIC_TRIAL.md (linhas 3 e 9) como histórico
   - decidir o destino de docs/infra/supabase-current-baseline-v1/ (32.817 linhas), que fica sem consumidor; os únicos eram supabase-current-baseline-v1.yml:9 e run.mjs:8
   - ajustar COLLECTOR_AUTH_PREPARATION.md:112 só se o peer for movido ou removido
5) Validar:
   - npm run lint (o eslint cobre scripts/*.mjs) e o passo 'Workflows' (infra/validation/run-actionlint.sh)
   - npm run typecheck e npm run verify
   - num PR que toque server/collector, frequency-postgres-v2.yml verde

**Ganho**

−1.036 linhas de scripts/CI no escopo, 3 workflows a menos para manter e revisar, e cerca de 32,8 mil linhas de docs/infra liberadas para remoção na análise de docs.

**Risco / cuidados da correção**

Baixo. Nenhum dos três é consultado pelo deploy (deploy-cloudflare-pages.yml:113-114). O único cuidado é um eventual required check em ruleset, que precisa de autorização para mudar.

<details><summary>Notas da verificação</summary>

Verificador: A soma bate: wc -l dá 1.036 no total. A parte supabase-* é removível com segurança. A parte do coletor precisa de ajuste.

O que é seguro:
- supabase-current-baseline-v1 (workflow 62, run.mjs 366, incremental.sql 2) e supabase-reconciliation-trial (workflow 57, run.mjs 217, candidate.sql 7) somam 711 linhas.
- Só rodam quando mudam os próprios arquivos (paths nas linhas 5–9 de cada workflow).
- Nenhum teste, script npm ou doc de autoridade os referencia; o grep só encontra os próprios arquivos, SYNTHETIC_TRIAL.md:3,9 e run.mjs:8 da baseline.
- O deploy só consulta validate-pull-request.yml e deploy-student-portal.yml (deploy-cloudflare-pages.yml:113-114).
- Rulesets, consultados por gh api em modo leitura: há só o ruleset 27261375 'Revisão automática do Copilot'.
- Proteção da main: required_status_checks.contexts=[] e enforcement_level 'off'.
- Conclusão: nenhum desses checks é obrigatório.

O que a proposta omite sobre o coletor:
1) collector-auth-trial.yml:5-10 também dispara com server/collector/**, tests/collector/** e migrations/collector/**. Ou seja, roda em todo PR do coletor, não só quando mudam os próprios arquivos.
2) run.mjs:9-26 fixa o SHA-256 das migrations aplicadas 0001–0003 do coletor. Procurei os hashes em tests, scripts, infra, server e .github e não há outra trava de integridade para esses arquivos. A cobertura nativa (native-stack-v2 e pairing-admission-v2) testa o estado final, mas não acusa edição de uma migration já aplicada.
3) peer-fixture-v1.ts não é morto. Importa os verificadores reais server/collector/pairing-proof-v1 e device-proof-v1 (linhas 4–8). docs/infra/COLLECTOR_AUTH_PREPARATION.md:112-113 o descreve como peer de QA por stdin para o CNG (chaves do coletor desktop Windows, que não está neste repositório). Em .gitattributes:2-4, ele recebe eol=lf junto com device-proof e pairing-proof, o que indica uso num checkout Windows.

Nada disso protege o deploy. Mas o item 3 é ferramenta de QA do coletor, que é função vital. Por isso esses pontos ficam como 'avaliar' e saem da lista de remoção segura.

</details>

---

### VOL-002 · MÉDIA · Relatórios de entrega por issue e do D1 aposentado em docs/gradebook (48 arquivos) + diagnóstico externo antigo

| Campo | Valor |
|---|---|
| Local | [`docs/gradebook/D1_RUNTIME.md:1-215`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/D1_RUNTIME.md#L1-L215) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 2302 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V4 |
| Outros locais | [`docs/gradebook/D1_RUNTIME.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/D1_RUNTIME.md)<br>[`docs/gradebook/LEGACY_RUNTIME_970.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/LEGACY_RUNTIME_970.md)<br>[`docs/agents/diagnostics/jules-system-diagnosis-2026-09-19.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/agents/diagnostics/jules-system-diagnosis-2026-09-19.md)<br>[`tests/gradebook/integration/final-1-documentation.test.ts:206-243`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/final-1-documentation.test.ts#L206-L243)<br>[`tests/gradebook/postgres-cutover/storage-runtime-boundary-v1.test.ts:29-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-cutover/storage-runtime-boundary-v1.test.ts#L29-L37)<br>[`tests/gradebook/integration/wave-16-final-integration.test.ts:57-78`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-16-final-integration.test.ts#L57-L78)<br>[`tests/live-data/live-resilience-current-state-v1.test.ts:11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/live-resilience-current-state-v1.test.ts#L11)<br>[`docs/gradebook/DECISIONS.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/DECISIONS.md)<br>[`docs/gradebook/CONSUMER_MAP.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/CONSUMER_MAP.md)<br>[`docs/gradebook/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/README.md) |

**Evidência**

`````md
wc -l dos 48 arquivos candidatos: 4.394 linhas. Destaques:
- D1_RUNTIME 215, D1_SCHEMA 194, D1_AUDIT 126, D1_IMPORTS 123, D1_WRITE_ADAPTER 122, D1_ENTITIES 113, D1_READ_ADAPTER 58 (951 no total). Todos abrem com '> **Documento histórico.** O D1 acadêmico foi aposentado (#1079) e o código descrito aqui não existe mais'.
- LEGACY_RUNTIME_970 312 e LEGACY_RUNTIME_RETIREMENT_1079 82.
- IMPORT_PERFORMANCE_V11 1.017: só as linhas 1–125 descrevem fluxo e limites; de 126 a 1017 são adendos G/H/I, amostras e experimentos rejeitados.
- PERFORMANCE_COUNT_PROOF_852 161, REAL_DATA_VALIDATION 144, IMPORT_AUDIT_551 115, CURRENT_STATE_CLEANUP_863 84, AUTHORITATIVE_IMPORT_862 83, e outros 32 relatórios entre 23 e 70 linhas: *_8xx, *_6xx, RETIREMENT_*, FINAL*_*, RELATIONAL_*_V2, PERFORMANCE_*.
- docs/agents/diagnostics/jules-system-diagnosis-2026-09-19.md (285) é um diagnóstico externo de 19/09, sem nenhuma referência.
Ficam de fora do corte, por estarem referenciados: TERM_COMPARISON_2026_V4 (citado em src/features/student-portal/workspace/student-workspace-v1.tsx:195), LIVE_RESILIENCE_CURRENT_970, NOTAS_ONEDRIVE_SYNC, STORAGE_RUNTIME_MAP, POSTFLIGHT_* e os seis documentos citados por migrations/gradebook-simplified/README.md (FUNCTION_EXECUTE_1128, RELATIONAL_RECOVERY_REHEARSAL_662, YEAR_RESET_SETTINGS, RELATIONAL_COUNCIL_V3, RELATIONAL_AUDIT_TREATMENT_V1, MULTIYEAR_RR_676).
Referências aos candidatos fora de docs: testes final-1-documentation.test.ts:206-243 (lista de páginas), wave-16-final-integration.test.ts:57-78 (D1_RUNTIME), postgres-cutover/storage-runtime-boundary-v1.test.ts:29-37 (D1_RUNTIME, postgres-cutover-runbook-v1) e live-data/live-resilience-current-state-v1.test.ts:11 (ADMIN_LIVE_CONSUMERS_839). Links internos a eles nos documentos mantidos: README.md 17, CONSUMER_MAP.md 17, CONTRACTS.md 11, DECISIONS.md 10, PRODUCTION_READINESS.md 7, PROJECT_STATE.yaml 5, ROADMAP 3, STORAGE_RUNTIME_MAP 2, SOURCE_CONTRACT 2, COMECE_AQUI 2, ARCHITECTURE 2, CONTRACT_VERSION_MAP 1.
`````

**Problema**

docs/gradebook mistura relatórios de entrega já superados com documentos que detalham decisões e contratos vigentes. Só os primeiros podem sair sem perda de autoridade.

**Correção necessária (passo a passo, linha a linha)**

Fazer em uma issue [BN] própria. Caminhos permitidos: docs/gradebook/** (exceto history/), docs/agents/** e os 4 testes abaixo. Nenhum contrato muda.
1) Registrar o SHA f0b1f6c55224595d80b9ff2590a7336d7f80581d na issue.
2) Apagar somente estes 24 arquivos (2.302 linhas): docs/gradebook/D1_AUDIT.md, D1_ENTITIES.md, D1_IMPORTS.md, D1_READ_ADAPTER.md, D1_RUNTIME.md, D1_SCHEMA.md, D1_WRITE_ADAPTER.md, LEGACY_RUNTIME_970.md, IMPORT_COMMIT_559.md, IMPORT_AUDIT_551.md, postgres-cutover-runbook-v1.md, PERFORMANCE_COUNT_PROOF_852.md, PERFORMANCE_MEASUREMENTS_668.md, INCIDENT_READ_RESILIENCE_20260917.md, LIVE_COVERAGE_AND_OPERATIONS_839.md, ADMIN_LIVE_CONSUMERS_839.md, RESPONSIVENESS_822.md, STUDENT_PANEL_UX_819.md, LEGACY_AUDIT_RETIREMENT_664.md, LEGACY_FRONTEND_RETIREMENT_666.md, RELATIONAL_CENTERS_V2.md, RELATIONAL_REPORTS_V2.md, FINAL2_SOURCE_DESKTOP_646.md e docs/agents/diagnostics/jules-system-diagnosis-2026-09-19.md.
3) Não apagar nesta entrega; avaliar com o responsável numa issue separada:
(a) os documentos citados pelo DECISIONS.md como detalhe de decisão vigente: STUDENT_EXPERIENCE_817, DECIMAL_GRADES_837, PARALLEL_RECOVERY_844, PARALLEL_VISIBILITY_848, PARALLEL_QUANTITATIVE_850, QUALITATIVE_CORRECTIONS_855, GRADEBOOK_RLS_856, AUTHORITATIVE_IMPORT_862, CURRENT_STATE_CLEANUP_863, LEGACY_RUNTIME_RETIREMENT_1079 e REPORTS_RETIREMENT_20261010;
(b) os de ponto de execução e operação: FINAL_OPERATION_596 e FINAL4_PILOT_406;
(c) os contratos e limites de superfícies ativas: PERFORMANCE_ANALYTICS_V6, LEARNING_OVERVIEW, RELATIONAL_CURRENT_AUDIT_V2, RELATIONAL_TEACHER_CONFIGURATION_660, RELATIONAL_PERFORMANCE_V2, PERFORMANCE_LENSES_V3, CURRENT_SCHEMA_AND_DIAGNOSTICS, CENTERS_UI_RETIREMENT_20261009, IMPORT_VALUES_561, REAL_DATA_VALIDATION e SECURITY_REMEDIATION_637;
(d) o IMPORT_PERFORMANCE_V11.md inteiro, sem corte nas linhas 126-1017.
4) Nos documentos mantidos, trocar os links relativos para os 23 apagados por permalinks blob/f0b1f6c5.../docs/gradebook/<ARQUIVO>.md. Pontos: README.md (parágrafos #646, #656, #664, #666 e #668 e o item 4 de 'Leitura e execução'), CONSUMER_MAP.md:102,108, CONTRACTS.md:108,114,128,140, PRODUCTION_READINESS.md:59,67, SOURCE_CONTRACT.md:308, STORAGE_RUNTIME_MAP.md:30, o code span de LEGACY_RUNTIME_RETIREMENT_1079.md:5, e PERFORMANCE_LENSES_V3.md:56 e RELATIONAL_CURRENT_AUDIT_V2.md:27 se citarem um apagado. O DECISIONS.md não cita nenhum dos 23: não tocar. Não editar o bloco imutável de PROJECT_STATE.yaml.
5) Testes:
- final-1-documentation.test.ts: tirar da lista 207-233 as 6 páginas apagadas (RELATIONAL_CENTERS_V2, FINAL2_SOURCE_DESKTOP_646, RELATIONAL_REPORTS_V2, LEGACY_AUDIT_RETIREMENT_664, LEGACY_FRONTEND_RETIREMENT_666 e PERFORMANCE_MEASUREMENTS_668) e apagar a asserção das linhas 165-167.
- wave-16-final-integration.test.ts:69: tirar D1_RUNTIME.md. O README.md:86 ainda contém 'F1 = **7/7**', então a asserção continua válida.
- storage-runtime-boundary-v1.test.ts:29-38: manter as asserções sobre STORAGE_RUNTIME_MAP.md (30, 34-35) e remover só as leituras e asserções de D1_RUNTIME e do runbook (31-32, 36-37).
- live-resilience-current-state-v1.test.ts: remover as linhas 11-13 (ADMIN_LIVE_CONSUMERS_839) e manter 14-16 (LIVE_DELIVERY_RESILIENCE_839 do Portal).
6) Validar: buscar cada nome apagado fora de history/ (devem restar só permalinks); rodar uma checagem de links relativos em docs/**/*.md (hoje são 231 links, com 2 quebrados que já existiam em history/pre-final-1/README-original.md, cópia histórica que não deve ser editada); rodar npx vitest run tests/gradebook/integration tests/gradebook/postgres-cutover tests/live-data e npm run verify no head final. Atualizar PROJECT_STATE.yaml só ao publicar.

**Ganho**

−4.569 linhas (4.394 − 110 mantidas do V11 + 285 do diagnóstico externo); docs/gradebook passa de 85 para ~37 arquivos, só com autoridade e operação vigente.

**Risco / cuidados da correção**

Baixo para o sistema, porque não há código nem gate envolvido. O cuidado é não quebrar os links da autoridade: DECISIONS.md, CONSUMER_MAP e CONTRACTS devem passar a usar permalinks, não perder a referência. Não apagar TERM_COMPARISON_2026_V4 (especificação citada pelo código), POSTFLIGHT_* (evidência de migrations aplicadas) nem os documentos citados pelo README de migrations.

<details><summary>Notas da verificação</summary>

Verificador: As contagens batem: são 48 arquivos com 4.394 linhas, mais 285 do diagnóstico jules, que não tem nenhuma referência. Porém cerca de metade da lista não é relatório histórico. São documentos que a autoridade vigente usa como texto detalhado da regra. O DECISIONS.md delega o detalhe de decisões em vigor a 11 deles: STUDENT_EXPERIENCE_817 (:141), DECIMAL_GRADES_837 (:151, BN-DEC-032), PARALLEL_RECOVERY_844 (:163), PARALLEL_VISIBILITY_848 (:177), PARALLEL_QUANTITATIVE_850 (:189, BN-DEC-035), QUALITATIVE_CORRECTIONS_855 (:201), GRADEBOOK_RLS_856 (:214, RLS de segurança), AUTHORITATIVE_IMPORT_862 (:226, semântica atual da importação BN-DEC-038 com o transporte V9 definitionSnapshotVersion), CURRENT_STATE_CLEANUP_863 (:240, preflight/pós-flight e 'Não editar a migration' 0012 aplicada), LEGACY_RUNTIME_RETIREMENT_1079 (:278, BN-DEC-041) e REPORTS_RETIREMENT_20261010 (:312, BN-DEC-043). O COMECE_AQUI.md:37-38 põe FINAL_OPERATION_596 ('rotina, responsabilidades, monitoramento e incidente') e FINAL4_PILOT_406 como itens 1 e 2 da ordem de leitura, e o CONTRACTS.md:13 delega o contrato vigente do Desempenho V6 a PERFORMANCE_ANALYTICS_V6. O IMPORT_PERFORMANCE_V11 de 126 a 1017 documenta código em uso: os adendos G/H/I descrevem import-timing-report-v1.ts e são citados por tests/gradebook/import/import-timing-copy-v1.test.tsx:335 e scripts/gradebook/benchmark-workbook-*.mjs. O SECURITY_REMEDIATION_637 é evidência de segurança, citada em PROJECT_STATE.yaml:358 dentro de um bloco imutável. Nenhum desses arquivos afeta o runtime, mas apagá-los tira do repositório a especificação vigente de importação, notas e RLS, e o AGENTS.md diz que a documentação canônica é a autoridade. Por isso o corte seguro se limita a 23 documentos de fato históricos, marcados como 'Documento histórico', aposentados ou de checkpoint, mais o diagnóstico jules: 2.302 linhas pelo wc -l. Também há correções menores: no final-1-documentation.test.ts a asserção sobre RELATIONAL_REPORTS_V2 fica nas linhas 165-167, não na ~106; o V11 mantido teria 125 linhas, não 110; e docs/gradebook tem 85 arquivos contando history/.

</details>

---

### VOL-003 · MÉDIA · Fotografia estrutural Supabase de 11/10/2026 (33 mil linhas) versionada em docs/infra com workflow próprio

| Campo | Valor |
|---|---|
| Local | [`docs/infra/supabase-current-baseline-v1/snapshot.json:1-28710`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1/snapshot.json#L1-L28710) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 33247 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V4 |
| Outros locais | [`docs/infra/supabase-current-baseline-v1/baseline.sql`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1/baseline.sql)<br>[`docs/infra/supabase-current-baseline-v1/manifest.json`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1/manifest.json)<br>[`docs/infra/supabase-current-baseline-v1/native-results.json`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1/native-results.json)<br>[`docs/infra/supabase-current-baseline-v1/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-current-baseline-v1/README.md)<br>[`scripts/ci/supabase-current-baseline-v1/run.mjs:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/supabase-current-baseline-v1/run.mjs#L8)<br>[`scripts/ci/supabase-current-baseline-v1/incremental.sql`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/supabase-current-baseline-v1/incremental.sql)<br>[`.github/workflows/supabase-current-baseline-v1.yml:7-9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/supabase-current-baseline-v1.yml#L7-L9),51 |

**Evidência**

`````json
Linhas por arquivo: snapshot.json 28.710, baseline.sql 3.540, manifest.json 393, native-results.json 112, README.md 42, catalog-queries.json 17, test-manifest.json 3 (pasta: 32.817). Mais scripts/ci/supabase-current-baseline-v1/run.mjs 366 e incremental.sql 2, e .github/workflows/supabase-current-baseline-v1.yml 62. Busca no repositório por 'supabase-current-baseline' (excluindo a própria pasta) encontra apenas run.mjs:8 (`const docs = path.resolve(root, '../../../docs/infra/supabase-current-baseline-v1')`) e o workflow (gatilho por caminhos nas linhas 7–9, execução na 51). Nada em tests/, src/, server/, migrations/, package.json, AGENTS.md ou README.md. manifest.json:3 registra `"capturedAt": "2026-10-11 10:55:13 UTC"`. snapshot.json contém 66 ocorrências de `boletim_snapshot` e baseline.sql contém 25 de `ano_letivo_historico`, tabelas removidas depois por 0022 (20/11) e 0017 (aplicada em 08/11): a fotografia não representa mais a produção. O README da pasta diz que ela 'Não reconcilia autoria histórica nem autoriza execução sobre banco existente' (issue #1274). O gate validate-pull-request.yml e os workflows de deploy não chamam esse workflow.
`````

**Problema**

Dois terços de toda a documentação do repositório são uma prova pontual de 11/10/2026, já desatualizada. Ela engorda clone, busca e revisão e pode levar alguém a tratar uma estrutura antiga como retrato da produção. O workflow só roda quando os próprios arquivos mudam, então não protege nada no dia a dia.

**Correção necessária (passo a passo, linha a linha)**

1) Na issue de limpeza, registrar o SHA atual (f0b1f6c55224595d80b9ff2590a7336d7f80581d) e o permalink da pasta e do PR #1274 para consulta futura; o histórico do Git preserva tudo.
2) Conferir somente por leitura, nas regras de proteção da main, que o check 'Current baseline PostgreSQL 17.6 reconstruction' não é obrigatório. Como é filtrado por caminho, se fosse obrigatório os PRs comuns ficariam pendentes, e eles são integrados normalmente. Não alterar rulesets.
3) Apagar docs/infra/supabase-current-baseline-v1/ (7 arquivos), scripts/ci/supabase-current-baseline-v1/ (run.mjs, incremental.sql) e .github/workflows/supabase-current-baseline-v1.yml.
4) Não há outros pontos a ajustar: a busca confirma que nenhum teste, AGENTS.md, README, migrations/README.md ou documento fora da pasta a referencia.
5) Validar: a busca por 'supabase-current-baseline' deve voltar vazia; rodar `bash infra/validation/run-actionlint.sh`, `npm run format:check` e `npm run verify` no head final; confirmar o CI verde.

**Ganho**

−33.247 linhas (−65% de docs/), um workflow a menos para manter (actions fixadas por SHA) e nenhuma evidência estrutural desatualizada no repositório.

**Risco / cuidados da correção**

Baixo. Perde-se a consulta local à estrutura de 11/10/2026, que continua no histórico Git e no PR #1274. Não afeta runtime, migrations aplicadas, deploy nem gates obrigatórios. O ensaio de reconstrução em PostgreSQL descartável deixa de existir; se um dia for necessário, deve ser refeito com uma fotografia nova, porque a atual já diverge da produção.

<details><summary>Notas da verificação</summary>

Verificador: Conferido no commit f0b1f6c5. O wc -l dá exatamente 33.247 linhas: snapshot.json 28.710, baseline.sql 3.540, manifest.json 393, native-results.json 112, README 42, catalog-queries 17, test-manifest 3, run.mjs 366, incremental.sql 2 e o workflow 62. Os 32.817 de docs equivalem a 65% das 50.531 linhas de docs/. Fora da própria pasta, a busca por 'supabase-current-baseline', 'current_baseline' ou 'current-baseline' encontra somente run.mjs:8 e .github/workflows/supabase-current-baseline-v1.yml:7-9,51,58-59. Nada aparece em tests/, src/, server/, migrations/, package.json, AGENTS.md, README.md, .sonarcloud.properties, .prettierignore ou eslint.config.js. Nenhum teste lê .github/workflows/ por varredura: os testes abrem por nome apenas deploy-cloudflare-pages, deploy-student-portal, cloudflare-on-demand, entra-operations-audit e validate-pull-request. O workflow só dispara com pull_request nos próprios caminhos, e o validate-pull-request.yml não o chama. O manifest.json:3 registra capturedAt 2026-10-11. A fotografia está defasada: snapshot.json tem 66 ocorrências de boletim_snapshot e baseline.sql tem 25 de ano_letivo_historico, tabelas removidas por migrations/gradebook-simplified/0022_drop_boletim_snapshot_v1.sql e 0017_drop_ano_letivo_historico_v1.sql. A baseline reproduzível do Banco é migrations/gradebook-simplified/0001_current_schema.sql, e o migrations/README.md não cita a pasta. Apagar não afeta login, notas, migrations aplicadas nem gates de deploy. A conferência das regras da main não pôde ser feita nesta sessão, porque a API do GitHub foi negada. O passo 2 do roteiro continua necessário.

</details>

---

### VOL-004 · MÉDIA · Scripts de benchmark e patch do SheetJS já rejeitado, com um teste de 566 linhas que roda em todo CI

| Campo | Valor |
|---|---|
| Local | [`scripts/gradebook/benchmark-workbook-workers-v1.mjs:1-902`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/benchmark-workbook-workers-v1.mjs#L1-L902) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 2130 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V2 |
| Outros locais | [`scripts/gradebook/reader-comparison-v1.mjs`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/reader-comparison-v1.mjs)<br>[`scripts/gradebook/benchmark-workbook-reader-v1.mjs`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/benchmark-workbook-reader-v1.mjs)<br>[`scripts/gradebook/patch-sheetjs-reference-v1.mjs`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/patch-sheetjs-reference-v1.mjs)<br>[`scripts/gradebook/patch-sheetjs-reference-v1.d.mts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/gradebook/patch-sheetjs-reference-v1.d.mts)<br>[`tests/gradebook/import/sheetjs-reference-copy-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/sheetjs-reference-copy-v1.test.ts)<br>[`package.json:13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L13)<br>[`docs/gradebook/IMPORT_PERFORMANCE_V11.md:412`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/IMPORT_PERFORMANCE_V11.md#L412),481,738,918 |

**Evidência**

`````js
Arquivos e tamanhos (wc -l):
- scripts/gradebook/benchmark-workbook-workers-v1.mjs 902;
- reader-comparison-v1.mjs 397;
- benchmark-workbook-reader-v1.mjs 187;
- patch-sheetjs-reference-v1.mjs 66;
- patch-sheetjs-reference-v1.d.mts 11;
- tests/gradebook/import/sheetjs-reference-copy-v1.test.ts 566.
Total: 2.129 linhas.

O próprio patch se declara rejeitado. Em patch-sheetjs-reference-v1.mjs:8: "// Rejected candidate: reproduction only, never emitted into the site's public assets." Em docs/gradebook/IMPORT_PERFORMANCE_V11.md:910-911: "Resultado B: candidato implementado, medido e rejeitado; nenhuma aceleração adicional incorporada ao produto".

O grep não encontra nenhum import em src, server, functions ou workers. Os scripts só se referenciam entre si, pelo teste e pela documentação (IMPORT_PERFORMANCE_V11.md:412, 481, 738 e 918). Nenhum workflow os chama.

benchmark-workbook-workers-v1.mjs:6 importa 'esbuild', que não está no package.json (vem como dependência transitiva).

O script package.json:13 `"test:gradebook-readiness": "vitest run tests/gradebook/readiness"` aponta para uma pasta inexistente (`ls tests/gradebook/readiness` dá erro).
`````

**Problema**

São ferramentas de um experimento encerrado. O teste sheetjs-reference-copy-v1 carrega o SheetJS duas vezes em VM a cada `npm test`, só para provar equivalência de um patch que nunca vai a produção. Os scripts ainda passam por lint e typecheck (tsconfig.server.json inclui scripts e tests).

**Correção necessária (passo a passo, linha a linha)**

1) Apague:
- scripts/gradebook/benchmark-workbook-workers-v1.mjs
- scripts/gradebook/benchmark-workbook-reader-v1.mjs
- scripts/gradebook/reader-comparison-v1.mjs
- scripts/gradebook/patch-sheetjs-reference-v1.mjs
- scripts/gradebook/patch-sheetjs-reference-v1.d.mts
- tests/gradebook/import/sheetjs-reference-copy-v1.test.ts

2) Remova a linha 13 do package.json (test:gradebook-readiness).

3) Não apague as fixtures tests/gradebook/fixtures/reader-candidate-v1.ts, sheetjs-real-v1.ts e workbook-reader-equivalence-v1.ts. Elas ainda são usadas por workbook-reader-equivalence-v1, workbook-reader-real-codecs-v1, audit-rules-v1, canonical-partial-hold-v1, workbook-fast-read-v1 e pelos testes do OneDrive (confirmado com grep).

4) Em IMPORT_PERFORMANCE_V11.md (linhas 412, 481, 738 e 918), troque os caminhos por um link fixo para o commit f0b1f6c. O histórico do git preserva a reprodução. Opcional: resumir as ~600 linhas de experimentos rejeitados.

Validação:
- `git grep -n "scripts/gradebook" -- . ':!docs'` deve ficar vazio;
- rode npm run lint, npm run typecheck, npx vitest run tests/gradebook/import e npm run verify.

**Ganho**

2.130 linhas a menos e um teste pesado a menos em todo CI. Some também um script npm quebrado e uma dependência implícita do esbuild.

**Risco / cuidados da correção**

Baixo. Perde-se só a reprodução local de um experimento já rejeitado, que pode ser recuperada pelo git. Não há efeito em build, deploy ou importação.

<details><summary>Notas da verificação</summary>

Verificador: Medições confirmadas com wc -l: 902 + 397 + 187 + 66 + 11 + 566 (teste) = 2.129.

Nenhum código de produção usa esses arquivos:
- o grep em todo o repositório, exceto docs, só encontra referências dos scripts entre si (benchmark-workbook-workers-v1.mjs:13,565,586 e benchmark-workbook-reader-v1.mjs:138,145) e o import do teste sheetjs-reference-copy-v1.test.ts:13;
- não há uso em src, server, functions, workers, .github, configs vite/wrangler/vitest ou scripts npm.

O candidato está rejeitado:
- patch-sheetjs-reference-v1.mjs:8 diz "Rejected candidate: reproduction only, never emitted";
- IMPORT_PERFORMANCE_V11.md:910-911 diz "Resultado B: candidato implementado, medido e rejeitado".

O script quebrado também está confirmado: package.json:13 aponta para tests/gradebook/readiness, e `ls` dá "No such file or directory". Só a memória histórica cita esse script (history/pre-final-1/PRODUCTION_READINESS.md:135).

A verificação SHA de node_modules/xlsx no teste (linhas 86-87) é redundante: o pacote vem de um tgz fixo (package.json:48), o package-lock guarda a integridade, e o carregador continua coberto por security.test.ts:73 e import-structure.test.ts:100.

Duas correções menores:
- o esbuild continua sendo importado por tests/student-portal/runtime/system-health-public-entry.workerd.ts e tests/collector/runtime-fetch-workerd.test.ts, então a "dependência implícita" não some por completo;
- tests/gradebook/import/sheetjs-url.d.ts deve ser mantido, porque fornece tipos para outros testes.

</details>

---

### VOL-005 · MÉDIA · API de 'tratamento' da Auditoria (reconhecer/anotar) sem nenhuma tela que a use desde a BN-DEC-046

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/application/audit/import-diagnostic-treatment-v1.ts:1-304`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/audit/import-diagnostic-treatment-v1.ts#L1-L304) |
| Categoria | codigo-morto |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 1190 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V2 |
| Outros locais | [`server/gradebook/http/import-diagnostic-treatment-routes-v1.ts:1-106`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/import-diagnostic-treatment-routes-v1.ts#L1-L106)<br>[`functions/api/gradebook/audit-treatment.ts:1-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/audit-treatment.ts#L1-L56)<br>[`shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts:1-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts#L1-L196)<br>[`server/http/admin-rate-limit-v1.ts:56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L56),154-158<br>[`tests/gradebook/audit-treatment/`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/audit-treatment)<br>[`tests/gradebook/http/postcommit-secondary-writers-v1.test.ts:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/http/postcommit-secondary-writers-v1.test.ts#L5),18-20,71-83<br>[`tests/admin-rate-limit-v1.test.ts:110-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/admin-rate-limit-v1.test.ts#L110-L116)<br>[`docs/gradebook/RELATIONAL_AUDIT_TREATMENT_V1.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/RELATIONAL_AUDIT_TREATMENT_V1.md) |

**Evidência**

`````ts
A decisão está registrada em docs/gradebook/DECISIONS.md:374 (BN-DEC-046): "Os botões Reconhecer e Adicionar anotação saem da tela; a rota e a tabela de tratamento (#674) ficam sem uso pela interface." RELATIONAL_CURRENT_AUDIT_V2.md:25 confirma: "Não há ação de correção nem tratamento humano na tela".

`git grep "audit-treatment\|diagnostic-treatment" -- src build` não retorna nada.

No banco de produção (db-snapshot), gradebook.importacao_diagnostico_tratamento tem 0 linhas vivas (ins 1 / del 1).

Código da API (wc -l):
- import-diagnostic-treatment-v1.ts 304;
- server/gradebook/http/import-diagnostic-treatment-routes-v1.ts 106;
- functions/api/gradebook/audit-treatment.ts 56;
- shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts 196.
Total: 662 linhas.

Testes: tests/gradebook/audit-treatment/ (177 + 282 = 459), mais casos em tests/gradebook/http/postcommit-secondary-writers-v1.test.ts:5,18-20,71-83 e tests/admin-rate-limit-v1.test.ts:110-116.

Configuração: server/http/admin-rate-limit-v1.ts:56 e 154-158.
`````

**Problema**

Um endpoint autenticado de escrita segue publicado, com contrato, serviço SQL, limite de taxa e testes, sem nenhum consumidor. Ele aumenta a superfície de ataque e o custo de manutenção sem entregar função.

**Correção necessária (passo a passo, linha a linha)**

1) Apague os 4 arquivos de produção:
- server/gradebook/application/audit/import-diagnostic-treatment-v1.ts
- server/gradebook/http/import-diagnostic-treatment-routes-v1.ts
- functions/api/gradebook/audit-treatment.ts
- shared/gradebook-contracts/audit/import-diagnostic-treatment-v1.ts (é contrato: abra antes uma issue [BN][CONTRATO], conforme o AGENTS.md)

2) Em server/http/admin-rate-limit-v1.ts, remova a entrada da linha 56 e o ramo das linhas 154-158.

3) Testes:
- apague tests/gradebook/audit-treatment/ (2 arquivos);
- em postcommit-secondary-writers-v1.test.ts, remova o import da linha 5, o vi.mock das linhas 18-20 e o caso das linhas 71-83;
- em tests/admin-rate-limit-v1.test.ts, remova o caso das linhas 110-116.

4) NÃO remova nada disto:
- a tabela e as migrations 0006, 0007, 0008, 0011 e 0012;
- o DELETE em import-diagnostics-snapshot-v1.ts:186;
- as contagens em year-reset-v1.ts:52,116,234;
- current-gradebook-schema-v1.ts:44,64 e scripts/ci/gradebook-postgres-gate-v1.ts:73;
- a causa 'audit-treatment' usada no banco em server/student-identity/reconciliation/storage-v1.ts:146, server/student-portal/integration/year-reset/writer-v1.ts:21 e tests/student-portal/persistence/live-coverage-839.test.ts:25. Ela é um evento da função SQL, não a rota.

5) Docs: marque RELATIONAL_AUDIT_TREATMENT_V1.md como retirado e ajuste CONSUMER_MAP.md:63, CONTRACTS.md, ARCHITECTURE.md, README.md:63 e LIVE_COVERAGE_AND_OPERATIONS_839.md.

Validação:
- `git grep -n "diagnostic-treatment\|ImportDiagnosticTreatment" -- src server functions shared tests` deve ficar vazio;
- `git grep -n audit-treatment` deve listar só os pontos do item 4;
- rode npm run verify;
- depois do deploy, confira que a Auditoria continua abrindo e que uma importação limpa os achados.

**Ganho**

Cerca de 1.190 linhas a menos (662 de produção, ~490 de testes, 6 de configuração e ~40 de documentação). Some também um endpoint de escrita autenticado sem uso.

**Risco / cuidados da correção**

Baixo. Nenhuma tela chama a rota, e a decisão BN-DEC-046 já a declarou sem uso. Dados e histórico ficam preservados, porque a tabela e as migrations não são tocadas. Se no futuro quiserem de volta o reconhecimento e a anotação, o código pode ser recuperado pelo git.

<details><summary>Notas da verificação</summary>

Verificador: Medições confirmadas com wc -l: 304 + 106 + 56 + 196 = 662 de produção, e 177 + 282 = 459 de testes.

Nenhuma tela usa a rota. O grep de "audit-treatment\|diagnostic-treatment" em src, build e workers não encontra nada. DECISIONS.md:374 (BN-DEC-046) diz que "a rota e a tabela de tratamento (#674) ficam sem uso pela interface". No banco, o snapshot mostra importacao_diagnostico_tratamento com 0 linhas vivas (ins 1 / del 1).

Os únicos consumidores fora da própria rota são:
- server/http/admin-rate-limit-v1.ts:56 e 154-158;
- os testes postcommit-secondary-writers-v1.test.ts:5,18-20,71-83 e admin-rate-limit-v1.test.ts:110-116.

A causa 'audit-treatment' que aparece em storage-v1.ts:146, writer-v1.ts:21, live-coverage-839.test.ts:25 e na constraint do banco (docs/infra/supabase-current-baseline-v1/baseline.sql:1095,2009) é um evento de revisão do Portal, não a rota. Deve ficar, como a proposta diz.

Também ficam, porque são usados por funções vitais e não pela rota:
- a tabela e as migrations 0006 e 0008;
- o DELETE em import-diagnostics-snapshot-v1.ts:186;
- as contagens em year-reset-v1.ts:52,116,234;
- server/gradebook/recovery/current-gradebook-schema-v1.ts:44,64;
- scripts/ci/gradebook-postgres-gate-v1.ts:73.

A BN-DEC-046 diz "Sem alteração de contrato HTTP", então a retirada da rota precisa de uma issue [BN][CONTRATO], como a proposta já prevê.

Uma cautela: README.md:63 tem link para RELATIONAL_AUDIT_TREATMENT_V1.md, e final-1-documentation.test.ts:206-243 exige que os links resolvam. Por isso o documento deve ser marcado como retirado, não apagado.

</details>

---

### VOL-006 · MÉDIA · Motor próprio de fórmulas Excel (recálculo das células dos vínculos): recurso opcional, em teste e desligado por padrão

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts:1-1079`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/recalc/recalc-v1.ts#L1-L1079) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 4600 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V2 |
| Outros locais | [`server/gradebook/onedrive-sync/links/refresh-links-v1.ts:24-28`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/refresh-links-v1.ts#L24-L28),68-160,474-512,533-575<br>[`server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts:4`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts#L4),26-45,77-131,288-344<br>[`server/gradebook/onedrive-sync/links/link-rules-v1.ts:22`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/links/link-rules-v1.ts#L22),58-62,92-101,255-262<br>[`server/gradebook/onedrive-sync/sync-coordinator-v1.ts:504-536`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/sync-coordinator-v1.ts#L504-L536),699,755<br>[`workers/notas-onedrive-sync/index.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/notas-onedrive-sync/index.ts)<br>[`shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts:47`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts#L47)<br>[`src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx:80-81`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx#L80-L81),144<br>[`src/adm-preview/onedrive-sync-preview-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/onedrive-sync-preview-v1.ts)<br>[`tests/gradebook/onedrive-sync/recalc-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/onedrive-sync/recalc-v1.test.ts)<br>[`tests/gradebook/fixtures/recalc-excel-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/fixtures/recalc-excel-v1.ts)<br>[`docs/gradebook/NOTAS_ONEDRIVE_SYNC.md:174-224`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/NOTAS_ONEDRIVE_SYNC.md#L174-L224) |

**Evidência**

`````ts
Medido com wc -l, a pasta server/gradebook/onedrive-sync/links/recalc/ tem 3.217 linhas:
- recalc-v1.ts 1.079
- functions-v1.ts 796
- formula-tokens-v1.ts 392
- workbook-model-v1.ts 376
- evaluate-v1.ts 372
- values-v1.ts 202

Na documentação, docs/gradebook/NOTAS_ONEDRIVE_SYNC.md:174 diz "## Recálculo das células (19/11/2026, #1541) — em teste, começa desligado". A linha 224 diz "Remover: desligar no painel, reverter o PR desta entrega e publicar. A marca linkSettings.recalc e os campos por planilha que sobrarem no armazenamento são ignorados pelo código antigo. Nada fica no banco."

No código, o recálculo só roda quando foi ligado:
- link-rules-v1.ts:96-100: `return settings.recalc === true && ...`
- refresh-links-v1.ts:501-503: `const report = input.recalculate ? await recalculateCellsV1(...) : null;`

O grep mostra só 2 importadores da pasta: refresh-links-v1.ts:24-28 e run-link-refresh-v1.ts:4. A marca "recalcular ao abrir" (forceXlsb/XlsxRecalcOnOpenV1) fica em external-link-cache-v1.ts, fora do motor.

Testes ligados ao motor: recalc-v1.test.ts (494), fixtures/recalc-excel-v1.ts (439) e 12 referências em links-v1, notas-sync-worker-v1 e onedrive-sync-links-page-v1.

Commits do recurso: a570bdc, cdf68c7 (#1546), 5afc38f (#1547) e f48440c (#1548).
`````

**Problema**

O motor próprio de fórmulas Excel tem 3.217 linhas, mais ~370 de integração e ~930 de testes. Ele é opcional e começou desligado, mas é uma decisão formal do responsável (BN-DEC-048) em teste há 6 dias. Pode estar ligado em produção e, ligado, muda a sincronização OneDrive.

**Correção necessária (passo a passo, linha a linha)**

Só execute se o responsável decidir formalmente não adotar o recálculo, depois do teste iniciado em 19/11/2026. Se ele for adotado, mantenha tudo.

0) Pré-condições:
- o responsável clica em "Desligar recálculo" no painel (Banco de notas › Importação › OneDrive › Vínculos);
- registre em DECISIONS.md uma decisão nova que substitui a BN-DEC-048;
- abra uma issue [BN][CONTRATO] para a mudança no contrato onedrive-sync.

1) Apague a pasta server/gradebook/onedrive-sync/links/recalc/ inteira (6 arquivos, 3.217 linhas).

2) server/gradebook/onedrive-sync/links/refresh-links-v1.ts:
- remova o import das linhas 24-28 e o de readXlsbLinkCacheV1, se ficar sem uso;
- remova `recalc` e `pending` de RefreshOutcomeV1 (68-71) e o `recalc: null` das linhas 481 e 498;
- remova PendingLinkValuesV1, PENDING_LIMIT, pendingKeyV1, withPendingV1, PendingCellV1 e nextPendingV1 (73-160);
- remova as entradas `recalculate` e `pending` (474-477), as linhas 499-503, os campos das linhas 511-512, linkCopiesAfterV1 (515-531), pendingAfterWriteV1 (533-546) e recalculateCellsV1 (548-575);
- mantenha recalcOnOpenPartV1 (673-686) e as linhas 504-505, que tratam a marca "recalcular ao abrir" (forceXlsb/XlsxRecalcOnOpenV1).

3) server/gradebook/onedrive-sync/links/run-link-refresh-v1.ts:
- remova a linha 4, o `type PendingLinkValuesV1` da linha 9 e as linhas 26-45 (`recalculate`, `pending`, StoredPendingLinkValuesV1 e pendingForVersionV1);
- remova as linhas 77-131 (`recalc`/`pending` do resultado, LinkRecalcSummaryV1, os textos em português e recalcSummaryV1);
- remova as linhas 288, 297, 301, 317-319, 324-325, 344 e 346.

4) server/gradebook/onedrive-sync/links/link-rules-v1.ts: remova
- o import StoredPendingLinkValuesV1 (4);
- LinkSettingsV1.recalc (21-22);
- recalcCells, recalcSkipped, recalcNote e pendingLinks (57-62);
- pendingAfterV1 (65-73);
- UNFINISHED_CODES_V1 e recalculateOnThisTryV1 (89-101);
- as linhas 255-263.

5) server/gradebook/onedrive-sync/sync-coordinator-v1.ts: remova
- o import da linha 37;
- os casos 'links-recalc-on' e 'links-recalc-off' (504-505 e 531-536);
- as linhas 697-701 e as entradas `recalculate` e `pending` (712-713) da chamada refreshLinksV1;
- o evento das linhas 754-755;
- os campos recalc* do log notas-sync-links (766-768);
- o desvio das linhas 776-779 em acknowledgeLinkWrite. Mantenha o restante da função;
- as linhas 911 e 931-933 em linksStatus.

6) workers/notas-onedrive-sync/index.ts: remova pendingLinksInputV1 (392-401) e as linhas 415-416. A rota /vinculos deixa de aceitar `recalculate` e `pending`.

7) shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1.ts: remova as linhas 46-47, 120-123 e 128-129.

8) Interface:
- em src/features/gradebook/onedrive-sync/onedrive-sync-page-v1.tsx, remova as linhas 80-81, o ramo 144 de links-recalc-skipped, as linhas 696 e 713-715 e o quadro "Recalcular células" (804-823);
- em src/adm-preview/onedrive-sync-preview-v1.ts, remova as 7 ocorrências de recalc.

9) Testes:
- apague tests/gradebook/onedrive-sync/recalc-v1.test.ts e tests/gradebook/fixtures/recalc-excel-v1.ts;
- tire os casos de recálculo e de pendentes de links-v1.test.ts, notas-sync-worker-v1.test.ts e onedrive-sync-links-page-v1.test.tsx;
- a ocorrência em source-contract-v2.test.ts (recalculateFromAssessmentDefinitions) não tem relação: não mexa.

10) Documentação:
- em NOTAS_ONEDRIVE_SYNC.md, as linhas 174-224 viram uma nota curta de "retirado" com o SHA;
- atualize PROJECT_STATE.yaml só ao publicar.

Validação:
- `git grep -n "links/recalc\|recalculate\b\|pendingLinks\|links-recalc" -- server src shared workers` deve ficar vazio;
- rode npm run typecheck (inclui tsconfig.notas-onedrive-sync.json), npm run build:notas-onedrive-sync:bundle e npx vitest run tests/gradebook/onedrive-sync, depois npm run verify no head final;
- depois do deploy, confira no painel que os vínculos continuam sendo atualizados e que o Histórico não mostra erros.

**Ganho**

Cerca de 3,5 mil linhas de produção a menos (3.217 do motor + ~300 de integração), ~1,1 mil de testes e ~50 de documentação. Some a manutenção de paridade com o Excel e cai o uso de CPU e memória por invocação do Worker (o documento mede 2,1 a 5,3 s de CPU e 40 a 80 MB por planilha com recálculo).

**Risco / cuidados da correção**

Sem o recálculo, as planilhas dos professores cujas fórmulas dependem da Relação só passam a ter os resultados atualizados quando alguém abre e salva o arquivo no Excel. A leitura automática das notas espera esse salvamento. Hoje esse já é o comportamento, porque o recurso vem desligado. Por isso a decisão é do responsável, depois do teste iniciado em 19/11/2026. Os vínculos em si continuam sendo atualizados.

<details><summary>Notas da verificação</summary>

Verificador: Medições e usos confirmados:
- `wc -l` da pasta links/recalc/ dá 3.217 linhas: recalc-v1 1.079, functions-v1 796, formula-tokens-v1 392, workbook-model-v1 376, evaluate-v1 372 e values-v1 202.
- Fora dos testes, só 2 arquivos importam a pasta: refresh-links-v1.ts:28 e run-link-refresh-v1.ts:4.
- recalc-v1.test.ts tem 494 linhas. A fixture recalc-excel-v1.ts tem 439 e só esse teste a usa (grep).
- Os commits a570bdc, cdf68c7, 5afc38f e f48440c existem.
- A documentação diz o que a proposta cita: NOTAS_ONEDRIVE_SYNC.md:174 ("em teste, começa desligado") e :224 ("Remover: desligar no painel, reverter o PR").

Três ressalvas:

(1) Não é sobra técnica. É a decisão BN-DEC-048 (DECISIONS.md:397-411), pedida pelo próprio responsável em 19/11/2026 (#1541): "as notas devem chegar ao Ecossistema sem ninguém abrir a planilha". O teste começou há 6 dias.

(2) O liga/desliga fica no armazenamento do Durable Object (sync-coordinator-v1.ts:531-535, `linkSettings.recalc`). O repositório não mostra se está ligado em produção. Ligado, ele mexe na sincronização OneDrive (vital): acknowledgeLinkWrite (sync-coordinator-v1.ts:776-779) faz a leitura automática de notas reler a planilha recalculada. Remover sem desligar antes e sem uma decisão nova muda uma função vital. Por isso a remoção não é segura; é "avaliar".

(3) O roteiro estava incompleto. Faltavam:
- em refresh-links-v1.ts: as linhas 481 e 498 (`recalc: null`), linkCopiesAfterV1 (515-531, que só produz `after`) e o import de readXlsbLinkCacheV1;
- em link-rules-v1.ts: o import da linha 4, pendingAfterV1 (65-73), UNFINISHED_CODES_V1 (89-90) e a linha 263;
- em sync-coordinator-v1.ts: as linhas 37, 697-713, 754-755, 766-768, 911 e 931-933;
- em workers/notas-onedrive-sync/index.ts: as linhas 392-416 (pendingLinksInputV1 e a validação de `recalculate`);
- em onedrive-sync-page-v1.tsx: as linhas 696, 713-715 e 804-823;
- uma decisão nova em DECISIONS.md substituindo a BN-DEC-048.

</details>

---

### VOL-007 · MÉDIA · Telemetria de tempo da importação: painel 'Diagnóstico de tempo', relatório no navegador, observador SQL e cabeçalho X-Gradebook-Commit-Diagnostics

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/import-timing-report-v1.ts:1-413`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-timing-report-v1.ts#L1-L413) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 2000 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V2 |
| Outros locais | [`src/features/gradebook/import/import-timing-report-v1.ts:1-413`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-timing-report-v1.ts#L1-L413)<br>[`src/features/gradebook/import/import-panel.tsx:197-313`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-panel.tsx#L197-L313),838-842<br>[`src/features/gradebook/import/use-import-batch.ts:39-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/use-import-batch.ts#L39-L42),110-158,369-550,1306<br>[`src/features/gradebook/import/import-batch.ts:58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L58),96,332-334,434<br>[`src/features/gradebook/import/import-persistence-client-v9.ts:9-12`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-persistence-client-v9.ts#L9-L12),42-60,87,134,144<br>[`shared/gradebook-contracts/imports/import-commit-diagnostics-v1.ts:1-132`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/imports/import-commit-diagnostics-v1.ts#L1-L132)<br>[`functions/api/gradebook/import-persistence.ts:24-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/gradebook/import-persistence.ts#L24-L27),36-80,152-172,253-265<br>[`server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts:16-20`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/persistence/postgres/relational-import-write-buffer-v11.ts#L16-L20),149,184-217,356,488-508<br>[`server/gradebook/application/import/import-service.ts:16`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/import/import-service.ts#L16),162,165<br>[`server/gradebook/onedrive-sync/write-prepared-v1.ts:16-18`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/onedrive-sync/write-prepared-v1.ts#L16-L18),122-128<br>[`tests/gradebook/import/import-timing-copy-v1.test.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/import-timing-copy-v1.test.tsx)<br>[`tests/gradebook/import/import-commit-diagnostics-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/import-commit-diagnostics-v1.test.ts)<br>[`tests/gradebook/import/import-commit-diagnostics-http-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/import-commit-diagnostics-http-v1.test.ts)<br>[`tests/gradebook/import/import-performance-observer-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/import-performance-observer-v1.test.ts)<br>[`tests/gradebook/import/import-timing-report-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/import-timing-report-v1.test.ts) |

**Evidência**

`````ts
Arquivos medidos com wc -l:
- import-performance-observer-v1.ts 462;
- src/features/gradebook/import/import-timing-report-v1.ts 413;
- shared/gradebook-contracts/imports/import-commit-diagnostics-v1.ts 132.

Na tela, import-panel.tsx:216-313 (TimingDiagnostics) mostra a todo usuário "Diagnóstico de tempo" e "Tempos e contagens ficam somente em memória...", e a linha 838-842 o monta depois de cada lote.

No observador, as linhas 451-462 dizem: `/* Optional telemetry has no authority over academic persistence. */`.

O cabeçalho só existe para esse relatório:
- é gravado em functions/api/gradebook/import-persistence.ts:57-80;
- é lido em import-persistence-client-v9.ts:42-60;
- é consumido só por import-timing-report-v1.ts (grep).

O log `gradebook_import_performance` não tem consumidor no código. Só é citado em NOTAS_ONEDRIVE_SYNC.md:69 e PROJECT_STATE.yaml:380.

A instrumentação também está espalhada:
- use-import-batch.ts: 186 linhas com tempos; BatchObservationV1 em 110-158; appendTiming, beginTiming, timingSummary, getTimingReport e finishBatchTiming em 414-550;
- import-batch.ts (53), workbook-reader.ts (29), write-buffer (observer?. em 149, 184-185, 208, 217, 356, 488-497 e 506-508), import-service.ts:16,162,165 e write-prepared-v1.ts:16-18,122-128.

Testes só disso: import-performance-observer-v1 (313), import-commit-diagnostics-v1 (378), import-commit-diagnostics-http-v1 (279), import-timing-report-v1 (176) e import-timing-copy-v1 (395), somando 1.541 linhas.
`````

**Problema**

A telemetria de tempo da importação está espalhada pelo caminho vital de importação e tem um painel técnico visível. Mas ela ainda faz parte do roteiro operacional de falhas, a #1225 continua aberta e o observador do servidor sustenta o teste de regressão de desempenho e o log da importação automática do OneDrive.

**Correção necessária (passo a passo, linha a linha)**

Pré-condições:
- a #1225 encerrada e a validação real da importação concluída pelo responsável;
- aval dele para retirar "Diagnóstico de tempo / Copiar diagnóstico", que está no roteiro (IMPORT_PERFORMANCE_V11.md:169, IMPORT_AUDIT_551.md:102);
- uma issue [BN][CONTRATO].

FASE 1 (navegador e cabeçalho; o observador do servidor fica)

1) Apague src/features/gradebook/import/import-timing-report-v1.ts (413).

2) import-panel.tsx: remova o import da linha 12, importStatusText, copyStatusText e TimingDiagnostics (197-313) e o JSX das linhas 838-842.

3) use-import-batch.ts:
- remova os imports das linhas 15 e 39-42;
- em BatchObservationV1 (110-131) e batchObservation (133-160), remova startedAt, runKind, sheetJsWaitMs, recognitionCallMs, recognitionFinishedAtMs, firstPersistence*, maximumPrepared*, preparedRelations, preparedTeacherItems, activeYearLanes, maximumActiveYearLanes e confirmedRequests;
- MANTENHA generation, stop, outcome e processedItems. processedItems é a barra de progresso (844, 1067, 1114 e 1162);
- remova timingReport, timingStatus e timingRevision (369-378 e 407-408), appendTiming, beginTiming, timingSummary, getTimingReport e finishBatchTiming (414-550), retainPreparation e releaseRelation/TeacherPreparation (572-595), com as respectivas chamadas;
- remova todas as chamadas appendTiming e beginTiming (504-505, 606, 673, 729, 756, 850, 861-931 com onRequestTiming, 1226, 1271, 1284, 1306-1316, 1339, 1367, 1385 e 1426);
- remova timingRevision, timingReportSummary e getTimingReport do retorno (1475-1477).

4) import-batch.ts: remova WorkbookReadTimingV1 do import (24), ImportWorkbookFileTimingV1 (58-80), a opção onFileTiming (96), workbookTiming e emitFileTiming (330-347) e as chamadas nas linhas 369, 393, 418 e 434-477, preservando o fluxo de outcome e as mensagens ao usuário.

5) workbook-reader.ts: remova WorkbookReadTimingV1 (17-30), nowMs e elapsedMs (32-40, se ficarem sem uso) e o parâmetro onTiming com a coleta (87-151).

6) import-persistence-client-v9.ts: remova as linhas 9-19, commitDiagnosticsV9 e reportTimingV9 (40-68), o parâmetro onTiming (73) e as linhas 86-87, 97, 134 e 139-145.

7) shared/gradebook-contracts/imports/import-commit-diagnostics-v1.ts: mova para dentro de import-performance-observer-v1.ts IMPORT_COMMIT_DIAGNOSTICS_CATEGORIES_V1, emptyImportCommitAffectedRowsV1 e os tipos ImportCommitCategoryV1, ImportCommitActionV1 e ImportCommitDiagnosticsV1. Depois apague o contrato (cabeçalho, parse e serialize).

8) functions/api/gradebook/import-persistence.ts:
- remova o import 36-38 e withCommitDiagnostics (69-80);
- troque `withCommitDiagnostics(x, observation)` por `x` nas linhas 221 e 250;
- mantenha o observador e o emit (253-265). O log continua igual ao da importação do OneDrive.

9) Testes:
- apague import-timing-copy-v1.test.tsx (395), import-timing-report-v1.test.ts (176) e import-commit-diagnostics-http-v1.test.ts (279);
- reduza import-commit-diagnostics-v1.test.ts às asserções do observador (snapshot/commitDiagnostics usados no log);
- adapte bounded-import-queue.test.ts (54 referências a timing): troque getTimingReport por progresso, pedidos e estados observáveis;
- adapte synthetic-import-batch.test.ts, import-result-rows-v1.test.tsx e frequency-tab-continuity-v2.test.tsx;
- não mexa em relational-import-performance-v11.test.ts nem em fixtures/relational-import-idempotency-v11.ts.

10) Docs: atualize IMPORT_PERFORMANCE_V11.md:169 e 552 e IMPORT_AUDIT_551.md:102.

FASE 2 (opcional, só com nova decisão): retirar o observador do servidor exige um contador mínimo de SQL nos testes e mudanças em write-prepared-v1.ts:16-18,120-128, import-service.ts:16,162,165 e relational-import-write-buffer-v11.ts:16-20,149,184-217,342-356,485-508.

Validação:
- `git grep -n "Timing\|IMPORT_COMMIT_DIAGNOSTICS_HEADER" -- src shared functions` deve ficar vazio;
- rode npx vitest run tests/gradebook/import tests/gradebook/frequency-tab-continuity-v2.test.tsx e depois npm run verify;
- depois do deploy, o responsável faz uma importação manual real e confere a barra de progresso e o resultado.

**Ganho**

Cerca de 1.500 linhas de produção e ~1,4 mil de testes a menos (líquido, já descontada a reescrita). Some um painel técnico da tela de importação, o maior hook do Banco fica mais simples e as respostas deixam de carregar um cabeçalho extra.

**Risco / cuidados da correção**

A importação é vital. O corte em si é só de telemetria, mas mexe nos arquivos mais sensíveis (use-import-batch.ts e o buffer V11). Os testes do buffer e da fila dependem hoje dessa telemetria e precisam ser reescritos sem perder cobertura. Também se perde a ferramenta "Copiar diagnóstico" para investigar lentidão no futuro. Por isso a classificação é "avaliar".

<details><summary>Notas da verificação</summary>

Verificador: Medições confirmadas:
- import-performance-observer-v1.ts 462, import-timing-report-v1.ts 413 e import-commit-diagnostics-v1.ts 132;
- os 5 testes listados somam 1.541;
- o cabeçalho X-Gradebook-Commit-Diagnostics só é lido pelo relatório do navegador (grep), e o log gradebook_import_performance não tem consumidor no código.

O que a proposta afirma e não se sustenta:

(a) "#1225 já encerrada" é falso. IMPORT_PERFORMANCE_V11.md:291 diz "A #1225 permanece aberta". PROJECT_STATE.yaml:393-395 registra `optimization_ci_and_publication: pending-at-this-source-checkpoint-see-issue-1225` e `real_use_validation: pending-responsible-after-publication`.

(b) "Copiar diagnóstico" faz parte do roteiro de investigação de falhas: IMPORT_PERFORMANCE_V11.md:169 e IMPORT_AUDIT_551.md:102 ("correlacionar horário, versão publicada e diagnóstico de tempo com os logs").

(c) O observador do servidor também mede a importação automática do OneDrive (vital), em write-prepared-v1.ts:120-128. Ele é a base do teste de teto de SQL relational-import-performance-v11.test.ts:14,213-236 e da fixture relational-import-idempotency-v11.ts:4,130-160.

(d) O roteiro tem um risco concreto. Ele manda manter só generation, runOrdinal, stop e outcome em BatchObservationV1, mas `processedItems` alimenta a barra de progresso visível (use-import-batch.ts:844, 1067, 1114 e 1162).

(e) O roteiro está incompleto:
- use-import-batch.ts tem 77 ocorrências de timing, com chamadas appendTiming em 504-505, 606, 673, 729, 756, 850, 861-931, 1226, 1284, 1306-1316, 1339, 1367 e 1384-1426;
- em import-batch.ts os pontos reais são 24, 58-80, 96, 330-347, 369, 393, 418 e 434-477;
- em functions/api/gradebook/import-persistence.ts faltam as linhas 199, 221, 228 e 250;
- o observador importa do contrato (linhas 3-9). Apagar o contrato quebra o observador se ele for mantido.

Uma fase 1 só no navegador mantém o teste de SQL e o log do OneDrive sem reescrita.

</details>

---

### VOL-008 · MÉDIA · Camada de bootstrap busca do servidor uma lista estática de módulos que o cliente já recalcula

| Campo | Valor |
|---|---|
| Local | [`src/platform/platform-data-v2.ts:1-242`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/platform-data-v2.ts#L1-L242) |
| Categoria | simplificacao |
| Severidade | MÉDIA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 780 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V3 |
| Outros locais | [`server/platform/manifest.ts:23-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/manifest.ts#L23-L43)<br>[`server/platform/snapshot.ts:6-19`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/snapshot.ts#L6-L19)<br>[`functions/api/platform/bootstrap.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/api/platform/bootstrap.ts)<br>[`shared/platform-snapshot-v2.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/platform-snapshot-v2.ts)<br>[`src/App.tsx:328-343`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L328-L343)<br>[`src/App.tsx:600-650`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L600-L650)<br>[`src/main.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/main.tsx)<br>[`src/platform/pages.tsx:322-355`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/pages.tsx#L322-L355)<br>[`src/platform/search-model.ts:32`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/search-model.ts#L32)<br>[`server/http/admin-rate-limit-v1.ts:35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/http/admin-rate-limit-v1.ts#L35)<br>[`src/styles.css:157-166`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L157-L166)<br>[`tests/platform-data-v2.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-data-v2.test.ts)<br>[`tests/platform-data-resilience-v2.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-data-resilience-v2.test.ts)<br>[`tests/platform-snapshot.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-snapshot.test.ts)<br>[`tests/platform-snapshot-resilience-v2.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-snapshot-resilience-v2.test.ts) |

**Evidência**

`````ts
O servidor monta a lista:
- server/platform/manifest.ts:23-43 valida com zod uma lista literal de 3 módulos.
- server/platform/snapshot.ts:6-19 a filtra pelas capacidades.
- functions/api/platform/bootstrap.ts (37 linhas) expõe GET /api/platform/bootstrap.
- shared/platform-snapshot-v2.ts (29) revalida no cliente.

O cliente mantém uma camada inteira só para isso. src/platform/platform-data-v2.ts (242 linhas) faz prefetch, cache de 'early read' com TTL, comparação de conteúdo, store do 'checkedAt', timeout de 10 s e reload. Para isso existem LoadingWorkspace (src/platform/pages.tsx:322-355, com o texto 'O shell já está disponível enquanto o snapshot autorizado é preparado'), o bloco de erro 'Não foi possível carregar o Centro' (src/App.tsx:600-628) e o rodapé PlatformCheckedAtV2 (App.tsx:636, 646-650).

Mesmo assim, App.tsx:330-341 refaz os módulos no cliente: withStudentPortalModule e withNotesAccessV1 (src/platform/student-portal-module.ts:52-60, notes-module.ts:100-111) usam identity.capabilities vindas de /api/me. App.tsx:678 já barra quem não tem 'platform.snapshot.read' usando essas mesmas capacidades.

Testes dedicados à resiliência dessa ida e volta somam 388 linhas: platform-data-v2.test.ts 153, platform-data-resilience-v2.test.ts 85, platform-snapshot.test.ts 50, platform-snapshot-resilience-v2.test.ts 100. Há ainda partes de platform-no-clock-v1.test.tsx (92) e adm-shell-review-followups-v1.test.tsx (108).
`````

**Problema**

É uma camada que não se paga. Cada abertura do Centro faz uma requisição extra, com timeout e tela de erro própria, para obter uma constante que depende só das capacidades que o cliente já tem. Isso cria um ponto de falha adicional: /api/me pode estar ok e o Centro mesmo assim mostrar 'Não foi possível carregar o Centro'. Cria também duas fontes da lista de módulos (servidor e as funções with* do cliente) e muitos testes defendendo a resiliência de dados estáticos. A autorização real continua em cada API e não depende desse snapshot.

**Correção necessária (passo a passo, linha a linha)**

1) Mover a lista de server/platform/manifest.ts:23-43 para shared/platform-contract.ts como `CORE_MODULES_V1: readonly CoreModuleContract[]`, sem zod. Adaptar tests/platform-contract.test.ts:8 para validar a forma sem coreModuleSchema e tests/capabilities.test.ts:11,38-42 para importar a constante.
2) Criar src/platform/modules-for-capabilities-v1.ts com uma função pura `modulesForCapabilitiesV1(capabilities)`. Ela faz o filtro de snapshot.ts:14-16 e depois aplica withStudentPortalModule e withNotesAccessV1 (student-portal-module.ts:52-60, notes-module.ts:100-111).
3) Em src/App.tsx:
   - trocar usePlatformDataV2 e o useMemo das linhas 328-343 por `const modules = useMemo(() => modulesForCapabilitiesV1(identity.capabilities ?? []), [identity.capabilities])`
   - no efeito das linhas 421-428 (#1513), trocar `snapshot` por `modules` e retirar o `if (!snapshot) return`
   - na linha 540, passar `modules` ao PlatformSearch
   - na linha 582, remover a prop `loading` e, em src/platform/navigation.tsx:201-232, o ramo do Skeleton e os `!loading` das linhas 215-218
   - remover os ramos loading e error das linhas 600-628 e o rodapé PlatformCheckedAtV2 (636 e 646-650); renderizar PageContent direto
   - remover os imports das linhas 33 (só LoadingWorkspace; manter PageContent) e 41
   - manter a checagem de 'platform.snapshot.read' da linha 678
4) Remover prefetchPlatformDataV2 de src/main.tsx:4 e :8.
5) Fazer src/platform/search.tsx:113-122 e search-model.ts:31,49,68 receberem `modules: CoreModuleContract[]`. Remover PlatformSnapshotContract de shared/platform-contract.ts:61-67 se ficar sem uso.
6) Apagar:
   - src/platform/platform-data-v2.ts
   - server/platform/manifest.ts e server/platform/snapshot.ts
   - shared/platform-snapshot-v2.ts
   - functions/api/platform/bootstrap.ts
   - a entrada '/api/platform/bootstrap' em server/http/admin-rate-limit-v1.ts:35
7) Remover LoadingWorkspace (src/platform/pages.tsx:322-355) e o CSS .platform-loading-panel/.loading-orbit (src/styles.css:157-166).
8) Preview: remover a menção em src/adm-preview/main.tsx:235 e, em build/adm-preview-gradebook-v1.ts, o ssrLoadModule da linha 79 e o desvio da linha 256. Ou fazer isso junto com o índice 3.
9) Testes:
   - apagar tests/platform-data-v2.test.ts, platform-data-resilience-v2.test.ts, platform-snapshot.test.ts e platform-snapshot-resilience-v2.test.ts
   - em platform-no-clock-v1.test.tsx (linhas 7, 9, 19, 76) e adm-shell-review-followups-v1.test.tsx (linhas 3, 10, 41-66), retirar os casos do rodapé e do snapshot
   - production-release.test.ts:6-7,23-32: usar a constante de shared
   - platform-search.test.ts:2,33: passar a lista de módulos
   - wave-22-final-integration.test.ts:12,21: trocar o arquivo lido por shared/platform-contract.ts ou retirar a asserção
   - student-portal/frontend-integration/admin-worker.ts:4,81-90: tirar a rota do bootstrap e o import de manifest
   - student-portal/frontend-integration/admin-entry.test.tsx:19,291-293: usar modules
   - tirar o mock do bootstrap, o buildPlatformSnapshot e o mock de LoadingWorkspace em platform-settings-and-navigation-1287.test.tsx:7,73; platform-shell-isolation-v2.test.tsx:6,13,135,194; live-data/administrative-shell-839.test.tsx:7,16,96
   - criar um teste curto de modulesForCapabilitiesV1 cobrindo administrador, professor e área concedida
10) Validar com npm run typecheck, npx vitest run (suíte inteira, porque há testes que leem texto de arquivos) e npm run verify. Depois, abrir o Centro de verdade com administrador, professor e pessoa com áreas concedidas, conferindo áreas, busca e o redirecionamento #1513.

**Ganho**

Cerca de 800 linhas a menos (cerca de 420 de produção/CSS e 390 de testes), uma requisição e um estado de erro a menos na abertura do Centro, uma única fonte da lista de módulos e menos texto de interface não essencial.

**Risco / cuidados da correção**

Médio. Mexe no fluxo de entrada do shell, embora não na autenticação nem na autorização de APIs. É preciso garantir que nenhum perfil veja área a mais ou a menos; testar professor, administrador e área concedida. A capacidade 'platform.snapshot.read' continua sendo o portão do Centro.

<details><summary>Notas da verificação</summary>

Verificador: O diagnóstico está correto, mas o roteiro deixa de fora pontos que quebrariam typecheck, testes ou navegação.

O que confirmei:
1) A lista de módulos depende só das capacidades. /api/me (functions/[[path]].ts:371-381) e o bootstrap (functions/api/platform/bootstrap.ts:19-22) chamam capabilitiesForSession(session) sobre a mesma sessão. buildPlatformSnapshot (server/platform/snapshot.ts:14-16) só filtra a lista literal de manifest.ts:23-43.
2) O tratamento de 401/403 do bootstrap (platform-data-v2.ts:142-151) é redundante. usePlatformIdentityV1 já revalida /api/me em focus, online, pageshow e visibilitychange (platform-identity-v1.ts:111-129), trata 401 (linha 75) e tem temporizador de expiração (linha 142). A detecção de sessão vencida não se perde.
3) Contagens: platform-data-v2 242, manifest 43, snapshot 19, bootstrap 37, platform-snapshot-v2 29 (370 no total). Os 4 testes dedicados somam 388.
4) Nenhum workflow de deploy chama a rota (grep em .github vazio).
5) tests/admin-rate-limit-coverage-v1.test.ts:28-61 só exige que toda rota servida esteja na tabela, então dá para remover o arquivo da rota e a entrada em admin-rate-limit-v1.ts:35 juntos.

Pontos que o roteiro não cobre:
- App.tsx:582 passa `loading={loadState.status === 'loading'}` para ShellSidebarV3, que mostra um Skeleton em navigation.tsx:201-232.
- App.tsx:421-428: o redirecionamento de endereço não permitido (#1513) depende de `snapshot` e precisa passar a usar `modules`.
- App.tsx:540: PlatformSearch recebe snapshot.
- build/adm-preview-gradebook-v1.ts:79 faz ssrLoadModule('/server/platform/snapshot.ts').
- tests/gradebook/integration/wave-22-final-integration.test.ts:12 e :21 leem o texto de server/platform/snapshot.ts e dariam ENOENT.
- tests/student-portal/frontend-integration/admin-worker.ts:4 importa coreModules de manifest.
- admin-entry.test.tsx:19 e :291-293 usam PlatformSnapshotContract e buildSearchItems(snapshot).
- platform-shell-isolation-v2.test.tsx:6,13 e administrative-shell-839.test.tsx:7,16 importam buildPlatformSnapshot e mockam LoadingWorkspace.
- tests/platform-contract.test.ts:8 importa coreModuleSchema (zod).
- production-release.test.ts:6-7,23-32.
- platform-search.test.ts:2,33.
- shared/platform-contract.ts:61-67 (PlatformSnapshotContract).

Por que 'avaliar': a autorização das APIs não muda, mas a mudança altera a entrada do shell e as áreas e redirecionamentos de cada perfil.

</details>

---

### VOL-009 · MÉDIA · Testes de 'onda', checkpoint de documentação e tombstones (16 arquivos, 1.327 linhas) que fixam texto de docs e de código

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/integration/final-1-documentation.test.ts:1-243`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/final-1-documentation.test.ts#L1-L243) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 780 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V4 |
| Outros locais | [`tests/gradebook/integration/current-project-state-v1.test.ts:84-297`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/current-project-state-v1.test.ts#L84-L297)<br>[`tests/gradebook/integration/wave-16-final-integration.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-16-final-integration.test.ts)<br>[`tests/gradebook/integration/wave-17-final-integration.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-17-final-integration.test.ts)<br>[`tests/gradebook/integration/wave-19-final-integration.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-19-final-integration.test.ts)<br>[`tests/gradebook/integration/wave-22-final-integration.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-22-final-integration.test.ts)<br>[`tests/gradebook/integration/retired-d1-boundary-v1.test.ts:20-58`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/retired-d1-boundary-v1.test.ts#L20-L58)<br>[`tests/gradebook/postgres-cutover/storage-runtime-boundary-v1.test.ts:10-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-cutover/storage-runtime-boundary-v1.test.ts#L10-L27)<br>[`tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts)<br>[`tests/gradebook/contracts/contract-version-map-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/contracts/contract-version-map-v1.test.ts)<br>[`tests/gradebook/import/legacy-import-runtime-cleanup-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/legacy-import-runtime-cleanup-v1.test.ts) |

**Evidência**

`````ts
Linhas por arquivo:
- tests/gradebook/integration: wave-15 38, wave-16 79, wave-17 89, wave-18 28, wave-19 88, wave-22 46, final-1-documentation 243, current-project-state-v1 297, historical-memory-boundary-v1 35, retired-unmounted-frontends-666 68, retired-d1-boundary-v1 103.
- Outros: postgres-cutover/storage-runtime-boundary-v1 39, live-data/live-resilience-current-state-v1 44, contracts/contract-version-map-v1 41, import/legacy-import-runtime-cleanup-v1 47, audit-workspace-ui/retired-audit-workspace-v1 42.
Total 1.327 linhas. Nenhum deles executa código de produção (exceto retired-d1-boundary:80+): só leem arquivos com readFileSync e conferem trechos. Exemplos:
- wave-17:22-26 exige `shell.toContain("window.addEventListener('hashchange', onHashChange)")`.
- wave-22:29-44 confere flags antigas em docs/gradebook/history/pre-final-1/PROJECT_STATE.yaml ('current_wave: 24').
- final-1-documentation.test.ts:86-96 fixa os blob hashes de 4 arquivos de history/.
- retired-unmounted-frontends-666.test.ts:11-36 lista 19 caminhos que devem continuar inexistentes.
Invariantes reais misturados no meio, que precisam continuar testados:
(i) final-1-documentation.test.ts:181-204, que fixa o blob hash de .github/workflows/validate-pull-request.yml ('c575634f…') e o texto do AGENTS.md ('Não contorne checks');
(ii) storage-runtime-boundary-v1.test.ts:10-27 (wrangler com PROD_DB e sem d1_databases);
(iii) a regra de não guardar dados acadêmicos no navegador, hoje espalhada em wave-17/18/19/22 com listas fixas de arquivos (wave-18:16-26);
(iv) uma ponte por endpoint em functions/[[path]].ts (wave-16:12-31);
(v) no-store nos clientes acadêmicos (retired-audit-workspace-v1);
(vi) o verificador de imports por AST de retired-d1-boundary-v1.test.ts:20-58.
`````

**Problema**

Testes de texto ligados a ondas e checkpoints antigos travam refatorações. As proteções reais estão misturadas com eles e precisam ser movidas por completo, inclusive um teste comportamental.

**Correção necessária (passo a passo, linha a linha)**

1) Criar tests/repository-invariants-v1.test.ts (~250 linhas) com:
(a) final-1-documentation.test.ts:186-204 copiado literalmente: BN-DEC-023, as frases do AGENTS.md, _routes.json, needs/shard e o blob hash c575634f… do validate-pull-request.yml. As linhas 182-185 e 191 (section() do checkpoint 668) só entram enquanto o bloco existir.
(b) storage-runtime-boundary-v1.test.ts:10-27 literal, mais as asserções sobre STORAGE_RUNTIME_MAP.md (30, 34-35).
(c) Uma varredura recursiva de src/features/gradebook/** e src/platform/gradebook-*.tsx, mais os arquivos explícitos src/features/student-portal-admin/accounts/accounts-client-v2.ts e src/platform/pages.tsx, contra /localStorage|sessionStorage|indexedDB|caches\.open|serviceWorker/u e /retryDecision|retryEmit|autoRetry/u. Hoje há zero ocorrências nesses caminhos.
(d) As contagens de handlers em functions/[[path]].ts (wave-16:12-31), as asserções requireAuth/authorizeGradebookRuntimeV1/no-store por handler (wave-17:47-71), authorizeGradebookRuntimeV1(session, ['desempenho']) (wave-22:20), o guarda de importação de legacy-import-runtime-cleanup-v1.test.ts:34-42 (CURRENT_IMPORT_FILES existem; o catch-all não contém handlers aposentados) e retired-audit-workspace-v1.test.ts:20-41.
(e) retired-d1-boundary-v1.test.ts:1-102 inteiro: o verificador AST, o teste de sondagem 60-78 e o caso comportamental 80-102 das portas PostgreSQL. Só a linha 49 (README do arquivo morto) sai, e apenas se o item 4 for aplicado.
(f) Um verificador de links relativos para docs/**/*.md que exclua docs/gradebook/history/**.
2) Não reduzir current-project-state-v1.test.ts. Remover apenas o caso 269-284, e só quando o item 4 for aplicado.
3) Depois de mover, apagar wave-15/16/17/18/19/22, final-1-documentation, historical-memory-boundary, retired-unmounted-frontends-666, retired-d1-boundary, storage-runtime-boundary, live-resilience-current-state, contract-version-map (opcionalmente mover a asserção 'import-persistence-transport-v9.ts` | **CURRENT**'), legacy-import-runtime-cleanup e retired-audit-workspace.
4) Atualizar em LEGACY_RUNTIME_RETIREMENT_1079.md a menção a retired-d1-boundary-v1 para o novo arquivo.
5) Manter intactos wave-21 e os testes HTTP de aposentadoria (legacy-retirement-1079.test.ts, centers-retirement-v1.test.tsx).
6) Validar: npx vitest run tests/repository-invariants-v1.test.ts tests/gradebook tests/live-data. Fazer testes negativos locais: alterar 1 byte do validate-pull-request.yml, inserir localStorage num arquivo de src/features/gradebook e acrescentar um import de '../../Aprendizados/x'; cada um deve falhar. Por fim, npm run verify no head final.

**Ganho**

−~1.150 linhas líquidas (1.327 − ~180 novas) e 15 arquivos a menos. A proteção fica mais forte (cobre arquivos novos) e desbloqueia a limpeza de docs dos outros achados.

**Risco / cuidados da correção**

O guarda do gate de CI (hash do validate-pull-request.yml) e o texto do AGENTS.md precisam ser movidos, nunca apagados. A varredura genérica de armazenamento no navegador pode acusar usos legítimos de preferência visual: hoje src/App.tsx:103 usa localStorage para a coluna lateral recolhida, fora de src/features/gradebook. Por isso o escopo do glob deve ser só o Banco de Notas.

<details><summary>Notas da verificação</summary>

Verificador: As 1.327 linhas e os exemplos estão corretos (wave-17:22-26, wave-22:29-44, final-1:86-96 e 202-204). Mas o roteiro perde proteções que fazem parte do gate de CI:
(1) retired-d1-boundary-v1.test.ts:80-102 executa código de produção (createGradebookPostgresDatabaseFromSqlV1 e lazyGradebookDatabaseV1) e garante que a porta PostgreSQL do Banco não expõe prepare/exec/batch/execute. O passo 3 apaga o arquivo e o passo 1(e) só move o verificador das linhas 20-58.
(2) Em current-project-state-v1.test.ts, o caso 84-116 que o roteiro quer manter depende das constantes de candidatas que o mesmo roteiro descarta. A redução para ~40 linhas também apagaria 118-207 (evidência das migrations aplicadas: POSTFLIGHT_1114, POSTFLIGHT_0019) e 209-251, que obriga toda migration nova no Git a ser registrada como candidata ou aplicada.
(3) As listas fixas de armazenamento no navegador incluem arquivos fora de src/features/gradebook: accounts-client-v2.ts (wave-17:76, wave-19:51) e src/platform/pages.tsx (wave-22:13). Uma varredura recursiva só do Banco os perderia, assim como a regex anti-retry de escrita (wave-17:87).
(4) Faltam as asserções de auth server-side por handler (wave-17:58-63, requireAuth/authorizeGradebookRuntimeV1/no-store), a da capacidade 'desempenho' (wave-22:20) e a de que o catch-all não roteia importadores aposentados (legacy-import-runtime-cleanup-v1:34-42), ligada à regra do AGENTS.md de não substituir o importador V9. Há testes comportamentais de 401/403 para desempenho, conselho e workspace (relational-performance-v2.test.ts:486-490, relational-council-service-v3.test.ts:462-463, operational-workspace-http-v1.test.ts:73-85), mas as asserções de roteamento não têm equivalente.
(5) Um verificador genérico de links falharia hoje: há 2 links quebrados em docs/gradebook/history/pre-final-1/README-original.md, cópia histórica que não deve ser editada.
(6) O caso final-1:181-204 usa section('coordination'/'security') do bloco historical_checkpoint_668. Se o item 4 for aplicado, esse trecho quebra.
(7) LEGACY_RUNTIME_RETIREMENT_1079.md cita retired-d1-boundary-v1 como evidência.

</details>

---

### VOL-010 · MÉDIA · Montagem de banco de teste repetida à mão em 55 arquivos: 6.135 linhas antes do primeiro teste

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/admin/signals-1093.postgres.ts:55-88`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/signals-1093.postgres.ts#L55-L88) |
| Categoria | testes |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 1300 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V1 |
| Outros locais | [`tests/student-portal/admin/history-1091.postgres.ts:44-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/history-1091.postgres.ts#L44-L80)<br>[`tests/student-portal/runtime/reconciliation-reset.postgres.ts:1-123`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-reset.postgres.ts#L1-L123)<br>[`tests/student-portal/runtime/reconciliation-remove.postgres.ts:1-116`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-remove.postgres.ts#L1-L116)<br>[`tests/student-portal/runtime/reconciliation-core.postgres.ts:1-184`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-core.postgres.ts#L1-L184)<br>[`tests/student-portal/runtime/reconciliation-credentials.postgres.ts:1-267`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-credentials.postgres.ts#L1-L267)<br>[`tests/student-portal/runtime/reconciliation-pending.postgres.ts:1-258`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-pending.postgres.ts#L1-L258)<br>[`tests/student-portal/admin/photo-write-1119.postgres.ts:20-161`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/photo-write-1119.postgres.ts#L20-L161)<br>[`tests/student-portal/admin/photo-edit-guard-1119.postgres.ts:1-155`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/photo-edit-guard-1119.postgres.ts#L1-L155)<br>[`tests/student-portal/admin/rls-859.postgres.ts:52-136`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/rls-859.postgres.ts#L52-L136)<br>[`tests/student-portal/admin/bulk-v1.postgres.ts:1-150`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/bulk-v1.postgres.ts#L1-L150)<br>[`tests/student-portal/admin/admin-v1.test.ts:96-101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/admin-v1.test.ts#L96-L101)<br>[`tests/student-portal/year-reset/schema-fixture.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/year-reset/schema-fixture.ts) |

**Evidência**

`````ts
55 arquivos de teste com banco (35 .postgres.ts e 20 com PGlite) somam 6.135 linhas antes do primeiro it/describe (medido por arquivo). 53 aplicam migrations por conta própria com readFileSync('migrations/...') e 21 recriam papéis com CREATE ROLE.

Exemplos:
- signals-1093.postgres.ts:57-63 e history-1091.postgres.ts:44-50 têm o mesmo bloco `DO $$ ... CREATE ROLE student_portal_app/anon/authenticated/gradebook_app/service_role`, seguido do mesmo CREATE ROLE do dono, CREATE DATABASE, SET ROLE, ALTER DEFAULT PRIVILEGES e afterAll (DROP DATABASE/ROLE).
- reconciliation-reset.postgres.ts:1-123 e reconciliation-remove.postgres.ts:1-116 só diferem em cerca de 100 linhas em ~240. Os dois repetem a guarda da URL portal705_test, o CREATE DATABASE, applyCurrentGradebookSchemaV1 e o laço de migrations até a 0024 com tratamento especial da 0019 (reset:83-101).
- photo-write-1119.postgres.ts:20-30 e 116-161 repetem a guarda, os papéis em laço FOREACH e a teardown.
- Cabeçalhos maiores: photo-write-1119 com 161 linhas, photo-edit-guard-1119 com 155, bulk-v1.postgres com 150, rls-859 com 136.
`````

**Problema**

Cada teste de banco do Portal monta o mesmo ambiente do zero: guarda da URL, papéis Supabase, banco descartável, migrations escolhidas à mão e teardown. Isso multiplica linhas e obriga a editar dezenas de arquivos a cada migration nova.

**Correção necessária (passo a passo, linha a linha)**

1) Criar tests/student-portal/support/postgres-db-v1.ts (~120 linhas, fora dos globs '*.postgres.ts' e '*.test.ts'):
- guardTestDatabaseUrlV1(): devolve a URL validada (protocol postgres:, hostname 127.0.0.1, pathname /portal705_test, sem search/hash), como em signals-1093.postgres.ts:11-19 e reconciliation-reset.postgres.ts:12-20.
- ensureSupabaseRolesV1(cluster): o bloco DO $$ de signals-1093.postgres.ts:56-62 e history-1091.postgres.ts:45-50.
- createDisposableDatabaseV1(prefix, {ownerRole?: boolean, broadDefaultPrivileges?: boolean}): cria o papel dono e o banco, faz SET ROLE e devolve {owner, connect(role?), drop()}; drop() fecha os clientes e faz DROP DATABASE/ROLE. A opção broadDefaultPrivileges reproduz exatamente history-1091.postgres.ts:57-60 e signals-1093.postgres.ts:69-71 e é obrigatória nesses dois arquivos.
- applyMigrationsV1(exec, {files?: string[], studentPortalUpTo?: number, gradebookCurrent?: boolean, enableScopedBefore0019?: boolean}): substitui os laços readdirSync('migrations/student-portal') e as listas fixas (reconciliation-*.postgres.ts, student-identity-1114.postgres.ts, audit-entities-1102). Cada arquivo continua declarando a sua própria lista ou o seu teto. Não trocar listas históricas por 'todas as migrations', porque elas provam o caminho de upgrade.

2) Para os arquivos PGlite de tests/student-portal, criar createPortalPgliteV1({migrations, fixtures}) reaproveitando installResetSchemaFixtureV1 e afins de tests/student-portal/year-reset/schema-fixture.ts. Não usar schema-state-helper.ts, que só faz checagem.

3) Opcional: trocar a guarda duplicada de tests/student-portal/frontend-foundation/harness-v1.ts e tests/student-portal/load/harness-worker.ts por guardTestDatabaseUrlV1.

4) Migrar um arquivo por vez sem tocar em nenhum bloco it/describe nem nos nomes dos casos. Manter as listas de migrations e as ordens especiais, como a 0019 em reconciliation-reset.postgres.ts:75-78.

5) Nenhum vitest.*.config.ts muda.

6) Validação:
- antes e depois, `npx vitest run --reporter=json` (npm test) e `npm run test:student-portal-postgres` com PORTAL_TEST_DATABASE_URL=postgres://<usuario>@127.0.0.1:5432/portal705_test (o CI usa portal_test_admin);
- número de arquivos, casos e aprovados idêntico;
- `npm run typecheck`, porque tsconfig.server.json inclui tests;
- no PR, 'Portal native PostgreSQL and role isolation' (deploy-student-portal.yml) verde.

**Ganho**

Cerca de 40–50 linhas genéricas a menos em cada um dos 35 arquivos Postgres e 10–15 em cada um dos 20 de PGlite. Nova migration deixa de exigir edição em dezenas de testes, e um teste novo de banco passa a ter 5–10 linhas de preparação.

**Risco / cuidados da correção**

Só código de teste muda; nenhum caso é removido e nenhum gate de CI é desligado. O risco é um helper genérico apagar uma diferença intencional entre suítes (ordem de migration, privilégios propositalmente largos). Por isso a migração deve ser arquivo por arquivo, com contagem de casos igual antes e depois.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação foi confirmada no commit f0b1f6c.

**O que bate com a proposta**
- São 35 arquivos *.postgres.ts, todos em tests/student-portal: admin 21, runtime 9, smoke 2, e2e 1, frontend-foundation 1, frontend-integration 1.
- signals-1093.postgres.ts:55-88 e history-1091.postgres.ts:44-60 têm o mesmo bloco DO $$ CREATE ROLE, o CREATE ROLE do dono, CREATE DATABASE, SET ROLE e ALTER DEFAULT PRIVILEGES.
- reconciliation-reset.postgres.ts:12-20 repete a guarda portal705_test; nas linhas 75-78 a 0019 recebe tratamento especial antes de ser aplicada.
- Contagens wc -l: signals 192, history 178, reset 265, remove 193, photo-write 413, photo-edit-guard 378, bulk-v1.postgres 253, rls-859 279.
- As configs vitest.postgres de cada pasta usam include 'tests/student-portal/<pasta>/*.postgres.ts', sem recursão, e o vitest.config.ts usa 'tests/**/*.test.{ts,tsx}'. Um helper em tests/student-portal/support/ não vira teste e nenhuma config precisa mudar.
- O gate 'Student Portal runtime gates' (deploy-student-portal.yml:82-85) roda `npm run test:student-portal-postgres` e grava a proveniência que o deploy de produção exige (deploy-cloudflare-pages.yml:132-147). Por isso a mudança tem de passar por ele.

**Ajustes**
1. Contagens. Com detecção ampla de PGlite (import '@electric-sql/pglite' ou new PGlite) só em tests/student-portal, medi 61 arquivos e 6.716 linhas antes do primeiro it/describe. Desses, 48 mencionam migrations e 20 têm CREATE ROLE. A proposta diz 55 arquivos, 6.135 linhas e 21. A ordem de grandeza se mantém. No repositório inteiro são 101 arquivos com banco (66 com PGlite, incluindo tests/collector, tests/gradebook e tests/attendance), fora do escopo desta proposta.
2. A variação proposital está em history-1091.postgres.ts:57-60 (comentário 'Reproduce overly broad owner defaults'), não em 66-69. signals-1093.postgres.ts:69-71 aplica o mesmo GRANT largo sem comentário. Os dois provam que a migration revoga privilégios largos herdados, um teste de ACL de segurança que precisa continuar existindo.
3. tests/student-identity/schema-state-helper.ts só exporta assertStudentIdentitySchemaV1, uma checagem do catálogo depois da montagem. Não serve como helper de montagem, e a dúvida do passo 2 da proposta fica resolvida.
4. Há outras cópias da guarda em tests/student-portal/frontend-foundation/harness-v1.ts e tests/student-portal/load/harness-worker.ts.

</details>

---

### VOL-011 · MÉDIA · Gravador manual de ano de nascimento já aposentado continua vivo como fixture de teste (453 linhas) e sustenta ~1.300 linhas de testes e partes mortas do contrato

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/birth-year/legacy-birth-fixture-v1.ts:1-453`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/birth-year/legacy-birth-fixture-v1.ts#L1-L453) |
| Categoria | codigo-morto |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 1250 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V1 |
| Outros locais | [`tests/student-portal/birth-year/birth-year-service-v1.test.ts:1-412`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/birth-year/birth-year-service-v1.test.ts#L1-L412)<br>[`tests/student-portal/load/birth-budget-v1.test.ts:1-182`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/birth-budget-v1.test.ts#L1-L182)<br>[`tests/student-portal/admin/birth-fast-ack-v1.postgres.ts:1-212`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/birth-fast-ack-v1.postgres.ts#L1-L212)<br>[`tests/student-portal/runtime/migrations.postgres.ts:1521-1642`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L1521-L1642)<br>[`tests/student-portal/runtime/migrations.postgres.ts:1716-1720`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L1716-L1720)<br>[`tests/student-portal/auth/auth-service-v1.test.ts:118-136`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/auth/auth-service-v1.test.ts#L118-L136)<br>[`tests/student-portal/smoke/legacy-seed-fixture-v1.ts:1-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/smoke/legacy-seed-fixture-v1.ts#L1-L38)<br>[`shared/student-portal-contracts/admin-v1.ts:55-68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L55-L68)<br>[`shared/student-portal-contracts/admin-v1.ts:107-124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L107-L124)<br>[`shared/student-portal-contracts/admin-v1.ts:218-227`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L218-L227)<br>[`shared/student-portal-contracts/admin-v1.ts:416-426`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L416-L426)<br>[`shared/student-portal-contracts/admin-v1.ts:574`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L574)<br>[`server/student-portal/admin/api-v1.ts:360-362`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L360-L362)<br>[`tests/student-portal/admin/operation-limit-v1.test.ts:159`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/operation-limit-v1.test.ts#L159) |

**Evidência**

`````ts
A fixture declara na linha 1: "// Synthetic historical fixture only. Production has no manual birth writer." O servidor rejeita os comandos: server/student-portal/admin/api-v1.ts:360-362 responde invalid-request para 'birth-write' e 'birth-batch', e admin-v1.test.ts:553 já prova essa rejeição.

Mesmo assim o contrato compartilhado mantém (shared/student-portal-contracts/admin-v1.ts):
- birthWriteV1 (55-68);
- os comandos birth-write e birth-batch (107-124);
- a validação de lote no superRefine (218-227);
- savedBirthV1 (416-426, usado em 574).
Um Grep por savedBirth/includeSavedBirth só encontra o contrato, a fixture e birth-fast-ack-v1.postgres.ts.

Testes que só existem para esse gravador:
- birth-year/birth-year-service-v1.test.ts: 412 linhas;
- load/birth-budget-v1.test.ts: 182;
- admin/birth-fast-ack-v1.postgres.ts: 212 (4 de 5 casos testam o gravador);
- runtime/migrations.postgres.ts:1521-1642: describe 'historical owner fixture birth CAS and PIN invalidation'.

Usos só para criar o PIN de partida:
- auth/auth-service-v1.test.ts:8, 94 e 118-136;
- migrations.postgres.ts:1716;
- smoke/legacy-seed-fixture-v1.ts (38 linhas), chamado por smoke/composition.postgres.ts:223, frontend-integration/composition.postgres.ts:107 e e2e/quality.postgres.ts:72.
`````

**Problema**

Um gravador manual de ano de nascimento, aposentado em produção, continua vivo como fixture de teste (453 linhas). Ele sustenta suítes inteiras e partes do contrato do ADM que o servidor sempre recusa.

**Correção necessária (passo a passo, linha a linha)**

1) Criar tests/student-portal/support/seed-pin-v1.ts (~45 linhas): seedBirthPinV1(ownerSql, cryptoPort, accountId, {year: string|null, confirmation?: 'confirmed'|'unconfirmed-test'}). Usar uma conexão de papel dono ou superusuário, por causa do REVOKE em 0025:528. Numa transação:
- ler account.version e account.pin_version com FOR UPDATE;
- fazer upsert em student_portal.account_access_data(birth_year, confirmation, version+1);
- fazer upsert em password_credential(pin_verifier = null ou deriveVerifier(year), pin_version = account.pin_version+1);
- UPDATE student_portal.account SET version=version+1, pin_version=pin_version+1;
- UPDATE auth_challenge SET consumed_at=statement_timestamp() WHERE consumed_at IS NULL;
- opcional: inserir audit_event 'birth-changed', para manter o efeito no outbox que suítes posteriores possam contar.
É o comportamento de legacy-birth-fixture-v1.ts:404-450 sem recibos, lote ou CAS de API.

2) Trocar BirthYearServiceV1 por esse helper em:
- auth/auth-service-v1.test.ts:94 e 118-136. O caso 440-480 ('birth correction/clear rejects old proofs...') continua provando que a prova antiga é recusada, via pin_version (auth-service-v1.ts:382);
- runtime/migrations.postgres.ts:1716-1720 e 1766-1777 (fixture do describe 'native authentication locks') e 1884-1930. No caso concorrente de 1909-1916, manter Promise.all(login, seed clear);
- smoke/legacy-seed-fixture-v1.ts, mantendo a assinatura seedExistingBirthFixtureV1(sql, accountId) para não mexer em smoke/composition.postgres.ts:223, frontend-integration/composition.postgres.ts:107 e e2e/quality.postgres.ts:72. Atenção: o sql recebido precisa ter privilégio de escrita em account_access_data; verificar o papel em cada chamador.

3) Apagar:
- tests/student-portal/birth-year/legacy-birth-fixture-v1.ts;
- birth-year/birth-year-service-v1.test.ts;
- load/birth-budget-v1.test.ts;
- o describe de migrations.postgres.ts:1521-1642. Antes, confirmar que nenhum caso posterior depende do aluno 900022 ou de contagens da turma 900011; o grep só mostra 900011 em 1726 e 1963, sem contagem;
- em admin/birth-fast-ack-v1.postgres.ts, os casos 86, 148 e 188 e o import da linha 4. Manter 117 (recusa) e 161 (rollback do outbox), ou apagar 161 só porque security-outbox-1102.postgres.ts:123 cobre o mesmo.

4) Contrato. Abrir uma issue [CONTRATO] própria (AGENTS.md) e, nela:
- remover de shared/student-portal-contracts/admin-v1.ts birthWriteV1 (55-68), os comandos birth-write e birth-batch (107-124), o trecho birth-batch do superRefine (218-227), savedBirthV1 (416-426) e o campo savedBirth (574). Manter birthYearV1, usado na leitura birth-years (465-475);
- remover o case de api-v1.ts:360-362; o zod em 293-294 já devolve invalid-request;
- ajustar tests/student-portal/ui/birth-year/fixtures-v1.ts: retirar apply e os ramos birth-write/birth-batch (69-170) ou tipar por um tipo local;
- converter contracts-v1.test.ts:343-415 em asserções de recusa (safeParse(...).success === false);
- manter admin-v1.test.ts:553-582, smoke/composition.postgres.ts:203-221 e load/harness-scenarios-v1.ts:116-160, que continuam esperando 400 ou invalid-request;
- operation-limit-v1.test.ts:159 pode ficar.

5) Validação:
- npm run typecheck;
- npm test (auth-service-v1, admin-v1, contracts-v1, ui/accounts/record-birth-v1);
- npm run test:student-portal-postgres (runtime/migrations, smoke, frontend-integration, e2e, admin);
- conferir que todos os casos de PIN correto, PIN errado, troca de PIN invalidando desafio, senha e sessões preservadas e 'unconfirmed não ativa' continuam passando com os mesmos nomes.

**Ganho**

Elimina uma implementação paralela de regra de credencial que não existe em produção, reduz o contrato do ADM ao que o servidor aceita e tira o vínculo dos testes de autenticação com código morto.

**Risco / cuidados da correção**

Login com PIN é função vital. O comportamento de produção não muda (os comandos já são recusados), mas os testes de autenticação têm de continuar provando PIN, troca de PIN e preservação de senha e sessões; só muda a forma de criar o PIN de partida. A alteração no contrato compartilhado exige issue de contrato própria (AGENTS.md).

<details><summary>Notas da verificação</summary>

Verificador: O núcleo da proposta foi confirmado, mas o roteiro está incompleto: do jeito que está, quebraria typecheck e testes que são gate de deploy.

**Confirmado**
- legacy-birth-fixture-v1.ts:1 diz 'Production has no manual birth writer'.
- api-v1.ts:360-362 responde invalid-request para birth-write e birth-batch; admin-v1.test.ts:553-582 prova isso.
- A migration 0025:528 revoga INSERT/UPDATE/DELETE de account_access_data do papel student_portal_app.
- savedBirth e includeSavedBirth só aparecem no contrato, na fixture e em birth-fast-ack.
- Contagens wc -l: fixture 453, birth-year-service-v1.test 412, birth-budget-v1.test 182, birth-fast-ack 212, legacy-seed 38.
- Nada em src/ envia birth-write ou birth-batch.

**Lacunas e erros do roteiro**
1. migrations.postgres.ts também usa births.write em 1766-1777, dentro de fixture() do describe 'native authentication locks', e em 1884-1930, no caso 'birth correction wins over an outstanding proof...'. Os dois fazem parte do gate de deploy e não estão no roteiro, que só cita 1716-1720.
2. O helper proposto (só account_access_data + password_credential) não basta. A fixture também incrementa account.version e account.pin_version (fixture:413 e 428-433). A produção exige password_credential.pin_version = account.pin_version (qr-service-v1.ts:97; auth-service-v1.ts:382). Sem isso, qr-issue e o login com PIN falham.
3. O helper precisa rodar com o papel dono, por causa do REVOKE da 0025:528.
4. Em birth-fast-ack, só os casos 86, 148 e 188 usam BirthYearServiceV1. O caso 161 ('rolls the durable notification back') testa o trigger de outbox da migration sem a fixture; a mesma prova existe em security-outbox-1102.postgres.ts:123. O caso 117 testa a recusa em produção.
5. Remover birthWriteV1 e os dois comandos do contrato quebra:
- o typecheck de tests/student-portal/ui/birth-year/fixtures-v1.ts:69, 99 e 119 (Extract<AdminCommandV1,{operation:'birth-write'}>), usado por ui/accounts/record-birth-v1.test.tsx;
- os casos de parse aceito em tests/student-portal/contracts/contracts-v1.test.ts:343-415.
6. smoke/composition.postgres.ts:207 (espera 400) e load/harness-scenarios-v1.ts:116 e 149-160 (esperam invalid-request) continuam válidos: api-v1.ts:293-294 devolve invalid-request quando o zod recusa. Precisam constar na validação.
7. operation-limit-v1.test.ts:159 não precisa mudar, porque adminCommandOperationV1 recebe string (composition/admin-rate-limit-v1.ts:54).

Login com PIN é função vital. A produção não muda, mas a troca da forma de semear o PIN em testes de autenticação que são gate exige cuidado.

</details>

---

### VOL-012 · MÉDIA · worker-configuration.d.ts carrega 15 mil linhas de tipos do runtime já fornecidos por @cloudflare/workers-types

| Campo | Valor |
|---|---|
| Local | [`worker-configuration.d.ts:30-15092`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/worker-configuration.d.ts#L30-L15092) |
| Categoria | desnecessario |
| Severidade | MÉDIA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 15062 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V3 |
| Outros locais | [`tsconfig.server.json:14`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tsconfig.server.json#L14)<br>[`tsconfig.server.json:29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tsconfig.server.json#L29)<br>[`tsconfig.notas-onedrive-sync.json:3`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tsconfig.notas-onedrive-sync.json#L3)<br>[`tsconfig.notas-onedrive-sync.json:6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tsconfig.notas-onedrive-sync.json#L6)<br>[`package.json:52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L52)<br>.prettierignore:3<br>[`eslint.config.js:11`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/eslint.config.js#L11) |

**Evidência**

`````ts
wc -l worker-configuration.d.ts = 15.092.
- Linha 2: 'Generated by Wrangler by running `wrangler types --include-runtime=false node_modules/.cache/adm-env-705.d.ts`'.
- Linha 30: '// Existing ADM runtime declarations retained; the Portal has separate runtime types.'
- Da linha 31 ('// Begin runtime types') até 15092 vêm 15.062 linhas de declarações globais: Agent Memory na 3668, AI Search na 3891 e seguintes, Hyperdrive na 12638, PagesFunction na 13139 e 7 `declare module` como 'cloudflare:workers' na 13548.
- Esses tipos já estão no node_modules/@cloudflare/workers-types/index.d.ts (18.589 linhas; Hyperdrive na 15445, PagesFunction na 16087), versão 5.20261102.1, declarada em package.json:52 e carregada por tsconfig.server.json:14 e tsconfig.notas-onedrive-sync.json:6 (`types: ['@cloudflare/workers-types', ...]`).
- O arquivo já está ignorado em .prettierignore:3 e eslint.config.js:11. Nenhum teste o lê; o grep por 'worker-configuration' só acha tsconfig.server.json:29, tsconfig.notas-onedrive-sync.json:3 e docs/student-portal/ISSUE_MAP.md.
`````

**Problema**

Dois conjuntos de tipos globais do Workers são carregados ao mesmo tempo: o pacote fixado no package.json e uma cópia congelada embutida no .d.ts. A cópia é 14% de todo o escopo, polui contagens e diffs a cada regeneração, e pode divergir silenciosamente da versão do pacote. O skipLibCheck esconde conflitos entre as duas. A linha 2 já registra a intenção original de gerar SEM runtime (--include-runtime=false).

**Correção necessária (passo a passo, linha a linha)**

1) Manter só o bloco de Env (linhas 1–29: cabeçalho, __BaseEnv_Env, namespace Cloudflare, Env, StringifyValues e NodeJS.ProcessEnv) e apagar as linhas 30–15092.
   Alternativa equivalente: regenerar com `npx wrangler types --include-runtime=false` a partir do mesmo arquivo de env citado na linha 2, sem colar o bloco de runtime.
2) Não mexer em tsconfig.server.json:14/29 nem em tsconfig.notas-onedrive-sync.json:3/6. Eles continuam incluindo o arquivo e já declaram @cloudflare/workers-types.
3) Manter as entradas em .prettierignore:3 e eslint.config.js:11, porque o arquivo continua gerado.
4) Rodar `npm run typecheck` (os 6 projetos tsc -b). Se algum uso depender de API mais nova que workers-types 5.20261102.1, atualizar a devDependency no package.json e no lock em vez de vendorizar tipos.
5) Rodar `npm run verify` e o CI completo (validate-pull-request.yml). O .d.ts não entra em bundle, então não há efeito em runtime.
6) Opcional: registrar no docs/student-portal/ISSUE_MAP.md que o arquivo contém só o Env.

**Ganho**

−15.062 linhas versionadas (14% do escopo), uma única fonte dos tipos do runtime com versão fixada, diffs de regeneração pequenos e typecheck mais rápido.

**Risco / cuidados da correção**

Baixo. Só afeta checagem de tipos; um tipo ausente no pacote aparece no typecheck e se resolve atualizando @cloudflare/workers-types. Nada muda no bundle publicado.

<details><summary>Notas da verificação</summary>

Verificador: Verifiquei a proposta e ela se sustenta. Fiz um experimento só de leitura no repositório (commit f0b1f6c).

O que confirmei no arquivo:
- wc -l worker-configuration.d.ts = 15.092.
- A linha 2 registra `wrangler types --include-runtime=false`.
- As linhas 1–29 contêm todo o Env: __BaseEnv_Env (3–18), namespace Cloudflare (19–21), Env (22), StringifyValues (23–25) e NodeJS.ProcessEnv (26–28).
- A linha 30 é o comentário 'Existing ADM runtime declarations retained' e a 31 abre '// Begin runtime types'.
- package.json:52 fixa @cloudflare/workers-types 5.20261102.1; o index.d.ts do pacote tem 18.589 linhas.
- tsconfig.server.json:14 e tsconfig.notas-onedrive-sync.json:6 já declaram esse pacote em `types`.

Teste de compilação (no scratchpad, nada alterado no repositório):
- Copiei só as linhas 1–29 para o scratchpad.
- Criei tsconfigs no scratchpad que estendem tsconfig.server.json e tsconfig.notas-onedrive-sync.json, com o mesmo `include` do repositório, mas apontando para o .d.ts truncado e com incremental desligado.
- `tsc -p` nos dois terminou com exit 0 e nenhum erro. O projeto server inclui build, functions, server, shared, scripts e tests.
- tsconfig.student-portal.json e tsconfig.public-demo.json não incluem o arquivo e já compilam só com @cloudflare/workers-types. Isso mostra que o padrão funciona.

Outras dependências que procurei e não existem:
- eslint.config.js não faz lint tipado (não há parserOptions.project) e ignora o arquivo na linha 11.
- Nenhum script ou workflow regenera ou compara o arquivo: grep por 'wrangler types' em package.json, scripts e .github volta vazio.
- Um .d.ts não entra em bundle. Login, notas e deploy não são afetados.

Correção da conta: as linhas 30–15092 somam 15.063. São 15.062 se o comentário da linha 30 for mantido.

</details>

---

### VOL-013 · BAIXA · Memória histórica: docs/gradebook/history (exceto DECISIONS), Aprendizados/ e bloco historical_checkpoint_668 do PROJECT_STATE

| Campo | Valor |
|---|---|
| Local | [`docs/gradebook/history/pre-final-1/CONTRACTS.md:1-498`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/history/pre-final-1/CONTRACTS.md#L1-L498) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 2270 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V4 |
| Outros locais | [`docs/gradebook/history/pre-final-1/`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/history/pre-final-1)<br>[`Aprendizados/`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d/Aprendizados)<br>[`docs/gradebook/PROJECT_STATE.yaml:102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/PROJECT_STATE.yaml#L102),127-379<br>[`AGENTS.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/AGENTS.md) (seção Precedência de decisões)<br>[`docs/gradebook/DECISIONS.md:7`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/DECISIONS.md#L7)<br>[`tests/gradebook/integration/final-1-documentation.test.ts:13`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/final-1-documentation.test.ts#L13),86-96<br>[`tests/gradebook/integration/historical-memory-boundary-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/historical-memory-boundary-v1.test.ts)<br>[`tests/gradebook/import/legacy-import-runtime-cleanup-v1.test.ts:28-46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/legacy-import-runtime-cleanup-v1.test.ts#L28-L46) |

**Evidência**

`````md
docs/gradebook/history/pre-final-1 soma 1.863 linhas; sem DECISIONS.md (315), sobram 1.548 (CONTRACTS 498, ARCHITECTURE 251, PROJECT_STATE 201, PRODUCTION_READINESS 135, ROADMAP 117, ACADEMIC_CONTEXT 117, ISSUE_MAP 96, COMECE_AQUI 66, README-original 58, README 9). history/pre-final-1/README.md descreve: 'Cópias integrais dos blobs de main@0a05606…'. Aprendizados/ tem 480 linhas em 8 arquivos. docs/gradebook/PROJECT_STATE.yaml:127-379 traz '# Immutable context of the older #668 snapshot follows; these keys are historical' (251 linhas). Quem prende esse material:
- AGENTS.md, seção 'Precedência de decisões' ('`Aprendizados/` e `docs/gradebook/history/` são memória').
- docs/gradebook/DECISIONS.md:7, que aponta history/pre-final-1/DECISIONS.md (BN-DEC-001–021, ainda válidas).
- final-1-documentation.test.ts:13 e :86-96 (separa o YAML no checkpoint e fixa os blob hashes).
- wave-19:11-13 e wave-22:29-44.
- historical-memory-boundary-v1.test.ts:22-33 e legacy-import-runtime-cleanup-v1.test.ts:28-46 (exigem os README de Aprendizados).
- retired-d1-boundary-v1.test.ts:8,48.
- current-project-state-v1.test.ts:269-285.
`````

**Problema**

Cópias integrais de documentos antigos, já preservadas no Git, são citadas por AGENTS.md, por vários documentos vivos e por testes. A remoção exige autorização e atualização de todas essas referências.

**Correção necessária (passo a passo, linha a linha)**

Exige autorização expressa do responsável, porque AGENTS.md muda.
1) Manter as decisões BN-DEC-001–021: deixar history/pre-final-1/DECISIONS.md ou movê-lo sem alterar bytes para docs/gradebook/DECISIONS_001-021.md. No segundo caso, ajustar DECISIONS.md:7 e o caminho do hash em final-1-documentation.test.ts:91-94 (o blob 32c4b512… continua igual).
2) Apagar os outros 10 arquivos de history/pre-final-1 e todo o Aprendizados/ (8 arquivos), registrando na issue os SHAs 0a05606aa790…, 558e6bbbbe8e e f0b1f6c5….
3) PROJECT_STATE.yaml: remover as linhas 127-379 (comentário e historical_checkpoint_668, incluindo 333-335) e a chave da linha 102. Colocar no lugar uma linha com o permalink do arquivo no SHA atual.
4) AGENTS.md, seção 'Precedência de decisões': trocar a menção aos diretórios pelo SHA ou permalink.
5) Atualizar para permalink, ou remover a frase, em: README.md da raiz :47; eslint.config.js:12 e .prettierignore:6 (as entradas podem sair); docs/gradebook/README.md:21,86; COMECE_AQUI.md:11; ACADEMIC_CONTEXT.md:21; PRODUCTION_READINESS.md:67; CONTRACTS.md:82; ROADMAP.md:43; ARCHITECTURE.md:63; CONTRACT_VERSION_MAP.md:18,30,109,110 (se a frase da :18 mudar, ajustar contract-version-map-v1.test.ts:38-40); CONSUMER_MAP.md:22,25; STORAGE_RUNTIME_MAP.md:26,62,63,80; TEST_MATRIX.md:36,38; LEGACY_RUNTIME_RETIREMENT_1079.md:36,44; REPORTS_RETIREMENT_20261010.md:23. Não editar DECISIONS.md:267 (BN-DEC-041); registrar na issue que o caminho citado ali passa a existir só no histórico.
6) Testes, se o item 3 não tiver sido aplicado antes:
- final-1-documentation.test.ts: linhas 9-28 (split/section), os casos 47-180 que usam section(), 182-185 e 191, e o caso 86-96 (blob hashes de history);
- wave-19: linhas 12-13, 63-64 e 67-86;
- wave-22: linhas 29-44;
- historical-memory-boundary-v1.test.ts: linhas 22-34;
- legacy-import-runtime-cleanup-v1.test.ts: linhas 28-32 e 44-46;
- retired-d1-boundary-v1.test.ts: linhas 9 e 49 (manter o verificador AST, que continua proibindo imports de Aprendizados/);
- current-project-state-v1.test.ts: linhas 269-284.
7) Validar: buscar 'Aprendizados', 'history/pre-final-1' e 'historical_checkpoint_668' (devem restar só permalinks e DECISIONS.md:267); rodar npx vitest run tests/gradebook e npm run verify.

**Ganho**

−2.279 linhas (1.548 de history + 480 de Aprendizados + 251 do checkpoint) e uma única versão de cada documento vivo.

**Risco / cuidados da correção**

Envolve AGENTS.md e PROJECT_STATE.yaml, que são arquivos de autoridade, por isso precisa de decisão expressa. Não apagar as decisões BN-DEC-001–021. Agentes que consultavam Aprendizados/ como lição aprendida passam a buscar no histórico Git.

<details><summary>Notas da verificação</summary>

Verificador: As contagens estão certas: history/pre-final-1 soma 1.863 linhas, ou 1.548 sem o DECISIONS.md de 315; Aprendizados/ tem 8 arquivos e 480 linhas; o bloco do checkpoint vai das linhas 127 a 379 (253 linhas, porque a próxima chave começa na 380), mais a linha 102. O Aprendizados/README.md diz que o código já saiu da árvore e indica o commit 558e6bbbbe8e, e o history/README cita main@0a05606. Ou seja, o Git preserva tudo. Não é função vital de runtime. O roteiro, porém, omite muitas referências: README.md da raiz :47; eslint.config.js:12; .prettierignore:6; ACADEMIC_CONTEXT.md:21; COMECE_AQUI.md:11; PRODUCTION_READINESS.md:67; CONTRACTS.md:82; README.md do Banco :21 e :86; ROADMAP.md:43; ARCHITECTURE.md:63; CONTRACT_VERSION_MAP.md:18,30,109,110, cujo texto da linha 18 é exigido por contract-version-map-v1.test.ts:38-40; CONSUMER_MAP.md:22,25; STORAGE_RUNTIME_MAP.md:26,62,63,80; TEST_MATRIX.md:36,38; LEGACY_RUNTIME_RETIREMENT_1079.md:36,44; REPORTS_RETIREMENT_20261010.md:23; DECISIONS.md:267, o texto da BN-DEC-041, que indica Aprendizados/RUNTIME-D1-RETIRADO-1079 como destino do arquivo e não pode ser editado; e PROJECT_STATE.yaml:333-335, dentro do bloco. Nos testes, além dos citados: wave-19:12-13,63-64,67-86 e final-1:13, que faz split(...)[1]! e quebra a carga do arquivo inteiro se o bloco sumir. A dependência de AGENTS.md exige autorização do responsável, como o próprio item reconhece.

</details>

---

### VOL-014 · BAIXA · Evidência JSON e ensaio sintético da reconciliação do ledger Supabase (3,1 mil linhas)

| Campo | Valor |
|---|---|
| Local | [`docs/infra/supabase-reconciliation/migration-map.json:1-1403`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/migration-map.json#L1-L1403) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 3117 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V4 |
| Outros locais | [`docs/infra/supabase-reconciliation/review-evidence.json`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/review-evidence.json)<br>[`docs/infra/supabase-reconciliation/VALIDATION.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/VALIDATION.md)<br>[`docs/infra/supabase-reconciliation/SYNTHETIC_TRIAL.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/SYNTHETIC_TRIAL.md)<br>[`docs/infra/supabase-reconciliation/REPORT.md:37-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/REPORT.md#L37-L38),96<br>[`docs/infra/supabase-reconciliation/APPROVAL_PLAN.md:26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/infra/supabase-reconciliation/APPROVAL_PLAN.md#L26)<br>[`scripts/ci/supabase-reconciliation-trial/run.mjs`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/supabase-reconciliation-trial/run.mjs)<br>[`.github/workflows/supabase-reconciliation-trial.yml`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/supabase-reconciliation-trial.yml) |

**Evidência**

`````json
migration-map.json 1.403, review-evidence.json 1.356, VALIDATION.md 66, SYNTHETIC_TRIAL.md 11 (total 2.836). scripts/ci/supabase-reconciliation-trial/run.mjs 217 + candidate.sql 7. .github/workflows/supabase-reconciliation-trial.yml 57, filtrado pelos próprios caminhos (linhas 7–8). run.mjs:1 diz 'Synthetic CI experiment only; not a production migration runner'; candidate.sql:1 diz '-- Synthetic fixture only. Never a production migration.' Links para os JSON aparecem apenas em REPORT.md:37-38,96 e VALIDATION.md:20, e APPROVAL_PLAN.md:26 aponta para VALIDATION.md. Fora de docs/infra/supabase-* não há nenhuma referência (busca por 'supabase-reconciliation' vazia em tests, src, server, migrations, AGENTS.md, README.md). REPORT.md:1-12 registra a revisão de 11/10/2026: 54 pares, 43 fontes candidatas e 11 lacunas, e diz que 'Não autoriza merge, alteração de banco/ledger'.
`````

**Problema**

A evidência JSON e o ensaio sintético de uma revisão pontual (PR #1273) não são lidos por código. Porém o APPROVAL_PLAN.md mantido usa os fingerprints do mapa em seu pré e pós-flight.

**Correção necessária (passo a passo, linha a linha)**

1) Manter REPORT.md e APPROVAL_PLAN.md (opcionalmente condensados numa seção de migrations/README.md).
2) Apagar docs/infra/supabase-reconciliation/migration-map.json, review-evidence.json, VALIDATION.md e SYNTHETIC_TRIAL.md, scripts/ci/supabase-reconciliation-trial/ (run.mjs, candidate.sql) e .github/workflows/supabase-reconciliation-trial.yml.
3) Trocar por permalinks fixados em f0b1f6c55224595d80b9ff2590a7336d7f80581d:
- REPORT.md:37 (migration-map.json), :38 (review-evidence.json) e :96 (VALIDATION.md);
- APPROVAL_PLAN.md:26 (VALIDATION.md);
- APPROVAL_PLAN.md:10 ('por versão no mapa') e os passos 3 e 8 do mesmo arquivo: acrescentar o permalink de migration-map.json como fonte explícita dos fingerprints usados no pré e pós-flight.
4) Conferir somente por leitura que o check do workflow não é obrigatório na main, sem alterar rulesets.
5) Validar: as buscas por 'migration-map.json', 'review-evidence.json', 'VALIDATION.md', 'SYNTHETIC_TRIAL' e 'supabase-reconciliation-trial' devem retornar só permalinks; rodar bash infra/validation/run-actionlint.sh, npm run format:check e npm run verify.

**Ganho**

−3.117 linhas (2.836 docs + 224 script + 57 workflow), um workflow a menos e docs/infra quase só com Markdown operacional.

**Risco / cuidados da correção**

Os JSON guardam por versão os digests SHA-256 das 54 entradas do ledger de migrations da produção. Se o responsável quiser consultá-los localmente antes de uma futura mudança de ledger (o APPROVAL_PLAN exige autorização separada), terá de buscá-los pelo permalink. Não afeta migrations aplicadas, deploy nem runtime. Classificado como 'avaliar' porque toca a memória de proveniência das migrations da produção.

<details><summary>Notas da verificação</summary>

Verificador: As contagens batem: 1.403 + 1.356 + 66 + 11 = 2.836 linhas de docs, mais 217 de run.mjs, 7 de candidate.sql e 57 do workflow, total 3.117. O workflow só dispara nos próprios caminhos (yml:7-8). run.mjs:1 diz 'Synthetic CI experiment only' e candidate.sql:1 diz 'Synthetic fixture only'. Fora de docs/infra/supabase-reconciliation não há referência em tests, src, server, migrations, AGENTS.md ou README.md. O roteiro, porém, está incompleto. O APPROVAL_PLAN.md, que é mantido e define o caminho seguro para aplicar migrations novas em produção, depende dos digests guardados em migration-map.json: a linha 10 diz 'As evidências faltantes e alternativas de encerramento estão por versão no mapa' (sem link), o passo 3 manda 'conferir os pares version/name e os fingerprints disponíveis dos registros históricos' e o passo 8 exige que 'os 54 pares e fingerprints anteriores permanecem iguais'. Sem um ponteiro explícito para o permalink, esse pré e pós-flight perde a fonte dos hashes. Isso não afeta migrations já aplicadas nem o runtime. Mantenho 'avaliar' porque toca a proveniência das migrations da produção.

</details>

---

### VOL-015 · BAIXA · Codemods pontuais do Sonar e script local de uma issue antiga continuam versionados

| Campo | Valor |
|---|---|
| Local | [`scripts/sonar/`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 868 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V3 |
| Outros locais | [`scripts/sonar/ternary-to-if.mjs`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/ternary-to-if.mjs)<br>[`scripts/sonar/css-merge-duplicates.py`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/css-merge-duplicates.py)<br>[`scripts/sonar/css-disjoint-adm-v1.json`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/sonar/css-disjoint-adm-v1.json)<br>[`scripts/student-identity/run-local-postgres-v1.ps1`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/student-identity/run-local-postgres-v1.ps1)<br>[`docs/sonar-limpeza.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/sonar-limpeza.md)<br>[`.sonarcloud.properties:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.sonarcloud.properties#L8) |

**Evidência**

`````
scripts/sonar soma 755 linhas em 7 arquivos:
- css-merge-duplicates.py 270
- ternary-to-if.mjs 158
- css-static-disjoint.py 134
- native-roles.mjs 127
- readonly-props.mjs 49
- repo_files.py 16
- css-disjoint-adm-v1.json, 77.084 bytes numa linha só

docs/sonar-limpeza.md (linhas 37, 60, 62, 66, 71) registra esses arquivos como ferramentas das etapas já concluídas ([x]) de outubro/2026. Não há referência em package.json, .github/workflows ou tests (grep 'scripts/sonar' só acha o doc).

scripts/student-identity/run-local-postgres-v1.ps1 (113 linhas) fixa o caminho '.codex/tmp/reconciliation1269-postgres' da issue #1269 e não é citado em nenhum lugar do repositório.

.sonarcloud.properties:8 coloca 'scripts' em sonar.sources, então esses arquivos entram no Quality Gate.
`````

**Problema**

São reescritas de código executadas uma vez e um utilitário de ambiente local de uma única tarefa. Não são usadas por build, CI ou testes, ampliam a superfície analisada pelo Sonar e o volume de scripts. O histórico Git já as preserva.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar scripts/sonar/ (os 7 arquivos) e scripts/student-identity/run-local-postgres-v1.ps1.
2) Atualizar docs/sonar-limpeza.md:37,60,62,66,71 para apontar o commit em que as ferramentas existiam (ex.: 'disponível em f0b1f6c:scripts/sonar/'). Fica fora do escopo de código; coordenar com a análise de docs.
3) Manter scripts/attendance/run-local-postgres-v2.ps1, ainda documentado em docs/attendance/README.md:139.
4) Validar com npm run lint, npm run format:check e npm run verify. Nenhum import ou workflow depende desses arquivos.

**Ganho**

−868 linhas (755 + 113) e −77 KB de JSON, além de menos arquivos sob análise do Sonar.

**Risco / cuidados da correção**

Muito baixo. Se outra limpeza do Sonar for necessária, os scripts podem ser recuperados do histórico.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado.

Contagens:
- scripts/sonar soma 754 linhas: css-merge-duplicates.py 270, ternary-to-if.mjs 158, css-static-disjoint.py 134, native-roles.mjs 127, readonly-props.mjs 49, repo_files.py 16.
- css-disjoint-adm-v1.json tem 77.084 bytes numa linha sem quebra final (wc -l = 0).
- scripts/student-identity/run-local-postgres-v1.ps1 tem 113 linhas. Total: 867.

Referências:
- grep por 'scripts/sonar' e pelos nomes dos arquivos só acha docs/sonar-limpeza.md:37,60,62,66,71.
- Nada em package.json, .github, tests ou configs. tsconfig.server.json inclui 'scripts', mas não há .ts ali (allowJs não está ativo).
- O .ps1 só cita a si mesmo (linhas 7, 15, 16: '.codex/tmp/reconciliation1269-postgres').
- scripts/attendance/run-local-postgres-v2.ps1 continua documentado em docs/attendance/README.md:139 e deve ficar.

Nuance: docs/sonar-limpeza.md:60 diz 'Ferramentas guardadas em scripts/sonar/', então a retenção foi intencional. As etapas ainda abertas não usam essas ferramentas:
- etapa 3 [~] (regras mecânicas)
- etapa 5 [~] (faltam 4 contrastes reais; S4666 foi zerado na #1341)
- etapas 9 e 11 [ ] (S4624, S8786, S6478, S107 e S3776)
As ferramentas atendiam às etapas concluídas: S4666, S3358 (10), S6819 (7) e S6759 (4).

Não há impacto em build, CI ou função vital. A remoção também reduz o que .sonarcloud.properties:8 analisa.

</details>

---

### VOL-016 · BAIXA · Código morto pequeno e compatibilidade vencida (EmptyState, envelope v1 do sealed, wrapper BrandMark, formatador só de teste)

| Campo | Valor |
|---|---|
| Local | [`server/auth/sealed.ts:20-77`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/auth/sealed.ts#L20-L77) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 90 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V3 |
| Outros locais | [`tests/session.test.ts:49-82`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/session.test.ts#L49-L82)<br>[`src/platform/presentation.tsx:7-31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/presentation.tsx#L7-L31)<br>[`src/styles.css:143-155`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L143-L155)<br>[`src/lib/brand-mark.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/lib/brand-mark.tsx)<br>[`shared/locale-format-v1.ts:26-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/locale-format-v1.ts#L26-L29) |

**Evidência**

`````ts
- server/auth/sealed.ts:20-23: 'Values sealed without a purpose (envelope v1) open only until ...'. Define UNBOUND_SEAL_ACCEPTED_UNTIL_V1 = Date.UTC(2026, 10, 23), ou seja, 23/11/2026, já vencido. A linha 72 já devolve null para v1 e a linha 77 mantém o additionalData condicional. O teste tests/session.test.ts:49-82 (34 linhas) ainda monta um token v1 à mão para provar a janela de transição.
- src/platform/presentation.tsx:7-31: EmptyState não tem nenhum importador; grep -w só acha a prop renderEmptyState do HeroUI. As classes .platform-empty-state e .platform-icon (src/styles.css:143-155) só são usadas por ele.
- src/lib/brand-mark.tsx (9 linhas, único arquivo de src/lib) só embrulha SchoolMarkV1 e é reexportado por presentation.tsx:5.
- shared/locale-format-v1.ts:26-29: PT_BR_UP_TO_3_DECIMALS_V1 só é usado em tests/shared/locale-format-v1.test.ts:10 e 63-65.
`````

**Problema**

São restos sem efeito em produção: uma janela de compatibilidade já fechada, um componente sem uso com seu CSS, uma indireção de um arquivo e um export mantido só por teste.

**Correção necessária (passo a passo, linha a linha)**

1) sealed.ts:
   - trocar envelopeSchema.v por z.literal(2)
   - remover UNBOUND_SEAL_ACCEPTED_UNTIL_V1 e o comentário das linhas 20-23, além da checagem da linha 72
   - passar `additionalData: purposeData(purpose)` sempre (linha 77)
   - em tests/session.test.ts:49-82, trocar o describe por um único caso 'um envelope v1 não abre' (cerca de 10 linhas) e retirar o import de UNBOUND_SEAL_ACCEPTED_UNTIL_V1 na linha 5
   - grep confirma que não há outro uso
2) Apagar EmptyState (presentation.tsx:7-31), o import de Boxes e Chip se ficarem sem uso, e o CSS styles.css:143-155.
3) Mover BrandMark para presentation.tsx ou fazer App.tsx (linhas 138, 153, 191, 531, 589) usar SchoolMarkV1 com size 36/44. Apagar src/lib/brand-mark.tsx e o diretório src/lib.
4) Remover PT_BR_UP_TO_3_DECIMALS_V1 e a asserção correspondente no teste.
5) Validar com npm run typecheck, npx vitest run tests/session.test.ts tests/shared e npm run verify.

**Ganho**

Cerca de 90 linhas e um caminho de criptografia sem ramo legado, o que torna a revisão de segurança mais simples.

**Risco / cuidados da correção**

Muito baixo. Desde 23/11/2026 o envelope v1 já é rejeitado, então a remoção não muda o comportamento da sessão. Os demais itens não têm importadores.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado.

sealed.ts:
- UNBOUND_SEAL_ACCEPTED_UNTIL_V1 = Date.UTC(2026, 10, 23) é 23/11/2026, e hoje é 25/11/2026.
- A linha 72 já devolve null para v1. Com z.literal(2), um envelope v1 falha no parse e o catch (linhas 83-84) devolve null, ou seja, o mesmo resultado.
- O único uso externo da constante é tests/session.test.ts:5,76,80. O bloco das linhas 49-82 confere com o descrito.
- Os `v: 1` de server/student-portal/admin/cursor-v1.ts:75 e bulk-v1.ts:165,188 são versões do conteúdo selado, não do envelope.

EmptyState (presentation.tsx:7-31):
- Sem importador em src, tests ou workers.
- .platform-empty-state e .platform-icon (styles.css:143-155) só aparecem em presentation.tsx:19,21.
- Ressalva: Chip e Surface continuam usados por PageHeader (presentation.tsx:46-50). Só Boxes e LucideIcon (linha 2) ficam sem uso.

BrandMark:
- src/lib/brand-mark.tsx (9 linhas) é o único arquivo de src/lib.
- É reexportado em presentation.tsx:5 e usado só em App.tsx:138,153,191,531,589.

PT_BR_UP_TO_3_DECIMALS_V1 (shared/locale-format-v1.ts:26-29) só é usado em tests/shared/locale-format-v1.test.ts:10,63-65.

Como o v1 já é rejeitado desde 23/11, nada muda no login ou nas sessões.

</details>

---

### VOL-017 · BAIXA · Mesmo esqueleto de rota (origem, método, autenticação, corpo limitado, gate de ambiente, 503) copiado em 8 rotas do Banco

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/http/year-reset-routes-v1.ts:44-83`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/year-reset-routes-v1.ts#L44-L83) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 120 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V2 |
| Outros locais | [`server/gradebook/http/assessment-names-routes-v1.ts:45-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/assessment-names-routes-v1.ts#L45-L80)<br>[`server/gradebook/http/council-routes-v1.ts:40-90`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/council-routes-v1.ts#L40-L90)<br>[`server/gradebook/http/operational-workspace-routes-v1.ts:60-95`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/operational-workspace-routes-v1.ts#L60-L95)<br>[`server/gradebook/http/view-preferences-routes-v1.ts:45-70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/view-preferences-routes-v1.ts#L45-L70)<br>[`server/gradebook/http/onedrive-sync-routes-v1.ts:50-84`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/onedrive-sync-routes-v1.ts#L50-L84)<br>[`server/gradebook/http/performance-routes-v1.ts:86-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L86-L100),215-240<br>[`tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts:136-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts#L136-L153) |

**Evidência**

`````ts
Os trechos year-reset-routes-v1.ts:51-83 e assessment-names-routes-v1.ts:52-80 são praticamente iguais. Ambos fazem, em sequência:
- checam o pathname;
- chamam enforceOfficialOrigin;
- exigem POST;
- chamam enforceWriteOrigin;
- chamam requireAuth e authorizeGradebookRuntimeV1, devolvendo 401, 403 ou 503;
- leem o corpo com readBoundedJson, devolvendo 400 ou 413;
- aplicam o gate de ambiente.

O gate de ambiente está copiado 6 vezes (`GRADEBOOK_PRODUCTION_ENABLED !== 'true'` em assessment-names:77, council:79, import-diagnostic-treatment:89, performance:93, view-preferences:62 e year-reset:78). O mapeamento `if (cause instanceof AuthorizationError) return ...(403)` aparece em 8 arquivos.

O diretório server/gradebook/http tem 997 linhas, das quais 949 são de 8 rotas. Além disso, tests/gradebook/f9-hardening/f9-shell-security-hardening.test.ts:136-153 confere por texto se cada handler contém requireAuth, enforceOfficialOrigin e enforceWriteOrigin.
`````

**Problema**

O gate de ambiente e o bloco de autenticação se repetem nas rotas do Banco. Mas as rotas divergem em ordem e em códigos de erro: as falhas inesperadas de autenticação dão 500 no Conselho e em Desempenho e 503 nas outras; o corpo inválido em Desempenho vira pedido retirado; o Conselho valida o schema antes do gate. Um envelope único só seria fiel com muitos parâmetros.

**Correção necessária (passo a passo, linha a linha)**

Faça a versão de menor risco, sem um envelope genérico de rota.

1) Crie server/gradebook/http/gradebook-runtime-gate-v1.ts (~25 linhas) com:
- `gradebookPostgresDatabaseV1(env): GradebookPostgresWritePortV1 | null`, igual a currentPerformanceDatabaseV1 (performance-routes-v1.ts:89-96);
- `gradebookSessionV1(request, env, areas?)`, que devolve a sessão ou `{ status: 401 | 403 | 'other' }`, deixando cada rota mapear 'other' para o código que usa hoje (500 ou 503).

2) Troque as 6 cópias do gate (assessment-names:73-81, council:75-83, performance:89-96, view-preferences:58-66, year-reset:74-82 e, se o item 3 não for aplicado, import-diagnostic-treatment:85-93) e a forma invertida de operational-workspace:38-45 por `gradebookPostgresDatabaseV1(env)`.

3) Troque os blocos try/requireAuth/authorize, preservando em cada rota o status atual e a forma da resposta (contractVersion ou transportVersion). Em Desempenho, mantenha a injeção dependencies.authorizeRequest dos testes.

4) Não mude a ordem enforceOfficialOrigin → POST → enforceWriteOrigin → auth → corpo → gate. Não unifique os códigos 500/503 nem o retiredGradebookRequestV1 de Desempenho. Mantenha o safeParse do Conselho antes do gate.

5) Atualize as guardas textuais sem afrouxá-las:
- f9-shell-security-hardening.test.ts:136-153;
- wave-17-final-integration.test.ts:47-63, ou o arquivo de guardas consolidado do item 5;
- wave-22-final-integration.test.ts.
Cada handler deve continuar contendo enforceOfficialOrigin e enforceWriteOrigin, deve importar o helper, e o helper deve conter requireAuth e authorizeGradebookRuntimeV1. Mantenha o literal `['desempenho']` em performance-routes ou ajuste a asserção para o novo ponto.

Validação, sem alterar asserções de status: rode npx vitest run tests/gradebook/http tests/gradebook/performance-http tests/gradebook/operational-workspace tests/gradebook/settings tests/gradebook/council-v3 tests/gradebook/f9-hardening tests/gradebook/integration tests/admin-rate-limit-v1.test.ts e depois npm run verify.

**Ganho**

~250 a 300 linhas a menos e uma política de segurança única para as rotas do Banco.

**Risco / cuidados da correção**

Mexe na autorização de rotas vitais (Conselho, zerar ano, Desempenho). Um erro na ordem dos gates abre uma brecha. Por isso é "avaliar": a mudança deve ser feita aos poucos, rota a rota, com os testes HTTP existentes como rede de segurança.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação foi confirmada:
- year-reset-routes-v1.ts:51-83 e assessment-names-routes-v1.ts:52-84 são praticamente iguais;
- o gate `GRADEBOOK_PRODUCTION_ENABLED !== 'true'` aparece em 6 lugares (assessment-names:77, council:79, import-diagnostic-treatment:89, performance:93, view-preferences:62 e year-reset:78), mais a forma invertida em operational-workspace:42;
- 8 arquivos fazem o mapeamento AuthorizationError→403;
- server/gradebook/http soma 997 linhas, 949 delas em 8 rotas.

O envelope genérico, porém, não é "o mesmo esqueleto":
- quando a autenticação falha por outro motivo, o Conselho responde 500 (council-routes-v1.ts:46) e Desempenho também (performance-routes-v1.ts:220-224), enquanto year-reset e assessment-names respondem 503;
- em Desempenho, um corpo inválido vira retiredGradebookRequestV1 (performance-routes-v1.ts:226-231), não 400/413;
- o Conselho faz safeParse antes do gate de ambiente (council-routes-v1.ts:72-82), e Desempenho aplica o gate por versão, dentro do handler (85-100);
- as respostas usam ora contractVersion, ora transportVersion.

O roteiro também não cita as outras guardas textuais que leem esses handlers: wave-17:47-63 (requireAuth, authorizeGradebookRuntimeV1 e no-store) e wave-22 (`authorizeGradebookRuntimeV1(session, ['desempenho'])` literal em performance-routes).

O ganho de 250-300 linhas está inflado. O helper tem ~60 linhas, e cada rota ainda precisa de ~8-12 linhas de chamada. Fazendo só o gate e o bloco de auth, o líquido fica em ~100-150. Se o item 3 for aplicado, sai mais uma rota.

</details>

---

### VOL-018 · BAIXA · Servidor: módulos quase idênticos (calendário e sinais, caches de monitoramento) e caminho legado de publicação que produção não usa

| Campo | Valor |
|---|---|
| Local | [`server/student-portal/admin/school-bells-v1.ts:1-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/school-bells-v1.ts#L1-L100) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 280 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V1 |
| Outros locais | [`server/student-portal/admin/school-calendar-v1.ts:1-100`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/school-calendar-v1.ts#L1-L100)<br>[`server/student-portal/composition/capacity-v1.ts:13-52`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/capacity-v1.ts#L13-L52)<br>[`server/student-portal/composition/health-review-v1.ts:10-56`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/health-review-v1.ts#L10-L56)<br>[`server/student-portal/publication/publication-service-v1.ts:1-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/publication/publication-service-v1.ts#L1-L69)<br>[`server/student-portal/admin/api-v1.ts:161-171`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L161-L171)<br>[`server/student-portal/admin/api-v1.ts:213-219`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L213-L219)<br>[`server/student-portal/admin/api-v1.ts:314-315`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L314-L315)<br>[`server/student-portal/admin/api-v1.ts:369-370`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/admin/api-v1.ts#L369-L370)<br>[`server/student-portal/composition/admin-v1.ts:68-76`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/composition/admin-v1.ts#L68-L76)<br>[`shared/student-portal-contracts/admin-v1.ts:259-273`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/student-portal-contracts/admin-v1.ts#L259-L273)<br>[`tests/student-portal/admin/admin-v1.test.ts:124`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/admin-v1.test.ts#L124) |

**Evidência**

`````ts
1) school-bells-v1.ts (100) e school-calendar-v1.ts (100) são cópias: depois de trocar bells por calendar, o diff mostra só 20 linhas diferentes. As duas leem uma linha JSON do ano de 2026 e gravam com versão, recibo, FOR UPDATE e auditoria. São usadas só em api-v1.ts:2-3, 239, 247, 381 e 383.
2) composition/capacity-v1.ts:13-52 e composition/health-review-v1.ts:10-56 repetem o mesmo cache single-flight: WeakMap por binding, chave `${PORTAL_ENVIRONMENT}|tenant` e `group.size >= 4` para limpar.
3) PublicationServiceV1 (publication/publication-service-v1.ts, 69 linhas, "Read-only legacy publication states" na l.13):
- só é usado em api-v1.ts:218, quando `scopedPublication` é falso;
- produção fixa PORTAL_PUBLICATION_MODE "scoped-v2" (wrangler.student-portal.jsonc:48);
- a leitura do próprio aluno já falha fechada sem scoped-v2 (composition/self-v1.ts:328-330);
- a bandeira ramifica api-v1.ts:161-171, 314-315 e 369-370 e composition/admin-v1.ts:68-76.
4) As consultas V1 'accounts' e 'sessions' (admin-v1.ts:259-273, api-v1.ts:190-207) não são mais chamadas pelo front: o Grep em src só encontra as V2 'accounts-read' e 'sessions-read'. Mas admin-v1.test.ts as usa como auxiliar (l.76, 326, 400-423, 592-620).
`````

**Problema**

No servidor há módulos quase idênticos (calendário e sinais, caches de monitoramento) e um caminho legado de publicação que só roda se publication_control_v2 estiver desligado.

**Correção necessária (passo a passo, linha a linha)**

1) Criar server/student-portal/admin/year-document-v1.ts com readYearDocumentV1(tx,{table,column,parse}) e setYearDocumentV1(sql,actor,cmd,{table,column,operation,normalize}):
- manter readSchoolCalendarV1/setSchoolCalendarV1 e readSchoolBellsV1/setSchoolBellsV1 como wrappers de 3 a 5 linhas, para não mudar api-v1.ts:2-3, 239, 247, 381 e 383;
- a ordenação de days de school-calendar-v1.ts vira o normalize;
- testes: tests/student-portal/admin (calendar/bells) e a suíte Postgres.

2) Extrair singleFlightCacheV1<T>({isValid,isFresh,now}) e cacheForBindingV1(env,create), mantendo os nomes exportados createCapacityCacheV1 e createHealthReviewCacheV1 e a mesma janela de 60 s e as mesmas regras de validade.

3) [Decisão] Só depois de o responsável confirmar, por leitura em produção, que student_portal.publication_control_v2.enabled = true para 2026:
- remover PublicationServiceV1 e a opção scopedPublication;
- em api-v1.ts, deixar o V2 como caminho único nas linhas 161-171, 213-219, 314-315 e 369-370;
- em composition/admin-v1.ts:68-69, manter a checagem de PORTAL_PUBLICATION_MODE e de scopedPublicationEnabledV2 como fail-closed, devolvendo 'unavailable' em vez de cair no legado;
- reescrever admin-v1.test.ts:669-682 para provar o fail-closed pelo V2 com controle desligado;
- ajustar admin-v1.test.ts:124 e 825, bulk-v1.test.ts:181, read-fixture-v2.ts:23, migrations.postgres.ts:1991-1995 e load/harness-worker.ts:66-72;
- manter atomic-publication-v2.postgres.ts:273, que prova que a instalação começa desligada.

4) Opcional, com issue [CONTRATO]: retirar 'accounts' e 'sessions' de adminQueryV1 (shared/student-portal-contracts/admin-v1.ts:260-261) e os ramos em api-v1.ts:183, 192-207 e 273 e queries-v1.ts:65, 89 e 150, preservando 'birth-years'. Migrar admin-v1.test.ts (76, 326, 370, 400-423, 456-547, 592-620), cursor-v1.test.ts:15 e read-cases-v2.ts:131 para 'accounts-read' e 'sessions-read'.

5) Validação:
- npm run typecheck;
- npm test (tests/student-portal/admin, tests/observability);
- npm run test:student-portal-postgres (atomic-publication-v2, publication-reliability, migrations, smoke, frontend-integration).

**Ganho**

Cerca de 280 linhas de produção a menos (−100 no calendário e sinais, −45 no cache, −110 no caminho legado, −25 nas consultas V1) e um único caminho de publicação para entender.

**Risco / cuidados da correção**

Publicação e calendário de acesso são vitais. Os itens 1 e 2 são refatorações que preservam o comportamento e são cobertas por testes. O item 3 só pode ser feito depois de confirmar o estado da linha de controle em produção: se ela estiver desligada, o ADM perderia a leitura dos estados legados. Mudanças no contrato pedem issue de contrato.

<details><summary>Notas da verificação</summary>

Verificador: **Confirmado**
1. school-bells-v1.ts e school-calendar-v1.ts têm 100 linhas cada. Depois de normalizar os nomes, o diff mostra 20 linhas diferentes. Os dois só são importados por api-v1.ts:2-3.
2. composition/capacity-v1.ts (69) e health-review-v1.ts (58) repetem o cache single-flight: WeakMap por binding, chave ENVIRONMENT|tenant e group.size>=4 para limpar. createCapacityCacheV1 e createHealthReviewCacheV1 são importados por tests/observability/portal-capacity-v1.test.ts:9 e health-review-v1.test.ts:11.
3. publication-service-v1.ts (69) só é usado em api-v1.ts:218. O modo vem de composition/admin-v1.ts:68-69 (PORTAL_PUBLICATION_MODE e scopedPublicationEnabledV2), e wrangler.student-portal.jsonc:48 fixa 'scoped-v2'. Self falha fechado sem V2 (self-v1.ts:328-330). O snapshot de produção mostra publication_release_v2 com 10 linhas e 1,04 milhão de leituras por índice: forte indício de que V2 está ligado, mas o snapshot não traz o valor de enabled.

**Lacunas do roteiro**
- A migration 0008:37 instala o controle desligado. O teste admin-v1.test.ts:669-682 prova justamente o 'fail closed' sem V2 lendo pelo caminho legado ('Scoped V2 is the only publisher; without it the legacy commands fail closed') e precisa ser reescrito, não só receber a bandeira.
- Também constroem a API sem a bandeira: admin-v1.test.ts:825; load/harness-worker.ts:66-72, que decide por scopedPublicationEnabledV2; atomic-publication-v2.postgres.ts:230 e 273 (disabledAtInstall).
- Item 4: além de admin-v1.test.ts, usam a consulta V1 'accounts' tests/student-portal/admin/cursor-v1.test.ts:15 e read-cases-v2.ts:131. No servidor, a operação aparece em queries-v1.ts:65, 89 e 150 e em api-v1.ts:183, 192-207 e 273.

Publicação é função vital. Os itens 1 e 2 são refatorações que preservam o comportamento. O item 3 depende de confirmar o estado em produção e de reescrever o teste de 'fail closed'.

</details>

---

### VOL-019 · BAIXA · Modo de leitura automática (cadência e eventos) do live-refresh está permanentemente desligado no único consumidor

| Campo | Valor |
|---|---|
| Local | [`src/App.tsx:54`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L54) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 145 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V3 |
| Outros locais | [`src/shared/live-data/live-refresh-scope-v1.ts:40-57`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-scope-v1.ts#L40-L57)<br>[`src/shared/live-data/live-refresh-v1.ts:36-38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/live-refresh-v1.ts#L36-L38)<br>[`src/shared/live-data/use-live-refresh-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/shared/live-data/use-live-refresh-v1.ts)<br>[`tests/live-data/draft-and-cadence-839.test.tsx:107-145`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/draft-and-cadence-839.test.tsx#L107-L145)<br>[`tests/live-data/read-resilience-839.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/read-resilience-839.test.ts)<br>[`tests/live-data/live-consumer-inventory-970.test.ts:58-74`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/live-consumer-inventory-970.test.ts#L58-L74) |

**Evidência**

`````tsx
- src/App.tsx:54 define `export const ADMIN_AUTOMATIC_READS_V1 = false;`, aplicado em App.tsx:681.
- tests/live-data/administrative-shell-839.test.tsx:111 exige `expect(ADMIN_AUTOMATIC_READS_V1).toBe(false)`.
- LiveRefreshAutomaticV1Provider (src/shared/live-data/live-refresh-scope-v1.ts:40-57) só é usado em App.tsx (grep).
- Com automatic=false, nextCadenceAt (live-refresh-v1.ts:36-38) devolve sempre Infinity e invalidate (linha 82) nunca agenda leitura de assinante. Restam foco/retorno, retry e os changeListeners.
- Nenhuma feature passa `automatic:` nem `intervalMs` em LiveRefreshScopeV1 (grep vazio).
- LIVE_HEAVY_READ_INTERVAL_V1 só altera a base de backoff em accounts-read-v1.ts:58, brilliant-seals-v1.ts:253, use-relational-performance-v2.ts:323 e use-performance-analytics-v6.ts:91.
- Testes de cadência que não pode ocorrer em produção:
  - tests/live-data/draft-and-cadence-839.test.tsx:107-145
  - read-resilience-839.test.ts:25-49 e 133-146
  - live-consumer-inventory-970.test.ts:58-74
`````

**Problema**

Há um interruptor constante e o código e os testes de um modo que produção nunca executa (relógio de cadência, leituras disparadas por evento, intervalos por escopo). Isso aumenta a superfície e confunde a leitura de live-refresh-v1.ts (234 linhas).

**Correção necessária (passo a passo, linha a linha)**

Só se o responsável confirmar que o ADM continuará sem leituras automáticas:
1) Remover ADMIN_AUTOMATIC_READS_V1, o comentário das linhas 50-53, o import da linha 46 e o wrapper das linhas 681 e 692 em src/App.tsx. Atualizar o comentário de src/platform/platform-data-v2.ts:223, ou apagar o arquivo se o índice 2 for feito.
2) Em src/shared/live-data/live-refresh-scope-v1.ts, remover:
   - LiveRefreshAutomaticV1, o provider e useLiveRefreshAutomaticV1 (linhas 40-57)
   - LiveRefreshIntervalV1, useLiveRefreshIntervalV1 e a prop intervalMs de LiveRefreshScopeV1 (linhas 4, 12, 16, 20, 24-28, 36-38)
3) Em live-refresh-v1.ts:
   - tirar `automatic` (linhas 16, 194, 205) e nextCadenceAt (36-38), deixando nextAt=Infinity após sucesso
   - em invalidate (73-83), apenas notificar changeListeners
   - trocar intervalMs por `retryBaseMs`, mantendo o padrão de 30_000 e o mínimo de 10_000 (linha 197), para não alterar o backoff (linhas 118-121)
   - manter LIVE_HEAVY_READ_INTERVAL_V1=120_000 como base de retry das leituras pesadas
4) Em use-live-refresh-v1.ts, retirar o encanamento das linhas 8-9, 24, 28, 30-31, 34, 43, 50 e 54.
5) Ajustar os consumidores para retryBaseMs:
   - accounts-read-v1.ts:15,58
   - brilliant-seals-v1.ts:8,253
   - use-relational-performance-v2.ts:30,323
   - use-performance-analytics-v6.ts:12,91
6) Testes:
   a) remover o wrapper LiveRefreshAutomaticV1Provider dos 5 arquivos citados (imports nas linhas 5, 9, 7, 10 e 6)
   b) remover administrative-shell-839.test.tsx:5 (import) e :111, além dos casos de cadência: draft-and-cadence-839.test.tsx:103-145, read-resilience-839.test.ts:25-49 e 133-146, live-consumer-inventory-970.test.ts:58-74
   c) reescrever, para disparo por foco/retorno ou para checar só os changeListeners, os casos que hoje dependem de evento: live-refresh-v1.test.ts:20, read-resilience-839.test.ts:71 e 116, live-cost-v1.test.ts:26, live-refresh-readers-v1.test.tsx:95 e 158, policy-live-v1.test.tsx:129, brilliant-seals-v1.test.ts:155 e os casos de live-refresh-scope-839.test.tsx
   d) rodar a suíte inteira (npx vitest run) para achar os demais
7) Validar com npm run typecheck, npx vitest run e npm run verify. Depois, conferir no ADM real que Conselho, Desempenho e Contas do Portal releem ao voltar o foco e após cada gravação.

**Ganho**

Cerca de 145 linhas (cerca de 45 de produção, cerca de 100 de testes) e um mecanismo de atualização mais fácil de entender: só foco/retorno e retry.

**Risco / cuidados da correção**

Baixo em runtime, porque o comportamento atual já é esse. O risco é de decisão: o responsável pode querer manter o interruptor para religar a cadência. Mudar a base de backoff sem querer aumentaria os retries das leituras pesadas.

<details><summary>Notas da verificação</summary>

Verificador: O diagnóstico procede.
- App.tsx:54 fixa ADMIN_AUTOMATIC_READS_V1 = false, aplicado em App.tsx:681-692.
- Todos os consumidores de live-data ficam em src/features e src/platform renderizados pelo App; o Portal do Aluno e a demo pública não importam o módulo (grep vazio).
- Por isso, em produção, nextCadenceAt (live-refresh-v1.ts:36-38) devolve sempre Infinity, e invalidate (linhas 81-82) nunca agenda leitura.
- Nenhum LiveRefreshScopeV1 em src recebe intervalMs. Os usos estão em gradebook-workspace-shell.tsx:399, student-portal-admin-page.tsx:464/512, policy-layout-v1.tsx:235/244, student-sessions-v1.tsx:426 e account-detail-v1.tsx:572.

O roteiro está incompleto em dois pontos.

1) LiveRefreshAutomaticV1Provider também é importado em 5 testes, que deixariam de compilar:
- tests/student-portal/admin/account-origin-v1.test.tsx:5,88-96
- account-record-v1.test.tsx:9,36-45
- tests/student-portal/ui/accounts/account-detail-v1.test.tsx:7,40-49
- tests/live-data/admin-background-read-v1.test.tsx:10,166-199
- tests/gradebook/audit-workspace-ui/relational-current-audit-refresh-v2.test.tsx:6,80-97

2) Os testes renderizam sem o provider, onde o padrão é createContext(true). Muitos dependem de leitura disparada por evento ou por cadência, inclusive os que a proposta quer manter como 'coalescência e backoff':
- live-refresh-v1.test.ts:20 (coalescência via notifyLiveChangeV1)
- read-resilience-839.test.ts:71 e :116 (cooldown durante eventos)
- live-cost-v1.test.ts:26
- gradebook/live-refresh-readers-v1.test.tsx:95 e :158
- live-refresh-scope-839.test.tsx
- student-portal/ui/settings/policy-live-v1.test.tsx:129
- student-portal/ui/accounts/brilliant-seals-v1.test.ts:155

Outros pontos:
- src/platform/platform-data-v2.ts:223 cita a flag num comentário.
- O comentário de App.tsx:50-53 registra a intenção de manter o interruptor ('This flag turns the clock back on').
- A base do backoff (entry.interval, live-refresh-v1.ts:118-121) vale para todas as leituras: 30 s por padrão e 120 s nas pesadas.

Com os consumidores do Conselho e das Notas no meio, isso fica como 'avaliar': é decisão do responsável e pede reescrita cuidadosa de testes.

</details>

---

### VOL-020 · BAIXA · Preview local do ADM (API sintética no navegador e PGlite) é um ambiente paralelo não vital

| Campo | Valor |
|---|---|
| Local | [`src/adm-preview/main.tsx:1-286`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/main.tsx#L1-L286) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 819 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V3 |
| Outros locais | [`src/adm-preview/audit-preview-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/audit-preview-v1.ts)<br>[`build/adm-preview-gradebook-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/build/adm-preview-gradebook-v1.ts)<br>[`vite.admin-preview.config.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/vite.admin-preview.config.ts)<br>[`adm-preview.html`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/adm-preview.html)<br>[`package.json:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L8)<br>[`tsconfig.server.json:27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tsconfig.server.json#L27)<br>.gitignore:17-18<br>[`src/student-portal-admin-preview/preview-fetch-v1.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal-admin-preview/preview-fetch-v1.tsx) |

**Evidência**

`````tsx
Arquivos do preview (wc -l):
- src/adm-preview: main.tsx 286, audit-preview-v1.ts 157, groups-preview-v1.ts 319, onedrive-sync-preview-v1.ts 253
- build/adm-preview-gradebook-v1.ts 304, um plugin Vite que sobe PGlite com migrations e dados inventados
- vite.admin-preview.config.ts 55
- adm-preview.html 13
- package.json:8 (dev:admin-preview), tsconfig.server.json:27
- src/student-portal-admin-preview/preview-fetch-v1.tsx (928 linhas e um .webp, fora do escopo), cujo único importador é src/adm-preview/main.tsx:9

O cabeçalho de main.tsx:14-18 diz: 'Local preview of the whole Centro ... over an offline, synthetic API'.

vite.admin-preview.config.ts:10-41 serve fotos locais git-ignoradas (src/student-portal-admin-preview/local-photos/{1..384}.webp; .gitignore:17-18) na URL real de avatar.

O preview não entra em build, deploy nem CI. Os testes só reaproveitam dois arquivos como fixtures: groups-preview-v1 em tests/platform-groups-setting-ui-v1.test.tsx:12 e platform-group-rules-setting-ui-v1.test.tsx:12; onedrive-sync-preview-v1 em tests/gradebook/onedrive-sync/onedrive-sync-links-page-v1.test.tsx:4 e onedrive-sync-page-refresh-v1.test.tsx:4.

AGENTS.md pede para evitar 'ambientes, versões paralelas, massas ou baterias sintéticas extensas que dupliquem a implementação'.
`````

**Problema**

É uma segunda implementação da API (roteamento de fetch, respostas sintéticas e banco em memória) que precisa acompanhar cada contrato mudado e não protege produção. A capacidade de servir fotos locais por índice também é um vetor de exposição de imagens reais numa máquina de desenvolvimento.

**Correção necessária (passo a passo, linha a linha)**

Só depois de decisão do responsável:
1) Mover os fixtures:
   - git mv src/adm-preview/groups-preview-v1.ts tests/fixtures/groups-fixture-v1.ts; ajustar o import da linha 9 para '../../shared/platform-groups-v1' (o caminho relativo a partir de tests/fixtures continua o mesmo) e os imports dinâmicos nas linhas 12 de tests/platform-groups-setting-ui-v1.test.tsx e tests/platform-group-rules-setting-ui-v1.test.tsx
   - git mv src/adm-preview/onedrive-sync-preview-v1.ts tests/gradebook/onedrive-sync/onedrive-sync-fixture-v1.ts; ajustar o import da linha 4 para '../../../shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1' e a linha 4 de onedrive-sync-links-page-v1.test.tsx e onedrive-sync-page-refresh-v1.test.tsx
2) Apagar:
   - src/adm-preview/main.tsx e audit-preview-v1.ts
   - build/adm-preview-gradebook-v1.ts
   - vite.admin-preview.config.ts e adm-preview.html
   - src/student-portal-admin-preview/ inteiro (preview-fetch-v1.tsx e assets/synthetic-student-portrait.webp)
3) Remover:
   - package.json:8 (dev:admin-preview)
   - 'vite.admin-preview.config.ts' em tsconfig.server.json:27
   - .gitignore:17-18
4) Manter build/browser-boundary-v1.ts (vite.config.ts:5, vite.student-portal.config.ts:5, vite.public-demo.config.ts:5) e a devDependency @electric-sql/pglite.
5) Docs e comentários:
   - docs/gradebook/NOTAS_ONEDRIVE_SYNC.md:219
   - docs/gradebook/REPORTS_RETIREMENT_20261010.md:37
   - comentário de tests/testing-library-v1.ts:1-2
   - AGENTS.md:23 não precisa mudar
6) Se o índice 2 não for feito antes, este item já elimina src/adm-preview/main.tsx:235 e build/adm-preview-gradebook-v1.ts:79/256.
7) Validar com npm run typecheck, npx vitest run nos 4 testes ajustados, npm run lint e npm run verify.

Ganho: 819 linhas no escopo (main 286, audit 157, plugin 304, config 55, html 13, mais 4 linhas de configuração). Contando src/student-portal-admin-preview, são 1.747 linhas mais um webp de 60 KB.

**Ganho**

−819 linhas no escopo (main 286, audit 157, plugin 304, config 55, html 13, 4 de configs), mais 928 em src/student-portal-admin-preview. Também some uma API paralela que precisava ser mantida em sincronia e um caminho de carregamento de fotos locais.

**Risco / cuidados da correção**

Nenhuma função de produção é afetada. O custo é perder o ambiente visual offline que desenvolvedores e agentes podem usar para capturas e revisão de layout. É decisão de processo do responsável.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado que o preview não entra em produção. O roteiro precisa de complementos.

O que confirmei:
- Contagens (wc -l): main.tsx 286, audit-preview-v1 157, groups-preview-v1 319, onedrive-sync-preview-v1 253, build/adm-preview-gradebook-v1.ts 304, vite.admin-preview.config.ts 55, adm-preview.html 13, src/student-portal-admin-preview/preview-fetch-v1.tsx 928, mais assets/synthetic-student-portrait.webp (60.670 bytes), usado só por preview-fetch-v1.tsx:91.
- O vite.config.ts de produção não declara adm-preview.html como entrada.
- Nenhum workflow, script de build ou teste executa o preview. O único script npm é package.json:8 (dev:admin-preview).
- Os testes só importam os fixtures: groups-preview-v1 nas linhas 12 de platform-groups-setting-ui-v1 e platform-group-rules-setting-ui-v1; onedrive-sync-preview-v1 nas linhas 4 dos dois testes de onedrive-sync.
- @electric-sql/pglite não pode sair do package.json: é usado por 9 testes (attendance/postgres-v2, student-portal/admin/* etc.).

O que faltou no roteiro:
- docs/gradebook/REPORTS_RETIREMENT_20261010.md:37 cita 'preview local dev:admin-preview'.
- tests/testing-library-v1.ts:1-2 menciona 'the ADM preview they reach'.
- Os fixtures movidos têm imports relativos que mudam: groups-preview-v1.ts:9 ('../../shared/platform-groups-v1') e onedrive-sync-preview-v1.ts:4 ('../../shared/gradebook-contracts/...').
- A frase do AGENTS.md:23 ('o preview local não aplica CSP') é genérica: vite dev também não aplica CSP, então não precisa mudar.

Por que 'avaliar': nenhuma função vital é afetada, mas tirar o ambiente visual offline usado em revisões é uma decisão de processo do responsável.

</details>

---

### VOL-021 · BAIXA · Resíduos pequenos: contrato v5 sem importador, funções do reconhecedor sem uso e helpers usados só por teste

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/import/spreadsheet-recognizer.ts:457-988`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/spreadsheet-recognizer.ts#L457-L988) |
| Categoria | codigo-morto |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 105 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V2 |
| Outros locais | [`shared/gradebook-contracts/source/source-values-contract-v5.ts:1-17`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/gradebook-contracts/source/source-values-contract-v5.ts#L1-L17)<br>[`src/features/gradebook/import/import-batch.ts:119-143`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/import/import-batch.ts#L119-L143)<br>[`tests/gradebook/import/decimal-grades-837.test.ts:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/decimal-grades-837.test.ts#L8),28<br>[`tests/gradebook/import/synthetic-import-batch.test.ts:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/synthetic-import-batch.test.ts#L5),9,190-192<br>[`tests/gradebook/import/bounded-import-queue.test.ts:36`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/bounded-import-queue.test.ts#L36)<br>[`docs/gradebook/CONTRACT_VERSION_MAP.md:44`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/CONTRACT_VERSION_MAP.md#L44) |

**Evidência**

`````ts
Sem nenhum uso, nem em produção nem em teste (`grep "stageLabel(\|noteCount(\|trimesterSheets(\|recoverySheets("` só acha as definições; o `import * as workbookRecognition` em synthetic-import-batch.test.ts:18 usa apenas recognizeWorkbook):
- spreadsheet-recognizer.ts: stageLabel (457-470), noteCount (973-975), trimesterSheets (977-984) e recoverySheets (986-988);
- shared/gradebook-contracts/source/source-values-contract-v5.ts (17 linhas). O grep não encontra importador, só a menção em CONTRACT_VERSION_MAP.md:44.

Usados só por testes:
- formatNote (967-971), apenas em decimal-grades-837.test.ts:8,28;
- import-batch.ts: countWorkbookOperationalClassesV1 (119-122) e workbookClassComponentsV1 (124-143), apenas em synthetic-import-batch.test.ts:5,9,190-192 e num vi.mock em bounded-import-queue.test.ts:36.
`````

**Problema**

O reconhecedor e import-batch têm funções exportadas sem consumidor real, e há um contrato v5 que ninguém importa. O roteiro deixava imports e helpers órfãos (o lint falharia) e não registrava a condição escrita no mapa de contratos.

**Correção necessária (passo a passo, linha a linha)**

1) Em src/features/gradebook/import/spreadsheet-recognizer.ts, apague stageLabel (457-470), noteCount (973-975), trimesterSheets (977-984) e recoverySheets (986-988).

2) formatNote (967-971): apague e ajuste decimal-grades-837.test.ts:8,28 para conferir `kind === 'official-zero'` e o valor numérico da nota, ou mova a função para dentro do teste.

3) Em src/features/gradebook/import/import-batch.ts:
- apague countWorkbookOperationalClassesV1 (119-122) e workbookClassComponentsV1 (124-143);
- apague também o que fica órfão: os imports das linhas 13 (comparePtBrNumericLabelsV1), 14 (PT_BR_COLLATOR_V1) e 25 (normalizeOperationalLabel), os tipos ClassRecognition e GradeSheetRecognition do import das linhas 19-20 (mantenha WorkbookSummary), a interface WorkbookOperationalComponentV1 (80-83) e isOperationalTermSheet/operationalComponentKey (105-117).

4) Testes:
- em synthetic-import-batch.test.ts, remova os imports 5 e 9 e troque as asserções 190-192 por conferências no summary/classes retornados (turmas e componentes esperados);
- em bounded-import-queue.test.ts, remova a entrada countWorkbookOperationalClassesV1 do vi.mock (linha 36).

5) Contrato: abra uma issue [BN][CONTRATO], que pode ser a mesma dos itens 3 e 4. Nela, apague shared/gradebook-contracts/source/source-values-contract-v5.ts e troque CONTRACT_VERSION_MAP.md:44 por uma linha "REMOVIDO (sem importador)" com o SHA.

Validação:
- `git grep -nE "stageLabel\(|noteCount\b|trimesterSheets|recoverySheets|SnapshotSourceEvidenceV5|CompatibleSourceCellEvidenceV5|countWorkbookOperationalClassesV1|workbookClassComponentsV1" -- src server shared tests` deve ficar vazio;
- rode npm run lint (pega imports órfãos), npx vitest run tests/gradebook/import e npm run verify.

**Ganho**

~90 linhas a menos e um reconhecedor e um contrato mais enxutos.

**Risco / cuidados da correção**

Muito baixo. Não há chamada em produção, e o TypeScript acusa qualquer uso esquecido.

<details><summary>Notas da verificação</summary>

Verificador: Sem uso, confirmado:
- o grep de `stageLabel(|noteCount|trimesterSheets|recoverySheets` em src, server, shared, workers, functions, tests e scripts só encontra as definições em spreadsheet-recognizer.ts (457-470, 973-975, 977-984 e 986-988). As outras ocorrências de "stageLabel" são propriedades de outro módulo (student-report-reader-v1.ts) e "noteCounts" é uma variável local de relational-import-instrument-batch-v11.ts. Em synthetic-import-batch.test.ts:290,379, `workbookRecognition` só espiona recognizeWorkbook;
- source-values-contract-v5.ts (17 linhas) não tem nenhum importador, nem em testes.

Usados só por testes, confirmado:
- formatNote (967-971), em decimal-grades-837.test.ts:8,28;
- countWorkbookOperationalClassesV1 (119-122) e workbookClassComponentsV1 (124-143), em synthetic-import-batch.test.ts:5,9,190-192 e bounded-import-queue.test.ts:36 (vi.mock).

O roteiro estava incompleto:
(1) Apagar os dois helpers deixa órfãos em import-batch.ts os imports comparePtBrNumericLabelsV1 (13), PT_BR_COLLATOR_V1 (14), ClassRecognition (19), GradeSheetRecognition (20) e normalizeOperationalLabel (25), a interface WorkbookOperationalComponentV1 (80-83) e as funções isOperationalTermSheet e operationalComponentKey (105-117). Só são usados nas funções removidas, e o lint `--max-warnings=0` falharia. WorkbookSummary (22) continua em uso na linha 31.
(2) CONTRACT_VERSION_MAP.md:44 classifica o v5 como "CURRENT-ADDITIVE ... remover só após migrar vocabulário de valores". Como não há uso, a migração não tem objeto, mas a retirada deve ser registrada na issue [BN][CONTRATO].

Nada disso toca função vital: o reconhecimento (recognizeWorkbook) e o fluxo de lote ficam iguais.

</details>

---

### VOL-022 · BAIXA · Clientes JSON do navegador repetem o mesmo fetch com validação (8 arquivos quase idênticos)

| Campo | Valor |
|---|---|
| Local | [`src/features/gradebook/performance/performance-dashboard-client-v5.ts:10-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-dashboard-client-v5.ts#L10-L41) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 180 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V2 |
| Outros locais | [`src/features/gradebook/performance/performance-analytics-client-v6.ts:10-41`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-client-v6.ts#L10-L41)<br>[`src/features/gradebook/performance/relational-performance-client-v2.ts:10-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/relational-performance-client-v2.ts#L10-L45)<br>[`src/features/gradebook/council/relational-council-client-v3.ts:10-46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/council/relational-council-client-v3.ts#L10-L46)<br>[`src/features/gradebook/operational-workspace/operational-workspace-client-v2.ts:11-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/operational-workspace/operational-workspace-client-v2.ts#L11-L43)<br>[`src/features/gradebook/settings/assessment-names-client-v1.ts:8-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/assessment-names-client-v1.ts#L8-L37)<br>[`src/features/gradebook/settings/year-reset-client-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/settings/year-reset-client-v1.ts)<br>[`src/features/gradebook/onedrive-sync/onedrive-sync-client-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/onedrive-sync/onedrive-sync-client-v1.ts) |

**Evidência**

`````ts
performance-dashboard-client-v5.ts:10-41 e performance-analytics-client-v6.ts:10-41 são idênticos, linha a linha, exceto pelo schema e pelo número de versão. Os dois fazem o mesmo fetch POST same-origin no-store, mapeiam 401/403 para not-authorized, limitam a 2 MB por content-length e pelo tamanho do texto, fazem JSON.parse, safeParse e matches, e recusam `!response.ok && state==='ready'`.

O mesmo molde aparece com pequenas variações em:
- relational-performance-client-v2.ts (45);
- relational-council-client-v3.ts (48; 4 MB e notifyLiveChangeV1);
- operational-workspace-client-v2.ts (43);
- assessment-names-client-v1.ts (38; 16 KB e redirect:'error');
- year-reset-client-v1.ts (39);
- onedrive-sync-client-v1.ts (45).
São 8 arquivos e 339 linhas.

`git grep credentials: 'same-origin'` encontra 11 ocorrências em src/features/gradebook e 13 em src/platform. Não há helper compartilhado: nada parecido com postJson ou fetchJson existe em src/shared.
`````

**Problema**

Oito clientes JSON repetem o mesmo transporte. A unificação proposta, porém, quebra a guarda de segurança F9 (no-store) e mudaria o comportamento de clientes que hoje não têm limite de bytes nem conferência de pedido/resposta.

**Correção necessária (passo a passo, linha a linha)**

1) Crie src/shared/live-data/post-contract-v1.ts com
`postContractV1<Req, Res>({ url, body, signal, parse(value): Res | null, matches?(res): boolean, failure(state): Res, maxBytes?: number, accept?: boolean, rejectReadyOnError?: boolean, redirect? })`
com estas regras:
- sempre usa method POST, credentials 'same-origin', cache 'no-store' e Content-Type JSON;
- 401/403 viram failure('not-authorized');
- maxBytes, Accept, `!ok && ready` e a conferência de pedido/resposta ficam OPCIONAIS e só ativos onde já existem hoje;
- não captura erros do fetch: quem precisa (withPerformanceReadDeadlineV1 e os clientes que hoje têm try em volta do fetch) mantém o próprio tratamento.

2) Reescreva cada cliente como wrapper, preservando exatamente o comportamento atual:
- V5 e V6: 2 MB, Accept, matches, rejectReadyOnError e withPerformanceReadDeadlineV1;
- V2: 2 MB;
- Conselho: 4 MB, matches, rejectReadyOnError e notifyLiveChangeV1 depois do sucesso;
- operational-workspace: sem maxBytes, com matches e rejectReadyOnError;
- year-reset: sem maxBytes, sem matches e sem rejectReadyOnError;
- assessment-names: 16 KB e redirect:'error';
- onedrive-sync: preserve os dois try/catch atuais.

3) NÃO converta import-persistence-client-v9.ts, frequency-client-v2.ts nem import-diagnostics-client-v1.ts.

4) Atualize f9-shell-security-hardening.test.ts:125-134 sem afrouxar:
- exija `cache: 'no-store'` e `credentials: 'same-origin'` em post-contract-v1.ts;
- exija que cada arquivo das raízes acadêmicas com '/api/gradebook/' contenha 'fetch(' com no-store OU importe postContractV1;
- mantenha o mínimo de 5 clientes, contando os wrappers.

Validação, sem alterar as asserções de comportamento: rode npx vitest run tests/gradebook/performance tests/gradebook/operational-workspace tests/gradebook/council-v3 tests/gradebook/settings tests/gradebook/onedrive-sync tests/gradebook/f9-hardening tests/gradebook/live-refresh-readers-v1.test.tsx tests/live-data e depois npm run verify.

**Ganho**

~200 a 250 linhas a menos e uma única política de transporte no navegador.

**Risco / cuidados da correção**

Baixo. É refatoração pura, e os testes de cliente existentes cobrem os casos de borda (abort, limite, 401/403, recusa de resposta divergente). É preciso cuidado com os campos contractVersion e transportVersion, que variam conforme o contrato.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação foi confirmada:
- o `diff` entre performance-dashboard-client-v5.ts e performance-analytics-client-v6.ts mostra só nomes, schemas e o número da versão;
- os 8 arquivos somam 342 linhas (a proposta disse 339);
- há 11 ocorrências de `credentials: 'same-origin'` em src/features/gradebook e 13 em src/platform;
- não existe postJson/fetchJson/postContract em src/shared.

Três problemas no roteiro:
(1) f9-shell-security-hardening.test.ts:125-134 filtra os arquivos que contêm '/api/gradebook/' e 'fetch(', exige pelo menos 5 e exige `cache: 'no-store'` em cada um. Hoje são exatamente 5: operational-workspace-client-v2, relational-performance-client-v2, performance-analytics-client-v6, performance-dashboard-client-v5 e relational-council-client-v3. Com o fetch movido para src/shared/live-data, a contagem cai a 0 e o teste falha. "Validação sem mudar asserções" é impossível, e a guarda precisa ser reescrita para cobrir o helper.
(2) Os clientes não são equivalentes:
- operational-workspace-client-v2.ts:28-33 e year-reset-client-v1.ts:31-38 usam response.json(), sem limite de bytes;
- year-reset não confere pedido/resposta nem `!ok && ready`;
- o Conselho (relational-council-client-v3.ts:17-24) deixa erros de rede e abort propagarem, porque não tem try em volta do fetch;
- os headers Accept diferem.
Um `maxBytes` obrigatório mudaria o comportamento do Conselho e do zerar ano, que são vitais.
(3) O ganho líquido fica em ~180: são 342 linhas hoje, contra ~45 do helper e ~8 wrappers de 12-15 linhas com imports.

</details>

---

### VOL-023 · BAIXA · Arrasto de páginas reimplementado no Horário (DaySliderV3) em vez de reaproveitar useDragSwipeV1, que já serve Notas e Frequência

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/redesign/schedule-page-v3.tsx:232-370`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/schedule-page-v3.tsx#L232-L370) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 50 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V1 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.tsx:1019-1318`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L1019-L1318)<br>[`src/features/student-portal/redesign/frequency-page-v3.tsx:53`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L53)<br>[`src/features/student-portal/redesign/frequency-page-v3.tsx:1268`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/frequency-page-v3.tsx#L1268)<br>[`tests/student-portal/ui/redesign/schedule-page-v3.test.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/redesign/schedule-page-v3.test.tsx) |

**Evidência**

`````tsx
useDragSwipeV1 (student-workspace-v1.tsx:1019-1243, 225 linhas) já é a implementação comum de arrastar e assentar: é usada nas Notas (l.449 e 1687) e na Frequência (frequency-page-v3.tsx:53 e 1268, que importa o hook de dentro do arquivo de 2.099 linhas das Notas). O Horário mantém outra implementação: DaySliderV3 (schedule-page-v3.tsx:234-370, 137 linhas), com tratamento próprio de toque (l.314-346), estados offset e settling, eixo x/y e temporizador de assentamento (SLIDE_MS_V3).
`````

**Problema**

O Horário tem uma lógica de arrasto própria (DaySliderV3), e o hook comum de arrasto mora dentro do arquivo das Notas, o que cria a dependência Frequência → Notas.

**Correção necessária (passo a passo, linha a linha)**

1) Parte segura, que resolve a dependência:
- mover student-workspace-v1.tsx:885-1243 (DRAG_EDGE_PX_V1, DragStepV1, DRAG_IGNORED_V1, TabFollowV1, useTabFollowV1 e useDragSwipeV1, com os auxiliares do intervalo) para src/features/student-portal/shared/drag-swipe-v1.ts;
- exportar o que as Notas usam;
- atualizar os imports em student-workspace-v1.tsx e frequency-page-v3.tsx:53;
- não mover useSlideStageV1.

2) Opcional, só se ficar mais curto:
- acrescentar ao hook a opção onProgress(progress:number, dragging:boolean);
- reescrever o toque de DaySliderV3 (314-342) sobre o hook, com canStep sempre verdadeiro por causa da volta;
- manter wrapWeekdayV3, o bloco 'arriving' (262-292), o ResizeObserver de altura (254-263) e os três painéis.
Se a versão nova não ficar menor, manter DaySliderV3 como está.

3) Validação:
- npx vitest run tests/student-portal/ui/redesign/schedule-page-v3.test.tsx tests/student-portal/ui/redesign/frequency-page-v3.test.tsx tests/student-portal/ui/workspace/student-workspace-v1.test.tsx;
- npm run typecheck;
- teste manual no /ui-preview.html (preview-mouse-swipe-v1): arrastar dias, rolagem vertical intacta, toque perto da borda, movimento reduzido e a troca pelos chips entrando pelo lado certo.

**Ganho**

Cerca de 100 linhas a menos, um só comportamento de gesto no Portal e o fim da dependência Frequência → Notas.

**Risco / cuidados da correção**

Só afeta a navegação por gesto do Horário. Dados, frequência e notas não mudam. O risco é de regressão de toque no celular, que os testes de UI e a revisão no ui-preview precisam cobrir.

<details><summary>Notas da verificação</summary>

Verificador: **Confirmado**
- useDragSwipeV1 está em student-workspace-v1.tsx:1019-1243 e é usado nas Notas (449 e 1687) e na Frequência (frequency-page-v3.tsx:53 e 1268), que o importa do arquivo de 2.099 linhas das Notas.
- DaySliderV3 ocupa schedule-page-v3.tsx:232-370 e tem toque próprio em 314-342.

**Ajustes**
1. O hook depende de constantes, tipos e de useTabFollowV1, definidos em 885-1018 (DRAG_EDGE_PX_V1=24, DragStepV1, DRAG_IGNORED_V1, TabFollowV1). Mover o hook exige mover o bloco 885-1243. useSlideStageV1 (1245-1312) só é usado nas Notas (438, 1682, 1870, 1875) e não precisa sair.
2. Os dois gestos se comportam de forma diferente:
- o hook ignora toques a 24 px da borda (1127-1128), usa amostras de velocidade, descarta o clique depois do arrasto, trata vários dedos e move o DOM direto;
- DaySliderV3 usa offset em estado, limiar de largura/5, três painéis (anterior, atual, próximo) com volta de sexta para segunda, altura via ResizeObserver, entrada pelos chips ('arriving') e informa o progresso aos chips por onDrag.
- O hook não tem callback de progresso genérico (só follow:TabFollowV1). Seria preciso acrescentar uma opção onProgress.
- Sobram só ~30-40 linhas de toque para eliminar; a economia de ~100 linhas é otimista.
3. Os testes de schedule-page-v3.test.tsx:332-337 e 366-371 disparam touchStart/Move/End em .pa3-day-slider com coordenadas fixas e precisam continuar válidos com a zona de borda.

O Horário continua navegável pelos chips, então não há impacto em função vital.

</details>

---

### VOL-024 · BAIXA · CSS do aluno: dois sistemas de animação para os mesmos ícones de disciplina e cadeias de seletores repetidas para vencer o HeroUI

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:741-1033`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L741-L1033) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 350 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V1 |
| Outros locais | [`src/features/student-portal/workspace/student-workspace-v1.css:1347-1490`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L1347-L1490)<br>[`src/features/student-portal/workspace/student-workspace-v1.css:2621-2639`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L2621-L2639)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:308-339`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L308-L339)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:351`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L351)<br>[`src/features/student-portal/redesign/redesign-v3.css:1400-1660`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css#L1400-L1660)<br>[`tests/student-portal/ui/workspace/student-workspace-v1.test.tsx:521`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/workspace/student-workspace-v1.test.tsx#L521)<br>[`tests/student-portal/ui-quality/layout-964.test.ts:5`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui-quality/layout-964.test.ts#L5) |

**Evidência**

`````css
1) Nas Notas, cada disciplina tem uma animação própria de abertura: student-workspace-v1.css:741-1022 traz 13 regras data-motion e 13 @keyframes pa-icon-*, com mais uma lista de prefers-reduced-motion em 2621-2639. O mapa fica em student-workspace-v1.tsx:308-339 (SubjectMotionV1 e SUBJECT_MOTION_V1) e o atributo é aplicado em 351.
2) Os mesmos ícones (redesign/schedule-icons-v3.tsx, via subjectStyleV3) já têm outro conjunto de 18 animações pa3-icon-* para o Horário (redesign-v3.css:1400-1660).
3) Em student-workspace-v1.css, 71 linhas são só a repetição da cadeia `> .tabs__list-container > .tabs__list-container__scroller > .tabs__list[data-orientation='horizontal']`. São 15 regras com seletores de 6 linhas em 1347-1490, só para variar cor de borda e fundo por data-tone.
4) Há 12 blocos @media (prefers-reduced-motion) separados no workspace (106 linhas) e 10 no redesign (131).
5) No total, o CSS do Portal tem 960 linhas de @keyframes (61 animações) e 329 de reduced-motion, 1.289 das 10.022 linhas.
6) O script de classes sem uso achou poucas classes mortas: o volume é de regra, não de lixo.
`````

**Problema**

O CSS do aluno tem uma animação própria por disciplina nas Notas, seletores longos repetidos para vencer o HeroUI e blocos de movimento reduzido espalhados.

**Correção necessária (passo a passo, linha a linha)**

1) [Decisão do responsável] Ícones das Notas: manter só pa-icon-pop (746-748):
- apagar 750-797 (regras data-motion) e 799-1009 (keyframes pa-icon-press até pa-icon-shake), mantendo 1011-1020 (pa-icon-pop);
- apagar o bloco 1029-1033;
- em 2621-2639, reduzir a lista a `.pa-subject-icon--animated > svg, .pa-partials-list .pa-partial-feedback--brilliant`;
- no TSX, apagar SubjectMotionV1 e SUBJECT_MOTION_V1 (308-339) e o atributo data-motion (351);
- ajustar student-workspace-v1.test.tsx:507-521 para verificar a classe pa-subject-icon--animated.
Não usar <Icon live/>, porque as pa3 são laços infinitos.

2) Abas por tom (1347-1490):
- declarar só variáveis com seletor curto, por exemplo `.pa-student-workspace .pa-period-tab[data-tone='good']{--pa-tab-border:#cfe2f6;--pa-tab-bg:#eaf3fc}`;
- manter UMA regra com a cadeia longa terminando em `> .pa-period-tab[data-tone]{border-color:var(--pa-tab-border);background:var(--pa-tab-bg)}`;
- conferir que os tons 'below' e 'needs-work' continuam com as mesmas cores.

3) Juntar os blocos @media (prefers-reduced-motion: reduce) de cada arquivo num único bloco no fim, com os seletores mais específicos que iniciam animações (ver o comentário em 2619-2620).

4) Validação:
- npx vitest run tests/student-portal/ui-quality tests/student-portal/ui/workspace tests/student-portal/ui/redesign;
- revisão visual em `npm run dev:student-portal` → /ui-preview.html a 360px e no desktop, com e sem movimento reduzido;
- nenhum <style> embutido, portanto sem mudança de CSP.

**Ganho**

Cerca de 400 linhas de CSS e TSX a menos e um único padrão de animação por ícone. As cores de aba ficam editáveis num ponto só.

**Risco / cuidados da correção**

Não afeta nenhuma função vital (notas, login, publicação continuam iguais), mas muda a aparência: a animação por disciplina foi desenhada e aprovada pelo responsável. A parte 2 (variáveis) e a 3 (juntar reduced-motion) não mudam nada visível. A parte 1 depende do gosto do responsável.

<details><summary>Notas da verificação</summary>

Verificador: **Confirmado**
- student-workspace-v1.css (2.639 linhas) tem 13 @keyframes pa-icon-* (799-1020) e as regras data-motion em 750-797.
- O mapa SUBJECT_MOTION_V1 fica em student-workspace-v1.tsx:308-339 e o atributo é aplicado em 351.
- tests/student-portal/ui/workspace/student-workspace-v1.test.tsx:507-521 espera data-motion='spin'.
- A cadeia '> .tabs__list-container > .tabs__list-container__scroller' aparece 49 vezes; em 1347-1380 só varia a cor de borda e de fundo por data-tone.
- layout-964.test.ts:7-17 só exige as substrings e os regex de largura e flex, e eles continuam satisfeitos com variáveis.
- contrast.test.ts lê outro arquivo (shared/accessibility-v1.css).

**Ajustes**
1. redesign-v3.css tem 17 @keyframes pa3-icon-*, não 18.
2. As pa3 são laços infinitos de ícone 'ao vivo' no Horário (p.ex. redesign-v3.css:1395-1402, 'infinite'). As pa-icon são de abertura, uma vez. São propósitos diferentes, então não é duplicação literal, e a opção b (usar <Icon live/>) muda a semântica.
3. Os totais '10.022 linhas / 61 animações' incluem o CSS do ADM do Portal: find src -path '*student-portal*' -name '*.css' dá 10.022 linhas e 87 @keyframes. Só o Portal do aluno (src/features/student-portal + src/student-portal) tem 7.385 linhas.
4. Faltou o bloco reduced-motion de 1029-1033 ('.pa-subject-icon--animated[data-motion] > svg'), que deixa de casar se o atributo sair.
5. O comentário em 2619-2620 avisa que a especificidade importa. Ao juntar os blocos reduced-motion, os seletores precisam manter especificidade igual ou maior que a das regras que iniciam as animações.

Não afeta função vital. A parte 1 muda a aparência aprovada, por isso 'avaliar'. As partes 2 e 3 não mudam nada visível.

</details>

---

### VOL-025 · BAIXA · Saúde do sistema: quatro leitores de UI e quatro respostas HTTP com a mesma lógica copiada

| Campo | Valor |
|---|---|
| Local | [`src/platform/system-health-history-panel-v1.tsx:44-153`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-history-panel-v1.tsx#L44-L153) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 550 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V3 |
| Outros locais | [`src/platform/system-health-signals-panel-v1.tsx:30-104`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-signals-panel-v1.tsx#L30-L104)<br>[`src/platform/system-health-capacity-panel-v1.tsx:66-131`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-capacity-panel-v1.tsx#L66-L131)<br>[`src/platform/system-health-on-demand-v1.tsx:21-94`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/platform/system-health-on-demand-v1.tsx#L21-L94)<br>[`server/platform/system-health-http-v1.ts:116-164`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/system-health-http-v1.ts#L116-L164)<br>[`tests/observability/`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability) |

**Evidência**

`````tsx
Já existe um leitor genérico: Reader<T> em src/platform/system-health-on-demand-v1.tsx:21-94, usado por providers-panel e review-panel.

Mesmo assim, três painéis repetem a mesma máquina: classe de erro de acesso, AbortController, healthDeadlineV1(fetch POST same-origin no-store redirect:error), 401/403 → denied, readHealthJsonV1 com limite de bytes, validação, setState, finally, useEffect com pagehide e relógio de 15 s.
- history-panel: linhas 44-73 e 101-153
- signals-panel: linhas 30-104
- capacity-panel: linhas 14 e 66-131

No servidor, server/platform/system-health-http-v1.ts:116-164 tem historyReplyV1, signalsReplyV1, capacityReplyV1 e reviewReplyV1, que só diferem no método do binding, no validador e no vazio 'unconfigured'.

Nos testes (tests/observability: 30 arquivos, 3.990 linhas), cada recurso tem 4 a 5 arquivos que repetem os mesmos casos: 'loads only on explicit opening', 'cancels pending read on closing and discards late response', 'clears on pagehide', 'rejects unexpected field', 'authorizes before RPC/no-store', 'preserves older backends'. Alguns exemplos: portal-signals-* soma 581 linhas, portal-capacity-* 542 e system-health-history-* 459.

No total, o recurso tem cerca de 3.260 linhas de produção (UI 1.925, servidor 475, contratos cerca de 860) e 3.990 de testes.
`````

**Problema**

Cada novo sinal de monitoramento copiou cerca de 70 linhas de leitor, uma função HTTP e 3 a 4 testes de comportamento genérico. Correções de cancelamento, visibilidade e negação precisam ser feitas em 4 lugares, e as variações já divergem (capacity aborta ao esconder a aba; signals não).

**Correção necessária (passo a passo, linha a linha)**

1) Extrair o Reader de system-health-on-demand-v1.tsx:21-94 para um hook src/platform/use-health-read-v1.ts. Parâmetros: { route, bytes, validate, onDenied, deadlineMs, body(cursor) }. Retorno: { state, now, read(cursor) }. Definir uma única política de pagehide e visibilidade.
2) Reescrever HistoryReader, SignalReader e CapacityReader para usar o hook, mantendo em cada painel só mensagens, filtro e tabela. A fronteira de página do histórico (boundary) fica no painel.
3) No servidor, trocar as 4 funções de system-health-http-v1.ts:116-164 por uma tabela { history: { call: 'monitoringHistory', valid: isPortalHistoryV1, empty: emptyPortalHistoryV1, paged: true }, ... } e uma única replyV1.
4) Testes:
   - criar um teste do hook com abort, resposta atrasada, pagehide, denied e campo inesperado
   - reduzir portal-signals-ui-v1, portal-capacity-ui-v1, system-health-history-ui-v1 e system-health-history-pagination-v1 ao que é específico de cada painel
   - converter system-health-http-v1, system-health-production-http-v1, system-health-history-http-v1, portal-signals-http-v1, portal-capacity-http-v1 e health-review-http-v1 em it.each para autorização, no-store, unconfigured e resposta inválida
5) Validar com npm test tests/observability, npm run verify e a página Saúde aberta no navegador, com histórico paginado, ocorrências e medição.

**Ganho**

Cerca de 550 linhas a menos (cerca de 220 de produção, cerca de 330 de testes) e uma só implementação do protocolo de leitura sob demanda.

**Risco / cuidados da correção**

Baixo e médio. Diferenças sutis entre painéis (visibilidade, fronteira de paginação, prazos de 5 s e 6 s) precisam ser preservadas ou harmonizadas de propósito. Não afeta auditoria nem a coleta, só a leitura no ADM.

<details><summary>Notas da verificação</summary>

Verificador: A duplicação existe como descrita.

- Reader<T> genérico: system-health-on-demand-v1.tsx:21-94.
- Os três leitores repetem a mesma máquina: AbortController, healthDeadlineV1 com POST same-origin, no-store e redirect:error; 401/403 → denied; readHealthJsonV1 com limite; validação; finally; pagehide; relógio de 15 s.
  - HistoryReader: fetchHistory nas linhas 44-73 e componente nas 95-153 (a proposta diz 101; o componente começa na 95)
  - SignalReader: linhas 30-104
  - CapacityReader: linhas 14 e 66-131
- As variações já divergem:
  - capacity tem handler de visibilitychange que aborta ao esconder a aba (cerca das linhas 118-121); signals e history só reagem a pagehide
  - prazos de 5000 ms nos painéis contra 6000 ms no Reader genérico
- No servidor, historyReplyV1, signalsReplyV1, capacityReplyV1 e reviewReplyV1 (system-health-http-v1.ts:116-164) só diferem no método do binding, no validador e no vazio 'unconfigured'.

Correções de números (não mudam a conclusão):
- system-health-history-* soma 561 linhas, não 459. portal-signals-* (581) e portal-capacity-* (542) conferem.
- src/platform/system-health-*.tsx somam 1.700 linhas. O servidor soma 475 (227+131+117), como dito.
- tests/observability tem 30 arquivos e 3.990 linhas, como dito.

O recurso é monitoramento no ADM, não auditoria exigida por segurança nem coleta. Desde que os casos de autorização sejam mantidos no it.each, como o roteiro prevê, nada vital é afetado.

</details>

---

### VOL-026 · BAIXA · Previews só locais (login-preview e servidor falso do ADM do Portal) somam 1.344 linhas fora do produto publicado

| Campo | Valor |
|---|---|
| Local | [`src/student-portal-admin-preview/preview-fetch-v1.tsx:1-928`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal-admin-preview/preview-fetch-v1.tsx#L1-L928) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 1344 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V1 |
| Outros locais | [`src/student-portal/login-preview-main.tsx:1-401`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/login-preview-main.tsx#L1-L401)<br>[`src/student-portal/login-preview.html:1-15`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/student-portal/login-preview.html#L1-L15)<br>[`src/adm-preview/main.tsx:6-9`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/adm-preview/main.tsx#L6-L9)<br>[`vite.admin-preview.config.ts:9-43`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/vite.admin-preview.config.ts#L9-L43)<br>[`package.json:8`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json#L8)<br>[`tests/student-portal/ui/redesign/one-preview-v3.test.ts:22-27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/redesign/one-preview-v3.test.ts#L22-L27) |

**Evidência**

`````tsx
preview-fetch-v1.tsx (928 linhas) é um servidor falso de todas as leituras e comandos do ADM do Portal:
- só é importado por src/adm-preview/main.tsx:6-9, aberto por `npm run dev:admin-preview` (package.json:8);
- importa fixtures de teste para dentro de src (l.6-11: tests/student-portal/ui/overview/fixtures-v1 e ui/settings/fixtures-v1);
- nenhum teste o importa (Grep).

src/student-portal/login-preview-main.tsx (401) e login-preview.html (15) se descrevem nas linhas 22-27 como "Login preview only... Nothing here ships in the Portal bundle (index.html never loads it)". vite.student-portal.config.ts não define input extra, então só o index.html vai para o build.

Por outro lado, ui-preview.html com portal-demo-app-v1.tsx é pedido explícito do responsável (tests/student-portal/ui/redesign/one-preview-v3.test.ts:4: "Owner request 01/11/2026: one Portal preview") e é reaproveitado pela demo pública. Esse fica fora desta proposta.
`````

**Problema**

Duas prévias só locais somam 1.344 linhas fora do produto publicado: o login-preview do Portal e o servidor falso do ADM do Portal. O código de src passa a depender de fixtures de tests/.

**Correção necessária (passo a passo, linha a linha)**

Só com decisão do responsável. As duas opções são independentes.

A) Login preview:
- apagar src/student-portal/login-preview.html e src/student-portal/login-preview-main.tsx;
- em tests/student-portal/ui/redesign/one-preview-v3.test.ts:27, mudar o esperado para ['index.html','ui-preview.html'].

B) Parte Portal e Reconciliação do preview do ADM:
- apagar src/student-portal-admin-preview/preview-fetch-v1.tsx e src/student-portal-admin-preview/assets/;
- em src/adm-preview/main.tsx, remover o import (6-9), o desvio de operational-workspace (99-104), a função reconciliationV1 que chama previewReconciliationV1 (por volta de 140-150) e as rotas 236-237 e 246-247. Esses endpoints passam a responder 503 por unansweredV1, como descrito em main.tsx:14-17;
- em vite.admin-preview.config.ts, remover localPreviewPhotos (9-43) e a entrada no array plugins (47), além dos imports existsSync, readFileSync e Plugin que ficarem sem uso;
- em .gitignore:17-18, remover local-data.json e local-photos/.
- Não tocar em src/adm-preview/groups-preview-v1.ts, onedrive-sync-preview-v1.ts e audit-preview-v1.ts, nem em build/adm-preview-gradebook-v1.ts.

Validação:
- npm run lint;
- npm run typecheck (tsconfig.app.json inclui src; tsconfig.server.json inclui vite.admin-preview.config.ts);
- npm test;
- npm run verify:build;
- `npm run dev:admin-preview` precisa abrir o Centro, com o Painel do Aluno e a Reconciliação mostrando o estado de indisponível.

**Ganho**

1.344 linhas a menos no escopo (mais cerca de 35 de config) e fim da dependência de src em tests/. Mudanças de contrato do ADM deixam de exigir atualizar um servidor falso.

**Risco / cuidados da correção**

Não afeta produção nem gates de deploy. O responsável ou os agentes podem usar essas telas para revisar o ADM e o login sem tocar no ambiente real; sem elas, a revisão visual passa a exigir o ambiente real ou o ui-preview. Por isso é decisão do responsável.

<details><summary>Notas da verificação</summary>

Verificador: Medições wc -l confirmadas: preview-fetch-v1.tsx 928, login-preview-main.tsx 401 e login-preview.html 15, total 1.344.

**Nada disso chega à produção**
- vite.student-portal.config.ts não define input de rollup: a raiz é src/student-portal e só o index.html vai para o build.
- O comentário de login-preview-main.tsx:22-27 confirma isso.
- preview-fetch só é importado por src/adm-preview/main.tsx:6-9, aberto por `npm run dev:admin-preview` (package.json:8) via adm-preview.html.
- Ele importa tests/student-portal/ui/overview/fixtures-v1 e ui/settings/fixtures-v1 (linhas 6-11) e o asset assets/synthetic-student-portrait.webp (linha 91).

Como não existe função vital em jogo, troquei vital_impact para 'nenhum'. A retirada continua sendo decisão do responsável: as prévias estão em manutenção ativa (último commit em preview-fetch: fc6ceb2, 17/11/2026) e docs/gradebook/REPORTS_RETIREMENT_20261010.md:37 cita dev:admin-preview como forma de revisar a interface.

**Roteiro B incompleto**
main.tsx usa o preview em mais pontos do que a proposta cita:
- 99-104 (operational-workspace para #/painel-do-aluno);
- reconciliationV1, por volta de 140-150, que chama previewReconciliationV1;
- 236-237 (/api/student-portal/ e /api/student-photos/);
- 246-247 (/api/student-reconciliation/v1).
Sem eles, a página de Reconciliação de alunos (Banco de Notas/Relação) também perde a prévia, não só o Portal.

Quem continua dependendo de src/adm-preview: groups-preview-v1 em tests/platform-groups-setting-ui-v1.test.tsx:12 e tests/platform-group-rules-setting-ui-v1.test.tsx:12; onedrive-sync-preview-v1 em tests/gradebook/onedrive-sync/*.

</details>

---

### VOL-027 · BAIXA · CSS do shell do ADM em camadas de ajuste (.platform-shell--v2 em 114 ocorrências, 13 blocos de 901px) + seletores mortos e blocos repetidos

| Campo | Valor |
|---|---|
| Local | [`src/styles.css:679-2141`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/styles.css#L679-L2141) |
| Categoria | simplificacao |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 300 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V4 |
| Outros locais | [`src/App.tsx:493-539`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/App.tsx#L493-L539)<br>[`src/features/student-portal-admin/overview/student-operations-v1.css:1-6`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/overview/student-operations-v1.css#L1-L6),103-108<br>[`src/features/student-portal-admin/accounts/student-accounts-v1.css:60-63`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/accounts/student-accounts-v1.css#L60-L63),247-249,417<br>[`src/features/student-portal-admin/shared/admin-page-v1.css:96`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/shared/admin-page-v1.css#L96)<br>[`src/features/student-portal-admin/credentials/student-credentials-v1.css:31`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/credentials/student-credentials-v1.css#L31)<br>[`src/features/student-portal-admin/settings/student-settings-v1.css:256`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/student-settings-v1.css#L256),335<br>[`tests/ui-hardening.test.ts:68`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/ui-hardening.test.ts#L68),86<br>[`tests/student-portal/ui-quality/layout-819.test.ts:33-35`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui-quality/layout-819.test.ts#L33-L35) |

**Evidência**

`````css
Em src/styles.css (2.141 linhas), 136 das 330 regras redefinem um seletor já definido no arquivo (599 linhas nessas regras). `.platform-shell--v2` aparece 114 vezes. Esse modificador só é aplicado em App.tsx:493; os outros usos de `platform-shell` (App.tsx:133,146,245,284,657) são telas de login e erro, sem `.shell-tools` nem `.shell-topbar`, que só existem em App.tsx:498-539. Por isso o qualificador é redundante.

As regras base são sobrescritas mais adiante. `.shell-tools .platform-search-desktop` é definido nas linhas 712-715 e 739-777 (bloco de 1500px) e redefinido nas versões v2 em 1390-1410, 1583-1600, 1696-1708 e 1736-1746.

Há 13 blocos `@media (min-width: 901px)` separados (1330, 1547, 1607, 1661, 1673, 1713, 1816, 1880, 1970, 2004, 2010, 2031…) e 7 blocos `(max-width: 900px)` (816, 1122, 1416, 1853, 1891, 1904, 2113). Os comentários de seção mostram ajustes anexados ao longo do tempo (1660 'Less room between the edges…', 1695 'The search shows no key hint…', 1712 'The top of the site is as tall as…').

Seletores sem uso, confirmados com busca por palavra inteira fora do CSS:
- `.pa-operations` (student-operations-v1.css:1-6);
- `.pa-context-controls` (student-operations-v1.css:103-108);
- `.pa-account-class-filter` (student-accounts-v1.css:60-63, 247-249 e o seletor da 417).

Há também 20 grupos de blocos de 3 ou mais declarações idênticos entre arquivos (~139 linhas). Exemplos: student-credentials-v1.css:31 = student-settings-v1.css:256 e :335 = admin-page-v1.css:96; school-bells-editor-v1.css:6 = school-calendar-editor-v1.css:13.
`````

**Problema**

No shell do ADM, regras base são sobrescritas depois, em vários blocos de media query, com o qualificador redundante .platform-shell--v2. Também há seletores mortos e blocos repetidos.

**Correção necessária (passo a passo, linha a linha)**

Fazer em um PR separado, com comparação de screenshots.
1) Remover o prefixo '.platform-shell--v2 ' apenas dos seletores .shell-*. Manter o prefixo em .gradebook-area-nav, .pa-admin-header, .platform-page-header e .pa-area-tabs, ou provar que nenhuma regra de admin-page-v1.css ou de outros CSS passa a vencer com a especificidade menor.
2) Fundir regra base e override com scripts/sonar/css-merge-duplicates.py src/styles.css --disjoint scripts/sonar/css-disjoint-adm-v1.json, seguindo docs/sonar-limpeza.md (lightningcss e comparação de estilos calculados no navegador). Atualizar no JSON os pares que citam '.platform-shell--v2', se os seletores mudarem.
3) Media queries: fundir só os 12 blocos '(min-width: 901px)' puros (1330, 1547, 1607, 1661, 1673, 1713, 1816, 1880, 1970, 2004, 2010, 2031), e apenas quando nenhuma regra intermediária (1539 min-width:1000px, 1707 reduced-motion e as regras soltas entre eles) tocar a mesma propriedade no mesmo elemento. Nunca fundir o 1534 (901–1279px). Aplicar o mesmo critério aos 7 blocos max-width 900 (816, 1122, 1416, 1853, 1891, 1904, 2113).
4) Apagar .pa-operations (student-operations-v1.css:1-6), .pa-context-controls (:103-108) e .pa-account-class-filter (student-accounts-v1.css:60-63 e 247-249, e o item na lista da 417), e remover os pares correspondentes de css-disjoint-adm-v1.json.
5) Mover os blocos idênticos das telas de configuração para utilitários em src/features/student-portal-admin/shared/admin-page-v1.css, já importado por student-portal-admin-page.tsx:46 e reconciliation-surface-v1.tsx:16.
6) Testes: atualizar platform-navigation-v2.test.ts:161 para o novo seletor. Manter '.shell-main--service {' como primeira regra solta com 'max-width: none;' (desktop-workspace-spacing.test.ts:16). Conferir ui-hardening.test.ts:68,72,86, layout-819.test.ts:33-35, f9-shell-security-hardening.test.ts:109 e performance-dashboard-v5-ui.test.ts:34-36,86-87.
7) Conferência visual no preview do ADM (npm run dev:admin-preview) em 375, 900, 901, 1000, 1279, 1280 e 1500 px: barra superior, busca recolhida e expandida, coluna lateral recolhida, drawer de celular e abas. Rodar npm run lint, npm run format:check e npm run verify.

**Ganho**

~350 linhas a menos (styles.css ~250, seletores mortos ~20, blocos repetidos ~80) e um CSS do shell em que cada propriedade tem um único lugar.

**Risco / cuidados da correção**

Risco só visual: uma fusão na ordem errada da cascata pode mudar o espaçamento ou a busca do topo em alguma largura. Não toca a CSP, porque não há estilo embutido novo. Fazer em PR separado, com comparação de screenshots antes e depois.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado: styles.css tem 2.141 linhas e '.platform-shell--v2' aparece 114 vezes. O modificador só é aplicado em App.tsx:493; os outros platform-shell (133, 146, 245, 284, 657) são telas de login e erro, e .shell-tools/.shell-topbar só aparecem em App.tsx:498-539. Os seletores mortos .pa-operations, .pa-context-controls e .pa-account-class-filter só aparecem em CSS e em scripts/sonar/css-disjoint-adm-v1.json; não há uso em tsx, ts ou html. Correções ao roteiro:
(1) Só 12 blocos são '@media (min-width: 901px)' puros. O da linha 1534 é '(min-width: 901px) and (max-width: 1279px)' e não pode ser fundido com eles. Entre eles há blocos sobrepostos ((min-width: 1000px) em 1539, reduced-motion em 1707 e max-900 em 1853, 1891 e 1904), então fundir tudo num bloco só pode alterar a cascata.
(2) Nem todo uso do qualificador é .shell-*: há .gradebook-area-nav, .pa-admin-header e .platform-page-header, que competem com admin-page-v1.css. Ao tirar o prefixo, a especificidade cai de (0,3,0) para (0,2,0).
(3) tests/platform-navigation-v2.test.ts:161 exige o literal '.platform-shell--v2 .shell-aside {' e vai quebrar; tests/gradebook/ui/desktop-workspace-spacing.test.ts:8-9,16 lê a primeira ocorrência de '.shell-main--service {'.
(4) scripts/sonar/css-disjoint-adm-v1.json tem pares com '.platform-shell--v2' e com os seletores mortos.
(5) Já existe ferramenta e método documentados para fundir CSS com segurança (scripts/sonar/css-merge-duplicates.py --disjoint e docs/sonar-limpeza.md, #1330/#1341) e devem ser reutilizados.
O risco é só visual, no shell do ADM.

</details>

---

### VOL-028 · BAIXA · Setup de teste copiado entre arquivos irmãos e cenários iguais em PGlite e PostgreSQL nativo

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/council-v3/relational-council-ui-v3.test.ts:9-308`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-ui-v3.test.ts#L9-L308) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 450 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V4 |
| Outros locais | [`tests/gradebook/council-v3/relational-council-review-fixes-v3.test.ts:8-332`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-review-fixes-v3.test.ts#L8-L332)<br>[`tests/student-portal/admin/security-outbox-1102.postgres.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/security-outbox-1102.postgres.ts)<br>[`tests/student-portal/security/security-outbox-1102.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/security-outbox-1102.test.ts)<br>[`tests/student-portal/admin/audit-entities-1102.postgres.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/audit-entities-1102.postgres.ts)<br>[`tests/student-portal/security/audit-entities-1102.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/audit-entities-1102.test.ts)<br>[`tests/student-photos/panel-retry-v1.test.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/panel-retry-v1.test.tsx)<br>[`tests/student-photos/panel-review-v1.test.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-photos/panel-review-v1.test.tsx)<br>[`tests/observability/portal-capacity-ui-v1.test.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/observability/portal-capacity-ui-v1.test.tsx)<br>[`tests/student-portal/admin/read-cases-v2.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/read-cases-v2.ts) |

**Evidência**

`````ts
Duplicação medida com janelas de 8 linhas significativas: 4.894 linhas de teste repetem trechos de outro arquivo. Maiores pares:
- council-v3/relational-council-review-fixes-v3.test.ts × relational-council-ui-v3.test.ts: 502 janelas. Comparando review-fixes 8-332 com ui 9-308, só 27 linhas diferem, ou seja, ~298 linhas idênticas de servidor falso, montagem e helpers.
- admin/security-outbox-1102.postgres.ts × security/security-outbox-1102.test.ts: 154 janelas. É o mesmo cenário em PGlite e em nativo; comparando 30-169 com 1-123, só 37 linhas diferem.
- import/relational-multiyear-rr-v1 × revisions/import-revisions-v1: 136.
- council-v3/relational-council-service-v3 × revisions/council-revisions-v1: 82.
- student-photos/panel-retry-v1 × panel-review-v1: 78.
- portal-expiry-v2 × portal-schedule-v1 × portal-incidents-v1: 48 + 36 + 36.
- observability/portal-capacity-ui-v1 × portal-signals-ui-v1: 46.
- audit-entities-1102 existe nas duas camadas, como o outbox.
O projeto já tem o modelo certo: read-cases-v2.ts é compartilhado por read-v2.test.ts (PGlite) e read-v2.postgres.ts (nativo).
`````

**Problema**

O setup de testes do Conselho, do outbox de segurança e de telas irmãs está copiado em dois ou três arquivos.

**Correção necessária (passo a passo, linha a linha)**

1) Extrair de relational-council-ui-v3.test.ts:9-297 para tests/gradebook/council-v3/council-ui-fixture-v3.ts uma função createCouncilUiFixtureV3(), chamada no topo de cada arquivo de teste. Ela registra beforeEach/afterEach, cria host/root/fetchMock por instância (sem singleton exportado) e devolve mount, select, fill, click, button, openMeeting e o servidor falso. Usar nos dois arquivos (~290 linhas).
2) Criar tests/student-portal/security/security-outbox-cases-1102.ts no formato de read-cases-v2.ts: uma função que recebe { query, exec } e registra os it(). Chamá-la em security/security-outbox-1102.test.ts (PGlite) e em admin/security-outbox-1102.postgres.ts (nativo). Parametrizar as 37 linhas que diferem, como a leitura de ACL e a criação do banco (~90 linhas). Não incluir audit-entities-1102, que diverge por completo; tratar à parte se valer a reescrita.
3) Extrair o helper comum de revisões (relational-multiyear-rr-v1 × import-revisions-v1; relational-council-service-v3 × council-revisions-v1) para tests/gradebook/revision-fixture-v1.ts.
4) Em panel-retry/review (fotos), portal-capacity/signals (observabilidade) e portal-expiry/schedule/incidents (Portal), extrair só o render e os helpers para um *-fixture-v1.ts por pasta. Manter vi.hoisted/vi.mock em cada arquivo de teste.
5) Validar: npx vitest run nas pastas afetadas, com a mesma contagem de testes antes e depois; npm run test:student-portal-postgres para a suíte nativa do outbox; npm run verify.

**Ganho**

−~650 linhas (Conselho ~290, outbox/entidades ~150, revisões ~100, fotos/observabilidade/Portal ~110) e um único ponto de manutenção por fixture.

**Risco / cuidados da correção**

Baixo. Nenhum it() é removido, só o setup muda de lugar. É preciso cuidado com o estado de módulo compartilhado (variáveis let host/pg): cada arquivo deve criar o seu por fábrica, não por singleton exportado.

<details><summary>Notas da verificação</summary>

Verificador: Conselho confirmado: comparando review-fixes 8-332 com ui 9-308, só 27 linhas de diff diferem. Outbox também: security-outbox postgres 30-169 contra PGlite 1-123 dá 37 linhas diferentes. read-cases-v2.ts é de fato compartilhado por read-v2.test.ts e read-v2.postgres.ts. Três correções:
(1) audit-entities-1102 não está duplicado no texto: os 143 + 187 linhas das duas versões dão 330 linhas de diff, ou seja, diferem por completo. Compartilhar exigiria reescrever o cenário, não extrair.
(2) panel-retry-v1 e panel-review-v1 usam vi.hoisted/vi.mock no topo (linhas 8-24). Essas chamadas são içadas por arquivo e não podem ir para um módulo de fixture importado, então só o render e os helpers podem ser extraídos (~40 linhas).
(3) O Conselho usa beforeEach/afterEach com estado de módulo (let host/root/current/requests/fetchMock, linhas 89-93 e 96-246). A fixture precisa ser uma fábrica que registra os hooks no arquivo que a chama.
Nenhum it() é removido e nenhuma função vital é afetada. A economia realista é ~450 linhas.

</details>

---

### VOL-029 · BAIXA · Dois testes de interface do Conselho copiam ~300 linhas de dados e utilitários de montagem

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/council-v3/relational-council-ui-v3.test.ts:14-308`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-ui-v3.test.ts#L14-L308) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 250 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V2 |
| Outros locais | [`tests/gradebook/council-v3/relational-council-review-fixes-v3.test.ts:12-331`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/council-v3/relational-council-review-fixes-v3.test.ts#L12-L331) |

**Evidência**

`````ts
O detector de janelas de 8 linhas significativas acusa 226 janelas iguais entre relational-council-review-fixes-v3.test.ts (491 linhas) e relational-council-ui-v3.test.ts (397 linhas). Esse par concentra a maior parte da duplicação dos testes do Banco (1.355 linhas duplicadas, 4,6%).

Os mesmos símbolos aparecem nas mesmas posições:
- ui-v3: grade (14), student (19), nonEligible (43), workspace() (57), reply (94), settle (252), waitFor (257), mount (264), select (273), click (285), fill (293);
- review-fixes: as linhas 12, 17, 41, 55, 92, 250, 255, 262, 271, 283 e 291.

`diff` entre as primeiras 260 linhas mostra só 2 imports a mais.
`````

**Problema**

Qualquer mudança no contrato do Conselho V3 exige editar os mesmos dados de teste em dois lugares. Já existe uma divergência pequena (o predicate em waitFor).

**Correção necessária (passo a passo, linha a linha)**

1) Crie tests/gradebook/council-v3/council-ui-harness-v3.ts. Mova para lá grade, student, nonEligible, workspace(), reply, settle, waitFor, mount, select, click, fill, button, isDisabled, nativeDecision e openMeeting, que estão nas linhas 12-331 de review-fixes.

2) Os dois arquivos passam a importar desse módulo e mantêm só os describe e it próprios.

3) Como alternativa, una os dois arquivos em um só com dois describe.

Validação: npx vitest run tests/gradebook/council-v3, com o mesmo número de testes antes e depois.

**Ganho**

~250 linhas de teste a menos e uma única fonte de dados sintéticos do Conselho.

**Risco / cuidados da correção**

Baixo. Mexe só nos testes. O Conselho e a sua cobertura ficam iguais.

<details><summary>Notas da verificação</summary>

Verificador: Duplicação confirmada:
- o `diff` entre as linhas 1-260 de relational-council-ui-v3.test.ts (397 linhas) e 1-258 de relational-council-review-fixes-v3.test.ts (491 linhas) mostra só 2 imports a mais no primeiro (readFileSync e requestRelationalCouncilV3);
- os helpers settle, waitFor, mount, select, click e fill (ui 252-307 e review 250-305) são idênticos: o diff não acusa nada antes do primeiro describe;
- grade, student, nonEligible, workspace(), reply e o beforeEach com stubs de matchMedia/ResizeObserver também se repetem;
- button, isDisabled, nativeDecision e openMeeting (review 307-331) existem só no segundo arquivo.

Uma correção: a "divergência no predicate de waitFor" não existe, porque o diff das duas versões é vazio.

Uma cautela técnica: o bloco compartilhado inclui beforeEach/afterEach e estado mutável de módulo (o host montado). No harness, eles devem virar uma função de instalação chamada por cada arquivo, em vez de hooks no topo do módulo importado.

Só testes mudam. O Conselho não é afetado.

</details>

---

### VOL-030 · BAIXA · Testes que congelam texto de documentos e de código-fonte, mais documentação histórica (D1, history/) que eles prendem

| Campo | Valor |
|---|---|
| Local | [`tests/gradebook/integration/final-1-documentation.test.ts:1-243`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/final-1-documentation.test.ts#L1-L243) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 900 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V2 |
| Outros locais | [`tests/gradebook/integration/current-project-state-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/current-project-state-v1.test.ts)<br>[`tests/gradebook/integration/wave-15-implementations.integration.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-15-implementations.integration.test.ts)<br>[`tests/gradebook/integration/wave-16-final-integration.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-16-final-integration.test.ts)<br>[`tests/gradebook/integration/wave-17-final-integration.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-17-final-integration.test.ts)<br>[`tests/gradebook/integration/wave-18-final-integration.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-18-final-integration.test.ts)<br>[`tests/gradebook/integration/wave-19-final-integration.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-19-final-integration.test.ts)<br>[`tests/gradebook/integration/wave-21-assessment-fidelity-integration.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-21-assessment-fidelity-integration.test.ts)<br>[`tests/gradebook/integration/wave-22-final-integration.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/wave-22-final-integration.test.ts)<br>[`tests/gradebook/integration/historical-memory-boundary-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/historical-memory-boundary-v1.test.ts)<br>[`tests/gradebook/integration/retired-unmounted-frontends-666.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/integration/retired-unmounted-frontends-666.test.ts)<br>[`tests/gradebook/contracts/contract-version-map-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/contracts/contract-version-map-v1.test.ts)<br>[`tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance-ui/performance-dashboard-v5-ui.test.ts)<br>[`tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/audit-workspace-ui/retired-audit-workspace-v1.test.ts)<br>[`tests/gradebook/import/legacy-import-runtime-cleanup-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/import/legacy-import-runtime-cleanup-v1.test.ts)<br>[`server/gradebook/application/read-models/performance/performance-dashboard-v5.ts:40-42`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-dashboard-v5.ts#L40-L42)<br>[`docs/gradebook/history/`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/history)<br>[`docs/gradebook/D1_RUNTIME.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/D1_RUNTIME.md)<br>[`docs/gradebook/LEGACY_RUNTIME_970.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/gradebook/LEGACY_RUNTIME_970.md) |

**Evidência**

`````ts
Na pasta tests/gradebook/integration (1.177 linhas), a maioria dos arquivos só lê documentos ou fontes com readFileSync e confere texto com toContain:
- final-1-documentation.test.ts:30-44 exige strings exatas em PROJECT_STATE.yaml e confere o hash git de docs/gradebook/history;
- current-project-state-v1.test.ts (297) valida o YAML com zod;
- wave-15 a wave-22 (431 linhas) conferem trechos de código e que arquivos removidos continuam ausentes.

No mesmo padrão:
- contracts/contract-version-map-v1.test.ts (41) lê CONTRACT_VERSION_MAP.md;
- performance-ui/performance-dashboard-v5-ui.test.ts (97) tem 48 toContain sobre JSX e CSS, por exemplo `expect(page).toContain('className="min-w-28"')` e `expect(styles).toContain('margin-top: 0.25rem')`;
- a produção até precisou se adaptar a isso. performance-dashboard-v5.ts:40-42 traz o comentário "// A UI test reads this exact comparison in the source." e um // NOSONAR;
- audit-workspace-ui/retired-audit-workspace-v1 (42) e import/legacy-import-runtime-cleanup-v1 (47) só conferem existsSync(...) === false de arquivos removidos.
Soma desses testes: ~1.301 linhas.

Documentação histórica presa por eles:
- docs/gradebook/history/ tem 11 arquivos e 1.863 linhas;
- D1_*.md tem 951 linhas e se declara "Documento histórico" (D1_RUNTIME.md:7);
- LEGACY_RUNTIME_970.md tem 312.
`````

**Problema**

Há testes frágeis que só conferem texto de documentos e de código-fonte. Mas vários dos arquivos listados também carregam guardas de comportamento, privacidade, autorização e inventário de migrations que não existem em outro lugar.

**Correção necessária (passo a passo, linha a linha)**

1) Antes de apagar qualquer arquivo, crie tests/gradebook/integration/runtime-guards-v1.test.ts (~80 linhas) e mova para ele, sem afrouxar nada:
- uma única vez, a guarda "um bridge por endpoint e rotas retiradas fora de functions/[[path]].ts" (wave-16:12-31, wave-17:47-70, wave-15:14-21, retired-audit-workspace-v1:20-26 e legacy-import-runtime-cleanup-v1:35-41, incluindo os handlers legados de importação);
- a proibição de localStorage/sessionStorage/indexedDB/caches e de retry silencioso nos arquivos fora das raízes do f9: src/platform/gradebook-year-provider.tsx, gradebook-workspace-shell.tsx, gradebook-council-surface.tsx, src/platform/pages.tsx e src/features/student-portal-admin/accounts/accounts-client-v2.ts;
- a exigência de `authorizeGradebookRuntimeV1(session, ['desempenho'])` em performance-routes-v1.ts.

2) Mova o teste comportamental de wave-21 (linhas 21-49) para tests/gradebook/source/synthetic-source.test.ts.

3) Mantenha current-project-state-v1.test.ts pelo menos nos casos 84-252 (inventário de migrations aplicadas e candidatas). Pode reduzir os casos 253-297.

4) Depois disso, apague:
- final-1-documentation.test.ts;
- wave-15, wave-16, wave-17, wave-18, wave-19, wave-21 e wave-22;
- historical-memory-boundary-v1;
- retired-unmounted-frontends-666 (preserve a lista existsSync no novo arquivo, se quiser);
- contract-version-map-v1;
- retired-audit-workspace-v1;
- legacy-import-runtime-cleanup-v1.

5) performance-dashboard-v5-ui.test.ts: antes de apagar, confirme que existe teste de renderização para aria-label/aria-pressed (linhas 67-69) e role="tablist". Se não existir, mantenha essas asserções.

6) Em performance-dashboard-v5.ts:40-42, remova o comentário e o `// NOSONAR` só depois de apagar performance-dashboard-v5-ui.test.ts:63.

7) Mantenha f9-shell-security-hardening, retired-d1-boundary-v1 e storage-runtime-boundary-v1. Neste último, tire só a leitura de D1_RUNTIME.md (linha 31) se os documentos forem retirados.

8) Documentação histórica: só com aval do responsável.
- Retire docs/gradebook/history/, D1_*.md e LEGACY_RUNTIME_970.md e deixe um índice com o SHA f0b1f6c.
- Atualize os links em README.md:86, ARCHITECTURE.md, CONSUMER_MAP.md, CONTRACTS.md, STORAGE_RUNTIME_MAP.md, ACADEMIC_CONTEXT.md, PRODUCTION_READINESS.md, ROADMAP.md e LEGACY_RUNTIME_RETIREMENT_1079.md.
- Mudar o AGENTS.md exige autorização explícita.

Validação: `git grep -n "history/pre-final-1\|D1_RUNTIME" -- tests` deve ficar vazio; depois rode npm run verify.

Ganho realista: ~900 linhas de teste a menos. Mais ~3.100 de docs se o responsável autorizar.

**Ganho**

~1.301 linhas de testes frágeis e ~3.126 de documentação histórica a menos. As refatorações deixam de quebrar o CI por motivos textuais e uma acomodação artificial sai do código de produção.

**Risco / cuidados da correção**

Perde-se a checagem automática de que PROJECT_STATE.yaml segue o formato combinado, e isso é governança do projeto. Mexer no AGENTS.md e retirar a memória documental são decisões do responsável. Nenhuma função do sistema é afetada.

<details><summary>Notas da verificação</summary>

Verificador: As medidas batem: os 15 testes listados somam 1.301 linhas, history/ tem 11 arquivos e 1.863 linhas, e D1_*.md + LEGACY_RUNTIME_970.md somam 1.263. O comentário artificial também existe: performance-dashboard-v5.ts:40-42, lido por performance-dashboard-v5-ui.test.ts:63.

Mas "testes puramente textuais" é falso para vários deles:
(1) wave-21-assessment-fidelity (linhas 21-49) executa recognizeWorkbook, do reconhecedor vital, e confere a linha 5 dos alunos e os slots R..AJ. É teste de comportamento.
(2) Há guardas de privacidade contra storage no navegador em arquivos que o f9 NÃO cobre. O f9 (f9-shell-security-hardening.test.ts:20-25) só cobre operational-workspace, audit-workspace, performance e council. Ficam de fora:
- src/platform/gradebook-year-provider.tsx e gradebook-workspace-shell.tsx (wave-17:73-87 e wave-19:45-60);
- src/features/student-portal-admin/accounts/accounts-client-v2.ts (wave-17 e wave-19);
- src/platform/gradebook-council-surface.tsx (wave-18:16-27);
- src/platform/pages.tsx (wave-22:27).
(3) Há guardas de autorização e transporte: wave-22 exige `authorizeGradebookRuntimeV1(session, ['desempenho'])` em performance-routes, e wave-17:47-63 exige requireAuth e no-store nos handlers, além de proibir retry silencioso de escrita (linha 87).
(4) legacy-import-runtime-cleanup-v1 automatiza a regra do AGENTS.md "Não o substituir pelo legado arquivado" (linhas 35-41).
(5) current-project-state-v1 (84-252) confere que todo arquivo em migrations/ está classificado como aplicado ou candidato. É integridade de migrations, que o AGENTS.md manda preservar.

As guardas "rota retirada não religada" se repetem 4 vezes (wave-15, wave-16, wave-17 e retired-audit-workspace). Consolidar resolve isso sem perder proteção.

A retirada de history/ e dos documentos D1 é decisão do responsável (AGENTS.md, seção "Precedência de decisões").

</details>

---

### VOL-031 · BAIXA · Testes de UI repetem stubs de navegador e o roteador de fetch do shell em cada arquivo

| Campo | Valor |
|---|---|
| Local | [`tests/platform-settings-and-navigation-1287.test.tsx:37-85`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-settings-and-navigation-1287.test.tsx#L37-L85) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 300 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V3 |
| Outros locais | [`tests/testing-library-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/testing-library-v1.ts)<br>[`tests/platform-shell-isolation-v2.test.tsx:76-175`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-shell-isolation-v2.test.tsx#L76-L175)<br>[`tests/live-data/administrative-shell-839.test.tsx:87-101`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/live-data/administrative-shell-839.test.tsx#L87-L101)<br>[`tests/platform-session-entry.test.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/platform-session-entry.test.tsx)<br>[`tests/student-identity/reconciliation-ui-v1.test.tsx:53-70`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-identity/reconciliation-ui-v1.test.tsx#L53-L70) |

**Evidência**

`````tsx
14 arquivos do escopo (31 no repositório) repetem em beforeEach os stubs de matchMedia (5 funções) e ResizeObserver (classe com 3 métodos), cerca de 15 a 20 linhas cada. Arquivos do escopo:
- tests/platform-settings-and-navigation-1287, mobile-navigation-v1, platform-session-entry, platform-drawer-swipe-v1, platform-shell-isolation-v2
- observability/portal-signals-ui-v1, portal-capacity-ui-v1, system-health-ui-v1
- live-data/credentials-live-v1, administrative-shell-839
- student-photos/avatar-backfill-panel-v1
- student-identity/reconciliation-remove-ui-v1, reconciliation-ui-v1, student-report-import-v1

Exemplo: platform-settings-and-navigation-1287.test.tsx:37-63, com getAnimations e restauração.

Quatro testes que montam o App inteiro recriam o mesmo fetch sintético para /api/me, /api/platform/bootstrap, /api/platform/settings/session e operational-workspace: platform-settings-and-navigation-1287.test.tsx:66-85, platform-shell-isolation-v2.test.tsx:76-175, live-data/administrative-shell-839.test.tsx:87-101 e platform-session-entry.test.tsx:60/103.

O setup global (tests/testing-library-v1.ts, 20 linhas, registrado em vitest.config.ts:13) não cobre esses stubs.
`````

**Problema**

O código de apoio copiado infla os testes e faz cada mudança de contrato do shell (por exemplo, um novo endpoint lido na abertura) exigir edição em vários arquivos.

**Correção necessária (passo a passo, linha a linha)**

1) Em tests/testing-library-v1.ts, adicionar um beforeEach que define matchMedia (matches:false), ResizeObserver e Element.prototype.getAnimations apenas quando `typeof window !== 'undefined'`, restaurando em afterEach. Testes que precisam de outro comportamento continuam usando vi.stubGlobal localmente. vi.unstubAllGlobals no afterEach do arquivo não afeta o beforeEach do setup.
2) Remover os blocos repetidos dos 14 arquivos.
3) Criar tests/adm-shell-harness-v1.ts com identity(capabilities), session() e network(overrides) (o roteador de fetch com erro para rota inesperada) e usá-lo nos 4 testes de shell. Se o achado do bootstrap for feito, o mock do bootstrap simplesmente some.
4) Validar rodando a suíte inteira (npx vitest run), porque setup global afeta todos os testes jsdom, e depois npm run verify.

**Ganho**

Cerca de 300 linhas a menos no escopo (cerca de 500 no repositório) e um único ponto para ajustar o ambiente jsdom e o shell sintético.

**Risco / cuidados da correção**

Baixo. Um stub global pode mascarar a dependência de um teste que hoje simula matchMedia diferente (ex.: mobile-navigation usa matches:true na linha 178). Esses testes mantêm o próprio stub.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado.

O que conferi:
- tests/testing-library-v1.ts tem 20 linhas e é o único setupFiles (vitest.config.ts:13). Ele só configura asyncUtilTimeout e limpa o sessionStorage.
- Os 14 arquivos listados têm stub de matchMedia. Doze também têm stub de ResizeObserver; mobile-navigation-v1 e platform-drawer-swipe-v1 têm só matchMedia.
- No repositório: 30 arquivos com matchMedia, 28 com ResizeObserver e 26 com os dois.
- Exemplo: platform-settings-and-navigation-1287.test.tsx:36-64, com getAnimations, vi.stubGlobal e restauração.
- O roteador de fetch do shell se repete em platform-settings-and-navigation-1287.test.tsx:66-85, platform-shell-isolation-v2.test.tsx:76-175 e live-data/administrative-shell-839.test.tsx:87-101.
- mobile-navigation-v1.test.tsx:178 usa matches:true e deve manter o stub local.

Cuidado: vitest.config.ts:5 define environment 'jsdom' para toda a suíte. Um stub global muda o ambiente de praticamente todos os testes de UI; hoje o jsdom não tem matchMedia nem ResizeObserver. Isso pode mascarar caminhos que dependem da ausência dessas APIs. A rodada completa da suíte, prevista no roteiro, é obrigatória. Uma alternativa mais conservadora é um helper opt-in (installBrowserStubsV1()) importado pelos arquivos.

Só afeta testes, que continuam como gate de CI.

</details>

---

### VOL-032 · BAIXA · Preparação de banco PostgreSQL descartável copiada em 35 suítes nativas (1.708 linhas) e 256 leituras avulsas de migrations

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/admin/student-photo-1119.postgres.ts:46-102`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/student-photo-1119.postgres.ts#L46-L102) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 450 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V4 |
| Outros locais | [`tests/student-portal/admin/photo-edit-guard-1119.postgres.ts:21-29`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/photo-edit-guard-1119.postgres.ts#L21-L29)<br>[`tests/student-portal/runtime/reconciliation-core.postgres.ts:46-92`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/reconciliation-core.postgres.ts#L46-L92)<br>[`tests/student-portal/smoke/monitoring-969.postgres.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/smoke/monitoring-969.postgres.ts)<br>[`tests/student-portal/admin/rls-859.postgres.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/rls-859.postgres.ts)<br>[`tests/student-portal/admin/read-cases-v2.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/read-cases-v2.ts)<br>[`tests/student-portal/year-reset/schema-fixture.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/year-reset/schema-fixture.ts)<br>[`package.json`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/package.json) (test:student-portal-postgres) |

**Evidência**

`````ts
Uma medição dos blocos de guarda da URL (PORTAL_TEST_DATABASE_URL → throw) e dos beforeAll/afterAll que fazem CREATE/DROP DATABASE e aplicam migrations, nos 35 tests/**/*.postgres.ts, soma 1.708 linhas. Maiores: monitoring-969 137, migrations.postgres 135, smoke/composition 114, rls-859 97, student-photo-1119 69.
- O mesmo guarda de alvo descartável aparece em 33 arquivos; exemplo: photo-edit-guard-1119.postgres.ts:21-29 (`target.pathname !== '/portal705_test'`).
- Há 29 'CREATE DATABASE'.
- Cada suíte monta sua própria lista de migrations: reconciliation-core.postgres.ts:55-70 e student-photo-1119.postgres.ts:67.
- Nos testes há 256 leituras de migrations; 0001_current_schema.sql é lido em 48 lugares.
- O padrão de casos compartilhados já existe e funciona: tests/student-portal/admin/read-cases-v2.ts é usado por read-v2.test.ts (PGlite) e por read-v2.postgres.ts (nativo).
`````

**Problema**

O guarda de alvo descartável e o CREATE/DROP DATABASE estão copiados em ~30 suítes nativas que formam o gate de deploy do Portal.

**Correção necessária (passo a passo, linha a linha)**

1) Extrair de tests/student-portal/frontend-foundation/harness-v1.ts:4-17 a validação de URL para tests/student-portal/native-database-v1.ts, como requireDisposablePortalTargetV1(url): protocol postgres:, hostname 127.0.0.1, pathname /portal705_test, sem search nem hash. É a variante mais estrita, e localPortalDatabaseV1 passa a chamá-la. As suítes de runtime que hoje não checam search/hash passam a checar, o que aperta o guarda, não afrouxa.
2) No mesmo arquivo, criar createDisposableDatabaseV1(cluster, prefix): CREATE DATABASE com nome aleatório, conexão e um drop() idempotente que preserva a ordem atual (db.end antes do DROP, como em student-photo-1119.postgres.ts:98-102).
3) Oferecer applyMigrationDirectoryV1(exec, dir, { upTo }) só para as suítes que já aplicam diretórios inteiros por readdirSync: student-identity-1114:49, audit-entities-1102:57 e reconciliation-core/pending/prepare-response/reset (55/73/74). Manter inline o SQL próprio e as listas parciais das demais.
4) Migrar com um PR pequeno por pasta (admin/, runtime/, smoke/, e2e/, frontend-*), sem mudar nenhum it(). Em cada PR, anotar a contagem de testes de npm run test:student-portal-postgres antes e depois, em PostgreSQL local descartável.
5) Teste negativo: com PORTAL_TEST_DATABASE_URL apontando para outro host, outro banco ou com ?query, o helper deve lançar erro antes de qualquer SQL.
6) deploy-student-portal.yml:85 continua chamando o mesmo script. Rodar npm run verify no head final.

**Ganho**

−~1.000 linhas (1.708 de setup → ~120 de helper + ~15 por suíte), um único ponto para aplicar migrations novas e o guarda de segurança centralizado.

**Risco / cuidados da correção**

Essas suítes são gate de deploy do Portal (deploy-student-portal.yml:85). Um erro no helper pode enfraquecer o guarda que impede rodar contra um banco não descartável ou mudar a ordem das migrations. Por isso a mudança deve ser gradual, com a contagem de testes conferida e o guarda copiado literalmente. Nenhum teste é removido.

<details><summary>Notas da verificação</summary>

Verificador: Os números conferem quase todos: há 35 arquivos *.postgres.ts; 34 leem PORTAL_TEST_DATABASE_URL, 31 citam portal705_test e há 29 'CREATE DATABASE'. As leituras de migrations divergem da proposta: 'migrations/' aparece 270 vezes e 0001_current_schema.sql 64 vezes, contra 256 e 48 informados. Essas suítes são o gate nativo de deploy do Portal (deploy-student-portal.yml:82-85 roda npm run test:student-portal-postgres). Pontos que o roteiro erra:
(1) O guarda não é idêntico em todas as suítes. As de runtime (ex.: migrations.postgres.ts:51-58) não checam search/hash, enquanto admin/ checa (photo-edit-guard-1119.postgres.ts:21-29).
(2) Já existe um guarda reutilizável, localPortalDatabaseV1 (tests/student-portal/frontend-foundation/harness-v1.ts:4-17), usado por e2e/quality.postgres.ts:12 e pelas suítes de composição. Criar outro duplicaria código, contra a regra do AGENTS.md de reutilizar.
(3) Boa parte do 'setup' é SQL específico da suíte e não encolhe. Por exemplo, student-photo-1119.postgres.ts:47-62 cria um schema mínimo próprio, aplica só student-photos/0001 e faz ALTERs de teste. Centralizar a lista de migrations ali mudaria o que o teste prova.
Com isso, a economia realista fica em ~450 linhas (guarda + CREATE/DROP), não ~1.000.

</details>

---

### VOL-033 · BAIXA · 953 linhas de relatórios de entrega em Markdown dentro de tests/

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md:1-157`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md#L1-L157) |
| Categoria | desnecessario |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 864 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V4 |
| Outros locais | [`tests/student-portal/ui/overview/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/overview/README.md)<br>[`tests/student-portal/ui/credentials/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/README.md)<br>[`tests/student-portal/ui/accounts/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/accounts/README.md)<br>[`tests/student-portal/ui/publication/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/publication/README.md)<br>[`tests/student-portal/ui/settings/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/README.md)<br>[`tests/student-portal/crypto/KDF_EVIDENCE_V1.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/crypto/KDF_EVIDENCE_V1.md)<br>[`tests/student-portal/load/MEASUREMENTS_V1.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/MEASUREMENTS_V1.md)<br>[`docs/student-portal/PRODUCTION_READINESS.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/student-portal/PRODUCTION_READINESS.md) |

**Evidência**

`````md
14 arquivos .md em tests/ somam 953 linhas: RECONCILIATION_FALLBACK_1269_V1.md 157, ui/overview/README.md 136, ui/credentials/README.md 124, ui/accounts/README.md 100, ui/publication/README.md 96, ui/settings/README.md 83, crypto/KDF_EVIDENCE_V1.md 72, load/MEASUREMENTS_V1.md 67, frontend-integration/README.md 26, recovery/RECOVERY_V1.md 23, ui/auth/README.md 21, load/BUDGETS_V1.md 17, admin/README-read-v2.md 17, ui/grades/README.md 14. São relatos de PR; ui/overview/README.md:1-4, por exemplo, diz '# Operação administrativa — #756 / entrega N / Base: d3def69…'. Buscando pelo caminho completo, só load/MEASUREMENTS_V1.md e recovery/RECOVERY_V1.md são citados, ambos por docs/student-portal/PRODUCTION_READINESS.md. Nenhum é lido por código ou teste. Os orçamentos de BUDGETS_V1.md estão de fato codificados em tests/student-portal/load/harness-scenarios-v1.ts:367-381 (p95 ≤ 750/1500/2000, maxRows ≤ 1500).
`````

**Problema**

Relatos de entrega em Markdown dentro de tests/ envelhecem. Dois deles, porém, guardam a justificativa de parâmetros de segurança e orçamentos citada pelas decisões do Portal.

**Correção necessária (passo a passo, linha a linha)**

1) Mover, sem apagar, tests/student-portal/crypto/KDF_EVIDENCE_V1.md e tests/student-portal/load/BUDGETS_V1.md para docs/student-portal/ (89 linhas).
2) Apagar os outros 12: RECONCILIATION_FALLBACK_1269_V1.md, ui/overview, ui/credentials, ui/accounts, ui/publication e ui/settings/README.md, load/MEASUREMENTS_V1.md, frontend-integration/README.md, recovery/RECOVERY_V1.md, ui/auth/README.md, admin/README-read-v2.md e ui/grades/README.md.
3) Em docs/student-portal/PRODUCTION_READINESS.md, trocar :27 (code span), :73 (link MEASUREMENTS_V1) e :107 (link RECOVERY_V1) por permalinks fixados em f0b1f6c55224595d80b9ff2590a7336d7f80581d. Em docs/student-portal/DECISIONS.md:53, apontar 'tests/student-portal/load' para o novo caminho em docs/student-portal/ e para o permalink de MEASUREMENTS_V1, sem alterar o texto da decisão.
4) Se o item 9 não for aplicado, nada mais muda. As menções a harness-diagnostics em MEASUREMENTS_V1.md:48,52 e RECONCILIATION_FALLBACK_1269_V1.md:60,76,150 somem com esses arquivos.
5) Validar: git ls-files 'tests/**/*.md' deve voltar vazio; a busca por 'MEASUREMENTS_V1', 'RECOVERY_V1' e 'KDF_EVIDENCE' deve mostrar só permalinks ou o novo caminho; rodar npm run format:check e npm run verify.

**Ganho**

−953 linhas e tests/ só com código de teste.

**Risco / cuidados da correção**

Nenhum risco funcional. Perde-se a narrativa local das medições sintéticas, que continua no Git e nos PRs.

<details><summary>Notas da verificação</summary>

Verificador: Contagem confirmada: git ls-files dá 14 arquivos .md em tests/, com 953 linhas. Nenhum é lido por código ou teste. O único 'README.md' lido por teste é migrations/student-portal/README.md (migration-ledger-v1.test.ts:14). Não há impacto em login: os parâmetros de KDF estão codificados e validados em server/student-portal/crypto/crypto-v1.ts:7-13, e a retenção de IP (90 dias) e de metadados (12 meses) está em docs/student-portal/MASTER_SPEC.md:57,127. O roteiro, porém, omite referências. Em docs/student-portal/PRODUCTION_READINESS.md há três: :27 (code span de MEASUREMENTS_V1), :73 (link) e :107 (link para RECOVERY_V1). E docs/student-portal/DECISIONS.md:53, um documento de decisões do Portal, diz 'Mais parâmetros/evidência em tests/student-portal/load'. Além disso, BUDGETS_V1.md só está parcialmente codificado em harness-scenarios-v1.ts:365-381 (latência, consultas e linhas). Timeouts, limites de payload, limpeza, jobs e a regra 'jamais reclassificar retrospectivamente PASS alterando só a meta' não estão. KDF_EVIDENCE_V1.md é a justificativa de segurança dos parâmetros do login. Os dois somam 89 linhas e devem ser movidos para docs/student-portal, não apagados.

</details>

---

### VOL-034 · BAIXA · Camada de diagnóstico do harness de carga e o teste da própria ferramenta (713 linhas)

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/load/harness-diagnostics-v1.test.ts:1-527`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/harness-diagnostics-v1.test.ts#L1-L527) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 650 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V4 |
| Outros locais | [`tests/student-portal/load/harness-diagnostics-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/harness-diagnostics-v1.ts)<br>[`tests/student-portal/load/harness-scenarios-v1.ts:10-26`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/harness-scenarios-v1.ts#L10-L26),367-381,405<br>[`tests/student-portal/runtime/migrations.postgres.ts:2301-2316`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/runtime/migrations.postgres.ts#L2301-L2316) |

**Evidência**

`````ts
harness-diagnostics-v1.test.ts tem 527 linhas e testa só a ferramenta de diagnóstico de teste (harness-diagnostics-v1.ts, 186 linhas), não o produto. Exemplos de casos: 176 'exports all samples and the report even when the unchanged login-5 p95 gate rejects', 281 'preserves the identical rejection object with partial samples, a broken sink and a broken close', 434 'distinguishes absent or malformed headers…'. A ferramenta é usada por harness-scenarios-v1.ts:10-26 e 405 (11 pontos), que por sua vez roda dentro do gate nativo em tests/student-portal/runtime/migrations.postgres.ts:2301-2316. Os limites efetivos de desempenho estão em harness-scenarios-v1.ts:367-381. AGENTS.md pede para evitar 'baterias sintéticas extensas' e laboratórios amplos.
`````

**Problema**

Uma camada de exportação de diagnóstico sintético, com teste próprio de 527 linhas, existe só para depurar falhas do harness de carga.

**Correção necessária (passo a passo, linha a linha)**

Decisão do responsável: perde-se o JSON de diagnóstico nos logs quando a medição falha no CI.
1) Em tests/student-portal/load/harness-scenarios-v1.ts, remover:
- o import das linhas 10-15 e o parâmetro emit (19);
- a criação de diagnostics e state (25-30);
- diagnostics.begin (57) e diagnostics.finish (87): manter o try do call e remover só o finally, ou deixá-lo vazio;
- as atribuições state.* (~382-400) e o bloco emit(diagnostics.snapshot(state)) (402-407).
Manter integralmente: samples, o cálculo de percentis, as asserções 365-381 e 81-83, harness.close() no finally, as variáveis originalFailure, cleanupFailed e cleanupFailure e o 'if (cleanupFailed) throw cleanupFailure' (408).
2) Ajustar a assinatura para runPortalHarnessScenariosV1(connectionString, reconciliation?).
3) Em tests/student-portal/runtime/migrations.postgres.ts:2313-2314, apagar o comentário da 2313 e chamar runPortalHarnessScenariosV1(connection.toString(), reconciliation).
4) Apagar harness-diagnostics-v1.ts e harness-diagnostics-v1.test.ts.
5) Atualizar ou apagar as menções em tests/student-portal/load/MEASUREMENTS_V1.md:48,52 e RECONCILIATION_FALLBACK_1269_V1.md:60,76,150 (desaparecem se o item 6 for aplicado).
6) Validar: npm run typecheck; npx vitest run tests/student-portal/load; npm run test:student-portal-postgres em PostgreSQL descartável. Fazer dois testes negativos locais: baixar o teto de 750 para 1, que deve reprovar; e forçar uma exceção em harness.close(), que deve continuar reprovando. Por fim, npm run verify.

**Ganho**

−~650 linhas (713 menos os ajustes de assinatura) e menos ferramenta de laboratório permanente.

**Risco / cuidados da correção**

Toca o código que roda no gate nativo do deploy do Portal; os gates p95/p99/maxRows devem ficar idênticos. Perde-se a exportação de amostras quando uma medição falha, o que dificulta investigar uma falha de desempenho no CI. Por isso o responsável precisa decidir se esse diagnóstico ainda é útil.

<details><summary>Notas da verificação</summary>

Verificador: Conferido: harness-diagnostics-v1.test.ts tem 527 linhas e harness-diagnostics-v1.ts tem 186. O único consumidor é harness-scenarios-v1.ts (import nas linhas 10-15), executado no gate nativo de deploy do Portal por migrations.postgres.ts:2314 (não 2315). A saída vai só para console.info ('PORTAL_SYNTHETIC_HARNESS_DIAGNOSTIC') e para o arquivo de PORTAL_TEST_METRICS_PATH, que nenhum workflow define nem envia como artefato. As asserções de desempenho (365-381) e as de no-store/256 KiB (81-83) não dependem dessa camada. O roteiro está incompleto: omite diagnostics.begin (57) e diagnostics.finish (87, dentro de um finally do call) e não diz que a propagação de falha de fechamento deve ser preservada (originalFailure, cleanupFailed, cleanupFailure e o throw da linha 408). Remover 'state' sem esse cuidado poderia engolir uma falha de harness.close() no gate de deploy.

</details>

---

### VOL-035 · BAIXA · Testes e ferramentas que não protegem produção: teste do próprio harness, utilitários manuais que nenhum teste chama e cópia PGlite de um teste já feito em Postgres real

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/security/security-outbox-1102.test.ts:1-123`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/security-outbox-1102.test.ts#L1-L123) |
| Categoria | testes |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 307 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V1 |
| Outros locais | [`tests/student-portal/frontend-integration/preview-local-v1.ts:1-147`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/preview-local-v1.ts#L1-L147)<br>[`tests/student-portal/security/turnstile-provider-proof.ts:1-37`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/turnstile-provider-proof.ts#L1-L37)<br>[`tests/student-portal/security/security-outbox-1102.test.ts:1-123`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/security/security-outbox-1102.test.ts#L1-L123)<br>[`tests/student-portal/admin/security-outbox-1102.postgres.ts:91-169`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/security-outbox-1102.postgres.ts#L91-L169) |

**Evidência**

`````ts
1) load/harness-diagnostics-v1.test.ts (527 linhas): testa o exportador de diagnóstico do harness de carga, que é código de teste. Usa vi.mock('./local-harness-v1') (l.32) e se descreve na l.34: "Functional regression of reporting only. Scripted responses are not a performance benchmark." O harness em si continua exercitado em runtime/migrations.postgres.ts (gate de deploy).
2) frontend-integration/preview-local-v1.ts (147 linhas): "helper manual... ferramenta de teste sem entrada/import" (frontend-integration/README.md). Grep: nenhum arquivo o importa.
3) security/turnstile-provider-proof.ts (37 linhas): "Explicit live proof only, not an implicit network dependency of verify/CI" (l.4). Grep: nenhum importador, só a menção em load/MEASUREMENTS_V1.md:28.
4) security/security-outbox-1102.test.ts (123 linhas, PGlite) tem exatamente os mesmos 3 casos de admin/security-outbox-1102.postgres.ts:91, 123 e 148, com os mesmos nomes de it (uniq -d). A versão em Postgres real roda no workflow 'Student Portal runtime gates' (deploy-student-portal.yml:85) em todo PR com mudanças.
`````

**Problema**

Há arquivos de teste sem papel de proteção: dois utilitários manuais que nada importa e uma cópia PGlite de um teste já feito em Postgres real. A proposta também incluía um teste que, na verdade, protege um gate de deploy.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar só:
- tests/student-portal/frontend-integration/preview-local-v1.ts;
- tests/student-portal/security/turnstile-provider-proof.ts;
- tests/student-portal/security/security-outbox-1102.test.ts.

2) Manter tests/student-portal/load/harness-diagnostics-v1.test.ts e harness-diagnostics-v1.ts. Se quiser enxugar, só com revisão caso a caso, preservando os casos 176, 200, 281, 362, 377 e 388, que provam a integridade do gate p95.

3) Remover a menção a turnstile-provider-proof.ts em tests/student-portal/load/MEASUREMENTS_V1.md:28 (ou no destino, se a proposta 3 mover o arquivo) e a menção a preview-local-v1.ts em frontend-integration/README.md:20 (ou apagar o README, proposta 3).

4) Conferir `grep -rnI "preview-local-v1\|turnstile-provider-proof\|security/security-outbox-1102" --exclude-dir=node_modules --exclude-dir=.git .`: tem de voltar vazio.

5) Validação:
- `npm test` precisa mostrar exatamente 3 casos a menos, os do outbox PGlite;
- `npm run test:student-portal-postgres` precisa manter verdes os 3 casos de admin/security-outbox-1102.postgres.ts (91, 123 e 148) e o cenário de carga de runtime/migrations.postgres.ts.

**Ganho**

834 linhas a menos e uma execução de `npm test` um pouco mais rápida, sem perder cobertura de produção.

**Risco / cuidados da correção**

Baixo. A regressão possível fica só no texto do relatório de carga do CI (o harness e o gate p95 continuam). O outbox de segurança continua provado em Postgres real no gate de PR.

<details><summary>Notas da verificação</summary>

Verificador: **Três dos quatro arquivos podem sair**
- tests/student-portal/frontend-integration/preview-local-v1.ts (147 linhas): nenhum import; só é citado no README da proposta 3.
- tests/student-portal/security/turnstile-provider-proof.ts (37): nenhum import; só é citado em load/MEASUREMENTS_V1.md:28; não está em workflow nem em script npm.
- tests/student-portal/security/security-outbox-1102.test.ts (123, PGlite): `diff` entre as linhas 45-123 e admin/security-outbox-1102.postgres.ts:91-169 não mostra diferença; os 3 casos são idênticos. A versão Postgres roda no gate 'Student Portal runtime gates', cuja proveniência o deploy exige (deploy-student-portal.yml:85-101; deploy-cloudflare-pages.yml:132-147).

**O quarto arquivo fica (refutado)**
load/harness-diagnostics-v1.test.ts (527 linhas, 10 casos) não testa só o relatório. Ele roda runPortalHarnessScenariosV1 com tempos programados e prova a lógica do gate de carga usado em runtime/migrations.postgres.ts:8, que é gate de deploy:
- caso 200: percentis por nearest-rank e as fronteiras exatas do p95 (harness-scenarios-v1.ts:351-377);
- caso 176: a reprovação do p95 de login-5 é preservada;
- caso 281: o objeto de rejeição fica idêntico;
- caso 377: falha no callback de diagnóstico não altera o resultado;
- caso 388: 'without... overriding a p95 failure'.
Sem ele, uma mudança no diagnóstico ou nos percentis poderia aprovar um gate que deveria reprovar sem que nada acusasse. Isso enfraquece um gate que protege o deploy (regra 2), então esse arquivo fica como 'avaliar'.

</details>

---

### VOL-036 · BAIXA · Relatórios históricos de entrega em Markdown dentro de tests/, server/ e workers/ (~1.100 linhas, a maioria desatualizada)

| Campo | Valor |
|---|---|
| Local | [`tests/student-portal/ui/overview/README.md:1-136`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/overview/README.md#L1-L136) |
| Categoria | manutencao |
| Severidade | BAIXA |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 850 |
| Impacto em função vital | nenhum (corte seguro) |
| Lote(s) de origem | V1 |
| Outros locais | [`tests/student-portal/ui/credentials/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/credentials/README.md)<br>[`tests/student-portal/ui/accounts/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/accounts/README.md)<br>[`tests/student-portal/ui/publication/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/publication/README.md)<br>[`tests/student-portal/ui/settings/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/settings/README.md)<br>[`tests/student-portal/ui/auth/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/auth/README.md)<br>[`tests/student-portal/ui/grades/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/ui/grades/README.md)<br>[`tests/student-portal/admin/README-read-v2.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/admin/README-read-v2.md)<br>[`tests/student-portal/frontend-integration/README.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/frontend-integration/README.md)<br>[`tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md)<br>[`tests/student-portal/load/BUDGETS_V1.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/BUDGETS_V1.md)<br>[`tests/student-portal/load/MEASUREMENTS_V1.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/load/MEASUREMENTS_V1.md)<br>[`tests/student-portal/recovery/RECOVERY_V1.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/recovery/RECOVERY_V1.md)<br>[`tests/student-portal/crypto/KDF_EVIDENCE_V1.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/student-portal/crypto/KDF_EVIDENCE_V1.md)<br>[`server/student-portal/observability/OPERATIONS_V1.md`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/student-portal/observability/OPERATIONS_V1.md)<br>[`workers/student-portal/README.md:9-69`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/student-portal/README.md#L9-L69)<br>[`docs/student-portal/PRODUCTION_READINESS.md:27`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/student-portal/PRODUCTION_READINESS.md#L27)<br>[`docs/student-portal/PRODUCTION_READINESS.md:73`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/docs/student-portal/PRODUCTION_READINESS.md#L73) |

**Evidência**

`````md
São 14 .md em tests/student-portal (953 linhas), mais server/student-portal/observability/OPERATIONS_V1.md (73) e workers/student-portal/README.md (69):
- ui/overview/README.md: 136
- ui/credentials/README.md: 124
- ui/accounts/README.md: 100
- ui/publication/README.md: 96
- ui/settings/README.md: 83
- ui/auth/README.md: 21
- ui/grades/README.md: 14
- admin/README-read-v2.md: 17
- frontend-integration/README.md: 26
- load/RECONCILIATION_FALLBACK_1269_V1.md: 157
- load/BUDGETS_V1.md: 17
- load/MEASUREMENTS_V1.md: 67
- recovery/RECOVERY_V1.md: 23
- crypto/KDF_EVIDENCE_V1.md: 72

O conteúdo é de handoff:
- "Base: d3def69... Identidade CHAT ONLINE preservada" (ui/overview:3-4);
- "Entrega M, identidade CODEX... SHA final, verify/CI e publicação ficam no handoff da issue" (ui/credentials:3-6);
- workers/student-portal/README.md:9: "Registro histórico da preparação #705... não descrevem o código da composição atual".

Há textos desatualizados:
- admin/README-read-v2.md:3 diz que "V1 continua... birth-batch", mas birth-batch hoje é recusado (api-v1.ts:360);
- RECONCILIATION_FALLBACK cita reconciliation-qa-preview.html e src/reconciliation-qa-preview, que não existem mais.

Grep por nome: nenhum desses arquivos é lido por teste ou código. Só três têm link na documentação:
- MEASUREMENTS_V1.md, em docs/student-portal/PRODUCTION_READINESS.md:73;
- RECOVERY_V1.md, também em PRODUCTION_READINESS.md;
- OPERATIONS_V1.md, em docs/student-portal/README.md e ARCHITECTURE.md:47.
`````

**Problema**

Relatórios de entrega em Markdown (SHAs, identidades de sessão, escopo de PR) estão misturados ao código e parte deles está desatualizada.

**Correção necessária (passo a passo, linha a linha)**

1) Apagar:
- tests/student-portal/ui/{overview,credentials,accounts,publication,settings,auth,grades}/README.md (574 linhas);
- tests/student-portal/admin/README-read-v2.md (17);
- tests/student-portal/frontend-integration/README.md (26);
- tests/student-portal/load/RECONCILIATION_FALLBACK_1269_V1.md (157);
- em workers/student-portal/README.md, a seção de 'Registro histórico da preparação #705' até o fim (9-69), deixando só os parágrafos 1-7 atuais.

2) Mover para docs/student-portal/OPERACAO.md, ou para um apêndice de PRODUCTION_READINESS.md, e condensar:
- tests/student-portal/load/BUDGETS_V1.md (gates de latência e consultas);
- load/MEASUREMENTS_V1.md, sem o parágrafo 28 sobre turnstile-provider-proof.ts se esse arquivo for apagado (proposta 4);
- recovery/RECOVERY_V1.md;
- crypto/KDF_EVIDENCE_V1.md, reduzido a ~12 linhas: scrypt-hmac-sha256-v1, N=32768, r=8, p=3, saída de 32 bytes, pepper HMAC, referência OWASP e a tabela resumida;
- server/student-portal/observability/OPERATIONS_V1.md.
Apagar os originais depois de mover.

3) Atualizar os links:
- docs/student-portal/PRODUCTION_READINESS.md:27, 73 e 107;
- docs/student-portal/README.md:7;
- docs/student-portal/ARCHITECTURE.md:47.

4) Validação:
- `grep -rnI "README-read-v2\|RECONCILIATION_FALLBACK_1269\|MEASUREMENTS_V1\|RECOVERY_V1.md\|KDF_EVIDENCE_V1\|BUDGETS_V1\|OPERATIONS_V1.md" --exclude-dir=node_modules --exclude-dir=.git .` só pode apontar o destino novo;
- `npm test`, incluindo tests/gradebook/integration/*documentation*.test.ts, current-project-state-v1.test.ts, historical-memory-boundary-v1.test.ts e tests/student-portal/runtime/migration-ledger-v1.test.ts.

**Ganho**

Cerca de 850 linhas a menos e menos documentação falsa ao lado do código; os documentos operacionais vigentes ficam num lugar só.

**Risco / cuidados da correção**

Só documentação. A evidência de KDF e os orçamentos de carga devem ser movidos (não apagados), porque são referência de segurança e de gates; o histórico continua no git e nas issues.

<details><summary>Notas da verificação</summary>

Verificador: As contagens wc -l batem: 14 arquivos .md em tests/student-portal somam 953 linhas; OPERATIONS_V1.md tem 73 e workers/student-portal/README.md tem 69.

**Conteúdo de handoff confirmado**
- ui/overview/README.md:3-4 ('Base: d3def69... Identidade CHAT ONLINE');
- ui/credentials/README.md:3-7 ('Entrega M, identidade CODEX');
- workers/student-portal/README.md:9 ('Registro histórico da preparação #705').

**Desatualização confirmada**
- admin/README-read-v2.md:3 diz 'V1 continua... birth-batch', mas api-v1.ts:360-362 recusa esse comando;
- RECONCILIATION_FALLBACK_1269_V1.md:23-24 e 124 citam reconciliation-qa-preview.html e src/reconciliation-qa-preview, que não existem.

**Ninguém lê esses arquivos em código**
Nenhum teste, workflow ou script os lê. tests/student-portal/runtime/migration-ledger-v1.test.ts:14 lê só o README.md das pastas de migrations.

**Ajuste: faltam pontos de referência**
- docs/student-portal/PRODUCTION_READINESS.md:107 tem link para RECOVERY_V1.md, além das linhas 27 e 73 (MEASUREMENTS);
- docs/student-portal/README.md:7 tem link para OPERATIONS_V1.md;
- docs/student-portal/ARCHITECTURE.md:47 cita o mesmo arquivo;
- docs/student-portal/ISSUE_MAP.md:169 e 172 citam só as pastas tests/student-portal/crypto/** e load/** como escopo histórico de issue e podem ficar.

KDF_EVIDENCE_V1.md:9 confere com o código (server/student-portal/crypto: SCRYPT_PARAMETERS_V1 N=32768, r=8, p=3, keyLength=32). A evidência de segurança deve ser movida, não apagada.

</details>

---

### VOL-037 · INFO · Migrations: volume histórico que não deve ser cortado; só o teste textual do esquema legado é dispensável

| Campo | Valor |
|---|---|
| Local | [`migrations/attendance/0007_superseded_evidence_pruning_v2.sql:1-80`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0007_superseded_evidence_pruning_v2.sql#L1-L80) |
| Categoria | manutencao |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | confirmado pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 117 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V3 |
| Outros locais | [`migrations/attendance/0009_traceable_evidence_pruning_v2.sql`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0009_traceable_evidence_pruning_v2.sql)<br>[`migrations/attendance/0021_faster_evidence_pruning_v2.sql`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0021_faster_evidence_pruning_v2.sql)<br>[`migrations/attendance/0023_evidence_pruning_join_order_v2.sql`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0023_evidence_pruning_join_order_v2.sql)<br>[`migrations/attendance/0028_evidence_check_stored_absences_v2.sql`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/attendance/0028_evidence_check_stored_absences_v2.sql)<br>[`migrations/postgres/0002_gradebook_production_v1.sql`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/migrations/postgres/0002_gradebook_production_v1.sql)<br>[`tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts)<br>[`tests/attendance/synthetic-fixture-v2.ts:32-46`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/attendance/synthetic-fixture-v2.ts#L32-L46) |

**Evidência**

`````sql
migrations/ tem 130 arquivos e 10.409 linhas: student-portal 3.367, gradebook-simplified 2.116, attendance 2.054, postgres 1.160, collector 676, student-photos 597, outros 439.

Num varredor de CREATE FUNCTION, 21 funções aparecem redefinidas, e cerca de 1.296 linhas são corpos depois substituídos:
- attendance.prune_superseded_evidence_v2: 5 vezes, 516 linhas (0007, 0009, 0021, 0023, 0028)
- read_portal_frequency_v4: 4 vezes, 159 linhas
- read_portal_schedule_v1: 3 vezes
- student_portal.synchronize_profiles_v1: 2 vezes, 102 linhas

Os testes reexecutam a sequência histórica: tests/attendance/synthetic-fixture-v2.ts:32-46 e native-stack-v2.integration.test.ts:146-163. Os arquivos estão no ledger de produção (docs/infra/supabase-reconciliation/migration-map.json, 54 versões).

migrations/postgres/0001_bn_benchmark_v1.sql (125) e 0002_gradebook_production_v1.sql (1.035) são o esquema antigo streams/versions. migrations/gradebook-simplified/README.md diz que 'As migrations antigas de streams/versions são memória e não devem ser reaplicadas'.

Nenhum código usa essas tabelas (grep academic_years/bn_benchmark em server/src/functions/workers está vazio). Mesmo assim, tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts (117 linhas) só faz expect(sql).toContain(...) sobre o texto congelado de 0002.
`````

**Problema**

O volume de migrations é histórico: CREATE OR REPLACE exige reescrever o corpo inteiro, e as versões aplicadas precisam permanecer para auditoria, ledger e os testes que reconstroem o banco. A única parte sem valor é o teste que valida o texto de um esquema aposentado, que não protege nenhum comportamento atual.

**Correção necessária (passo a passo, linha a linha)**

1) NÃO apagar, mover nem compactar arquivos de migrations/. Estão aplicados ou registrados em produção e são entrada de testes nativos. Um 'squash' em baseline exigiria reconciliação do ledger Supabase e reescrita de testes, com risco alto e ganho só de leitura.
2) Opcional, fora do escopo de testes desta análise (tests/gradebook): apagar tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts, que lê migrations/postgres/0002 nas linhas 7-13. Nenhum outro teste referencia 0001 ou 0002 (grep).
3) Para novas migrations, continuar com arquivos pequenos e, ao redefinir função, registrar no README do módulo qual arquivo contém o corpo vigente. Isso evita leitura de versões substituídas, sem apagar nada.
4) Validar com npm test e o workflow frequency-postgres-v2.yml, que continua aplicando a sequência real.

**Ganho**

117 linhas de teste sem valor removidas e a confirmação documentada de que as cerca de 10,4 mil linhas de migrations são lastro histórico necessário, não código a enxugar.

**Risco / cuidados da correção**

Apagar ou compactar migrations aplicadas quebraria a rastreabilidade com o ledger de produção e os testes que reconstroem o banco. Por isso a recomendação é não tocar nelas. Remover só o teste textual não tem risco funcional.

<details><summary>Notas da verificação</summary>

Verificador: Confirmado.

Migrations:
- 130 arquivos, 10.409 linhas no total (10.164 só em .sql).
- Por pasta: student-portal 3.367, gradebook-simplified 2.116, attendance 2.054, postgres 1.160, collector 676, student-photos 597, admin-access 185, observability 81, admin-preferences 42, admin-session 41.

Redefinições:
- attendance.prune_superseded_evidence_v2 é redefinida em 0007, 0009, 0021, 0023 e 0028.
- read_portal_frequency_v4 aparece em 0012, 0013, 0025 e 0030.
- tests/attendance/synthetic-fixture-v2.ts lê essas migrations em sequência (linhas ~32-46), e native-stack-v2 aplica as pastas collector e attendance.

Migrations antigas 0001/0002:
- migrations/postgres/0001 (125) e 0002 (1.035) estão no ledger: docs/infra/supabase-reconciliation/migration-map.json:5,28 e REPORT.md:104-105.
- Nenhum código usa academic_years ou bn_benchmark (grep em server, src, functions, workers e shared vazio).
- O único teste que lê 0002 é tests/gradebook/postgres-schema/postgres-production-schema-v1.test.ts (117 linhas, leitura nas linhas 7-13).

Ressalva: esse teste é a única checagem de conteúdo da 0002. Não há teste que compare migration-map.json com os arquivos. Apagá-lo tira uma trava fraca contra edição de uma migration registrada no ledger, mas não protege nenhum comportamento atual.

A recomendação central (não apagar, mover nem compactar migrations) está correta e protege uma função vital. Por isso 'avaliar' é adequado.

</details>

---

### VOL-038 · INFO · Desempenho: transportes V3/V4 avulsos sem cliente e perspectivas analíticas opcionais (V6/aprendizagem) que somam ~5 mil linhas

| Campo | Valor |
|---|---|
| Local | [`server/gradebook/http/performance-routes-v1.ts:154-196`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/http/performance-routes-v1.ts#L154-L196) |
| Categoria | simplificacao |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 110 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V2 |
| Outros locais | [`server/gradebook/application/read-models/performance/performance-analysis-v3.ts:260-296`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-analysis-v3.ts#L260-L296)<br>[`server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts:210-250`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/gradebook/application/read-models/performance/performance-term-comparison-v4.ts#L210-L250)<br>[`src/features/gradebook/performance/performance-learning-overview-v1.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-learning-overview-v1.tsx)<br>[`src/features/gradebook/performance/performance-student-learning-v1.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-student-learning-v1.tsx)<br>[`src/features/gradebook/performance/performance-learning-v1.css`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-learning-v1.css)<br>[`src/features/gradebook/performance/performance-analytics-charts-v6.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-charts-v6.tsx)<br>[`src/features/gradebook/performance/performance-analytics-tables-v6.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-tables-v6.tsx)<br>[`src/features/gradebook/performance/performance-analytics-workspace-v6.tsx:34-45`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/gradebook/performance/performance-analytics-workspace-v6.tsx#L34-L45),320,371<br>[`tests/gradebook/performance/performance-count-proof-852.test.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-count-proof-852.test.ts)<br>[`tests/gradebook/performance/performance-count-proof-852-ui.test.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests/gradebook/performance/performance-count-proof-852-ui.test.tsx) |

**Evidência**

`````ts
A mesma rota /api/gradebook/performance atende 5 versões: performance-routes-v1.ts:61 tem `type CurrentPerformanceVersionV1 = 2 | 3 | 4 | 5 | 6`, e a lista de handlers fica nas linhas 190-196.

O navegador só chama V2, V5 e V6:
- relational-performance-client-v2.ts:19
- performance-dashboard-client-v5.ts:17
- performance-analytics-client-v6.ts:17

`git grep "transportVersion: 3\|transportVersion: 4" -- src` não retorna nada. V3 e V4 só são compostos dentro do servidor pela V5 (performance-dashboard-v5.ts:18-23). Ficam sem cliente as funções handlePerformanceTermComparisonV4/AnalysisV3 (154-177), createPerformanceAnalysisV3 (performance-analysis-v3.ts:260-296) e createPerformanceTermComparisonV4 (performance-term-comparison-v4.ts:210-250).

Blocos analíticos opcionais medidos:
- "Visão geral/Alunos" (aprendizagem V1): performance-learning-overview-v1.tsx 915, performance-student-learning-v1.tsx 383, performance-learning-v1.css 572, servidor 318 e contrato 156, somando 2.344. Testes: 958.
- Perspectivas Turmas/Componentes/Professores da V6: charts 589 e tables 407, mais parte do workspace (449).
- Prova cruzada de contagens entre V3, V4, V5 e V6: 1.348 + 605 = 1.953 linhas de teste. Existe porque quatro agregadores calculam números que se sobrepõem.

O uso real pode ser medido sem instrumentação nova: a perspectiva escolhida por pessoa já fica salva em admin_preferences.view_state_v1, na chave 'gradebook-performance-view' (relational-performance-page-v2.tsx:36 e 529; session-view-v1.ts). A tabela tem 15 linhas.
`````

**Problema**

As entradas HTTP V3 e V4 de Desempenho não têm cliente. A parte B (retirar as perspectivas de aprendizagem e V6) se apoia numa premissa fraca: "Visão geral" é a tela inicial padrão de Desempenho, e os gráficos e tabelas V6 são compartilhados por todas as perspectivas.

**Correção necessária (passo a passo, linha a linha)**

A) Transportes V3/V4 sem cliente (com issue [BN][CONTRATO], porque CONTRACT_VERSION_MAP.md:73 os classifica como capacidades aditivas):

1) server/gradebook/http/performance-routes-v1.ts:
- remova handlePerformanceTermComparisonV4 e handlePerformanceAnalysisV3 (154-177) e as entradas deles em CURRENT_PERFORMANCE_HANDLERS_V1 (192-193);
- reduza a linha 61 para `2 | 5 | 6`;
- remova os imports de createPerformanceAnalysisV3 (4), createPerformanceTermComparisonV4 (8) e dos schemas de pedido V3/V4.

2) Remova createPerformanceAnalysisV3 (performance-analysis-v3.ts:260-296) e createPerformanceTermComparisonV4 (performance-term-comparison-v4.ts:210-250). MANTENHA buildPerformanceAnalysisV3, buildPerformanceTermComparisonV4 e projectReferenceMatrix, que a V5 e a V6 usam, e os schemas de resposta V3/V4, que estão aninhados nas respostas V5/V6.

3) Em server/http/admin-rate-limit-v1.ts:181, performanceVersionV1 aceita só 2, 5 e 6.

4) Testes:
- troque as chamadas createPerformanceAnalysisV3/V4 e os pedidos transportVersion 3/4 por createPerformanceDashboardV5 ou pelos builders em relational-performance-v2.test.ts, parallel-recovery-844, parallel-visibility-848-sql, performance-analysis-bounds-v3, performance-learning-read-v1, performance-routes-v1 (performance-http) e tests/gradebook/recovery/relational-recovery-contention-v2.integration.test.ts (usado por `npm run gradebook:recovery-contention`);
- não mexa nos transportVersion 3/4 que aparecem aninhados em respostas V5 (por exemplo, relational-performance-ui-v2, performance-ranking-ties-ui-v1 e performance-count-proof-852-ui);
- inclua um caso na rota: transportVersion 3/4 passa a ser recusado como pedido retirado (retiredGradebookRequestV1).

5) Docs: em CONTRACT_VERSION_MAP.md, marque os transportes HTTP V3/V4 como retirados e os builders como internos.

B) Perspectivas (NÃO executar sem decisão expressa do responsável):
- "Visão geral" é a tela padrão. Não retire a aprendizagem com base no view_state, que só guarda a última escolha;
- se o responsável decidir retirar Visão geral/Alunos (aprendizagem), remova performance-learning-overview-v1.tsx, performance-student-learning-v1.tsx, performance-learning-v1.css e .css.d.ts, server/.../performance-learning-v1.ts e shared/.../performance-learning-v1.ts e o opt-in includeLearning do contrato V6 (issue [BN][CONTRATO]);
- nesse caso, ajuste PERFORMANCE_PERSPECTIVES_V6 (34-45), o padrão em relational-performance-page-v2.tsx:515 e os blocos 317-328 e 370-378 do workspace, e apague os 6 arquivos de teste de learning (994 linhas);
- NÃO remova performance-analytics-charts-v6.tsx nem performance-analytics-tables-v6.tsx: o workspace os usa em todas as perspectivas, inclusive Professores e o PDF docente.

Validação:
- rode npx vitest run tests/gradebook/performance tests/gradebook/performance-ui tests/gradebook/performance-http tests/gradebook/recovery e depois npm run verify;
- depois do deploy, o responsável confere Desempenho › Visão geral, Notas e o PDF docente.

**Ganho**

A parte A elimina ~110 linhas de produção e duas entradas HTTP sem uso. A parte B pode eliminar até ~3,6 mil de produção (2.344 de aprendizagem e ~1.250 das perspectivas V6) e ~1,7 mil de testes, entre testes de learning e parte da prova cruzada.

**Risco / cuidados da correção**

A parte A não muda nada visível, mas exige reescrever chamadas de teste. A parte B tira telas que o responsável pediu em 09/2026 (PERFORMANCE_ANALYTICS_V6.md:7). Só faça com confirmação de que não são usadas. A grade de Notas, o motor e os boletins e o Portal não são afetados.

<details><summary>Notas da verificação</summary>

Verificador: Parte A confirmada:
- performance-routes-v1.ts:61 tem `2 | 3 | 4 | 5 | 6`, e a lista de handlers está em 190-196;
- no navegador, só existem transportVersion 2, 5 e 6 (use-relational-performance-v2.ts:114,195,222,287 e os clientes V2, V5 e V6). Nenhuma ocorrência de transportVersion 3 ou 4 em src, workers ou functions;
- createPerformanceAnalysisV3 (performance-analysis-v3.ts:260-296) e createPerformanceTermComparisonV4 (performance-term-comparison-v4.ts:210-250) só são usados pela rota (linhas 162 e 174);
- a V5 usa só os builders (performance-dashboard-v5.ts:18-22).

CONTRACT_VERSION_MAP.md:73 trata as versões como "capacidades aditivas", por isso a issue [BN][CONTRATO] é obrigatória. O teste contract-version-map-v1.test.ts:25-35 só exige que os nomes continuem citados no mapa.

A parte B não se sustenta como foi escrita:
(1) A perspectiva padrão é 'overview' (relational-performance-page-v2.tsx:514-515, `storedView?.perspective ?? 'overview'`), e ela renderiza PerformanceLearningOverviewV1 (performance-analytics-workspace-v6.tsx:317-328). Ou seja, "Visão geral" é a primeira tela que todo usuário vê em Desempenho.
(2) O view_state guarda só a última perspectiva de cada conta (15 linhas no banco). Isso não mede uso.
(3) Os gráficos e tabelas V6 não podem sair "da composição" mantendo Professores. Eles são usados pelo próprio workspace (linhas 10-23, renderizações nas linhas 340-420 de todas as abas, inclusive Professores) e pelos componentes de aprendizagem (performance-learning-overview-v1.tsx:23, performance-student-learning-v1.tsx:19-20).
(4) A conta dos testes de aprendizagem é 994 linhas, não 958.
(5) PERFORMANCE_ANALYTICS_V6.md:7 registra essas perspectivas como pedido do responsável.

Por isso a estimativa segura é só a da parte A (~110 linhas de produção). A parte B, com no máximo ~2.344 de produção e 994 de testes, depende de decisão expressa do responsável e não inclui charts/tables.

</details>

---

### VOL-039 · INFO · Animações decorativas do Portal do Aluno: 1.141 linhas de @keyframes e 462 de prefers-reduced-motion

| Campo | Valor |
|---|---|
| Local | [`src/features/student-portal/workspace/student-workspace-v1.css:799-1810`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.css#L799-L1810) |
| Categoria | simplificacao |
| Severidade | INFO |
| Confiança do auditor | media |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 500 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V4 |
| Outros locais | [`src/features/student-portal/redesign/redesign-v3.css`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/redesign/redesign-v3.css)<br>[`src/features/student-portal/shell/student-shell-v1.css`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/shell/student-shell-v1.css)<br>[`src/features/student-portal/auth/student-auth-v1.css`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/auth/student-auth-v1.css)<br>[`src/features/student-portal/workspace/student-workspace-v1.tsx:351`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal/workspace/student-workspace-v1.tsx#L351) |

**Evidência**

`````css
Medição por blocos: @keyframes ocupam 1.141 linhas em todo o CSS. Por arquivo: student-workspace-v1.css 500 linhas em 38 keyframes, redesign-v3.css 231, styles.css 86, student-shell-v1.css 71, student-auth-v1.css 48. Os blocos prefers-reduced-motion somam 462 linhas, que só existem para desligar essas animações. Em student-workspace-v1.css:
- 13 movimentos de ícone por disciplina (pa-icon-press/page/rise/spin/chat/lift/write/beat/balance/swirl/glow/shake/pop, linhas ~761-1030), escolhidos por data-motion (student-workspace-v1.tsx:351).
- Efeitos de brilho dos selos 'excelente/brilhante' (pa-excellent-sheen/twinkle, pa-brilliant-rise/halo/glint/sparkles/flare e pa-gold-drift, linhas 1577-1830).
- Ondas das setas a cada 15 s (pa-workspace-chevron-emphasis/repeat, 1160-1250); bandeira, bússola, pa-head-sparkle, pa-pill-stars e pa-seal-shine.
- 12 blocos @media (prefers-reduced-motion).
Todas as keyframes estão em uso, inclusive em animações declaradas em várias linhas (ex.: 1079, 1651-1653). Não é código morto.
`````

**Problema**

Animações decorativas e as regras de movimento reduzido correspondentes ocupam ~1.260 linhas de CSS no Portal e incluem efeitos infinitos que pintam continuamente.

**Correção necessária (passo a passo, linha a linha)**

Decisão de produto do responsável; não há corte funcional.
1) Manter as transições funcionais: pa-list-row-in (183), pa-slide-in-forward/back (617-640), pa-tab-enter-forward/back (652-675), pa-reveal (721) e pa-swipe-peek.
2) Unificar os 13 pa-icon-* (799-1030) em 2 ou 3 keyframes parametrizados por variáveis CSS (--icon-rotate, --icon-shift, --icon-scale) escolhidas por [data-motion]. Manter o atributo data-motion e seus valores, que student-workspace-v1.test.tsx:521 verifica. Economia: ~150 linhas, sem mudança visual.
3) Só com aprovação: trocar as animações infinite decorativas (linhas 1080, 1093, 1100, 1115, 1177-1182, 1400, 1606, 1614, 1652-1653, 1665, 1679, 1686, 2086, 2100, 2118, 2321, 2394 e 2421) por um efeito de entrada único. O selo calculado em shared/student-portal-contracts/brilliant-seal-v1.ts e sua exibição continuam intactos.
4) Remover as regras de reduced-motion que ficarem órfãs, mantendo ao menos um @media (prefers-reduced-motion: reduce) por arquivo, exigido por layout-819.test.ts:35.
5) Validar no preview do Portal (npm run dev:student-portal), com e sem reduced-motion, em 375 px e em desktop. Rodar npx vitest run tests/student-portal/ui-quality tests/student-portal/ui/workspace e npm run verify.

**Ganho**

~700 linhas a menos (~150 só com a unificação, sem mudança visual) e menos pintura contínua em aparelhos fracos.

**Risco / cuidados da correção**

Muda a aparência do Portal aprovada no redesign (#964/#965), por isso precisa de aprovação visual do responsável. Não pode atingir o cálculo nem a exibição do selo, nem a acessibilidade do movimento reduzido.

<details><summary>Notas da verificação</summary>

Verificador: Medição refeita: 1.141 linhas de @keyframes (106 blocos) e 462 de prefers-reduced-motion (50 blocos) valem para todo o CSS do repositório, incluindo o ADM (styles.css: 86 e 55), o Banco (performance-v2: 25; performance-learning: 23), o admin do Portal (student-operations: 35) e a marca (31). Só no Portal (src/features/student-portal/**) são 941 linhas de keyframes e 319 de reduced-motion. Os números por arquivo conferem: student-workspace-v1.css tem 500 linhas em 38 keyframes e 12 blocos reduced-motion. Os keyframes de ícone ficam em 799-1030 e os de selo/brilho em 1692-1810. Há 19 animações infinite, por exemplo pa-brilliant-halo 7s infinite em :1653. data-motion confirmado em student-workspace-v1.tsx:351, e brilliant-seal-v1.ts existe. É decisão visual, não código morto, e não toca cálculo nem regra. A mudança, porém, atinge o Portal do Aluno aprovado no redesign, e há um teste que fixa data-motion: tests/student-portal/ui/workspace/student-workspace-v1.test.tsx:521 espera 'spin'. A estimativa de ~700 depende de aprovação: são ~150 garantidas sem mudança visual (unificação) e até ~500 com o corte das animações infinitas decorativas.

</details>

---

### VOL-040 · INFO · Demo pública do Portal: worker, build, CI e controle no ADM somam ~780 linhas próprias (só se o responsável decidir retirá-la)

| Campo | Valor |
|---|---|
| Local | [`workers/public-portal-demo/index.ts:1-134`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/workers/public-portal-demo/index.ts#L1-L134) |
| Categoria | desnecessario |
| Severidade | INFO |
| Confiança do auditor | alta |
| Verificação | confirmado com ajustes pelo verificador adversarial |
| Linhas que deixam de existir (estimativa) | 1150 |
| Impacto em função vital | avaliar com o responsável antes de cortar |
| Lote(s) de origem | V1 |
| Outros locais | [`src/public-portal-demo/main.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/public-portal-demo/main.tsx)<br>[`vite.public-demo.config.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/vite.public-demo.config.ts)<br>[`build/public-demo-boundary-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/build/public-demo-boundary-v1.ts)<br>[`tests/`](https://github.com/mcpmieda/ecossistema/tree/f0b1f6c55224595d80b9ff2590a7336d7f80581d/tests)public-demo<br>[`server/platform/public-demo-http-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/server/platform/public-demo-http-v1.ts)<br>[`shared/public-demo-control-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/shared/public-demo-control-v1.ts)<br>[`scripts/ci/public-demo-deploy-preflight-v1.ts`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/scripts/ci/public-demo-deploy-preflight-v1.ts)<br>[`src/features/student-portal-admin/settings/public-demo-control-v1.tsx`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/src/features/student-portal-admin/settings/public-demo-control-v1.tsx)<br>[`functions/[[path]].ts:448`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/functions/%5B%5Bpath%5D%5D.ts#L448)<br>[`wrangler.jsonc:38`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/wrangler.jsonc#L38)<br>[`.github/workflows/deploy-cloudflare-pages.yml:156-249`](https://github.com/mcpmieda/ecossistema/blob/f0b1f6c55224595d80b9ff2590a7336d7f80581d/.github/workflows/deploy-cloudflare-pages.yml#L156-L249) |

**Evidência**

`````ts
Linhas próprias da demo (wc -l):
- workers/public-portal-demo/index.ts: 134
- src/public-portal-demo: 42
- vite.public-demo.config.ts: 55
- build/public-demo-boundary-v1.ts: 45
- wrangler.public-demo.jsonc: 22
- tests/public-demo: 213
- src/features/student-portal-admin/settings/public-demo-control-v1.tsx + .css: 104
- server/platform/public-demo-http-v1.ts: 73
- shared/public-demo-control-v1.ts: 25
- scripts/ci/public-demo-deploy-preflight-v1.ts: 66

Pontos de integração:
- package.json:19 (typecheck tsconfig.public-demo.json), 21 (verify:build) e 29-31;
- functions/[[path]].ts:12 e 448;
- server/env.ts:23, 36 e 77;
- server/http/admin-rate-limit-v1.ts:9, 73 e 152;
- wrangler.jsonc:38 (binding PUBLIC_DEMO_CONTROL);
- .github/workflows/deploy-cloudflare-pages.yml:156-249 e validate-pull-request.yml:169-176;
- student-portal-admin-page.tsx:2, 22, 257 e 532.

portal-demo-app-v1.tsx (1.248) e demo-data-v3.ts (478) também servem ao ui-preview pedido pelo responsável e não entram nesta conta.
`````

**Problema**

A demo pública do Portal é um produto a mais, com worker, deploy, gate de build e controle no ADM. A retirada só faria sentido por decisão do responsável.

**Correção necessária (passo a passo, linha a linha)**

NÃO recomendado sem decisão explícita do responsável, que aprovou a demo em 28/10/2026 (docs/infra/PUBLIC_PORTAL_DEMO.md). Se ele decidir retirar, fazer tudo em um único PR:

1) Apagar:
- workers/public-portal-demo/, src/public-portal-demo/;
- vite.public-demo.config.ts, build/public-demo-boundary-v1.ts, wrangler.public-demo.jsonc, tsconfig.public-demo.json;
- tests/public-demo/, tests/ci/public-demo-deployment-v1.test.ts, tests/observability/public-demo-control-ui-v1.test.tsx, tests/observability/public-demo-http-v1.test.ts;
- scripts/ci/public-demo-deploy-preflight-v1.ts, server/platform/public-demo-http-v1.ts, shared/public-demo-control-v1.ts;
- src/features/student-portal-admin/settings/public-demo-control-v1.tsx/.css;
- docs/infra/PUBLIC_PORTAL_DEMO.md.

2) package.json:
- na linha 19, remover `&& tsc -b tsconfig.public-demo.json --pretty false`;
- na linha 21, remover `&& npm run build:public-demo:bundle && npm run test:public-demo-runtime`;
- apagar as linhas 29-31.
- tsconfig.json: remover a referência da linha 14.

3) Código:
- functions/[[path]].ts: import (12) e chamada (448);
- server/env.ts:23, 36 e 77;
- server/http/admin-rate-limit-v1.ts:9, 73 e 152;
- wrangler.jsonc:37-40 (bloco PUBLIC_DEMO_CONTROL), regenerando worker-configuration.d.ts:17 com wrangler types;
- tests/admin-rate-limit-coverage-v1.test.ts:9 e 64-66;
- tests/runtime-env-service-bindings-v1.test.ts:11 e 15;
- student-portal-admin-page.tsx:2, 22, 257 e o botão de 532.

4) Workflows:
- deploy-cloudflare-pages.yml: tirar os caches public-portal-demo e public-demo-worker (156, 162-163, 167-168) e os passos 239-249;
- deploy-cloudflare-pages.yml:200-212: reescrever a guarda para `services.length !== 2`, PORTAL_SERVICE em [0] e NOTAS_SYNC_SERVICE/notas-onedrive-sync/NotasSyncAdminV1 em [1], senão o deploy de produção falha;
- validate-pull-request.yml:168-169 e 175-176.

5) Manter src/student-portal/portal-demo-app-v1.tsx e demo-data-v3.ts, usados pelo ui-preview (one-preview-v3.test.ts:7).

6) A exclusão do worker portal-aluno-demo-publica na Cloudflare só com autorização explícita, depois de o deploy sem a demo estar verde.

7) Validação:
- npm run verify e CI verdes;
- `grep -rnI "public-demo\|PUBLIC_DEMO\|public-portal-demo\|PublicDemo" --exclude-dir=node_modules --exclude-dir=.git .` vazio;
- um dry-run do workflow oficial de deploy precisa passar a guarda de bindings.

**Ganho**

Cerca de 780 linhas e um worker, um deploy e um gate de build a menos.

**Risco / cuidados da correção**

É uma funcionalidade publicada e controlada pelo ADM, e retirá-la mexe em CI, deploy e recursos Cloudflare (que exigem autorização). Não toca login, notas nem portal real, mas é decisão de produto e de infraestrutura do responsável.

<details><summary>Notas da verificação</summary>

Verificador: As contagens wc -l conferem:
- workers/public-portal-demo/index.ts: 134
- src/public-portal-demo: 42
- vite.public-demo.config.ts: 55
- build/public-demo-boundary-v1.ts: 45
- wrangler.public-demo.jsonc: 22
- tsconfig.public-demo.json: 13
- public-demo-control-v1.tsx + .css: 104
- server/platform/public-demo-http-v1.ts: 73
- shared/public-demo-control-v1.ts: 25
- scripts/ci/public-demo-deploy-preflight-v1.ts: 66
- tests/public-demo: 213

**A demo é decisão registrada do responsável**
docs/infra/PUBLIC_PORTAL_DEMO.md:10-14 registra 'decisão do responsável, 28/10/2026' para o botão 'Visão do aluno (demo)' e para as páginas abertas.

**O roteiro está incompleto e, seguido como está, bloquearia a publicação**
1. O deploy de produção valida os bindings de serviço com `services.length !== 3` e com o NOTAS_SYNC_SERVICE na posição [2] (deploy-cloudflare-pages.yml:200-212). Tirar o binding de wrangler.jsonc:37-40 sem reescrever essa guarda faz o deploy oficial falhar em 'Private Portal/demo/notas-sync entrypoint bindings are invalid'. Isso trava a publicação do Centro e o binding da sincronização OneDrive.
2. Faltam no roteiro:
- tests/ci/public-demo-deployment-v1.test.ts (79 linhas);
- tests/observability/public-demo-control-ui-v1.test.tsx (70);
- tests/observability/public-demo-http-v1.test.ts (100);
- tests/admin-rate-limit-coverage-v1.test.ts:9 e 64-66;
- tests/runtime-env-service-bindings-v1.test.ts:11 e 15;
- tsconfig.json:14 (referência ao tsconfig.public-demo.json);
- worker-configuration.d.ts:17;
- docs/infra/PUBLIC_PORTAL_DEMO.md (84);
- deploy-cloudflare-pages.yml:156, 162-163, 167-168, 200-212 e 239-249;
- validate-pull-request.yml:168-169 e 175-176.
3. A remoção do worker portal-aluno-demo-publica na Cloudflare é ação de infraestrutura e exige autorização explícita (AGENTS.md).

Nada disso toca login, notas ou o portal real. É uma funcionalidade publicada por decisão do responsável e mexe no pipeline de deploy, por isso 'avaliar'.

</details>

---
