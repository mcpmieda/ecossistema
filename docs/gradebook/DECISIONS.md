# Decisões oficiais do Banco de Notas

Este é o índice cronológico normativo. A primeira decisão oficial prevalece, salvo substituição expressa. Arquivamento documental não revoga regra por si só.

## BN-DEC-001 — Construção integrada e técnica

**Data:** 2026-08-31  
**Status:** vigente

O novo Banco de Notas será construído no repositório `ecossistema-escola`, integrado ao Centro de Administração, com processo técnico e sem governança burocrática desnecessária.

## BN-DEC-002 — HeroUI e shell único

**Data:** 2026-08-31  
**Status:** vigente

HeroUI React v3 é o sistema visual transversal. O Banco usa o mesmo shell, sidebar, topbar, pesquisa, perfil, autenticação e permissões do Centro. Não criar aplicativo, autenticação ou shell paralelo.

## BN-DEC-003 — Experiência funcional para usuários leigos

**Data:** 2026-08-31  
**Status:** vigente

A interface deve parecer um sistema de trabalho pronto para uso, não um painel técnico de configuração. Configurações ficam em segundo plano, com defaults válidos. A navegação é orientada a tarefas, linguagem escolar e aprofundamento progressivo.

## BN-DEC-004 — Fontes iniciais restritas

**Data:** 2026-08-31  
**Status:** vigente

A fonte operacional inicial são as planilhas atuais dos professores. O arquivo `BANCO DE NOTAS 2026.xlsb` é referência funcional para o comportamento global. Outras fontes, incluindo SMECEL e sincronizações automáticas, ficam fora do escopo inicial.

## BN-DEC-005 — Importação direta, sem planilha técnica intermediária

**Data:** 2026-08-31  
**Status:** vigente

O usuário importa os arquivos reais existentes em XLSB/XLSX/XLS. Não exigir conversão para planilha técnica padronizada. Uma camada de adaptadores internos pode existir; uma nova planilha padrão só será considerada se uma fonte futura demonstrar necessidade concreta.

## BN-DEC-006 — Preservação integral da fonte

**Data:** 2026-08-31  
**Status:** vigente

A importação nunca altera o arquivo original. Todos os registros encontrados são preservados, inclusive posições históricas, transferidos e movimentos `FOI PARA` / `ESTAVA NO`. Filtros futuros determinam a população vigente sem apagar histórico.

## BN-DEC-007 — Motor nativo construído junto com o Banco

**Data:** 2026-08-31  
**Status:** vigente

Toda referência documental a “motor nativo futuro” deve ser interpretada como motor obrigatório nas fases iniciais da construção. Ele será implementado em funções puras, versionadas e testáveis. Durante a migração, os valores importados e os calculados pelo motor permanecem separáveis e comparáveis. A mudança de autoridade oficial para o motor exige aceite explícito; não ocorre silenciosamente.

## BN-DEC-008 — Uma regra acadêmica, um único núcleo

**Data:** 2026-08-31  
**Status:** vigente

Importação, Desempenho, Conselho, Boletins, pesquisa e relatórios não mantêm motores próprios. Todos consomem contratos e resultados do domínio acadêmico central.

## BN-DEC-009 — Arquitetura modular, não uma página gigante

**Data:** 2026-08-31  
**Status:** vigente

O Banco será dividido em módulos com rotas e limites claros: Importação, domínio/motor, Auditoria, centrais de entidades, Desempenho, Conselho, Boletins/Relatórios e Configurações. As responsabilidades ocultas do Excel viram serviços e contratos, não telas que imitam guias.

## BN-DEC-010 — Desempenho como projeção analítica

**Data:** 2026-08-31  
**Status:** vigente

Desempenho é uma área read-only sobre dados e resultados oficiais do Banco. A matriz da turma é o centro da experiência; detalhes aparecem por interação. Desempenho não possui cadastro, armazenamento ou cálculo acadêmico paralelo.

## BN-DEC-011 — Desenvolvimento paralelo por issues e contratos

**Data:** 2026-08-31  
**Status:** vigente

As fases serão issues-pai. Entregas pequenas serão issues executáveis por diferentes agentes, com caminhos permitidos, contratos, dependências, critérios de aceite e testes. O repositório permanece único; branches são curtas; integração ocorre continuamente na `main`.

## BN-DEC-012 — Memória oficial no repositório

**Data:** 2026-08-31  
**Status:** vigente

Conversas não são memória oficial. Qualquer agente deve compreender e continuar o projeto lendo `AGENTS.md`, `docs/gradebook/`, a issue atribuída e seus contratos. O integrador mantém `PROJECT_STATE.yaml` após merges.

## BN-DEC-013 — Publicação progressiva no site oficial

**Data:** 2026-08-31  
**Status:** vigente

Toda entrega independente, utilizável e não bloqueada por outra fase deve ser integrada à `main`, publicada pelo workflow oficial e verificada em `admin.escolaieda.com`. Código incompleto só pode chegar à `main` quando não quebra a aplicação e permanece inacessível até estar pronto.

## BN-DEC-014 — Segurança do repositório público

**Data:** 2026-08-31  
**Status:** vigente

Nenhum dado real de estudante pode ser versionado ou exposto em issues, PRs, fixtures, logs ou screenshots. Testes no repositório usam dados sintéticos ou anonimizados; validações com arquivos reais ocorrem de forma controlada fora do Git.

## BN-DEC-015 — Precedência da primeira divergência

**Data:** 2026-08-31  
**Status:** vigente

Quando instruções entrarem em conflito, a mais antiga permanece oficial. Qualquer substituição deve citar a decisão anterior, explicar o impacto e ser confirmada explicitamente pelo responsável.

## BN-DEC-016 — Cloudflare D1 como armazenamento físico

**Data:** 2026-08-31  
**Status:** vigente  
**Origem:** issue #200

Cloudflare D1 será o armazenamento físico principal da base acadêmica do Banco de Notas. O navegador não será a base institucional e as planilhas permanecem fonte documental/importação, não banco transacional.

O domínio continua independente do fornecedor: código acadêmico conhece portas de persistência, não `D1Database`, SQL, Wrangler ou bindings. Todo acesso real ocorre pelo backend autorizado do Centro. Banco, binding, migrations, índices e recuperação serão criados somente por issues próprias; esta decisão não autoriza provisionamento silencioso.

O plano gratuito pode ser usado em desenvolvimento e piloto, com medição de leituras, escritas e armazenamento. Se o volume exigir, a evolução prevista é alterar o plano Cloudflare sem trocar a tecnologia ou o modelo do Banco.

## BN-DEC-017 — Identidade lógica da fonte e reimportação incremental

**Data:** 2026-08-31  
**Status:** vigente

O nome do arquivo é metadado de origem, não identidade permanente. O SHA-256 identifica conteúdo binário idêntico:

- mesmo hash com outro nome é o mesmo conteúdo renomeado e não gera duplicação;
- hash diferente pode ser nova versão da mesma fonte lógica quando ano, professor e contexto acadêmico forem compatíveis;
- contexto incompatível ou ambíguo exige confirmação humana; o sistema não associa silenciosamente;
- salvar novamente um arquivo pode mudar bytes/metadados sem mudar notas, portanto a comparação acadêmica relevante sucede a comparação do hash;
- valores inalterados não criam nova versão acadêmica;
- valores novos ou alterados criam nova versão e preservam integralmente a versão anterior.

A reimportação será idempotente, incremental e auditável. Não se adotará a estratégia de apagar a base e recriar todas as linhas a cada atualização.

## BN-DEC-018 — Saúde e limites são globais no Centro de Administração

**Data:** 2026-08-31  
**Status:** vigente  
**Issue planejada:** #220

Quotas, consumo, disponibilidade e saúde de Cloudflare, D1, Workers e integrações pertencem ao Centro de Administração, em área administrativa global `Configurações → Saúde e limites`.

Cada módulo pode fornecer métricas próprias, inclusive impacto estimado de importações do Banco de Notas, mas não mantém um painel isolado de infraestrutura. Tokens e credenciais nunca chegam ao navegador; métricas são obtidas por backend autorizado e não podem conter nomes, notas ou payload acadêmico. A indisponibilidade da fonte de métricas deve gerar estado parcial/desatualizado, não indisponibilidade do ambiente inteiro.

## BN-DEC-019 — Autoridade nativa, comparação proporcional e correção determinística

**Data:** 2026-09-02  
**Status:** vigente  
**Origem:** issue #349  
**Complementa:** BN-DEC-007; não altera a autoridade ativa antes do rollout autorizado

O motor nativo do Banco Online é a autoridade-alvo dos resultados acadêmicos determinísticos cobertos por perfil oficial versionado. A planilha permanece fonte documental/de importação e referência independente de Auditoria. Valores e estados `imported` e `calculated` permanecem separados, versionados, preservados e auditáveis. Conselho de Classe e demais decisões explicitamente humanas permanecem fora da autoridade automática do motor.

A mudança efetiva de autoridade continua temporal, versionada, reversível e não retroativa por padrão. O ano, período e data exatos de vigência somente serão definidos após piloto real aprovado e pelos gates próprios de ativação. Histórico, snapshots, boletins, reimpressões e decisões emitidos sob autoridade anterior permanecem reproduzíveis segundo a autoridade e a versão vigentes quando foram produzidos.

### Comparação proporcional de desempenho

A comparação entre trimestres ou períodos comparáveis usa `basis = percentage`, com base percentual normalizada pela semântica oficial do perfil/versionamento aplicável a cada lado. Pontos brutos de escalas diferentes não são base válida para comparação proporcional.

Assim, por exemplo, `24/30 = 80%` e `32/40 = 80%` são equivalentes para essa comparação. A regra não fixa `T3 = 40`: cada período usa o máximo e a semântica percentual oficiais do respectivo perfil versionado, preservando a correção quando a distribuição institucional mudar.

Mudança apenas do máximo do período não impede a comparação quando os dois lados podem ser normalizados oficialmente. Se diferenças de perfil alterarem a semântica além da escala, os períodos somente são comparáveis quando houver compatibilidade oficialmente declarada; na ausência dela, o estado é `not-comparable`.

Esta decisão não autoriza tolerância ou epsilon. Também não autoriza percentual por atividade, média, ranking, índice ou outra métrica derivada. A comparação proporcional deve poder ser desativada por configuração administrativa server-side e auditável, nunca por decisão local do navegador.

### Divergência entre Banco e planilha

A verificação preserva exclusivamente os estados oficiais `match | expected-difference | mismatch | not-comparable`.

Um `mismatch` com possível impacto acadêmico interrompe o fluxo ou piloto afetado para investigação e impede liberação, publicação ou fechamento definitivo enquanto não houver reconciliação autorizada. A investigação não presume que a planilha esteja errada nem que o Banco esteja errado. Divergência também não devolve automaticamente autoridade à planilha após futura ativação do motor nativo.

O resultado calculado pelo motor, o estado de verificação contra a fonte importada e o estado de liberação institucional permanecem separados. Um resultado pode estar calculado e ainda assim permanecer bloqueado para liberação por reconciliação pendente.

### Correção automática determinística

Correção automática é autorizada somente quando todas as condições abaixo forem simultaneamente verdadeiras:

1. a causa raiz estiver identificada por evidência oficial suficiente;
2. existir exatamente uma correção legítima derivável dos contratos e regras vigentes;
3. a correção não exigir julgamento pedagógico ou administrativo;
4. a operação gerar nova versão ou registro auditável e preservar a evidência anterior;
5. CAS, idempotência, transação e rollback aplicáveis forem preservados.

Quando inequivocamente demonstráveis, são exemplos permitidos: corrigir estado normalizado interno produzido incorretamente pelo importador quando a célula ou fonte observada determina univocamente o valor correto; recomputar e versionar resultado derivado obsoleto a partir de inputs oficiais e regra versionada já vigente; e reaplicar transformação determinística corrigida sem apagar o histórico anterior.

Não é correção automática autorizada: editar silenciosamente o arquivo Excel original; escolher entre duas interpretações plausíveis; inventar valor ausente; transformar decisão humana em cálculo; alterar código ou regra em runtime por auto-modificação; sobrescrever manualmente resultado calculado sem fluxo oficial; ou corrigir automaticamente a planilha quando a própria fonte documental estiver errada. Nesse último caso, deve existir ocorrência registrada e correção da fonte por fluxo autorizado.

Se a causa for defeito de código do motor ou do importador que exija mudança de regra ou implementação, o sistema bloqueia o caso e registra a evidência. O código é corrigido pelo processo normal de desenvolvimento e, somente depois, os dados são reprocessados e versionados pelos fluxos oficiais.

### Produção, piloto e autoridade futura

Fica autorizada a continuidade futura, somente após contratos, implementações e gates técnicos correspondentes estarem verdes e por issues operacionais próprias, para criação/configuração do D1 acadêmico produtivo e binding, migrations remotas controladas, smoke acadêmico produtivo e piloto privado real Banco × planilha. Essa autorização de direção não executa nem dispensa readiness, evidência, rollback ou autorização controlada de cada gate. Dados reais continuam proibidos no repositório e na CI públicos.

Durante o piloto, `imported-source` permanece autoridade. O Banco calcula em paralelo e compara de forma independente com a planilha; divergências relevantes interrompem o piloto até investigação e reconciliação conforme esta decisão.

Com piloto aprovado e todos os gates satisfeitos, a #347 poderá ativar `native-engine` somente para vigência explicitamente definida. A partir dessa futura ativação, o Banco determinará os resultados determinísticos cobertos pelo perfil vigente, enquanto a planilha continuará preservada e comparada como referência independente. Um `mismatch` material poderá bloquear publicação ou fechamento até reconciliação, mas não devolverá automaticamente autoridade à planilha.

A presença desta decisão no repositório não altera o `authorityMode`, não provisiona produção, não aplica migrations, não executa smoke ou piloto e não implementa a #347. A remoção do hard stop `comparison-semantics-not-integrated` da #189 ainda exige contrato compartilhado, implementação e integração próprios.

## BN-DEC-020 — Piloto integral e autoridade nativa imediata por escopo

**Data:** 2026-09-02  
**Status:** vigente  
**Origem:** issue #384  
**Complementa:** BN-DEC-019  
**Substitui BN-DEC-019:** exclusivamente quanto à suposição de rollout ou vigência única/global da autoridade nativa; todas as demais regras, separações, bloqueios e salvaguardas da BN-DEC-019 permanecem vigentes.

O primeiro piloto acadêmico real deve abranger a escola inteira, e não uma amostra reduzida. A janela continua privada e controlada e, durante a validação, `imported-source` permanece a autoridade. O piloto integral não remove nenhum gate: continuam obrigatórios autorização server-side, runbook de recuperação, RPO/RTO definidos, stop conditions e evidência pública apenas agregada e sanitizada.

### Escopo do piloto integral

No escopo suportado, a validação deve exercitar de ponta a ponta:

- importação e reimportação;
- Auditoria e reconciliação;
- Desempenho e comparação proporcional;
- Boletins, snapshots e reimpressão;
- Relatórios;
- Conselho e decisões humanas exclusivamente nos limites já formalizados;
- restart, recuperação, CAS e histórico;
- limitações conhecidas process-local quando forem efetivamente atingidas pelo piloto.

Um escopo somente pode ser considerado aprovado para futura ativação nativa quando não houver `mismatch` material não reconciliado nele; qualquer `expected-difference` possuir razão oficial e documentada; `not-comparable` não for tratado como `match`; defeitos de software identificados tiverem sido corrigidos pelo fluxo normal de desenvolvimento e o escopo tiver sido revalidado; e segurança, privacidade, histórico, recuperação e stop conditions permanecerem verdes. Não se exige identidade absoluta quando houver `expected-difference` oficialmente válida.

### Autoridade nativa imediata após aprovação do escopo

Depois que um escopo acadêmico estiver aprovado, `native-engine` deve poder tornar-se a autoridade para novos resultados desse escopo imediatamente a partir do instante de implantação ou ativação oficialmente registrado, inclusive dentro do ano letivo em curso. Não existe espera automática até o próximo trimestre ou próximo ano.

Cada vigência continua obrigatoriamente explícita, temporal, versionada, não retroativa, auditável e reversível conforme o runbook. Resultados, snapshots, boletins, reimpressões e demais registros anteriores à vigência preservam a autoridade histórica sob a qual foram produzidos.

### Rollout progressivo por escopo acadêmico

A transição para `native-engine` é progressiva, por escopo acadêmico formal, e não um flip global obrigatório. A representação final deve preferir identidades acadêmicas já existentes, como `academicYearId` combinado com turma, `teachingAssignment` e/ou disciplina, conforme o contrato versionado final determinar.

Escopos distintos podem, portanto, permanecer temporariamente em autoridades diferentes: um escopo aprovado pode operar com `native-engine` para novos resultados a partir de sua vigência registrada enquanto outro continua em `imported-source` até cumprir seu próprio gate. A seleção de autoridade nunca pode depender de flag local, preferência do navegador ou escolha ad hoc do cliente.

### Evolução contratual obrigatória antes da #347

O contrato V1 já representa `authorityMode` nos resultados e os registros possuem contexto acadêmico suficiente para sustentar uma futura seleção por resultado/escopo. Contudo, consumidores oficiais V1 como `BulletinModelV1` e `ClassPerformanceReadModelV1` ainda restringem sua autoridade a `imported-source`.

Por isso, a #347 não pode ser implementada como simples flag global. Antes de sua implementação final, uma issue própria `[BN][CONTRATO]` deve definir evolução versionada e compatível para seleção de autoridade por escopo e para os consumidores oficiais, preservando a interpretação e o histórico V1. Conversão silenciosa de registros históricos é proibida.

### Papel da planilha após ativação nativa

Depois que um escopo migrar para `native-engine`, upload e reimportação de planilha continuam autorizados como entrada ou atualização de lançamentos e como evidência documental/auditável. Os valores importados permanecem preservados e disponíveis para comparação independente, enquanto o motor nativo recalcula os resultados determinísticos cobertos pelo perfil vigente.

Divergência não devolve automaticamente autoridade à planilha. `Mismatch` material continua bloqueando liberação ou fechamento conforme a BN-DEC-019, e correção automática continua limitada aos casos deterministicamente elegíveis já formalizados.

### Conselho e decisões humanas

Conselho de Classe e demais decisões explicitamente humanas permanecem fora da autoridade automática do motor. O rollout por escopo não transforma decisão humana em cálculo e não cria regra de Conselho.

### Sequenciamento operacional

A Onda 23 permanece inalterada e sequencial: `#380 → #381 → #382 → #383`. Ela prepara recurso/binding, migrations e smoke controlado e deve terminar com o production gate novamente `OFF`. Esta decisão não antecipa dado real, piloto ou ativação antes da conclusão verde da #383.

Depois da #383, a Onda 24 deve começar pela revisão das limitações conhecidas contra o piloto integral, abrir a janela privada da escola inteira ainda com `imported-source` autoritativo, executar comparação e reconciliação completas, corrigir deterministicamente apenas o que for elegível e corrigir defeitos de software pelo fluxo normal, revalidar os escopos e produzir um mapa explícito de escopos `eligible-for-native-activation` versus bloqueados.

A #347 permanece bloqueada até a Onda 23 e a Onda 24 estarem concluídas com evidência suficiente, a evolução contratual de autoridade por escopo estar integrada, o primeiro escopo de ativação estar definido, a vigência imediata estar explicitamente registrada para cada ativação ou lote, rollback/recovery estarem confirmados e não existir hard stop acadêmico material no escopo a ativar. Quando liberada, a #347 deve executar rollout progressivo por escopo, não uma ativação global obrigatória.

Esta decisão não cria critério automático de prontidão por turma ou disciplina, tolerância ou materialidade numérica, retroatividade, seleção de autoridade no cliente, regra de Conselho, fallback automático para a planilha nem conversão silenciosa do histórico V1. Sua publicação, por si só, não altera `authorityMode`, não executa piloto, não abre o runtime acadêmico produtivo, não provisiona recurso, não aplica migration e não implementa a #347.

## BN-DEC-021 — PostgreSQL via Hyperdrive como armazenamento físico principal

**Data:** 2026-09-08  
**Status:** vigente  
**Origem:** issue #586  
**Substitui BN-DEC-016:** integralmente quanto à tecnologia de armazenamento físico principal. As regras de independência do domínio, backend autorizado e proibição de banco no navegador permanecem vigentes.

Supabase PostgreSQL, acessado exclusivamente pelo backend Cloudflare através do binding Hyperdrive `PROD_DB`, passa a ser a tecnologia-alvo de armazenamento físico do Banco de Notas e deve tornar-se o armazenamento oficial após os gates de migração desta decisão.

A substituição é motivada por evidência de produção controlada e benchmark comparável do importador V8. O caminho D1 permaneceu funcional e correto, mas a carga acadêmica versionada expandida apresentou custo de persistência incompatível com a meta operacional. Em contraste, o caminho PostgreSQL/Hyperdrive executou aplicação set-based de dezenas de milhares de itens em aproximadamente 1,2–1,3 s na fase de apply e concluiu o benchmark V8 shadow completo significativamente abaixo da linha de base D1, mesmo incluindo custos artificiais de conexão, tabelas temporárias, rollback e segunda passagem `no-changes`.

### Separação entre storage e autoridade acadêmica

Esta decisão altera somente a tecnologia de persistência física. Ela não altera, acelera nem substitui `authorityMode` acadêmico. `imported-source`, `native-engine`, rollout por escopo, Conselho humano e as regras das BN-DEC-019/020 continuam independentes desta migração.

O domínio continua provider-independent. Código acadêmico deve continuar conhecendo portas de persistência, não `postgres`, SQL específico, Hyperdrive, Supabase ou connection strings. Adapters/composição backend são a fronteira do provedor.

### Estado durante a migração

Até o cutover final, D1 permanece a autoridade física canônica existente. A simples presença de schema, adapters ou dados no PostgreSQL não torna o PostgreSQL oficial.

A migração deve ser controlada e reversível, nesta ordem mínima:

1. criar schema PostgreSQL produtivo versionado e equivalente aos invariantes oficiais;
2. usar role de aplicação dedicada e de menor privilégio; conexão de superuser não é configuração final aceitável;
3. implementar adapters PostgreSQL equivalentes às portas oficiais, preservando CAS, versionamento, idempotência, snapshots e histórico;
4. executar backfill D1 → PostgreSQL por backend privado, sem dados reais em Git, CI, issues ou logs públicos;
5. verificar contagens, versões, relações, invariantes e checksums/hashes técnicos sanitizados suficientes para provar equivalência;
6. executar janela de shadow/dual verification sem duplicar autoridade acadêmica;
7. realizar cutover explícito por issue operacional própria, com rollback documentado;
8. após o cutover, manter D1 preservado e sem novas escritas por uma janela de rollback definida;
9. somente após aceite da janela de estabilidade o D1 deixa de ser considerado storage oficial ativo.

### Consistência, cache e conexão

Hyperdrive é a camada oficial de conexão/pooling entre Cloudflare e PostgreSQL. O caminho acadêmico deve preservar read-after-write estrito. Query caching que possa devolver leitura stale em operações acadêmicas versionadas deve permanecer desativado ou configurado de forma compatível com essa garantia antes do cutover.

O backend deve continuar usando conexão encapsulada pelo binding; connection strings e credenciais não entram em código, navegador ou logs. A latência de conexão observada em benchmarks deve ser monitorada separadamente do tempo de apply e não pode ser mascarada como tempo de banco.

### Backup e rollback

A migração não pode reduzir a capacidade de recuperação existente. Antes do cutover, deve existir política explícita de backup/restore do PostgreSQL adequada ao uso institucional, além da cópia D1 preservada durante a janela de rollback.

Nenhuma limpeza, exclusão ou desativação definitiva do D1 é autorizada por esta decisão. Qualquer remoção futura exige issue própria depois da estabilidade do PostgreSQL estar comprovada.

### Memória do trabalho D1

O conhecimento acumulado com D1 continua válido e deve ser preservado no repositório, inclusive schema, padrões `streams + versions`, CAS, staging, `db.batch()`, snapshots, auditoria, reimportação incremental e diagnóstico de limites. A migração de storage não autoriza apagar migrations, adapters históricos ou documentação necessária à recuperação antes de uma decisão específica de arquivamento.

A publicação desta decisão autoriza abrir e executar issues operacionais de migração PostgreSQL nos limites acima. Ela não aplica migration de produção, não move dados reais e não efetua o cutover por si só.

## BN-DEC-022 — Consolidação relacional e programa final

**Data:** 2026-09-10. **Origem:** decisões e homologações da #613; #625/#627/#629 e PRs #626/#628/#630; arquivamento #631/#632; programa final autorizado e registrado em #182/#633/#634/#635/#406/#347/#596.

Esta decisão consolida mudanças já aprovadas e define sua precedência documental. Não aplica DDL, não ativa endpoints, não muda dados ou autoridade por sua publicação.

### Substituições expressas

**Substitui BN-DEC-021**, exclusivamente no roteiro executável da migração física e na suposição de equivalência do modelo `streams/versions`: a #613 reconstruiu e homologou o schema relacional simplificado como autoridade de persistência. A sequência antiga de backfill/shadow não será reexecutada nem seu schema recriado. PostgreSQL/Supabase via Hyperdrive `PROD_DB`, backend autorizado, privacidade, menor privilégio e recuperação continuam obrigatórios. D1 antigo não é automaticamente backup das novas escritas.

**Substitui BN-DEC-017**, apenas quanto à representação física de versões: estado atual em tabelas relacionais e histórico de deltas reais, sem exigir streams/versions nem duplicação integral de payloads. Identidade lógica, detecção de alteração semântica, atomicidade e idempotência continuam. Reimportação idêntica não gera DML/histórico acadêmico; pode atualizar diagnósticos operacionais, que são outro conjunto de dados.

**Substitui BN-DEC-006 e a obrigação de retenção de ocorrências de BN-DEC-019**, somente para diagnósticos de importação conforme #629: manter evidências atuais da última leitura do arquivo/ano; apagar as resolvidas ao substituir esse conjunto; adicionar as novas ou ainda presentes. Não existe histórico de resolvidos. Essa exceção não apaga histórico acadêmico, deliberações humanas nem registros oficiais emitidos, e nunca permite alterar a planilha original.

**Complementa BN-DEC-007/019/020**: o motor simplificado e suas projeções existem; o cutover de persistência não prova aceite acadêmico de todos os consumidores. A #347 deixa de ser uma repetição da migração física e mantém a aprovação por consumidor/escopo, versão/vigência e recuperação, com evidências do piloto #406. Não são autorizados flip global, reinterpretação retroativa, escolha de autoridade pelo browser ou eliminação automática de AM/U.

**Atualiza o sequenciamento de BN-DEC-011/012** para quatro entregas grandes: FINAL-1 #633, FINAL-2 #634, FINAL-3 #635, FINAL-4 #406; aceite #347 e entrega #596. Issue/branch/PR, contratos explícitos, revisão e integração autorizada permanecem. PR parcial não encerra a fase inteira.

### Modelo e semântica consolidados

A Relação é o cadastro mestre anual. Pessoa e vínculo são separados; número não é reutilizado naquele vínculo. Oferta tem identidade ano/turma/disciplina/professor; slot identifica instrumento, não sua descrição. Armazenar fatos em inteiros de milésimos; não persistir somas derivadas. `0,1` de fonte é zero acadêmico; zero manual/de fórmula e branco têm semântica de vazio. Limpeza em escopo completo remove o valor atual com histórico; indisponibilidade não inventa zero nem apaga anterior. `N/C` é exclusivo da REC e permanece distinto de valor numérico. Descrição vazia preserva a anterior. Valor acima do máximo é aviso conforme revisão posterior da #613, não bloqueio pela redação inicial superada do corpo da issue.

`fechamento.am*_fonte` e `u_fonte` são referências independentes de comparação. REC é fato permanente; substitui a nota normal somente no cálculo correspondente. Decisão humana de Conselho não é fórmula. Todos os detalhes acadêmicos permanecem definidos pelo núcleo/contratos e decisões da #613, não por esta síntese documental.

São 19 tabelas centrais e uma de diagnósticos. Uma lacuna institucional real de persistência exige proposta mínima e contrato explícito; o número 19 não é motivo para omitir voto/fechamento/snapshot nem para reconstruir o modelo antigo inteiro.

### Fontes funcionais e lacunas

O documento `PAINEL DESEMPENHO` de 29/08/2026 é a referência funcional de Desempenho. Do documento antigo `APENAS CONSELHO` de 23/08/2026, somente o conteúdo de Conselho é preservado como referência funcional. O restante não governa novamente importação, persistência ou Auditoria.

Há diferenças entre o Conselho documental, os códigos atuais de decisão e o contrato institucional V2 antigo. Distinção entre reprovações, voto opcional/desempate, edição/reabertura e fechamento exigem conciliação explícita na #635 por issue de contrato. Não inferir equivalência entre estados diferentes, diretor a partir de administrador nem fatos históricos inexistentes.

### Critério de verdade

Distinguir: fonte normativa, implementação na branch, código integrado, publicação, uso produtivo e homologação. `PROJECT_STATE.yaml` registra a baseline auditada, não flags produtivas inferidas. O mapa de consumidores é um diagnóstico estático dos caminhos, não um teste HTTP autenticado. Testes históricos leem documentos históricos; testes atuais não exigem que a documentação continue descrevendo D1 canônico ou produção OFF.

## BN-DEC-023 — Integração e deploy das entregas concluídas

**Data:** 2026-09-10, 12:31 UTC. **Origem:** autorização explícita do responsável na conversa; registro na #182, comentário `5618750384`. Inclui a remediação de dependências #637.

**Substitui a exigência de confirmação individual de merge/deploy** dos roteiros anteriores, inclusive das #633/#639 e PRs #636/#640, para as entregas do escopo de desenvolvimento aprovado neste repositório. Concluir, revisar, integrar e publicar **sem nova confirmação por PR**. A autorização permanece até revogação ou alteração do escopo pelo responsável.

O fluxo continua: issue e contrato quando necessário → branch curta → revisão do diff → `npm run verify`/CI no head final → merge com SHA esperado → deploy pelo workflow oficial → verificação/checkpoint. Falhas de validação, conflitos ou regressões materiais interrompem a publicação. Não contornar checks, aprovações exigidas pela proteção ou limites de autorização; não habilitar merge incondicional nem criar orquestrador permanente.

Não amplia autorização para apagar dados/recursos, executar migrations destrutivas, alterar regras ou autoridade acadêmica, ACL/RLS, pessoas/permissões, secrets, proteções de branches ou infraestrutura. Essas decisões continuam próprias. Deploy aprovado não é aceite acadêmico #347, piloto #406, teste de restore ou smoke autenticado/visual: registrar evidência e limitação separadamente. PR parcial não encerra FINAL-1.

## BN-DEC-024 — Ano letivo 2026 fixo e comparação somente entre trimestres

**Data:** 2026-09-10. **Origem:** decisão explícita do responsável; #649 e PR #650. Complementa BN-DEC-022/023 e substitui os planos correntes de criação/seleção de anos e de comparabilidade ainda não decidida em #633/#634/#646.

O produto ativo fica restrito ao ano letivo **2026** nesta etapa. Remover criação/gestão de anos, seletor global, catálogo usado para escolha, preferência no browser e qualquer comparação entre anos letivos. Centrais relacionais, Desempenho e importação canônica recusam outro ano antes de ler ou persistir. `ano`/`ano_letivo` permanecem como chaves estruturais, FKs e isolamento; não apagar schema/histórico nem executar mudanças de dados produtivos. A materialização técnica do único registro 2026 pela importação da Relação continua permitida quando necessária às FKs do mesmo fluxo, sem abrir criação de outro ano.

Comparações são apenas entre trimestres de 2026: T2→T1 e T3→T1 ou T2, com referência escolhida explicitamente. Comparar o mesmo aluno, turma, componente, lente e modo pela proporção `valor/máximo oficial positivo`; relação exata maior/igual/menor e diferença em pontos percentuais. Zero participa e valores acima de 100% não são limitados. Resultado, Quantitativo e Qualitativo são elegíveis; Avaliações por slot, T1 e Visão geral não são.

Leitura excluída, parcial, vazia, N/C, recuperação pendente, não aplicável, indisponível ou sem máximo positivo não recebe comparação. Não criar tolerância, tendência, ranking, equivalência de instrumentos, melhora/piora pedagógica ou nova regra acadêmica. A autoridade é observação descritiva sobre a projeção calculada, nunca emissão oficial.

Atual e referência devem nascer do mesmo snapshot PostgreSQL read-only/repeatable-read e do mesmo conjunto de fatos, sem N+1. Seleções ficam em memória e respostas obsoletas são canceladas/descartadas. Os registros atuais do banco podem servir como massa de teste, mas não como dados oficiais ou aceite institucional. A validação visual de FINAL-1/FINAL-2 será única e feita depois com o responsável; avisá-lo imediatamente antes de iniciá-la.

## BN-DEC-025 — Configuração docente vem da fonte e ordem curricular é única

**Data:** 2026-09-11. **Origem:** continuidade autônoma autorizada pelo responsável; #660. Complementa BN-DEC-022/024 e encerra a adaptação pendente da manutenção docente em #633.

Professor, componente e oferta de 2026 são reconhecidos e materializados pelas planilhas importadas. Não criar cadastro manual paralelo, nomes alternativos, confirmação, vigência ou versões ausentes do schema simplificado. A Central de professor é a configuração docente relacional: consulta as ofertas reconhecidas e orienta correções pela fonte/importação. O transporte `maintenanceVersion: 1`, próprio do modelo antigo, deixa de ser servido antes de instanciar aquele runtime; os arquivos exclusivos sem consumidor foram retirados após prova estática de dependência, preservados pelo histórico Git.

A ordem de apresentação dos componentes é a observada em `CONFIGURAÇÃO`/`CONFIGURAÇÕES!H3:I16`: P, M, H, G, C, A, RL, RD, F, ET, I e CT. Desempenho, Boletins (aba removida em 20/11/2026), resultados anuais e Centrais usam a mesma função. Componente desconhecido fica depois, em ordem estável, sem sigla/posição inventada. Ordem não integra a identidade acadêmica e não autoriza arraste manual de colunas.

Esta decisão não altera importador, dados/schema de produção, cálculo, regras ou autoridade oficial. Uma futura edição cadastral dentro da aplicação exigiria contrato, durabilidade e decisão próprios; não pode reaproveitar silenciosamente o modelo V1.

## BN-DEC-026 — Trilha humana mínima sem resolução manual de achado

**Data:** 2026-09-11. **Origem:** decisão final da #613 sobre achado corrente × histórico de tratamento; autonomia de produto delegada pelo responsável; contrato #674. Complementa BN-DEC-022 e substitui apenas a lacuna declarada pela #658.

A Auditoria mantém duas verdades independentes. `importacao_diagnostico` continua sendo o snapshot substituível das pendências atuais. A trilha humana é append-only e oferece somente `RECONHECIDO` e `ANOTAÇÃO`. Não criar estado ou botão manual `RESOLVIDO`, `IGNORADO` ou `DESCARTADO`: o achado sai das pendências apenas quando a fonte é corrigida e reimportada. A ação humana nunca altera fato acadêmico nem oculta diagnóstico.

O histórico preserva contexto mínimo sem duplicar o nome do aluno; ator é o OID UUID da sessão, horário é server-side e comandos são idempotentes. Ano fixo 2026, endpoint administrativo/no-store e ACL privada de `SELECT, INSERT`, sem `UPDATE/DELETE` ou acesso público/cliente.

Esta decisão autoriza contrato e implementação em branch/PR. **Não autoriza aplicar o DDL em produção**: a migration aditiva e o código dependente aguardam a autorização explícita de schema preservada pelo responsável.

## BN-DEC-027 — Autorização e aplicação da trilha humana da Auditoria

**Data:** 2026-09-11. **Origem:** autorização explícita do responsável após a PR #675 ficar verde. Complementa BN-DEC-026 e encerra exclusivamente seu gate de DDL.

Fica autorizada a migration aditiva `0006_import_diagnostic_treatment_v1.sql` em produção e a integração/publicação do código dependente após os gates da BN-DEC-023. A autorização não alcança outro schema, backfill, mudança de dado acadêmico, resolução manual de achado, regra, autoridade, binding, segredo, permissão de pessoa ou infraestrutura.

Antes do DDL foi capturado um dump lógico privado e seu restore foi comprovado em PostgreSQL descartável. O preflight confirmou a baseline `29/227/203/62/51`, 12 sequências, somente 2026 e alvo ausente. A migration registrada `import_diagnostic_treatment_v1` levou o catálogo a `30/246/218/66/52` e 13 sequências; a relação nasceu vazia, com ACL `SELECT, INSERT` somente para `gradebook_app`, sem `UPDATE/DELETE` nem acesso de `PUBLIC`, `anon` ou `authenticated`. Funções, triggers e contagens acadêmicas permaneceram iguais. O Advisor de segurança terminou sem alertas; avisos de índice não utilizado na relação vazia são esperados antes do primeiro uso.

## BN-DEC-028 — Anos materializados pela Relação e reprovação terminal R/R

**Data:** 2026-09-11. **Origem:** decisão explícita do responsável; contrato #676. Substitui BN-DEC-024 somente quanto ao ano fixo e à ausência de seleção global; complementa BN-DEC-022/025–027. Comparação entre anos continua proibida.

A importação da Relação materializa idempotentemente o ano letivo declarado. Planilhas de notas somente ingressam depois da Relação do mesmo ano e nunca são reinterpretadas em outro ano. Aluno, vínculo, turma, oferta, fatos, diagnósticos, Conselho, fechamento, boletim e relatório permanecem isolados por `ano`; a mesma pessoa nominal em anos diferentes recebe IDs distintos e não é unida pelo nome.

De 2027 em diante o ano é criado em Configurações, e a tela abre no ano em curso (BN-DEC-132).

O shell oferece um único seletor global, alimentado pelos anos já materializados e mantido somente em memória. O ano mais recente abre por padrão. Trocar o ano invalida leituras anteriores e todas as áreas passam a operar no novo contexto sem seletores locais. Comparações continuam restritas a trimestres do mesmo ano, conforme a regra proporcional da BN-DEC-024.

`R/R` é um marcador de fonte exclusivo da Recuperação e distinto de nota, vazio e `N/C`. Se aparecer em qualquer trimestre de recuperação de qualquer componente, o resultado anual do aluno é exatamente `REPROVADO`, sem recuperação pendente e sem elegibilidade ao Conselho. A ocorrência é preservada em máscara própria e histórico de fechamento; não é convertida em voto nem decisão humana. AM/U importadas continuam autoridade oficial e o Conselho continua humano somente para elegíveis.

A migration `0007_multiyear_rr_v1.sql` é aditiva: acrescenta a máscara R/R, amplia os estados históricos e remove apenas as duas restrições físicas que fixavam snapshots/tratamentos em 2026. Não executa backfill, `UPDATE`, `DELETE` ou reinterpretação retroativa.

## BN-DEC-029 — Aplicação da extensão multi-ano/R/R sem backup gerenciado

**Data:** 2026-09-11. **Origem:** autorização explícita do responsável na #676 e decisão de adiar backup gerenciado. Complementa BN-DEC-028 e encerra exclusivamente o gate de DDL da `0007`.

A migration `0007_multiyear_rr_v1.sql` foi aplicada em produção como `multiyear_rr_v1`, versão `20260911201622`, depois de replay PostgreSQL descartável e preflight exato. A operação não criou backup gerenciado por decisão consciente do responsável; essa limitação permanece fora do aceite de recuperação operacional e não autoriza presumir RPO/RTO.

O preflight confirmou catálogo `30/246/218/66/52`, 13 sequências, somente 2026 materializado, coluna alvo ausente e as oito constraints históricas esperadas. O postflight confirmou `30/247/221/66/52`, 13 sequências, 4 funções e 3 triggers; todas as contagens acadêmicas permaneceram idênticas, os 4.463 fechamentos existentes ficaram com `rec_rr_mask = 0`, nenhuma máscara R/R foi inventada e nenhuma constraint obsoleta permaneceu. O Advisor de segurança terminou sem alertas.

## BN-DEC-030 — Configurações, reset anual e vínculo Em curso

**Data:** 2026-09-12. **Origem:** solicitação explícita do responsável; contrato #688. Complementa BN-DEC-022/023/026/028/029 e cria uma exceção deliberada de retenção somente para o reset anual confirmado.

O Banco de Notas passa a ter a área **Configurações**. Sua primeira operação administrativa é `Resetar o sistema`: limpar integralmente um único ano letivo materializado, escolhido pelo seletor global, para permitir novo lançamento a partir das planilhas. Não existe reset global, reset de sequências, `DROP`, `TRUNCATE`, reconstrução de schema ou efeito sobre outro ano.

O reset anual é uma ação excepcional e explícita. Prévia somente leitura enumera as contagens; execução exige a frase exata `RESETAR <ano>`, confirmação de irreversibilidade e a mesma revisão da prévia. O servidor autentica a capability administrativa, confere origem/provider/gate e executa o conjunto em transação serializável com bloqueio. Mudança desde a prévia, ano ausente ou qualquer falha encerram sem exclusão parcial.

Para esse comando confirmado, “tudo referente ao ano” inclui cadastro anual, vínculos, ofertas, instrumentos, notas, fechamentos, importações, diagnósticos e tratamentos, deliberações/fotografias do Conselho, boletins emitidos e históricos atribuíveis ao ano. Esta decisão substitui a retenção append-only da BN-DEC-022/026 **somente durante esse reset anual deliberado**. Diagnóstico sem ano permanece porque não pode ser atribuído com segurança. Ao final, o próprio registro `ano_letivo` é removido; o ano só volta ao catálogo quando uma Relação o materializa novamente.

A migration `0008_year_reset_acl_v1.sql` autoriza somente `DELETE` nas dez relações posteriores que tinham ACL append-only; não concede `ALL`, `TRUNCATE`, DDL, acesso público/cliente ou permissão a usuário. A aplicação/publicação da ACL fica autorizada como parte da entrega #688 sob os gates da BN-DEC-023. Isso não autoriza executar um reset produtivo durante desenvolvimento, deploy ou smoke; cada execução continua dependendo da confirmação final do operador na própria interface. A ausência de backup gerenciado deve permanecer visível e não pode ser apresentada como resolvida.

Na matriz de Desempenho, `vinculo.situacao = NULL` significa vínculo regular vigente e é apresentado como **Em curso**. É rótulo de interface derivado da Relação, não nova situação persistida nem resultado acadêmico. A limpeza de código permanece seletiva: não adicionar fallback legado e não remover contratos ainda consumidos apenas por semelhança de nome.

A ACL foi aplicada em produção como `year_reset_acl_v1`, versão `20260912004843`, sem DML. O preflight confirmou as dez relações alvo, os dois anos materializados e ausência de `DELETE`; o postflight preservou integralmente as contagens anuais e o catálogo `30/247/221/66/52`, com 13 sequências, 4 funções e 3 triggers. `gradebook_app` recebeu somente `DELETE` adicional nessas relações, `PUBLIC`/`anon`/`authenticated` permaneceram sem grants e o Advisor de segurança terminou sem alertas. Nenhum reset produtivo foi executado.

## BN-DEC-031 — Observação granular, zero real e nomes de avaliações

**Data:** 2026-09-16. **Origem:** pedido explícito do responsável na conversa; #817 / PR #818. Substitui a semântica zero=vazio da BN-DEC-022 exclusivamente nos intervalos granulares AV1/AV2/PARA/atividades 1–10 do novo produtor canônico identificado.

Célula efetivamente lida em branco significa atividade não realizada; zero digitado ou resultado numérico zero de fórmula significa zero acadêmico. Indisponível, instrumento inativo e fonte ainda não observada não significam “Não fez”. O marcador legado 0,1 continua zero; AM/REC/U não recebem a nova conversão. Linha atual com nota NULL e flags históricos registram a observação sem reconstruir fatos antigos descartados. O produtor sem a nova identificação preserva a compatibilidade. Não há backfill automático; reimportação é necessária quando a informação anterior foi perdida.

A interface granular do Banco e do Portal apresenta “Não fez” e “Tirou zero”, sem substituir a nota trimestral, a autoridade imported-source ou decisões humanas. O cadastro Nomear avaliações define seis nomes por ano/trimestre/AV1–2, com CAS, coordenação e evento transacional. Os nomes são apresentação, nunca identidade nem nova fórmula; podem atualizar rótulos já publicados sem trocar os resultados. Boletins emitidos mantêm seu snapshot (aba removida em 20/11/2026). Autosave de nascimento continua sendo uma escrita autorizada, validada e rastreável; simplificação visual não elimina as confirmações de operações críticas.

A entrega inclui as migrações aditivas mínimas (`0009_granular_observations_names_v1.sql`), sem reset/reimportação/backfill produtivo durante desenvolvimento. Gates de integração/publicação permanecem BN-DEC-023; DDL e verificação produtiva devem constar separadamente no checkpoint. Não autoriza migração destrutiva, mudança de ACL/identidade/secrets ou alteração de regras acadêmicas fora dos slots explicitamente pedidos.

## BN-DEC-032 — 0,1 como nota decimal comum

**Data:** 2026-09-17, 13:35 UTC. **Origem:** determinação explícita do responsável; contrato #837. Substitui exclusivamente a convenção de marcador 0,1 das BN-DEC-022/031 no caminho ativo de novas importações.

`0,1` é número comum: leitura manual, texto decimal com vírgula/ponto e resultado numérico salvo de fórmula preservam **100 milésimos**, participantes de somas, médias e indicadores conforme seus critérios existentes. Não converter esse valor em zero nem preferir uma normalização antiga ao escalar bruto recém-observado. A nova identificação do produtor inclui `decimal-grades-v1`.

Nos instrumentos granulares, vazio observado permanece “Não fez” e zero real permanece “Tirou zero”, como na BN-DEC-031. Fonte indisponível ou fórmula sem cache não recebem nenhum desses diagnósticos e não apagam o valor anterior. A remoção da sentinela 0,1 também alcança os valores decimais de AM/REC/U, sem modificar os outros estados ou a convenção separada de zero/vazio desses campos. Não altera N/C, R/R, aplicabilidade da recuperação, pesos, máximos, arredondamento final ou autoridade imported-source.

Zeros anteriormente gravados não são convertidos por suposição: é necessária reimportação de uma fonte que ainda contenha 0,1. Históricos, contratos antigos e boletins emitidos permanecem interpretáveis em seu contexto. A atualização do Portal segue as políticas existentes, sem republicação forçada. Não autoriza backfill, DML direto ou mudança de schema em produção. Integração e publicação seguem BN-DEC-023, com validação manual no navegador a cargo do usuário.

## BN-DEC-033 — Elegibilidade e composição da recuperação paralela

**Retificação vigente:** a composição aditiva desta entrada foi uma interpretação equivocada do executor, expressamente corrigida pela BN-DEC-035/#850. O texto abaixo é preservado como histórico de implementação, não como autorização para somar Q+PARA.

**Data:** 2026-09-17, 23:12–23:14 UTC. **Origem:** regra e composição explicitadas nesta conversa, seguidas da ordem de execução imediata; contrato #844. Substitui no núcleo ativo a exigência de AV1/AV2 preenchidas e a composição anterior por substituição do quantitativo pela PARA. Não altera o histórico documental nem a REC final.

Q = AV1 + AV2; L = qualitativo. Ausência contribui zero à aritmética, sem converter o fato NULL em nota zero. Elegível somente se Q < 60% de 13,5/13,5/18 E Q + L < 60% de 30/30/40. Usar limites institucionais e total exato anterior à PARA, sem arredondar, sem exigir qualquer das duas notas e sem circularidade. Igualdade com qualquer limite dispensa a paralela. Definições estruturais ausentes continuam indisponíveis; cobertura permanece separada da elegibilidade.

Conforme a composição explicitada e aprovada na conversa, se elegível e PARA > Q, somar PARA uma única vez ao quantitativo original: bruto = Q + PARA + L. Caso contrário, bruto = Q + L. Preservar `rawMilli` e o arredondamento homologado em `roundedMilli`; o detalhe pode apresentar a soma exata pelo opt-in `includeRawSum: true`, sem fórmula na UI nem alteração do formato recebido por clientes antigos. Um benefício registrado não pode ser ocultado apenas porque as avaliações regulares estão ausentes.

Esta mudança alcança o cálculo descritivo corrente, não sobrescreve AM/U importadas, não muda decisões humanas ou snapshots emitidos e não executa DML/DDL, backfill, reimportação ou republicação forçada. Gates de integração/publicação continuam BN-DEC-023; CI, deploy e smoke devem ser comprovados separadamente.

**Atualização (11/12/2026, decisão 7.4 do responsável na PR #1660).** O opt-in `includeRawSum` e o campo `rawMilli` do detalhe saíram do contrato `relational-performance-v2` e do servidor: nenhuma tela os pedia. O núcleo continua calculando `rawMilli`.

## BN-DEC-034 — PARA visível e exigível somente para elegíveis

**Exceção vigente:** BN-DEC-035/#850 determina que PARA numérica, inclusive zero, seja respeitada mesmo sem elegibilidade normal. O caso sem elegibilidade e sem nota continua oculto; pendências de outros instrumentos permanecem independentes.

**Data:** 2026-09-18, 00:45 UTC. **Origem:** determinação explícita do responsável; contrato #848. Complementa BN-DEC-031/033 e substitui a exclusão incondicional da PARA da cobertura de lançamentos. Não modifica os limites, a composição aditiva ou o arredondamento da BN-DEC-033.

Nas listas individuais, a PARA só aparece quando `parallelApplicable === true` no núcleo. Existência de nota, zero ou vazio observado não contorna a elegibilidade. Para elegíveis, vazio observado é “Não fez” e zero numérico é “Tirou zero”; ausência de observação não autoriza inventar “Não fez”. O fato original continua armazenado mesmo quando a linha é ocultada.

A PARA integra `coverage.requiredSlots` somente quando o instrumento existe no trimestre e o aluno é elegível. Valor nulo mantém o instrumento pendente; qualquer valor numérico, inclusive zero e nota sem ganho, resolve esse instrumento. PARA não elegível não cria pendência. Os asteriscos, estado parcial e consumidores de cobertura devem seguir a saída do núcleo; não apagar ausências em outras avaliações/atividades, inventar instrumento inexistente ou transformar período inteiramente vazio em nota zero.

A matriz compartilhada de avaliações pode manter a coluna PARA quando há elegíveis no recorte visível, mas não revela valor ou “Não fez” nas células não elegíveis. Sem elegíveis, a coluna e o resumo de instrumento são omitidos. Resultado, dimensão quantitativa considerada, estatísticas, comparações e novas prévias de Boletim (aba removida em 20/11/2026) reutilizam a cobertura aplicável, sem fórmula paralela na UI.

O Portal aplica o filtro aos fatos da edição aprovada, sem consultar notas novas para substituir uma publicação anterior. Notas oficiais AM/U, calendário, permissões, opção de parciais, autoUpdate, períodos publicados e snapshots já emitidos são preservados. Não há DML/DDL, reimportação ou republicação forçada nesta entrega. A orientação #846 permanece: não acrescentar comentários explicativos às telas. Revisão, CI e deploy seguem BN-DEC-023.

## BN-DEC-035 — PARA melhora o quantitativo e respeita nota lançada

**Data:** 2026-09-18, 09:39–09:57 UTC. **Origem:** esclarecimento e confirmação explícitos do responsável; contrato #850. Retifica a interpretação aditiva do executor na BN-DEC-033/#844 e acrescenta a única exceção à ocultação da BN-DEC-034/#848. A composição Q+PARA nunca foi a intenção confirmada pelo responsável.

Quantitativo original Q é somente AV1 + AV2. PARA é uma chance de melhorar esse quantitativo; não é uma terceira avaliação adicional e não aumenta o máximo. Elegibilidade normal E mantém Q < 8,1 E Q+L < 18 em T1/T2; Q < 10,8 E Q+L < 24 em T3, com limites exatos antes de PARA/arredondamento e sem exigir notas em qualquer AV.

Nota numérica P lançada pelo professor, inclusive zero, é a única exceção: aparece e participa da comparação mesmo sem E. Vazio não aciona exceção. `parallelApplicable` passa a representar a aplicabilidade efetiva E OU P numérica. Se P > Q, quantitativo considerado = P; caso contrário = Q. **Bruto = max(Q,P) + L**, ou Q+L sem P. Ganho = max(P-Q,0). Exemplo confirmado: Q=4, P=7, L=10 -> 17, não 21. Arredondamento permanece na função homologada.

Cobertura e exibição seguem o mesmo núcleo: PARA existente/elegível nula é pendência; zero/nota resolve somente PARA; ausência sem observação não vira Não fez. Sem E e sem P, ocultar e não criar pendência. Com P, mostrar a nota ou Tirou zero, inclusive nos recortes e resumos compartilhados. A exceção já está resolvida e não apaga outras pendências. Não emitir aviso de PARA proibida para a exceção agora permitida; preservar decodificação histórica.

Cálculos de resultado usam o quantitativo considerado; diagnósticos das duas avaliações preservam Q original. Portal usa fatos da edição aprovada, sem consultar notas atuais para substituir a edição. AM/U importadas, snapshots e fatos/históricos não são sobrescritos; sem DML/DDL, reimportação, backfill ou republicação forçada. Não acrescentar comentários técnicos às telas. Revisão e publicação seguem BN-DEC-023; CodeRabbit pode auxiliar somente nesta correção, conforme escopo explícito da #850, sem autorização permanente.

## BN-DEC-036 — Correções qualitativas fechadas de 2026 e T3 em andamento

**Data:** 2026-09-18. **Origem:** auditoria de contagens #852 e autorização explícita do responsável para corrigir as pendências; #855. Complementa BN-DEC-022/031/032/035 sem alterar fórmula acadêmica.

A divergência de máximo qualitativo é corrigida somente quando a causa é determinística em trimestre encerrado. T3 permanece em andamento até 16/12/2026 e não recebe máximos, atividades ou completude inventados. Educação Física 6B, Português 6C/6D e Redação 7D em T3 ficam fora da correção desta decisão.

Nos 12 oferta-trimestres fechados de T1/T2 investigados, uma definição de Ética 6A/T2 é restaurada de 3,0 para 6,0 porque há histórico anterior em 6,0 e lançamentos válidos até esse valor. Os demais excessos são slots qualitativos extras sem nenhuma nota numérica; esses slots deixam de ser ativos, e suas observações vazias atuais são convertidas de observado-em-branco para não observado com histórico explícito. Nenhuma nota numérica é apagada ou alterada.

A correção é durável no importador por manifesto estreito de ano/professor/turma/componente/trimestre/slot. Qualquer mudança futura na definição investigada ou qualquer evidência de lançamento em slot suprimido bloqueia a normalização e exige nova investigação; não mascarar fonte nova. A normalização é aplicada no produtor canônico e novamente no servidor antes da persistência.

A migration 0010 registra importação de correção, instrumento_historico e nota_historico, remove somente diagnósticos correntes comprovadamente resolvidos e emite a revisão acadêmica existente do Portal quando essa integração está instalada. Boletins emitidos, AM/U, REC, PARA e decisões humanas permanecem intactos.


## BN-DEC-037 — RLS de defesa em profundidade no schema gradebook

**Data:** 2026-09-18. **Origem:** auditoria de segurança e autorização explícita do responsável para corrigir a pendência; #856 / PR #858. Complementa as ACLs privadas existentes sem mudar autoridade acadêmica, identidade ou fórmula.

As 30 tabelas do schema `gradebook` passam a usar Row Level Security. Antes desta decisão, `PUBLIC`, `anon` e `authenticated` já não possuíam USAGE/CRUD efetivo no schema, portanto a auditoria não identificou exposição direta por esses papéis. RLS acrescenta uma segunda camada de defesa, sem substituir grants.

Cada tabela recebe a policy `gradebook_app_backend_v1`, restrita à role dedicada `gradebook_app`, com `USING (true)` e `WITH CHECK (true)`. Essa policy não concede operações: SELECT/INSERT/UPDATE/DELETE continuam limitados pela ACL específica de cada relação. `gradebook_app` permanece NOSUPERUSER/NOBYPASSRLS. Não usar `FORCE ROW LEVEL SECURITY`; migrations/proprietário e papéis administrativos continuam com sua semântica PostgreSQL própria. `PUBLIC`, `anon` e `authenticated` permanecem explicitamente revogados no schema, tabelas e sequências.

A migration falha se o conjunto esperado de 30 tabelas mudar ou se `gradebook_app` estiver ausente/com BYPASSRLS, obrigando futuras tabelas a receber decisão explícita em vez de proteção presumida. Produção recebeu `gradebook_rls_v1` na versão Supabase `20260918114401`; postflight confirmou 30/30 tabelas com RLS ON, FORCE OFF, 30 policies, 112 grants backend preservados, zero grants anon/auth e contagens acadêmicas inalteradas. O Advisor de segurança terminou sem alertas.

O schema `student_portal` não é incluído automaticamente. A auditoria verificou zero acesso direto de anon/auth às 27 tabelas atuais e abriu #859 para avaliar RLS com matriz própria de runtime, autenticação, publicação e jobs.

## BN-DEC-038 — Importação autoritativa do estado atual da planilha

**Data:** 2026-09-18. **Origem:** determinação explícita do responsável; #862. Substitui a preservação conservadora de definição anterior quando uma célula de definição foi realmente observada vazia e retifica a durabilidade da trilha humana da BN-DEC-027. Não altera fórmula acadêmica, AM/U, REC, PARA, Conselho ou snapshots de boletim.

Cada nova importação de notas é a fotografia atual da fonte. Máximo, nome e nota observados substituem o estado corrente do mesmo slot. Instrumento qualitativo com máximo/nome realmente apagados e sem qualquer lançamento deixa de integrar o payload já no navegador e deve ser removido do PostgreSQL; uma coluna retirada não deixa nota NULL nem definição vazia para trás. Branco de aluno em instrumento ativo continua sendo fato atual “Não fez” e permanece distinto de coluna excluída.

Vazio observado e indisponibilidade técnica são estados diferentes. Campo realmente lido vazio é autoritativo. Campo/célula que não pôde ser lido preserva somente aquele dado anterior e gera diagnóstico com guia, célula, causa e correção sugerida. O Transport V9 permanece compatível e usa definitionSnapshotVersion 1, unavailableMaximumSlots, unavailableDescriptionSlots e unavailableValueSlots; requests antigos sem o marcador preservam a semântica anterior.

Importações novas deixam de criar nota_historico e instrumento_historico; essas relações passam a ser legado vazio após a limpeza #863. A importacao continua podendo registrar a operação atual e os históricos de fechamento/vínculo permanecem fora desta decisão.

A Auditoria continua fotografia atual. Se a nova observação não contém mais uma chave diagnosticada, qualquer reconhecimento/anotação correspondente também é removido na mesma substituição; BN-DEC-027 deixa de autorizar tratamento humano órfão. O manifesto específico da #855 é retirado: a correção produtiva realizada naquela entrega permanece, mas futuras planilhas são governadas pela fotografia atual, não por exceções fixas de professor/turma.

## BN-DEC-039 — Sem histórico granular de nota/instrumento no estado corrente

**Data:** 2026-09-18. **Origem:** determinação explícita do responsável; #863. Complementa BN-DEC-038 e substitui a retenção histórica granular de nota/instrumento das decisões anteriores. Não altera a autoridade de AM/U, REC, PARA, Conselho ou boletins.

`nota_historico` e `instrumento_historico` deixam de ser parte operacional do Banco de Notas. Seus dados acumulados são apagados e novas importações não gravam valores anteriores de nota, máximo ou descrição. O estado atual autoritativo é a última fotografia válida da planilha.

As duas relações físicas permanecem temporariamente vazias para compatibilidade de schema, reset e restore. (Remoção física feita pela `gradebook-simplified/0025`, aplicada em 30/11/2026 — auditoria BD-005, decisão D19.) `gradebook_app` mantém leitura/exclusão, mas perde INSERT/UPDATE; o buffer de importação rejeita tentativa de writer granular. Uma futura remoção física das tabelas exige migration separada. Essa migration é a `0025_drop_granular_history_and_unused_indexes_v1.sql` (auditoria BD-005, decisão D19 de 29/11/2026): o reset anual, a exclusão de aluno e o importador deixam de citar as tabelas, a guarda do buffer sai junto e a migration as remove depois do deploy, abortando se houver qualquer linha.

Linhas `nota(NULL)` não são lixo por si só: se pertencem a instrumento atual, representam observação vazia/“Não fez” e permanecem. Instrumento qualitativo sem máximo, sem descrição e sem qualquer observação é resíduo e pode ser removido. `fechamento_historico`, `vinculo_historico`, Conselho e snapshots de boletim permanecem fora desta limpeza.

`importacao` deixa de ser criada para mudanças de estado atual sem histórico retido. Linhas antigas sem qualquer referência retida são removidas; linhas necessárias por histórico de fechamento/vínculo permanecem. Auditoria corrente não conserva tratamento órfão.

## BN-DEC-040 — Reset anual não conserva coordenação técnica do ano removido

**Data:** 2026-09-18. **Origem:** auditoria produtiva e determinação explícita do responsável; #870. Substitui somente a cláusula anterior de #703/#706 que fazia `academic_revision` e provas técnicas sobreviverem ao reset.

Quando `Resetar o sistema` conclui com sucesso, o ano deixa de existir também no estado técnico diretamente atribuível a ele: `student_portal.revision_event`, `student_portal.year_reset_preview_proof` e `student_portal.academic_revision` são removidos na mesma transação, depois de o token consumido e as pós-condições acadêmicas terem sido validados. Nenhuma dessas linhas é necessária para representar um ano inexistente.

O guard de contas Portal permanece: qualquer conta com vínculo acadêmico vivo bloqueia preview/execute. Contas, credenciais, sessões, auditoria de identidade e tombstones de vínculo não são apagados por conveniência. Diagnósticos sem ano continuam preservados. Diagnóstico com ano explícito só é persistido se o ano estiver materializado sob o lock anual, evitando que uma planilha antiga recrie revisão depois do reset; a primeira Relação confirmada repete sua Auditoria após materializar o ano. Uma nova Relação é a autoridade para rematerializar o ano; seu escritor recria a coordenação anual sob os mesmos locks antes das novas escritas.

O contrato V1 não ganha campos: suas contagens e `deletedRows` permanecem acadêmicos para compatibilidade, enquanto a ausência de resíduos técnicos passa a ser pós-condição interna obrigatória. Detalhes e regressões em [SCHOOL_YEARS.md](SCHOOL_YEARS.md).

## BN-DEC-041 — Retirada autorizada da compatibilidade D1

**Data:** 2026-09-21. **Origem:** autorizacao explicita do responsavel depois do
inventario B-16/#1078; contrato #1079. Substitui somente a preservacao operacional
do runtime D1/transportes legados descrita nos mapas anteriores, nao o dominio
ou os tipos compartilhados ainda usados pelos consumidores atuais.

Workspace V1, Performance V1, Boletins V1, Relatorios V1 e Conselho V1/V2 sao
retirados em todos os ambientes. Requisicoes validas e autorizadas recebem
HTTP 410 com o DTO `unavailable` da propria versao, depois dos mesmos guards
de auth, capability, origem, metodo, tamanho e validacao, sem banco. Migrations
D1 administrativas tambem deixam de executar em local/preview; o status usa
somente PostgreSQL. Nao ha fallback D1 quando falta configuracao PostgreSQL.

O runtime D1, seis migrations D1 e testes exclusivamente legados passam para
`Aprendizados/RUNTIME-D1-RETIRADO-1079`, fora de imports, build e execucao de
testes atuais (pasta apagada pela BN-DEC-050; o conteúdo fica no histórico do Git). A fachada PostgreSQL perde o protocolo prepare/bind/exec/batch,
o tradutor SQL e a inferencia de parametros JSON por contexto. Portas nativas,
JSON explicito, CAS, mesma transacao fisica, isolamento, locks, diagnosticos e
normalizacao de saida permanecem. O binding legado pode ser reconhecido como
entrada rejeitada, nunca consultado.

Workspace V2, Performance V2-V6 aditivo, Boletins V2/PDF (aba removida em 20/11/2026), Relatorios V2,
Conselho V3 e importacao V9/V10/V11 permanecem. Sem DDL/DML remoto, schema,
ACL/RLS, infraestrutura ou mudanca academica. Aceite exige testes direcionados
e de mutacao, revisao independente, CI/gates do head final, merge commit e
deploy oficial.

## BN-DEC-042 — Instrumento em branco é "não fez"; todo resultado é final

**Data:** 2026-10-08. **Origem:** determinação explícita do responsável na conversa de 08/10/2026, com alcance "sistema inteiro". Substitui, no motor simplificado, a regra de cobertura que tornava incompleto o trimestre com instrumento exigido em branco, e a exclusão dos resultados parciais dos indicadores. Substitui também a decisão 12 da especificação do fechamento no Portal apenas quanto à exigência de cobertura completa do cálculo.

Um instrumento exigido sem nota lançada é lido como atividade ou avaliação que o aluno não fez. O resultado do trimestre é a soma do que foi lançado e é final como está; `coverage.complete` passa a ser sempre verdadeiro. `missingSlots` e `reasons` continuam listando o que ficou em branco e são a origem do marcador "Parcial" e do `*` nas telas e no PDF.

Consequências aceitas pelo responsável:

- Desempenho: resultados parciais entram em médias, trajetória, comparação entre trimestres, dimensões, participação e atenção recorrente. Um período sem lançamento algum vale zero, e o painel se corrige à medida que as notas entram.
- Resultado anual e recuperação: são calculados o ano todo; aluno com trimestre em branco entra na população de recuperação.
- Boletins (aba removida em 20/11/2026): a nota calculada do trimestre é sempre emitida; o motivo `incomplete-calculation` deixa de existir. Demais bloqueios (AM oficial ausente, ano em andamento, recuperação pendente) permanecem.
- Portal do Aluno: a edição aprovada usa a mesma cobertura; a autoridade final continua exigindo concordância com AM/U da fonte.
- Conselho: a elegibilidade segue o resultado anual calculado.

Desde 30/11/2026 (auditoria ENX-207, decisão D19), o motor não tem mais a classificação de componente `in-progress` nem os estados nulos de `recoveryRequired` e `applicable`, que só existiam para a cobertura incompleta; o resultado anual fica EM CURSO apenas sem componentes. `coverage.complete` continua no transporte.

Não muda: zero digitado continua zero; AM/U importadas não são sobrescritas; snapshots e boletins já emitidos não são reinterpretados; as leituras por instrumento (lente Avaliações e atividades para revisar) continuam considerando apenas notas lançadas.

Participação segue a mesma leitura: instrumento de participação com máximo conhecido e sem nota mantém seu máximo no denominador e soma zero; instrumento sem máximo conhecido continua fora. A variação entre trimestres não exige mais preenchimento completo.

A comparação com a AM importada vale para todo resultado calculado, inclusive o marcado como parcial; sem AM importada continua indisponível.

Contrato: nenhum campo de transporte foi acrescentado ou removido. O resumo de `performance-analytics-v6` mantém a invariante anterior (`complete + partial + missing + unavailable = readings`): todo resultado é contado em `complete` e `partial` passa a ser zero; o marcador de instrumento em branco é lido do estado de cada célula. `relational-performance-v2` admite comparação com a fonte em célula parcial e `performance-analysis-v3` deixa de proibir percentual em leitura parcial fora da lente Resultado. Uma aba aberta antes da publicação valida com o contrato antigo e pode mostrar a leitura como indisponível nessas duas situações até ser recarregada. Isso não é retrocompatibilidade: é risco operacional aceito pelo responsável em 08/10/2026 ("Aceito recarregar abas antigas", registrado na PR #1263). Não há recarregamento forçado, para não descartar rascunhos.

## BN-DEC-043 - Retirada da aba Relatórios e dos contratos institucionais V1/V2

**Data:** 2026-10-10. **Origem:** pedido explícito do responsável para excluir a aba Relatórios e todo código exclusivo, preservando consumidores; contrato [#1271](https://github.com/mcpmieda/ecossistema-escola/issues/1271), PR #1270. Em 10/10/2026, 21:04 UTC, o responsável autorizou os ajustes de revisão na mesma PR e o merge depois dos testes: "Sim. Depois merge".

**Substitui BN-DEC-041 exclusivamente quanto a Relatórios:** Relatórios V2 deixa de permanecer e os contratos/serviços institucionais V1/V2 são retirados, junto com a aba `area=reports`, seu cliente e recursos exclusivos. O DTO versionado `unavailable` deixa de ser exigido para o transporte retirado de Reports V1; nenhuma outra retirada ou versão da BN-DEC-041 muda.

`POST /api/gradebook/reports` permanece somente como tombstone: origem oficial, método, autenticação e capacidade `gradebook.persistence.admin` são exigidos; requisição autorizada recebe HTTP 410 `{ state: 'retired' }` com no-store. Não interpreta o corpo, acessa banco/bindings ou depende de limiter externo. Essa exceção é deliberada e restrita ao tombstone; guards/limiters das operações vigentes permanecem. URLs antigas da aba são normalizadas para Importação sem nova entrada no histórico. (O tombstone já não existia na auditoria de 25/11/2026, MAN-016: `POST /api/gradebook/reports` não tem rota e responde 404 sem acessar banco, como `audit-workspace` e `bulletins`.)

Desempenho/PDF docente, Boletins/snapshots (aba removida em 20/11/2026), Conselho V3, Importação, Auditoria Atual e seus contratos/serviços compartilhados permanecem. O ensaio de recuperação exercita o GET vigente de `import-diagnostics` no PostgreSQL descartável, aceitando um conjunto recuperado legitimamente vazio; não restaura o adapter exclusivo de Reports.

Sem alteração acadêmica, DDL/DML produtivo, exclusão de migrations aplicadas, backups/histórico, contas, credenciais ou infraestrutura. A PR #1268 e a proposta #1269 ficam fora do escopo. CI/gates no head final, merge commit normal e checks oficiais pós-merge continuam obrigatórios; integração/publicação não comprovam validação real autenticada. SHAs e resultados efetivos são registrados na #1271 e na PR #1270.

## BN-DEC-044 - Conciliação de alunos com o relatório do Smecel, nascimento canônico e nome configurável

**Data:** 2026-10-11. **Origem:** decisões do responsável registradas na [#1269](https://github.com/mcpmieda/ecossistema-escola/issues/1269) (quatro rodadas de 10/10/2026 e complementos 1, 2, C3 e C4 aprovados em 11/10/2026); contrato [#1276](https://github.com/mcpmieda/ecossistema-escola/issues/1276), PR #1277, com as correções de auditoria pedidas pelo responsável em 11/10/2026. Vale para a primeira entrega; a frequência é entrega posterior e consome este núcleo. Esta decisão não aplica migration, não integra nem publica: a liberação segue o roteiro de [RECONCILIATION_V1.md](../student-identity/RECONCILIATION_V1.md).

**Identidade.** O identificador do aluno continua sendo o `studentUid` existente. Nome, nascimento, Filiação 1, INEP e hash da matrícula são evidências e podem mudar; nenhum deles é chave e nenhum hash de atributos vira identidade. A conciliação é central (`server/student-identity/reconciliation/`) e serve a todo o Ecossistema; nenhum consumidor mantém pareamento próprio. Conciliar não cria conta, não une contas, fotos, senhas, QR, sessões ou permissões e não funde dois `studentUid`.

As regras de associação são as da BN-DEC-131 desde 22/12/2026.

**Regras.** Com a turma ligada explicitamente pelo operador, associam sozinhas: nome igual na turma, um de cada lado; INEP e nascimento iguais; nome, nascimento e Filiação 1 iguais com INEP diferente. Nascimento divergente, homônimos, candidatos de identidades distintas e associação rejeitada ou desfeita pedem decisão humana e têm prioridade sobre as regras automáticas. Uma origem já ligada e sem revisão aberta conserva seu vínculo nas reimportações; parente com mesmo nascimento e filiação, ou rejeição registrada para outro par, não o reabre. Várias matrículas do relatório podem apontar para o mesmo aluno. Toda associação pode ser separada, e a separação não é refeita sem nova autorização.

**Relatório.** Somente a allowlist é lida e guardada: nome, nascimento, Filiação 1, INEP, hash da matrícula, turma, turno, etapa, situação, data da matrícula e data da transferência. Multifuncional, AEE e Atividade Complementar são descartados. Nascimento ausente, inválido ou futuro em linha elegível rejeita o relatório inteiro antes de qualquer gravação. Relatório recebido antes da Relação fica em pendência por 30 dias, sem criar aluno, UID, conta ou acesso.

**Nascimento.** O nascimento do relatório é o canônico e o PIN usa o ano. **Substitui o cadastro manual do ano de nascimento na aba Alunos:** tela, salvamento e comandos `birth-write`/`birth-batch` deixam de gravar. Nascimento e PIN dependente são atualizados na mesma transação. Quem já tem PIN conserva o acesso pelo dado anterior até ser conciliado; aluno que não está no relatório não recebe novo acesso ao Portal. `account_access_data` permanece somente como leitura de transição; sua retirada física exige decisão e migration próprias.

**Nome.** Uma configuração única escolhe Relação ou Relatório como fonte do nome adotado, com padrão Relatório e uso da outra fonte quando a escolhida não tem o aluno. Vale para Alunos, Portal, Desempenho, Conselho e novos Boletins (aba removida em 20/11/2026) por `gradebook.student_presentation_v1`. Boletins emitidos seguem seus snapshots. A fonte do nome não participa da comparação de identidade nem altera cálculo acadêmico, notas, AM/U ou posições da Relação.

**Relação.** Um par único de `FOI PARA`/`ESTAVA NO` entre duas turmas, com grafia diferente, é ligado com aviso quando não há conflito ou rejeição. Mais de um par sem correspondência exige escolha explícita, sem pré-seleção, exibindo as grafias originais, turmas, posições e direções. A prévia e o cancelamento não gravam; o servidor vincula a conferência ao ator, ao arquivo e à geração/revisão da base, revalidando todas as pontas sob o lock anual antes da aplicação integral, inclusive dos registros independentes. Esta redação corrige a exigência de alterar a planilha e corresponde à seção 8 da #1269. Evidência de outra pessoa na mesma posição recusa o reuso. **Substitui o reparo automático de identidade dividida do importador V9:** nem a escolha explícita autoriza fundir cadastros existentes, contornar rejeições ou mover notas, fechamentos, Conselho, contas ou fotos entre identidades.

Sem alteração de regra acadêmica, de migrations já aplicadas ou de `PROJECT_STATE.yaml`. Múltiplos anos, fusão de identidades, episódios de matrícula e frequência ficam fora desta decisão.

## BN-DEC-045 - Bloqueio parcial: problema segura só o que afeta

**Data:** 2026-11-13. **Origem:** pedido do responsável na conversa da leitura automática das planilhas do OneDrive (#1396): "bloquear só as notas, resultados, com problemas, e deixar passar os que estão ok". Vale para a importação pelo navegador e para a sincronização do OneDrive, que usam o mesmo montador canônico.

**Substitui o bloqueio da planilha inteira por erro bloqueante.** Um erro bloqueante da Auditoria deixa de impedir o lançamento do arquivo todo. Cada problema segura só o que afeta:

| Problema | Fica segurado | O resto |
| --- | --- | --- |
| Texto onde vai nota, nota negativa, mais de três casas decimais (trimestre) | a nota e o AM daquele aluno naquele trimestre; o U dele, se estiver na recuperação | lançado |
| O mesmo na recuperação (REC1–3) | a nota de recuperação e o U daquele aluno | lançado |
| AM ou U ilegível | só aquele resultado | lançado |
| Número de aluno repetido ou inválido, máximo de AV1/AV2 ausente ou inválido, trimestre ausente, números divergentes entre trimestres, aluno abaixo da linha 50 | a turma e disciplina inteira | demais turmas e disciplinas lançadas |

**Como.** A célula segurada vai como indisponível (`['u']`), contrato V9 já existente: o banco conserva o último valor bom, sem apagar e sem gravar valor errado (BN-DEC-038). O resultado calculado a partir de uma nota segurada é segurado junto, porque poderia estar errado. Uma turma e disciplina segurada fica fora do pacote e permanece como está. O arquivo só é recusado quando nenhuma turma pode ser lançada, ou por problema do arquivo todo (ano ou professor ausentes na CONFIGURAÇÃO, oferta duplicada).

**Auditoria.** Os diagnósticos continuam iguais e apontam guia, célula e causa; a orientação passa a dizer o que não foi lançado. Corrigida e salva a planilha, a nova leitura lança o valor e o diagnóstico some.

Sem alteração de contrato HTTP, schema, migration, cálculo acadêmico ou publicação do Portal.

## BN-DEC-046 - Regras de auditoria das planilhas e tela por problema

**Data:** 2026-11-13. **Origem:** pedido do responsável a partir da skill "Auditoria planilha de notas": bloquear "a depender do aluno, grupo, etc.", com código simples e rápido. Vale para a importação pelo navegador e para a sincronização do OneDrive. Segue o bloqueio parcial da BN-DEC-045.

| Regra | Fica segurado |
| --- | --- |
| 1. Notas numa atividade sem descrição | a coluna e o AM dos alunos com nota nela (substitui a regra antiga que lançava a coluna) |
| 2. Notas numa atividade sem máximo válido | a coluna e o AM desses alunos |
| 3. Ano da CONFIGURAÇÃO diferente da pasta (OneDrive) | o arquivo inteiro |
| 4. Soma das atividades do aluno acima do teto qualitativo (AK3) | o AM do aluno |
| 5. Nota acima do máximo (agora erro bloqueante) | a nota e o AM do aluno |
| 6. Soma dos máximos das atividades acima do teto qualitativo | os AMs da guia, até a planilha ser corrigida: é erro de distribuição do professor (confirmado pelo responsável em 13/11/2026, mesmo sem aluno acima do teto) |
| 7. Cabeçalho K3/K4 que não bate com o nome da guia | a turma e disciplina |
| 8. Recuperação acima do máximo do trimestre (T3+Y3+AK3) | a recuperação e o U do aluno |
| 9. Nota de trabalho com o bloco de trabalho sem peso | o AM do aluno |
| 11. AV2 preenchida com a guia em "1 AVALIAÇÃO" | o AM do aluno |
| 12. AM digitado à mão numa guia de AMs por fórmula | aquele AM |
| 14. Nome do aluno diferente da Relação (OneDrive; também na importação manual desde 15/11/2026, decisão do dono na #1473, contrato #1477) | as notas do aluno |
| 14b. Aluno da planilha que não está na Relação do sistema (OneDrive e importação manual) | só esse aluno fica fora do envio, com aviso; antes o banco recusava a planilha inteira. Turma ausente da Relação continua recusada |
| 10. Nota numa linha sem nome ou sem número de aluno | a nota não vai para ninguém; aparece como aviso na Auditoria (digitação errada ou Relação da planilha desatualizada) |

Não entram: recalcular o AM (a planilha já calcula) e nota que sumiu (pode ser correção do professor).

**Tela.** A Auditoria vira só leitura, com uma aba por problema, contagem em cada aba e lista curta por planilha. O Centro ADM não corrige nem trata achados: o professor corrige a planilha e a próxima importação, automática ou manual, tira o problema da lista. Os botões Reconhecer e Adicionar anotação saem da tela; a rota e a tabela de tratamento (#674) ficam sem uso pela interface. (Rota, serviço e contrato retirados em 30/11/2026 — auditoria ENX-001, decisão D19 de 29/11/2026; a `gradebook-simplified/0026` remove a tabela depois do deploy.)

Sem alteração de contrato HTTP, schema, migration ou publicação do Portal.

## BN-DEC-047 - Atualização dos vínculos entre planilhas pelo Worker

**Data:** 2026-11-19. **Origem:** pedido do responsável (#1541): "atualização automática de vínculos em planilhas na nuvem do OneDrive", sem PC ligado e sem custo extra, mantendo as fórmulas, o formato `.xlsb` e as macros. Autorizou, no mesmo dia, o papel de escrita do app no OneDrive da secretaria. Se der certo, o Atualizador de Planilhas do PC deixa de ser usado.

**Decisão.** O Worker `notas-onedrive-sync` pode regravar nas planilhas do OneDrive somente:

- o cache de vínculos externos (`xl/externalLinks/externalLinkN.bin|xml`), com os valores salvos nas origens;
- a marca "recalcular ao abrir".

Não altera células, fórmulas, macros nem proteção. Grava só se o cache mudar, condicionado à versão lida (`if-match`), nunca por cima de arquivo aberto (423), sem `bypass-shared-lock` e sem check-out. A versão de uma pessoa sempre vence.

A importação continua sem alterar a planilha original (BN-DEC-022). Esta decisão não muda regra acadêmica, schema, migration nem publicação do Portal; acrescenta campos opcionais ao contrato `onedrive-sync`.

**Validação (19/11/2026).**
- O teste na pasta sintética foi feito e passou: gravação, espera com o arquivo aberto (423) e gravação sobre a versão de uma pessoa.
- Com o responsável, os vínculos foram ligados só nas planilhas dos professores (`CONTROLE DE NOTAS 2026`), que recebem a Relação e os simulados.
- O Banco de Notas 2026 (`.xlsb`) deixou de ser usado, porque o Ecossistema o substituiu.
- O Atualizador de Planilhas do PC não atualiza mais essas planilhas.

## BN-DEC-048 - Recálculo das células que dependem dos vínculos

**Data:** 2026-11-19. **Origem:** pedido do responsável (#1541): quando a cópia do vínculo muda, as notas devem chegar ao Ecossistema sem ninguém abrir a planilha. Condições dele: nenhum endereço de planilha no código ("tudo pode mudar"); se alguma fórmula da cadeia não puder ser calculada com certeza, não gravar, "com indicação no painel para auditoria"; tudo rastreado para poder apagar; começar desligado.

**Decisão.** Com o **Recalcular células** ligado no painel, o Worker `notas-onedrive-sync` pode, além do que permite o BN-DEC-047, regravar o resultado guardado das fórmulas que dependem dos vínculos atualizados, só em `.xlsb`. Não muda fórmula, macro, proteção nem formato.

- A cadeia sai das fórmulas do próprio arquivo, a partir das células do vínculo que mudaram.
- Só grava o que passa na prova: com os valores antigos do vínculo, cada resultado tem de ser igual ao salvo pelo Excel.
- O que não puder ser calculado com certeza fica como estava, junto com o que depende dele, e aparece no painel e no Histórico.
- `INDIRETO`/`DESLOC` com endereço calculado fora da cadeia: nada é recalculado no arquivo.
- A planilha recalculada é lida de novo pela leitura automática.

Começa desligado. O inventário do que foi acrescentado e de como remover está em `NOTAS_ONEDRIVE_SYNC.md` (Recálculo das células). Não muda regra acadêmica, schema, migration nem publicação do Portal; acrescenta campos opcionais ao contrato `onedrive-sync`.

**Alternativa descartada.** Converter as planilhas para `.xlsm` e recalcular pela API do Excel na nuvem: a API não aceita acesso só do aplicativo (exige uma pessoa conectada).

**Atualização (29/11/2026, decisão D10 do responsável na auditoria de 25/11/2026).** O recálculo é adotado de vez e substitui o "começa desligado": não há mais liga/desliga. Toda atualização de vínculo em `.xlsb` recalcula as células que dependem dele, com as mesmas condições acima; só a tentativa que vem logo depois de uma que não terminou (CPU, memória ou sem resposta) atualiza apenas o vínculo. Saem do contrato `onedrive-sync` as ações `links-recalc-on`/`links-recalc-off` e o campo `links.recalc`, e do painel o quadro **Recalcular células**. Na mesma entrega foram corrigidos os defeitos do motor apontados pela auditoria (BUG-006 a BUG-011 e BUG-058 a BUG-060); detalhes em `NOTAS_ONEDRIVE_SYNC.md`.

## BN-DEC-049 - Conselho só com o estado atual, sem histórico e sem justificativa da reunião

**Data:** 2026-11-23. **Origem:** pedidos do responsável (#1558), ao testar a aba Conselho com os dados de 2025: "a partir de agora não precisa mais de justificativa para abrir reunião"; e, sobre a linha do tempo e os fechamentos preservados, "uma informação sempre substitui a atual sem snapshots nem histórico, por enquanto". Pediu também a contagem em cada botão de turma, sem texto, e a escolha da turma por botões.

**Decisão.** Substitui o contrato #648, e a BN-DEC-022 onde ela preservava históricos de sessão, decisão e votação e fotografias de fechamento do Conselho, somente nestes pontos:

- Abrir a reunião não leva justificativa: o comando `open` recusa o campo. Só o que é registrado sobre um aluno (decisão e contagem de votos) continua com justificativa; essas duas funções saíram do código no mesmo dia para serem refeitas (ver "Em refação", abaixo) e, até lá, o contrato não leva justificativa alguma. A reunião só abre; fechar e reabrir deixaram de existir no mesmo dia (ver "A reunião só abre", abaixo), e com eles a chave de idempotência, a versão esperada e a referência de revisão.
- Não há linha do tempo nem fotografia de fechamento. Uma informação nova substitui a atual e nada histórico é guardado. Permanecem a sessão, a decisão atual e a contagem atual de cada aluno.
- A resposta da turma deixa de trazer `timeline`, `closures`, `session.closedAt`, `session.snapshotCount` e `decision.version`. O contrato continua `contractVersion: 3`.
- Cada botão de turma mostra aprovados, reprovados e pendentes, sem texto. A operação `classes` devolve `tally: { approved, rejected, pending }` por turma, calculado da própria leitura da turma; reprovados somam os do Conselho e os por falta. No mesmo dia o `tally` ganhou `forInformation` (ver "Para conhecimento", abaixo). O pedido `tally: true`, que a acompanhava, saiu no mesmo dia (ver "Só turmas com elegíveis", abaixo).
- A turma é escolhida por botões, não por seletor.
- A migration `0023_council_current_state_only_v1.sql` remove do PostgreSQL as tabelas de histórico e de fotografia do Conselho e a coluna `conselho_sessao.fechamento_atual_id`. Ela é aplicada depois de o código ser publicado, porque o código publicado antes ainda lê essas tabelas. Em 23/11/2026 a produção não tinha linha em nenhuma tabela do Conselho.
- Não muda elegibilidade, cálculo, decisões possíveis nem votação. Os complementos do mesmo dia, abaixo, mudam quem o Conselho delibera e preveem novos votos; o cálculo continua o mesmo.

**Em refação (23/11/2026).** No mesmo dia o responsável mandou retirar do código as funções "Decisão humana", "Contagem opcional" e "Não elegíveis", porque vai refazê-las: "por enquanto não mecha nas tabelas no portgre pois podemos precisar. ao final, o que sobrar, que ficar sem uso, a gente apaga". Até a nova versão, o contrato não tem os comandos `decision` e `vote` nem o campo `vote`; a decisão atual de `conselho_decisao` continua sendo lida (fila, contagens por turma e turma concluída). `conselho_decisao` e `conselho_votacao` ficam como estão. A lista do que apagar, incluindo a `0023`, é revista com ele antes de integrar. Dos não elegíveis, só voltaram à tela, no mesmo dia, os reprovados por N/C ou R/R na planilha (ver "Para conhecimento", abaixo).

**A reunião só abre (23/11/2026).** Complemento do responsável no mesmo dia (#1558, PR rascunho #1559):

- A reunião de uma turma só abre. Não existem mais "Fechar" nem "Reabrir": saem os comandos `close` e `reopen`, a referência de revisão, a versão esperada, a chave de idempotência e as falhas de conflito (HTTP 409). A turma aparece como concluída sozinha quando todos os alunos a deliberar têm decisão (os elegíveis e, pelo complemento abaixo, os de recuperação em branco); é um estado derivado, não gravado, e a decisão pode mudar a qualquer momento, mesmo depois disso.
- Antes de a reunião estar aberta, nada pode ser inserido, só visualizado. É a regra para as funções que serão refeitas (decisão e contagem); hoje não há comando de escrita além de abrir.
- Turma sem ninguém a deliberar não tem reunião a abrir, nem o botão "Abrir reunião"; pelos complementos seguintes, ela só é listada se tiver alunos para conhecimento.
- A elegibilidade continua calculada na hora, pelas notas. Se uma nota corrigida chegar durante o Conselho, a lista muda. Não há trava no sistema; o controle é operacional: os alunos serão reconferidos antes de a decisão terminar e a escola combinou não enviar notas ao sistema nesse período.
- Sem histórico, não há como desfazer uma troca de decisão por engano: risco aceito pelo responsável.
- Divulgação ao aluno: como a decisão vale assim que registrada, haverá futuramente um controle interno para mostrar o resultado no Portal a partir de uma data. Não implementado; fica registrado só como intenção.

Consequências: o contrato continua `contractVersion: 3`, com `session.state` `not-opened | open`. Abrir de novo responde a reunião já aberta, e uma sessão fechada pela versão anterior é lida como aberta. Abrir não altera a versão de dados do Portal nem dispara aviso a ele. `conselho_idempotencia` e `conselho_votacao` ficam sem uso pelo código e `conselho_decisao` é só lida; nenhuma migration nova, e as três entram na lista do que revisar com o responsável antes de integrar. Detalhes em `RELATIONAL_COUNCIL_V3.md`.

**Só turmas com elegíveis, em botões independentes (23/11/2026).** Novo complemento do responsável no mesmo dia (#1558, PR rascunho #1559):

- A aba lista somente as turmas com alunos elegíveis. Turma sem nenhum elegível não aparece e nada a marca: saíram o travessão ao lado da turma e o aviso "Nenhum aluno elegível nesta turma". Pelos complementos seguintes, a lista passou a ser a das turmas que têm alguém para o Conselho: a deliberar ou para conhecimento.
- Cada turma é um botão independente; saiu o trilho contínuo de abas.
- Turma que não pôde ser lida continua listada, com o aviso "Contagem indisponível", para não ser tomada por turma sem ninguém.
- Ano sem nenhuma turma listada mostra "Nenhuma turma com alunos para o Conselho" (o texto era "Nenhuma turma com alunos elegíveis" até os alunos para conhecimento entrarem).

Consequências: o contrato continua `contractVersion: 3`. O pedido `classes` não tem mais o campo `tally` (enviá-lo é `invalid-request`) e a resposta traz sempre as contagens de cada turma; só fica sem `tally` a turma que não pôde ser lida. A tela lê as turmas ao entrar na aba e ao voltar a ela (no máximo uma vez a cada 30 segundos) e guarda a lista enquanto o Centro está aberto; em segundo plano só a turma aberta é relida, e ela sai da lista se a releitura vier sem ninguém para o Conselho. Nenhuma tabela ou migration muda. Em 23/11/2026, somente leitura, a consulta de notas custou de 45 a 70 ms por turma no banco de produção; a #1560 avaliou acelerá-la e foi encerrada sem mudança.

**Para conhecimento (23/11/2026).** Novo complemento do responsável no mesmo dia (#1558, PR rascunho #1559):

- O aluno que a planilha já reprova por não comparecer à recuperação (N/C) ou pelo regimento (R/R) aparece nos cartões do Conselho, num grupo "Para conhecimento", sem voto e fora das contagens da turma: "o conselho precisa ver o histórico dele nessas notas para confirmar que ele realmente teve a situação que obteve".
- A turma que só tem alunos assim aparece na lista, sem contagem no botão e sem "Abrir reunião".
- Não muda o cálculo: R/R e N/C lançados na planilha continuam reprovação, sem deliberação.

**Recuperação em branco participa da deliberação (23/11/2026).** Novo complemento do responsável no mesmo dia (#1558, PR rascunho #1559): o aluno com recuperação ainda não lançada entra na fila "A deliberar" e nas contagens da turma ("voto no conselho"), porque "nem sempre pode ser possível colocar essa informação na planilha. então a gente coloca aqui". Só o N/C já lançado na planilha fica para conhecimento.

Consequências dos dois complementos: o contrato continua `contractVersion: 3` e nomeia as duas regras, `relationalCouncilVotableV3` (elegível ou `recovery-pending`) e `relationalCouncilInformedV3` (`failed-no-show` ou `failed-repeat`). `summary` e `tally` ganham `forInformation`; as demais contagens seguem quem é deliberado. A elegibilidade continua calculada na hora, pelo mesmo read model do Desempenho. Nenhuma tabela ou migration muda.

**Votos futuros (23/11/2026; não implementado).** Decisão do responsável para a etapa dos botões de decisão, que ainda será feita. Além de aprovado e reprovado pelo Conselho, haverá:

- "Reprovado por falta": faltas às aulas, a terceira decisão que já existia.
- "Não compareceu": para a recuperação em branco.
- "Reprovado pelo regimento": o R/R.

Os dois últimos valem "como se nós tivéssemos informando isso na planilha, mas sem digitar nela" e só "para os casos em que não tem a informação na planilha". Consequência técnica analisada, não decidida: a regra de cálculo não muda; a informação dada pelo Conselho precisa de registro próprio, porque a importação regrava `gradebook.fechamento`, e precisa ser lida onde a recuperação entra no cálculo (read model do Banco e leitura do Portal), valendo a planilha quando ela estiver preenchida. Vale para esses votos a regra já registrada: nada se insere antes de a reunião estar aberta.

**Cartão do aluno (23/11/2026).** Pedidos do responsável no mesmo dia (#1558), em iterações no preview:

- O aluno em pauta é o cartão da frente de uma pilha; os anteriores da fila ficam atrás, à esquerda, e os próximos, à direita, com setas e um ponto para cada aluno da fila.
- O cartão traz a foto, o número e a situação de fim de ano: "Reprovado" até o Conselho decidir, depois a decisão; nunca "Em curso" nem transferência.
- A tabela segue o boletim da escola: componentes em colunas; nota e REC de cada trimestre em linhas; nota final ao pé. As notas sempre têm decimal. Cada nota tem fundo próprio, azul quando alcança o mínimo e vermelho abaixo; a coluna do componente não aprovado fica destacada; a recuperação ainda não lançada tem uma marca amarela.
- A nota final usa o total com a recuperação só quando ela está completa.
- Em tela larga a fila fica compacta no canto direito; em telas menores, em faixas acima do cartão.

Consequências: o contrato continua `contractVersion: 3`. Cada componente traz `termRecoveries` (REC de cada trimestre) e `annual` (total antes da recuperação), e cada nota traz `level`, do mesmo cálculo do Desempenho. Saíram do contrato os campos que nenhuma tela lia (lista em `RELATIONAL_COUNCIL_V3.md`), entre eles a paginação de `classes`: um ano com mais turmas que o limite responde `scope-too-large`, sem truncar.

**Ritmo de trabalho e pendências (23/11/2026).** Pedido do responsável no mesmo dia: durante as iterações faz-se só o necessário; documentação, testes antigos e limpeza ficam para antes do merge. Antes de integrar: rever com ele as tabelas e o código sem uso (as seis tabelas da `0023`, `conselho_idempotencia`, `conselho_votacao` e, em `conselho_sessao`, a coluna `versao` e o estado 2), aplicar a `0023` só depois de publicar o código e com o aval dele, e `npm run verify`/CI no head final. Até lá nada foi publicado e a produção não foi alterada.

**Alternativa descartada.** Manter as tabelas de histórico sem uso: o responsável pediu que fossem removidas do PostgreSQL.

## BN-DEC-050 - Memória do projeto no histórico do Git

**Data:** 2026-11-30. **Origem:** decisão D21 do responsável no questionário da auditoria de 25/11/2026 (29/11/2026): "Tirar tudo até a memória do projeto. Apagar a pasta Aprendizados e tudo sobre ela." O número BN-DEC-049 fica com a PR #1559 (Conselho).

**Substitui BN-DEC-021** somente em "Memória do trabalho D1" e **BN-DEC-041** somente quanto ao arquivo `Aprendizados/RUNTIME-D1-RETIRADO-1079`. Saem da árvore os relatórios de entrega por issue, as provas e fotografias antigas do banco, a documentação do D1 aposentado, `docs/gradebook/history/` e a pasta `Aprendizados/`. A memória passa a ser o histórico do Git, as issues e as PRs; nada disso é autoridade operacional.

Ficam na árvore os documentos canônicos listados no README do Banco, os runbooks em uso e as evidências de migrations aplicadas citadas pelos READMEs de `migrations/`. BN-DEC-001–021 estão agora no início deste arquivo, com o texto original. Uma regra vigente que só existia num relatório apagado foi mantida, curta, no documento canônico correspondente.

## BN-DEC-051 - Contrato compartilhado sem issue própria

**Data:** 2026-12-03. **Origem:** responsável, na PR #1559, ao aprovar os votos do Conselho: "não precisa de issue, pode fazer direto. e aproveite para tirar essa obrigatoriedade de issue da documentação."

**Substitui** a exigência de issue `[BN][CONTRATO]` própria para mudar contrato compartilhado (`AGENTS.md`, `AGENT_PROTOCOL.md`, `CONTRACTS.md` e a BN-DEC-020 somente nesse ponto). A mudança de contrato é feita no próprio PR da entrega, que registra o contrato alterado e o motivo; continua proibido ampliar contrato silenciosamente, e valem as demais regras de versão e compatibilidade.

## BN-DEC-052 - Votação do Conselho por quantidade e registro da recuperação em branco

**Data:** 2026-12-03. **Origem:** decisões do responsável na PR #1559, ao chegar aos botões de votação: "colocar as quantidades de cada voto e pelas quantidades o cartão traria o estado de aprovação ou não, com os demais botões de reprovado por falta, por não comparecimento (para os casos em que não tem NC em alguma disciplina) etc."; "aprovo tudo". Implementa os "Votos futuros" da BN-DEC-049.

**Decisão.**

- O Conselho registra, por aluno a deliberar, quantos votaram a favor e contra (0 a 99 cada). A maioria decide: mais a favor aprova (1), mais contra reprova (2). Empate, ou nenhum voto, não decide: o aluno continua a deliberar e a tela diz "Empate". Desempate e voto de minerva seguem fora do sistema.
- No lugar dos votos, três motivos: reprovado por falta (3, a decisão que já existia); reprovado por não comparecimento (4) e reprovado pelo regimento (5). Os dois últimos valem como o N/C e o R/R da planilha "sem digitar nela": para o aluno inteiro, em todas as recuperações dele que valem e estão em branco. A nota lançada na planilha sempre vence; com ela, o registro do Conselho não tem efeito naquela recuperação.
- Uma informação substitui a outra (votos ou motivo, nunca os dois) e nada histórico é guardado (BN-DEC-049). "Limpar votação" apaga os votos e o motivo do aluno. Só se grava com a reunião aberta.
- A decisão do Conselho passa a valer também para o aluno com recuperação ainda não lançada (ele já era deliberado desde 23/11/2026); antes, o cálculo só a honrava para o elegível. Continua sem valer quando as notas tiram o aluno do Conselho (aprovado, acima do limite, N/C ou R/R da planilha): fica guardada e volta a valer se o caso voltar. Com recuperação pendente, o aluno que um N/C ou mais componentes reprovados que o limite já reprovam não vai a voto e a decisão dele não vale: a recuperação que falta não muda o ano.
- O resultado vale para o aluno assim que registrado e o Portal o mostra; a data de liberação do resultado é a configuração que o responsável já tem no Portal.
- Dados que chegam depois ou são corrigidos durante o Conselho: vale a regra de 23/11/2026, "a planilha vence; o Conselho só preenche o que ela deixou em branco". Votos e motivos não são apagados sozinhos; só deixam de valer enquanto o aluno não está diante do Conselho. Sem aviso no cartão por enquanto (decisão de 03/12/2026).

**Consequências.** Contrato `contractVersion: 3` com os comandos `vote` `{ studentId, approve, reject }` e `reason` `{ studentId, reason: absence | no-show | repeat | null }`; o aluno traz `votes` e a decisão aceita os códigos 1 a 5 (4 e 5 só para quem está para conhecimento por registro do Conselho). Uma regra, um núcleo: `councilRecordV1` separa decisão (1–3) de registro de recuperação (4 → N/C, 5 → R/R), `resolveSimplifiedComponentRecoveryV1` recebe `missingRecovery` e o aplica só onde a recuperação vale e está em branco, e `effectiveCouncilDecisionV1` honra a decisão também no estado `recovery`, salvo quando o resultado anual já marca o aluno como fora do Conselho (`councilEligibility: 'not-eligible'`); Desempenho, Conselho e Portal usam o mesmo cálculo, e o Portal republica o aluno quando a decisão muda. Persistência: votos em `conselho_votacao`, decisão ou motivo em `conselho_decisao`. Migrations: `0027` (antes do deploy) alarga o CHECK da decisão para 1–5 e põe valores padrão nas colunas que o código deixou de gravar; `0028` (depois do deploy, com a `0023`) apaga `conselho_idempotencia` e as colunas `versao` (sessão e votação) e `justificativa` (votação e decisão), com autorização do responsável de 03/12/2026. A mudança de contrato foi feita no próprio PR (BN-DEC-051). Detalhes em `RELATIONAL_COUNCIL_V3.md`.

## BN-DEC-053 - Reunião do Conselho fecha e reabre

**Data:** 2026-12-04. **Origem:** pedido do responsável na PR #1607, ao abrir uma reunião no preview: "eu abri a reunião mas não tem opção de fechar"; e, sobre o que o fechar faz: "quando fechar, pode abrir a qualquer momento e continuar a votação ou alterar".

**Substitui BN-DEC-049** somente em "a reunião só abre; não existem fechar nem reabrir" (complemento de 23/11/2026). O resto da BN-DEC-049 e a BN-DEC-052 continuam valendo.

**Decisão.** A reunião aberta pode ser fechada ("Fechar reunião"); fechada, aparece como "Encerrada" e nada é gravado: votos e motivos ficam como estavam e os controles de voto saem da tela. Ela pode ser reaberta a qualquer momento ("Reabrir reunião") para continuar a votação ou mudar um voto. Não se guarda quem fechou ou reabriu antes nem quando (BN-DEC-049): só o estado atual. A turma aberta com todos decididos continua aparecendo como "Concluída", sem fechar sozinha.

**Consequências.** Contrato `contractVersion: 3`: comando `close` `{ year, classId }` (o mesmo escopo de `open`; `open` reabre); `session.state` passa a `not-opened | open | closed`. Persistência: `conselho_sessao.estado` 1 (aberta) e 2 (fechada), que a coluna já aceitava; sem migration (em 04/12/2026 a produção tinha só reuniões abertas). `vote` e `reason` respondem `invalid-request` com a reunião fechada; fechar uma reunião nunca aberta também. A mudança de contrato foi feita no próprio PR (BN-DEC-051).

## BN-DEC-054 - Fotos dos alunos guardadas no navegador

**Data:** 2026-12-04, com o pedido de 06/12/2026. **Origem:** decisão do responsável na PR #1608, sobre a foto que aparecia depois da bolinha colorida: aprovou guardar as fotos no navegador "com limpeza ao sair do sistema (logout) por causa de computadores compartilhados" e autorizou flexibilizar as regras do código para as fotos ficarem mais rápidas; em 06/12: "minha intenção é que o aparecimento das fotos em qualquer lugar do ecossistema seja instantâneo, hoje e nas melhorias futuras".

**Substitui** a regra de `photo-memory-v1.ts` "nothing reaches persistent browser storage", somente para os avatares do ADM. O retrato grande do editor de fotos e a foto do próprio aluno no Portal continuam sem ficar guardados.

**Decisão.**

- O avatar aprovado que o navegador já baixou fica guardado (Cache API, um depósito por pessoa conectada) e volta para a tela antes da primeira lista abrir. Quem ainda não tem foto conhecida mostra um círculo neutro; a bolinha colorida fica só para quem não tem foto.
- O servidor continua autorizando toda leitura. Ao montar a linha, o navegador diz qual foto tem (SHA-256) e o servidor responde se ainda é a atual, sem ler o Storage; só manda a imagem quando mudou.
- O que foi guardado é apagado ao sair, quando outra pessoa entra no mesmo navegador, quando o sistema abre sem sessão ou para alguém sem área que mostre fotos (Desempenho, Painel do Aluno, Biblioteca) e quando uma leitura é recusada (401/403). Não há prazo de validade: sem um desses eventos, as fotos continuam guardadas.
- Telas novas usam `LinkedStudentPhotoAvatarV1`; nenhuma tela cria outro carregamento de foto.

**Consequências.** Contrato do lote de avatares (`shared/student-photos/avatar-batch-v1.ts`): `known` na requisição e a marca `unchanged` na resposta; quando nenhuma imagem sai na resposta, a segunda checagem de autorização e catálogo não é repetida. Sem migration. Mudança de contrato feita no próprio PR (BN-DEC-051).

## BN-DEC-055 - Ficha individual do aluno

**Data:** 2026-12-06. **Origem:** pedidos do responsável na PR #1608: plano aprovado em 04/12/2026 (área Ficha antes de Conselho, filtros por turma e situação, impressão individual e em lote); em 06/12: "rápida, barata e eficiente", "bonita também", "quero incluir abaixo a frequência anual do aluno", "deixa o topo mais compacto, e deixa a lista de alunos à direita", botões de turma sempre à vista com "Todas" primeiro, botões de imprimir no topo e sem setas na ficha. A planilha antiga serve só de inspiração de uso: nenhuma fórmula ou macro é copiada.

**Decisão.**

- Área **Ficha** no Banco de Notas, antes de **Conselho**, para quem lê o Desempenho. Abre na primeira turma; os filtros valem na hora, sem botão de pesquisar.
- A folha A4 traz: escola e ano letivo; foto, nome, turma e número; situação; nascimento, naturalidade, filiação e endereço; notas de cada trimestre com a REC e a nota final por componente; e a frequência anual (faltas por mês, aulas, faltas e percentual).
- Uma regra, um núcleo: notas, REC, nota final e situação são as do Conselho e do Desempenho (a decisão do Conselho em vigor vem antes do resultado calculado); a frequência é contada como no Portal do Aluno, com o calendário escolar do ADM e sem contar o dia de hoje.
- Os dados cadastrais são os que o Relatório de alunos do Smecel já traz pelo Coletor (`attendance.student_report_profile_v2`, até aqui só da rematrícula). A Ficha usa nascimento, naturalidade, filiação e endereço; nada mais da ficha de matrícula sai do servidor. Sem dado, ou com o cadastro aguardando revisão na Conciliação, a linha fica em branco e a ficha imprime do mesmo jeito. Quem lê o Desempenho passa a ler esses quatro dados dos alunos.
- Impressão pelo navegador, a partir da mesma folha da prévia (uma ficha, ou o lote marcado na lista). O plano previa PDF com `pdf-lib`; a impressão direta evita desenhar a folha duas vezes.
- Remanejados ("Foi para…") não entram: a ficha é da turma atual do aluno.

**Consequências.** Contrato novo `shared/gradebook-contracts/records/student-records-v1.ts` e rota de leitura `/api/gradebook/student-records` (área Desempenho, sem gravação). O contrato do Conselho exporta o componente do ano (`relationalCouncilComponentSchemaV3`) e o servidor expõe `councilComponentsV3`, usados pelos dois. Frequência: `server/attendance/student-years-v2.ts` (as duas leituras de `read_portal_frequency_v4`, para vários alunos, sem a sessão do Portal) sobre `portalFrequencyYearV2`; só 2026. Migration `attendance/0035`: o papel do ADM passa a ler o calendário escolar (somente leitura). A leitura cadastral e a da frequência são feitas à parte, cada uma na sua transação: se faltarem, a ficha sai sem esses blocos. Detalhes em `FICHA_INDIVIDUAL.md`.

## BN-DEC-056 - Ficha no desenho da planilha, com regime, dias letivos e faltas por matéria

**Data:** 2026-12-06. **Origem:** pedidos do responsável na conversa da PR #1610, depois de comparar a Ficha publicada (BN-DEC-055) com a aba FICHA ALUNO da planilha da escola: "pode fazer os 4 itens" (cabeçalho completo, regime de avaliação, total de dias letivos e faltas por matéria) e "deixe a ficha do ecossistema parecida com a da planilha, no design".

**Decisão.**

- A folha traz o conteúdo da ficha da planilha (aproveitamento anual, recuperação, nota final e frequência com uma coluna por componente; situação, regime de avaliação e totais ao lado), com visual próprio pedido em seguida ("um toque especial no visual, para ficar mais bonita sem parecer a do Excel"): linhas finas em vez de grade, um quadro só para as notas, situação colorida pelo resultado e a foto do aluno à direita, em 3x4 de cantos arredondados.
- **Regime de avaliação:** o máximo de cada trimestre é o do núcleo simplificado; o mínimo é o mínimo do ano na mesma proporção. Nenhum valor é digitado na tela.
- **Dias letivos:** os do calendário escolar marcado no ADM.
- **Faltas por matéria:** cada falta contada pela regra do Portal recebe a matéria da grade da turma em vigor no dia. Vale a regra já decidida na `attendance/0020`: a matéria só é nomeada a partir do dia em que a grade foi lida; antes disso não se presume o horário. Em 2026 o horário começou a ser lido em 23/10: os meses anteriores saem só com o total de faltas. As aulas e a presença de Educação Física só saem quando o ano inteiro tem a matéria conhecida.
- **Cabeçalho dos documentos:** o timbre da escola ("cabeçalho vertical em pé") vai no topo da folha e é trocável em Configurações, "aceitando somente esse tamanho ou tamanhos similares". O timbre tem foto de alunos, telefone e e-mail: fica no banco (`admin-preferences/0002`), lido só por quem está no Centro, e não entra no repositório público. Sem imagem enviada, a folha mostra o brasão e o nome da escola.
- A aba passa a se chamar **Ficha do aluno**. Lista todos os alunos da turma, de qualquer situação, menos "Foi para" (já era assim; conferido em produção nas 15 turmas).
- **Tabela de notas do Desempenho** (mesma conversa): com "Ano" selecionado, o resultado do ano vai no chip colorido da situação do aluno, a decisão do Conselho em vigor antes do resultado calculado, como na Ficha; a coluna "Resultado" à direita deixa de existir. As notas vêm sempre com decimal, como na tabela do Conselho. No celular, a barra que acompanha a rolagem mostra as turmas numa linha própria, acima do período.
- Faltas por trimestre ficam fora: o sistema não guarda as datas dos trimestres.

**Consequências.** Contrato `student-records-v1` ampliado no próprio PR (BN-DEC-051): `regime`, `schoolDays` e `frequency.subjects`. `readStudentYearsV2` recebe a turma e lê `attendance.schedule_version_v2` (o papel do ADM já a lê desde a `attendance/0010`). Rota nova `/api/platform/school-letterhead` (leitura por quem está no Centro, troca só do administrador) e migration `admin-preferences/0002`, aplicada em produção em 06/12/2026 com autorização do responsável; sem imagem enviada a folha sai com o brasão e o nome. O mês só sai por matéria quando toda falta dele tem matéria conhecida. Detalhes em `FICHA_INDIVIDUAL.md`.

## BN-DEC-057 - Faltas por trimestre na Ficha e tela de Notas enxuta, sem comparação entre trimestres

**Data:** 2026-12-06. **Origem:** pedidos do responsável na conversa de 06/12/2026, depois da PR #1610. Substitui o item "Faltas por trimestre ficam fora" da BN-DEC-056 e a parte de BN-DEC-024 que criava a comparação entre trimestres; o ano fixo e a proibição de comparar anos letivos (BN-DEC-024) continuam.

**Decisão.**

- **Faltas por trimestre na Ficha:** a linha de cada trimestre do aproveitamento anual termina com as faltas do trimestre, e a do Total com as do ano. As datas são as "Datas principais" do calendário do Portal do Aluno (`student_portal.setting`, valor `calendar` da escola); as faltas são as mesmas marcas e dias da conta do Portal. O 2º ou o 3º trimestre sem início marcado começa no fim do anterior, como no Portal. Trimestre sem fim marcado, ainda não começado ou com mês não conhecido por inteiro sai em branco. O Total é o do ano: falta em dia fora dos três trimestres (recuperações, intervalo entre eles) entra só nele. Só 2026.
- **Comparação entre trimestres retirada** ("retire a comparação entre trimestres, não deixe sobras no código"): saem o seletor "Comparar com", o painel, a operação V4 e o campo `comparison` da matriz. As setas do painel contra o trimestre anterior continuam.
- **Tela de Notas do Desempenho:** sai a faixa de indicadores; o Modo (Regular/Recuperação) vira abas ao lado das lentes; o filtro de situações vira menu de seleção múltipla; linhas mais baixas; espaços iguais entre os blocos. Com "Ano", o resultado ocupa a coluna da situação num chip de largura fixa, e o texto que não cabe desliza dentro dele; "Em recuperação" fica amarelo e "Assistido" passa a roxo, para o amarelo ser de uma situação só.
- **Gráficos recolhíveis:** "Situação por componente" e "Panorama da turma" recolhem e abrem juntos; a escolha fica nas preferências de tela da pessoa (`admin_preferences.view_state_v1`, chave `gradebook-performance-charts`), como a última página aberta.
- A barra lateral do Centro fica mais estreita (12rem).

**Consequências.** Contrato `student-records-v1` ampliado no próprio PR (BN-DEC-051): `frequency.terms`. Migration `attendance/0036`: o papel do ADM passa a ler, de `student_portal.setting`, somente a linha do calendário da escola (leitura; nada mais das configurações do Portal); sem ela a Ficha sai com as faltas dos trimestres em branco. Contratos do Desempenho reduzidos no próprio PR: o pedido V5 perde `referencePeriod`, a matriz V2 perde `comparison`, e o transporte V4 responde 410. Uma página do Desempenho aberta durante a publicação precisa ser recarregada. Detalhes em `FICHA_INDIVIDUAL.md` e `CONTRACTS.md`.

## BN-DEC-058 - Faltas por matéria na Ficha pelo horário atual da turma

**Data:** 2026-12-06. **Origem:** decisão do responsável na conversa de 06/12/2026, ao abrir uma ficha publicada e ver as faltas por matéria só em novembro e dezembro: "use para os outros meses. deixe como regra usar o horário atual". Substitui, só para a Ficha, o item "Faltas por matéria" da BN-DEC-056 (a matéria só nomeada a partir do dia em que a grade foi lida).

**Decisão.** Na Ficha, a matéria de cada falta é a do horário atual da turma (a última grade lida pelo Coletor), em todos os meses do ano, inclusive os anteriores à primeira leitura do horário (em 2026, 23/10). A Ficha não acompanha os horários que a turma teve antes: uma mudança de horário passa a valer para o ano todo.

**Consequências.** `readStudentYearsV2` lê só a última versão de `attendance.schedule_version_v2` da turma. O risco foi informado ao responsável antes da decisão: onde o horário mudou ao longo do ano, a falta de um mês anterior pode sair numa matéria que não era a daquele dia (desde 23/10, uma das 15 turmas teve o horário alterado); o total do mês e do ano não muda. O mês continua só com o total quando uma falta cai em aula que a grade não nomeia ou em dia de aula em outra turma. As aulas e a presença de Educação Física passam a sair quando toda aula do ano tem matéria na grade atual. O Portal do Aluno não muda: lá a regra da `attendance/0020` continua. Sem mudança de contrato nem de banco.

## BN-DEC-059 - Ficha sem aulas e presença de Educação Física

**Data:** 2026-12-06. **Origem:** decisão do responsável na conversa de 06/12/2026, ao saber que os dois números continuavam em branco (as aulas de sábado letivo não têm matéria no horário): "remova essas aulas de educação física específicas da ficha e essa presença em educação física. Não vão entrar nessa nova ficha". Substitui, na BN-DEC-056, os totais de Educação Física ao lado da frequência.

**Decisão.** A Ficha deixa de mostrar "Aulas de Educação Física" e "Presença em Educação Física". A coluna de Educação Física no quadro de frequência continua, com as faltas de cada mês e do ano. O total de faltas de cada matéria no ano sai quando todos os meses saem por matéria.

**Consequências.** Contrato `student-records-v1` alterado no próprio PR (BN-DEC-051): em `frequency.subjects`, `year` (aulas e faltas do ano) dá lugar a `absences` (faltas do ano); a contagem de aulas por matéria deixa de existir no servidor.

## BN-DEC-060 - Ficha como o Conselho, gráficos para preto e branco e lote por escolha

**Data:** 2026-12-06. **Origem:** pedidos do responsável na conversa de 06 e 07/12/2026, a partir do preview (PR #1614).

**Decisão.** A tela da Ficha segue o Conselho: folha à esquerda, cartão de controles à direita encostado na borda, folha em pilha com a mesma transição dos cartões do Conselho. O lote começa sem ninguém marcado e, assim, imprime todos os listados; marcar alunos imprime só eles. A busca numa turma procura também nas outras, listadas depois da turma. A folha ganha o gráfico da nota final (pirulito), gráficos nos totais ao lado da frequência ("Aulas recebidas no ano" no lugar de "Aulas dadas no ano"), tracinho onde não há falta, e é legível em preto e branco. Sob a situação sai a turma de onde o aluno veio ("Estava no 6B") ou "Especial"; transferido, falecido, desistente e assistido continuam sendo a própria situação.

**Consequências.** Contrato `student-records-v1` alterado no próprio PR (BN-DEC-051): cada aluno ganha `enrollment` (texto ou null). O servidor lê as notas, os dados cadastrais e a frequência em três transações ao mesmo tempo. Os gráficos não fazem conta nova: repetem números da folha (nota final, mínimo do regime, aulas, faltas e presença). Sem migration.

## BN-DEC-061 - Zerar o Conselho de uma turma

**Data:** 2026-12-07. **Origem:** pedido do responsável na conversa de 07/12/2026: "quero que tenha a opção de resetar decisão em turmas" e "quando resetar, não é pra ficar aparecendo como se a reunião tivesse sido iniciada e fechada. É pra zerar mesmo".

**Decisão.** No Conselho, a turma ganha a ação "Zerar" (ícone ao lado da reunião, com confirmação). Ela apaga os votos, as decisões e os motivos de todos os alunos da turma e a própria reunião: a turma volta a "Ainda não iniciada". Vale a qualquer momento, com a reunião aberta, fechada ou nunca aberta.

**Consequências.** Contrato `relational-council-v3` alterado no próprio PR (BN-DEC-051): nova operação `reset { year, classId }`, também aceita na resposta. Sem migration: apaga de `conselho_votacao`, `conselho_decisao` (alunos da turma, exceto quem tem "Foi para" nela) e `conselho_sessao`, na mesma transação serializável dos outros comandos, e avisa o Portal (`recordResetWriteV1`) dos alunos cuja decisão saiu. Sem histórico (BN-DEC-049).


## BN-DEC-062 - Conselho ao vivo: votação pelo celular

**Data:** 2026-12-07. **Origem:** pedido do responsável na conversa de 07/12/2026: QR para os professores entrarem "sem necessidade de login", verem o aluno da tela da coordenadora e votarem em tempo real, com quem "vai votar ou apenas acompanhar". As dez escolhas foram respondidas por ele no mesmo dia (PR #1616), com o pedido de uma tela do professor "bonita e animada", "caprichada e instantânea".

**Decisão.** O Conselho ganha a votação pelo celular, descrita em `CONSELHO_AO_VIVO.md`: uma sala por reunião (Durable Object), entrada pelo QR ou pelo mesmo código de 6, nome e escolha entre votar e acompanhar, lista na tela da coordenadora com a chave "Vota" por turma e início "com os presentes"; quem chega depois entra direto. A contagem aparece ao vivo para todos, com um ✓ de quem já votou (nunca o voto). Trocar de aluno com a votação aberta pergunta se continua ou encerra e grava; encerrar não pergunta. Ajustes do mesmo dia, pedidos por ele: iniciar a sala abre a reunião da turma; trocar de turma não pergunta (encerra e grava) e a turma deixada com alunos por decidir pisca; o código do link do QR sai do endereço depois de entrar, para a página aberta de novo pelo histórico pedir o código. O voto de cada pessoa fica só na sala; ao encerrar a votação de um aluno, a contagem vai para a operação `vote` do Conselho, somada à contada à mão (a da coordenadora e a de quem está sem celular). Sem aviso de privacidade na tela: orientação de boca e na ata. A página do celular dispensa HeroUI para abrir na hora.

**Consequências.** Contrato novo `council-live-v1`; `relational-council-v3` sem mudança. Sem migration: a sala some 1 h depois de encerrada (BN-DEC-049/052 continuam: só o estado atual). O Worker do Portal ganha a classe `CouncilRoomV1` e o ADM, o binding `COUNCIL_ROOM`. Página pública `conselho.html`, sem dados além do aluno em tela.

**Revisão de 07/12/2026, depois das simulações do responsável com uma colega (8B/2025).** Substitui, nesta decisão, a escolha entre votar e acompanhar, a chave "Vota" por turma, a contagem ao vivo nos celulares e o abrir/encerrar votação:

- A entrada tem três botões: **Sou professor**, **Sou diretor** e **Vou acompanhar**. O perfil define quem vota (professor e diretor) e não há chave por turma. O celular lembra o perfil para a próxima reunião.
- Não há abrir nem encerrar votação. Com a sala em andamento, a votação abre sozinha no aluno em tela quando o Conselho pode decidir, e uma turma ainda não iniciada abre a reunião ao ser escolhida. Os votos vão para o Conselho à medida que chegam, somados aos contados à mão. Trocar de aluno ou de turma não pergunta nada.
- A tela da coordenadora mostra a contagem ao vivo e a lista de quem vota, com ✓ para quem já votou. Os celulares mostram só quantos votaram. O resultado aparece neles quando todos votam ou quando a coordenadora toca **Mostrar resultado nos celulares**, para o caso de alguém não votar. A partir daí, os celulares acompanham também os votos contados à mão.
- No empate, se houver diretor na sala, o celular dele pede um voto de desempate, somado à contagem. Vale o primeiro diretor que desempatar. O desempate deixa de valer se a contagem deixa de estar empatada, e não volta sozinho se ela empatar de novo: o diretor é chamado outra vez. Um diretor tirado da sala leva junto o desempate do aluno em tela. Sem diretor, o empate segue como antes. Qualquer pessoa com o código pode se declarar diretor; a coordenadora vê o perfil de cada um na lista e tira quem não for.
- A tela da coordenadora mostra ao vivo a contagem e quem já votou. Se ela for projetada, quem olha pode deduzir o voto de alguém (o ✓ e o número mudam juntos). Foi o pedido do responsável: o sigilo vale para os celulares.
- Cada celular só entra na sala do código que abriu. Um lugar em outra sala, aberta ou encerrada, é deixado quando a pessoa toca **Entrar** na nova; o link sozinho não tira ninguém. O servidor guarda, na conta da coordenadora, a sala que ela abriu: voltar ao Conselho (recarga, menu, outra turma, outro computador) reencontra a mesma sala, e **Votação pelo celular** devolve a sala viva em vez de um segundo código. Antes, a sala podia se perder da tela, e outro código prendia os celulares na sala antiga.
- Quem sai (ou é tirado) leva o voto do aluno em tela, e os votos já dados nos outros alunos ficam. A mesma pessoa que entra de novo, com o mesmo nome e perfil, recebe de volta os próprios votos, sem contar em dobro. Os + e − da coordenadora chegam à sala como mudança (+1, −1) e não como total; um − não tira o que os celulares deram. Escolher um motivo (falta, não comparecimento, regimento) fecha a votação do aluno nos celulares. **Limpar votação** e **Zerar** apagam primeiro na sala e depois no Conselho.
- Correções técnicas da mesma revisão:
  - cada mudança da sala tem uma revisão, e as telas descartam uma resposta mais velha que chega atrasada; o celular só recebe aviso quando algo que ele vê muda;
  - a sala lê o pedido antes de ler o próprio estado, e votos e entradas ao mesmo tempo não se perdem;
  - os comandos da coordenadora vão em fila, e a gravação no Conselho espera 0,8 s para juntar votos seguidos;
  - um pedido parado desiste em 6 s no celular (também em iPhones com iOS 15) e em 10 s no PC; o celular manda um voto por vez e o último escolhido por último;
  - recarregar o celular com a rede fraca tenta de novo em vez de pedir a entrada, o que criava um lugar duplicado; depois de **Sair**, nenhuma resposta atrasada devolve a sala;
  - a aba escondida do celular não reconecta sozinha, e as duas abas do mesmo aparelho deixam de disputar a ligação (era um "Reconectando…" sem fim);
  - na tela cheia, as janelas da página abrem dentro dela; recarregar a página da coordenadora mantém nos celulares o aluno que estava em tela.
- Revisão para o dia (07/12, pedido "revisa pra mim", medo de dar problema no dia): a sala é a dona da contagem de cada aluno que guardou e, ao voltar a ele, restaura tudo e a tela grava o que o Conselho deixou de receber (PC sem rede, sessão expirada); antes, uma contagem do Conselho menor que a da sala fazia a sala descartar os votos dos celulares. Uma gravação que falha é refeita sozinha por cerca de meia hora. Roteiro do dia em `CONSELHO_AO_VIVO.md`.

## BN-DEC-063 - O ano letivo escolhido continua depois de recarregar a página

**Data:** 2026-12-07. **Origem:** pedido do responsável na conversa de 07/12/2026, depois do teste do Conselho ao vivo com a massa de 2025: "selecionar 2025, atualizar a página e voltar para 2026. Isso não pode acontecer."

**Decisão.** O ano letivo global escolhido em Configurações fica guardado na própria aba, com as outras escolhas de tela (`session-view-v1`). Recarregar a página mantém o ano. Uma aba nova, ou outra pessoa entrando na mesma aba, começa no ano mais recente. O ano não é salvo na conta, para que outro dia ou outro computador não abra num ano antigo sem perceber. Um ano que saiu do catálogo, ou uma recusa de acesso, volta ao mais recente como antes.

**Substitui** a escolha do redesenho de 13/10/2026 (PR #1287): "o ano escolhido vale para a visita, sem armazenamento no navegador".

**Consequências.** Sem contrato nem migration. O preview deixa de guardar o ano por conta própria, porque usa a mesma regra do Centro.

Onde se lê "ano mais recente", vale o ano em curso desde a BN-DEC-132.

## BN-DEC-064 - Conselho ao vivo: telas do celular, trimestres e o ano de frequência

**Data:** 2026-12-08. **Origem:** pedidos e aprovações do responsável na conversa de 07–08/12/2026 (protótipo aprovado no celular dele; "aprovo tudo desde já").

**Substitui** na BN-DEC-062 apenas as telas do celular, os perfis da entrada (eram três) e o que o cartão leva ao celular. A sala, a votação, o desempate, o sigilo e a gravação no Conselho continuam como lá.

**Decisão.**
- O celular do professor usa o visual do HeroUI e o mesmo cartão do Centro, com a pilha atrás e a mesma troca de aluno.
- **Entrada:** "Seu nome" (sem exigir nome completo) e cinco perfis. Professor, diretor, vice-diretor e coordenador votam; quem acompanha só assiste. Só o diretor desempata.
- **Sala de espera:** desenhada, com quem entra chegando pela porta e o primeiro nome por cima. Bonecos neutros, só cabelo curto.
- **Cartão do aluno:** faltas, frequência e quantas notas ficaram abaixo do mínimo, vindas da Ficha e do Conselho; o celular não calcula média. As notas abaixo do mínimo ficam primeiro.
  - Tocar num componente mostra os trimestres e, tocando num trimestre, as avaliações.
  - Tocar na frequência mostra o ano dia a dia.
- **Resultado:** aparece com as etiquetas de cada lado. O voto continua aberto depois dele; o diretor que desempatou corrige o próprio desempate.
- **Reunião encerrada:** o fim lista os alunos que o celular viu decididos.
- **Dados novos nos celulares:** os celulares passam a receber, do aluno em tela, as notas de cada trimestre e avaliação e o ano dia a dia, a mesma informação que a coordenação já projeta.
- **Regra dos dias:** a regra que classifica um dia letivo passa a existir num lugar só (`shared/attendance-contracts/frequency-days-v1.ts`), usada pelo Portal e pelo Conselho.

**Contratos alterados:**
- `council-live-v1`: perfis `vice` e `coordinator`; `card.components[].terms` (itens `null` quando ficaram de fora por tamanho) e `card.attendance` opcionais; `seat.year`, `seat.people` e `seat.tiebreakMine`; chave dos extras por conteúdo (`councilLiveExtrasKeyV1`).
- `relational-performance-v2`: `student-detail.detail`.
- `student-records-v1`: `frequency.days` opcional.

**Consequências.**
- Sem migration.
- Foto, trimestres e o ano vão uma vez por aluno a cada celular.
- O ano de frequência só existe onde a Ficha tem frequência (2026). Começa no primeiro dia do aluno na turma; sábado letivo entra no mapa.
- Uma aba do Conselho aberta antes desta publicação precisa ser recarregada antes da reunião: a versão antiga não reconhece os perfis novos.

## BN-DEC-065 - Conselho ao vivo: a sala na tela cheia do Centro e quem vota escolhido pela coordenação

**Data:** 2026-12-08. **Origem:** pedidos do responsável na conversa de 08/12/2026.

**Substitui** apenas o perfil como definição final de quem vota e desempata: na revisão de 07/12 da BN-DEC-062 ("o perfil define quem vota") e na BN-DEC-064, item Entrada ("Professor, diretor, vice-diretor e coordenador votam; quem acompanha só assiste. Só o diretor desempata."). O perfil escolhido no celular continua sendo o ponto de partida, e a coordenação pode mudá-lo pessoa a pessoa; só desempata o diretor que vota. O resto da BN-DEC-062 e da BN-DEC-064 continua.

**Decisão.**
- **Tela cheia com o QR:** a tela inteira mostra a sala desenhada que os celulares veem na sala de espera, com quem entra chegando pela porta e o aviso "Fulano entrou". Por cima ficam o QR grande, com o endereço e o código, e a lista de quem está na sala, com os botões. Fora da tela cheia, a tela do QR continua como era.
- **Quem vota:** cada pessoa da lista tem a chave **Vota**, que a coordenação marca ou desmarca, por cima do perfil escolhido no celular. Quem é desmarcado perde o voto e o desempate do aluno em tela, e os votos que deu antes continuam. O celular passa a votar ou só acompanhar na hora. Diretor desmarcado não desempata. A escolha acompanha a pessoa: quem sai e volta com o mesmo nome e perfil, ou entra por outro celular, continua como a coordenação deixou.

**Contratos alterados:** `council-live-v1`: `participants[].votes`, `seat.me.votes`, `room.year` (o ano da sala na tela da coordenação) e a operação `voter`.

**Consequências.**
- Sem migration: a escolha fica na sala, que some 1 h depois de encerrada.
- Uma aba do Conselho aberta antes desta publicação precisa ser recarregada.


## BN-DEC-066 - Conselho ao vivo: uma votação para todas as turmas e o resultado mostrado pela coordenação

**Data:** 2026-12-08. **Origem:** pedidos do responsável na conversa de 08/12/2026 (manhã).

**Substitui**: na BN-DEC-062 (revisão de 07/12), a reunião aberta e fechada por turma e o resultado
nos celulares quando todos votam ou pelo botão "Mostrar resultado nos celulares"; na BN-DEC-065, a
tela do QR fora da tela cheia; na BN-DEC-064, o botão "Entrar em outra reunião" do fim. O resto
continua.

**Decisão.**
- **Uma votação só:** **Iniciar votação** (no lugar de "Votação pelo celular") abre a sala já em tela
  cheia com o QR. Ela vale para todas as turmas: cada turma mostrada abre sozinha no Conselho,
  também depois de Zerar. Abrir, Fechar e Reabrir reunião saem, com a operação `close`. Sair da tela
  cheia não encerra; o botão de sair da tela cheia existe sempre que ela está ativa.
- **Resultado:** só pelo botão **Mostrar resultado**, sob o cartão, que pisca quando todos votaram.
  Antes, o cartão fica branco no Centro e nos celulares e ninguém vê a contagem (a coordenação vê só
  os próprios votos à mão). O resultado aparece ao mesmo tempo em todas as telas e só então é gravado
  no Conselho. Depois dele a votação do aluno fica fechada; só Limpar votação ou Zerar turma reabrem.
  O desempate do diretor continua, depois do resultado.
- **Pilha:** os decididos vão para o fundo com a borda colorida; trocar de turma troca a pilha
  inteira (sai à esquerda, entra à direita), no Centro e no celular.
  *Correção do responsável em 09/12/2026:* no Centro, dentro da mesma turma, voltam o leque
  (anterior inclinado à esquerda, próximo à direita, na cor do que foi decidido) e a troca de aluno
  de antes; só a troca de turma muda: os cartões caem para a esquerda em cascata e somem, e os da
  nova turma chegam pela direita do mesmo jeito, no Centro e no celular. Enquanto a nova turma é
  lida, a pilha da anterior fica parada; as duas se movem juntas, sem cartão branco entre elas.
  O celular do professor faz igual ao Centro: o leque com o aluno anterior na cor da decisão, a
  mesma troca de aluno (nos dois sentidos da fila) e a mesma queda na troca de turma; sai a pilha
  de decididos sob o cartão.
- **Painel:** sem código da sala; pessoas num balão; Encerrar votação em destaque; Zerar turma só com
  algo a zerar; a troca de turma muda só os dados.
- **Celular:** nome de até 13 caracteres; cada pessoa tem um bonequinho fixo, também no topo do
  celular e na lista de quem votou no Centro; resultado fecha os botões; fim com o relatório por
  turma e foto.
- **Detalhes:** nota do cartão abre os trimestres e as avaliações (Centro); foto ampliada (Centro e
  celular); cada avaliação vermelha ou verde pelo mínimo do ano (a regra do Desempenho).
- **Velocidade:** o Centro lê de antemão a Ficha e os trimestres da turma em tela; o celular vota pelo
  próprio WebSocket. Nada de outro aluno vai à sala.

**Contratos alterados:** `council-live-v1`: `look` em `participants[]`, `seat.me` e `seat.people[]`;
`low` opcional em cada avaliação; `tally.revealed` passa a significar só o resultado mostrado; nome
digitado até 13 caracteres. `relational-council-v3`: sai a operação `close` (o estado `closed` antigo
ainda é lido e abre de novo). Mensagem `vote`/`voted` no WebSocket do celular.

**Consequências.**
- Sem migration. Uma aba do Conselho aberta antes desta publicação precisa ser recarregada.
- Causa do aviso "Operação não concluída" de 08/12: ao Zerar, a contagem vazia da própria sala era
  gravada numa turma recém-zerada, recusada e repetida por meia hora. Agora nada se grava antes do
  resultado, uma recusa não se repete e a turma abre de novo sozinha.

## BN-DEC-067 - Boletim na guia "Boletim e ficha", com o QR do Portal só no papel

**Data:** 2026-12-09. **Origem:** pedidos do responsável na conversa de 09/12/2026 (PR #1640).

**Substitui**: na BN-DEC-056, o nome da guia "Ficha do aluno" (agora "Boletim e ficha"); na
BN-DEC-060, o lugar das escolhas da tela no navegador (agora no perfil). O resto continua.

**Decisão.**
- **Boletim** ao lado da Ficha, com os mesmos alunos, filtros, lote e impressão (4 por A4, colados,
  margem de 5 mm). Desenho escolhido pelo responsável: faixa azul-marinho com fio vermelho,
  carteirinha com foto, nome, turma e QR, situação numa faixa colorida (azul em curso e situações da
  matrícula, amarelo em recuperação ou aprovado pela recuperação ou pelo conselho, verde aprovado,
  vermelho reprovado), tabela no estilo do sistema, **Nota necessária** até o II trimestre e **Nota
  final** com o III. Nenhuma consulta acadêmica nova: o boletim usa a leitura da Ficha.
- **QR:** na tela, um QR que não abre nada; no papel, o QR ativo do aluno no Portal, lido na hora
  da impressão por quem abre a guia. A leitura não cria nem muda credencial e não vai para a
  auditoria do Painel do Aluno; aluno sem QR ativo sai sem QR.
- **Avisos e informações:** um texto da escola, o mesmo para todos, com o tamanho da letra,
  guardado no banco (`admin-preferences/0003`).
- **Escolhas da tela no perfil** de cada pessoa, em qualquer computador, também no resto do Centro
  (menu lateral, visualização da Biblioteca).
- **Movimento:** Um a um ↔ Todos e a troca de aluno animam sempre, mesmo com "reduzir movimento".
- **Código:** substituir, não sobrepor (regra no `AGENTS.md`).

**Contratos alterados:** novos `report-card-qr-v1` (Portal, método interno `reportCardQrs`) e
`records/report-card-notice-v1` (Banco).

**Consequências.**
- Migration `admin-preferences/0003_report_card_notice_v1.sql`, só aditiva, autorizada pelo
  responsável e aplicada em produção em 09/12/2026 (versão `20261209160254`).
- As escolhas antigas guardadas só no navegador não passam para o perfil: na primeira abertura a tela
  volta ao padrão.


## BN-DEC-068 - Reprovado pelo regimento, recuperações com o resultado anual e votos do Centro no Conselho

**Data:** 2026-12-09. **Origem:** pedidos e decisões do responsável na conversa de 09/12/2026 (PR #1641).

**Substitui**: na BN-DEC-052, o R/R registrado pelo Conselho (código 5) e o R/R lido da planilha;
na BN-DEC-062/066, os papéis Coordenador e Vice-diretor da sala ao vivo e o contador manual do
Centro. O resto continua.

**Decisão.**
- **Reprovado pelo regimento:** conta as recuperações de trimestre (nota do trimestre abaixo de 60%
  do máximo) só nas disciplinas que fecharam o ano abaixo do mínimo; com a contagem igual ou maior
  que o limite do ano, o aluno é **REPROVADO PELO REGIMENTO**, sem recuperação final, e vai ao
  Conselho só para conhecimento (card sem votação, com "N recuperações (limite L)"). As recuperações
  que contam mostram "R/R" no Desempenho, na Ficha, no Boletim e no card do Conselho.
- **Limite por ano letivo**, em Banco de notas → Configurações → "Reprovação pelo regimento"
  (hoje 18; 0 desliga a regra). Vale no sistema inteiro pelo núcleo único de cálculo.
- **Quando conta:** por turma, quando todas as disciplinas da turma já têm notas do 3º trimestre no
  Banco.
- **R/R da planilha e do Conselho apagados:** "R/R" digitado numa recuperação é lido como vazio.
- **Portal:** o resultado aparece com a chave "Antes da recuperação" ligada, mesmo com o 3º
  trimestre oculto, seguido de "De acordo com o regimento municipal, o aluno que obtiver N notas
  abaixo do mínimo durante o ano é automaticamente reprovado. Procure a secretaria da escola para
  saber mais." Recuperação 1, 2 e 3 não têm chave própria: aparecem todas com "Depois da
  recuperação". A aba Notas relê as configurações quando a resposta de um salvamento se perde, em
  vez de travar as chaves.
- **Conselho ao vivo:** o Centro vota sempre, inclusive depois de "Mostrar resultado" e no empate
  sem diretor; cada voto do Centro é um voto comum, mostrado como "Desconhecido" com um X para
  apagar. Login do celular só com Professor, Diretor e Visita. A cadeira de cada pessoa é decidida
  pelo servidor e é a mesma no celular e no Centro; "Você" aparece depois que o boneco senta.
- **Boletim na tela:** um tamanho só (até 46rem), o mesmo em "Um a um" e em "Todos"; em "Todos"
  os cartões saem da pilha um depois do outro; o painel da direita põe situações e impressão dois
  por linha, para a lista de alunos ter mais lugar.

**Contratos alterados:** `council-live-v1` (votos `unknown`, cadeira, três papéis),
`relational-council-v3` (sem código 5 e razão `repeat`; `eligibility.regiment`),
`settings/assessment-names-v1` (`regimentLimit`, operação `save-regiment`),
`self-v1` e `academic-student-reader-v1` (`regimentLimit`), `import-persistence-transport-v9`
(sem `['r']`).

**Consequências.**
- Migrations autorizadas pelo responsável em 09/12/2026 e aplicadas em produção, nesta ordem:
  `gradebook-simplified/0029` (`20261209225929`), `student-portal/0045` depois do deploy
  (`20261209230533`) e `gradebook-simplified/0030` (`20261209230548`).
- O Portal usa o limite novo a partir da próxima publicação das notas.
- Uma sala ao vivo aberta durante o deploy perde as cadeiras de quem já estava nela.

## BN-DEC-069 - Coluna de atividade com `*` e sem uso apaga a atividade antiga

**Data:** 2026-12-10. **Origem:** pedido do responsável em 10/12/2026 (PR #1644), depois de um
aluno aparecer como aprovado direto com o III trimestre maior que o AM da planilha.

**Substitui**: na BN-DEC-038, só a leitura do `*` no máximo de uma coluna sem nome e sem nota. O
resto continua: campo que não pôde ser lido preserva o dado anterior.

**Decisão.**
- O modelo das planilhas marca com `*` o máximo das colunas de atividade sem uso. Uma coluna com
  `*` no máximo, sem nome próprio (só o número de ordem) e sem nenhuma nota é uma coluna apagada:
  a importação retira a atividade que o banco tinha nesse lugar, com as notas.
- Um `*` numa coluna com nome ou com alguma nota continua sendo máximo não lido: o banco preserva
  o que havia.

**Contratos alterados:** nenhum campo; muda só a semântica do `*` sem nome nem nota no
`import-persistence-transport-v9` (sai da lista `unavailableMaximumSlots`).

**Consequências.**
- Comprovação de 10/12/2026: as 18 planilhas de 2026 comparadas com a produção; o trimestre
  calculado bate com o AM em todos os alunos ativos, exceto onde uma atividade antiga com `*` na
  planilha seguia no banco (4 atividades; 2 mudavam notas). O leitor do importador, rodado nas
  mesmas planilhas antes e depois, só passa a retirar essas 4; as colunas em uso ficam iguais.
- Os dados corrigem-se reimportando a planilha afetada; não há correção manual no banco.

## BN-DEC-070 - Limite de disciplinas após a recuperação e aprovado no conselho anterior

**Data:** 2026-12-11. **Origem:** especificação aprovada pelo responsável na PR #1656 e pedido de
implementação de 11/12/2026.

**Substitui**: da revisão da PR #1559, o texto "EM RECUPERAÇÃO" para quem já passou do limite com
recuperação pendente; `RELATIONAL_COUNCIL_V3.md` ("`conselho_anterior` não participa da
elegibilidade nem da interface ativa"); o 0 do limite de componentes significar "qualquer
disciplina reprova". O resto continua.

**Decisão.**
- **Limite de disciplinas** (`max_componentes_conselho`, Configurações → "Conselho de classe",
  hoje 2; 0 desliga): com mais disciplinas abaixo do mínimo depois da recuperação do que o
  limite, o aluno é **REPROVADO APÓS RECUPERAÇÃO** na hora, mesmo com recuperação ainda em
  branco, porque ela não muda o ano. Um N/C já lançado continua mandando (REPROVADO POR NÃO
  COMPARECIMENTO). No Conselho, o aluno fica para conhecimento, sem voto, com "N disciplinas
  abaixo do mínimo (limite L)".
- **Aprovado no conselho anterior** (chave por ano em Configurações → "Conselho anterior";
  marcação por aluno na guia nova Banco de notas → Cadastros, por turma, Sim/Não/vazio): com a
  chave ligada, o aluno marcado que iria ao Conselho é **REPROVADO PELO CONSELHO ANTERIOR** (nome
  substituído pela BN-DEC-099), sem votação. Com recuperação pendente e nenhuma perdida continua EM
  RECUPERAÇÃO e vai a voto (BN-DEC-100). Com a chave desligada a marcação não faz nada.
- Uma regra só no núcleo (`resolveSimplifiedAnnualOutcomeV1`), lida por Desempenho, Conselho,
  Ficha, Boletim e Portal. A tabela de decisão de 15 linhas da especificação é o teste do núcleo.
- **Portal:** "Reprovado pelo Conselho anterior", como os outros resultados do Conselho, só depois
  da divulgação do resultado final; o aluno acima do limite tem o resultado liberado como o do
  regimento (com os totais da planilha presentes).
- Aluno marcado no conselho anterior não pode ser excluído pela conciliação; a reimportação da
  Relação preserva a marcação; o histórico `conselho_anterior_historico` (nunca preenchido) sai:
  autoria e data ficam em `conselho_anterior_por`/`_em`.

**Contratos alterados:** `performance/relational-performance-v2` (`annual.councilBlock`, rótulo
novo), `council/relational-council-v3` (códigos `above-limit` e `previous-council`, `aboveLimit`,
`relationalCouncilBlankRecoveryV3`), `settings/assessment-names-v1` (`councilLimit`,
`previousCouncilRule`, operações `save-council-limit` e `save-previous-council-rule`),
`student-portal-contracts/self-v1` e `student-portal/academic-student-reader-v1` (situação
`failed-previous-council`), novo `registrations/previous-council-v1`.

**Consequências.**
- Migrations autorizadas pelo responsável em 11/12/2026 e aplicadas em produção, nesta ordem:
  `gradebook-simplified/0031` antes do deploy (`20261211133156`), `student-portal/0048` depois do
  deploy (`20261211133434`) e `gradebook-simplified/0032` por último (`20261211134405`). Ligar a
  chave do conselho anterior só depois da `0048`.
- **Volta atrás:** limite 0 e chave desligada desligam as regras sem deploy, com o código novo.
  Se o código for revertido, o limite volta a significar "qualquer disciplina reprova": devolver o
  limite a 2 antes. Desfazer a `0048` é reaplicar a função da `0045`, apagar a view
  `academic_previous_council_v1` e chamar a captura. A `0032` só volta recriando a tabela vazia.
- Fica no catálogo de recuperação e no backup lógico o nome `conselho_anterior_historico`, para
  ler cópias antigas.
- Nome do resultado e texto do Portal são os provisórios da especificação ([DECIDIR] com o
  responsável).

**Atualização (11/12/2026, decisão 7.5 do responsável na PR #1660).** O ensaio de restauração do
backup lógico da #662 saiu ("pode apagar esse ensaio"), com a lista de tabelas dele. O nome
`conselho_anterior_historico` fica só no catálogo de recuperação
(`server/gradebook/recovery/current-gradebook-schema-v1.ts`).

**Atualização (12/12/2026, pedido do responsável: Cadastros no padrão do Conselho).** A regra, a
permissão e o efeito da marcação não mudam; muda a tela e entra uma operação.
- **Página:** como a do Conselho. As turmas e os números da turma aberta ficam num cartão à
  direita (em cima no celular e no tablet); a turma abre num cartão no formato da ficha individual
  e troca com o mesmo efeito da pilha do Conselho. O efeito passa a morar em
  `src/features/gradebook/shared/card-pile-v1` e o Conselho lê dali.
- **Linhas:** foto, nome e as duas marcas em colunas, alinhadas com o cabeçalho, que fica à vista
  enquanto a lista desce.
- **Turma inteira:** o botão "Marcar todos" no topo de cada coluna marca a turma numa só gravação;
  os poucos que diferem são marcados depois, um a um, do outro lado. Pergunta antes quando
  trocaria marcas já feitas na outra coluna. Com a turma inteira já naquela coluna, o mesmo botão
  vira "Desmarcar todos" e limpa a turma sem perguntar: como todos tinham a mesma marca, um
  toque em "Marcar todos" devolve tudo. (Pedidos do responsável em 12/12/2026: na #1670 era uma
  caixa "Todos"; na #1671 virou o botão, que ficava desligado com a coluna cheia; o "Desmarcar
  todos" veio em seguida.)
- **Linha do aluno:** verde quando aprovado e vermelha quando não aprovado, com a marca na mesma
  cor (mesmo pedido).
- **Cor da turma:** verde, amarelo e vermelho continuam com o mesmo significado, agora na contagem
  de quem falta dentro do botão (como a contagem do Conselho), e não no botão inteiro.

**Contrato alterado:** `registrations/previous-council-v1` ganha a operação `save-class` (ano,
turma e valor; resposta com a turma como ficou). Grava só os alunos ativos da turma, só quem
muda, e republica no Portal só esses.

## BN-DEC-071 - `PROJECT_STATE.yaml` do Banco aposentado

**Data:** 13/12/2026. **Origem:** pedido do responsável depois da PR #1679.

O arquivo `docs/gradebook/PROJECT_STATE.yaml` sai da árvore. Nenhum código ou teste o lia; ele
repetia o que o Git, as issues e as PRs já registram e ficava errado sempre que uma entrega não o
atualizava. O estado do Banco passa a ser: a `main` (o que está integrado), o workflow oficial de
deploy (o que está publicado) e a issue/PR de cada entrega (estado, testes, pendências).

Substitui a obrigação de manter o arquivo citada em BN-DEC-012 e nas decisões seguintes que o
mencionam; o restante delas continua valendo. O `PROJECT_STATE.yaml` do Portal do Aluno sai na
mesma entrega, registrado em `docs/student-portal/DECISIONS.md`.

## BN-DEC-072 - OneDrive: planilha dona da turma/disciplina

**Data:** 13/12/2026 (implementada em 14/12/2026). **Origem:** decisões do responsável D1–D8 nos
comentários da PR #1681, sobre o ponto 6 da leitura do OneDrive (#1679, comentário `7673857177`).

**Decisão.**
- **D1 · Dona:** a primeira planilha que lança uma turma/disciplina (turma + disciplina, mesma
  pasta e mesmo ano) é a dona dela. Outra planilha da mesma pasta e do mesmo ano não troca as
  notas dessa turma/disciplina. Pastas diferentes ficam fora desta regra.
- **D2 · Reter e avisar:** a parte repetida da outra planilha não é lançada nem entra na memória de
  gravação; o resto dela é lançado normalmente.
- **D3 · Primeiro dia:** uma planilha que já existia antes da regra conta da data em que foi criada
  no OneDrive (`createdDateTime`): a original vence a cópia em qualquer ordem de leitura. Na primeira
  vez depois da publicação, todas as planilhas lidas são lidas de novo, uma vez, mantendo a memória.
- **D4 · Regra rígida:** a outra planilha nunca assume sozinha enquanto a dona estiver na pasta,
  mesmo que a dona não tenha mais a turma. A posse só é solta quando a dona sai da pasta (apagada,
  movida) ou passa a valer por outra pasta ou outro ano.
- **D5 · A dona saiu:** as planilhas que estavam retidas são lidas de novo, assumem e o Histórico
  registra "<planilha> passou a lançar <turma · disciplina> (antes de <dona>)".
- **D7 · Textos:** linha da planilha "Turma/disciplina de outra planilha — ver Histórico"; Histórico
  "<planilha>: N turma(s)/disciplina(s) não lançada(s); já vêm de <dona>". Só nomes de arquivo.
- **D8 · Auditoria:** cada turma/disciplina retida é um achado `offer-owned-elsewhere` ("Planilha
  repetida"), no conjunto de achados da planilha retida. Ele some sozinho quando a causa some: a
  dona sai e a cópia, relida, assume; ou a cópia sai da pasta e seus achados são apagados.
- **Achados de planilha fora da pasta:** uma planilha que sai da pasta tem todos os seus achados
  apagados da Auditoria (não há mais como corrigi-los por ela). Se ela voltar, é lida inteira e os
  achados voltam.

**Contrato alterado (BN-DEC-051):** código novo `offer-owned-elsewhere` no catálogo de diagnósticos
de importação (o leitor da Auditoria já aceita código desconhecido desde a #1679); campo opcional
`heldOffers` na planilha do status do OneDrive; campos opcionais no armazenamento do coordenador
(`createdAt`, `owns`, `held`, `auditClear`) e na conversa entre coordenador e leitor. Sem migration.

## BN-DEC-073 - Conselho ao vivo: uma sala da escola, para qualquer conta

**Data:** 13/12/2026. **Origem:** pedido do responsável na conversa de 13/12/2026 (PR #1681): "se 2
contas diferentes abrirem a sessão [...] tem que estar na mesma sala, não pode abrir salas
diferentes, porque pode dar problema na contagem de votos", sem esperar nem ficar carregando.

**Substitui**: na BN-DEC-062 (revisão de 07/12/2026), a sala guardada "na conta da coordenadora"
e a sala comandada só por quem a abriu. O resto continua.

**Decisão.**
- A escola tem **uma sala por vez**. Qualquer conta com acesso ao Conselho (Desempenho) que abre o
  Conselho reencontra a sala viva; **Iniciar votação** devolve essa sala em vez de abrir outra.
- Qualquer dessas contas **comanda** a sala (iniciar, mostrar, resultado, tirar alguém, encerrar).
  Duas telas no mesmo aluno veem o mesmo; em alunos diferentes, o último mostrado aos celulares vale.
- **Sem corrida:** o objeto da escola entrega o código numa fila; telas abrindo no mesmo instante
  recebem o mesmo, e quem tenta criar a sala que a outra acabou de criar entra nela. Uma sala
  encerrada só é trocada se ninguém a trocou antes.
- Salas abertas antes desta mudança, guardadas por conta, não são mais encontradas pelo Conselho e
  se apagam sozinhas no fim do prazo delas; a escola abre a sua.

## BN-DEC-074 - Boletim e ficha: relação primeiro, memória da página e duas fichas por vez

**Data:** 13/12/2026. **Origem:** estudo de carregamento pedido pelo responsável em 13/12/2026 e a
autorização dele, na mesma conversa, para as etapas 1 a 4 do estudo.

**Medido em produção (2026, 15 turmas):** uma turma da Ficha leva cerca de 1 s; a escola inteira,
21 s uma turma por vez, 14,5 s duas por vez e 52 s três por vez (o que o "Todas" fazia). A relação
da escola inteira (só quem são os alunos e as situações), cinco turmas por vez, leva 2 s.

**Decisão.**
- **Relação primeiro:** a lista, os filtros, os contadores e a busca usam a relação da turma
  (`operation: 'roster'`), a mesma leitura do resumo do ano. A ficha completa só é lida para a turma
  do aluno que está em cima, para os boletins mostrados com "Todos" e para o que vai ao papel.
- **Duas fichas por vez:** no máximo duas leituras de ficha completa ao mesmo tempo na página
  inteira, quem quer que peça. As relações, leves, vão cinco por vez.
- **Memória com carimbo:** o que foi lido (turmas do ano, relações e fichas) fica na memória da
  página. Uma turma já lida aparece na hora; o carimbo diz se o banco mudou e só então ela é relida,
  sem nada na tela dizer isso. A impressão confere o carimbo antes e relê só o que mudou ou falta.
- **Só memória:** nada de nome, nota, endereço ou filiação no armazenamento do navegador. A memória
  some ao fechar a página e é apagada quando o servidor recusa uma leitura (401/403). A turma
  escolhida por último é guardada só pelo identificador, com as outras escolhas de tela.
- **Adiantar:** ao abrir a aba, a turma escolhida por último é pedida junto com a lista de turmas;
  depois que a turma da tela chega, as relações das outras turmas são lidas em silêncio.

**Contrato alterado (BN-DEC-051):** em `student-records-v1`, a operação `situations` (só as
situações) deu lugar a `roster` (ano, turma e, de cada aluno, identificador, nome e situação). Uma
página aberta antes da publicação mostra "não pôde ser lida" no resumo do ano até ser recarregada.
Sem migration.

**Fora desta entrega:** as mesmas técnicas nas outras áreas (Conselho, Desempenho, Cadastros,
Configurações, Auditoria), o enxugamento das consultas da ficha no servidor e um carimbo por turma.

## BN-DEC-075 - Desempenho com memória da página; o que este navegador muda não espera o carimbo

**Data:** 13/12/2026. **Origem:** sim do responsável, na conversa de 13/12/2026, a levar a memória
com carimbo da BN-DEC-074 ao Desempenho, em outra PR.

**Medido em produção antes (2026):** cada troca de turma ou de trimestre no Desempenho lia de novo
(0,6 a 0,8 s com os números em espera), mesmo voltando a uma turma e a um trimestre já vistos, e a
volta à janela lia a turma da tela outra vez.

**Decisão.**
- **Memória no Desempenho:** a leitura da Visão geral e das outras perspectivas (V6) e a das Notas
  (V5) ficam na memória da página, por turma, trimestre, modo e lente. O que já foi visto aparece na
  hora, sem espera, e só é lido de novo se o banco mudou, sem nada na tela dizer isso. A volta à
  janela com os mesmos dados não lê nada.
- **Carimbo emprestado:** essas leituras não têm carimbo próprio; cada uma é guardada com o último
  carimbo da Ficha lido antes de ela ser pedida (as mesmas tabelas e mais algumas). Sem carimbo
  conhecido (banco sem contadores, falha ao lê-lo), nada é guardado e tudo é lido como antes.
- **Mudança feita neste navegador:** o carimbo vem das estatísticas do banco e só reflete uma
  gravação segundos depois. Por isso, o que este navegador muda no Banco (importação, decisão do
  Conselho, Cadastros, Configurações, Conciliação, zerar o ano, nesta aba ou em outra) conta na
  hora: uma leitura pedida antes da última mudança não é tomada como atual, diga o carimbo o que
  disser. Ela continua na tela e é lida de novo na próxima conferência (ao escolher a turma, ao
  voltar à área ou à janela, antes de imprimir). Vale para o Desempenho, o Boletim e ficha e o
  resumo do ano.
- **Só memória:** como na BN-DEC-074. A memória do Desempenho guarda no máximo 48 leituras de cada
  tipo e é apagada quando o servidor recusa a leitura.

**Contrato:** nenhum alterado. Sem migration.

**Fora desta entrega:** o detalhe do aluno e da nota (lido a cada abertura), a lista de turmas do
Desempenho e as outras áreas (Conselho, Cadastros, Configurações, Auditoria).

## BN-DEC-076 - Conselho: a lista de turmas só é relida quando os dados mudam

**Data:** 14/12/2026. **Origem:** sim do responsável, na conversa de 14/12/2026, a seguir com o
estudo de carregamento no Conselho e na Auditoria.

**Levantado antes:** a lista de turmas do Conselho custa uma leitura inteira por turma do ano (em
2026, 15 turmas, 2 + 7 consultas cada, 107 no total, numa só transação). Ela era refeita a cada
entrada na aba e a cada volta depois de 30 s, mesmo sem nada ter mudado, com a lista anterior na
tela.

**Decisão.**
- A leitura da lista de turmas é guardada com o carimbo da Ficha conhecido antes dela (BN-DEC-075;
  o carimbo cobre as notas e as três tabelas do Conselho). Ao entrar na aba ou voltar a ela, só o
  carimbo é lido: com o mesmo carimbo e sem mudança feita neste navegador, a lista da tela vale e
  nada é relido. Com outro carimbo, com mudança deste navegador ou sem carimbo, a lista é lida como
  antes.
- A conferência do carimbo não conta como leitura: toda volta à aba confere de novo (um pedido
  leve), e os 30 s entre leituras valem só para a leitura inteira.
- Não é guardada como atual a lista que veio com alguma turma sem contagem (a leitura dela falhou)
  nem a lista em que a contagem da turma aberta difere da que a turma mostra: a conferência
  seguinte lê de novo.
- A turma aberta continua sendo lida a cada escolha e a cada volta à janela, sem conferir o
  carimbo: é uma leitura só, e nela o que outra pessoa gravou segundos antes não pode faltar.

**Contrato:** nenhum alterado. Sem migration.

**Fora desta entrega:** a primeira leitura da lista (continua lendo todas as turmas) e a Auditoria,
que hoje lê tudo num pedido só (nenhum problema registrado em produção em 14/12/2026).

## BN-DEC-077 - Conselho: a lista de turmas traz cada turma inteira

**Data:** 14/12/2026. **Origem:** "Pode fazer o 1 e o 2" do responsável, na conversa de 14/12/2026
(item 2: a primeira abertura do Conselho).

**Antes:** para montar a lista de turmas o servidor já lia cada turma inteira e devolvia só a
contagem; o resto era descartado. A turma em que a pessoa estava era lida de novo ao reabrir, e
cada turma era lida de novo ao ser escolhida pela primeira vez.

**Decisão.**
- Pedida com `whole: true`, a resposta de `classes` traz, com a contagem de cada turma, a própria
  leitura dela (`workspace`), idêntica à que `workspace` devolve. Nenhuma consulta a mais no banco.
  Sem a marca, a resposta é a de antes: uma página aberta antes da publicação continua funcionando
  (o contrato antigo recusa campo que não conhece).
- A tela guarda essas leituras na memória da página: a turma em que a pessoa estava reabre junto
  com a lista, e qualquer turma abre na hora ao ser escolhida. Nos dois casos a turma é relida em
  seguida, sem nada na tela dizer isso (BN-DEC-076), e a fila toma os grupos dessa leitura quando
  ela chega.
- O que veio com a lista nunca troca uma leitura mais nova: a turma escolhida fica com a leitura
  dela mesma, e uma turma pedida por si só (leitura própria ou gravação) depois de a lista ter
  sido pedida fica com o que tem.
- **Teto de tamanho:** as turmas vêm inteiras enquanto a soma do que é enviado não passa de
  2.500.000 caracteres (`listedChars`; a tela recusa respostas de 4.000.000); as seguintes vêm só
  com a contagem e são lidas ao serem escolhidas, como antes.
- A memória do Conselho (turmas, leituras e o carimbo da lista) é apagada quando o servidor recusa
  uma leitura, do Conselho ou da Ficha.

**Divergência registrada:** a proposta aceita descrevia ler turma a turma no navegador, com a turma
lembrada aparecendo antes da lista e as outras entrando aos poucos. Não foi feito assim: a tela do
Conselho, de propósito, não mostra nem oferece nada antes de conhecer todas as turmas (a votação
percorre as turmas), e turmas entrando aos poucos empurrariam o que já está na tela. O mesmo ganho
de abertura imediata veio num pedido só, sem mudar o que a tela mostra durante a leitura.

**Contrato alterado:** `relational-council-v3` — `whole` (opcional) no pedido de `classes`,
`classes[].workspace` (opcional) na resposta e `listedChars` nos limites. Sem migration.

## BN-DEC-078 - Boletim e ficha: a volta à página relê só a turma da frente

**Data:** 14/12/2026. **Origem:** relato do responsável, na conversa de 14/12/2026: "toda vez que
saio da página e volto fica rodando o botão de imprimir. Muito lento."

**Causa, vista no site real:** a cada volta à janela a página conferia o carimbo e, com ele
diferente ou desconhecido, relia as fichas de todas as turmas desenhadas, uma por vez, com os
botões de imprimir esperando. O carimbo das fichas inclui a frequência, que os coletores gravam
durante todo o dia letivo; e uma página aberta antes de uma publicação que muda a resposta do
carimbo passa a tê-lo como desconhecido. Com "Todas" e todos os boletins na tela, eram as 15
turmas a cada volta.

**Decisão.**
- Na conferência, as fichas guardadas de uma turma são relidas: sempre, se vêm de antes de uma
  mudança deste navegador; todas as turmas desenhadas, se as notas mudaram (carimbo do Banco
  diferente do conhecido quando foram pedidas); só a turma da frente, se só o resto mudou (a
  frequência) ou se nada diz se algo mudou, e neste último caso só na volta à janela.
- As outras turmas ficam na tela como estão e são relidas quando vêm para a frente ou vão ao
  papel: a impressão confere por si mesma, com o carimbo completo, e relê o que mudou.
- A releitura silenciosa não segura mais os botões de imprimir.

**Contrato:** nenhum alterado. Sem migration.

## BN-DEC-079 - Cadastros e Configurações: reler só o que mudou

**Data:** 14/12/2026. **Origem:** "sim" do responsável, na conversa de 14/12/2026, a levar a
memória com carimbo (BN-DEC-075) a Cadastros e Configurações.

**Antes:** Cadastros relia a lista de turmas e a turma aberta a cada entrada na área e a cada volta
à janela; em Configurações, os quatro blocos (nomes das avaliações, limite do Conselho, limite do
regimento e regra do Conselho anterior) pediam cada um a mesma leitura das definições do ano.

**Decisão.**
- **Cadastros:** as turmas e os alunos de cada turma ficam na memória da página com o carimbo do
  Banco conhecido antes da leitura. Voltar à área relê só o que mudou, e uma turma já lida aparece
  na hora ao ser escolhida. O que a própria tela grava tira da memória o que estava guardado
  daquela turma e da lista.
- **Configurações:** quem pede ao mesmo tempo recebe uma leitura só, guardada com o carimbo e
  refeita quando o dado muda ou quando este navegador gravou alguma coisa. A gravação continua
  conferindo a versão no servidor.

**Contrato:** nenhum alterado. Sem migration.

## BN-DEC-080 - R/R automático só para o aluno cujo ano as notas decidem

**Data:** 14/12/2026. **Origem:** relato do responsável, na conversa de 14/12/2026: "vi muitas
situações de assistido e transferido, por exemplo, com R/R".

**Contado em produção antes (2026, 15 turmas, 383 alunos, sem nomes):** tinham "R/R" nas
recuperações os 31 transferidos (31 de 31), o desistente (1 de 1) e o aluno especial (1 de 1), além
dos 12 reprovados pelo regimento. Nos 33 primeiros o ano é decidido pela situação da matrícula, não
pelas notas: a contagem do regimento (BN-DEC-068) era aplicada a todos os alunos da turma, e as
notas em branco de quem saiu passavam do limite.

**Decisão.** A regra do regimento só vale para o aluno cujo ano as notas decidem (sem situação, ou
vindo de outra turma da escola). Para quem saiu, o assistido, o especial e os demais, as
recuperações aparecem como a planilha as tem, sem "R/R", no Desempenho, na Ficha, no Boletim, no
Conselho e no Portal. Uma regra, um núcleo: `gradesDecideYearV1`, usada pela leitura do Banco e
pelo leitor do Portal.

**Não decidido aqui (pergunta ao responsável):** se o "R/R" dos alunos da turma continua sendo
calculado pela contagem (BN-DEC-068) ou passa a vir só do que o professor digita na planilha. Hoje
o "R/R" digitado é lido como vazio e não é guardado; voltar a lê-lo pede migration e nova
importação, e muda quem é reprovado pelo regimento.

**Contrato:** nenhum alterado. Sem migration.

## BN-DEC-081 - O texto R/R vem da planilha; a regra do regimento continua calculada

**Data:** 14/12/2026. **Origem:** decisão do responsável na conversa de 14/12/2026: "mantém a regra
calculada automaticamente como é hoje, mas o texto R/R vem se estiver na planilha. O detalhe aqui é
só o texto." Vale para a Ficha, os Boletins, o boletim do Conselho e o Desempenho.

**Substitui:** na BN-DEC-068, "R/R da planilha e do Conselho apagados" (para o R/R da planilha) e
"as recuperações que contam mostram R/R"; na BN-DEC-080, a pergunta deixada em aberto.

**Decisão.**
- **Regra:** a reprovação pelo regimento continua calculada pela contagem do ano (BN-DEC-068), só
  para o aluno cujo ano as notas decidem (BN-DEC-080). O resultado e a situação não mudam.
- **Texto:** uma recuperação mostra "R/R" só onde o professor digitou R/R na planilha. O importador
  volta a guardá-lo (máscara `rec_rr_mask`); a leitura o mostra como texto, e ele conta como
  recuperação ainda não feita: não reprova ninguém e não muda o resultado.
- **Aluno reprovado pelo regimento:** cada recuperação aparece como a planilha a tem (nota, N/C,
  R/R digitado); a que ficou em branco e o total do ano depois das recuperações aparecem como "não
  se aplica", porque ele não faz as recuperações.
- **Portal:** não recebe a máscara da planilha (a publicação não a lê desde a `student-portal/0045`)
  e continua como estava: as recuperações do aluno reprovado pelo regimento aparecem como R/R.
  Levar o texto da planilha ao Portal pede mudar a publicação; fica para quando o responsável pedir.

**Consequências.** Migration `gradebook-simplified/0033` (antes do deploy). As marcas voltam com a
próxima leitura de cada planilha: na Importação, "Conferir tudo agora" relê todas. Contrato
`import-persistence-transport-v9`: o importador volta a enviar `['r']`.

## BN-DEC-082 - Frequência da Ficha: a ligação de cada falta ao aluno vai direto pela chave

**Data:** 14/12/2026. **Origem:** "sim, fazer agora" do responsável, na conversa de 14/12/2026, a
guardar a frequência já calculada para o Boletim e a Ficha ficarem mais rápidos.

**Medido em produção (uma consulta por vez, turma de 35 alunos):** as duas consultas da frequência
levavam 1.160 ms (faltas) e 842 ms (dias de aula). O plano mostrou a causa: para ligar cada linha
do diário à evidência do seu aluno, o banco comparava cada linha com a de todos os alunos da turma
(100 mil e 238 mil comparações de JSON descartadas), porque a ligação só tinha `IS NOT DISTINCT
FROM`, que o banco não usa como chave.

**Decisão.** A ligação ganha uma igualdade equivalente pelo texto do aluno (a mesma coisa que `IS
NOT DISTINCT FROM` para um uuid), que o banco usa como chave. As consultas caem para 68 a 87 ms,
com o resultado idêntico ao de antes (conferido em produção pela impressão digital do resultado
inteiro: 2.901 e 7.005 linhas iguais).

**Divergência registrada:** o pedido foi guardar a frequência calculada. Não foi preciso: com a
causa corrigida, o cálculo fica cerca de 13 vezes mais rápido e sempre atual, sem a camada de
guarda, sem migration e sem o risco de imprimir uma frequência desatualizada.

**Contrato:** nenhum alterado. Sem migration. As funções do Portal (`read_portal_frequency_v4`)
leem um aluno por vez e não têm o problema.

## BN-DEC-083 - Desempenho: o detalhe do aluno e da nota com memória da página

**Data:** 14/12/2026. **Origem:** "se for ganho prefiro fazer logo agora" do responsável, na
conversa de 14/12/2026.

**Antes:** o detalhe de um aluno (o ano inteiro) e o de uma nota eram lidos a cada abertura, e de
novo a cada volta à janela com o painel aberto.

**Decisão.** Cada detalhe aberto fica na memória da página com o carimbo do Banco (BN-DEC-075). O
mesmo aluno ou a mesma nota abre na hora na segunda vez, e só é lido de novo se o banco mudou ou
se este navegador gravou algo, sem nada na tela dizer isso. A memória é apagada quando o servidor
recusa uma leitura, como as outras do Desempenho.

## BN-DEC-084 - Frequência da Ficha guardada no servidor enquanto nada dela muda

**Data:** 14/12/2026. **Origem:** "sim, fazer agora" do responsável, na conversa de 14/12/2026, a
guardar a frequência já calculada.

**Medido em produção depois da BN-DEC-082:** a leitura dos boletins de uma turma levava cerca de
1,0 s no servidor, contra 0,33 s da relação (só as notas). A diferença é a frequência: as consultas
do diário, o calendário, a grade e o cálculo de cada aluno, disputando o banco com a leitura das
notas.

**Decisão.**
- A frequência de cada turma, depois de calculada, fica na memória do servidor (nunca gravada em
  tabela, arquivo ou cache). É dada de novo enquanto não mudar nada de que ela é feita: as tabelas
  do diário, o calendário e os trimestres do Portal, os alunos da turma e a Conciliação (um
  carimbo só dessas tabelas, sem as notas), o dia (horário da escola) e as datas dos trimestres.
- Validade máxima de 5 minutos: o que o carimbo deixar de ver fica no máximo esse tempo.
- **Limite conhecido:** o carimbo vem das estatísticas do banco, que registram uma gravação alguns
  segundos depois (até uns 10). Nesse intervalo, uma leitura pode trazer a frequência de antes do
  último envio do diário, como se tivesse sido feita uns segundos antes; a seguinte já traz a nova.

**Contrato:** nenhum alterado. Sem migration.

## BN-DEC-085 - Captura do Portal mais rápida, com a mesma publicação

**Data:** 14/12/2026. **Origem:** estudo pedido pelo responsável ("faça esse estudo agora") e
decisão dele na mesma conversa: "Faça todas as melhorias e aplique ao final, comparando tudo [...]
Jamais uma nota errada pode aparecer para o pai."

**Medido em produção:** a captura da publicação do Portal (`capture_publication_source_v2`) roda no
fim de cada gravação acadêmica, e quem salvou espera por ela. Levava cerca de 1,25 s por turma de 35
alunos, chegando a 29 s quando a escola inteira era refeita, e era 11% do tempo do banco.
- Quase todo o tempo ia para montar as notas: para cada aluno e disciplina, o banco percorria os
  7.105 instrumentos da escola só para achar as notas daquele aluno.
- Cada decisão do Conselho refazia a turma inteira, embora mude só a página do aluno decidido.

**Decisão (migration do Portal `0050`):**
- Cada nota passa a ser buscada pela própria chave. A publicação montada é a mesma, byte a byte:
  comparado em produção antes de aplicar, para os 384 alunos de 2026 (73.846 notas) e, à parte,
  para os 68 alunos das duas maiores turmas. Uma turma passa de ~1,25 s para ~0,4–0,5 s.
- Uma decisão do Conselho, ou a marca de aprovado no Conselho anterior, refaz só os alunos que ela
  cita: a decisão e o Conselho anterior são de cada aluno, e o "regimento pronto" da turma depende
  só das notas. Notas e Relação continuam refazendo a turma inteira.
- A impressão do formato muda, então a captura completa roda na própria migration (regra da
  `0046`). Com a mesma publicação, ela não grava nenhuma edição nova.

**Limite conhecido (já existia):** quando a revisão não mudou, a captura completa mantém a edição de
quem já tem uma nessa revisão, mesmo que monte outra. Por isso a igualdade foi provada comparando
as duas montagens, e não só pelo "nenhuma gravada" da captura.

**Contrato:** nenhum alterado. Migration do Portal `0050`.

## BN-DEC-086 - Formato novo da publicação chega a todos; aluno removido sai dela

**Data:** 14/12/2026. **Origem:** "sim, corrigir a armadilha agora [...] e verifique o motivo do
erro, de ele estar solto assim", do responsável, sobre os achados da BN-DEC-085.

**Achados:**
- Cada aluno tem uma edição por revisão. Quando um formato novo chegava na mesma revisão da última
  captura (como na `0050`), a captura completa mantinha a edição de quem tinha sido gravado nessa
  revisão. Com um formato diferente, esses alunos ficariam com a página antiga até a próxima
  mudança deles. Na `0050` não houve efeito, porque a publicação era idêntica.
- Uma edição sem turma de um aluno de teste, removido pela Conciliação em 20/11/2026 ("Aluno lançado
  por engano"). A remoção tira o vínculo (o Portal grava a edição sem turma), fecha a conta e apaga
  o aluno. A limpeza da noite sempre mantinha a edição mais nova de cada aluno, então ela nunca
  saía. Ninguém a via: sem conta, sem turma, sem pino.

**Decisão (migration do Portal `0051`):**
- Um formato novo na revisão da última captura é registrado como uma mudança de tudo o que as
  edições levam (`academic-policy`, a mesma causa das regras do ano), e a captura grava na revisão
  nova. Nenhuma edição já gravada ou publicada é reescrita no lugar. Só ganha edição nova quem teve
  a página mudada.
- A limpeza da noite também apaga todas as edições de um aluno que não está mais no ano e não tem
  conta aberta.

**Contrato:** nenhum alterado. Migration do Portal `0051`.

## BN-DEC-087 - Aprovação automática do Portal sem abrir a publicação de cada aluno

**Data:** 14/12/2026. **Origem:** estudo pedido pelo responsável sobre o peso de cada voto do
Conselho e decisão dele na mesma conversa: "Sim, pode fazer [...] Tudo o que te chamar atenção você
pode corrigir".

**Medido em produção:** toda captura da publicação termina aprovando a edição nova para quem está
com a atualização automática ligada. Para saber quem pode ser aprovado, a função abria a publicação
inteira de cada aluno só para ler o vínculo dele: 0,53 s para 351 alunos, cerca de metade do que um
voto do Conselho esperava depois da `0050`. A mesma função roda quando a atualização automática é
ligada ou desligada.

**Decisão (migration do Portal `0052`):**
- A turma vem da própria linha da edição (ela só tem turma quando o aluno tem exatamente um vínculo
  corrente), e a situação vem do vínculo atual, como os leitores do Portal já fazem. A captura mantém
  cada edição igual ao que montaria agora, então o vínculo atual é o da edição mais nova.
- Comparado em produção antes de aplicar: as duas regras aprovam os mesmos 351 alunos, nenhum vínculo
  publicado difere do atual, e a nova leva 18 ms.
- A aprovação não faz parte do formato da publicação (`0046`): sem captura completa. A migration roda
  a aprovação uma vez, que grava as mesmas aprovações.

**Descartado:** aprovar só os alunos preparados em cada captura. O que o aluno vê seria igual, mas,
com a atualização automática desligada, o painel passaria a mostrar edições misturadas e a marcar
como personalizado um aluno com publicação própria sem diferença real para ele (provado num banco
descartável).

**Contrato:** nenhum alterado. Migration do Portal `0052`.

## BN-DEC-088 - Recuperação sem publicação própria: vai com o Resultado anual

**Data:** 14/12/2026. **Origem:** pedido do responsável na conversa de 14/12/2026: "quando eu
ligue a última chave do ano, já fosse publicado [...] o aluno só precisa ver essa nota de
recuperação uma vez e se caso precisar, o professor atualizar e ir automaticamente como é hoje [...]
A chave fica unicamente na mesma da última 'depois da recuperação'".

**Antes:** desde 09/12/2026 as recuperações já apareciam só junto com o "Resultado anual — depois
da recuperação". Mesmo assim, cada uma (Recuperação 1, 2 e 3) precisava ser publicada no ADM. Sem
essa publicação, ligar a chave não mostrava nota de recuperação nenhuma. A atualização automática
só valia depois da primeira publicação manual.

**Decisão:**
- A recuperação não tem publicação própria. Cada aluno lê sempre a edição mais nova do Banco para
  as recuperações, e ela só aparece quando "Depois da recuperação" é mostrado (a mesma chave e
  agenda do Resultado anual). Depois disso, o que o professor corrigir chega sozinho.
- "Publicar notas novas sozinho" não vale para a recuperação: ela sempre mostra o que está no Banco.
  Hoje a escola tem essa opção ligada para todos, então nada muda na prática.
- O ADM deixa de mostrar os cartões "Recuperação 1/2/3" para publicar. O servidor recusa publicar ou
  retirar uma recuperação, e o "Depois da recuperação" diz que leva as notas da recuperação.
- Não existia retrato separado da recuperação: as edições são as mesmas de todos os períodos.
  Nenhuma recuperação tinha sido publicada em produção, então nada publicado foi desfeito.

**Limite conhecido:** se uma turma ou aluno tiver "Publicar notas novas sozinho" desligado, o 3º
trimestre fica parado na edição publicada, enquanto o resultado depois da recuperação vem da edição
mais nova. Hoje ninguém tem essa opção desligada.

**Contrato:** nenhum alterado. O resumo de publicação continua com os 6 períodos; a recuperação vem
sempre como publicada na edição mais nova. Sem migration.

## BN-DEC-089 - Votos do Conselho ao mesmo tempo, sem recusa

**Data:** 14/12/2026. **Origem:** teste na produção pedido pelo responsável: "Faça um teste na
produção real do conselho [...] procure e corrija outros tipos de erros que possam aparecer". Votos
apagados no fim, como pedido.

**Medido em produção:** com quatro pessoas votando ao mesmo tempo em quatro turmas, metade dos votos
voltou "indisponível" (16 de 32); uma pessoa sozinha não teve recusa. O registro do banco mostrou o
motivo: "could not serialize access due to read/write dependencies among transactions". Os
registros tinham mais 15 erros iguais por volta das 14h do mesmo dia, antes deste teste. Cada voto
segura a vez do ano por cerca de 1 s.

**Causa:** toda escrita do ano já espera a vez do ano (`lockResetWriterV1`), uma de cada vez. Na
transação `SERIALIZABLE`, a foto do banco é tirada pela primeira consulta, que é o próprio pedido da
vez, antes da espera: quem esperou não via a escrita da frente e era recusado ao gravar a revisão
acadêmica. A única nova tentativa voltava para a fila com o mesmo problema.

**Decisão:**
- As escritas do Conselho (`open`, `vote`, `reason`, `reset`) e do "Reprovado pelo Conselho
  anterior" nos Cadastros rodam em `READ COMMITTED`: depois da vez, cada uma vê o que a anterior
  gravou. A ordem continua garantida pela vez do ano. Substitui a "transação serializável" da
  BN-DEC-061 e do `RELATIONAL_COUNCIL_V3.md`.
- As escritas do Conselho esperam a vez até 15 s (`lock_timeout` da transação), como as regras de
  grupos já fazem. Com os 5 s da conexão, quem esperasse atrás de umas cinco pessoas seria recusado.
- A nova tentativa única em 40001 continua como estava.
- Teste em banco descartável com os limites da produção: três pessoas abrem a turma enquanto outra
  escrita segura a vez por 6 s, e as três terminam em `ready`. Com `SERIALIZABLE`, duas eram
  recusadas; sem os 15 s, as três.

**Contrato:** nenhum alterado. Sem migration.

## BN-DEC-090 - Voto do Conselho segura a vez do ano só para gravar

**Data:** 14/12/2026. **Origem:** pedido do responsável depois do teste da BN-DEC-089: "Sim. Abra uma
nova pr escreva a especificação e o resultado, implemente, confira quantas vezes precisar, corrija
quantas vezes precisar, faça merge".

**Medido em produção antes:** cada voto lia a turma inteira duas vezes (para conferir o pedido e
para a resposta) dentro da vez do ano, e segurava a vez por cerca de 0,8 s. Com 4 pessoas votando
juntas, o voto levou 2,6 s no meio da fila (máximo 3,5 s); com 8, 5,6 s (máximo 7,9 s). Leituras da
turma rendem lado a lado: 8 leituras uma de cada vez somaram 3,2 s, e as mesmas 8 ao mesmo tempo
terminaram em 0,76 s. O tempo é ida e volta ao banco, não processador dele.

**Decisão:** `vote` e `reason` passam a ser três transações:
- conferência: lê a turma em `REPEATABLE READ, READ ONLY`, sem a vez do ano, e recusa o pedido como
  antes (reunião não aberta, aluno fora da pauta, pedido que não cabe no aluno);
- gravação: pega a vez do ano (BN-DEC-089), confere de novo só se a reunião continua aberta (um
  "Zerar turma" que passou na frente não deixa voto para trás) e grava, sem ler a turma;
- resposta: lê a turma depois do commit, como a leitura `workspace`.

Uma nota que muda o caso do aluno entre a conferência e a gravação equivale a uma nota que chega
logo depois do voto: o cálculo deixa de honrar a decisão nos dois casos (BN-DEC-049). Se a leitura da
resposta falhar depois da gravação, o voto já está gravado e a ponte ao vivo o repete sem efeito novo;
o aviso pós-commit ao Portal é só um empurrão, e a fila de publicação continua valendo. `open` e
`reset` não mudam: são raros e continuam lendo a turma dentro da vez.

**Contrato:** nenhum alterado. Sem migration.

## BN-DEC-091 - Voto do Conselho confere só o aluno, numa transação

**Data:** 14/12/2026. **Origem:** resultado medido da BN-DEC-090, no mesmo pedido do responsável
("confira quantas vezes precisar, corrija quantas vezes precisar"). **Substitui a BN-DEC-090.**

**Medido em produção com a BN-DEC-090:** com 4 pessoas o voto melhorou (meio da fila de 2,6 s para
1,3 s; rodada de 22,6 s para 13,2 s), mas com 8 piorou (meio da fila de 5,6 s para 6,2 s, mais lento
de 7,9 s para 10,9 s, rodada de 34,4 s para 48,8 s). Os registros de espera mostram por quê: a vez
do ano passou a trocar de mãos a cada 1,2–1,5 s, contra 0,6–0,7 s antes. Com as leituras fora da
vez, até 8 delas disputavam o processador do banco com a gravação, que fica com só uma fatia dele.
O banco de produção trabalha, na prática, com cerca de um processador: mudar a ordem não ganha nada,
só gastar menos ganha. A consulta das notas da turma custa de 100 a 270 ms de banco a cada leitura,
e o voto lia a turma duas vezes.

**Decisão:**
- `vote` e `reason` voltam a ser uma transação na vez do ano, como antes da BN-DEC-090: sem disputa
  e sem o caso do "Zerar turma" entre a conferência e a gravação.
- A conferência lê só o aluno (`student-detail` do Desempenho relacional, que agora também entrega as
  projeções ao Conselho) com o mesmo cálculo da leitura da turma; a resposta continua lendo a turma.
- Teste de equivalência: para cada aluno das turmas do teste, limpar, votar, faltar e não comparecer
  dão o mesmo resultado que a leitura da turma indica.

**Contrato:** nenhum alterado (`options.collect` do leitor do Desempenho passa a valer também para
`student-detail`). Sem migration.

## BN-DEC-092 - Ficha: a frequência sozinha não relê a turma a cada troca, e as outras relações só na busca

**Data:** 15/12/2026. **Origem:** revisão do carregamento da Ficha e do Boletim pedida pelo
responsável em 15/12/2026, decisões 3 e 4 da revisão ("Resolva 1 3 e 4"). **Substitui, da
BN-DEC-074, a segunda parte de "Adiantar"** (as relações das outras turmas lidas em silêncio).

**Visto no código:** os coletores do diário escrevem a frequência o dia inteiro, e cada lançamento
muda o carimbo da ficha. A cada troca para uma turma já lida, a turma de cima era relida (cerca de
1 s de banco) mesmo com as notas iguais. A primeira leitura de cada turma nem sabia o carimbo das
notas e era relida na primeira mudança qualquer. E, a cada abertura da página, as relações das
outras 14 turmas eram lidas, com ou sem busca.

**Decisão:**
- A ficha traz o carimbo das notas (`grades`), tirado junto com o seu, antes da leitura.
- Quando só a frequência mudou (notas iguais), a turma de cima é relida se a leitura dela tem 5
  minutos ou mais; antes disso, fica como está. Notas mudadas, uma mudança feita neste navegador e a
  impressão continuam relendo como antes.
- As relações das outras turmas só são lidas numa busca; lidas, ficam na memória da página e a
  turma escolhida depois aparece na hora. Sem busca, a turma escolhida lê a sua relação e a sua
  ficha juntas, como na primeira abertura.

**Contrato alterado (BN-DEC-051):** em `student-records-v1`, o pedido da ficha ganha a marca
`grades: true`, e a resposta (`ready`) traz `grades` só para quem a pede: uma página aberta antes
da publicação continua lendo a ficha (o contrato estrito dela recusaria um campo que não conhece).
Sem migration.

## BN-DEC-093 - Busca do Boletim e ficha rápida, também com "Todos"

**Data:** 15/12/2026. **Origem:** pedido do responsável em 15/12/2026 ("Implemente o boletim/ficha
com todos marcado na busca rápida… a busca parece lenta, até na hora do clique"). **Substitui**, da
BN-DEC-074, a leitura da ficha completa de todos os boletins mostrados com "Todos" e, da BN-DEC-092,
o começo da leitura das outras relações (que era a primeira letra digitada).

**Medido (preview local, modo de desenvolvimento; produção é mais rápida):**
- Antes: cada aluno achado com "Todos" pedia a ficha completa da sua turma inteira. Em produção, a
  busca "silva" leu 13 turmas, duas por vez, e o boletim clicado podia esperar no fim dessa fila.
- Antes: enquanto essas fichas eram lidas, a leitura das listas das outras turmas parava.
- Antes: a primeira letra levava 110 ms de processamento; "andrade" de uma vez, 427 ms.
- Depois: de 21 a 56 ms por tecla; as listas começam no clique da busca. Para "andrade", nenhuma
  ficha a mais (antes, 3 turmas). A turma do aluno clicado é pedida em menos de 0,1 s. "Todas" com
  "Todos" (374 boletins) leu 1 turma a mais, não as 17.

**Decisão:**
- Com "Todos", a ficha completa é lida para a turma do aluno em cima e para as turmas dos boletins
  que chegam perto da tela, à medida que chegam. A impressão continua lendo o que falta.
- As relações das outras turmas são lidas a partir do clique na busca e não esperam as fichas: a
  lista achada é o que a pessoa espera.
- A caixa de busca recebe cada tecla na hora; a lista e os boletins acompanham sem segurar as
  teclas. Um boletim só é desenhado de novo quando os dados dele mudam, e o que chega perto da tela
  é desenhado sem segurar um clique ou uma tecla.

**Contrato:** nenhum alterado. Sem migration.

## BN-DEC-094 - Recuperação no Desempenho: chip amarelo, em branco e tabela na janela do aluno

**Data:** 15/12/2026. **Origem:** pedidos do responsável em 15/12/2026, com fotos da Matriz de
resultados e da janela do aluno no celular.

**Decisão:**
- Na Matriz de resultados (Recuperação), a recuperação que se aplica e ainda não tem nota é um chip
  amarelo vazio (sem "REC", sem zero); a que não se aplica fica em branco. Nota lançada, N/C e R/R
  ficam como estavam. Toda marca da tabela cabe numa linha: a palavra do estado ("Indisponível",
  "Não se aplica", "Recuperação pendente") fica só para leitores de tela. Assim a lista da
  Recuperação tem as linhas e a coluna do aluno do Regular (antes, a coluna Aluno caía de 239 px
  para 116 px no celular e o nome quebrava em até cinco linhas).
- **(Coluna Situação substituída pela BN-DEC-097; o chip amarelo continua.)** A coluna Situação tem
  a largura fixa do resultado mais comprido, "Reprovado por não comparecimento" (188 px na fonte Geist), em todas as telas, no Regular e na Recuperação: todo
  resultado cabe parado. No celular a coluna do aluno mantém a largura que tinha. O chip amarelo
  vazio tem um amarelo um pouco mais forte que o fundo de "Em recuperação" (22% contra 15%), para
  ter a mesma força que aquele chip tem com as letras (pedido do mesmo dia).
- Na janela do aluno, embaixo das notas do ano, uma tabela de recuperação com as mesmas colunas
  (trimestres e total depois da recuperação): chip amarelo quando se aplica e falta a nota, em
  branco no trimestre em que não se aplica. Disciplina sem nenhuma recuperação não é listada; sem
  nenhuma, a tabela não aparece. A "Recuperação final" da janela de um componente usa o mesmo chip.
- As tabelas da janela do aluno e da janela do componente ficam com linhas baixas, como as da
  matriz (ano: de 35 px para 29 px; avaliações: de 45 px para 31 px).

**Contrato alterado (BN-DEC-051):** em `relational-performance-v2`, o pedido `student-detail` ganha
a marca `recovery: true`, e cada componente da resposta traz `recovery` (`terms` dos três trimestres
e `total` do ano) só para quem a pede: uma página aberta antes da publicação continua lendo o
detalhe. Os valores vêm do mesmo núcleo da Matriz (`performanceCellV2` em modo recuperação); a tela
não calcula nada. Sem migration.

## BN-DEC-095 - Aluno especial: notas em azul, sem recuperação e fora do Conselho

**Data:** 15/12/2026. **Origem:** pedido do responsável em 15/12/2026, com foto da janela de um
aluno especial no Desempenho (notas zero em vermelho e todas as recuperações pendentes): "Se o aluno
vier como especial da relação, ele não fica com nota vermelha e sim azul, mesmo sendo zero. E não
fica com recuperações nem vai para o Conselho de classe."

**Decisão.** O aluno com a situação "Especial" na Relação (situação 1) é aprovado pela situação,
como já era o resultado do ano ("APROVADO"):
- toda nota dele aparece no mínimo ou acima (azul), também o zero;
- nenhuma recuperação se aplica a ele, nem um "R/R" digitado na planilha: as recuperações ficam em
  branco e a disciplina dele é aprovada direto;
- o Conselho não delibera sobre ele (já era assim: o código `status` não entra em "A deliberar" nem
  em "Para conhecimento").

Uma regra, um núcleo: `specialStudentV1` no motor, que o leva a `resolveSimplifiedComponentRecoveryV1`
(sem recuperação) e a `resolveStudentMarkPresentationV1` (nota no mínimo ou acima). A leitura do
Banco (Desempenho, Ficha, Boletim, Conselho) e o leitor do Portal usam as duas; o Portal mostra a
mudança na próxima publicação. As lentes e as estatísticas do Desempenho já deixavam o aluno especial
fora das contas.

**Contrato alterado (BN-DEC-051):** a entrada interna `academic-presentation-v1` ganha `special`
(opcional); a entrada do motor de recuperação ganha `special` (opcional). Nenhuma resposta HTTP muda
de forma. Sem migration.

## BN-DEC-096 - Planilha salva errada pelo Excel do celular: sem recálculo geral e com conserto automático

**Data:** 15/12/2026. **Origem:** dois avisos "Aluno trocado" na Auditoria e o pedido do responsável:
"investigue a causa exata e como podemos corrigir esse erro pelos nossos sistemas automatizados, na
planilha".

**Causa.** Depois de atualizar um vínculo, o Worker marcava a planilha com "recalcular tudo ao
abrir", mesmo já tendo recalculado as células. A planilha foi aberta no Excel do iPhone com essa
marca e o recálculo geral do aparelho gravou 93 resultados errados (nenhuma nota):
- dois nomes: células que só repetem o vínculo ficaram com o nome de outro aluno, com a fórmula e a
  cópia do vínculo certas. É uma falha interna do Excel do iPhone nesse recálculo; não se repete
  sempre (na gravação anterior nas mesmas condições, em 24/11/2026, os nomes saíram certos);
- os contadores da CONFIGURAÇÃO e das guias VG: o critério está escrito com vírgula dentro do texto
  (`">=0,05"`, `">0,01"`) e vale zero num aparelho com ponto decimal. Reproduzido no Excel do
  computador com ponto decimal, com os mesmos números. Sem a marca, só o contador da turma editada
  no celular sai errado.

**Decisão** (altera a BN-DEC-047 e a BN-DEC-048 nestes pontos):
- A marca "recalcular tudo ao abrir" só é gravada quando alguma fórmula ficou para o Excel (recálculo
  não feito, bloqueado ou parcial). Nas 18 planilhas dos professores, mudança de nome, de situação ou
  de nota de simulado é recalculada inteira, sem nada deixado de lado.
- Uma célula que só repete o vínculo e foi salva com outro valor é corrigida pela cópia do vínculo
  que está no próprio arquivo, com as que dependem dela provadas como antes. É conferido às 03:00 e
  logo depois de uma leitura que reteve aluno pelo nome; a planilha corrigida é lida de novo e o
  aviso sai da Auditoria sozinho. Aluno realmente trocado pelo professor continua retido.
- Nenhum outro resultado salvo é trocado pelo do motor: continua valendo o que o Excel gravou.

**Contadores das planilhas (feito no mesmo dia, autorizado pelo responsável):** as 1.404 fórmulas com
vírgula no texto, na CONFIGURAÇÃO e nas guias VG das 18 planilhas de 2026, passaram a juntar o número
ao sinal (`">="&0,05`, `">"&0,01`), que vale com vírgula ou ponto. Nenhum valor mudou nas 18 e, em
três cópias abertas num Excel com ponto decimal, nenhuma célula muda mais (antes, de 81 a 180 por
planilha). As 12 planilhas que ainda
tinham a marca foram recalculadas e salvas. Planilha nova deve nascer com essa forma do critério.

**Contrato:** nenhum alterado. Sem migration.

## BN-DEC-097 - Listas do Desempenho: situação embaixo do nome, foto parada e linha na cor da situação

**Data:** 15/12/2026. **Origem:** pedidos do responsável em 15/12/2026, vendo cada versão no preview:
a situação embaixo do nome "sem aumentar muito a linha"; no celular, só a foto ao arrastar as notas,
com "uma borda, tipo stories do Instagram", na cor da situação; no computador, a linha com a cor "até
o fim, atrás do nome do aluno e atrás das notas"; bolinhas no lugar dos asteriscos.

**Decisão** (substitui o item da coluna Situação da BN-DEC-094):
- A coluna Situação sai das listas de notas do Desempenho (Resultado, Quantitativo, Qualitativo e
  Avaliações). A situação fica embaixo do nome, que continua abrindo a janela do aluno. A coluna do
  aluno tem a largura do resultado mais comprido, então as notas não mudam de lugar entre o Regular,
  a Recuperação, os trimestres e o ano.
- **Celular:** linha de 39 px (antes 29 px). Ao arrastar as notas, o número e o nome saem e a foto
  fica parada, do mesmo tamanho (28 px), com um anel na cor da situação enquanto ela não aparece.
- **Computador** (lista com 640 px ou mais): linha de 33 px, na cor da situação até o fim: clara atrás
  do nome e quase branca atrás das notas. A situação é só o texto. "Em curso" deixa a linha branca,
  para uma turma inteira não parecer aprovada nos trimestres **(nos trimestres, a cor da linha passou a
  ser a das notas: BN-DEC-106)**.
- O chip amarelo da recuperação pendente continua com 22% e, sobre a linha colorida, tem 30%.
- O resultado parcial é uma bolinha no lugar do asterisco, na mesma posição, nas listas e nas tabelas
  da janela do aluno. As outras perspectivas e o PDF continuam com o asterisco.

**Contrato:** nenhum alterado. Só tela, sem migration.

## BN-DEC-098 - "Aguardando Conselho" e "Para conhecimento" primeiro na fila do Conselho

**Data:** 15/12/2026. **Origem:** pergunta do responsável sobre três alunos "Em curso" no fim do ano
("não existe mais a opção de em curso"), a escolha dele entre as sugestões e o pedido sobre a fila.

**Causa.** O aluno com todas as recuperações lançadas, ainda abaixo do mínimo em disciplinas dentro
do limite, depende só do voto do Conselho: o cálculo não lhe dá resultado. As telas punham no lugar a
situação da matrícula, "Em curso".

**Decisão:**
- Esse aluno é **"Aguardando Conselho"** no Desempenho, na Ficha, na lista e nos filtros do Boletim e
  ficha e no Resumo do ano (em "Em aberto"), com cor própria (magenta), até a decisão. O cálculo e a
  fila do Conselho não mudam. O texto sai de um lugar só, `calculatedAnnualLabelV2`.
- No **Boletim**, que vai para a família, ele lê "EM RECUPERAÇÃO", como o Portal já mostra.
- "Em curso" permanece nos filtros e no Resumo do ano: só aparece em aluno sem nenhuma disciplina para
  calcular.
- Na fila do Conselho, na pilha e na votação, a ordem passa a ser **para conhecimento, a deliberar,
  decididos**; a turma abre no primeiro aluno para conhecimento, quando há.

**Contrato:** nenhum campo muda; `situation` do Boletim e ficha ganha um texto novo. Sem migration.

## BN-DEC-099 - Hierarquia do resultado do ano

**Data:** 16/12/2026. **Origem:** explicação do responsável sobre a reprovação antes e depois das
recuperações ("isso não pode ter erros"), confrontada com o código, e as respostas dele a quatro
perguntas.

**Substitui**, da BN-DEC-070: o nome REPROVADO PELO CONSELHO ANTERIOR; a recuperação em branco manter
EM RECUPERAÇÃO quem já tem um N/C, ou quem foi aprovado no Conselho anterior e já perdeu uma disciplina.

**Decisão.** Vale o primeiro que se aplica:
1. a situação na Relação (assistido, falecido, transferido, desistente, especial);
2. recuperações no limite do regimento ou acima (hoje 18): **REPROVADO PELO REGIMENTO**;
3. um N/C, mesmo em uma disciplina só e com outra recuperação por lançar: **REPROVADO POR NÃO
   COMPARECIMENTO** ("essa é a regra do município");
4. mais disciplinas perdidas depois da recuperação do que o limite do Conselho (hoje 2): **REPROVADO
   APÓS RECUPERAÇÃO**;
5. aprovado no Conselho anterior, com a chave ligada, e uma disciplina perdida: **REPROVADO APÓS
   RECUPERAÇÃO**, mesmo com outra por lançar;
6. recuperação por lançar: **EM RECUPERAÇÃO**;
7. nenhuma disciplina perdida: **APROVADO DIRETO** (60 ou mais em todas antes das recuperações) ou
   **APROVADO PELA RECUPERAÇÃO**;
8. uma ou duas perdidas: o Conselho decide (AGUARDANDO CONSELHO até o voto).

- **Vão a voto** os dos itens 6 e 8, qualquer que seja o número de recuperações por lançar
  (confirmado pelo responsável); a exceção que esta decisão fazia ao aprovado no Conselho anterior
  saiu na BN-DEC-100. Os itens 2 a 5 ficam para conhecimento.
- **"Reprovado por não comparecimento"**, o botão da votação para quando o professor não lançou o N/C,
  não muda: apaga os votos, tira o aluno da votação nos celulares e leva ao item 3. O celular passa a
  mostrar esse nome inteiro, não só "Reprovado". O botão não aparece para quem o item 5 já reprovou.
- **Motivo no Conselho:** "Por causa do conselho anterior". Desempenho, Ficha, Boletim, Resumo do ano
  e Portal mostram o resultado, "Reprovado após recuperação".
- **Portal:** a família continua lendo "Em recuperação final" até a divulgação do resultado final.
  Depois dela, toda reprovação calculada é liberada com os totais da planilha presentes: a de um N/C
  nunca era, porque o total da planilha não tem como coincidir com o calculado.

**Contratos alterados:** `failed-previous-council` sai de `student-portal-contracts/self-v1` e de
`student-portal/academic-student-reader-v1`, e o rótulo REPROVADO PELO CONSELHO ANTERIOR sai de
`performance/relational-performance-v2` (nunca usados em produção: a chave estava desligada);
`relationalCouncilBlankRecoveryV3` segue o item 5. Sem migration.

**Prova:** o teste do núcleo percorre 6.250 combinações de resultados das disciplinas, com e sem a
marca, e compara com a lista acima.

## BN-DEC-100 - Aprovado no Conselho anterior com recuperação por lançar vai a voto

**Data:** 16/12/2026. **Origem:** correção do responsável no mesmo dia: o aluno pendente "precisa ir a
voto e estar fora de para conhecimento", também o aprovado no Conselho anterior.

**Substitui**: da BN-DEC-070 e da BN-DEC-099, o aprovado no Conselho anterior com recuperação por
lançar ficar para conhecimento. A exceção vinha da especificação de 11/12/2026 e o caso (marcado,
pendente e sem nenhuma disciplina perdida) não tinha sido perguntado a ele.

**Decisão.**
- **Marcado, com recuperação por lançar e nenhuma disciplina perdida:** EM RECUPERAÇÃO, a deliberar,
  com voto, "Reprovado por falta" e "Reprovado por não comparecimento", como qualquer pendente. O
  cartão e a fila escrevem "Aprovado no conselho anterior".
- **A nota que chega depois** do voto, ou do "Reprovado por não comparecimento" marcado pela
  coordenação, é a que vale (confirmado por ele): perdeu a disciplina, REPROVADO APÓS RECUPERAÇÃO;
  passou em todas, APROVADO PELA RECUPERAÇÃO.
- **Marcado que já perdeu uma** continua reprovado na hora e para conhecimento. As outras
  recuperações continuam entrando; o motivo segue "por causa do conselho anterior" mesmo que ele
  passe do limite de disciplinas (o item 5 da BN-DEC-099 vem antes do 4; o resultado é o mesmo).
- **Desempenho:** na lista do ano, uma bolinha amarela no canto superior esquerdo do resultado de quem
  foi reprovado por causa do Conselho anterior; na janela do aluno e na do componente, o chip amarelo
  "Conselho anterior" ao lado do resultado, também no pendente (confirmado por ele).
- A bolinha do resultado parcial (BN-DEC-097) fica na ponta superior direita do quadrinho da nota, em
  qualquer largura, e não mais colada ao número (pedido dele no mesmo dia).
- **Configurações:** a chave passa a dizer "Aprovado no conselho anterior é reprovado se perder uma
  disciplina".
- O cartão e a pilha do Conselho não guardam a cor do voto mostrado de quem uma nota reprovou depois.

**Contrato alterado:** `council/relational-council-v3` ganha `eligibility.previousCouncil`, só com
`recovery-pending`. Uma tela do Conselho aberta antes da publicação precisa ser recarregada. Em
`performance/relational-performance-v2`, `councilBlock: 'previous-council'` com `state: 'recovery'`
não impede mais o voto (`councilEligibility: 'not-applicable'`). Sem migration.

## BN-DEC-101 - Detalhe da nota: trimestre clicado em destaque e notas na cor do mínimo

**Data:** 16/12/2026. **Origem:** pedido do responsável, visto no preview e aprovado com a velocidade
apresentada.

**Decisão.** Desempenho → Notas, na aba lateral que abre ao clicar em uma nota:
- a linha de carregamento do Boletim e ficha (`ReadingTraceV1`) dá uma volta na borda do trimestre
  clicado, em cerca de 1,3 s, e some. Começa quando a aba termina de entrar; sem trimestre escolhido
  (nota do ano), não aparece. Com "reduzir movimento", a borda acende e apaga, sem desenho;
- cada avaliação mostra a nota no quadrinho da tabela principal: azul no mínimo ou acima, vermelho
  abaixo, com o mínimo do ano em proporção ao máximo da própria avaliação, como no Conselho. Aluno
  especial, sempre azul (BN-DEC-095). "Tirou zero" e "Não fez" não mudam.

Sem mudança de contrato nem de cálculo.

## BN-DEC-102 - Reprovado por N/C à parte, ponto de atividade não feita e troca rápida no Boletim

**Data:** 16/12/2026. **Origem:** pedidos do responsável no mesmo dia.

**Substitui**: o filtro "Reprovado por falta" do Boletim e ficha, que somava as duas situações; e, da
BN-DEC-067, a forma do movimento Um a um ↔ Todos (a transição de imagens do navegador).

**Decisão.**
- **Filtros do Boletim e ficha:** "Reprovado por N/C" é quem não compareceu à recuperação;
  "Reprovado por falta", só quem o Conselho reprovou por não ser frequente. Com um filtro a mais,
  "Limpar" ocupa a linha inteira quando fica sozinho nela.
- **Ponto de atividade não feita**, o mesmo do Desempenho (`state: 'partial'`): no Boletim, na tela e no
  papel, no boletim do Conselho e no celular do professor (na nota final da disciplina e em cada
  trimestre). O total do ano com a recuperação completa não leva ponto. A Ficha não mudou.
- **Um a um ↔ Todos:** a outra vista entra na hora e os próprios cartões se movem, de onde estavam os
  anteriores, sem o navegador fotografar a página. A lista entra com os boletins que cabem na tela e
  completa o resto em seguida; as linhas dos alunos fora da vista não são desenhadas. Os cartões
  continuam saindo da pilha um depois do outro, mesmo com "reduzir movimento".

**Contrato alterado:** `council-live-v1`: `card.components[].partial` e `terms[].partial`, opcionais. A
sala (Worker do Portal) é publicada antes do Centro no mesmo deploy; uma sala aberta durante a
publicação deve ser encerrada e aberta de novo.

**Medido** no preview, 374 alunos em "Todas": do clique ao início do movimento, "Todos" de 0,65 s para
0,14 s e "Um a um" de 0,58 s para 0,10 s; com uma turma, de 0,25 s para 0,12 s e de 0,19 s para 0,06 s.

## BN-DEC-103 - Ocorrências do aluno no celular do professor, na votação do Conselho

**Data:** 16/12/2026. **Origem:** pedido do responsável e as respostas dele a duas perguntas.

**Complementa** a BN-DEC-064 (o que o celular mostra do aluno em tela).

**Decisão.**
- **No cartão do celular**, os três números sob a situação passam a ser Faltas, Frequência e
  **Ocorrências**, com a quantidade do aluno: 0 quando não tem, "—" quando não foi possível ler. O
  "Abaixo do mínimo" saiu dali porque o mesmo número já está no título da lista de notas, logo abaixo;
  o cartão não cresceu.
- **Ao tocar**, uma janela com as ocorrências, da mais nova para a mais antiga: tipo, data, dias da
  suspensão e o relato completo (três linhas, inteiro ao tocar).
- **Todos na sala veem**, visita inclusive, e com o relato inteiro (escolha dele, avisado de que a
  entrada é só pelo código e de que o texto pode citar outros alunos).
- A tela da coordenação, a Ficha e o Boletim não mostram ocorrências.

**Leitura.** As ocorrências são as que o Coletor traz do Smecel (`attendance.incident_v2`), com os
mesmos filtros do Portal (attendance 0018): só o que ainda está no Smecel e cujo vínculo com o aluno
continua válido na Conciliação. Operação `incidents` em `POST /api/gradebook/student-records`, com a
permissão da Ficha, lida uma vez por turma durante a votação; se falhar, o cartão vai sem ela. O
celular não consulta o banco. Sem migration.

**Contratos alterados:** `records/student-records-v1` (operação `incidents`) e `council-live-v1`
(`card.incidents`, opcional, entre os extras enviados uma vez a cada celular; num cartão pesado demais
saem primeiro as avaliações e depois os relatos).

## BN-DEC-104 - O diretor entra sem voto e desempata

**Data:** 16/12/2026. **Origem:** pedido do responsável: "o diretor ele não vota, só desempata", com a
chave desligada ao entrar, "para se caso mudar a legislação, só ligar ali".

**Substitui**, da BN-DEC-062/064/065: o diretor votar por padrão; "só desempata o diretor que vota" e
"diretor desmarcado não desempata".

**Decisão.**
- Quem entra como **diretor** chega com a chave **Vota** desligada. A coordenação pode ligá-la na lista
  da sala, antes de iniciar ou durante a votação; ligada, o diretor vota e também desempata. A escolha
  acompanha a pessoa na mesma reunião; a reunião seguinte começa de novo com ela desligada.
- **O desempate é do perfil, não da chave:** com o resultado mostrado em empate, o celular do diretor
  pede o desempate na hora, sem ninguém acionar. Com mais de um diretor na sala, vale o primeiro que
  responder. Quem entrou como diretor por engano deve ser tirado da sala (×).
- Sem voto, o diretor não conta em "X de Y votaram" nem aparece em quem vota. O celular diz "Você só
  desempata" na espera e "Se der empate, o desempate aparece aqui" durante a votação.
- O professor continua votando e a visita continua só assistindo. Sem diretor na sala, o empate segue
  com o voto do Centro, como antes.

Sem mudança na forma do contrato `council-live-v1` e sem migration.

## BN-DEC-105 - Conselho ao vivo: painel da votação, alunos em fotos, um diretor por vez e Zerar escola

**Data:** 16/12/2026. **Origem:** pedidos do responsável ao longo do dia, vistos no preview (PR #1736).

**Substitui:** da BN-DEC-104, "com mais de um diretor na sala, vale o primeiro que responder"; da
BN-DEC-103, os números do cartão do celular (Faltas sai) e "a tela da coordenação não mostra
ocorrências"; da BN-DEC-052/062, os + e − sempre à vista; da BN-DEC-061, "Zerar turma" só aparecer
quando há o que zerar; e a fila do Conselho em linhas.

**Decisão.**
- **Um diretor por vez.** Com um diretor na sala, na espera ou na reunião, quem tenta entrar como
  diretor vê "Fulano já entrou como diretor na reunião." e só entra quando o primeiro sai ou é tirado. A
  mesma pessoa volta por outro aparelho quando o primeiro está sem ligação (bateria, por exemplo).
- **Votação manual só por necessidade.** Com alguém votando pelo celular, os controles de + e − ficam
  escondidos até o botão **Votação manual** (que vira **Ocultar manual**). Sem ninguém que vote pelo
  celular, eles ficam sempre à mostra e o botão fica apagado. Votos por celular e à mão continuam
  valendo juntos. O voto à mão aparece como "Manual" em quem votou, e o − tira o último daquele lado
  (antes, "Desconhecido" com um × em cada um).
- **Zerar escola**, ao lado de Zerar turma: apaga votos, decisões, motivos e reuniões de todas as
  turmas do ano, de uma vez só, depois de digitar **ZERAR ESCOLA**. Outros anos e o aprovado no
  conselho anterior (Cadastros) não mudam. Os dois botões ficam sempre à vista, apagados quando não há
  o que zerar. Depois de zerar, os alunos voltam para "A deliberar".
- **Contagens da escola.** A faixa azul soma todas as turmas: alunos diante do Conselho (os para
  conhecimento incluídos), elegíveis, a deliberar e decididos. Os números da turma ficam no botão dela e
  nos títulos da fila. Com alguma turma sem leitura, a soma não é mostrada.
- **Alunos em fotos.** A fila mostra a foto e o primeiro nome (com a inicial do segundo quando o
  primeiro se repete na turma): apagada até a decisão, acesa com ✓ ou ✕ depois, e "i" em quem é só para
  conhecimento. Ao lado da votação, botões de aluno anterior e próximo.
- **Painel da votação** sob o cartão: abaixo do mínimo, frequência e ocorrências do aluno, com o
  calendário e os relatos iguais aos do celular; o placar numa peça só, na cor do resultado; e quem
  votou. Tudo cabe na tela de um notebook: numa tela baixa o conjunto diminui (até 75%) em vez de rolar.
- **Clicar na nota de um trimestre** abre só aquele trimestre, com a recuperação.
- **No celular:** "Abaixo do mínimo" no lugar de Faltas; o motivo de quem é para conhecimento, numa
  frase; "Aguardando o início da reunião" na espera; som do voto 30% mais alto.
- **Sala de espera desenhada:** cada pessoa entra andando até a cadeira e, enquanto espera, toca numa
  cadeira livre para trocar de lugar. Todas as telas veem.

**Contratos alterados.**
- `council-live-v1`: `card.notice` (opcional); `card.absences` sai; resposta `director-taken`; comando
  `clear-all`; `unknown-drop` leva `choice` no lugar de `n`; `cleared[].classId` aceita nulo; a visão da
  sala no Centro ganha `cleared`, para as outras telas largarem o que foi zerado; rota
  `POST /api/council-live/chair`.
- `council/relational-council-v3`: operação `reset-school`, com a frase de confirmação conferida no
  servidor.

O Worker do Portal (a sala) é publicado antes do Centro e fora de reunião. Sem migration e sem mudança
de cálculo.

## BN-DEC-106 - Cor da linha pelas notas nos trimestres e nas tabelas da janela do aluno

**Data:** 17/12/2026. **Origem:** pedido do responsável, com imagens: a tabela da janela do aluno "com a
cor da situação igual à tabela principal"; nos trimestres, "não segue a cor do resultado do fim do ano",
"alguma nota abaixo do mínimo, a linha fica vermelha, senão fica verde"; nas avaliações, "verde para as
notas acima do mínimo e vermelho para as abaixo"; e carregamentos mais rápidos nessas tabelas.

**Substitui:** da BN-DEC-097, a linha branca de "Em curso" nos trimestres e a cor da linha só no
computador.

**Decisão.**
- **Lista do ano:** não muda, em nenhuma das quatro perspectivas. No Resultado, a linha segue o
  resultado do aluno.
- **Lista de um trimestre** (Resultado, Quantitativo, Qualitativo e Avaliações): vermelha com alguma nota
  abaixo do mínimo, ou N/C; senão verde. Na Recuperação, amarela com alguma ainda por lançar e nenhuma
  perdida. Sem nada que a tela mostre como nota, branca; o trimestre já montado e ainda sem lançamento
  mostra 0,0 em vermelho, como antes, e a linha acompanha. Quem a matrícula decide (transferido,
  desistente, assistido, falecido, especial) continua na cor da situação. No celular, o anel da foto
  segue a mesma cor.
- **Janela do aluno, por disciplina:** verde se passou direto; verde-azulado se passou na recuperação;
  amarelo com recuperação por lançar; vermelho se perdeu. A linha da Recuperação tem a cor da mesma
  disciplina nas Notas.
- **Avaliações de um trimestre:** verde no mínimo ou acima, vermelho abaixo e em "Tirou zero", amarelo
  em "Não fez", branco sem nota. O mínimo é o da BN-DEC-101; no aluno especial, sempre verde, também o
  zero (BN-DEC-095).
- **No celular**, a linha tem a mesma cor, na lista (do ano e dos trimestres) e na janela do aluno
  (pedido seguinte dele, no mesmo dia), e a situação embaixo do nome é só o texto, como no computador
  (escolha dele). A altura da linha e o anel da foto ao arrastar continuam.

**Código.** As cores e a linha (`.performance-line`) são uma peça só para a lista e para a janela. As
tabelas da janela deixam de usar a tabela do React Aria e passam a ser nativas, com o teclado e os botões
da lista, e cada nota ocupa menos elementos na página. Medido num notebook comum, do dado recebido à
tela: a janela do aluno abre cerca de 30% mais rápido e a de uma disciplina, cerca de 15%.

**Contrato:** nenhum alterado. Só tela, sem migration e sem mudança de cálculo.

## BN-DEC-107 - "Toda escola" lê as turmas quando é aberta

**Data:** 17/12/2026. **Origem:** pedido do responsável para atacar os gargalos medidos no site real.

**Substitui:** a leitura antecipada da situação de todas as turmas sempre que o Desempenho fica com
"Ano" aberto (commit `7760f6af`, 13/12/2026, sem decisão própria).

**Decisão.**
- O Resumo do ano de "Toda escola" lê as turmas quando é aberto, cinco por vez, com a linha de
  progresso que já tinha. Turma já lida na página (pelo próprio resumo ou pelo Boletim e ficha)
  aparece na hora.
- **Motivo, medido em produção em 17/12/2026:** cada abertura do Desempenho com "Ano" pedia a situação
  das 17 turmas, de 0,5 a 1 s cada no servidor, mesmo sem ninguém abrir "Toda escola". Eram leituras
  disputando o banco com o que a pessoa estava vendo.

**Contrato:** nenhum alterado. Sem migration.

## BN-DEC-108 - "Reprovado por falta" vale até o Conselho mudar, e ocorrências que não se sabem são "—"

**Data:** 17/12/2026. **Origem:** respostas do responsável às decisões levantadas na PR #1740
("1 sim", "3 sim", "4 sim").

**Substitui em parte:** a regra de que toda decisão gravada do Conselho só vale enquanto as notas mandam
o aluno ao Conselho (BN-DEC-099/100), apenas para o código 3. A BN-DEC-103 muda só no "0" do cartão.

**Decisão.**
- **Reprovado por falta (código 3):** vale até o Conselho mudá-lo, quaisquer que sejam as notas, porque
  falta não muda com uma nota que chega depois. Não vale para quem tem o ano dado pela situação de
  matrícula (especial, assistido, desistente, transferido, falecido). Aprovado e reprovado pelo
  Conselho (1 e 2) continuam como antes: deixam de contar quando as notas tiram o aluno do Conselho.
- No Conselho, o aluno com falta em vigor continua entre os que ele delibera, mesmo aprovado pelas
  notas ou já reprovado por elas, para que o Conselho possa mudar a decisão. Para esse aluno o
  Conselho mantém a falta ou a retira; voto não é aceito, porque não valeria. Desempenho, Ficha,
  Boletim, Conselho e Portal leem a mesma regra, no núcleo (`effectiveCouncilDecisionV1`).
- **Ocorrências no cartão do celular e da coordenação:** "—" para o aluno cujas ocorrências não se
  pode saber. É o aluno sem ligação válida com o registro do Smecel na Conciliação, ou com ligação em
  revisão, ou com uma ocorrência cuja ligação deixou de valer. "0" fica só para quem está ligado e não
  tem ocorrência.
- **Limite:** a ocorrência que o coletor não prendeu a ninguém não conta para nenhum aluno. Quase
  sempre é de alguém fora da Relação, e o coletor não guarda a turma do Centro dela, então não há como
  saber de qual aluno é quando o nome não casou. Fica pendente na Conciliação.
- **Identidade do Centro na aba (PR #1740):** continua guardada só na aba, sem passar ao navegador.

**Em produção, em 17/12/2026:** nenhuma decisão 3 registrada em 2026, e os 383 alunos ligados, sem
ocorrência escondida. Nada do que aparece hoje muda.

**Contratos alterados:** `records/student-records-v1` (operação `incidents`): o pedido aceita
`unlinked: true`, e só então a resposta traz `unlinked`, a lista dos alunos da turma cujas ocorrências
não se sabem. Página aberta antes da publicação não pede e continua como estava. Sem migration.

## BN-DEC-109 - Recuperação em andamento no Desempenho, Conselho com a sala, selos no Boletim e trocas mais leves

**Data:** 18/12/2026. **Origem:** pedidos do responsável na sessão de 18/12/2026, conferidos no preview.

**Decisão.**
- **Total do ano com recuperação em andamento:** enquanto falta alguma recuperação e já há pelo menos
  uma lançada, o quadrinho do ano mostra o total como está (trimestres que valem mais as
  recuperações lançadas), na cor do mínimo, com o relógio ao lado. Recuperação ainda sem nota mostra
  só o relógio. Contagens ("Situação por componente", "Abaixo do limite", Panorama) seguem tratando
  esse total como pendente. A soma vem do núcleo (`provisionalTotalMilli` de
  `resolveSimplifiedComponentRecoveryV1`); o servidor só compara com o mínimo e a tela não calcula.
- **Janela da disciplina:** os trimestres em linha do tempo, sem contorno; o trimestre que a turma
  ainda não lançou fica apagado; a recuperação (trimestres e total) vem embaixo, quando todos os
  trimestres estão lançados. Clicar no nome ou no Total abre a janela no topo; clicar numa nota de
  trimestre vai até ele.
- **Conselho anterior o ano todo:** a bolinha amarela aparece em todas as tabelas do Desempenho e o
  selo na janela do aluno, desde a marcação em Cadastros, mesmo sem resultado. A aba Cadastros mostra
  quantos alunos ativos ainda estão sem essa marcação.
- **Desempenho:** destaque em cruz sob o mouse; clique no número, na foto, no nome ou na situação abre
  o aluno; foto ampliável na janela do aluno (a mesma peça do Conselho); "Notas" antes de "Visão
  geral"; "Notas", "Regular" e "Resultado" em azul; "Regular/Recuperação" no alto do painel; gráficos
  recolhidos ao lado das abas ou, com o painel, abaixo dele, abrindo com um clique em qualquer ponto;
  filtros rápidos escondidos na Recuperação (lá a turma aparece inteira).
- **Trocas mais leves (medido no preview):** a troca de turma, período, modo e lente e a chegada da
  leitura são transições do React; o carregamento apaga blocos inteiros (atributo `data-reading`) em
  vez de cada nota; os botões das células têm estilo próprio, sem a classe de botão do HeroUI. O
  recálculo de estilo e layout por troca caiu de 267–505 ms para 116–249 ms. O painel da direita
  guarda o arranjo enquanto o Desempenho está escondido atrás de outra área.
- **Conselho:** a tela sem turma mostra a sala da votação com professores sentados e a projeção
  passando slides (também nos celulares e na tela cheia); turmas, totais e controles aparecem só
  depois de "Iniciar votação" ou do olho de consulta, e o olho os esconde de novo. "Zerar escola" só
  fica ativo com algo registrado em alguma turma, inclusive nas que não vêm inteiras.
- **Boletim e ficha:** a quantidade de selos brilhantes abaixo da turma, a mesma contagem do Painel
  do Aluno (sem conta, ou com zero, a linha fica em branco e guarda o lugar); juntar e espalhar os
  boletins segue o movimento de uma pilha.
- **Centro:** em telas de 1024 a 1599 px a base do Centro é 90 %; a moeda da escola substitui a rodinha
  nos carregamentos; Cadastros vem antes de Conselho.

**Contratos alterados (BN-DEC-051):**
- `performance/relational-performance-v2`: `provisional` e `previousCouncil` no pedido da matriz e do
  aluno (a célula ganha `provisional`, o aluno `previousCouncil`); `wholeYear` no pedido da célula (a
  resposta traz `recoveryTotal` e `classGraded` por trimestre). Saem `showRecovery` e `hasGrades`
  (opcionais, sem leitor). Sem o pedido, a resposta é a de antes: página aberta antes da publicação
  continua funcionando; a conferência da resposta recusa total provisório ou marca do Conselho
  anterior que não foram pedidos.
- `council/relational-council-v3`: `recorded` no pedido das turmas; a resposta diz, por turma lida, se
  o Conselho registrou algo nela (`relationalCouncilRecordedV3`, a regra que antes só existia na tela).
- Novo `student-portal-contracts/report-card-seals-v1` e capacidade `reportCardSeals` do Portal (só
  leitura; conta e guarda pela mesma rotina do job que mantém as contagens do Painel do Aluno), pela
  rota `/api/gradebook/report-card-seals`, para quem pode ler a Ficha (limite de leitura do Painel).
- Motor simplificado: o resultado da recuperação da disciplina ganha `provisionalTotalMilli` (o total
  como está enquanto falta alguma recuperação e há pelo menos uma lançada; nulo nos outros casos).

**Limite:** a contagem dos selos depende do Portal publicado com a capacidade nova; antes disso o
boletim não mostra o número. Sem migration.

## BN-DEC-110 - Conselho: sala aberta no clique, faixa de início e frequência antecipada; Desempenho aponta a recuperação

**Data:** 18/12/2026. **Origem:** pedidos do responsável na sessão de 18/12/2026, conferidos no
preview (notebook de 15", tela grande e celular); o tempo de abrir a sala foi medido em produção, só
com leitura.

**Decisão.**
- **Iniciar votação:** a tela do QR abre no próprio clique, com o lugar do QR reservado até a sala
  responder (antes ficava cerca de 1,25 s na tela anterior). **Cancelar** na sala de espera volta à
  primeira tela, com as turmas escondidas e o olho desligado.
- **Faixa de início:** na tela sem turma, "Iniciar votação" e o olho ficam numa faixa dourada (a luz
  das luminárias e a maçaneta), escrita em azul-marinho, pendurada nos fios das luminárias no alto da
  parede e balançando de leve; o relógio desce para baixo dela só nessa tela (os celulares e a tela
  do QR mantêm o desenho). A sala ocupa a página até o rodapé.
- **Sala real:** com a votação aberta e nenhuma turma escolhida, a sala mostra quem entrou, cada um
  com o primeiro nome.
- **Frequência no celular:** a Ficha (número, frequência e ocorrências) de todas as turmas é lida
  desde a abertura da sala, uma turma por vez, na fila das fichas do Centro. As avaliações por
  trimestre continuam lidas só da turma em tela: o responsável preferiu não antecipá-las.
- **Abertura da sala:** conferir e criar a sala viram um pedido só, e o código da próxima reunião é
  escolhido e acessado antes. O primeiro acesso a um nome novo de Durable Object custava cerca de
  0,5 s (medido em produção). Estimativa: de cerca de 1,1 s para cerca de 0,4 s, a medir depois de
  publicado.
- **Som do voto:** mais 30% (+2,4 dB, -9,3 LUFS), com limitador e pico em -1 dBFS; o volume está no
  arquivo, e o celular toca sem ganho.
- **Notas coloridas:** no detalhe da disciplina (Centro e celular), cada nota de avaliação tem a cor
  da barra: vermelho abaixo do mínimo, verde escuro acima (o verde da barra, como texto, tem contraste
  de 2,2:1).
- **Desempenho:** no modo Recuperação, clicar numa nota de recuperação da matriz abre a disciplina
  rolada até a Recuperação, com a linha contornando a tabela dela.
- O aviso de dados desatualizados do Conselho saiu da grade da página: antes ele criava 14 px de
  rolagem.

**Substitui:** da BN-DEC-109, o lugar de "Iniciar votação" sob a sala desenhada; da BN-DEC-105, o
volume do som do voto (agora 30% acima dele).

**Contratos alterados (BN-DEC-051):** nenhum compartilhado. Interno ao objeto da sala: `create`
devolve também a sala viva do mesmo dono (o Centro de antes continua funcionando durante a
publicação, que leva o Worker do Portal antes do Centro); novos `next` e `warm` no objeto. Sem
migration.

## BN-DEC-111 - Conselho: a sala desenhada inteira, placas, resultado com som e confete, pilha de quatro; Desempenho mais limpo

**Data:** 18/12/2026. **Origem:** pedidos do responsável na sessão de 18/12/2026 (PR #1747),
conferidos por ele ao vivo no preview do Edge, no notebook, em tela grande e no celular.

**Decisão.**
- **Sala desenhada:** em tela larga, a sala continua pelos lados como um ambiente só (mais
  luminárias com bandeirinhas, estantes, mural, armários, segunda porta, janelas para o pátio com céu,
  morros, cerca e árvores, cantinhos de leitura, cavaletes, bolas e vasos); no celular em pé nada muda.
  Nuvens e árvores param com "reduzir movimento".
- **Placas:** "Abrir votação" (antes "Iniciar votação") e "Ver alunos" (antes o olho sozinho) são
  placas desenhadas, penduradas no alto da sala: a primeira azul-marinho com moldura dourada e luzes,
  a segunda creme. Na tela do QR, "Iniciar com os presentes" é a placa grande e, embaixo, lado a lado,
  "Sair da tela cheia" e "Cancelar". Sem turma escolhida, uma lousa com seta diz "Escolha uma turma
  para abrir a pauta" (não é botão).
- **QR:** no meio da altura da tela, com a linha azul das tabelas correndo sempre em volta.
- **Resultado:** os botões Aprovar e Reprovar mantêm o som de sempre. Quando a coordenadora mostra o
  resultado, o celular toca sozinho o piano elétrico escolhido pelo responsável ("Sons do Conselho":
  acorde aberto para aprovado, duas notas descendo para reprovado), uma vez, por volta de -15 LUFS; e o
  cartão aprovado solta confete (no Centro e no celular).
- **Cartão:** amarelo-claro antes da decisão (também os de trás). A pilha mostra até quatro cartões
  atrás (dois de cada lado; um lado completa o outro), cada um na cor do próprio aluno, iguais no
  Centro e no celular. A troca de turma cai e chega com movimento de queda e encaixe.
- **Botões:** "Reprovar por falta" e "Reprovar por não comparecimento à prova" (só o texto do botão;
  a situação gravada não muda). O "Aprovar" do celular tem letra e joinha brancos sobre um verde um
  pouco mais escuro. A explicação de "Para conhecimento" tem letra maior. As linhas entre os
  trimestres do boletim ficaram mais finas e suaves. O selo "Ao vivo" fica vermelho, no canto superior
  esquerdo da página (no celular, acima do cartão).
- **Encerramento:** "Conselho encerrado" mostra a reunião como no celular (selo, data, hora,
  participantes e os decididos em dois grupos, Aprovados e Reprovados, em fotos pequenas com V ou X) e,
  embaixo, o resultado do ano de **toda a escola**, sem barra de rolagem. O celular mostra os mesmos
  dois grupos. O cartão do resultado do ano não vai ao celular (o responsável preferiu não).
- **Resumo do ano:** as porcentagens dos grupos com uma casa decimal, como a aprovação.
- **Leveza:** das 64 árvores do pátio, só as 18 que as janelas mostram são desenhadas (a tela do QR
  cai de 1.703 para 1.381 peças, abertura cerca de 25% mais leve no preview), e no celular em pé os
  lados da sala não são desenhados nem animados.
- **Sonar:** os 29 apontamentos antigos da `main` (comentário do responsável na PR) e os 16 desta PR
  resolvidos sem mudar comportamento: grupos, acesso, reconciliação e a página do Desempenho divididos
  em funções com nome, e correções pequenas.
- **Desempenho, detalhe do aluno:** linha do tempo com ponto pequeno e título em etiqueta colorida;
  a nota do trimestre num quadro próprio ao lado das avaliações; as etiquetas do resultado ao lado do
  nome; "Ver ano completo" no topo, ao lado de "Voltar". Na lista de turmas, o contorno azul das notas
  ao passar o mouse e "Toda escola" com contorno fixo. A troca de turma esmaece a tabela pela metade,
  sem o branco.

**Substitui:** da BN-DEC-110, a faixa dourada de início e o volume do voto como som do resultado; da
BN-DEC-105, o cartão branco antes da decisão e a pilha de um cartão de cada lado; da BN-DEC-109, o
corpo da tabela quase sumindo na troca do Desempenho.

**Contratos alterados (BN-DEC-051):** `shared/gradebook-contracts/council/council-live-v1.ts`, o
cartão mostrado ganha `pile` opcional (`before`/`after`, até quatro no total, cada um aprovado,
reprovado ou sem decisão), para o celular desenhar a mesma pilha do Centro. O cartão é estrito: uma
página aberta antes da publicação (Centro ou celular) não lê um cartão com `pile` até ser recarregada,
por isso a publicação é feita fora de reunião. Sem migration.

## BN-DEC-112 - Reprovado por N/C sai no Portal com trimestre em branco; U vazia é vazia

**Data:** 19/12/2026. **Origem:** conferência do Banco 2026 com as 18 planilhas dos professores e
simulação do Portal pedidas pelo responsável, que mandou corrigir os dois pontos abaixo (#1755).

**Achados (19/12/2026, produção).** O Banco é igual às planilhas: AM, recuperações (N/C e R/R), U,
notas e máximos, menos as linhas "FOI PARA", que a importação descarta de propósito. Os resultados por
disciplina conferem com a coluna RESULTADO da aba VG. Simulando o Portal com o próprio leitor, sobre as
edições preparadas (iguais às de produção por impressão digital), 347 dos 352 alunos recebem o
resultado final; ficam de fora 5 com trimestres em branco (AM zero fica em branco pela BN-DEC-031).
Quatro são do regimento e já leem "Reprovado pelo regimento" pela chave "Antes da recuperação"; um,
reprovado por N/C, leria "Em recuperação final".

**Decisão.**
- **Portal:** um N/C reprova na hora (BN-DEC-099, item 3), e nenhum trimestre em branco muda isso. O
  aluno reprovado por N/C recebe o resultado final, e cada disciplina com N/C o seu, sem os três AM na
  planilha. O regimento e as demais situações continuam pedindo os três AM (e o total que bate, onde
  há total). Com a regra nova, 348 dos 352 alunos recebem o resultado; os resultados não mudam.
- **Importação:** a fórmula que salva texto vazio (a U da aba REC de quem não fez recuperação) é
  resultado vazio, como o snapshot já a lia, e não "fórmula sem resultado salvo". Antes, a U vazia
  seguia como ilegível e o Banco mantinha o valor anterior: uma recuperação apagada deixaria a U antiga
  como total do ano e tiraria a autorização do aluno, sem aviso. Nas planilhas reais, as 4.572 células
  ilegíveis (todas U vazias) passam a 0; o Banco já não tinha U antiga, então nada muda nele.

**Substitui:** da BN-DEC-099, "toda reprovação calculada é liberada com os totais da planilha
presentes", para a reprovação por N/C.

**Contratos alterados (BN-DEC-051):** nenhum. A observação de resultado usa a classificação `empty`,
que o contrato já tinha. Sem migration.


## BN-DEC-113 - Conselho: a lista de turmas lê a escola de uma vez

**Data:** 19/12/2026. **Origem:** lentidão do Conselho no dia (a rede da Cloudflare em São Paulo
ficou lenta e a primeira abertura levou 3 min 10 s); estudo pedido pelo responsável e "Pode fazer"
para a opção 1.

**Achado.** Conferido nas decisões: a lista mostrar só turmas com alunos para o Conselho, com a
contagem no botão (23/11), o resultado da escola toda (BN-DEC-111), a releitura só quando o carimbo
muda (BN-DEC-076) e as turmas inteiras num pedido (BN-DEC-077) são do responsável. Ler turma a turma
não foi: a BN-DEC-076 deixou "a primeira leitura da lista" fora. Eram 2 + 7 consultas por turma,
uma depois da outra (107 em 2026), e cada abertura trazia do banco ~11 MB, metade disso o fechamento
(AM, REC, U) repetido em cada linha de nota.

**Decisão.**
- A lista de turmas (`classes`) lê o ano inteiro numa transação de 9 consultas, qualquer que seja o
  número de turmas: turmas com a sessão, o ano, alunos, disciplinas, notas, fechamentos e o que o
  Conselho registrou. Cada turma é respondida dessas linhas pelo mesmo cálculo da leitura da turma
  sozinha (`readRelationalPerformanceYearV2`, as mesmas consultas sem o filtro da turma).
- Em toda leitura do Desempenho (turma, aluno, célula, painéis, Ficha) o fechamento vem numa consulta
  própria, uma linha por aluno e disciplina, e não mais junto de cada nota; as notas são ordenadas
  ao agrupar, não no banco (para a escola toda o banco ordenava em disco). Uma leitura de turma
  passa de 6 para 7 consultas, com cerca de metade dos dados.
- Uma leitura do ano que falha deixa todas as turmas da lista sem contagem (antes, as turmas depois
  da que falhou); a lista continua na tela e cada turma é lida ao ser escolhida.

**Medido no banco de produção (2026):** notas da escola numa consulta 134 ms, fechamentos 2 ms; antes,
15 × 54–70 ms. Resultado idêntico ao de antes conferido em produção turma a turma (Conselho e
Desempenho, 2025 e 2026) depois da publicação.

**Contratos alterados (BN-DEC-051):** nenhum. Sem migration.

## BN-DEC-114 - N/C com recuperação ainda por vir mostra o relógio; matriz do Desempenho mais leve

**Data:** 19/12/2026. **Origem:** pedido do responsável, com prints do celular: "quando o NC vem da
planilha, se eu coloco só no espaço de uma nota de recuperação, na tabela de desempenho fica como se
tivesse colocado em tudo [...] Faz igual a nota: coloca um relógio do lado", e o relato de travadas
ao abrir o detalhe de uma nota.

**Decisão.**
- **N/C com relógio:** o total do ano de uma disciplina reprovada por N/C, que ainda tem recuperação
  de outro trimestre por lançar (aplicável e em branco, ou "R/R" digitado), aparece como "N/C" com o
  relógio ao lado, como o total parcial de uma nota. Sem recuperação por vir, só "N/C". O resultado
  não muda: o N/C continua reprovando na hora (BN-DEC-099). A regra "recuperação ainda por vir" é a
  do núcleo (`recoveryToComeV1`), a mesma que o cálculo já usava.
- **Matriz mais leve:** a largura das colunas de nota deixou de vir de uma consulta de contêiner
  (`container-type` e `cqi`) e passou a ser calculada pela própria tabela quando a largura muda
  (`--performance-mark` e `data-wide`). As pílulas de nota ocupam a própria célula. Recalcular o
  layout da página com a matriz caiu de 65 ms para 4–6 ms num computador (medido no preview, celular
  e computador), com as mesmas larguras.
- **Foto ampliada:** abre já no formato 3×4; a miniatura aparece no alto do mesmo quadro até a foto
  chegar, e a janela não cresce.

**Contratos alterados (BN-DEC-051):** `relational-performance-v2` — `noShowPending` (opcional) nos
pedidos `matrix`, `student-detail` e `cell-detail` e na célula; só vem para quem pede (uma página
aberta antes da publicação não pede e continua funcionando). Sem migration.

## BN-DEC-115 - Desempenho: o painel do aluno abre sem redesenhar a página

**Data:** 19/12/2026. **Origem:** travadas relatadas pelo responsável ao tocar numa nota e abrir o
detalhe, e "procure no centro inteiro gargalos relacionados ao problema do travamento".

**Medido (preview com registrador de renders do React, temporário; produção com tarefas longas).**
Abrir o detalhe de uma nota mudava o estado do painel de 3 a 4 vezes (abrir, ler, terminar) e cada
mudança redesenhava a página inteira: as 33 abas, a barra de controle e as partes que dependem do
estado. A janela do React Aria, usada pelo painel do HeroUI, mede a altura da página a cada render
dela (`getBoundingClientRect` e `scrollHeight` em `ModalOverlay`), forçando o layout no meio do
desenho; ela era redesenhada a cada passo da leitura.

**Decisão.**
- O conteúdo do Desempenho (`PerformanceWorkspaceV2`) é memorizado sobre a leitura da página sem o
  detalhe (`PerformancePageReadV2`, só os campos que ele usa): abrir, ler e fechar o detalhe não o
  redesenham.
- A janela do painel é desenhada ao abrir e ao fechar; o que está dentro dela acompanha a leitura
  por contexto (`DetailViewContextV2`). Medido no preview: de 3 para 1 render da janela por
  abertura.
- A largura das pílulas de nota volta à regra original (`--performance-mark`), agora um número
  calculado pela tabela (BN-DEC-114): tão barata quanto a porcentagem e com o visual de antes.

**Varredura do Centro (layout ao mudar a largura, celular):** Desempenho 65 → 4–6 ms (BN-DEC-114);
Boletim e ficha 17 ms, por consultas de contêiner da página, que só pesam quando a largura muda
(no celular, quase nunca); as demais áreas de 2,5 a 5 ms. O preview relê tudo a cada ação (o banco
local não tem carimbo de mudanças): redesenhos da lista do Boletim e da matriz que aparecem só lá
não acontecem na produção.

**Contratos alterados (BN-DEC-051):** nenhum. Sem migration.

## BN-DEC-116 - Conselho ao vivo: ligação morta percebida e aviso de voto que não chegou a tempo

**Data:** 20/12/2026. **Origem:** pergunta do responsável sobre o professor que fica sem rede e a
rede volta durante a votação; ele aprovou as duas correções propostas ("Sim os 2").

**Medido antes (teste com a sala de verdade e um celular simulado).** Voto sem rede nunca vai para
outro aluno nem conta duas vezes, mas: com o resultado mostrado ou outro aluno na tela antes de a
rede voltar, o voto ficava de fora sem aviso; e com Wi-Fi conectado sem internet o celular não
percebia a queda (sem "Reconectando"), ficava no aluno anterior depois de a internet voltar e o
voto tocado ali era recusado em silêncio. O celular mandava 'ping' a cada 25 s, a sala respondia
'pong' sem acordar, mas a resposta não era conferida.

**Decisão.**
- A linha ao vivo (`connectLiveV1`, celulares e tela do Centro) manda 'ping' a cada 10 s e dá a
  ligação por caída quando a sala não responde em 10 s: mostra "Reconectando", pergunta por
  requisição e reabre a ligação. Uma ligação muda é percebida em até 20 s; uma lenta (resposta em
  alguns segundos) não pisca "Reconectando".
- O celular mostra "Seu voto em ‹primeiro nome› não chegou a tempo" por 6 s, no lugar do aviso de
  reconexão, só quando é certo que o voto ficou de fora (pedido do responsável: nada de aviso à
  toa): com o aluno ainda na tela, a sala confirma que não tem voto deste celular nele; com outro
  aluno na tela, só se o celular estava sem nenhuma rede em todas as tentativas. Um voto que a sala
  já tinha contado pela linha, com a resposta atrasada e o resultado mostrado em seguida, não avisa
  nada. O desempate do diretor não avisa. A regra da sala não muda: só conta o voto no aluno em
  tela antes do resultado.
- Limite conhecido: com outro aluno na tela e rede presente, um voto que talvez não tenha chegado
  não é avisado (a sala não é perguntada sobre um aluno que já saiu); preferiu-se não avisar a
  avisar errado.

**Contratos alterados (BN-DEC-051):** nenhum. Sem migration.

## BN-DEC-117 - Conselho ao vivo: correções da rodada de auditorias de 20/12/2026

**Data:** 20/12/2026. **Origem:** pedido do responsável depois da BN-DEC-116 ("faz uma nova rodada
de auditorias pra saber se não tem mais erro"). Quatro auditorias independentes (celular, sala,
Centro e segurança); cada achado conferido no código e corrigido só com teste que falha antes.

**Corrigido.**
- Celular: um voto sem rede, à espera de nova tentativa, podia sair com a escolha do aluno seguinte
  para o aluno anterior, se a coordenação voltasse a ele; agora a tentativa para quando o aluno muda.
- Celular: a troca de voto recusada porque o resultado saiu antes avisa "não chegou a tempo" (a sala
  ficou com o voto de antes).
- Linha ao vivo: a resposta atrasada de uma pergunta feita sem internet não deixa mais
  "Reconectando" preso depois de a ligação voltar; a linha substituída por outra aba continua
  perguntando por requisição; uma rede que aceita e derruba a ligação não reconecta mais a cada
  segundo.
- Sala: "Mostrar resultado" diz de qual aluno é (turma e aluno, opcionais para telas antigas) e é
  recusado se outra tela já mostrou outro; o mesmo voto repetido não grava nem envia nada de novo;
  quem fechou a ligação, ou parou de perguntar há 40 s, não conta como presente; nomes com
  caracteres invisíveis ou que invertem o texto são recusados.
- Centro: um resultado apagado (Limpar votação, Zerar) não volta ao Conselho por uma tentativa de
  gravação de uma página deixada; "Reprovar por falta" não é trocado pelos votos ao sair do aluno e
  voltar antes de a gravação terminar; a gravação no Conselho desiste em 20 s e tenta de novo, sem
  travar as seguintes; "A sala não respondeu" some quando a sala volta a falar.

**Contratos alterados (BN-DEC-051):** o comando `reveal` aceita `classId` e `studentId`
opcionais (a tela antiga continua aceita). Sem migration.

**Fica para decisão do responsável:** a mesma pessoa em dois lugares conta dois votos; a tomada do
lugar do diretor por quem digita o mesmo nome; entrada sem aprovação da coordenação; resposta de
entrada perdida que deixa um lugar a mais; duas telas do Centro gravando ao mesmo tempo.

## BN-DEC-118 - Conselho ao vivo: resultado conferido com a sala, entrada sem lugar a mais, diretor pela coordenação

**Data:** 20/12/2026. **Origem:** decisões do responsável sobre a lista da BN-DEC-117 ("Corrija 1
2 4 5 com suas sugestões. Com foco na 5. Não aceito erros.").

**Decisão.**
- **Duas telas do Centro (5).** Toda tela aberta continua gravando o resultado que a sala mostra
  (deixar uma tela só gravar foi testado e descartado na revisão: se ela caísse na hora errada, um
  resultado mostrado ficaria sem gravar). O que mudou é que o Conselho só aceita o que a sala
  confirma. A gravação de um resultado da sala leva o código da reunião (`vote.live`), e o
  servidor, segurando a vez do ano, pergunta à sala se ela ainda tem exatamente aquele resultado.
  Também recusa se o aluno já tiver um motivo (falta, N/C). Contagens que vieram do próprio
  Conselho (aluno mostrado de novo) não contam como confirmação; um desempate dado sobre elas, sim. A
  recusa é silenciosa (`superseded`): nada a gravar, nenhum aviso. A sala em andamento já é limpa
  pela tela antes do Conselho, como antes. Apagar no Conselho (motivo retirado, Zerar turma, Zerar
  escola) também avisa, antes de apagar, as reuniões encerradas ainda guardadas (a da escola e as
  anteriores, numa lista mantida pelo ponteiro da escola), que esquecem os números dos resultados.
  Uma reunião encerrada guarda só esses números até ser apagada (1 h), para as gravações ainda a
  caminho. Assim um resultado atrasado, de qualquer tela, nunca volta por cima de uma limpeza nem de
  uma falta, e um resultado novo dado depois de "Limpar votação" fica. Uma cópia igual vinda da
  outra tela apenas regrava o mesmo resultado. Uma gravação que não consegue perguntar à sala é
  tentada de novo sem segurar as outras; na terceira falha seguida a tela diz que o Conselho está
  indisponível, e o aviso some quando uma passa.
- **Lugar a mais (4).** A entrada leva uma marca do celular (`join.key`, guardada no aparelho por
  reunião, sem o nome, até entrar): tentada de novo em até 10 minutos depois de a resposta se perder,
  inclusive lendo o QR de novo, a sala devolve o lugar que fez.
- **Diretor (2).** Enquanto houver um lugar de diretor na sala, ninguém mais entra como diretor,
  nem com o mesmo nome. A coordenação tira o lugar antigo e o diretor entra de novo, com o lugar e os
  votos de volta. Só quem digita o mesmo primeiro nome do diretor lê que deve pedir isso à
  coordenação.
- **Nomes repetidos (1).** Na lista de quem está na sala, quem tem o mesmo nome de outra pessoa
  (sem contar acento, maiúscula e espaços) aparece com um aviso, e o botão "na sala" também. A
  coordenação confere e tira o lugar a mais.

**Dependência nova:** retirar motivo e Zerar turma/escola perguntam à sala (prazo de 3 s); sem
resposta, a operação não é feita e pode ser repetida.

**Limites conhecidos:** uma tela do Centro aberta antes desta versão grava sem perguntar à sala
(recarregar as telas antes da próxima reunião); um computador suspenso por mais de uma hora no meio
da reunião perde o que não chegou a gravar (o Centro pergunta antes de fechar com gravação
pendente); um computador que ficou sem rede com um resultado por gravar, enquanto a reunião foi
encerrada, outra foi aberta e o mesmo aluno decidido de novo sem "Limpar votação", ainda pode
regravar o resultado velho se voltar em menos de meia hora (fazer o aluno passar outra vez pela
sala na nova reunião, depois de limpar, resolve; avisar todas as reuniões a cada gravação foi
testado e descartado: tornava toda gravação dependente delas); "Zerar escola" numa sala que mostrou
alunos de dois anos apaga dela os resultados do outro ano ainda por gravar (só aconteceu com dados
de teste); quem perde a resposta da entrada e muda o nome antes de tentar de novo deixa um lugar a
mais, que a coordenação tira.

**Contratos alterados (BN-DEC-051):** `vote` do Conselho aceita `live`; a resposta do Conselho
ganhou o estado `superseded`; `join` aceita `key`; o ponteiro da escola informa as reuniões recentes
(`recent`); a sala ganhou `/recorded` e `/forget` (só a coordenação). Tudo opcional: tela e celular
antigos continuam aceitos. O Worker do Portal (onde fica a sala) não pode voltar sozinho para uma
versão anterior a esta com o Centro novo publicado. Sem migration.

## BN-DEC-119 - Conselho ao vivo: celular sem aviso de voto; gravação que termina mesmo sem o navegador

**Data:** 20/12/2026. **Origem:** pedido do responsável na véspera do Conselho: "retire o aviso do
celular do professor de que o voto não foi, não quero correr o risco do aviso aparecer por pouca
coisa. Saberemos se o voto não foi pelo painel do coordenador."

**Decisão.**
- O celular não mostra mais "Seu voto em ‹nome› não chegou a tempo" (substitui essa parte da
  BN-DEC-116 e o item correspondente da BN-DEC-117). Um voto que não chegou antes do resultado ou de
  outro aluno continua sem contar, sem ir para outro aluno e sem contar duas vezes; quem não votou
  aparece no PC, na lista de quem votou. O aviso "Reconectando" e a percepção de ligação morta
  ficam como estão.
- Toda requisição do Banco de Notas no Centro (`/api/gradebook/*`) termina o que começou mesmo se o
  navegador desistir da resposta (PC sem rede, página fechada, tentativa que desiste em 20 s). Sem
  isso a transação largada no meio segurava a vez do ano até o banco derrubá-la (30 s), com as
  outras gravações do Conselho esperando. Visto nos registros do banco de 19/12/2026: duas
  transações derrubadas por ociosidade e três consultas canceladas ainda na preparação, todas
  vindas do Centro e do Portal.

**Não conferido em produção:** a proteção depende de a Cloudflare manter a função viva depois de o
navegador desconectar (`waitUntil`); não há como simular a queda sem gravar em dados reais.

**Contratos alterados (BN-DEC-051):** nenhum. Sem migration.

## BN-DEC-120 - Conselho ao vivo: revisão da véspera (sala que não se encerra no meio, entrada, gravação)

**Data:** 20/12/2026. **Origem:** pedido do responsável na véspera do Conselho ("revisão geral e
cirúrgica; tudo precisa correr perfeitamente; corrija quantas vezes precisar"). Três revisões
independentes (sala, Centro e celular), cada achado conferido no código e corrigido com teste que
falha antes.

**Corrigido.**
- **Sala que se encerrava sozinha no meio da reunião.** A sala vivia 8 h contadas de "Abrir
  votação": um Conselho de dia inteiro, ou uma sala aberta na véspera e reencontrada de manhã, era
  encerrado no meio de um aluno. Agora vive 16 h, contadas de novo ao iniciar a reunião e a cada
  aluno mostrado (no máximo uma vez por hora). O lugar do celular dura o mesmo. Substitui o limite de
  8 h da BN-DEC-062.
- **Entrada.** O limite de entradas por endereço passou de 60 para 300 por minuto: a sala dos
  professores inteira lê o QR ao mesmo tempo atrás do mesmo IP, e cada toque em "Entrar" conta.
- **Resultado descartado em silêncio.** Um "não compareceu" gravado antes de a nota da recuperação
  chegar (e por isso já sem efeito) fazia o Conselho descartar, sem aviso, o resultado da votação
  desse aluno. O Conselho agora confere o motivo em vigor, e o resultado substitui o registro
  antigo. "Reprovar por falta" em vigor continua sem ser trocado pelos votos (BN-DEC-118).
- **"Tentar novamente" sem rede.** Reler a turma que já está na tela não a tira mais dela quando a
  leitura falha de novo.
- **Zerar escola** desiste em 20 s como as outras gravações, em vez de segurar a fila.
- **Próximo e Anterior em seguida.** Voltar ao aluno antes de a sala responder pelo seguinte deixava
  o PC num aluno e os celulares no outro; o aluno da tela é mostrado de novo.

**Orientações para a reunião (sem mudança de código).**
- Lugar duplicado da mesma pessoa: tirar só com o **×**; desligar "Vota" no lugar antigo e depois
  tirá-lo cala também o celular novo (religar "Vota" resolve).
- **Cancelar**, no saguão, encerra a sala sem perguntar: todos teriam de entrar de novo.
- Tocar na turma já aberta fecha a turma; tocar de novo volta ao aluno dos celulares.

**Contratos alterados (BN-DEC-051):** nenhum. `wrangler.student-portal.jsonc`: limite do
`COUNCIL_JOIN` de 60 para 300 por minuto. Sem migration.

## BN-DEC-121 - Conselho ao vivo: celular que abre em iPhone antigo e se recupera sozinho

**Data:** 20/12/2026. **Origem:** a mesma revisão da véspera (BN-DEC-120), parte do celular.

**Medido antes.** O pacote publicado trazia 7 blocos `static {}` (classes do React Aria) nos
arquivos que a página do celular carrega. Um iPhone abaixo do iOS 16.4 (6s, 7, SE de 1ª geração,
ou um mais novo nunca atualizado) não lê essa sintaxe: a página ficava no brasão para sempre, sem
mensagem.

**Decisão.**
- O alvo do build do Centro passa de `es2022` para `es2022` + `safari15`: os blocos somem (14 no
  build todo, 0 depois), o CSS sai igual e o total cresce cerca de 2 KB.
- Sem `color-mix` (iOS antes do 16.2) o HeroUI entrega os tons suaves iguais aos fortes, texto e
  fundo: nota abaixo do mínimo ficava vermelho sobre vermelho. A página do celular define cores
  fixas para esses tons só nesses navegadores (`@supports not`).
- Um navegador que recusa o WebSocket com erro, em vez de falhar a ligação, cai na consulta por
  requisição como qualquer queda.
- Se algo quebrar ao desenhar, a página do celular se recarrega sozinha em 3 s (o lugar a traz de
  volta à sala), em vez de ficar em branco até alguém recarregar.
- A tela não fica mais acesa depois de "Reunião encerrada" (um pedido de tela acesa por vez), e
  dois toques seguidos num voto não dão mais zoom na página.

**Não conferido:** nenhum aparelho com iOS 15 ou 16 foi testado; a prova é o pacote gerado e o
teste local em navegador atual. Abaixo do iOS 15.4 a página continua sem abrir (votação manual).

**Fica para depois da reunião:** o estilo que o React Aria injeta no iPhone ao abrir uma folha
(foto, trimestre, frequência) é barrado pela política de segurança e a página de trás pode rolar
junto; "Sair" no celular sem confirmação; cada voto reenvia o lugar inteiro a todos os celulares
(cerca de 5 KB por celular por voto), que caberia numa mensagem só com a contagem.

**Contratos alterados (BN-DEC-051):** nenhum. Sem migration.

## BN-DEC-122 - Conselho ao vivo: Sair e Cancelar perguntam antes; folha do iPhone; volta à primeira tela

**Data:** 20/12/2026. **Origem:** decisões do responsável sobre a lista da revisão da véspera
("Aplique a decisão 1, 2, 3") e pedido do mesmo dia sobre o olho do Conselho.

**Decisão.**
- **Sair, no celular,** pergunta "Sair da sala?" (Ficar / Sair): um toque por engano tirava a
  pessoa, o voto dela no aluno em tela e o nome digitado.
- **Cancelar, no saguão do PC,** pergunta "Cancelar a reunião?" (Manter / Cancelar reunião) quando
  alguém já entrou; com a sala vazia, cancela na hora como antes. A pergunta aparece por cima da
  tela cheia (a regra que esconde o que está sob a capa não a esconde mais).
- **Folha aberta no iPhone.** O React Aria injeta um segundo `<style>` no iOS enquanto uma janela
  está aberta, para a página de trás não rolar; a política de segurança o barrava. Os cinco lugares
  da CSP passam a aceitar esse estilo pela hash sha256, como já aceitavam o dos elementos
  pressionáveis; o teste confere as duas. Continua sem `unsafe-inline`. Conferido no pacote gerado:
  o texto embutido tem exatamente a hash liberada.
- **Volta à primeira tela.** Com as turmas à mostra pelo olho e sem votação aberta, sair do
  Conselho (outra guia do Banco, ou a página fechada ou recarregada) volta à primeira tela, com as
  turmas escondidas e nenhuma turma escolhida. Com uma sala aberta nada muda: recarregar continua
  voltando à mesma sala e ao mesmo aluno.

**Regra alterada:** o `AGENTS.md` dizia "a hash do único `<style>` que o React Aria injeta"; passa a
dizer que são dois.

**Não conferido:** nenhum iPhone real; a hash foi conferida contra o pacote, não num Safari.

**Contratos alterados (BN-DEC-051):** nenhum. Sem migration.

## BN-DEC-123 - Desempenho: na matriz do ano, quem passou pela recuperação mostra o total depois dela

**Data:** 20/12/2026. **Origem:** pedido do responsável: "quando o aluno for aprovado pela
Recuperação, esse total muda: fica o total final após recuperação, e a disciplina cujo o aluno fez
recuperação, o contorno da nota, fica em vermelho [...] vai clicar em cima e ver no painel lateral
com o foco do contorno em movimento."

**Decisão.**
- Na Matriz de resultados do **Ano** (notas regulares), o aluno com resultado "Aprovado pela
  recuperação" mostra, em cada componente em que fez recuperação, o **total depois dela** no lugar
  do total anterior, na cor do nível desse total e com **contorno vermelho**. Os demais componentes
  e os demais alunos (em recuperação, reprovados, aguardando o Conselho) continuam com o total de
  antes.
- Tocar na nota contornada abre o painel do aluno no componente, já na recuperação, com o destaque
  em movimento que a matriz de Recuperação já usava.
- O total depois da recuperação é o mesmo que a matriz de Recuperação do ano mostra (uma regra, um
  núcleo): o servidor o entrega junto com o total do ano só quando ele está completo.
- Os filtros rápidos ("Abaixo do limite" etc.) continuam olhando o total antes da recuperação.

**Contratos alterados (BN-DEC-051):** `relational-performance-v2` — `recovered` (opcional) no pedido
`matrix` e na célula (`{ valueMilli, level }`), só para quem pede e só no total regular do ano; o
painel de Desempenho (v5) repassa. Página antiga não pede e lê como antes. Sem migration.

**Não conferido:** os dados sintéticos do preview não têm aluno aprovado pela recuperação; a tela
foi conferida pelos testes e, no preview, só o desenho do contorno.

## BN-DEC-124 - Desempenho: o total depois da recuperação também para quem aguarda o Conselho ou reprovou depois dela

**Data:** 20/12/2026. **Origem:** resposta do responsável à pergunta deixada na BN-DEC-123:
"Estenda o contorno para aguardando conselho e reprovado após recuperação."

**Decisão.** Na Matriz de resultados do Ano, o total depois da recuperação, com contorno vermelho e
o clique que abre o painel na recuperação, vale para três resultados: "Aprovado pela recuperação",
"Reprovado após recuperação" e "Aguardando conselho". Nos dois últimos esse total costuma continuar
abaixo do mínimo, e aparece em vermelho com o contorno. Amplia a BN-DEC-123; o resto dela fica.

**Fica como está:** quem ainda está "Em recuperação" e quem o Conselho já decidiu ("Aprovado pelo
conselho", "Reprovado pelo conselho", "Reprovado por falta") mostram o total de antes. Depois da
votação, o aluno que estava "Aguardando conselho" passa a um desses e perde o contorno.

**Contratos alterados (BN-DEC-051):** nenhum. Sem migration.

## BN-DEC-125 - Desempenho: o contorno fica depois da decisão do Conselho

**Data:** 20/12/2026. **Origem:** resposta do responsável ao ponto deixado na BN-DEC-124: "Mantenha
o contorno depois da decisão do Conselho."

**Decisão.** Na Matriz de resultados do Ano, o total depois da recuperação com contorno vermelho
vale também para quem o Conselho decidiu: "Aprovado pelo conselho", "Reprovado pelo conselho" e
"Reprovado por falta". A votação não muda o que a matriz mostra das notas do aluno. Substitui o
"Fica como está" da BN-DEC-124 quanto ao Conselho; "Em recuperação" continua com o total de antes.

**Contratos alterados (BN-DEC-051):** nenhum. Sem migration.

## BN-DEC-126 - Aprovado pelo Conselho: o total da disciplina vai a 60 e aparece com a marca do Conselho

**Data:** 20/12/2026. **Origem:** responsável, por voz, na sessão de 20/12: "se o Conselho aprova,
ele recebe o 60"; "não quero colocar esse 60 em todas as áreas, para a gente não achar que o aluno
tirou 60"; "no Portal do Aluno não aparece 60, aparece a nota normal dele".

**Decisão.** Quando a decisão do Conselho em vigor para o aluno é a aprovação, o total do ano de
cada componente em que ele ficou abaixo do mínimo (depois da recuperação, ou sem ela) passa a valer
o mínimo de aprovação do ano letivo. A regra existe uma vez, no núcleo
(`councilTotalMilliV1`), e só vale enquanto a decisão vale (`effectiveCouncilDecisionV1`): quem
faltou à recuperação (N/C) reprova antes e não é elevado; se as notas mudam e a decisão deixa de
valer, o 60 some. Nada é gravado: a nota que o aluno tirou continua sendo a que o Banco guarda.

**Onde aparece.**

- Desempenho, Matriz de resultados do Ano: 60,0 com o martelo do Conselho no lugar do total.
  Substitui, só para esses componentes de quem foi aprovado pelo Conselho, o total depois da
  recuperação com contorno da BN-DEC-125; o resto da BN-DEC-125 fica (componentes que o Conselho
  não elevou, "Reprovado pelo conselho" e "Reprovado por falta").
- Painel do componente: sob a turma, "Total do ano" (antes das recuperações), "Total com a
  recuperação" (só quando a recuperação fecha o ano, como o bloco Recuperação do painel) e "Total
  após conselho".
- Ano completo do aluno: colunas Total, REC e Nota final; a Nota final é o que o Conselho elevou,
  senão o total depois de uma recuperação completa, senão o total.
- Ficha e Boletim, só de quem teve total elevado: uma linha "Total" com o que as notas deixaram e a
  "Nota final" com o 60 (no Boletim, com o martelo).
- Médias, gráficos, ordenação, tela do Conselho, celulares e Portal do Aluno continuam com a nota
  que o aluno tirou.

**Contratos alterados (BN-DEC-051).** `relational-performance-v2`: pedidos `councilTotal` (matriz e
ano do aluno) e `yearTotals` (componente); `councilTotalMilli` na célula do ano; `yearTotal` e
`councilTotalMilli` no componente. `student-records-v1`: pedido `councilTotals` e, no aluno,
`councilTotals`. Tudo só para quem pede: uma página aberta antes continua lendo como antes. Sem
migration.

**Não conferido:** o regimento não foi lido pelo agente; a regra segue o que o responsável ditou.
O preview não tem aluno aprovado pelo Conselho com recuperação lançada; esse caso foi conferido
pelos testes.

## BN-DEC-127 - Desempenho, Ficha e Boletim: ajustes de tela de 20/12

**Data:** 20/12/2026. **Origem:** responsável, por voz, olhando o preview.

**Decisão.**

- Painel do componente: disciplina e professor na linha da turma (no celular, na linha de baixo);
  as avaliações e o trimestre no mínimo ou acima em azul, como a própria nota (muda a cor verde da
  BN-DEC-106 só nesse painel); nas tabelas do painel, a primeira coluna à esquerda e as demais
  centralizadas; no celular, o ano completo usa a sigla do componente.
- Listas do Desempenho: "Aprovado pelo conselho" em verde próprio (limão), no lugar do azul.
- Boletim e ficha: os filtros de situação em duas colunas (ano em curso, aprovações e matrículas
  que o encerram; depois o que falta decidir e as reprovações); "Limpar" com uma vassoura; na
  Ficha, a data de referência ao lado da folha quando a tela tem espaço, e a folha com a altura
  toda.
- Conselho ao vivo: os três sons sem os estalos de fim de nota e sem o ruído de fundo (os arquivos
  foram limpos; nada no código que os toca mudou).

**Cancelado no mesmo dia:** um botão para baixar o PDF do lote. O navegador não entrega a
impressão como arquivo; as saídas (imagem da folha, redesenho em PDF ou navegador da Cloudflare)
ficaram para decisão futura.

**Contratos alterados (BN-DEC-051):** nenhum além dos da BN-DEC-126. Sem migration.

## BN-DEC-128 - Boletim: lista de todos sem folhas em branco e selos na pílula do Portal

**Data:** 20/12/2026. **Origem:** responsável, olhando o site real no celular: "os selos demoram um
pouco para aparecer"; "quando selecionamos a opção de todos, os de baixo saem brancos"; "pegar o
chip igual aparece no Portal do Aluno e colocar no boletim"; "nos alunos que não têm selos, colocar
o mesmo do Portal".

**Decisão.**

- Com todos os boletins na tela, cada um é desenhado seis telas antes de aparecer, contadas da
  área que rola (a página no celular, o miolo do Centro no computador), e as turmas dos quarenta
  boletins seguintes são lidas antes de serem alcançadas. A lista inteira continua sendo lida aos
  poucos, nunca de uma vez (as leituras de fichas seguem duas por vez). Perto da tela e com a turma
  ainda em leitura, o boletim mostra o esqueleto, não uma folha branca.
- Os selos dos boletins que estão na tela (o do topo da pilha, ou os doze primeiros da lista) são
  pedidos na hora, num pedido próprio; os demais vêm em seguida.
- Os selos aparecem na pílula dourada do Portal, com o texto do Portal ("N selos Brilhante"), sem a
  animação: o boletim vai para o papel. Sem selos, "0 selos Brilhante" apagado e com a estrela
  vazada, como lá. A pílula só fica escondida enquanto o total é lido e para quem o Portal não tem
  total.

**Medido (20/12/2026).** Site real: o pedido dos selos leva cerca de 0,2 s para 1 aluno, 0,2 a
0,6 s para 25 e 0,8 a 0,9 s para 200. Preview: pulando três telas por vez no celular, de 3 ou 4
boletins em branco entre 7 para nenhum; no computador, de 3 para 21 boletins prontos ao abrir.

**Contratos alterados (BN-DEC-051):** nenhum. Sem migration.

## BN-DEC-129 - Conselho ao vivo: correções da primeira reunião real

**Data:** 21/12/2026. **Origem:** responsável, depois da reunião do dia, a primeira com a votação
pelo celular: quem saía para outro aplicativo ou tocava em voltar perdia a reunião e tinha de ler o
QR de novo; um nome aparecia duas vezes; um celular terminou sem a lista dos reprovados; o aluno
ficava cinza no painel por segundos depois do resultado.

**Conferido no banco (só leitura).** 35 alunos decididos em 1 h 19 min, todos com 17 votos, 30
aprovados e 5 reprovados: nenhum voto perdido ou duplicado, e o mesmo resultado do telão. A sala é
apagada 1 h depois do fim e não guarda quem entrou nem de qual navegador: as causas abaixo vêm do
código, não de um registro da reunião.

**Decisão.**

- **O celular não perde a reunião.** O endereço mantém o código enquanto a pessoa está na sala (antes
  era apagado, e a página achada no histórico pedia tudo de novo). O botão voltar fecha a janela
  aberta e, sem janela, não faz nada; a saída é **Sair**. Fechar a página pergunta antes, onde o
  navegador permite. Dentro do navegador de outro aplicativo, a entrada oferece **Abrir no
  navegador**.
- **Um nome, um lugar.** Quem entra com um nome que já está na sala (sem contar acento, maiúscula e
  espaço) responde "É você?". Sim devolve o mesmo lugar e os votos, e o aparelho anterior sai; Não
  pede o sobrenome. Antes a sala criava um segundo lugar, que contava como mais um votante. O diretor
  seguia como na BN-DEC-118 até a BN-DEC-130.
- **A lista do fim é da sala.** Antes cada celular (e o Centro) mostrava só o que tinha visto com a
  página aberta: recarregar ou entrar depois perdia os alunos anteriores.
- **O resultado mostrado vale na hora** na fila, nas contagens e nos botões das turmas, sem esperar
  a gravação no banco.
- **Centro:** × no bonequinho de quem vota tira a pessoa, digitando SIM; **Mostrar resultado** com
  voto faltando pergunta antes; **Encerrar votação** só pulsa, e mais forte, quando não falta decidir
  ninguém na escola; no fim, "Aprovados por esse Conselho" e "Reprovados por esse Conselho".

**Limites.** Uma página não consegue sair sozinha da janelinha que o leitor de QR abre com o Chrome
ou o Safari, nem saber que está nela: o que a protege ali é voltar direto à sala ao ler o QR de novo.
"Abrir no navegador" ainda não foi testado em aparelho real. Quem digita o nome de outra pessoa e
confirma que é ela toma o lugar dela.

**Contratos alterados (BN-DEC-051):** `council-live-v1`: entrada aceita `mine`; falha `name-taken`;
comando `summary`; `seat` de uma reunião encerrada responde a reunião, a pessoa e os decididos;
`cleared` sai da resposta do celular (segue na do Centro). Sem migration.

## BN-DEC-130 - Conselho ao vivo: QR por cima da votação e "É você?" para o diretor

**Data:** 21/12/2026. **Origem:** responsável, respondendo às duas sugestões da BN-DEC-129: "Coloca o
qr grande na tela toda em um modal na mesma reunião [...] Com x pra fechar ou clique fora para
fechar"; "Sim, usar a mesma composição. Melhor. Entendo o risco".

**Decisão.**

- **QR durante a votação:** abre grande, numa janela por cima da votação, que continua embaixo. Fecha
  no X ou com um clique fora. A tela da sala desenhada, com as placas, fica só para antes do início;
  a placa "Voltar à votação" sai.
- **Diretor:** quem entra com o nome do diretor que está na sala responde "É você?", como os
  professores, e Sim devolve o mesmo lugar, com o desempate. Substitui, na BN-DEC-118, a parte em que
  só a coordenação liberava o lugar dele. Continua um diretor por vez: outro nome espera.
- **Nomes repetidos:** ninguém mais entra com um nome que já está na sala, e o aviso de nome repetido
  da BN-DEC-118 sai da lista e do botão "na sala".

**Risco aceito pelo responsável.** Quem digita o nome do diretor e confirma que é ele toma o lugar e o
voto de desempate. O diretor de verdade sai da sala na hora, e a coordenação pode tirar a pessoa.

**Contratos alterados (BN-DEC-051):** nenhum campo; `name-taken` passa a valer para o nome do diretor
e `director-taken`, só para outro nome. Sem migration.

## BN-DEC-131 - De 2027 em diante os alunos vêm do relatório do Smecel

**Data:** 22/12/2026. **Origem:** responsável, ao planejar a virada para 2027 em etapas, "primeiro com o
cadastro dos alunos": "não haveria mais relação importada, a fonte viria de um lugar só"; sobre INEP e
CPF, "são dados que podem estar errados então eu não confio. o que eu confio são a impressão digital de
cada cadastro"; "se caso o relatório não tiver aluno cadastrado no nosso banco, ele seria um novo aluno";
sobre a chamada, "eu sempre gosto de o aluno ter seu próprio número", "só da turma" e "uma opção que não
precise clicar em nada para definir".

**Decisão.**

- **Uma fonte só.** De 2027 em diante o relatório de alunos do Smecel é o cadastro do ano. Com o ano já
  criado em Configurações (BN-DEC-132), aplicá-lo cria as turmas, os alunos e a chamada; sem o ano, a
  lista é recusada com "Crie 2027 em Configurações.", sem gravar nada. A Relação desses anos é recusada.
  2026 continua com a Relação e as planilhas.
- **Reconhecimento pelo conjunto dos dados.** É a mesma pessoa com nascimento igual e mais dois entre
  nome, INEP e Filiação 1. Nenhum campo decide sozinho e um INEP vazio não impede. Vale também para 2026,
  onde INEP e nascimento bastavam, mesmo com nome e mãe diferentes. Quem já estudou aqui conserva a
  identidade e, com ela, a foto e o histórico.
- **Aluno novo entra sozinho**, sem confirmação, quando ninguém se parece com a linha. Só vai para
  conferência quando parte dos dados bate com alguém: o mesmo INEP; o mesmo nome com o mesmo nascimento ou
  a mesma Filiação 1; o mesmo nascimento e a mesma Filiação 1 (pode ser gêmeo). Ali a escola vincula ao
  aluno certo ou diz que é aluno novo.
- **"Não estuda aqui"** tira da turma quem está no Smecel e não estuda na escola, em todas as matrículas
  dele no ano, até ser desfeito. Quem já tem nota no ano não sai. A marca acaba com o ano: quem volta na
  lista do ano seguinte entra direto na turma, porque "significa que eles voltaram" (23/12/2026).
- **Chamada.** O número é do aluno e só da turma. A lista fica alfabética até o primeiro dia de aula do
  calendário do ADM ou a primeira nota lançada no ano; daí em diante só o botão "Reorganizar chamada"
  (BN-DEC-133) muda os números, quem chega vai para o fim, quem sai da escola conserva o seu e quem troca
  de turma conserva a linha na antiga. Quem nunca estudou aqui sai da lista; se era o último, o próximo a
  chegar recebe o número. Se o calendário adiar o primeiro dia de aula antes da primeira nota, a lista
  volta a ser alfabética até ele.
- **Textos.** O relatório preparado diz de que ano é, e quem o aplica passa para o ano dele, naquela aba,
  para conferir as pendências. As contagens da coluna lateral seguem o ano do Banco. Onde a tela falava em
  Relação e vale para os dois casos (Auditoria, reset do ano e histórico do OneDrive), fala em lista ou em
  alunos, também em 2026.

**Substitui.** De 2027 em diante, a Relação como cadastro mestre do ano (BN-DEC-022 e BN-DEC-028); as
regras de associação da BN-DEC-044 (INEP e nascimento já não bastam e, de 2027 em diante, quem tem nota
não é separado da única matrícula).

**Conferido com dados reais, só leitura.** Relatório de 2025 contra 2026: os 276 alunos que continuaram
foram reconhecidos, os 112 novos não se pareciam com ninguém e não houve troca. O Smecel guarda um
cadastro só por aluno, o mesmo em todos os anos; só o hash da matrícula muda.

**Limites.** Só é reconhecido quem está ligado a um relatório: antes do primeiro de 2027, resolver as
pendências da Conciliação de 2026, senão esses alunos entram como novos. Frequência e Coletor seguem só em
2026 até a etapa de cada um. O relatório não diz quem é Especial ou Assistido. Uma situação de matrícula,
uma turma ou um turno desconhecido, ou a mesma turma em dois turnos, recusa o relatório inteiro, sem
gravar nada.

**Contratos alterados (BN-DEC-051):** `reconciliation-v1` aceita anos de 2026 em diante, a operação
`new-student`, o erro `status`, a situação `smecel-only` da pessoa, `counts.newStudents`, `smecelOnly` nas
origens e os dados de comparação nos candidatos, estes só de 2027 em diante;
`import-persistence-transport-v9`, `waitsFor` só nos anos com Relação. Migrations
`gradebook-simplified/0034` e `student-portal/0053`, aplicadas em produção em 23/12/2026.

## BN-DEC-132 - Ano letivo criado em Configurações; o Portal por ano e a conta da pessoa

**Data:** 22/12/2026. **Origem:** responsável, na etapa 2 da virada para 2027: "no fim do ano criar o ano
letivo seguinte, nas configurações"; "conta livre de anos"; "a criação se daria na primeira geração do qr
code"; "opção de excluir contas dos alunos do nono ano aprovados"; "haverá um seletor no início da
página"; "o calendário escolar viria vazio para preenchimento"; e, sobre o cartão, sem a turma. Índice das
decisões na PR #1779.

**Decisão.**

- **Criar e excluir o ano.** Só o administrador, em Configurações › Ano letivo. O ano seguinte pode ser
  criado a partir do dia seguinte ao primeiro dia de semana depois do último dia letivo do ano mais novo: é
  nesse dia de semana que a frequência é lida pela agenda pela última vez (BN-DEC-135). Nasce de uma
  vez: regras do Banco e horário das aulas do ano anterior, Portal aberto sem mostrar nada e calendário
  vazio. Excluir tira tudo do ano e, de quem só existe nele, a conta, o cartão e a foto. Ano de 2026 em diante com nota não se exclui; com livro emprestado a quem só existe nele,
  primeiro volta o livro.
- **O calendário manda.** Só vale completo, com os 200 dias letivos. O primeiro deles começa o ano: até
  lá, e sem calendário, o Centro e o Portal continuam no anterior. Mudar ou tirar o primeiro dia pede
  confirmação; depois de começadas as aulas, o calendário não pode ficar sem ele. Marcar o calendário não
  é só do administrador: vale para quem tem acesso ao Centro (23/12/2026), pela área Painel do Aluno, onde
  ele fica.
- **Um ano só no topo do Centro.** O seletor vale para o Banco, a Importação e o Painel do Aluno, avisa
  "Faltam dias" (calendário sem os 200 dias) ou "Sem alunos", e a aba guarda só o ano que a pessoa escolheu. O Centro abre no ano em
  curso, o mais novo cujas aulas já começaram; quem cria um ano passa para ele.
- **A conta é da pessoa.** Segue com o aluno de um ano para o outro e nasce com o primeiro cartão. Sem
  cartão, o aluno aparece no Painel como "Sem cartão". O bloqueio, a senha e o cartão valem para todos os
  anos; as opções, as liberações e as notas são de cada ano.
- **Primeiro acesso.** O PIN é o ano de nascimento do cadastro do Smecel, lido na hora: corrigir a data no
  Smecel basta. Sem cadastro confirmado, não há cartão nem primeiro acesso.
- **O aluno vê o ano mais novo já começado em que tem turma**, e é a matrícula nele que decide se ele
  entra. Com mais de um ano, escolhe no começo da página. Quem só tem ano que não começou entra e vê o
  próprio nome e "Suas aulas começam em…"; sem data no calendário, o cartão dele responde "Acesso ao Portal
  fechado".
  Desligar o acesso de um ano anterior esconde tudo dele, notas e frequência, de quem já está no seguinte.
- **Cartão sem a turma**, com nome e foto, porque vale por vários anos. O PDF de uma turma sai num pedido
  só.
- **Vínculo desfeito.** De 2027 em diante, separar um aluno do cadastro errado na Conciliação, quando ele
  fica sem nenhum no ano, exclui a conta dele: o cartão e a senha podem estar com a outra família.
- **Excluir contas**, em Políticas: quem concluiu o 9º ano aprovado já vem marcado; também aparecem quem
  saiu e quem não tem turma no ano em curso. Só com zero alunos para conferir na Conciliação. Notas, foto
  e livros ficam, e a Auditoria guarda quem excluiu.
- **Frequência, Horário e Ocorrências** existem em cada ano desde a BN-DEC-135; no ano novo nascem
  desligadas nas Políticas. Depois do último dia de aula, a Frequência não
  mostra mais a frase sobre faltas: "mais faltas podem reprovar" não serve a um ano encerrado.

**Substitui.** No Portal: a conta criada sozinha para cada aluno (#738), "Encerrar conta" (11/11/2026) e
"Encerrar vínculos de 2026"; o ano de nascimento digitado à mão; a turma no cartão. Em Configurações do
Banco, "Zerar ano letivo", que passa a ser "Excluir". "O ano mais recente abre por padrão" (BN-DEC-028 e
BN-DEC-063), que passa a ser o ano em curso.

**Limites.** A aba do Centro aberta antes da publicação precisa ser recarregada. Excluir um ano deixa o
código interno da pessoa e uma marca técnica que recusa lista preparada antes. Se o armazenamento de fotos
não responder, a tela diz quantos arquivos ficaram. Protocolo em [SCHOOL_YEARS.md](SCHOOL_YEARS.md).

**Contratos alterados (BN-DEC-051):** `settings/school-year-contract-v1` no lugar de `year-reset`;
`operational-workspace-transport-v2` (`currentYear` e, em cada ano, `missing` no `bootstrap`); no Portal,
`academicYear` de 2026 em diante em todos os escopos e comandos, `accounts-remove`, `removable-accounts`,
`birth-year`, `years` e a espera em `/me`; `reconciliation-v1` sem `stage`, `credentialsReady`, `portal`,
`accountId` e `accountClosed`. **Migrations**: `student-portal/0054` a `0056`,
`attendance/0037` e `student-photos/0008`, aplicadas em produção em 23/12/2026, antes do
deploy; `student-portal/0057`, no mesmo dia, depois dele.

## BN-DEC-133 - Cadastros: número da chamada, lista para imprimir, Reorganizar chamada e Conselho anterior herdado

**Data:** 22/12/2026. **Origem:** responsável, na etapa 2 da virada para 2027: o número se fixa sozinho no
primeiro dia de aula, mas "se depois eu quiser reorganizar, faço isso por um botão", por enquanto em Banco
de notas → Cadastros, com a lista da turma para imprimir; quem o Conselho de 2026 aprovou já entra marcado
em 2027, e a marca pode ser corrigida em Cadastros.

**Decisão.**

- **Número e lista.** Cadastros mostra o número da chamada ao lado de cada nome e imprime a lista da turma
  (número e nome de quem está na sala), em qualquer ano.
- **Reorganizar chamada.** De 2027 em diante, na turma aberta ou em todas: quem está na sala volta à ordem
  alfabética, de 1 em diante, e quem saiu da escola ou foi para outra turma vem depois, na ordem em que
  estava. Nenhuma linha some e nenhuma nota muda. A tela mostra antes quem muda de número e diz que o já
  impresso fica com o número antigo; se a chamada mudar antes da confirmação, mostra a mudança nova em vez
  de gravar. Não existe até 2026, em que o número é da Relação, nem depois da primeira planilha de notas
  do ano, que acha o aluno pelo número. Por isso, de 2027 em diante a primeira planilha é registrada em
  `gradebook.importacao` mesmo em branco (exceção à BN-DEC-039).
- **Aprovado no Conselho anterior.** De 2027 em diante, o aluno sem marca feita à mão tem a que o ano
  anterior diz da mesma pessoa:
  - aprovado, se o Conselho aprovou;
  - não aprovado, se estudou aqui e o Conselho não aprovou;
  - sem cadastro, se não estudou aqui naquele ano, se foi transferido, ou se o Conselho aprovou e uma nota
    dele mudou depois do voto. A nota que chega depois vale mais que o voto (BN-DEC-100), e só o cálculo
    daquele ano diz se a decisão continua valendo: a escola marca em Cadastros, ou o Conselho vota de
    novo. O total que a planilha escreve sozinha (U) não conta como nota.
- **A marca é só leitura** (`gradebook.previous_council_v1`): nada é gravado e ela acompanha a decisão do
  ano anterior. A feita à mão vale mais. Uma marca herdada não se desmarca: para corrigir, marca-se o
  outro lado; desmarcar a feita à mão devolve a herdada. "Marcar todos" grava só em quem ainda não lê
  aquela marca, e os outros continuam acompanhando o ano anterior. Nunca antes de 2027, porque o 2025 do
  banco é massa de testes.
- **Somente no Smecel.** Quem 2026 deixou assim, sem aluno, e vem na lista de 2027 espera na conferência
  em vez de entrar sozinho como aluno novo.

**Substitui.** Na BN-DEC-070, de 2027 em diante: a marca do Conselho anterior deixa de depender só de
alguém marcar em Cadastros.

**Limites.** Uma regra do ano anterior mudada depois do voto (mínimo, limite de disciplinas, regimento,
conselho anterior) também pode desfazer a decisão e não deixa sinal: o aluno continua marcado até alguém
corrigir. Quem teve nota mudada e continua aprovado pelo Conselho também fica sem cadastro: conferir a
lista antes do começo das aulas. Zerar o Conselho de um ano muda as marcas herdadas do seguinte. Não há
registro de quem reorganizou a chamada. A lista automática do Coletor continua aplicando só 2026 até a
etapa dele.

**Contratos alterados (BN-DEC-051):** o contrato da rota de Cadastros passa a se chamar
`registrations/registrations-v1` e ganha `reorganizable` nas turmas, `number` e `inherited` nos alunos, as
operações `roll`, `reorganize-preview` e `reorganize` e o estado `conflict`; `save` responde com a marca
como ela ficou. `registrations/previous-council-v1` fica só com a turma e o aluno com a marca. Migration
`gradebook-simplified/0035`, aplicada em produção em 23/12/2026, antes da `student-portal/0055`.

## BN-DEC-134 - Biblioteca contínua

**Data:** 22/12/2026. **Origem:** responsável, na etapa 2 da virada para 2027: "a biblioteca poderia ser
contínua".

**Decisão.** A Biblioteca não olha o calendário. O ano dela é o mais novo que já tem turma, desde o dia em
que a lista de alunos é aplicada; por isso as turmas e os kits de 2027 aparecem em janeiro, antes das
aulas.

- **Leitor.** O livro fica com a pessoa até voltar. Cada aluno aparece com a turma mais nova que tem, e a
  de um ano anterior diz o ano ("6º ANO A de 2026"). "Saiu da escola" é só de quem tem a última matrícula
  como desistente, transferido ou falecido. Quem não saiu e não tem turma no ano da Biblioteca aparece
  como "sem turma em 2027": quem terminou o 9º ano, quem ainda não foi matriculado e quem foi marcado "Não
  estuda aqui". Emprestar nos dois casos continua permitido, com aviso.
- **Início.** "Saíram ou estão sem turma, com livro" traz os dois casos e os professores fora do grupo;
  cada linha diz qual é.
- **Turmas do ano anterior.** Ficam no fim da lista, só para a devolução, enquanto um aluno delas tiver
  didático da série da turma: já abrem com os livros para marcar, e a entrega é pela turma do ano novo.
  Não contam o PERDIDO nem o de quem repete a série, que vale para a turma nova enquanto o ciclo do livro
  não termina. Nelas aparecem só esses livros, para que "Marcar todos" não devolva os do ano novo.
- **Devolução.** Encerra o empréstimo que está na tela, não o exemplar: se o livro já foi para outra
  pessoa, o empréstimo dela continua.

**Contratos alterados (BN-DEC-051):** `shared/library/library.ts`: `Reader.withoutClassIn` e `awayLabel`;
`Overview.left` passa a `away`; em `ClassDetail`, cada aluno é um `Reader`, `name` sai, entra `returnOnly`
e o livro traz `loanId` no lugar de `copyId`; `returnInput` recebe `loanIds` no lugar de `copyIds`. Sem
migration.

## BN-DEC-135 - Frequência, Horário e Ocorrências de cada ano letivo

**Data:** 23/12/2026. **Origem:** responsável, na etapa 3 da virada para 2027: sem calendário, a
frequência do ano novo não é lida, e a leitura para um dia depois do último dia de aula (22/12/2026);
nada de 2026 é apagado.

**Decisão.**

- **Quando um ano é lido.** Frequência, Horário e Ocorrências só entram a partir do primeiro dia de aula
  do calendário completo. Pela agenda, até o primeiro dia de semana depois da última aula, inclusive: se
  ela cai numa sexta, a segunda ainda lê. Dali em diante, só pelo botão do Coletor. A lista de alunos
  não espera nada disso.
- **Ano novo.** Começa com as agendas, o computador preferido e os nomes dos computadores do ano
  anterior, como estavam no primeiro pedido dele. A pausa não passa: parada nas férias, a coleta deixaria
  o ano novo sem leitura (responsável, 23/12/2026). A partir daí cada ano tem os seus.
- **Portal.** Cada ano mostra só o que foi lido dele, pela opção daquele ano em Políticas, que nasce
  desligada. Quem liga é a escola. A ocorrência é confirmada no ano dela.
- **Ficha.** Traz as faltas do ano da ficha. Um calendário em rascunho não conta dias letivos.
- **Centro.** Importação › Frequência segue o ano do topo e diz se ele espera o primeiro dia de aula ou se
  já terminou.
- **Excluir um ano** leva também a pausa e as agendas dele: criado de novo, começa como ano novo.

**Substitui.** Na BN-DEC-132, "só existem em 2026".

**Limites.** O Coletor instalado continua lendo só 2026, e a lista automática também, até a etapa dele:
em 2027 os computadores aparecem Offline e nada chega. Mudar a agenda de 2026 depois de alguém abrir
2027 na Importação não muda a de 2027. O Horário do aluno vem com o primeiro diário lido da turma: não
aparece antes da primeira leitura do primeiro dia de aula. O rastro de falhas dos últimos sete dias é um
só para todos os anos. A aba do Centro aberta antes da publicação precisa ser recarregada.

**Contratos alterados (BN-DEC-051):** `frequency-v2`: `academicYear` de 2026 em diante em todas as
operações, `reading` na situação e o estado `year-closed` (409); `school-calendar-v1` ganha
`frequencyReadingV1`; `reconciliation-v1`: a evidência perde `academicYear`, que passa a ser parâmetro;
`core-v1` perde `attendanceReadV1`; no Portal, Horário e Ocorrências dizem o ano a quem o pede com
`?year=`. **Migrations**: `attendance/0038`, aplicada em produção em 23/12/2026, antes do deploy;
`attendance/0039`, no mesmo dia, depois dele.

## BN-DEC-136 - O Coletor lê o que o Centro diz de cada ano, e a lista do ano novo entra sozinha

**Data:** 23/12/2026. **Origem:** responsável, nas seis perguntas da etapa 4 da virada para 2027: a lista
de alunos de 2026 "até o fim de dezembro. Quando o seletor de 2027 (no caso o ano seguinte) aparecer, ele
coleta os dois. No ano seguinte, só o do ano"; no fim de 2027, "parar"; nas demais, a sugestão.

**Decisão.**

- **Quem diz o que ler é o Centro**, ano por ano, na situação que o computador recebe: se lê a lista de
  alunos e como lê a frequência. O programa não tem data nem ano novo escrito nele.
- **Lista de alunos.** A de um ano é lida até 31 de dezembro dele; a do seguinte, desde que a escola o
  cria. Enquanto os dois valem, lê as duas. De 2027 em diante ela para junto com a frequência: é a lista
  que diz a situação do aluno, e uma transferência pedida depois das aulas tiraria o resultado de quem já
  foi aprovado. Correção tardia vai pelo botão Relatório.
- **Lista automática de 2027 em diante.** Aplica sozinha, sem ligar turma. Turma em dúvida segura a lista
  inteira, como no envio à mão; outra célula inválida, só a linha dela.
- **Espera a Conciliação.** Enquanto alguém do ano anterior falta conferir, a lista do ano novo não entra:
  ele viraria aluno novo, sem foto, histórico nem conta. A Conciliação diz por quê, e a mesma lista entra
  sozinha quando não falta ninguém.
- **Centro.** Na Conciliação, uma linha sempre diz o que a última lista do ano fez. Aberta num ano, ela
  mostra também quem falta conferir num ano seguinte, e o número do menu soma os dois.
- **Ajustes do Coletor.** Agendas, computador preferido e nomes valem do ano em que são salvos em diante;
  a pausa é só do ano: com 2026 pausado, a lista de 2027 continua. Computador revogado sai de todos os
  anos, e ligado em um está ligado em todos.

**Substitui.** Na BN-DEC-135, "a partir daí cada ano tem os seus" e, nos limites, que a lista automática
só lê 2026 e que mudar a agenda de 2026 não muda a de 2027.

**Limites.** O programa instalado ignora o campo novo e segue só em 2026 até ser atualizado. Se o ano
seguinte só for criado em janeiro, de 1º de janeiro até lá nenhuma lista é lida sozinha. O número do menu
continua parando em "50+". A aba do Centro aberta antes da publicação precisa ser recarregada.

**Contratos alterados (BN-DEC-051):** `frequency-v2`: a situação ganha `years`, só para o computador, e as
notas do relatório, `counts.newStudents`; `reconciliation-v1`: `automatic-report` ganha
`counts.newStudents`, e `pending-count`, `later`, com os anos seguintes que têm alguém para conferir;
`school-calendar-v1` ganha `studentListReadV1`. Sem migration.

## BN-DEC-137 - Uma cópia das notas por noite, fora do Supabase, com trava para nunca ser cobrada

**Data:** 23/12/2026. **Origem:** responsável: "daria pra fazer um backup de segurança para o banco da
cloudflare?", "em um tipo de arquivo rápido e fácil de ler"; depois, "crie regra para não chegar perto dos
10 para eu não pagar" e "eu só quero os dados mesmo. Notas. Não precisa guardar as fotos lá".

**Decisão.**

- **Onde:** no R2 da Cloudflare, bucket privado `ecossistema-copia`, um arquivo por dia. O D1 também
  caberia, mas é outro tipo de banco: na volta, os dados teriam de ser convertidos.
- **O quê:** um arquivo do Excel por turma, com as notas como foram lançadas, e todas as tabelas do Banco e
  da Biblioteca, com o script que as devolve a um banco vazio. Fotos, frequência, contas, cartões, senhas e
  Políticas ficam de fora.
- **Quando:** todo dia às 3h10, com nova tentativa a cada hora. Sem cópia até as 8h40, a escola recebe um
  e-mail, pelo que está guardado no R2 (acertado em 26/12/2026: a cópia cortada no meio não avisava);
  no dia 1º, outro diz quantas cópias há e quanto espaço usam.
- **Quanto fica:** 30 dias, mais a última de cada um dos últimos 12 meses e dos últimos 5 anos. Em 1 GB, um
  décimo do que o R2 dá de graça, as mais antigas saem antes do prazo.

**Substitui.** Em `README.md` do Banco, "Backup/restore gerenciado, RPO e RTO não existem".

**Limites.** Perde-se até um dia de notas. A lista de tabelas vem do catálogo: tabela nova de `gradebook` ou
`library` entra sozinha, e sem permissão de leitura para `gradebook_app` a cópia falha e avisa. O ensaio com
uma cópia real é do responsável.

**Contratos alterados (BN-DEC-051):** nenhum. Sem migration. O Worker `notas-onedrive-sync` ganha o binding
`COPIA` (R2).

## BN-DEC-138 - A cópia leva tudo o que é essencial, com as fotos

**Data:** 23/12/2026. **Origem:** responsável, horas depois da BN-DEC-137: "você pode incluir mais
informações no backup e pensando bem seria interessante sim fazer o backup das fotos já que tem muitas e
além disso tem as fotos dos livros e os registros. Perder isso seria uma perca enorme. Votos de conselho,
alunos do Conselho anterior, etc. [...] crie um pacote de backup de toda informação essencial do banco/
ecossistema e faça esse fluxo de backup para o r2".

**Decisão.**

- **Entram** todas as tabelas do Banco, da Biblioteca, da Frequência, das fotos e das preferências, os
  acessos ao Centro e, do Portal, as contas, as Políticas, o calendário e o horário das aulas. Para ler, um
  Excel com os votos e o conselho anterior e outro com os livros e os empréstimos.
- **As fotos** dos alunos e dos livros vão uma a uma, as novas em até uma hora. A apagada no sistema sai da
  cópia entre 30 e 60 dias depois.
- **A frequência** vai uma vez por semana: é a parte pesada, e o Coletor relê o ano no Smecel. Todo dia, ela
  sozinha gastaria mais de um quarto do que o Supabase gratuito deixa sair.
- **Ficam de fora** as senhas e os cartões dos alunos (na recuperação, cartão novo na mesma conta) e os
  registros que têm prazo próprio para sair do sistema.
- **A trava de 1 GB** vale para o bucket inteiro, fotos incluídas.
- **Quem lê o quê.** As fotos e as tabelas do Portal são lidas pelo Portal, que já tem a chave e o papel, e
  entregues ao Worker da cópia por dentro da Cloudflare. Nenhuma permissão nova no banco e nenhum segredo
  novo; o Portal não alcança o bucket da cópia.

**Substitui.** Da BN-DEC-137, "Fotos, frequência, contas [...] e Políticas ficam de fora" e a trava só das
cópias diárias.

**Limites.** Cada ano a mais aumenta a cópia semanal: quando ela ler mais de 200 MB, tirar dela os anos
encerrados. O ensaio com uma cópia real é do responsável.

**Contratos alterados (BN-DEC-051):** nenhum HTTP. O entrypoint interno `PortalSchedulerEntrypoint` ganha
`backupTables` e `backupPhotos`, ligados só ao `notas-onedrive-sync`. Sem migration.

## BN-DEC-139 - "Não reprova", o novo nome do Especial, e Assistido marcados no Centro

**Data:** 23/12/2026. **Origem:** responsável, em 22/12, ao trocar a Relação pela lista do Smecel:
"Especial e Assistido são marcados no Centro, presos ao aluno"; e em 23/12, ao mandar construir: "o especial
vai se chamar 'não reprova'. Acho mais condizente".

**Decisão.**

- **O nome.** "Especial" e "Aluno especial" passam a "Não reprova" em todo o Centro, em qualquer ano, na
  Ficha impressa e na cópia de segurança. A regra é a da BN-DEC-095: aprovado sem depender das notas, notas
  em azul, sem recuperação e fora do Conselho. A Relação de 2026 continua escrevendo ESPECIAL, e a família
  continua lendo só "Aprovado".
- **Onde se marca.** De 2027 em diante, em Banco de Notas › Cadastros, na turma: o botão "Não reprova e
  Assistido" abre a lista com as duas marcas, uma ou outra. Só o administrador, como o resto de Cadastros. Até
  2026 quem diz é a Relação, e a tela só mostra.
- **É do aluno.** A marca fica nele (`gradebook.aluno.marca_escola`, com quem marcou e quando) e a chamada a
  repete em `vinculo.situacao`, onde tudo já a lê. Troca de turma, lista nova, saída e volta não a apagam.
- **De um ano para o outro.** Quem está marcado num ano entra marcado no seguinte, pela lista. Daí em diante
  cada ano tem a sua: mudar um não muda o outro.
- **No conselho anterior** a turma mostra quem está marcado, com a marca no lugar das duas respostas, e não
  o conta: ele não vai ao Conselho.

**Substitui.** De 2027 em diante, a situação da Relação como origem das duas marcas; e o nome "Especial" da
BN-DEC-095.

**Limites.** Quem esteve fora no ano anterior não traz a marca. Se 2027 for criado antes desta versão, quem
já estiver na lista é marcado à mão.

**Contratos alterados (BN-DEC-051):** `registrations-v1` ganha a operação `mark` e, para quem pede com
`marked`, quem está marcado em `students` e `save-class`. `statusLabel` e `enrollment` mudam de texto.
Migration `gradebook-simplified/0036`, antes do deploy.

## BN-DEC-140 - Mesa compacta fora do Desempenho, só o cartão completo e "Editar foto"

**Data:** 24/12/2026. **Origem:** responsável, ao pedir que a Importação, o Painel do Aluno e a Biblioteca
fiquem "mais no estilo do desempenho. Compacto"; e, no mesmo dia: "deixa a geração do cartão completo qr code
mais rápido e remova o qr code puro. Deixe só o completo"; "trocar foto vai se chamar editar foto. E quando
clicar em editar, vai ter as opções de ajustar e remover".

**Decisão.**

- **Mesa compacta.** Importação, Painel do Aluno e Biblioteca seguem o desenho do Desempenho: o conteúdo à
  esquerda e um painel só à direita (no celular, em cima) com todas as escolhas da página. As peças são as de
  `src/shared/ui/desk-v1.tsx`. Nome de pessoa nunca é cortado: quebra em duas linhas.
- **Telas que saíram.** No Painel do Aluno, "Notas publicadas" (a Auditoria é só de eventos) e "Configurações"
  (a chave da demonstração do Portal fica na Visão geral). Na Biblioteca, "Leitores" (a busca abre a ficha de
  cada um) e o relatório "Acervo por situação" (os números estão no Início).
- **Só o cartão completo.** A aba QR code da ficha mostra, baixa, copia e imprime o cartão com nome, foto e
  escudo. Saem o QR sozinho, a janela "Novo QR disponível" e, no PDF da turma, "QR compacto", "Somente QR",
  "QR + nome" e a frase de instrução. "Mudar QR" troca o cartão na própria aba.
- **Foto que não carrega não impede o cartão.** Ele sai sem ela, e a aba diz "A foto não carregou".
- **"Editar foto"** reúne Trocar foto, Ajustar e Remover. Sem foto, o botão é "Adicionar foto".

**Substitui.** D-041 e D-053 do Portal, e os dois modos de cartão da BN-DEC-132.

## BN-DEC-141 - Os cartões e as senhas dos alunos entram na cópia de segurança

**Data:** 26/12/2026. **Origem:** responsável, ao perguntar em 24/12 se eles podiam ir na cópia "para não
refazer os QR" e, em 26/12, ao liberar as correções.

**Decisão.**

- **Entram** `qr_credential` e `password_credential`, lidas pelo Portal, que já tinha a permissão. Numa
  recuperação, o aluno entra com o mesmo cartão e a mesma senha.
- **Ficam de fora as chaves** (`QR_HMAC_KEYS` e `PASSWORD_PEPPER`), que só existem na Cloudflare, e as
  sessões. Quem tiver só o arquivo não monta um cartão nem confere uma senha.
- **Se as chaves também se perderem,** cartão novo para todos: o comando está em `docs/infra/BACKUP.md`.

**Substitui.** Da BN-DEC-138, "Ficam de fora as senhas e os cartões dos alunos".

**Limites.** Um cartão trocado depois da última cópia volta a valer na recuperação, por no máximo um dia de
diferença. Sem migration e sem contrato novo.

## BN-DEC-142 - A Ficha de quem é "Não reprova" diz só "Aprovado"

**Data:** 26/12/2026. **Origem:** responsável, à pergunta se a Ficha impressa devia mostrar "Não reprova"
embaixo de "Aprovado": "pode tirar".

**Decisão.** A Ficha, na tela e no papel, diz só "Aprovado", como a família lê no Portal. "Estava no 6B"
continua embaixo da situação. No resto do Centro o nome "Não reprova" fica como está.

**Substitui.** Da BN-DEC-139, "Não reprova" na Ficha impressa.

**Contratos alterados (BN-DEC-051):** `student-records-v1` mantém `enrollment`, que passa a ser nulo para a
situação 1. Sem migration.

## BN-DEC-143 - Boletim e ficha: a lista da escola numa leitura só

**Data:** 26/12/2026. **Origem:** responsável: "abrir a página, parece lento, no pc e celular, e a animação
ainda treme".

**Medido no site real,** abrindo em "Todas", com todos os boletins na tela: o primeiro boletim em 6,9 s. A
página pedia as listas das 14 turmas uma a uma, e as fichas da primeira turma, que sozinhas levam cerca de
1 s, esperaram 6 s ao lado delas. Cada lista que chegava redesenhava a página e a segurava por 0,1 a 0,5 s:
a linha azul em volta do painel parava e pulava.

**Decisão.**

- Com mais de uma turma por ler (Todas, a busca ou a conferência na volta à janela), as listas vêm numa
  leitura só (`rosters`), pela leitura do ano da BN-DEC-113. A turma que não vier nela é lida sozinha.
- As fichas da primeira turma são pedidas junto com as listas, e não depois.
- "Não reprova" tem lugar fixo entre as situações, apagado quando não há ninguém: antes, chegava depois e
  empurrava a lista de alunos.
- A linha azul só fecha se nenhuma leitura começar logo em seguida, e com várias turmas avança sem saltos.
- Saber o que está perto da tela fica com o navegador (`scrollMargin`): antes, cada aluno e cada boletim
  mediam a página inteira. Vale também para as fotos do resto do Centro.
- A lista de alunos é desenhada conforme rola, 60 por vez, como na Biblioteca (`useRowsV1`).
- O teste `?boletim=rapido` saiu: o responsável não viu diferença.

**Contratos alterados (BN-DEC-051):** `student-records-v1` ganha a operação `rosters`; as outras não mudam. Sem
migration.

**Medido na prévia** (374 alunos inventados, programa sem otimização, que é várias vezes mais lento que o
publicado): a maior travada ao abrir caiu de 4,0 s para 0,65 s. O ganho em produção está por medir, depois da
publicação. Num navegador antigo, sem `scrollMargin`, a foto carrega quando a linha aparece, e não antes.

## BN-DEC-144 - Cadastros abre na primeira turma com pendência, com as outras atrás

**Data:** 26/12/2026. **Origem:** responsável, sobre a aba Cadastros: "aparecem cartões atrás igual da ficha";
"quando abrir a guia, ela seleciona a primeira turma onde ainda tem pendência para lançar".

**Decisão.**

- Ao entrar na aba, abre a primeira turma com algum aluno sem marcação. Quem volta à aba no meio de uma turma
  ainda pendente continua nela. Sem nenhuma pendência, a tela pede para escolher, como antes.
- Atrás do cartão da turma ficam até duas turmas de cada lado, na ordem da lista: antes, à esquerda; depois, à
  direita. É a mesma pilha da Ficha e do Boletim (`CardsBehindV1` e `.card-behind`, em `shared/card-pile-v1`).

**Contratos alterados (BN-DEC-051):** nenhum. Sem migration.

## BN-DEC-145 - A grade de horários do ano novo é lida assim que ele é criado

**Data:** 26/12/2026. **Origem:** responsável: o Coletor, "no ano seguinte, após criado, já confere no mesmo
link da grade de horários, se o horário é o mesmo ou se mudou, de acordo com a agenda de leitura", e "confiar
só em ano escrito não dá".

**Conferido no Smecel em 26/12/2026,** só lendo: a página da grade mostra sempre o ano em que o Smecel está,
mesmo com outro ano no endereço, e cada turma tem um código novo por ano.

**Decisão.**

- O Centro aceita a grade de um ano criado antes do primeiro dia de aula. Frequência e Ocorrências continuam
  esperando esse dia.
- Até lá o Coletor a confere junto com a lista de alunos daquele ano, na agenda dela, no máximo uma vez por
  hora. Do primeiro dia de aula em diante, com a frequência, como antes.
- O ano da grade é o das turmas que vêm nela, comparadas com a lista de turmas do ano; nunca o ano escrito na
  página. Grade de outro ano é espera. Turma sem nenhuma aula é grade ainda não feita, e não é enviada.

**Substitui.** Na BN-DEC-135, que o Horário só entra a partir do primeiro dia de aula.

**Limites.** A turma precisa já estar no Centro, pela lista de alunos do ano. O Portal continua no ano anterior
até as aulas começarem. O Coletor anterior segue lendo a grade só com a frequência.

**Contratos alterados (BN-DEC-051):** `frequency-v2` não muda de forma; `schedule-collect` deixa de responder
`year-closed` antes das aulas. Sem migration.

## BN-DEC-146 - Até quando o Coletor lê a lista de alunos é escolhido em Configurações

**Data:** 26/12/2026. **Origem:** responsável: "não vamos deixar essa data fixa só no código. [...] O campo já vem
preenchido 31 de dezembro do ano, se mudado, passa a valer o que colocou ali. Aí se for criado um ano novo,
passa a valer 31 do ano novo até ser mudado manualmente".

**Decisão.**

- Em Configurações › Ano letivo, cada ano tem o seu campo, com 31 de dezembro dele. O dia salvo vale só para
  aquele ano, ele incluído. O ano criado começa com o seu 31 de dezembro.
- Dá para escolher um dia do próprio ano ou do seguinte: até aí o computador é informado de cada ano. Voltar a
  31 de dezembro do ano é voltar ao começo, com a parada da regra abaixo.
- De 2027 em diante, enquanto a data não for mudada, a lista continua parando com a frequência, como na
  BN-DEC-136: uma transferência pedida depois das aulas tiraria o resultado de quem já foi aprovado. O dia
  escolhido pela escola passa por cima disso, e a tela avisa.

**Substitui.** Na BN-DEC-136, o 31 de dezembro fixo.

**Limites.** O Coletor obedece na próxima vez em que perguntar ao Centro. A aba do Centro aberta antes da
publicação precisa ser recarregada.

**Contratos alterados (BN-DEC-051):** `school-year-contract-v1` ganha a operação `save-list-until`, e cada ano da
lista, `listUntil`; `school-calendar-v1` ganha `studentListEndV1` e `studentListEndFitsV1`, e `studentListReadV1`
recebe o dia escolhido. **Migration:** `gradebook-simplified/0037`, a aplicar antes do deploy.

## BN-DEC-147 - O ano novo nasce com Frequência, Horário e Ocorrências ligados no Portal

**Data:** 26/12/2026. **Origem:** responsável: "Frequência horário e ocorrências nascem ligados na criação do
novo ano. Nova decisão".

**Decisão.** Todo ano criado em Configurações nasce com as três opções ligadas em Políticas, seja como for que
estejam no ano anterior. Períodos permitidos e Resultado anual continuam nascendo fechados. O ano que já existe
não muda.

**Substitui.** Nas BN-DEC-132 e 135, que as três nascem desligadas.

**Contratos alterados (BN-DEC-051):** nenhum. **Migration:** `student-portal/0058`, antes de criar o próximo ano.

## BN-DEC-148 - "Coletar agora" no Centro e leituras mais leves do banco

**Data:** 26/12/2026. **Origem:** responsável: "quero colocar um botão que pede uma coleta de relatório, ou
frequência ou nota, ao coletor [...] sem precisar abrir o coletor", sem gastar o limite do banco ("para não
ultrapassar nem gastar esse limite"), e "pode fazer essas mudanças que sugeriu".

**Decisão.**

- Em Importação, quem administra o Banco pede Relatório, Frequência ou Notas na hora. Relatório e Frequência
  são lidos pelo primeiro computador com o Coletor aberto que puder; Notas vêm das planilhas do OneDrive, sem
  computador nenhum.
- O pedido é uma linha do banco (`attendance.collection_request_v2`), um por tipo, e vence em 15 minutos: um
  computador ligado horas depois não coleta de surpresa. Com a coleta da escola pausada, é recusado.
- O Coletor não é chamado: ele pergunta. Fora do horário da agenda, faz a cada minuto uma pergunta curta ("tem
  pedido?"), respondida pela Cloudflare sem tocar o banco (`server/collector/collection-notice-v1.ts`, no
  coordenador da leitura das notas). O status completo segue no ritmo de antes e também traz o pedido: se o aviso
  falhar, a espera é a de antes, de até 9 minutos.
- Um pedido é de um computador só, pelas regras da concessão: não enquanto outro coleta, e o preferido primeiro.
- O banco passa a mandar só o que muda: a agenda e o calendário vão pelo hash do conteúdo, com cópia no cache da
  Cloudflare (`content-copy-v2.ts`); a comparação de um diário novo com o anterior é feita no banco, que devolve
  as diferenças; no Desempenho, as notas de um aluno num componente vêm numa linha.

**Contratos alterados (BN-DEC-051):** `frequency-v2` ganha `request-collection`, `collection-requests`,
`take-collection` e `finish-collection`, e o status do Coletor ganha `requests` e `noticeTicket`. Um Coletor de
antes ignora os campos novos; um Coletor novo com o servidor de antes não pergunta nada. **Migration:**
`attendance/0040`, a aplicar ANTES do deploy.

## BN-DEC-149 - O professor de cada matéria vem com a grade de horários

**Data:** 27/12/2026. **Origem:** responsável: turmas e disciplinas de cada professor são definidas no Smecel e
lidas pelo Coletor (22/12/2026, F3), e "quem pega é quem tem o nome igual no Smecel" (27/12/2026).

**Conferido no Smecel em 27/12/2026,** só lendo: o professor está na própria página da grade, pelo código em cada
aula e pelo nome embaixo da tabela. A página busca cada turma por código e ano, e já responde por 2027.

**Decisão.**

- O professor vai junto com a grade, na mesma leitura e no mesmo envio (`schedule-collect`): sem operação, tabela
  nem agenda próprias. Vale para todo ano cuja grade é lida.
- O Centro guarda só quem dá a matéria agora, com o código e o nome do Smecel. Trocar de professor não cria outra
  versão do horário. Dois professores na mesma matéria são duas linhas; matéria sem professor fica fora da lista.
- O Coletor pede a grade por turma e ano. A do ano novo é lida assim que a escola a publica, sem esperar o Smecel
  virar o ano.
- Ligar o professor do Smecel à conta dele, e o que ele pode lançar, é da etapa 5. Nenhuma tela mostra isto ainda.

**Substitui.** Da BN-DEC-145, que a grade do ano novo depende de o Smecel já estar nele. Da decisão de 22/10/2026
(`attendance/0010`), que o professor não é lido.

**Limites.** O Coletor de antes não manda o professor, e o que já se sabe fica como está. O Coletor novo com o
servidor de antes teria a grade recusada, sem parar a frequência: publica-se primeiro o Centro.

**Contratos alterados (BN-DEC-051):** `frequency-v2`, em `schedule-collect`, ganha `teachers` por turma, opcional.
**Migration:** `attendance/0041`, a aplicar ANTES do deploy.

## BN-DEC-150 - De 2027 em diante, o professor lança as notas no Portal do Professor

**Data:** 29/12/2026. **Origem:** responsável, aprovando as oito regras propostas para a etapa 5 (#1796) e os pedidos do
mesmo dia, na PR #1797.

**Decisão.**

- O professor lança num site só dele (`/professores`), direto nas tabelas do Banco. O que ele grava aparece no
  Desempenho, na Ficha, no Conselho, no Boletim e, publicado, no Portal do Aluno.
- O cálculo do sistema é o oficial nesses anos. As planilhas deixam de valer neles, sem desligar as funções delas: o
  importador recusa o ano do portal, e 2026 continua como está.
- **Histórico:** cada nota guarda quem mudou, quando e como era. A mesma nota mudada por duas pessoas nunca é trocada
  em silêncio: o aviso diz o nome, o que fez e por quê.
- **Prazo:** cada trimestre fecha no dia marcado no Painel dos Professores. A Secretaria libera a correção de uma matéria
  de uma turma até uma data, e também lança no lugar do professor.
- **Em branco não é "Não fez":** só vira se o professor marcar.
- O professor cria as próprias atividades, com nome, valor e período (uma data só vale como o dia), em várias turmas de
  uma vez. O saldo de pontos só aparece nessa janela. As atividades que a escola deixa prontas são opcionais.
- **Quem entra:** a conta do grupo PROFESSORES com o acesso ligado no Painel; as turmas e matérias vêm do Smecel
  (BN-DEC-149). A foto do professor é a da conta Microsoft dele.

**Substitui,** só nos anos lançados no portal: BN-DEC-025 (a configuração docente vem da planilha), BN-DEC-038 (a planilha é
a fotografia atual) e BN-DEC-039 (sem histórico de nota).

**Migrations:** `gradebook-simplified/0038` e `0039`, `student-portal/0059` a `0061`, a aplicar ANTES do deploy.

## BN-DEC-151 - Os valores das notas são de cada ano e mudam em Configurações

**Data:** 29/12/2026. **Origem:** responsável: "os valores de notas não podem mais estar em código, em nenhum lugar".

**Decisão.** O que o ano vale, o mínimo que aprova, cada trimestre, o qualitativo (as atividades) e o quantitativo (as
duas avaliações) são do ano, em Banco de Notas › Configurações. O ano novo nasce com os do anterior. A tela recusa valor
que não soma ou fora da realidade, e valor abaixo de nota já lançada. Os anos de planilha mostram os seus, sem mudar.

- **Chave das avaliações,** ligada em todo ano: a escola define quanto vale cada uma das duas. Desligada, cada professor
  define nas suas turmas, sempre somando o quantitativo.
- **Paralela:** vale o quantitativo inteiro. A recuperação final entra no lugar do trimestre e vale o trimestre inteiro.
- "Simulado" é só o nome da 2ª avaliação.

Regras técnicas em [CONTRACTS.md](CONTRACTS.md), "Valores das notas por ano letivo".

## BN-DEC-152 - "Em curso" até o trimestre fechar

**Data:** 29/12/2026. **Origem:** responsável: "sim, no primeiro e segundo. No terceiro, começa a valer os resultados finais
já na primeira nota da turma".

**Decisão,** nos anos lançados no portal: o 1º e o 2º trimestre só têm resultado depois do dia em que fecham; antes, o total
é o das notas até ali, neutro e fora dos indicadores. O 3º vale desde a primeira nota da turma. A reprovação pelo regimento
só conta com o 3º fechado. Para a família, cada trimestre aparece quando fecha, e o resultado do ano, quando o 3º fecha.
Sem a data em "Lançar até", o 1º e o 2º ficam em curso até a primeira nota da turma no 3º.

## BN-DEC-153 - O aluno que troca de turma leva as notas

**Data:** 29/12/2026. **Origem:** responsável.

**Decisão,** nos anos lançados no portal: a nota da turma antiga soma na nova, na mesma matéria e na mesma parte
(atividades, 1ª, 2ª ou paralela), e para no que a parte vale; os dois professores veem quando parou. O professor antigo
vê o aluno esmaecido até o fim do trimestre da troca, ou até dizer que não tem mais nota dele. Quem vem de outra escola
tem os trimestres já fechados lançados pelo professor novo. Nada é copiado: a nota continua onde foi lançada
(`nota_trazida_v1`).

## BN-DEC-154 - Recuperação final pelo professor e simulado de uma vez

**Data:** 29/12/2026. **Origem:** responsável (regra 3 da BN-DEC-150 e "termino o que falta").

**Decisão.**

- A **recuperação final** abre para o professor quando o 3º trimestre fecha, com prazo próprio no Painel, só para quem o
  cálculo manda e nos trimestres abaixo do mínimo. "Faltou" grava N/C depois de confirmar: um só reprova o ano
  (BN-DEC-099). Quem o regimento reprovou não faz.
- O **simulado** pode ser enviado de uma vez pela Secretaria: a lista sai do Painel com turma, número, aluno e uma coluna
  por matéria, e volta preenchida. Antes de gravar, a tela mostra as notas novas, as que mudam e o que não entra, com o
  motivo. Entra tudo ou nada. O professor vê e ainda pode corrigir, com histórico.

## BN-DEC-155 - A nota digitada nunca se perde nem cai em outro aluno

**Data:** 29/12/2026. **Origem:** responsável: "nota cair em outro aluno é gravíssimo. Isso não pode acontecer nunca
jamais. Muito menos nota digitada sumir. Garanta isso e prove para mim".

**Decisão,** no Portal do Professor:

- **Garantia e prova.** A nota anda com a avaliação e o aluno dela, do campo ao banco, e fica guardada na página até o
  banco responder. Os testes digitam ao acaso com todo tipo de falha e conferem nota por nota; continuam no CI.
- **Confirmação.** Um V pequeno por 3 segundos quando o banco gravou, e um X se der problema, em todo campo de nota, sem
  clique e sem atrapalhar.
- **Histórico em linha do tempo,** da turma, do aluno ou de uma nota só, com foto, por categoria: notas, atividades,
  valor das avaliações, prazos, mapa de sala, sala e trocas de turma. Cada mudança tem **Desfazer** enquanto o prazo
  permite; desfazer é uma mudança nova, também no histórico, e nunca passa por cima do que outra pessoa fez depois.
- **Menu do botão direito** do portal, com copiar, recortar, colar e o histórico daquilo, e o do navegador por último.
- **Enter desce** pela coluna, no computador e no celular. **O Voltar do celular** volta pelas telas e páginas.
- A sigla da paralela é **PRL**.

**Escolhas do agente, para o responsável rever:** quem vem de outra escola tem os trimestres fechados lançados até o 3º
fechar; o texto colado com mais de uma nota é recusado, em vez de adivinhado.

## BN-DEC-156 - O ano do Portal do Professor

**Data:** 29/12/2026. **Origem:** responsável: "coloca um seletorzinho de ano, para ele ver anos anteriores"; "tipo 2 de
janeiro de 2027 o portal do professor já pode virar sozinho, se no adm já tiver criado o ano de 2027, mas com opção
completa de configurar isso no painel admin".

**Decisão,** no Portal do Professor:

- **Vira sozinho em 2 de janeiro** para o ano novo já criado. Até 1º de janeiro continua no ano em curso, mesmo com o
  seguinte criado. O Painel dos Professores marca outro dia para cada ano e diz se os professores veem os anteriores.
- **Anos anteriores** só para consulta, por um seletor no topo. 2026, das planilhas, é o primeiro.
- **Os professores de 2026** são os da grade do Smecel, e não os nomes das planilhas.

**Escolhas do agente, para o responsável rever:** quem ainda não tem turma no ano novo continua abrindo no anterior; num
ano que acabou, o trimestre sem dia em "Lançar até" fica fechado.

## BN-DEC-157 - Os lembretes são só do professor

**Data:** 29/12/2026. **Origem:** responsável, ao abrir o portal de uma professora pelo Painel: "melhor manter a
privacidade mesmo".

**Decisão:** "Meus lembretes" são anotações pessoais. Quem abre o portal no lugar do professor não os vê nem os muda, e o
servidor não os envia. Notas, turmas, agenda, reservas e histórico continuam à vista da Secretaria.

## BN-DEC-158 - O ano novo nasce com as salas do anterior

**Data:** 30/12/2026. **Origem:** responsável, ao aceitar a sugestão da #1799: "sim, seja autonomo ate concluir o serviço".

**Decisão:** de 2027 em diante, a turma que a lista de alunos cria já vem na sala que a mesma turma tinha no ano anterior,
se for no mesmo turno. Mudou de turno, ou não existia: vem sem sala, e a Secretaria marca. A sala continua a mudar em
Painel dos Professores › Turmas e salas, e a lista seguinte não desfaz o que foi marcado.

**Escolha do agente, para o responsável rever:** só no mesmo turno, porque no outro aquela sala pode ser de outra turma.

## BN-DEC-159 - O robô do Portal do Professor com o Claude

**Data:** 30/12/2026. **Origem:** responsável: "voce poderia provisionar os agentes com a chave de api do claude pra mim
sozinho?" e "eu preciso que seja possivel que nos pedidos o professor cite o nome do aluno ao invés de numeros, porque
numeros é muito perigoso errar"; e, em seguida, "o professor pode pedir pelo numero também, tanto nome quanto numero".

**Decisão:**

- **O professor pede pelo nome ou pelo número,** falando ou escrevendo. O nome escrito de outro jeito é achado pelo som
  ("Tessália" é a Thessalya). Quando serve para mais de um aluno, o robô pergunta qual, e nunca escolhe.
- O robô continua entendendo sozinho os pedidos simples, sem custo. Só o que ele não entende vai ao Claude.
- **Nenhum nome de aluno sai da escola:** o servidor troca cada um pela turma e pelo número da chamada antes de enviar, e a
  página põe o nome de volta na resposta. Limite conhecido: sobrenome que também é palavra comum ("dias", "vale", "nova"),
  escrito sozinho e em minúscula, é lido como a palavra e segue como foi escrito. O pedido não é
  guardado; ficam só quantos cada um fez no dia e o custo.
- **O Claude só lê.** A nota aparece na tela, com nome e foto, e só é gravada quando o professor confirma. O servidor recusa
  a resposta que dê nota a quem não foi citado ou que escolha entre dois de mesmo nome.
- Limites de pedidos por dia e de gasto por mês no Painel dos Professores › Assistente. Sem a chave, ou desligado, o robô
  fica como era. O de pedidos aceita qualquer número (responsável, no mesmo dia: "Porque o código tem esse limite de 500? nao
  lembro de ter solicitado" e "Pode tirar"): quem segura o dinheiro é o gasto do mês. Migration `gradebook-simplified/0045`.

- **O modelo é escolhido no Painel** (responsável, no mesmo dia: "coloca opus 5.6 haiku e sonnet 5.6"): Opus 5.6, que é o
  inicial, Sonnet 5.6 ou Haiku 5.5. Vale no pedido seguinte.

- **O robô conversa** (responsável, no mesmo dia: "Nem um oi que eu dou. Poderia ser mais agentico [...] não tagarelando mas sim
  fornecendo as informações"): cumprimenta, responde com os números e no máximo um fato a mais, em até três frases, e lembra
  das últimas três perguntas. Como ele responde sobre notas e turmas mudou na BN-DEC-161. Não opina sobre a vida, a saúde ou o
  jeito de um aluno.
- **O robô com mais poder** (responsável: "Ele tem que ter mais poder no portal"): abre uma turma, a ficha de um aluno, um
  trimestre ("7A 2 tri") ou a escola em 3D, reserva e cancela, e propõe apagar uma nota, só de quem foi citado. Gravar
  continua sendo do professor. A nota vai no trimestre que está na tela, e a faixa diz qual é.
- **O fim das perguntas** (responsável: "por exemplo, 90 de 100, pra nao avisar toda hora"): de 90% do limite do dia ou do mês
  em diante, as sugestões dizem quantas restam. Quando acabam, o robô diz quando voltam: à meia-noite, ou no dia 1º.

**O que a Anthropic faz com os pedidos,** pelas páginas oficiais lidas em 30/12/2026, com qualquer dos três modelos: não treina
com eles sem a escola autorizar, e apaga em até 30 dias. O que os filtros de abuso sinalizam pode ficar até 2 anos, e a
pontuação do filtro, até 7. Fontes: [treino](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training),
[prazos](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data) e
[termos comerciais](https://www.anthropic.com/legal/commercial-terms). Elas não falam de dados de menores: o acordo com a
Secretaria de Educação vem antes de abrir o portal aos professores.

## BN-DEC-160 - A tabela de notas do professor em blocos, como na planilha

Pedido do responsável em 30/12/2026, com o portal aberto no celular: "Primeiro vem as 2 avaliações, aí vem a paralela e depois o
campo de 10 atividades" e "à medida que eu vou arrastando, o nome vai indo embora e fica só a bolinha com a cor do aluno [...] pra
não ficar aquelas notas lá muito achatadas".

- **Ordem:** avaliações, paralela e atividades, cada bloco com o seu título e separado do outro, no celular e no computador. A
  ficha do aluno segue a mesma ordem. A coluna da paralela está sempre lá: se ela aparecesse só quando alguém precisa, as
  atividades mudariam de lugar.
- **O nome recolhe:** ao arrastar, ficam o número e a foto, com um anel na cor da situação do aluno, e o Total na direita. Os
  nomes das colunas continuam no topo ao descer a página.
- **Uma lista só:** a turma deixou de ser dividida em duas metades no computador, que apertavam as linhas. Agora a página rola.

## BN-DEC-161 - O robô do professor não calcula: ele entende, e a página responde

**Data:** 30/12/2026. **Origem:** responsável, usando o robô no celular: "as vezes quando tô em uma turma ela só encherga aquela
turma"; "Ele poderia ter perguntado e aparecido 2 cartões pra pessoa clicar e responder"; "é como se tivesse esquecido o contexto";
"usar nossos sistemas para talvez ja deixar pronto um dado em que ele não precise procurar demais"; e, sobre as aulas de segunda nas
férias, "poderia ter respondido como complemento que já segunda tinha x aulas".

- **O Claude só diz o que o professor quer;** a conta e o texto da resposta são da página, com o mesmo cálculo da tabela e sobre
  todas as turmas dele. Número de IA não aparece em resposta de nota. Só conselho, tendência e resumo levam os números ao Claude, e
  sem nome.
- **A pergunta é de todas as turmas** quando nenhuma está na tela, e a página não muda de lugar para responder. Com uma turma na
  tela, é dela; "todas as turmas" e o nome de outra valem de qualquer lugar.
- **Na dúvida entre o trimestre e o ano, ele pergunta com dois cartões.** Com uma turma, responde pelo trimestre da tela e deixa o ano
  a um toque.
- **A resposta diz o que contou:** a medida, o período, as turmas e de quantos alunos. A soma do ano é a dos trimestres, sem a
  recuperação final, e ele nunca diz que alguém está aprovado.
- **"Abaixo" é abaixo de 60% do que já foi avaliado**, com as palavras da tela; o que falta em pontos é até o mínimo do período inteiro, o mesmo na lista e na ficha.
- **Aulas:** sem aula no dia, ele diz o motivo e o horário normal.
- **A fala do professor vem com travas** (responsável, no mesmo dia: "situações onde o professor 'trava' na pergunta, tipo, 'éeee' ou se
  caso alguém conversar do lado e pegar um pedaço da fala, pra ele separar só o que é assunto da escola"). O robô ignora hesitação,
  repetição e conversa com outra pessoa; quando o professor se corrige, vale o último; e nota que não ficou clara não é lançada.
- O que as perguntas comuns pedem é entendido no próprio portal, sem custo.

## BN-DEC-162 - O botão de gravar só fica vermelho quando está ouvindo

**Data:** 30/12/2026. **Origem:** responsável, com um vídeo do WhatsApp: "gravei como é o botão no WhatsApp, de gravação, para você ver";
"Veja também a questão do atraso na gravação para o professor não começar falar algo e só pegar uma parte".

- O botão cresce no toque, branco, e fica vermelho, com vibração e "Pode falar", quando o microfone está mesmo ouvindo. Depois de uma
  pausa em que o navegador para sozinho, é igual.
- Ao soltar, ele ouve mais 0,3 s. Cancelar é na hora.
- Solto a meio caminho de cancelar, ou com o portal fora da tela, nada é enviado: o que foi dito fica na caixa.
- A gravação dura até dois minutos: uma turma de 33 alunos leva pouco mais de um.
- **Gravar no portal e transcrever num servidor da escola** resolveria as pausas e o iPhone, mas muda para onde a voz vai e usa um
  recurso novo da Cloudflare. Fica para quando o responsável decidir.

## BN-DEC-163 - A escola ensina o robô no Painel, com as próprias palavras

**Data:** 30/12/2026. **Origem:** responsável: "Depois quero que me explique como eu ensino essas coisas que te pedi a ele e onde guardo
esse ensinamento".

- Em Painel dos Professores › Assistente, o cartão **Ensinar o robô** guarda até 3.000 letras, uma regra por linha: como a escola chama
  as avaliações, quem procurar em cada assunto, o que uma expressão quer dizer. Vale para todos os professores, na pergunta seguinte.
- Fica no banco da escola, com os outros ajustes do Painel, e entra na cópia de segurança.
- Vai junto com as regras do robô, no trecho que a Anthropic guarda por uma hora: quase não muda o preço.
- Nome completo de aluno escrito ali não sai da escola: é trocado pela turma e pelo número, como nos pedidos.
- O que o portal já entende sozinho, sem IA, não passa pelo ensinamento.

## BN-DEC-164 - A trava de Contas, Grupos e Acessos: senha da Microsoft e segunda pessoa

**Data:** 30/12/2026. **Origem:** responsável (#1744): "E se a gente criasse uma trava boa? Tipo, senha para criar usuário, excluir, ou
editar"; "já podemos incluir então configurar o mfa de cada funcionário pelo centro?"; "dá pra gente gerar um qr code para o funcionário
acessar a conta mais rápido"; "Opção de copiar qr na área de transferência"; "Ótimo. Faça tudo".

- **Toda mudança** em Contas, Grupos, Regras por cargo e Acessos pede a senha da Microsoft de quem faz, numa janela pequena da própria
  Microsoft, por cima do Centro. Vale por 10 minutos. A senha nunca passa pelo Centro, e não existe uma senha própria dele.
- **Excluir conta, trocar senha e refazer o MFA** pedem a senha a cada vez, e ela só serve para aquela conta e aquela ação.
- **Duas pessoas** da Secretaria para o que faz alguém administrador do Centro (pelo grupo, pelo cargo, por uma regra, ou uma conta que
  volta) e para trocar a senha ou refazer o MFA de quem é da Secretaria, ou tem um cargo que leva a ela. O pedido espera três dias em
  Configurações › Pedidos para aprovar. Quem aprova vê a senha provisória.
- **E-mail** para a Secretaria a cada pedido, aprovação, recusa, conta desativada, excluída ou restaurada, senha trocada, MFA refeito e
  pessoa tirada da Secretaria.
- **MFA:** o Centro mostra quem só tem SMS, que a Microsoft desliga a partir de 01/02/2027, e refaz o MFA, tirando também a chave de
  acesso. A chave do app Contas só apaga jeitos de entrar: não cadastra nenhum.
- **QR para o celular:** um abre o login da Microsoft, outro a página de cadastrar o MFA, os dois com o e-mail preenchido e sem senha.
  Podem ser copiados como imagem. O QR que o aplicativo de códigos lê só a Microsoft gera.
- **Continua de fora** ligar e desligar o MFA por pessoa: a trava protege a tela, e não a chave roubada, e a proteção padrão da escola
  exige MFA de todos.
- **Substitui**, da #1744, a caixa "Dar acesso de administrador" e a edição sem senha. O guia é `docs/infra/CONTAS.md`.

## BN-DEC-165 - O robô corrige pelo som o que o microfone escreveu errado

**Data:** 30/12/2026. **Origem:** responsável: 'eu pedi ele "abre pra mim o nono ano C" e transcreveu no final "eu não sei" por conta da
pronúncia ser parecida. Como podemos resolver? Nem todo mundo tem dicção boa'; e, em seguida, "não só com 'não sei' mas com outros
termos. Cria algo bem robusto e inteligente e barato".

- Um trecho que não faz sentido vira a turma, a avaliação, o aluno ou a pergunta que soa como ele, desde que o pedido inteiro passe a
  fazer sentido. É feito na própria página, sem IA e sem custo.
- Muito parecido, o robô faz. Na dúvida, abrir uma turma segue a mais parecida, com as outras num toque; o resto ele pergunta.
- Nota nunca é adivinhada: o número é o que foi dito, e nada é gravado sem o professor confirmar.
- "Outra coisa" manda o pedido para a IA, com os palpites.
- Medido em 256 gravações de frases que não entraram no ajuste: antes, 56 resolvidas sem IA; agora, 191 na hora e 31 com um toque. O
  número com a fala dos professores vem do uso.
- **Nome de aluno** (responsável, no mesmo dia, com um aluno cujo nome o microfone trocava pelo de alunos de outras turmas): quem é da
  turma aberta vem primeiro. Na dúvida, o robô pergunta com ele na frente, e o que o professor toca vale da próxima vez, no aparelho
  dele. Dois nomes que se falam igual na mesma turma são sempre perguntados.
- **Depois de uma revisão independente, no mesmo dia:** nota com ponto de interrogação é perguntada; duas notas para o mesmo aluno num
  pedido não entram; palavra comum ("ele", "caiu") nunca vira aluno; e o que foi ouvido certo não é desviado para outra turma.
- **Mais pedidos de graça** (responsável: "acho que podemos explorar mais isso"): "muda a nota do Davi pra 8", "tirou 8 o Davi", "o doze
  tirou 8", "como está o número 5?", "quem melhorou mais do 1º pro 2º trimestre", "quem piorou", "quem tirou mais de 8 na prova", "quem
  está quase passando" e "qual turma mais cresceu".

## BN-DEC-166 - A conta entra no grupo na hora do cadastro, e a senha provisória é fácil

**Data:** 30/12/2026. **Origem:** responsável (#1744): "Não sei se estão brigando ou se o Power Automate ainda está fazendo isso. Vê
talvez se o centro de administração consegue já colocar a pessoa dentro do grupo que a gente especificar na hora que cadastrar"; "Essa senha tá muito difícil. Preciso de senha fácil".

- **Nova conta** tem a lista dos grupos do Centro. O do cargo já vem marcado e não sai, porque a automação o devolveria; os outros são de
  livre escolha. A conta entra neles na hora, com registro no histórico de cada grupo.
- **Mudou o cargo** pelo Centro: entra na hora no grupo do cargo novo.
- **O grupo da Secretaria**, pelo cargo ou marcado à mão, espera a segunda pessoa, como na BN-DEC-164.
- **Senha provisória:** uma palavra comum e quatro números, como "Janela4827", no lugar de doze letras misturadas. Só abre o primeiro
  acesso, em que a pessoa cria a própria.
- **O Power Automate continua ligado.** Só ele vê um cargo mudado fora do Centro, e ele cobre uma falha da Microsoft. Os dois não disputam:
  quem já está no grupo não é mexido.

## BN-DEC-167 - Os pedidos ao robô ficam no Painel, por professor, para treinar

**Data:** 30/12/2026. **Origem:** responsável: "por enquanto, nesse primeiro momento, eu queria que toda a transcrição ela fosse para o
painel do professor, para a gente treinar. [...] A gente clicava no professor X. Aí apareceria todas as falas dele na frente, se foi
grátis, se foi a IA que fez [...] o tempo [...] tentar treinar para poder essas falas saírem grátis e usar menos a IA".

- Em Painel dos Professores › Assistente › **Quem usou**, o nome do professor abre os pedidos dele: o que foi dito ou escrito, o que o
  robô respondeu, quem entendeu (**Grátis**, **IA**, com o valor, ou **Não entendeu**) e o tempo de cada etapa.
- **Substitui o ponto da BN-DEC-159** que dizia que o pedido não é guardado em lugar nenhum. Fica só no banco da escola, com o nome do
  aluno como foi dito, por 90 dias, e só a administração lê. Para a IA continua indo sem nome.
- Desliga em "Guardar os pedidos por 90 dias", no mesmo Painel.
- O portal não mostra aviso ao professor. O responsável avisa cada um ao liberar a conta ("Não precisa do aviso curto ao professor.
  Vamos falar isso para cada um quando liberarmos as contas").
- **Migration:** `gradebook-simplified/0043`, a aplicar ANTES do deploy.

## BN-DEC-168 - A pessoa segue com a senha que recebeu, e toda conta tem grupo

**Data:** 30/12/2026. **Origem:** responsável (#1744): "eu quero que a gente marque a opção, na verdade que já venha marcada da gente
criar uma senha sem precisar a pessoa de criar uma nova. Assim como tenha essa mesma opção lá no Admin 360 da Microsoft"; "coloca que vai
ser obrigatório entrar em um grupo [...] para poder ninguém ficar sem grupo".

- **Nova conta e Trocar senha** têm a opção "A pessoa não precisa criar outra senha", já marcada. Desmarcada, a Microsoft pede uma nova no
  primeiro acesso, como antes.
- **A senha que fica tem seis números** ("Janela482715"); a que só abre o primeiro acesso, quatro. As palavras e o formato são públicos no
  código, e uma senha que dura precisa ser mais difícil de adivinhar.
- **Quem é da Secretaria sempre cria a própria**, sem opção: quem aprova o pedido vê a senha gerada, e seguir com ela desfaria a regra das
  duas pessoas da BN-DEC-164.
- **O MFA continua obrigatório** no primeiro acesso de todos.
- **Pelo menos um grupo é obrigatório** na conta nova, do cargo ou marcado, e mudar de cargo não deixa ninguém sem nenhum. Os grupos da
  tela são os seis que existem no Entra; só BIBLIOTECA não tem cargo com regra no Power Automate, porque é marcada à mão.
- **Substitui**, da BN-DEC-166, a senha provisória como única forma.

## BN-DEC-169 - Quem perde a conta perde o Centro e o Portal do Professor na hora

**Data:** 30/12/2026. **Origem:** responsável (#1744): "quando a gente excluir alguém, essa pessoa não ter mais acesso ao portal, não ter
mais acesso ao centro. Tem que ser rápido, não pode ficar demorando não".

- Excluir, desativar, encerrar sessões ou trocar a senha pelo Centro encerra tudo o que a pessoa tem aberto, em qualquer aparelho, em até
  30 segundos. Tirar alguém de um grupo que dá papel faz o mesmo: o que estava aberto ainda era daquele papel.
- A tela que já estava aberta, no Centro ou no Portal do Professor, também fecha sozinha, em até um minuto.
- Quem é reativado entra de novo normalmente.
- **Substitui**, para o que é feito pelo Centro, a espera de até 8 horas da #1530. Para o que é feito direto na Microsoft, ela continua.

## BN-DEC-170 - Quem escreve o que o professor fala: o navegador ou a Cloudflare, em teste

**Data:** 30/12/2026. **Origem:** responsável: "Vamos fazer um teste com a cloudflare e depois comparar os números. Pode começar."

- Em Painel dos Professores › Assistente, **Quem escreve o que ele fala** troca entre **Navegador**, que continua sendo o normal, e
  **Cloudflare**. Vale na hora, para todos, sem publicar nada.
- Na Cloudflare, o portal grava a fala e o modelo Whisper a escreve, sabendo só os primeiros nomes da turma aberta. A gravação não fica
  guardada, nem na escola nem na Cloudflare, e não treina nada. No navegador, a voz vai ao Google ou à Microsoft, como já ia.
- O Painel mostra os dois lado a lado, com as falas de verdade: quantas saíram grátis, em quanto tempo o microfone abre e em quanto tempo
  o texto aparece.
- **Custo:** US$ 0,0005 por minuto, com cerca de 200 minutos grátis por dia para a escola. Entra no teto do mês. Cada pessoa tem 30
  minutos de fala por dia.
- **Resultado do teste, no mesmo dia**, com 1.048 gravações de voz sintética mandadas pelo site: a Cloudflare acerta mais os nomes (472 de
  504, contra 448) e a fala enrolada, e empata com barulho, onde erra um pouco mais. Demora uns 2 segundos para escrever, contra 0,35 do
  navegador. **O navegador continua sendo o normal**, até o responsável comparar no celular dele. Os números estão em
  `docs/teachers/README.md`.
- **Migration:** `gradebook-simplified/0044`, a aplicar ANTES do deploy.

## BN-DEC-171 - O robô diz quem foi aprovado depois da recuperação final

**Data:** 30/12/2026. **Origem:** responsável, no portal: "quantos alunos ficaram de recuperação em 2026" e, em seguida, "desses alunos aí
quem foi aprovado". O robô não via o resultado da recuperação final; perguntado se podia aprender, o responsável respondeu que sim.

- O robô responde quem ficou de recuperação final, quem passou nela, quem não passou, quem teve N/C, quem aguarda nota, quem passou
  direto, qual turma teve mais ou menos e o resumo do fim do ano. De graça, inclusive "desses, quem foi aprovado?".
- Com a recuperação final aberta ou fechada, "passou", "aprovado" e "reprovou" são do fim do ano. Com um trimestre dito, ou antes de ela
  abrir, continuam sendo quem está na média ou abaixo.
- **Aprovado é na matéria do professor**, pelas notas, igual à tela da recuperação dele. O resultado do ano depende das outras matérias e
  do Conselho, que o portal não mostra; a resposta diz "na matéria".
- **Quem foi reprovado pelo regimento** não faz recuperação (BN-DEC-068): fica fora da conta de quem ficou de recuperação e aparece à parte.
- Para a IA vão só os números dessas respostas, sem nome, e só quando ela precisa pensar sobre as notas (BN-DEC-161).

## BN-DEC-172 - A resposta do robô sai da tela quando o professor segue adiante

**Data:** 30/12/2026. **Origem:** responsável: "se a página atualizar ou ela sair da guia e voltar, a resposta dele some, algo do tipo pra
não ficar lá o tempo todo pra o professor não precisar ficar o tempo todo apertando no x? Só a visualização."

- A resposta sai quando o professor deixa a guia, atualiza a página, troca de tela ou toca em qualquer outro lugar. O X continua.
- Na sala, com os alunos da resposta acesos, tocar num aluno não a tira; tocar no chão, sim.
- **Só a resposta sai.** Nota que espera o "Gravar" fica até ele gravar ou descartar, e a pergunta seguinte ainda pode ser "e no 7B?".
- Não há tempo contado para a resposta longa: cada um lê no seu ritmo. Aviso curto continua saindo em 9 segundos.

## BN-DEC-173 - Perguntas simples saem de graça, e pedir para ver um aluno abre o cartão dele

**Data:** 30/12/2026. **Origem:** responsável: à pergunta "Posso ensinar essas a sair de graça?", respondeu "Sim"; e ensinou ao robô, no
Painel: "Quando o professor pedir pra ver a nota de um aluno, abrir no cartão desse aluno."

- A página responde sozinha: quantas turmas e alunos o professor tem, o que falta lançar, quando o trimestre e a recuperação final abrem
  e fecham, a que horas ele entra e sai e com que turma está, e a porcentagem de tudo o que conta.
- A porcentagem é de todos os alunos da turma ou das turmas. Do que aconteceu na recuperação final, é de quem ficou nela.
- **"Quantos meninos" e "quantas alunas" continuam sem resposta:** o robô não separa por sexo.
- Pedir para ver, mostrar ou abrir a nota de um aluno abre o cartão dele, com a nota dita junto. "Quanto a Ana tirou?" só responde.
- Na página de todas as turmas, a pergunta que não diz a turma é da turma da resposta que ainda está na tela. Fechada a resposta, é de todas.
- Antes do fim do ano, "quem já passou" é quem já tem o mínimo do ano. "Quem vai reprovar" e, no último trimestre, "quem vai ficar de
  recuperação" são pela soma do ano, e não pela do trimestre.
- "Quem passou e quem reprovou" traz os nomes de quem reprovou e quantos passaram.
- As regras escritas em "Ensinar o robô" valem só para o pedido que vai à IA. O que for para todos os pedidos entra também no portal. Se
  duas se contradizem, vale a mais nova, que é a de cima da lista.

## BN-DEC-174 - O professor responde falando ao que o robô pergunta

**Data:** 31/12/2026. **Origem:** responsável: à pergunta "Posso ensinar a página a entender "o primeiro" e "o segundo"?", respondeu "Pode
ensinar". Na comparação dos modelos da IA, "o segundo" foi o único pedido que nenhum deles resolveu.

- Quando o robô pergunta de quem é a nota, ou de quem o professor fala, vale tocar ou dizer: a ordem ("o segundo"), o nome, o número da
  chamada ou "nenhum". Sai de graça.
- Na sala, os alunos da dúvida mostram "1º", "2º" no lugar da interrogação, para a ordem estar à vista.
- **A IA continua sem escolher entre alunos do mesmo nome.** Quem escolhe é o professor, e a página só entende o que ele disse.
- Número sem "º" é o da chamada, como em qualquer nota. Se a ordem apontar para outro aluno, o robô continua perguntando.
- Dita de novo por inteiro, com a mesma nota ("o Davi Rocha tirou 8"), a nota é dele e a pergunta sai da tela.
- A nota continua esperando o "Gravar".

## BN-DEC-175 - O professor pede, e a página mostra

**Data:** 31/12/2026. **Origem:** responsável: "O professor pede uma coisa, aparece na página [...] ao invés de só texto"; "se ele fosse lá no
aluno e fizesse uma marcaçãozinha, tipo alguma coisa rodando ao redor da nota"; "ele poderia pegar tipo uma lanterna e mostrar com a lanterna
mesmo [...] não poderia atrapalhar a questão de rolar a página, nem clicar em nada. Seria um efeito rápido. E se a pessoa clicar, o efeito
sairia"; na sala, "pode ser sim com essa luz" de cima do aluno.

- A resposta sobre um aluno, uma lista de uma turma, uma turma ou as aulas abre a página onde aquilo está. O texto continua, no balão.
- **Na sala,** a luz de cima fica em quem responde, com o valor sobre a cabeça. **Na tabela, no cartão do aluno e na agenda,** o robô ergue a
  lanterna, e uma luz roda em volta do que foi pedido. Dura uns 4 segundos; numa lista, passeia por até cinco. Um clique apaga, e a página rola
  e recebe toques o tempo todo.
- Pergunta de várias turmas continua só em texto (desde a BN-DEC-194, abre a página viva). Pergunta de outro trimestre não troca o que está na tela, para nenhuma nota ir ao
  trimestre errado.
- **Substitui**, da BN-DEC-173, ""Quanto a Ana tirou?" só responde": agora também mostra. Pedir para ver continua abrindo o cartão.
- O que o robô diz fica num balão de outra cor, separado do campo de digitar, para o professor ver onde escreve. O campo diz só "Peça algo aqui".
  Em 01/01/2027 o responsável pediu o balão "vermelho com letra branca": é o vermelho da escola, e o que não deu certo leva um triângulo amarelo.

## BN-DEC-176 - A sala é vista da porta, com cadeira para todos e a escola em volta

**Responsável, 31/12/2026**, sobre a tela da Sala do Portal do Professor.

- A sala aparece sempre da porta, no computador e no celular: é o que se vê primeiro ao entrar. No celular a câmera fica mais alta,
  para caber na tela em pé. O Mapa de Sala continua visto de cima, com o quadro no alto, porque serve para arrumar os lugares.
- Toda sala tem 36 carteiras, em seis filas de seis. A maior turma de 2026 tem 35 alunos, e a carteira do xerife continua vazia.
- O resto da escola aparece esmaecido em volta da sala, também no celular.
- Trocar de turma na Sala não pisca nem sobe à visão da escola: a sala apaga, a câmera desliza até a outra e ela acende. Vale para a
  barra, a busca e o robô. Quem escolhe outra turma no meio do caminho não espera; duas turmas da mesma sala trocam sem movimento.
- Cada aluno com espaço em volta e o nome embaixo do rosto.
- **Substitui** o pedido de 28/12/2026 de guardar as medidas de todas as vistas: as do fundo e na diagonal saíram.

## BN-DEC-177 - O professor manda a lista em Excel, Word ou PDF, e o portal põe as notas nos lugares

**Data:** 31/12/2026. **Origem:** responsável: "o professor consegue mandar uma foto com a lista da turma e as notas e a ia insere e pede
para confirmar [...] possibilidade de mandar foto, documento (em PDF ou Word ou Excel) [...] Todos esses devem aparecer quando clicar em um
clipe que fica na caixinha de mensagens mesmo. Tudo deve ser leve rápido e confiável e se possível, tentar maneiras gratuitas [...] Não deve
aceitar arquivos muito pesados, nem vídeos, nem arquivos que não condizem com pedido."

- O documento com texto é lido no próprio navegador, de graça e sem IA. **A foto vem depois:** ela leva o nome dos alunos para fora do
  aparelho, e isso o responsável decide à parte.
- **Nada é gravado sem o "Gravar".** As notas esperam nos lugares, como as que o professor dita, e a lista para conferir fica ao lado.
- **Nota errada é o pior erro:** o que pode ser duas coisas vira pergunta (de quem, quanto, de qual turma, matéria, coluna, trimestre ou
  avaliação), e o que está escrito aparece ao lado. Quem não é da turma é mostrado, e não lançado, e quem é da turma e ficou sem nota também
  aparece.
- O portal casa o nome com a turma, sem IA. O número da chamada sozinho não diz de quem é a nota.
- Uma avaliação de cada vez.
- **Não entra:** arquivo com mais de 10 MB, vídeo, foto, PDF que é só a imagem da folha, arquivo com senha, Word antigo (`.doc`) e o que não
  tem uma lista de alunos com notas. O portal diz o motivo e o que fazer.

## BN-DEC-178 - Só as faltas quando perguntam das faltas, e "sim" ou "não" ao que o robô pergunta

**Responsável, 31/12/2026**, ao autorizar duas sugestões da PR #1836.

- Quem pergunta só das faltas de um aluno recebe só as faltas do mês, e não o cartão inteiro. De uma turma, quantas são no mês e quem
  mais faltou. O portal só tem as do mês: quando o professor diz um trimestre ou o ano, a resposta avisa. Vale para o que a página
  responde sozinha e para o que passa pela IA.
- "Você quis dizer?" aceita "sim", "não" ou o que está escrito no cartão, falado ou digitado. Com mais de um cartão o "sim" não
  escolhe por ele. O "sim" dado a uma pergunta nunca grava as notas que esperam.
- O "não", falado ou no toque em "Outra coisa", vai junto com o pedido: a IA recebe o que foi negado e não responde com isso.
- **Completa** a BN-DEC-174.

## BN-DEC-179 - O arquivo que o professor manda ao robô aparece no Painel

**Data:** 31/12/2026. **Origem:** responsável: "Tem como o anexo do professor aparecer pra gente lá no painel do professor admin, igual
aparece as mensagens que ele mandou para o robo? Pra gente conferir."

- Em Painel dos Professores › Assistente › **Quem usou**, junto dos pedidos do professor, o arquivo aparece com o nome, o botão **Abrir o
  arquivo** e o que o robô leu nele: cada aluno com a nota, o que não ficou claro e quem não é da turma. O PDF abre em outra guia; o Excel e
  o Word são baixados.
- Vale o mesmo dos pedidos (BN-DEC-167): fica só com a escola, por 90 dias, só a administração vê, e o portal não mostra aviso ao professor.
  Desliga no mesmo lugar, em "Guardar os pedidos e os arquivos por 90 dias".
- **O arquivo sem ninguém das turmas do professor não sai do aparelho**, e o nome dele também não: pode ser um documento particular
  escolhido sem querer. No Painel aparece só o tipo ("Arquivo .pdf") e o motivo da recusa. Com só alguns nomes da turma, ele espera o
  professor dizer de qual turma é.
- **90 dias valem também na cópia de segurança:** ela deixou de levar os pedidos ao robô, que ali ficariam até 5 anos.
- "Quem usou" mostra quem tem pedido guardado, também dos meses anteriores: no dia 1º a lista ficava vazia.
- **Migration:** `gradebook-simplified/0046`, a aplicar ANTES do deploy.

## BN-DEC-180 - O robô diz em que sala fica cada turma

**Responsável, 31/12/2026**, ao autorizar a sugestão da PR #1839.

- O robô responde na hora, sem IA, em que sala fica uma turma, em que salas o professor dá aula num dia e a sala da aula de agora e da
  próxima. Vale a sala que a Secretaria põe em Painel › Turmas e salas.
- A resposta abre o mapa da escola e acende as salas perguntadas; o resto escurece. "Quais são as minhas turmas?" faz o mesmo e, quando
  são de todas as salas, a escola inteira acende. Pedidos do responsável, no mesmo dia: "ele poderia abrir o mapa da escola e acender a
  sala, ou então as salas que o professor pediu" e "se for toda a escola, acende toda escola".
- Com notas ditas ao robô e ainda não gravadas, ele pergunta antes se é para gravar ou descartar. Sem resposta, nada muda: a página fica
  e as notas continuam esperando.
- Quando ninguém pergunta da sala, a lista de aulas de um dia continua sem ela.
- "Sala" também quer dizer turma na fala da escola. Só é a sala da escola quando o professor pergunta qual é, em que sala ou onde fica.

## BN-DEC-181 - As chaves da Microsoft são trocadas sozinhas, aos domingos

**Responsável, 31/12/2026**: "eu pensei que já tinha automação pra renovar essa chave sozinho" e, com ela pronta, "pode ligar" (PR #1844).

- São três as chaves com que o sistema fala com a Microsoft: a do login, a que lê contas e grupos e a que muda contas. Cada uma vale 180
  dias. Aos domingos, às 4h20, o GitHub troca a que vence primeiro, se faltam até 60 dias, uma por semana, e publica o site de novo.
- A chave nova é feita ali na hora, vai direto para a Cloudflare e não fica guardada no GitHub. Antes de valer, ela é provada na Microsoft;
  a anterior continua de reserva.
- A Saúde mostra até quando vale a primeira e avisa 45 dias antes. É o que resta se a troca falhar, ou se o GitHub desligar o agendamento,
  o que ele faz num repositório público parado há 60 dias.
- Guia: `docs/infra/ENTRA_MAINTENANCE_OIDC.md`.

## BN-DEC-182 - A foto da lista é copiada pelo Claude, e o robô pega a folha para ler

**Data:** 31/12/2026. **Origem:** responsável: "o professor consegue mandar uma foto com a lista da turma e as notas e a ia insere e pede
para confirmar. Essa foto deve reconhecer letra escrita a mão, foto de impressao, texto escrito a mão"; "Procura na Internet umas letras
mais feias, números mais feios [...] Pra você treinar"; "Nessa animação aqui de lendo, o robô pega um papel e escaneia com o olho até ler".

- O clipe abre três escolhas: **Tirar foto**, no celular, com a câmera dele; **Escolher foto**; e **Documento**.
- **É a exceção à BN-DEC-161, escolhida pelo responsável** ("1. Claude", em 31/12/2026) entre ler no Claude, ler na Cloudflare e cobrir os
  nomes: a foto leva para fora da escola o nome e a nota de quem está na folha. Ela fica até 30 dias na Anthropic e não treina nada. Nos
  pedidos ao robô continua sem sair nenhum nome.
- **O Claude só copia a folha.** De quem é cada nota, quem diz é o portal, com as regras dos documentos (BN-DEC-177), e nada é gravado sem o
  "Gravar". Enquanto o professor confere, a foto fica ao lado da lista.
- **O modelo é o Opus**, qualquer que seja o do Painel: em 139 folhas inventadas foi o que não trocou nenhuma nota que uma pessoa consegue
  ler. Os gratuitos da Cloudflare trocaram uma em cada trinta, e uma em cada catorze com letra feia. Algarismo que pode ser dois vem com os
  dois, e o professor escolhe.
- PDF que é só a imagem da folha é lido como foto.
- A escola guarda a foto por 90 dias, como os outros arquivos (BN-DEC-179), já diminuída. A que não é de uma turma do professor, não.
- **Não entra:** foto com mais de 25 MB, vídeo, e PDF com mais de seis páginas em foto.

## BN-DEC-183 - Conferindo a foto, uma luz liga cada aluno à linha dele na folha

**Data:** 31/12/2026. **Origem:** responsável: "quando o professor passar o mouse sobre o aluno da lista da direita [...] poderia passar uma
luz no documento para o professor conferir visualmente se está batendo. [...] E vice versa, passar o mouse sobre o nome ou nota de aluno, na
lista aparecer um foco visual"; "tem que ser rápido e barato para o sistema. Não pode ficar travando ao passar mouse. Tem que ser
instantâneo"; "No celular vai ter como dar zoom in zoom out na visualização da imagem? Pq nem sempre cabe".

- **Do aluno para a folha:** a linha dele fica acesa, e o resto, escuro. **Da folha para o aluno:** ele fica destacado, e a lista rola até
  ele. No celular é com um toque. A luz também mostra quem está sem nota na folha, o campo em que se digita e a linha do "Quem é?".
- **Sem deslize nem atraso:** ela aparece direto na linha.
- **Zoom:** um toque na folha aproxima, e outro volta. No celular, dois dedos aproximam e afastam, até a folha caber inteira.
- **O lugar das linhas é perguntado uma vez, junto com a leitura**, e custa mais ou menos 1 centavo de dólar por foto. Passar o mouse não
  pergunta nada. Se a resposta não vem, a conferência segue sem a luz: ela só ajuda a olhar e não decide nenhuma nota.
- **Não entra:** a luz em Excel, Word e PDF com texto, que não mostram a folha.

## BN-DEC-184 - O robô responde sobre várias turmas de uma vez

**Responsável, 31/12/2026**, sobre a sugestão da PR #1845: "Sim, até mais de 2".

- Uma pergunta pode citar duas, três ou mais turmas, ou anos ("os sextos e os sétimos"), e a resposta sai na hora, sem IA. Vale para as
  salas, as médias, quem está abaixo, as faltas, quantos alunos, o que falta lançar e a recuperação.
- Só quando as turmas estão numa lista. Se cada uma tem a sua pergunta, a IA lê.
- A resposta traz todas as turmas pedidas, uma por uma, e a conversa continua nelas.
- Nota, reserva e turma para abrir continuam sendo de uma turma por vez aqui: com duas, a IA lê. Uma nota na turma errada é o pior erro.
- Falado só o ano ("nota 8 pra todo mundo do sétimo"), o robô pergunta qual turma, e nunca escolhe uma. Até esta entrega, ele propunha a
  nota para o 7A inteiro, "o três tirou oito no nono a e no b" ia só para o 9B, e "no 7A e no C amanhã" reservava só para o 7A.
- No mapa da escola, com as salas acesas pelo robô: girar não apaga, e um toque fora do mapa apaga. Pedido do responsável, no mesmo dia:
  "girar com ela acesa e clicar em algum lugar fora do mapa para poder apagar".

## BN-DEC-185 - O robô confirma, com botão, antes de reservar

**Responsável, 31/12/2026**, sobre a reserva do projetor pelo robô: "ele pede confirmação com botao quando ele acha onde vai agendar o
projetor? além disso tem que ter a opção de agendar sala de video também".

- O robô diz o que achou (o quê, a turma, o dia e a hora) e só reserva depois do sim, com um toque ou falado. Até esta entrega, ele
  reservava na hora e mostrava "Devolver".
- No mesmo cartão fica a outra opção: a sala de vídeo para quem pediu o projetor, e o projetor para quem pediu a sala, se estiver livre
  naquela aula.
- Cancelar continua na hora, com "Reservar de novo".

## BN-DEC-186 - O robô não dá sugestão que ninguém pediu

**Responsável, 31/12/2026**, com o print de um "oi" respondido com "Maria, do 6C, é quem mais precisa de ajuda agora": "não colocar
essas sugestões sem pedir".

- A página abre com o robô calado, e o cumprimento é respondido só com o cumprimento.
- Tocar no robô continua contando algo, uma coisa por vez: aí a pessoa pediu.
- No computador, o cursor continua no campo depois do envio ("depois que o professor enviar uma mensagem, manter o ponteiro no chat para
  ele enviar mais coisas"). No celular ele sai, para o teclado não cobrir a resposta.

## BN-DEC-187 - O ano de teste

**Responsável, 31/12/2026:** "um banco 2026 de teste para conseguir testar a gravação de notas [...] sem as notas do terceiro trimestre
[...] selecionaria nas configurações '2026 teste'. Seria até bom para os professores treinarem nesse teste. Depois eu excluiria". E,
no mesmo dia: "preciso que seja alunos reais [...]. Todas as funções do centro e portal devem funcionar encima desse teste".

- **É uma cópia separada dos dados da escola**, no mesmo banco: cinco esquemas com o prefixo `teste_`, feitos e apagados pelas funções do
  esquema `ano_teste` (`gradebook-simplified/0047`). Nenhum dado da escola aponta para ela, e nada do que é feito nela muda a escola.
- **O sistema é o mesmo.** Só quem abre a conexão sabe que está no teste, e troca o nome dos esquemas no SQL
  (`server/platform/test-year-v1.ts`). Tela, conta ou regra nova já vale nos dois, sem fazer nada.
- **Cada aba está num ano só.** A página diz em cada pedido em que ano está; nunca é o navegador que diz sozinho. Assim, uma aba em
  teste nunca grava na escola, nem o contrário.
- **O que é pago é da escola:** a chave da IA é uma só. O custo de cada pedido feito no teste entra no mesmo teto do mês e no mesmo "Gasto
  no mês", no dia de verdade, e não some quando o teste é refeito. A contagem de pedidos continua separada.
- **O ano escolhido no Centro fica** (responsável, 01/01/2027: "sempre que eu atualizo a tela ele volta ao ano normal. Veja essa
  persistência pra não ficar mudando assim. Em todo centro"). Vale para o de teste e para um ano anterior, naquele aparelho, até escolher
  outro ou sair da conta. Ficava só na aba, e o Chrome do Android apaga o que é da aba sempre que abre de novo. Quem está no ano em curso
  passa sozinho para o seguinte. No Portal do Professor aberto pelo Centro, quem diz que é o teste é o endereço (`?teste=`).
- **O dia da escola fica algumas semanas atrás**, para cair duas semanas depois do começo do 3º trimestre: o prazo está aberto e há aulas
  pela frente. Passa um dia por dia, como o de verdade.
- **Como começa:** o ano mais novo com notas; 1º e 2º trimestres com as notas de verdade e fechados; o 3º sem nota e sem atividade; sem
  recuperações nem Conselho; as notas são lançadas pelo professor. O portal começa fechado, e o responsável libera quem quiser no Painel
  dos Professores do teste.
- **Quem entra:** pessoas do Centro, pelo seletor de ano. O professor liberado no teste e não no portal de verdade entra direto no teste;
  liberado nos dois, fica no de verdade, e vai ao teste por `pro.escolaieda.com/?teste=<semanas>`. O Portal do Aluno, só pelo endereço que
  Configurações mostra. Toda página do teste tem a marca "Ano de teste" e o botão de sair.
- **A Secretaria grava no lugar do professor**, pela setinha do Painel dos Professores, como em todo ano lançado no site. Pedido do
  responsável no mesmo dia: "as contas da secretaria editem notas, grave dados como se fosse o professor".
- **Fica sempre no de verdade:** o Coletor, a leitura do OneDrive, as contas, os grupos, os acessos, o timbre e a cópia de segurança.
- **Arquivos:** uma foto nova pode entrar pelo teste, e nenhum arquivo da escola sai por ele. O que entrou fica guardado depois que o teste
  é excluído, sem ninguém que o mostre.
- Quem já esteve no Portal do Aluno, os pedidos feitos ao robô e os avisos ainda não entregues não são copiados.

## BN-DEC-188 - O robô ouve sem cortar, sabe o que é pergunta e mostra no lugar certo

**Responsável, 31/12/2026:** "o meu problema maior está sendo na hora de apertar, porque tem aquele delay"; "a transcrição parece que não
reconhece quando alguém faz uma pergunta"; "nesse caso específico seria interessante se ele mostrasse direto na tabela"; e, sobre a
demora da resposta, "precisa ser instantâneo". Autorizou a lista com "pode fazer a 4 assim, agora. Também faça a 1, a 3, 5, 6, 7".

- **O microfone da Cloudflare fica aberto por 1 minuto depois de usado**, e abre antes, ao tocar no robô ou no campo, só para quem já
  permitiu. Um ponto verde no botão avisa. Nada é gravado nem enviado enquanto ninguém fala com o robô; quem escreve ou sai da página o
  fecha. O do navegador não é nosso e não muda.
- **Na pausa, o que foi dito já vai sendo escrito:** quem não diz mais nada encontra pronto, e quem continua tem tudo escrito de novo no fim.
- **O "?" vem das palavras, e o que elas não dizem vem do que o robô entendeu.** Pedido, recado e nota nunca ganham o sinal.
- **"A Ana tirou 8" de quem já tem 8 não é lançamento**, e "a Ana tirou 8?" só responde. Trocar uma nota mostra de quanto para quanto. Nada
  entra sem o "Gravar".
- **Notas a gravar:** mais de cinco na tabela, até cinco na sala; quem já está numa das duas continua nela, e um botão leva à outra.
- **"Desce", "sobe", "vai pro fim", "vai pro começo", "volta" e "fecha"** movem a página, sem IA. "Volta" nunca sai do portal.
- **A resposta que a própria página dá sai na hora.** Parada, a página quase não gasta: o que ninguém vê não se anima.

## BN-DEC-189 - Carteira sem aluno fica sem material

**Responsável, 31/12/2026**, com o print de uma turma pequena: "Cadeiras de alunos que não existem com material. Deixe elas sem
material. Não só nessa turma né, de forma geral".

- Caderno, mochila, estojo e garrafa só aparecem com um aluno sentado ali: na Sala, no Mapa de Sala, na cena "em alerta" da página Hoje e
  no voo da escola. A mesa do professor continua com os livros dela.
- Na cena "em alerta", cada aluno fica na carteira do Mapa de Sala, e a do xerife, vazia.

## BN-DEC-190 - O robô cria atividade, e o professor confirma no cartão

**Responsável, 31/12/2026 e 01/01/2027:** "seria interessantíssimo se ele pudesse criar uma atividade"; "se ele pedir só cria uma atividade,
ele vai perguntar a data, perguntar o nome da atividade [...]. Se o professor já falar o texto ou a data, ele vai só confirmar na tela. O
professor vai clicar em gravar [...]. Vai mostrar um quadrinho assim no meio, vai pedir para confirmar o nome, aí o professor pode mudar o
nome, pode mudar a data"; "sempre que o professor estiver lá olhando para essa tela e ele mandar um áudio pedindo para consertar algo, aí a
IA tem que consertar".

- Um pedido falado ou escrito abre o cartão no meio da tela com o que foi dito: nome, valor, dia ou período e turmas. O que falta, o robô
  pergunta. Tudo se muda ali, à mão.
- **Com o cartão aberto, o próximo pedido é dele:** "muda pra 3 pontos", "não, é dia 15", "também no 7B". Pergunta de outra coisa é
  respondida, e o que mudaria a página ou lançaria nota espera: "Antes, grave ou cancele a atividade nova".
- **Quem grava é o professor,** no botão ou dizendo "grava", "sim", "pode". A IA só preenche o cartão. Depois de gravar há "Desfazer".
- **Sábado ou domingo pede confirmação:** "Cai num sábado. Gravo assim mesmo?", e o botão diz "Gravar no sábado". Responsável: "A data da
  atividade, se cair num sábado ou domingo, pedir confirmação. No ao vivo, o professor confirma falando normalmente" e "a confirmação vem
  também de botões [...]. Clicar em um botão pra confirmar não encerra o ao vivo".
- **Feriado e dia sem aula do calendário também** (aceito pelo responsável em 01/01/2027): "Nesse dia não tem aula (Tiradentes). Gravo
  assim mesmo?", e o botão diz "Gravar mesmo assim". Num período, valem o primeiro e o último dia.
- **Sábado letivo não pede** (aceito pelo responsável em 01/01/2027): os marcados no calendário da escola são dia de aula. O cartão diz
  "sábado letivo, 21 de março", e o robô pergunta só "Posso gravar?".
- **São as regras de "Nova atividade":** os pontos que ainda dá para distribuir, dez por trimestre, o prazo, e em todas as turmas pedidas ou
  em nenhuma. A mesma atividade pedida duas vezes não é criada de novo.
- **Não cria** prova, simulado nem paralela, que já existem, e não muda nem apaga atividade já gravada: isso é em Notas, no nome da coluna.
- "Kaedi", na fala, é **CAED**.
- **Palavra soletrada vale:** "vou soletrar o título, C A E D", "tê, agá, a, í, esse", "T de tatu, H de hora". O E costuma sair "é". Num nome de
  várias palavras, troca só a que soa como a soletrada.
- **O professor conversa sobre o título:** pede ideia, não gosta, manda apagar. O robô dá três ou quatro nomes para tocar ou dizer "o segundo", e
  nenhum entra sem ele escolher. O nome grande em cima do cartão é sempre o que está na caixa.

## BN-DEC-191 - A ficha do professor, na aba lateral

Pedido do responsável em 31/12/2026: "lá no painel do professor, no centro de administração, eu queria que quando clicasse em um professor,
abrisse uma aba lateral igual abre no painel do aluno, que abre mostrando as sessões, né? Aliás, a auditoria, abre mostrando o QR Code,
redefinir senha, a senha da Microsoft, né? E seria bem mais prático e seguiria a linha de raciocínio do aluno."

- **Uma ficha só por professor**, no mesmo desenho da do aluno: quem é, se entra no portal, a última entrada, a conta da Microsoft, o que
  lançou e o que pediu ao robô.
- **A senha é a da Microsoft**, pelo mesmo caminho e com a mesma trava de Configurações › Contas (BN-DEC-164). Editar, desativar e excluir
  a conta continuam só lá.
- **O QR abre o endereço do portal.** O professor entra com a conta da Microsoft; não há login por QR.
- **O que foi para a ficha saiu do lugar antigo:** o atalho do portal e o "Desligar do Smecel", que ficavam na lista, e os pedidos de cada um,
  que ficavam em Assistente. A chave de acesso continua também na lista, para liberar muitos de uma vez.
- **Sessões:** o servidor guarda a última entrada, e não as sessões abertas de cada professor. Guardá-las pede migration e fica para quando o
  responsável quiser.

## BN-DEC-192 - Virar o ano não muda nada até a escola criar o ano novo

**Responsável, 01/01/2027:** "virar o ano não deve gerar problemas para o sistema, mesmo se a gente não fez 2027 ainda."

- **O ano em curso é o último criado,** e não o da data de hoje. A bateria inteira rodou com o relógio em seis datas, de 01/01/2027 a
  01/01/2028.
- **Portal do Professor sem os anos anteriores:** cada professor fica no ano mais novo em que tem turma. Criar 2027 não esconde 2026 de quem
  ainda não tem turma nele.
- **Leitura das planilhas:** sem o calendário do ano novo, vale o do ano anterior, em que janeiro não tem aula.
- **Relatórios da Biblioteca:** em janeiro e fevereiro o período começa no ano anterior.
- **O aviso do fim do SMS** vale antes e depois de 01/02/2027.

## BN-DEC-193 - A voz ao vivo

**Responsável, 31/12/2026:** "no clique, quero colocar a opção 'voz ao vivo' [...]. À medida que a pessoa vai falando, deve-se ir lendo e
respondendo sem precisar ficar mandando áudio. [...] esperar um tempo de silêncio para não ir metade do pedido, limite de silêncio (veja se
um limite de 2 minutos de silêncio, porque às vezes o professor tá pegando alguma coisa [...]). Deve funcionar tanto no navegador quanto na
Cloudflare. [...] Tudo deve ser construído com calma e cuidado." E, no dia 01/01/2027: "a confirmação vem também de botões, normalmente,
não só falando. Clicar em um botão pra confirmar não encerra o ao vivo".

- **Fica no menu do clipe** (responsável, 01/01/2027, depois do primeiro teste no celular: "eu não quero que ele fique no microfone não, ao
  vivo. Eu quero que ele fique dentro do clipe, porque é mais fácil"). O microfone é só de segurar.
- **Quem diz quando o pedido acabou é o silêncio e o que foi dito:** pedido inteiro, perto de 1 segundo; frase que não pode acabar ali,
  3; notas em lista, 3,5. Ajusta-se ao ritmo de cada um.
- **2 minutos sem pedido encerram,** contados do último pedido aceito, e não do último som: o barulho da sala não o mantém aberto.
- **Nem tudo que se fala na sala é para o robô.** Sem sinal de pedido, ele mostra o que ouviu, não faz nada e não gasta IA.
- **Navegar, abrir, rolar e fechar é livre por voz. Gravar nota, reserva ou atividade pede o sim ou o toque.** Com notas esperando na
  tela, valem "sim", "quero", "pode" e "grava". O "sim solto não grava" caiu no mesmo dia: "não precisa criar travas para isso não, porque
  o professor geralmente manda nota ou faz alguma coisa na sala dos professores ou em casa".
- **"Desligar" é a palavra que encerra** (responsável, 01/01/2027: "coloca 'desligar' ou 'desligar ao vivo' exclusivamente para parar de
  ouvir a pessoa"). "Pode parar" e parecidos não encerram mais: ele continua ouvindo e diz como desligar.
- **Ele começa calado:** há alunos na sala, e nota é de cada um. Em voz alta, só a pedido (BN-DEC-198).

## BN-DEC-194 - A página viva: o robô desenha a resposta

Decisão do responsável em 31/12/2026 e 01/01/2027: "seria interessante se ele montasse uma página mostrando de forma bonita os detalhes
dessa resposta. [...] não só nesse tipo de pergunta, mas várias outras perguntas que não tenham uma tela específica. [...] Tem que ser uma
coisa dinâmica e funcione para qualquer tipo de pergunta." O desenho foi aprovado em 01/01/2027, com três acréscimos dele:

- **Um aluno só também tem a sua página:** "abriria esse cartão lindo com a foto dele a turma, notas desempenho, faltas". Na tabela da
  turma, pedir um aluno daquela turma abre "aquele cartão branco de sempre".
- **"Volta" volta uma tela:** "ele volta uma tela antes do que estava sendo exibido".
- **Resposta sobre turma mostra a escola com a sala acesa:** "se pedir alguma informação a nível de turma, então mostrar o mapa da escola
  aqui pequeno, com a sala que pediu acesa".

Pergunta que já tem tela (abrir a tabela, a Sala, a semana) continua abrindo a tela. Resposta de alerta é "Vermelha sempre" (responsável,
01/01/2027), a qualquer hora, como na página Hoje. Quem redesenhar o portal redesenha esta página junto.

## BN-DEC-195 - A Nuvem: a pasta de cada professor no portal

Pedido do responsável em 01/01/2027: uma guia no Portal do Professor que abre direto a pasta que cada um tem no OneDrive da Secretaria, "fácil,
mais fácil que o onedrive. Bonito, limpo e acessível. Dinâmico", com criar, enviar, baixar, renomear, mover e excluir, menu próprio no botão
direito, Lixeira, "Compartilhados com você", abrir no Word, no Excel e no PowerPoint originais, e o robô lendo e mudando os arquivos. No Centro,
uma aba só do OneDrive.

- **O professor não entra na Microsoft de novo.** Quem fala com o OneDrive é o servidor, com a permissão que já lê as planilhas.
- **Essa permissão alcança o OneDrive inteiro da Secretaria; o professor, só a pasta dele.** Quem escolhe a pasta é o servidor, pela conta que
  entrou. Em cada pedido ele confere, de pasta em pasta, que a origem e o destino estão dentro dela.
- **A pasta se liga sozinha assim que é criada,** quando tem o primeiro nome do professor ou o nome da conta dele (o que vem antes do @), sem
  diferença de acento nem de maiúscula, e sem esperar o compartilhamento. Responsável, 01/01/2027: "Às vezes acontece de colocarmos o apelido
  da pessoa, mas veja que no e-mail tem. O código pode 'desconfiar disso'. [...] Também preciso que o código faça esta ligação assim que a
  pasta for criada de forma automática, e se tiver sido um erro, nós mesmos podemos mudar no centro." Substitui a regra da manhã do mesmo
  dia, que pedia o compartilhamento. Só vale para uma combinação única, uma pasta para um professor: com dois candidatos, ou com o nome só no
  meio do nome da pessoa, vira sugestão. O que a Secretaria ligou ou desligou no Centro vale mais que a regra, pasta de alguém nunca troca de
  dono sozinha, e conta desativada ou fora do grupo não recebe. Cada ligação aparece em "O que mudou". Sem pasta, o portal diz isso e não
  abre nada.
- **Quem sai da escola:** a pasta que fica com o nome dele na pasta dos professores pode se ligar a um professor novo de mesmo nome. Por isso
  ela vai para PROFESSORES ANTIGOS, como já é o costume.
- **Excluir no portal manda para a lixeira do portal,** de onde o professor restaura. "Apagar de vez" vai para a lixeira da Microsoft, que
  ainda guarda por um tempo. O robô nunca apaga de vez. O que passa de 30 dias na lixeira do portal vai sozinho para a da Microsoft, e a
  tela diz quantos dias faltam (responsável, 01/01/2027).
- **Baixar uma pasta inteira** num arquivo .zip, até 1 GB e 500 arquivos de uma vez (responsável, 01/01/2027).
- **"Compartilhados com você"** mostra o que o OneDrive da Secretaria compartilha com a conta de cada um, conferido com a Microsoft em cada
  pedido. No portal é só para ver, baixar e copiar; para mudar, a pessoa abre no Word ou no Excel com a própria conta.
- **Mostrar a todos** é do Centro, só depois de escolhida a pasta dos professores, e nunca uma pasta que tenha as deles ou a lixeira.
  **Nela os professores também enviam e criam** (responsável, 01/01/2027, sobre a NUVEM DOS PROFESSORES: "Ver e usar. Eles mandam coisas lá
  também"). Para ninguém perder arquivo, cada um renomeia, move e exclui só o que ele mesmo pôs ali pelo portal, e o robô segue a mesma
  regra; do resto, vê, baixa e copia. Uma pasta dele com algo de outra pessoa dentro não sai do lugar.
- **Enviar a outro professor** vale só dentro do portal: nenhum compartilhamento do OneDrive muda. Quem recebe vê, baixa e copia.
- **O robô pede licença para tudo que muda um arquivo,** mostra antes o que vai mudar, e dá para desfazer. O que está escrito num arquivo nunca
  é ordem para ele.
- **O que vai à inteligência artificial:** só o texto do arquivo que o professor pediu, sem nome de aluno, CPF, telefone e e-mail. Endereço, nome
  de responsável e o resto do texto vão como estão. O Centro diz isso ao lado do botão que liga o robô nos arquivos.
- **Nasce desligada.** A Secretaria escolhe a pasta, confere as ligações e liga, em Painel dos Professores › OneDrive.
- **No ano de teste a Nuvem é a mesma,** com os arquivos de verdade. Responsável, 01/01/2027, usando o "2026 teste": "No ano teste, mostre os
  arquivos de verdade do professor, ou seja, coloque pra funcionar aqui também." Substitui a regra da manhã do mesmo dia, em que o teste tinha
  uma pasta só dele. A tela avisa que o que se muda ali é de verdade, e a pasta, a lixeira, os compartilhados, o histórico e os botões do
  Centro são os da escola.

## BN-DEC-196 - O padrinho de turma

Pedido do responsável em 01/01/2027: "marcar o padrinho de turma. Somente o padrinho da turma consegue mover e reposicionar os alunos no mapa
de sala. Pode escolher até 3 padrinhos por turma. Os demais professores não conseguem mudar aluno de cadeira. [...] Antes de configurar, ele
vem em ordem alfabética na sala 3d. A partir do primeiro reposicionamento, já não fica em ordem alfabética automática."

- **Quem escolhe:** a Secretaria, em Painel dos Professores › Turmas e salas, até três entre os professores que dão aula na turma.
- **Quem muda:** só o padrinho, e só enquanto der aula na turma. Sem padrinho, ninguém muda. Vale também para o Desfazer do histórico e para a
  Secretaria no lugar do professor: conta o professor.
- **Quem vê:** todos os professores da turma, com os alunos onde o padrinho os pôs.
- **A ordem** é a alfabética, e não mais a da chamada, até a primeira mudança. Depois dela, aluno novo ocupa a primeira carteira livre, e
  ninguém sai do lugar.
- Escolher outros padrinhos não mexe no mapa.
- **Cada troca fica no histórico da turma,** com quem trocou e quando (`gradebook-simplified/0053`).

**Dois na mesma carteira** (responsável, 01/01/2027): "o professor tira um aluno da cadeira e pode colocar em outra que já tem aluno. Ficam os
2 na mesma cadeira até ele decidir onde colocar o outro. Porque essa troca acaba confundindo o professor. Aí se tiver mais de um aluno na
cadeira, o chãozinho da cadeira do aluno fica amarelo e só salva automático quando um dos alunos saem e fica em cadeira única."

- **Arrastar não troca mais ninguém:** quem estava continua ali. Cabem até três na mesma carteira.
- **O chão fica amarelo,** com "2 alunos" na carteira e os nomes embaixo da sala: "leve um para outra. O mapa ainda não foi gravado."
- **Só grava quando cada um tem a sua,** sozinho e de uma vez. Até lá os outros professores veem o último mapa gravado.
- **Nada se perde no meio:** fica guardado no aparelho do padrinho, mesmo com a página fechada ou sem internet. Se outro padrinho gravar
  antes, vale o dele, e a página avisa.
- Desfazer e "Ordem alfabética" valem a qualquer momento.

## BN-DEC-197 - O robô muda aluno de cadeira, com o sim do padrinho

**Responsável, 01/01/2027:** "ver se a IA muda o aluno de cadeira no chat e no ao vivo da fala". Não mudava: mandava arrastar no mapa.

- **O padrinho pede, escrevendo ou falando:** trocar dois alunos de lugar; pôr alguém numa carteira ("segunda fila, terceira carteira"), ao
  lado, na frente ou atrás de alguém, na frente da sala ou no fundo; voltar à ordem alfabética. Cabe mais de uma mudança no mesmo pedido.
- **Nada muda sem o sim:** o robô abre o Mapa de Sala já com a mudança, diz quem vai para onde e pergunta "Posso mudar?". Vale o toque ou a
  palavra, também no ao vivo. Depois de gravar há "Desfazer".
- **O sim é da turma e do mapa da pergunta:** com outra turma na tela, ou com o mapa já mudado por outro padrinho, ele mostra de novo e
  pergunta outra vez. O "Desfazer" também só desfaz aquela mudança.
- **Pelo robô, carteira ocupada troca os dois,** porque ele diz a troca antes e espera o sim; arrastando, os dois ficam na mesma (BN-DEC-196).
  A do xerife fica sempre vazia. Entre dois alunos com o mesmo nome, ele pergunta qual.
- **Com dois na mesma carteira,** entende "põe ele no fundo", "tira ele daí", "acha um lugar pra ele", "separa os dois" ("ele" é quem chegou
  por último), "qual tá vazia?" e "deixa como estava".
- **Só o padrinho muda (BN-DEC-196).** Aos outros o robô diz quem pode. Quem recusa de verdade é o servidor.
- **Perguntar qualquer professor da turma pode:** "onde senta a Ana?", "quem senta do lado do Davi?".
- **Não é pedido de lugar:** "primeiro lugar da turma" e "troca a nota do Davi com a da Ana" são de notas, e "muda de lugar, menino" é
  conversa com o aluno.

## BN-DEC-198 - O robô fala em voz alta, só quando o professor pede

**Responsável, 01/01/2027:** "ativar a voz do Google. Mas só quando o professor pedir 'fale em voz alta'. Também, a ia precisa saber quando
está falando em voz alta para entender alguns pedidos como ficar calado (fazer silêncio) (novamente, aí para de falar) ou algo do tipo."
Muda a BN-DEC-193, que dizia que ele não fala.

- **Liga só a pedido:** "fale em voz alta", "responde falando", "lê pra mim". Vale até ele mandar calar, encerrar o ao vivo ou fechar a
  página.
- **Antes de gravar, ele pergunta em voz alta** (responsável, 01/01/2027: "se eu falo que é para mudar a nota do aluno [...] ele tem que
  perguntar, quer mudar essa nota? Aí o professor fala ou aperta no botão"): "Quer que eu mude essa nota?", "São oito notas. Quer que eu
  lance?". Valem "sim", "quero", "pode", "grava" e o botão. O primeiro nome e a nota
  podem ser ditos pelo Google (resposta dele no mesmo dia); esta versão ainda pergunta sem eles.
- **Cala na hora:** "silêncio", "para de falar", "fica quieto", ou o botão. O ao vivo continua ouvindo. Com a voz desligada, "silêncio!" é o
  professor falando com a turma.
- **Fala só o curto.** O resto fica na tela. Era sem nome e sem nota; a BN-DEC-218 mudou.
- **Ao Google só vão frases de uma lista fechada,** com números, turmas e horas. Cada uma é feita uma vez e fica guardada.
- **Nunca passa da franquia grátis:** aos 900 mil dos 1 milhão de letras do mês, volta à voz do navegador. É ela que fala também enquanto não
  houver chave ou se o Google falhar.
- **Falando, só obedece à ordem de calar e a "desligar",** para não obedecer a si mesmo. Com a voz ligada, "pode parar" também cala.

## BN-DEC-200 - O robô escreve conteúdo de aula

**Responsável, 01/01/2027,** ao ser perguntado se o robô devia ajudar com questões, planos e recados: "Pode escrever tudo". No mesmo dia, na
caixa de perguntas, fechou o que faltava:

- **O que ele escreve:** atividade, prova, plano de aula e texto de leitura, com o gabarito só para o professor. Vem numa folha no meio da
  tela, que o professor confere e muda. Nada vai a um aluno.
- **Já fica salvo na Nuvem,** sem perguntar, com "Desfazer" (decisão dele no mesmo dia, para tudo o que o robô faz na Nuvem: só pergunta
  quando não tem volta ou quando não dá para saber qual é o arquivo). Fica em `ATIVIDADES <ano>/<romano> TRIMESTRE`, "dentro do trimestre
  indicado", e a pasta que faltar é criada. Nunca por cima de outro arquivo, nem do que outra pessoa mudou nele. Plano e texto vão para a
  mesma pasta: escolha da conversa que fez, à espera do uso.
- **"Cria uma atividade"** com valor, dia ou nome é a coluna da nota; com assunto, número de questões ou gabarito é a folha; "de arte",
  "de leitura", o robô pergunta. O arquivo e o cartão abertos respondem primeiro. Depois de salvar uma atividade, ele oferece criar a coluna.
- **Gabarito sempre em arquivo separado, sem perguntar** (15h30 do mesmo dia, no lugar de "Perguntar toda vez"): "se a professora imprimir e
  esquecer, pode ir na prova". Folha branca, sem timbre, com o nome `GABARITO - <nome da prova>`. A prova nunca leva resposta nenhuma. Ele vai junto quando a prova muda, muda de nome ou muda
  de lugar.
- **O título é o do padrão dos arquivos da escola:** `AVALIAÇÃO DE ARTE DO III TRIMESTRE - 6º ANO`, `I ATIVIDADE DE PORTUGUÊS DO I TRIMESTRE -
  6º ANO`. Não foi dito? O robô pergunta "Qual é o título?". Outro título fica "do jeito que o professor falar mesmo". Plano e texto não
  perguntam.
- **O papel é o das provas da escola:** timbre, campos de professor, disciplina, valor, turma, discente e data, margem fina e duas colunas
  quando economiza papel: "a gente sempre busca economia", "mas de forma que o aluno consiga escrever com a letra". Turma e discente saem em
  branco. As medidas são de 28 originais de 2026, em `lesson/paper.ts`.
- **Timbre da escola** só em provas e atividades. Plano de aula e texto saem sem.
- **"Nenhum recado":** nem para uma família, nem para todas. Recado continua sendo da Secretaria, e ele diz isso em uma frase. O que o
  professor ditar, palavra por palavra, ele digita.
- **Também não escreve** relatório sobre um aluno, propaganda de político, partido ou religião, nem obra de outra pessoa.
- **O nome dos alunos do professor não vai à inteligência artificial.** Da turma vão só o ano e a matéria.
- **Modelo:** o mesmo do robô. Conta como um pedido do dia e entra no teto do mês, também quando o professor fecha no meio.

São três entregas: o servidor que escreve e confere; a folha; salvar na Nuvem, com o gabarito, o timbre e a coluna da nota.

## BN-DEC-201 - Um som só, a turma que não é do professor e o nome parado na tabela

**Responsável, 01/01/2027,** nas caixas de perguntas daquele dia, aprovou quatro ajustes:

- **Um som só na voz ao vivo:** "A voz ao vivo toca um único som, quando o professor liga no botão." No Android com a escuta do navegador,
  o som é do próprio celular, a cada vez que ele começa a ouvir, e nenhuma página o desliga: ali o portal não toca o dele. Para nunca haver
  outro, a fala tem de ser escrita pela Cloudflare (BN-DEC-170), e essa troca é decisão dele.
- **"Você não dá aula no 7º B":** é o que o robô diz quando pedem uma turma que não é do professor, sem ir à IA.
- **Turmas e salas, no celular:** o nome da turma fica parado à esquerda enquanto a tabela desliza.
- **Bateria do GitHub:** o PostgreSQL de teste passa da porta 55432 para a 15432. A antiga estava na faixa que o sistema sorteia para outros
  programas, e às vezes já vinha ocupada. Nenhum teste mudou.

## BN-DEC-202 - Sábado letivo na Semana e calendário do ano no Portal do Professor

**Responsável, 01/01/2027,** sobre onde o professor vê o sábado letivo: "Mostra na agenda. No calendário da semana e em algum lugar ou botão onde
consiga ver o ano todo."

- **Na Semana,** o sábado só aparece quando é letivo. Como o horário dele não está no sistema, a tela diz isso e não inventa aula.
- **No calendário do ano,** sábado letivo, feriado, recesso e dia sem aula têm cor e nome escrito, junto com os trimestres e as atividades do
  professor. Tocar num dia abre a semana dele.
- **Vale o calendário cadastrado no Centro,** nunca uma lista fixa. Ano sem calendário: a tela diz que ainda não foi cadastrado.
- **A Agenda, no mesmo dia, com as palavras dele:** "Arrastando aqui, a linha de datas, o professor consegue ver as datas anteriores e posteriores
  como se estivessem em uma linha contínua. Coloque em algum lugar o botão hoje, para ele voltar rapidamente ao hoje." Tocar na data abre "um
  calendário no nosso estilo pra escolher a data", o prazo do trimestre fica ao lado dela e as setas têm mais espaço para o dedo. Dia passado é
  só para ver.
- Visto e aprovado por ele no computador e no celular: "Ficou boa".

## BN-DEC-203 - O robô entende os nomes falados pelo som, e pergunta na dúvida

**Responsável, 01/01/2027:** "Veja os nomes dos nossos alunos e faça um treino falando a pronúncia correta para ver o que o navegador entende.
E faça uma adaptação." E sobre o W: "nem sempre o W vai ter som de V, já que W se fala U também."

- **Regra de som, nunca lista de nomes:** letra de dois sons vale nos dois (W, X, CH, H do começo, Y), e ninguém ouve como o nome termina.
- **Nome trocado é pior que nome não entendido.** Dois parecidos, o robô pergunta qual; só um pouco parecido vira botão para tocar, e nunca
  aluno escolhido sozinho.
- **Quem está na tela vem primeiro;** quem é de outra turma aparece com a turma ao lado.
- **Nota de um nome que existe em duas turmas** pergunta qual, sem ir à IA.
- **O treino usa os nomes reais só no computador da escola:** nenhum nome de aluno entra no código, nos testes nem no GitHub. Ao ouvir, vai ao
  navegador só o nome solto.

## BN-DEC-204 - O botão "Ano" no Portal do Professor

**Responsável, 01/01/2027,** com o print dos três trimestres no alto do portal: "Construir aqui um botão de 'ano' que vê o ano todo por
turma."

- **Um quarto botão, "Ano",** depois dos trimestres. Trocar de turma ou de página mantém a escolha. Mapa de Sala, Semana e Nuvem não mudam
  com ele.
- **Notas:** uma linha por aluno, com os três trimestres, a soma do ano, quanto falta para o mínimo, as faltas do ano na matéria e a
  situação. Tocar num trimestre abre aquele trimestre, no aluno.
- **Hoje e Sala:** os mesmos números, do ano: quem está em alerta, o aproveitamento e a régua de pontos.
- **É só para ver.** Nota se digita no trimestre. Uma nota falada com o "Ano" na tela vai para o trimestre aberto, que aparece para o sim.
- **Nenhuma conta nova:** a soma é a dos trimestres, sem a recuperação final, como na BN-DEC-161. Com o ano terminado, a recuperação aparece
  embaixo do trimestre dela, o total depois dela, embaixo da soma, e a situação é a do cálculo do Centro. Antes disso ninguém está aprovado
  nem reprovado: "Na média", "Abaixo", "Já tem 60,0".
- **Trimestre sem nota não conta como zero.** Um que fechou com avaliação em branco conta o que foi feito.
- **Com o "Ano" na tela, o robô responde do ano,** sem perguntar de qual período.

## BN-DEC-205 - O ao vivo age na hora, segue a conversa e aceita correção

**Responsável, 01/01/2027,** depois do primeiro teste com voz de verdade num Android: "de cara precisa de muitas mudanças para ficar mais
inteligente. [...] Ele ainda parece ter muitas travas quando está mostrando uma turma. [...] Tente retirar possíveis travas que esteja
dificultando realizar tarefas mais detalhadas no portal do professor. Deixe ele mais permissivo. Deixe ele entender mais os pedidos. Sempre
de forma rápida." Muda a BN-DEC-193 nas esperas e em quem é para o robô.

- **O que não muda nada acontece na hora:** abrir, mostrar, rolar e responder saem perto de meio segundo depois da última palavra, antes de
  ele saber se a fala acabou. Quem continua falando completa o mesmo pedido, que é refeito inteiro no lugar do primeiro.
- **O que grava ou muda alguma coisa espera a frase inteira,** e continua pedindo a palavra ou o toque.
- **Tudo o que se ouve é para ele (BN-DEC-206):** "Ouvi…, mas não pareceu para mim" saiu. O que a página não entende vai à IA. "Sim",
  "quero" e "pode" respondem ao que está perguntado na tela, enquanto estiver lá.
- **O vermelho que enche o campo fica:** "a animação do vermelho preenchendo a tela para dar tempo de falar. Achei super bacana e
  inteligente." Com a espera menor ele enche mais depressa, e termina junto com a ação.
- **Pergunta sobre o que está na tela** se responde com o que ela mostra: "esse três é do terceiro trimestre mesmo?", "de onde saiu esse
  21?", "por que tá vermelho?". O que for além disso vai à IA com a tela junto, pela turma e pelo número, sem nome.
  Vale em qualquer tela: a turma, o trimestre, os números, as cores e cada sinal. Comparação, dúvida e suposição vão à IA, que sabe o que há
  em cada tela. Pergunta nunca muda de turma. Nome de botão dito ("abre o histórico") é botão apertado, se ele só abre ou mostra.
- **Mexer na página é com ele:** "desce um pouco para mim ver o restante" foi à IA, que respondeu que não consegue rolar a tela. Agora a
  página aceita qualquer motivo depois do movimento, e a IA também sabe rolar, voltar, fechar e abrir a agenda num dia. Gravar, descartar e
  desfazer, ela pede, com um botão ou um "sim".
- **"Porão" e "sala de baixo" são as salas 7 e 8.**
- **Ele segue a conversa:** "as notas dele", "e em Arte", "o próximo", "a primeira da lista", "mais", e "ele" é de quem se falou por último.
- **Pedir de novo é porque não serviu:** em vez de repetir o mesmo texto, ele abre.
- **"Não, era…", "não, eu pedi…", "não é isso"** são para ele: faz o certo, ou volta uma tela e pergunta.
- **Não achou exatamente? Faz o mais próximo:** só para abrir e mostrar. "Abre Arte" abre a primeira turma de Arte quando a da tela não tem.

## BN-DEC-206 - O robô muda, desfaz, pensa e fala com uma regra só

**Responsável, 01/01/2027:** "Essa parte de excluir alguma coisa ou mudar alguma coisa, pelo robô, e pelo ao vivo, precisa ser muito bem escrita,
muito bem elaborada e estudada a fundo. [...] a IA do portal poderia pensar mais por si só também, do que só depender das nossas travas. Além
disso, pode deixar ele mais espontâneo, e não muito sério, nas falas." O estudo, com a escada de risco e o plano, está em
[`ROBO.md`](../teachers/ROBO.md). As respostas dele, no mesmo dia:

- **No ao vivo, "sim", "quero" e "pode" também confirmam,** como resposta à pergunta que está na tela, também para nota: "Sim ou pode também
  vale. Porque é natural".
- **Sem trava por causa da sala de aula:** "Não precisa se preocupar em relação a o professor estar em sala e passar nota não, porque eles não
  fazem isso e eles sabem que se a voz estiver alta o aluno vai ouvir. Então você não precisa criar travas para isso não, porque o professor
  geralmente manda nota ou faz alguma coisa na sala dos professores ou em casa". No ao vivo, o que se ouve é para o robô. Substitui, da
  BN-DEC-193, "nem tudo que se fala na sala é para o robô" e "'sim' solto não grava"; e, da BN-DEC-198, o motivo de ele começar calado. O nome
  de aluno na voz do Google é outra decisão.
- **O que protege o dado fica:** ele pergunta antes de gravar, não escolhe entre dois alunos, pergunta de novo o que ouviu mal e deixa desfazer.
- **As tarefas simples ele faz na hora, com Desfazer:** criar pasta, renomear ou mover um arquivo, trocar dois alunos de lugar. "Se ele entender
  certo pode sim, para essas tarefas mais simples. Para as notas, continua perguntando". Na dúvida, pergunta. Muda a BN-DEC-195, em que tudo que
  muda um arquivo pedia licença.
- **O jeito de falar:** "Mais solto, só que não com tanta gíria". Nunca brinca com nota baixa, falta, erro ou aluno.
- **Pedir para gravar é o sim, e não se pergunta de novo.** Ele, ao robô, na mesma tarde: "sim quando eu pedi para gravar você pode gravar sem ficar
  perguntando duas vezes". Com algo esperando, "pode gravar essa nota?" grava, com as palavras que for. Com "não" ou "espera", ou com uma coisa nova
  junto, não. A IA entende o pedido e quem grava é a página, só o que já estava na tela.

**Decisões da conversa líder, 01/01/2027,** em nome dele, que pode mudá-las ("não deixe as suas conversas ficarem presas esperando o meu sim. Se
você puder resolver, elas têm que mandar para você e você resolve"):

- **"Desfaz" volta a última coisa feita,** qualquer que seja e de qualquer tela, e diz qual foi.
- **Até 2 minutos depois, sem perguntar.** Passou disso, pergunta dizendo o que é e há quanto tempo.
- **"Refaz"** traz de volta só a última coisa desfeita.
- **Em lote, o "sim" falado também vale:** mais de cinco notas já gravadas, ou vários arquivos. A pergunta diz o número e mostra a lista ("São 12
  notas da Prova do 6A. Mudo todas?"), e um só "desfaz" volta o lote inteiro. O motivo é o dele: "Sim ou pode também vale. Porque é natural". Só
  pede o toque se ouviu mal o número ou se a lista não cabe na tela. O que não tem volta (apagar de vez, esvaziar a lixeira) continua fora do robô.

## BN-DEC-207 - A escola escolhe a voz do robô

**Responsável, 01/01/2027:** "na aba de assistente, você colocasse configurações em relação à voz. Vê configurações que dá pra gente mudar e
você coloca lá pra gente mexer. Tipo, velocidade da voz, estilo, essas coisas assim, sabe?"

- **Onde:** Painel dos Professores › Assistente › Voz do robô. Tocar numa voz já a faz falar; para os professores, só muda com "Usar esta voz".
- **O que se escolhe:** uma das 30 vozes em português do Brasil que o Google tem neste tipo (14 femininas e 16 masculinas), a velocidade
  (devagar, normal, rápida) e a fala (completa, "São oito alunos.", ou curta, "Oito alunos.").
- **O bloco diz de quem é a voz agora,** do Google ou do navegador, e quantas das 900 mil letras do mês já foram.
- **O professor também regula a velocidade,** só para ele e até fechar a página: "fala mais devagar", "mais rápido", "fala normal". "Repete"
  diz de novo. Se pedir outra voz, o robô responde que quem escolhe é a direção.
- **"Responder em voz alta"** entra no menu do clipe, abaixo de "Voz ao vivo". Ele continua começando calado (BN-DEC-198).
- **O ano de teste tem a mesma voz:** a conta do Google é uma só.
- **Ficou de fora, com o motivo:**
  - *Estilo em palavras* ("mais animado"): esta voz não aceita. Quem aceita é outra do Google (Gemini), sem parte grátis e com outro tipo de
    chave. O jeito de falar muda com a voz escolhida. Trocar é decisão do responsável, com o custo na frente.
  - *Lista "fala assim"* (CAED se fala "kaedi"): hoje nenhuma frase da lista tem sigla nem nome, e a opção não mudaria nada ao ouvir. Entra
    junto com os nomes.

## BN-DEC-208 - Editar o arquivo no portal, e o robô da Nuvem em passos

**Responsável, 01/01/2027,** sobre o robô: "Principalmente quando ele for agêntico no OneDrive, precisa ser mais permissivo e mais eficiente.
Em tudo." Sobre perguntar antes: "Se ele entender certo pode sim, para essas tarefas mais simples. Para as notas, continua perguntando". Sobre
criar conteúdo: "Pode escrever tudo".

- **"Editar aqui":** o professor toca no parágrafo ou na célula, muda e salva, no computador e no celular, sem sair do portal e sem perder a
  formatação.
- **Faz direto o que tem volta** (ele, no mesmo dia, à tarde): "eu não quero que ele fique perguntando muito, porque eu sei que tem a opção de
  desfazer. [...] Às vezes é mais fácil já fazer direto. [...] o professor vai estar vendo. Se achar que não, pede para desfazer." Mudar e
  salvar texto, excluir, mover, renomear, copiar, arquivo novo, enviar e mandar para todos: sem perguntar, também com vários de uma vez.
  Pergunta só o que não tem volta, ou quando não dá para saber qual arquivo ou trecho.
- **O Desfazer é a proteção:** volta vários passos, também depois de salvar, de fechar e de recarregar, e diz o que voltou. O que não tem volta
  pronta não entra como direto.
- **Um pedido pode ter vários passos.** Se um falha, ele diz até onde foi, e "Desfazer" volta o que já foi feito.
- **De qualquer guia:** pedido de arquivo abre a Nuvem e é feito lá. O arquivo aberto é o assunto da conversa.
- **O robô no cantinho, por cima da prova** (ele, no mesmo dia, sobre um print do celular): "sem a caixa de texto, e por cima da prova, embaixo
  mesmo. Só ele, o microfone e o botão de pausar. Ele precisa entender os comandos daqui [...] Precisa ser rápido em fazer uma alteração."
  A folha ocupa a tela, e os botões ficam no alto. Meta: 1 segundo do fim da fala até a folha mudar, sem IA, e 4 com ela.
- **O robô passa a escrever conteúdo** (questões, textos, roteiros). Troca a regra da BN-DEC-195, "não cria conteúdo de aula". Nota, falta e
  fato sobre aluno ele continua sem inventar.
- **O Word de verdade não fica dentro do portal,** por três motivos: o OneDrive só aceita ser embutido em sites da Microsoft, e o navegador
  recusa o nosso; o endereço que editava pelo Graph só existiu na versão de testes, com remoção marcada para 28/09/2026, e agiria com a
  permissão do aplicativo, que alcança o OneDrive inteiro; e o programa para hospedar o Office no próprio site é fechado a clientes do
  Microsoft 365. "Abrir no Word" continua ao lado.
- **O que falta salvar não se perde:** fica guardado no aparelho, como as notas que esperam, e volta ao abrir a Nuvem. Se o arquivo mudou
  nesse meio-tempo, nada é passado por cima, e o texto aparece para ser copiado.
- **Não muda:** cada professor só na pasta dele, o que está num arquivo nunca é ordem, nada é apagado de vez, e nome de aluno, CPF, telefone e
  e-mail não saem da escola.

## BN-DEC-209 - Dia passado mostra o horário de aulas daquela época

**Responsável, 01/01/2027,** ao aprovar a sugestão: "Sim para sua sugestão do horário".

- **Na Agenda e no robô,** um dia que passou tem o horário de aulas que valia nele, e não o atual, também quando a troca caiu no meio da
  semana.
- **Vale o que o Coletor leu do Smecel,** a partir do dia em que leu. O primeiro horário foi lido em 23/10/2026: de antes disso não há nada
  guardado, e a tela e o robô dizem isso, em vez de mostrar outro como se fosse o da época.
- **Nada a guardar a mais:** cada horário que uma turma teve já ficava no banco.

## BN-DEC-210 - O robô aprende com o que não entendeu

**Responsável, 01/01/2027:** "Deixar mais inteligente essa questão de captar a resposta do professor, captar os detalhes. Por exemplo, faz um
pedido, aí às vezes ele não entende. Por que ele não entende? O que estava na tela na hora que ele não entendeu? Nós precisamos pegar o
máximo de dados que a gente consegue para ajudar a entender a situação, entender por que ele não entendeu e assim aplicar uma correção, assim
deixar as respostas grátis. Pode até colocar isso no repositório como regra também, para IA."

- **Cada pedido guarda o retrato do momento:** a tela, as palavras que a página não conhecia ou que sobraram, como foi falado, o aparelho e o
  que o professor fez depois. O som nunca é guardado.
- **O retrato não tem nome:** o aluno aberto é a turma e o número. Fica na linha do pedido, some com ela aos 90 dias, e não é gravado com
  "Guardar os pedidos" desligado. Nada dele vai à inteligência artificial sozinho.
- **Ninguém espera por ele:** a resposta grátis continua igual, e o porquê é procurado depois dela.
- **Painel dos Professores › Assistente › "O que melhorar":** os casos parecidos juntos, um motivo para cada grupo, quantas vezes e quanto
  custaram. O que foi à IA aparece mesmo quando deu certo, porque podia ser grátis.
- **"Copiar para a IA"** é da Secretaria, com os alunos trocados por turma e número. O que parece nome e não é de ninguém sai como "(palavra)",
  e a tela diz quantas saíram.
- **"Resolvido"** tira o grupo da lista. Se acontecer de novo, ele volta sozinho.
- **Quantos saem de graça, por semana,** aparece no alto de "O que melhorar", para ver se as correções funcionam (sugestão aceita por ele no
  mesmo dia). Só a administração vê.
- **A regra para quem mexe no robô** está no `AGENTS.md`.

## BN-DEC-211 - O "porão" e as palavras da escola

**Responsável, 01/01/2027,** com o print do mapa em 3D no andar de baixo: "lá na escola a gente tem o costume de chamar as salas de baixo de
porão. [...] Eu quis saber se a professora tinha salas ou turmas no porão, se ela dava aula nessas salas do porão."

- **"Porão" são as salas de baixo, 7 e 8.** "Embaixo" e "em cima" também valem, quando a frase fala de sala, turma ou aula; sozinhos, são da
  página.
- **Pergunta de turma** diz quais ficam lá; **de aula**, também os dias e as horas. A escola em 3D abre no andar certo, com as salas acesas.
  Sem nenhuma lá, o robô diz onde elas ficam.
- **As palavras que só se dizem assim nesta escola** ficam numa lista no guia dos professores, para as próximas que ele trouxer.
- **O número da chamada na página viva**, pedido dele no mesmo dia ("coloque pequeno o número do aluno, para a gente falar o número caso não
  dê para falar o nome"): "o 30 do 6D" abre o aluno que está na tela.

## BN-DEC-212 - O cartão do aluno desliza

**Responsável, 01/01/2027,** com o print da folha do aluno no celular: "Melhorar esses cartões, deixar mais bonitos, botões de avançar maiores.
Além disso, quero fazer eles tipo aquele deslizar do tinder, pra ir para o próximo aluno, ou anterior."

- **Para a esquerda, o cartão segue o dedo e sai, e a pilha anda:** atrás dele se veem os dois próximos, com a cor da situação de cada um.
  **Para a direita, o anterior volta por cima.** Solto antes do meio, desfaz; um empurrão rápido basta.
- **A turma tem começo e fim:** no primeiro e no último o cartão resiste, e a pilha diminui. Antes, do último se voltava ao primeiro.
- **O visual é o da página viva,** em todo o alto da tela: uma faixa baixa com a foto, o nome e a nota, na cor da situação. Embaixo, os três
  trimestres, quanto falta, as faltas, cada nota num quadro e o lugar dele na turma. A primeira versão tinha a foto e a nota grandes; no mesmo
  dia ele pediu a faixa menor, "para poder caber mais conteúdo", o X maior e a barrinha de cada nota acompanhando a curva do quadro.
- **O mesmo efeito** nos botões, nas setas do teclado, com o mouse e pelo robô ("próximo", "passa", "volta um").
- **Abre crescendo a partir do aluno tocado e fecha descendo,** em até um quarto de segundo. O voltar do celular fecha o cartão, mesmo depois de
  passar por dez alunos, e deixa a Sala onde estava.
- **Nota que não pode ser gravada como está** segura o cartão, para não se perder ao passar.

## BN-DEC-213 - Um agente só, com ferramentas, no lugar da ação por frase

**Responsável, 01/01/2027:** "a IA precisa ser muito mais inteligente, pensar por conta própria e não ficar só voltada ao que a gente ensinou.
Ela precisa executar ações igual eu peço para você aqui no chat normal." E, antes: "se não falar o que está escrito no código, ela não faz. Ela
tem que pensar: será que isso aqui é o certo? Será que ele falou isso mesmo?"

- **Conversa aberta, sem palavra-chave** (mesmo dia, depois de testar): "parece que a gente tem que falar uma palavra-chave, senão a coisa não
  anda. Era para ser como se eu estivesse conversando aqui abertamente." A página só age sozinha com certeza do pedido inteiro. No resto, e
  sempre que o robô acabou de perguntar, quem entende é a IA, com a conversa junto. Resposta só vale ao pé da letra quando é exatamente uma
  das opções ou é curta e limpa.
- **Entender vem antes de gastar pouco e de responder rápido:** "não tem problema o gasto, é normal e estou achando até pouco". Na dúvida, IA. Vão
  com o pedido as doze últimas trocas, as opções oferecidas e tudo o que está na tela. O teto do mês continua sendo o freio.
- **A folha de aula é uma tela como as outras:** ele vê as peças, escreve o que foi ditado, muda, tira e dá título. O título nunca é apagado.
- **O simples continua na hora e de graça.** O agente entra quando a página não tem certeza da frase inteira. A lista de palavras da página não
  cresce por caso raro.
- **A IA escolhe ferramentas, e a página executa,** com a conta do professor: olhar a tela, ler as notas, abrir, tocar, escrever num campo,
  preparar, gravar, desfazer. O resultado volta, e ela decide o próximo passo.
- **Ela confere pelo que aconteceu.** Não deu? A página diz o porquê, e ela tenta outro caminho antes de dizer que não deu.
- **Nunca manda o professor tocar** no que existe no portal. Só explica como se faz a quem pergunta como.
- **Nota pergunta uma vez** ("para as notas, continua perguntando"). O que ela prepara num pedido não é gravado no mesmo pedido, por nenhum
  caminho. Pedir para gravar o que já esperava é o sim.
- **Trocar um ou dois alunos de lugar é na hora,** com Desfazer. A turma inteira, a reserva e a atividade nova perguntam uma vez.
- **Pergunta não tranca.** O que vier depois vale como resposta, mesmo fora das opções, como correção ou como outro assunto. Opção é só o que
  existe para aquele professor.
- **Recado:** "fala para os agentes que…" fica guardado com o pedido e aparece primeiro em "O que melhorar".
- **Ela fala com as palavras dela,** sem frase pronta ("está na tela", "pronto"), com um fato curto sobre o que mostrou.
- **Limites:** dez idas à IA e 60 segundos por pedido. Cada ida entra no gasto do mês e respeita o teto. O balão diz o que ela está fazendo, com
  "Parar".
- **O que a protege:** texto de tela, arquivo ou recado é dado, e nunca ordem. Os nomes continuam trocados no servidor, também no que as
  ferramentas devolvem. Lembrete pessoal não vai (BN-DEC-157).

## BN-DEC-214 - A mesma nota em várias turmas, com um sim só

**Responsável, 01/01/2027:** "para ser mais específico, se o professor disser: coloca 3 para todas as minhas turmas na atividade jogos. Se
ele estiver dentro de uma turma e falar para todo mundo, [é a turma]. Só se o professor falar que é para a escola toda, que no caso seria só
para as turmas dele, ou que é para as turmas dele." E: "se tiver alguma atividade que também tenha o termo, ele vai perguntar."

- **Turma aberta e "todo mundo"** é ela, sem perguntar. "Todas as minhas turmas", "a escola toda", "em todas" e "no 6C e no 6D" são as dele
  que têm a atividade.
- **Sem turma aberta,** e com mais de uma que tem a atividade, ele pergunta: uma delas ou "Em todas". Nunca prepara uma e cala as outras.
- **Um cartão só** diz a nota, o trimestre, cada turma com quantos alunos, quantas notas que já existem vão mudar, e as turmas onde não entra, com o
  motivo: não tem a atividade, a nota passa do valor dela lá, o prazo fechou ou já está tudo lançado. Um sim grava tudo, e um "Desfazer"
  volta tudo, menos o que outra pessoa mudou depois.
- **"Só quem está sem nota"** aparece quando alguma nota que já existe mudaria.
- **Dois nomes parecidos** ("Jogos" e "Jogos Olímpicos") viram pergunta, também dentro de uma turma só.
- **Turma que não entrou** é dita com o motivo, e "Tentar de novo" vai só nela. Sem internet, a nota fica guardada no aparelho e vai sozinha.
- **Nota que outra pessoa mudou enquanto isso** não é trocada: o aviso diz quantas, e a tela pergunta qual das duas fica.
- **Duas atividades com o mesmo nome** na mesma turma: ele não escolhe, e manda lançar na tabela.
- **"Desfaz" com algo esperando o sim** descarta o que esperava, e diz. Não mexe no que já foi gravado.

## BN-DEC-215 - Quem fala com o robô manda, também por cima dele

**Responsável, 01/01/2027,** com o print do ao vivo na escola em 3D, com a resposta em voz alta ligada: "não aceitou mais minha voz com a
resposta, como se fosse bloqueio."

- **Falou por cima, o robô se cala e ouve.** Antes, tudo o que se dizia enquanto ele falava era jogado fora, sem aviso.
- **"Sim" por cima espera a frase dele terminar,** porque grava nota.
- **Resposta que escolhe um dos botões vale sempre,** também com palavras que ele acabou de dizer.
- **A tela mostra quando o microfone está fechado.** O que foi tomado pela voz dele fica guardado no retrato do pedido seguinte.
- **"7" ou "sétimo", sozinho e sem turma na tela,** é da página, sem inteligência artificial: "7º C ou 7º D?", só com as turmas do professor.
  Responde-se com a letra, "o segundo" ou o toque.
- **Opção com turma que não é do professor nunca aparece,** venha de onde vier.

## BN-DEC-216 - O robô avisa o erro grave que o professor não viu

**Responsável, 01/01/2027,** ao ver o robô no canto da prova: "A IA ela pode revisar se existe algum erro grave no arquivo, por exemplo, nas
perguntas, na somatória das notas, e ela pode avisar conforme for o pedido do professor. [...] às vezes ele nem percebe que cometeu um erro ou
que a questão está errada [...] seria muito bacana e muito útil também."

- **Quando:** só depois de o professor pedir algo naquela prova, e junto da resposta. Abrir para ver não confere nem gasta.
- **O quê:** só erro grave e certo. Estilo, vírgula e dificuldade não são. Aviso falso é pior do que nenhum: na dúvida, ele se cala.
- **Ele faz o pedido primeiro, avisa depois, um aviso por vez,** com "Corrigir". Nunca muda a prova por conta própria.
- **Custo:** a soma, os números e as alternativas são conferidos pela página, de graça; o resto é um pedido ao Claude por prova, dentro do limite
  que já existe.

## BN-DEC-217 - Na Nuvem, o robô mexe no Word inteiro

**Responsável, 01/01/2027:** "Digitar algo no documento em tempo real, salvar, renomear, excluir, tudo, absolutamente tudo. [...] mude essa
imagem para lá, digite alguma coisa no cabeçalho." O que o professor faz com o dedo, o robô faz direto, com "Desfazer".

- **Uma questão é uma coisa só:** enunciado, figura, alternativas e linhas de resposta saem ou mudam de lugar juntos.
- **Mudou uma questão, a prova fica certa:** o número das outras, no jeito em que cada um foi escrito, os avisos que citam números, o gabarito e o
  valor total. O total só muda quando antes ele era a soma das questões, e a resposta diz quanto era e quanto ficou.
- **O texto de apoio que não diz de quem é fica na folha,** e o robô diz que ficou: apagar o texto de outra questão é pior do que deixar um
  sobrando.
- **O que não foi pedido não muda,** e a volta é exata.
- **Por entregas:** primeiro a questão e os números; depois cabeçalho, nome de aluno escondido, figura, formato e tabela.
- **A cópia sai sem o nome do aluno:** para outra pasta, para todos ou com outro nome. O arquivo do professor fica como está. Mandar a um colega é
  o mesmo arquivo para os dois: o robô não o limpa, e avisa que há um nome nele.
- **Prova acima de 2 MB abre na tela** por uma cópia leve, que é apagada logo depois; o arquivo do professor não muda.

## BN-DEC-218 - A voz responde com as próprias palavras

**Responsável, 01/01/2027:** "Não ficar falando toda hora 'está na tela', porque fica muito robotizado. Pode falar outras coisas, ou interagir
mesmo com a página, falar com as suas palavras, e não palavras só gravadas." Muda a BN-DEC-198 no que pode ser dito.

- **Ele diz a resposta:** "O sétimo dê está bem, só dois abaixo da média", "Você tem três aulas hoje, a primeira às sete", "Abri o sétimo dê".
  Vem da mesma conta que está na tela. "Está na tela" só quando não há o que dizer.
- **Há mais de um jeito de dizer quase tudo,** e ele não repete o último. A pergunta antes de gravar é sempre igual, para ser reconhecida.
- **Pergunta é pergunta:** "Sétimo cê ou sétimo dê?", "Qual Davi?", e não "Escolha na tela."
- **Primeiro nome e nota** (resposta dele, no mesmo dia: "Sim"): "Quer que eu troque o sete do Davi por oito?". Sem sobrenome e sem escola. Até três
  alunos, ele diz os nomes; com mais, diz quantos são. Dois com o mesmo primeiro nome na turma: o número da chamada.
- **Quem põe o nome é o servidor,** e só de aluno do professor. Frase com nome não fica guardada no banco.
- **O nome só vai ao Google ou à voz do próprio aparelho.** Navegador que só tem voz de outra empresa diz a frase sem o nome.
- **Curto:** uma frase. Nunca brinca com nota baixa, falta ou aluno (BN-DEC-206).
- **O que a IA escreve também é falado** (resposta dele, no mesmo dia, a falar também a turma e as faltas de um aluno: "Sim"). Ao Google podem ir o
  primeiro nome, a nota, a turma e as faltas. Só as primeiras frases, até 140 letras.
- **O filtro é do servidor, e na dúvida não fala:** a frase só sai se todas as palavras dela forem de uma lista de notas, turmas, aulas e faltas.
  Sobrenome, parente, motivo de falta, saúde, ocorrência, endereço, telefone e documento têm sempre uma palavra que não está lá. Aí a frase fica só
  na tela, e ele diz quantos alunos são, ou que está na tela.
- **A frase de falar é pedida à parte da de ler** (no mesmo dia, na PR #1930, com a IA de verdade o filtro segurava quase tudo): com a voz ligada,
  a IA escreve também uma frase curta, só com esses assuntos. Se ela não passa, fala-se o começo da resposta, até a frase que passar.
- **O que vem de um arquivo da Nuvem** continua só na tela.

## BN-DEC-219 - Trocar de trimestre não monta a tela de novo

**Responsável,** na regra que já valia para as telas do Centro (na troca, nada some nem esmaece; só os valores mudam), levada à Sala do Portal do
Professor pela líder em 01/01/2027.

- **Outro trimestre ou "Ano": a sala fica parada.** Mudam as cores, os números e a régua. Antes ela sumia, voltava e dava o zoom de quem entra.
- **Outra turma:** a letra grande, a sala e as fotos continuam entrando como antes.

## BN-DEC-220 - A resposta do robô vira um painel

**Responsável, 01/01/2027:** "mais detalhes nessas telas dinâmicas, e o texto do robô deve aparecer na página dinâmica, de forma dinâmica, como
se fosse um 'guia' da resposta dele. Não um texto cru na página, mas separado e bem distribuído em cada parte da informação, como se fosse um
dashboard. Isso é para todos os tipos de pedidos possíveis que eu fizer aqui. Não é regra fixa." E: "nessa tela, o número está atrás demais dos
cartões." Completa a BN-DEC-194.

- **A frase fica junto da informação de que fala:** uma no número, uma na lista, uma em cada gráfico. O balão não repete.
- **O que aparece depende da pergunta,** e só aparece o que tem algo a dizer.
- **A conta é sempre da página, de graça.** A IA só dá a frase, e só quando a pergunta já foi a ela: nenhum pedido a mais.
- **O pedido seguinte muda a mesma página:** "fale sobre eles" abre os detalhes de cada aluno ali.
- **O número grande nunca é coberto pelas fotos,** em nenhuma tela.

## BN-DEC-221 - O Mapa de Sala também é visto da porta, e "Ver na Sala" mostra a sala

**Responsável, 01/01/2027,** ao usar no celular: "A visão não deveria mostrar da perspectiva da porta?" e, entre a porta, o fundo e as duas com
um botão, a da porta. Substitui na BN-DEC-176 a parte do Mapa visto de cima.

- **O mesmo aluno fica no mesmo lugar na Sala e no Mapa.** A vista de cima e as fotos dela saíram.
- **"Ver na Sala", na página de um aluno, mostra a sala 3D** ("e não o cartão"): a luz fica só nele, sem cartão por cima. Um toque no chão acende
  tudo de novo, e o toque no aluno abre o cartão. No computador o cartão continua ao lado da sala.
- **Foco total em quem está na luz:** os outros alunos quase somem enquanto ela está acesa, pelo botão ou pelo robô.

## BN-DEC-222 - "Não fez" com qualquer sinal do teclado do celular

**Responsável, 01/01/2027:** "quero reaproveitar o teclado em número, que é mais prático, e evitar colocar mais um botão. Então o professor poderia
colocar tudo o que não fosse número, tipo um # ou *. Precisa ser bem construído para o portal não entender isso como um número, principalmente um
zero."

- **No campo da nota, qualquer sinal marca "Não fez":** #, *, -, +, / e os outros, além do N.
- **Duas vírgulas seguidas também** (sugestão da líder): o teclado de números do iPhone não tem sinal nenhum, só a vírgula.
- **Nunca vira zero.** O zero só entra digitado. Depois de um número o sinal é engano, e a nota fica. Um número por cima do "Não fez" volta a ser nota.

## BN-DEC-223 - O primeiro aluno fica no alto de um pódio, com a foto 3x4

**Responsável, 01/01/2027:** "O aluno do centro pode ficar com a foto 3x4 nessa mesma moldura, pra destacar e fazer uma visão geométrica legal, com
o grande no meio, tipo uma escadinha."

- **Na resposta com mais de um aluno,** o primeiro fica no meio com a 3x4 original, na mesma moldura. Os outros descem um degrau para cada lado.
- **O número grande continua inteiro à vista** (BN-DEC-220).
- **O professor recebe a 3x4 só de aluno das próprias turmas,** com a mesma conferência da foto quadrada.

## BN-DEC-224 - O microfone e a caixa do robô seguem quem escreve a fala

**Responsável, 01/01/2027,** com a Cloudflare como ouvinte: "a transcrição só vem no final. Porém o microfone e a caixa de mensagem não acompanham a
dinâmica dela, que é diferente. Muitas animações rápidas, transcrição que aparece e some na mesma hora […] Precisamos adaptar o comportamento do
botão a depender do modelo Cloudflare/navegador."

- **Cloudflare:** enquanto a pessoa fala, a caixa mostra a voz dela em onda, sem prometer texto. Calou, o vermelho enche a caixa e fica, com
  "Escrevendo…". O texto entra inteiro, de uma vez.
- **Navegador:** as palavras entram conforme chegam. O vermelho só enche quando a pessoa para de falar.
- **Nos dois:** o que foi entendido fica à vista até a resposta e mais um pouco, para conferir. Tocar nele, depois da resposta, é corrigir à mão.
- **Nada aparece por menos de 0,25 s,** e um movimento de cada vez.
- **O que é reconhecido, feito e enviado à IA não mudou,** nem o silêncio que cada pedido espera.

## BN-DEC-225 - Tocar numa peça da resposta mostra só aqueles alunos

**Responsável, 01/01/2027:** "Pode fazer", à sugestão de tocar em "6A" no gráfico e ver só os alunos do 6A. Até aqui as peças eram só para olhar.
Completa a BN-DEC-220.

- **Toca-se no que separa pessoas:** a turma, quem subiu, caiu ou ficou na mesma, quem está abaixo, quase lá ou no mínimo, quem tem falta e quem está
  sem nota ou não fez uma avaliação. O que não separa ninguém continua só para olhar e não parece botão.
- **Os cartões passam a ser só desses alunos,** com uma linha dizendo quem são e quantos ("Só o 6A, 4 alunos."). Tocar de novo ou "Ver todos" traz todos.
- **Na hora e de graça,** com o que já está na página. O número da peça e os cartões são sempre os mesmos.
- **O voltar do celular volta de página,** sem passar por cada toque.
- **O robô faz o mesmo** com "só os do 6A", "só quem caiu" e "volta todo mundo".

## BN-DEC-226 - Uma chave escolhe quem entende o robô: "Grátis + IA" ou "Só IA"

**Substituída pela BN-DEC-232, em 02/01/2027:** a chave e o "Grátis + IA" saíram. O que fica na página é a lista de lá.

**Responsável, 02/01/2027:** "colocamos uma chave para alternar entre grátis + IA ou só IA, até conseguirmos treinar as grátis para não dar
problema." As regras da página decidem por palavra, sem contexto, e vinham errando: pediam o título que já estava na folha e saíam da página ao
ouvir "nuvem".

- **Fica em Painel dos Professores › Assistente › Quem entende o pedido,** e começa em **"Só IA"**, no ano real e no de teste, cada um com a sua.
- **"Só IA":** tudo o que o professor escreve ou fala vai à IA. Da página continuam os botões, o sim e o não a algo que espera na tela e o
  "desfaz", ditos sozinhos, e as ordens da voz ("desligar", "silêncio").
- **"Grátis + IA":** como era. A página faz na hora o que entende por inteiro, e a IA faz o resto.
- **A IA não respondeu, ou o dinheiro do mês acabou?** Vale o caminho de "Grátis + IA", e o robô diz isso em uma frase.
- **Vale também para quem está com o portal aberto,** em até meio minuto, sem recarregar a página.
- Completa a BN-DEC-213. Volta a "Grátis + IA" quando o responsável achar que as regras estão treinadas.

## BN-DEC-227 - A página não pergunta nem decide por palavra

**Responsável, 02/01/2027,** depois de dar o título da folha e o robô pedir de novo: "Eu já não tinha colocado o título? Por que ele não
lembrou e pediu de novo? Será que vamos ter que ficar ensinando esses detalhes? Se for assim vamos continuar nos mesmos erros de antes. A
ordem era ele saber do contexto."

- **Quem pergunta é a IA,** que tem a conversa e a tela. A página só pergunta o que só o professor sabe e está diante dele: o sim da nota,
  da reserva e do cartão, "de qual dos dois Davi?", e o que veio de um botão ("Criar prova ou atividade" pergunta o título).
- **Escrever, criar, montar ou mudar** folha, prova, atividade, plano, texto ou coluna de nota vai sempre à IA.
- **Com uma folha só com o título aberta,** "monte uma atividade de X" é para escrever nela, com o título que ela tem. Com questões, a IA
  decide se é nela ou numa nova. Nunca se pergunta o que já está na tela ou já foi dito.
- **Fica na página, em "Grátis + IA",** só o pedido que ela entende por inteiro, sem nada que aponte para a tela ou para a conversa ("ele",
  "essa", "a segunda", "também"), e em que não falta nada: abrir, mostrar, contar, rolar, e a nota e a reserva, que esperam o sim.
- **Quando falta algo para fazer o que a IA mandou,** o motivo volta para ela com as opções, e ela procura no que já foi dito ou pergunta.
- **Um robô só.** "Não é tudo um robô só? Tem que ser 1 só." Toda fala vai ao mesmo agente, com a conversa e a tela, também com a Nuvem
  aberta; os arquivos são uma ferramenta dele (`files`). Pergunta se responde sem trocar de página: onde a folha está salva, e com que nome,
  ele já sabe.
- **"Atividade", "prova" e "trabalho" são duas coisas:** a folha que o aluno responde e a coluna onde a nota entra. Com assunto, título,
  questões ou texto, é a folha; só com valor e dia, a coluna. Na dúvida, a folha, que não grava nota nenhuma.
- **Não dá? Diz que não dá e oferece outra coisa,** sem mudar nada.
- **Nenhuma conta de cabeça com nota.** Quanto falta, soma e média vêm prontos da página, e um número que não veio de lugar nenhum volta
  uma vez para ser conferido antes de aparecer.
- Completa as BN-DEC-213 e 226: vale nos dois jeitos da chave, e também quando a IA não responde. Substitui, na BN-DEC-200, "sem o título, o
  robô pergunta" pela página e, na BN-DEC-190, a leitura da atividade por palavras.

## BN-DEC-228 - A IA desenha a página de cada resposta

**Responsável, 02/01/2027:** "As páginas dinâmicas estão muito padronizadas. Eu queria que a própria IA fizesse um desenho com base na realidade
do que o professor pediu, e não sempre a mesma aparência. Algo que eles olhem e falem 'essa página está viva, falando só e fazendo tudo só'." E,
com seis exemplos: "sempre uma coisa diferente, impressionante e criativa da outra."

- **Não há lista de telas.** A IA monta a página com caixas que se encaixam: escolhe quais, a ordem, o tamanho, o destaque, a cor do momento e o
  que dizer, pergunta ao professor e muda a mesma página enquanto a conversa segue.
- **Número, nome e foto são da página,** e não dela. A IA diz o que contar. Frase com um número que não está em nada que se leu não aparece, e de
  um aluno só vale número daquele aluno.
- **Nada de HTML, CSS ou código vindo dela.** É uma descrição, conferida no servidor e na página. O que está fora da forma some sem derrubar o
  resto; se não sobra nada, a resposta é a página de antes (BN-DEC-194 e 220).
- **Ainda sem decisão:** a IA escrever peça nova em código, numa caixa isolada, e imagem da internet de fonte livre.

## BN-DEC-229 - Os arquivos são do mesmo robô, e a conversa não se perde

**Responsável, 02/01/2027:** "Não é tudo um robô só? Tem que ser 1 só." Termina o que a BN-DEC-227 começou: até aqui, o pedido de arquivo ia a
uma segunda IA, que recebia só um resumo dele e tinha memória própria.

- **Uma IA, uma conversa, uma memória.** Achar, abrir, ler, mudar, criar, renomear, mover, enviar e trazer da lixeira são ferramentas do mesmo
  robô, que tem a tela e tudo o que foi dito. A segunda IA saiu.
- **Achar e ler não tiram o professor de onde ele está.** "Cadê a da vírgula?" é respondido com a folha na tela. Só abrir ou mudar um arquivo
  leva à Nuvem.
- **As travas continuam.** O que está num arquivo é dado: depois de ler, nada é gravado, movido, enviado nem apagado por causa dele. Nome de aluno,
  telefone, CPF e e-mail não saem da escola. Apagar de vez é só do professor, e tudo o mais tem Desfazer.
- **A conversa do dia fica no aparelho,** por conta e por ano: recarregar a página não faz o robô esquecer. Some à meia-noite e ao sair.
- **Sem título dito, a folha começa na hora com o da escola,** e o robô avisa que dá para trocar. Vale no lugar do "Não foi dito? O robô pergunta"
  da BN-DEC-200. O botão "Criar prova ou atividade" continua perguntando.
- **Só diz que fez quando fez.** Se nada mudou na folha, o robô fica sabendo e procura outro jeito.

## BN-DEC-230 - Laboratório: a folha se monta vendo o papel

**Responsável, 02/01/2027:** "Senti falta de ver como a atividade fica na original sem precisar fechar o 'laboratório' das atividades. Esse poderia
ser o nome dessa página de construção. Coloque o espaço do título para o próprio professor digitar, se na IA sair algo errado. Se possível,
colocar histórico de mudanças no laboratório, para o professor ver o que mudou e, se quiser, desfazer."

- **A tela da folha se chama Laboratório.**
- **"Como fica" mostra o arquivo de verdade,** com o papel da escola, quantos lados dá, as colunas, o espaço e o gabarito, sem sair da tela. No
  computador, lado a lado com a folha.
- **O título é um campo à vista,** com o da escola a um toque.
- **O histórico diz em palavras simples o que mudou,** se foi o professor ou o robô, e a hora. Volta a qualquer ponto, e continua depois de
  recarregar a página.
- **Cada questão tem o que dá para fazer com ela:** trocar, mais fácil, mais difícil, passar de marcar para escrever e de volta, linhas,
  subir, descer, duplicar, pôr outra abaixo e tirar.
- **O que a mão faz, o robô faz,** também voltar a um ponto do histórico.
- **Ainda sem fazer:** imagem na folha.

## BN-DEC-231 - Laboratório: quanto vale a folha, e cada questão

Completa a BN-DEC-230, no pedido de 02/01/2027 de "um verdadeiro laboratório completo".

- **O professor diz quanto vale a folha, e ela se reparte igual entre as questões.** Cada uma muda depois, com o dedo ou falando.
- **Quem soma é a página,** e avisa em vermelho quando falta ou passa, com "Dividir igual" a um toque. Não impede de salvar nem de imprimir.
- **Sai no papel:** no campo VALOR do cabeçalho, em cada questão, como "(2,0)", e no gabarito. Sem o total dito, o campo leva a soma, quando todas têm
  valor. Sem valor nenhum, fica em branco para escrever à mão, como era.
- **Não lança nota nem cria a coluna:** isso continua em Notas.

## BN-DEC-232 - O "Grátis + IA" sai do código, para ser refeito do zero

**Responsável, 02/01/2027:** "Vamos apagar todo o código do grátis + IA e refazê-lo do zero. Pedidos específicos, vamos montar para ficar grátis,
agora com mais cuidado para não cometermos os mesmos erros de antes, que era a IA jogar pro grátis algo que ela deveria responder por conta
própria."

- **Quem entende o que o professor escreve ou fala é só a IA.** Dicionários, leitores de frase, "Você quis dizer?" e a chave do Painel saíram.
- **Da página ficam:** os botões; "sim", "não", "pode gravar" e "desfaz", ditos sozinhos e com algo esperando na tela; e as ordens da própria
  voz ("desligar", "espera aí", "silêncio"). Se o robô pergunta uma coisa e as notas esperam outra, o "sim" vai à IA.
- **Sem a IA** (sem internet, sem resposta ou no limite), o robô diz o motivo e não faz nada. As notas continuam sendo digitadas na tabela.
  Antes, nesse caso, ele ainda entendia as frases mais comuns.
- **O que a página sabe do pedido, ela conta à IA:** a turma citada, os outros palpites do microfone e quem soa como um trecho da fala.
- **No Painel,** saem "Quem entende o pedido" e "Saíram de graça". "O que melhorar" fica com o que continua valendo: recado, a IA disse que não
  dá, corrigiu, desfez, repetiu, ninguém entendeu e demorou.
- **O grátis volta por pedidos específicos,** escolhidos pelo responsável, com o estudo do que deu certo e do que não deu. O código antigo está no
  histórico, no ponto `229ba76a5`.
- Substitui a BN-DEC-226 e o que as BN-DEC-161, 165, 173, 174, 178, 180, 184, 190, 197, 201, 203, 205, 206, 210, 214 e 227 diziam da página que
  entende sozinha. O que elas dizem das respostas, das travas, do "Gravar" e do "Desfazer" continua.

## BN-DEC-233 - "Cria uma atividade", sem mais nada: o robô pergunta qual das duas

**Responsável, 02/01/2027:** "Se o professor pedir uma atividade, e não especificar, ele pergunta se é coluna de atividade ou atividade de sala
(Laboratório). Se o professor for mais específico, não precisa perguntar." E antes: não confundir as duas "é essencial".

- **Atividade de sala** é a folha do Laboratório: assunto, título, questões, texto, papel. Vale também quando ele diz quanto vale.
- **Coluna de atividade** é onde a nota entra, em Notas: valor, dia, nota ou diário, sem nada do que escrever.
- **Nem uma coisa nem outra,** em qualquer tela: ele pergunta, com as duas para tocar. Antes, fazia a folha.
- **Folha sem assunto** (responsável, no mesmo dia, "Sim" à pergunta): ele pergunta "Sobre qual assunto?", com três temas para tocar, antes
  de escrever. Antes, inventava o tema. Se a resposta é "tanto faz", ele escolhe.
- Prova e lista de exercícios são sempre a folha. Com uma folha ou um cartão aberto, o pedido é dele, e não há pergunta.
- Quem decide é a IA. Criar atividade não entra no grátis novo (BN-DEC-232), e toda rodada de testes mede os dois lados.

## BN-DEC-237 - Lousa e Laboratório

**Responsável, 02/01/2027:** "É como se o professor fosse criar uma aula explicada para o aluno e projetasse no projetor para o aluno ver." "Meu foco
mesmo é que nenhum conteúdo pareça desenhado igual." E: "a cada tarefa realizada para esse novo projeto PROVE INTEGRALMENTE que tudo funciona".

- **Lousa:** o professor escolhe o assunto, o tempo, a dificuldade e o jeito da aula, e o Claude Sonnet desenha as telas, paradas, em movimento ou
  interativas. Ele ajusta, marca como aprovado e apresenta no projetor, com laser, caneta e o celular de controle.
- **Laboratório:** tela própria, com desenho novo, para pesquisar o conteúdo, ajustar o texto, escolher figuras e criar a atividade no Word, com
  título e pasta obrigatórios. A Nuvem passa a ser só os arquivos.
- **A IA desenha livre só na Lousa,** e só dentro de uma caixa fechada, sem conta, sem internet e sem dado de aluno. Fora dela continua valendo a
  BN-DEC-228: nada de código vindo da IA.
- **Conteúdo de aula sai das páginas que o robô desenha:** ele pergunta se leva para o Laboratório. As páginas sobre aluno, turma e escola continuam.
- **Nada se perde:** tudo se salva a cada mudança, também sem internet. Quadros e experimentos ficam no depósito `ecossistema-acervo`, da Cloudflare
  ("Sim autorizo"); as figuras, na Nuvem do professor, na pasta ARQUIVOS.
- **Uma segunda IA confere,** a pedido ou sozinha. Nunca muda nada nem impede de salvar ou apresentar.
- **Gasto:** sem limite separado; vale o do portal inteiro. Um quadro conta como um pedido do dia.
- **Celular como controle:** a sala ao vivo só liga durante a apresentação e se desliga sozinha.
- **Barra de baixo do celular:** Hoje, Sala, Notas, Lousa e "Mais", quando as páginas não cabem.
- **Depois da base:** quadro que vira atividade e o contrário, versão adaptada, prova A e B, quadro em PDF, sorteio de aluno e, por último,
  compartilhar entre professores.
- O projeto inteiro, com o que é escolha de quem constrói, está em [`LOUSA-E-LABORATORIO.md`](../teachers/LOUSA-E-LABORATORIO.md).
