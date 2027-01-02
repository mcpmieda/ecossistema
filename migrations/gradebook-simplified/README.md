# Baseline relacional atual — #633

Esta pasta reconstrói o schema observado por inspeção **somente leitura** em 10/09/2026. Não executa uma migration de produção e não substitui um backup de dados.

## Arquivos

- `0001_current_schema.sql`: 20 tabelas (19 centrais + diagnóstico), 127 colunas, 123 constraints (34 FKs), 38 índices, 4 funções e **3 triggers distintos**. `information_schema.triggers` enumera 6 eventos porque cada trigger cobre INSERT e UPDATE. Inclui a FK de primeiro import `DEFERRABLE INITIALLY DEFERRED`, ausente no DDL inicial da reconstrução.
- `0002_import_diagnostics_audit_v1.sql`: migration histórica já refletida na reconstrução de `0001`; permanece como memória do passo produtivo original e **não** deve ser reaplicada depois da baseline atual.
- `0003_council_session_v3.sql`: extensão aditiva FINAL-3 #648 com sessão, idempotência, votação numérica, históricos e fotografias imutáveis do Conselho. Não faz backfill, não persiste presentes/desempate/diretor e não altera a autoridade acadêmica. A `0023` remove os históricos e as fotografias; ficam sessão, idempotência e votação.
- `0004_council_v3_least_privilege.sql`: correção idempotente de ACL para neutralizar grants padrão do proprietário após `0003`; mantém somente as operações usadas pela role `gradebook_app` e não altera objetos ou dados.
- `0005_relational_bulletin_snapshot_v2.sql`: extensão aditiva #654 com snapshot imutável de boletim, FKs de 2026, checks de identidade JSON e ACL `SELECT, INSERT` para `gradebook_app`; sem backfill ou DML acadêmico. A tabela foi removida pela `0022`.
- `0006_import_diagnostic_treatment_v1.sql`: extensão aditiva #674 com reconhecimento/anotação append-only separados do snapshot corrente, ator server-side e ACL `SELECT, INSERT`; sem backfill, resolução manual ou DML acadêmico. Aplicada em produção após autorização explícita e postflight.
- `0007_multiyear_rr_v1.sql`: extensão aditiva #676 que acrescenta a máscara terminal `R/R`, amplia os estados do histórico de fechamento e remove apenas os checks físicos que limitavam boletins/tratamentos a 2026. Sem backfill ou DML acadêmico; deve ser aplicada somente depois de `0003`–`0006` e do preflight autorizado.
- `0008_year_reset_acl_v1.sql`: ACL mínima #688 que concede `DELETE` à role backend nas dez relações posteriores mantidas como append-only até aqui. Não contém DML, `TRUNCATE`, DDL estrutural, reset de sequência ou acesso público/cliente; a exclusão anual continua pertencendo exclusivamente ao serviço autenticado/transacional.
- `0009_granular_observations_names_v1.sql`: separa observação vazia de ausência técnica e materializa nomes de avaliações usados pela experiência atual.
- `0010_qualitative_corrections_2026_v1.sql`: correção pontual #855 dos máximos qualitativos consolidados de 2026; permanece como registro da migration já aplicada, mas sua exceção de importação foi substituída pela fotografia autoritativa #862.
- `0011_gradebook_rls_v1.sql`: defesa em profundidade #856; ativa RLS nas 30 tabelas privadas preservando a ACL da role backend.
- `0012_current_state_cleanup_v1.sql`: limpeza #863 após a BN-DEC-038; apaga histórico granular de nota/instrumento, resíduos qualitativos sem definição/observação, tratamentos órfãos e importações sem referência retida; revoga INSERT/UPDATE de `gradebook_app` nos dois históricos legados.
- `0013_default_privileges_hardening_v1.sql`: hardening BN-12/#1036; remove grants automáticos de `gradebook_app` para tabelas/sequências/funções futuras. Como o `EXECUTE` padrão de `PUBLIC` para funções é global ao owner (não subtraível por schema), a migration também revoga esse default global para funções futuras criadas pelo mesmo migration owner; cada função futura deve conceder `EXECUTE` explicitamente. Não altera ACL dos objetos existentes nem dados.
- `0014_function_execute_hardening_v1.sql`: **APLICADA E POSTFLIGHT VERIFICADO (05/10/2026)** #1128/#1249; revoga `EXECUTE` de `PUBLIC` e, se existentes, `anon`/`authenticated` somente nas quatro funções originais. Preserva grants explícitos de `gradebook_app`, owner e demais consumidores; preflight completo e postflight efetivo (incluindo membership/`SET ROLE`) abortam a transação em caso de drift. Não muda funções, dados, RLS, schema ACL, memberships ou defaults. [Inventário, pre/postflight e recuperação sem reabrir PUBLIC](../../docs/gradebook/FUNCTION_EXECUTE_1128.md). Presença no Git não autoriza nem prova aplicação produtiva.
- `0015_student_reconciliation_v1.sql` e `0016_reconciliation_year_reset_v1.sql`: conciliação dos alunos com o relatório do Smecel (#1269/#1276) e sua limpeza no reset anual. Aplicadas em produção. Dependem do Portal `0025` e seguem `GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1`.
- `0018_smecel_only_source_v1.sql`: marca "Somente no Smecel" da Conciliação. Aplicada em produção, no plano da conciliação.
- `0017`, `0019`–`0022` e `0024`–`0026`: ver as seções abaixo.
- `current_cross_schema_indexes_v1.sql`: **não** é migration de produção. Reproduz, numa reconstrução vazia, os quatro índices do Banco criados pelo Portal `0010`.
- `inspect_current_schema.sql`: consulta read-only e fingerprints estruturais por categoria. O JSON de referência é `catalog_20260910.json`, coletado do catálogo, não de notas ou arquivos. MD5 é checksum de drift, não garantia criptográfica. O comparador cobre tabelas/RLS, colunas/tipos/defaults/identidade, constraints, índices, funções e triggers. Não cobre dados, sequence counters, grants, proprietários, extensions ou infraestrutura.
- `application_role_grants.sql`: concessões para a role backend já provisionada, sem criar senha/login/superuser. Aplicar separadamente somente no ambiente autorizado e pelo proprietário de objetos previsto; default privileges valem para esse proprietário. Revisar grants/defaults herdados ao reconstruir em Supabase, em vez de presumir que a role anon/authenticated está bloqueada.

## Reproduzir e validar

Os testes `tests/gradebook/relational-schema/current-schema-v1.test.ts` criam banco PGlite descartável, executam a baseline completa e comparam os seis fingerprints do catálogo observado. Exercitam constraints, triggers, FK diferida e grants. Executar `npm run verify` antes de aceitar a entrega. Nenhum teste usa conexão de produção.

Para um ambiente PostgreSQL 17 **vazio e autorizado**, executar a baseline transacional por uma conexão privada. `CREATE SCHEMA gradebook` falha se o schema já existir: não há DROP/TRUNCATE/recriação silenciosa. Depois inspecionar com o SQL read-only, comparar o JSON e validar ACL efetiva. Usar o search_path padrão sem gradebook ao comparar as representações canônicas do catálogo. O fuso padrão do banco é America/Bahia ([attendance `0024`](../attendance/0024_school_time_zone_bahia_v2.sql)); este arquivo não altera globalmente o banco.

A baseline não cria extensões, contas Supabase, bindings Hyperdrive, secrets, políticas de backup nem snapshots institucionais ainda não contratados. As migrations antigas de streams/versions são memória e **não** devem ser reaplicadas sobre o modelo simplificado.

As extensões `0003`–`0033` estão aplicadas em produção; a `0034` e a `0035`, da transição para 2027, ainda não.
O replay do Banco aplica sobre a baseline, em ordem, os arquivos de
`GRADEBOOK_CURRENT_SCHEMA_PLAN_V1` e, depois do Portal, os que dependem dele, de
`GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1` (as duas em
`server/gradebook/recovery/current-gradebook-schema-v1.ts`). Cabeçalhos
"Candidate" ou "CANDIDATO NAO APLICADO" registram o momento da autoria; o estado
aplicado é o deste README. Não editar uma migration aplicada: o ledger e os testes
de integridade conferem o conteúdo. A aplicação autorizada de `0014` está
registrada no [postflight](../../docs/gradebook/POSTFLIGHT_0014.md). `0002` não integra essa sequência porque sua
relação já existe em `0001`. Para `0003`, o preflight deve confirmar
as oito tabelas-alvo ausentes e preservar uma cópia lógica recuperável das 20
tabelas e sequências anteriores. O arquivo usa uma única transação e falha
visivelmente diante de drift ou reexecução; não acrescentar `IF NOT EXISTS` para
contornar o gate. `0004` pode ser reaplicada com segurança para corrigir ACL, mas
não substitui o gate de `0003`. O postflight confere 28 tabelas, as quatro novas
sequências, ACL mínima exata de `gradebook_app`, ausência de privilégios `PUBLIC`, contagens centrais
inalteradas e somente o ano 2026. Ver
[`RELATIONAL_COUNCIL_V3.md`](../../docs/gradebook/RELATIONAL_COUNCIL_V3.md).

Para `0005`, o preflight confirmou as 28 tabelas pós-Conselho, ausência de `boletim_snapshot`, ano exclusivo 2026 e contagens acadêmicas; uma cópia lógica das 28 tabelas/12 sequências foi validada antes do DDL. O postflight produtivo de 11/09/2026 confirmou 29 tabelas no total e a relação nova vazia, com 13 colunas, 15 constraints, 4 índices totais, 3 FKs e ACL exata `SELECT, INSERT`, sem `UPDATE/DELETE` ou acesso público/cliente. A tabela foi removida pela `0022` (20/11/2026).

Para `0006`, a autorização explícita foi registrada depois do head verde da PR #675. Um dump privado novo das 29 tabelas foi validado e restaurado localmente antes do DDL. Preflight e postflight produtivos confirmaram a 30ª relação vazia, catálogo `30/246/218/66/52`, 13 sequências, ACL mínima e contagens acadêmicas inalteradas. O plano de recovery integrado deve passar a incluir essa relação depois da integração da #674, sem publicar o backup.

Para `0007`, o replay descartável deve partir da baseline `0001`, ignorar `0002` já refletida nela e aplicar `0003`–`0007` em ordem. O postflight deve comprovar a coluna `rec_rr_mask`, as máscaras disjuntas, os estados históricos `0..3`, a ausência dos dois checks de ano removidos e nenhuma alteração nas contagens acadêmicas. A Relação materializa o ano; planilhas de notas não o criam.

Para `0008`, o preflight confirmou o catálogo pós-`0007` e a existência exata das dez relações alvo. Aplicada em produção como `year_reset_acl_v1` (`20260912004843`), a migration ampliou somente a ACL de `gradebook_app` com `DELETE`; `PUBLIC`, `anon` e `authenticated` continuaram sem acesso. O postflight comprovou zero DML, contagens anuais idênticas e Advisor de segurança limpo. O smoke do deploy pode gerar prévia, mas não deve executar reset produtivo. Ver [`SCHOOL_YEARS.md`](../../docs/gradebook/SCHOOL_YEARS.md).

## Recuperação comprovada e limites institucionais

A #662 restaurou o artefato lógico V2 em PostgreSQL local descartável: 28 relações/120.879 linhas, IDs, 12 sequences, catálogo pós-`0005`, FKs, ACL local e jornadas selecionadas foram conferidos. O código desse ensaio (`logical-backup-recovery-v2` e `npm run gradebook:restore-rehearsal`) saiu em 11/12/2026 (decisão 7.5 da PR #1660): o responsável não precisa mais restaurar esse artefato. RPO/RTO institucionais, restore gerenciado da produção, credenciais/configurações externas, failover e piloto integral permanecem gates #406/#596. Igualdade e restore locais não equivalem a backup/restore operacional da produção. A cópia D1 histórica não contém as novas escritas relacionais.

## 0017 — histórico das regras do ano (08/11/2026)

`0017_drop_ano_letivo_historico_v1.sql` remove `gradebook.ano_letivo_historico`. Aplicada em produção como `gradebook_0017_drop_ano_letivo_historico_v1` (`20261108091103`), depois do deploy do código que deixou de usar a tabela; postflight: tabela ausente, 39 tabelas com RLS, Advisor de segurança limpo. Nenhuma tela ou função muda a nota mínima ou o limite do Conselho depois da importação da Relação, então a tabela nunca teve linha. Aborta se tiver qualquer linha.

## 0019 — Auditoria por origem (15/11/2026)

`0019_import_diagnostics_origin_v1.sql` acrescenta `origem` a `gradebook.importacao_diagnostico` (#1462, achado 16 da #1450): `manual` (navegador) ou `onedrive:<id do item na Graph>`. A foto de cada planilha é trocada por ano, origem e nome; duas planilhas do mesmo ano com o mesmo nome, de pastas diferentes ou do OneDrive e da importação manual, não apagam mais os achados uma da outra. A chave única passa a ser `(origem, hash, chave)`. As linhas anteriores ficam como `legacy` e são trocadas pela próxima foto do mesmo arquivo, de qualquer origem; a conferência noturna do OneDrive regrava todas em até um dia. A `0024` encerra essa origem. Aplicar pelo conector antes do deploy do código que grava a origem.

## 0020 — Excluir aluno lançado por engano (20/11/2026)

`0020_reconciliation_remove_student_v1.sql` aceita a ação `remove-student` em `gradebook.student_reconciliation_decision_v1` (mesmo molde de `0018`): só amplia a lista de ações; sem tabela, coluna ou dado novo. A decisão guarda o aluno removido em `before_state`, com `student_uid` nulo. Aplicada em produção em 20/11/2026, 15:13 UTC (CLI do Supabase).

## 0021 — Aluno fora da Relação (20/11/2026)

`0021_vinculo_fora_da_relacao_v1.sql` acrescenta `gradebook.vinculo.fora_da_relacao` (boolean, padrão `false`, sem reescrever a tabela). A leitura da Relação marca as posições das suas turmas que o arquivo não tem mais e desmarca quando a linha volta; só a Conciliação lê a marca, para oferecer **Excluir aluno lançado por engano** apenas a quem saiu da Relação. Grants e RLS de `vinculo` cobrem a coluna. Aplicada em produção em 20/11/2026, 16:19 UTC (CLI do Supabase), antes do código que a usa.

## 0022 — Remoção da aba Boletins (20/11/2026)

`0022_drop_boletim_snapshot_v1.sql` remove `gradebook.boletim_snapshot` junto com a aba Boletins do Banco de Notas, que será refeita mais simples. A tabela tinha 3 boletins emitidos (128 kB) e nenhuma view, função, gatilho ou chave estrangeira dependente; os registros foram descartados com autorização do responsável. A `0005` permanece como histórico aplicado. Aplicada em produção antes de publicar o código.

## 0023 — Conselho só com o estado atual (23/11/2026)

`0023_council_current_state_only_v1.sql` remove a coluna `gradebook.conselho_sessao.fechamento_atual_id` e seis tabelas do Conselho: `conselho_fechamento_item`, `conselho_fechamento`, `conselho_sessao_historico`, `conselho_votacao_historico` e `conselho_decisao_comando` (da `0003`) e `conselho_decisao_historico` (da `0001`). O responsável decidiu (BN-DEC-049, #1558) que o Conselho guarda só o estado atual, sem linha do tempo, histórico ou fotografia de fechamento, e pediu a remoção das tabelas. Nenhuma view, função ou gatilho depende delas e nenhum outro módulo as lê; as linhas são descartadas junto, com autorização do responsável (em 23/11/2026 a produção tinha zero linhas em todas as tabelas do Conselho). Ficam `conselho_sessao`, `conselho_idempotencia` e `conselho_votacao` (da `0003`), além de `conselho_decisao` e `conselho_anterior_historico` (da `0001`, sem alteração). As migrations anteriores permanecem como histórico aplicado. Catálogo depois dela, medido em banco descartável: 22 tabelas, 167 colunas, 152 constraints, 47 índices, 38 FKs, 9 sequências, 4 funções e 3 triggers (antes: 28 tabelas, 233 colunas, 203 constraints, 65 índices, 48 FKs e 13 sequências). **Aplicada em produção em 03/12/2026** (`20261204015311`). Ordem: publicar primeiro o código e aplicar a migration depois, porque o código publicado antes ainda lê essas tabelas.

## 0024 — Auditoria só com o estado atual (aplicada em 30/11/2026)

`0024_import_diagnostics_current_only_v1.sql` (auditoria BD-019 e ENX-017, decisão D19 de 29/11/2026) remove `primeiro_em` e `ocorrencias` de `gradebook.importacao_diagnostico`: cada foto apaga e regrava a anterior, então eram sempre o instante da última mudança e 1, e nenhuma tela os lia. `ultimo_em` continua ordenando a Auditoria. Também encerra a origem `legacy` da `0019`: uma linha `legacy` que outra foto do mesmo arquivo já substituiu sai, como saía antes; as demais passam a `manual`, que a próxima foto do mesmo arquivo, manual ou do OneDrive, continua substituindo. O CHECK passa a aceitar só `manual` e `onedrive:<id>`. Aplicar depois do deploy do código que deixou de ler as duas colunas e a origem `legacy`. Aplicada em produção em 30/11/2026 como `20261129223150`, depois da publicação do #1563 (texto do ledger igual ao do arquivo).

## 0025 — Históricos granulares e índices sem uso (aplicada em 30/11/2026)

`0025_drop_granular_history_and_unused_indexes_v1.sql` (auditoria BD-005 e BD-006, decisão D19) remove `gradebook.nota_historico` e `gradebook.instrumento_historico`, vazias e fechadas para escrita desde a #863 (BN-DEC-039), e três índices de `student_source_observation_v1` que nenhuma consulta usa (`reconciliation_observation_hash_v1`, `_person_v1`, `_inep_birth_v1`). Aborta se um dos históricos tiver qualquer linha. Aplicar depois do deploy do código que deixou de contar, travar e apagar os históricos no reset anual. Fica no plano da conciliação, depois da linhagem do Portal, porque o Portal `0010` ainda cria índices em `nota_historico`. `current_cross_schema_indexes_v1.sql` e o catálogo base continuam descrevendo o estado anterior a ela. Aplicada em produção em 30/11/2026 como `20261129223158`, depois da publicação do #1563 (texto do ledger igual ao do arquivo).

## 0026 — Trilha humana da Auditoria (aplicada em 30/11/2026)

`0026_drop_import_diagnostic_treatment_v1.sql` (auditoria ENX-001, decisão D19 de 29/11/2026) remove `gradebook.importacao_diagnostico_tratamento` (#674, `0006`) com sua sequência, chaves e índices. Sem tela desde a BN-DEC-046, a rota, o serviço e o contrato saíram junto com o `DELETE` que cada fotografia da Auditoria fazia nela e com a contagem "Trilha de auditoria" do reset anual. Aborta se a tabela tiver qualquer linha. Aplicar depois do deploy do código que deixou de citá-la; o código funciona antes e depois. A `0006` continua como histórico aplicado. Aplicada em produção em 30/11/2026 como `20261130115243`, depois da publicação do #1565 (tabela vazia; texto do ledger igual ao do arquivo).

## 0027 — Registro do Conselho para recuperação em branco (03/12/2026)

`0027_council_recovery_records_v1.sql` alarga o CHECK de `gradebook.conselho_decisao.decisao` de 1–3 para 1–5 (BN-DEC-052): além das decisões (1 aprovado, 2 reprovado, 3 reprovado por falta), o Conselho registra o que a planilha deixou em branco nas recuperações do aluno, 4 não compareceu (N/C) e 5 reprovado pelo regimento (R/R). O cálculo só os aplica onde a recuperação vale e está em branco; nota na planilha sempre vence. Também põe valores padrão em `conselho_sessao.versao`, `conselho_votacao.versao`, `conselho_votacao.justificativa` e `conselho_decisao.justificativa`, que o código novo deixou de gravar e a `0028` apaga. Não muda nenhuma linha e o código publicado antes continua funcionando: **aplicar antes do deploy** do código que grava 4 e 5. **Aplicada em produção em 03/12/2026** (`20261204015013`).

## 0028 — O que o Conselho deixou sem uso (03/12/2026)

`0028_council_unused_v1.sql` apaga `gradebook.conselho_idempotencia` (chaves dos comandos antigos, sem uso desde 23/11/2026) e as colunas `conselho_sessao.versao`, `conselho_votacao.versao`, `conselho_votacao.justificativa` e `conselho_decisao.justificativa`, que o Conselho deixou de gravar (BN-DEC-049 e BN-DEC-052), com autorização do responsável de 03/12/2026. Nenhuma view, função ou gatilho as lê (a view de decisões do Portal lê só o aluno e o código); reset anual, exclusão de aluno e a lista de tabelas do esquema atual já não as citam. Em 04/12/2026 a produção tinha zero linhas em todas as tabelas do Conselho. **Aplicar depois do deploy**, junto com a `0023`. **Aplicada em produção em 03/12/2026** (`20261204015318`).

## 0029 — Reprovado pelo regimento (09/12/2026)

`0029_regiment_recoveries_v1.sql` (BN-DEC-068, PR #1641) acrescenta `gradebook.ano_letivo.max_recuperacoes_regimento` (padrão 18; 0 desliga a regra; o ano novo criado pela Relação também nasce com 18), apaga os registros R/R do Conselho (código 5) e volta o CHECK de `conselho_decisao.decisao` para 1–4. O código lê a coluna com padrão 0 enquanto ela não existe: aplicar antes ou depois do deploy. **Aplicada em produção em 09/12/2026** (`20261209225929`).

## 0030 — Sem a máscara R/R da planilha (09/12/2026)

`0030_drop_recovery_rr_mask_v1.sql` (BN-DEC-068) apaga `gradebook.fechamento.rec_rr_mask` e seus CHECKs: o R/R deixa de vir da planilha e passa a ser só o texto das recuperações do regimento. Em 09/12/2026 só a massa de teste de 2025 tinha marcas (55 fechamentos de 6 alunos). **Aplicar depois** da `student-portal/0045`, que deixa de ler a coluna, e do deploy do código que não a grava. Fica no plano candidato (depois do Portal), não na reconstrução do Banco sozinho. **Aplicada em produção em 09/12/2026** (`20261209230548`), depois da `0045` (`20261209230533`).

## 0031 — Regras do Conselho por ano (11/12/2026)

`0031_council_rules_v1.sql` (BN-DEC-070, PR #1656) acrescenta `gradebook.ano_letivo.bloquear_conselho_anterior` (padrão `false`) e troca o CHECK de `max_componentes_conselho` para 0–999 (0 desliga o limite de disciplinas abaixo do mínimo após a recuperação). As leituras usam padrão `false` enquanto a coluna não existe. **Aplicar antes** do deploy: a tela de Configurações grava a coluna nova. **Aplicada em produção em 11/12/2026** (`20261211133156`), antes do deploy do #1656.

## 0032 — Sem o histórico do conselho anterior (11/12/2026)

`0032_drop_previous_council_history_v1.sql` (BN-DEC-070) apaga `gradebook.conselho_anterior_historico`, que nunca foi preenchida (aborta se houver qualquer linha): a autoria e a data da marcação ficam em `conselho_anterior_por`/`_em`. **Aplicar depois** do deploy do código que não cita a tabela e da `student-portal/0048`. Fica no plano candidato (depois do Portal). **Aplicada em produção em 11/12/2026** (`20261211134405`), depois do deploy do #1656 e da `student-portal/0048`.

## 0033 — R/R da planilha de volta, só como texto (14/12/2026)

`0033_recovery_rr_text_v1.sql` (BN-DEC-081) devolve `gradebook.fechamento.rec_rr_mask` e os CHECKs que a `0030` apagou, exatamente como a `0007` os criou, sem marca nenhuma: as marcas chegam com a próxima importação de cada planilha. **Aplicar antes** do deploy: a leitura do Banco e o importador passam a citar a coluna. Fica no plano candidato, depois da `0032`. **Aplicada em produção em 14/12/2026** (`20261214161355`), antes do deploy do código que a lê.

## 0034 — Alunos pelo relatório do Smecel (22/12/2026)

`0034_report_roster_v1.sql` (BN-DEC-131) deixa o relatório trazer quem ainda não está no ano. Em `gradebook.student_report_pending_row_v1`, `target_uid` passa a apontar para a pessoa (`student_identity`), não mais para o aluno do ano, que só a aplicação do relatório cria; e a linha de um aluno novo pode levar o perfil escolhido antes de a pessoa existir. Em `guard_student_uid_input_v1` (Portal `0018`), o runtime pode matricular de novo uma pessoa com o mesmo `student_uid` enquanto uma linha de um lote preparado daquele ano, ainda no prazo, aponta para ela; qualquer outra reutilização continua recusada. O runtime ganha `MAINTAIN` nas oito tabelas da lista de alunos, para atualizar as estatísticas (`ANALYZE`) ao aplicar um relatório. Não muda nenhuma linha, e o código publicado antes continua funcionando: **aplicar antes do deploy**. Fica no plano da conciliação, depois da `0033`. **Aplicada em produção em 23/12/2026** como `20261223043157` (os nomes das constraints trocadas foram conferidos lá em 22/12/2026).

## 0035 — Aprovado no Conselho anterior (22/12/2026)

`0035_previous_council_v1.sql` cria a view `gradebook.previous_council_v1` (`student_id`, `approved`), onde o Centro e a publicação do Portal leem a marca "aprovado no conselho anterior": a feita à mão em Cadastros (`aluno.conselho_anterior`) ou, de 2027 em diante e sem ela, o que o ano anterior diz da mesma pessoa (`student_uid`). Verdadeira: o Conselho aprovou, num ano que as notas decidiam. Falsa: estudou aqui e o Conselho não aprovou. Nula, para a escola marcar em Cadastros: não estudou aqui naquele ano; foi transferido; ou o Conselho aprovou e uma nota mudou depois do voto. A nota que chega depois vale mais que o voto (BN-DEC-100), e só o cálculo daquele ano diz se a decisão continua valendo; votar de novo naquele ano também resolve. **Limite:** só as notas do próprio aluno são olhadas. Uma regra daquele ano mudada depois do voto (mínimo, limite de disciplinas, regimento, conselho anterior) também pode desfazer a decisão e não deixa sinal: o aluno continua marcado até alguém corrigir. Nada é gravado, e o 2025 do banco, massa de testes, não influencia 2026. Lê `gradebook_app`. Não muda nenhuma linha, e o código publicado antes continua funcionando: **aplicar antes do deploy**, porque Desempenho, Conselho, Ficha, Cadastros e Conciliação passam a ler a view. Fica no plano da conciliação, depois da `0034`, porque depende do `student_uid` (Portal `0018`). **Aplicada em produção em 23/12/2026** como `20261223043208`.

## 0036 — "Não reprova" e Assistido marcados pela escola (23/12/2026)

`0036_school_mark_v1.sql` (BN-DEC-139) acrescenta `gradebook.aluno.marca_escola` (1 "Não reprova", 2 Assistido), `marca_escola_por` e `marca_escola_em`, todas vazias. De 2027 em diante a chamada repete a marca em `vinculo.situacao`; o ano seguinte começa com as do anterior. **Aplicar antes** do deploy: a lista do Smecel e Cadastros leem as colunas.

## 0037 — Até quando o Coletor lê a lista de alunos (26/12/2026)

`0037_student_list_until_v1.sql` (BN-DEC-146) acrescenta `gradebook.ano_letivo.lista_alunos_ate`, vazia em todos os anos: vazia vale 31 de dezembro do ano. **Aplicar antes** do deploy: a situação enviada ao Coletor e Configurações leem a coluna.

## 0038 — Painel dos Professores e valores das notas por ano (29/12/2026)

`0038_teachers_panel_v1.sql` (BN-DEC-150, 151 e 156) põe em `gradebook.ano_letivo` de onde vêm as notas (`notas_no_site`: falso nos anos que já existem, verdadeiro nos novos), de que dia em diante o portal abre no ano (`portal_desde`; sem ele, 2 de janeiro), quem define as duas avaliações (`avaliacoes_da_escola`) e os valores do ano, em milésimos (`total_anual`, `trimestre_total`, `trimestre_qualitativo`, `trimestre_avaliacao1`), com 2025 e 2026 preenchidos com os que já usavam. Cria `professor_conta`, `professor_smecel`, `prazo_lancamento` (o 4 é a recuperação final), `prazo_liberado`, `atividade_padrao`, `recurso`, `reserva`, `aviso_professor` e `painel_professores`, e o período de cada atividade em `instrumento`. O portal nasce fechado. Aditiva. **Aplicar antes** do deploy, depois da `attendance/0041`.

## 0039 — Notas lançadas pelo professor (29/12/2026)

`0039_teacher_grades_v1.sql` (BN-DEC-150 e 153 a 155) cria `nota_mudanca` (o histórico de cada nota), `turma_mudanca` (o das atividades, dos valores, dos prazos, da sala e do mapa, com a atividade de que se trata, para o Desfazer), `entrada_turma`, `mudanca_encerrada` e a view `nota_trazida_v1` (a troca de turma), `mapa_sala` e a foto e os lembretes do professor. `previous_council_v1` passa a ver também a nota mudada no portal depois do voto. Aditiva. **Aplicar antes** do deploy, depois da `0038`.

## 0040 — O que o robô do portal pediu ao Claude (30/12/2026)

`0040_assistant_use_v1.sql` (BN-DEC-159) cria `gradebook.assistente_uso`: quantos pedidos cada pessoa fez em cada dia e quanto custaram, em milionésimos de dólar. O que foi pedido não é guardado. Aditiva. **Aplicar antes** do deploy, depois da `0039`: o Painel dos Professores lê a tabela ao abrir. **Aplicada em produção em 30/12/2026** (`20261230015117`), antes do deploy do #1801.

## 0041 — O modelo do robô do portal (30/12/2026)

`0041_assistant_model_v1.sql` (BN-DEC-159) acrescenta `gradebook.painel_professores.assistente_modelo` (`opus`, o inicial, `sonnet` ou `haiku`), escolhido no Painel. Aditiva. **Aplicar antes** do deploy, depois da `0040`: o Painel e o robô leem a coluna. **Aplicada em produção em 30/12/2026** (`20261230022411`), antes do deploy do #1802.

## 0042 — O que a escola ensina ao robô (30/12/2026)

`0042_assistant_lessons_v1.sql` (BN-DEC-163) acrescenta `gradebook.painel_professores.assistente_ensino`, o texto que o responsável escreve no Painel para ensinar o robô (até 3.000 letras). Aditiva. **Aplicar antes** do deploy, depois da `0041`: o Painel e o robô leem a coluna. **Aplicada em produção em 30/12/2026** (`20261230103011`), antes do deploy.

## 0043 — Os pedidos ao robô, por professor (30/12/2026)

`0043_assistant_asked_v1.sql` (BN-DEC-167) cria `gradebook.assistente_pedido`: o que foi pedido, o que o robô respondeu, quem entendeu, quanto custou e quanto demorou, por 90 dias. Acrescenta `painel_professores.assistente_registro`, que liga e desliga (nasce ligado). Aditiva. **Aplicar antes** do deploy, depois da `0042`: o Painel e o portal leem a tabela e a coluna. **Aplicada em produção em 30/12/2026** (`20261230125815` e, para a permissão da sequência, `20261230132352`), antes do deploy.

## 0044 — Quem escreve o que o professor fala (30/12/2026)

`0044_assistant_ears_v1.sql` (BN-DEC-170) acrescenta `painel_professores.assistente_ouvinte` (`navegador`, o inicial, ou `cloudflare`), `assistente_pedido.ouvinte`, para comparar os dois, e `assistente_uso.voz_segundos`, para o limite do dia; um dia pode ter só fala, sem pedido à IA. Aditiva. **Aplicar antes** do deploy, depois da `0043`: o Painel e o portal leem as colunas. **Aplicada em produção em 30/12/2026** (`20261230143453`), antes do deploy.

## 0045 — Pedidos por dia sem máximo (30/12/2026)

`0045_assistant_per_day_v1.sql` (BN-DEC-159) tira o máximo de 500 de `painel_professores.pedidos_por_dia`, que ninguém tinha pedido, e guarda o número como o do gasto do mês (`integer`). Continua valendo só número de 1 em diante. **Aplicar antes** do deploy, depois da `0044`: o código de antes funciona igual com ela. **Aplicada em produção em 30/12/2026** (`20261230231951`), antes do deploy.

## 0046 — O arquivo que o professor manda ao robô (31/12/2026)

`0046_assistant_papers_v1.sql` (BN-DEC-179) acrescenta `assistente_pedido.arquivo`, o endereço do arquivo de que o pedido trata, e a origem `arquivo`, e cria no Supabase o bucket privado `teacher-papers` (até 10 MB; PDF, Excel, Word e JPEG). Sem política nenhuma em `storage.objects`: só a chave do servidor lê e grava. Aditiva. **Aplicar antes** do deploy, depois da `0045`: o Painel e o portal leem a coluna. **Aplicada em produção em 31/12/2026** (`20261231100644`), antes do deploy.

## 0047 — O ano de teste (31/12/2026)

`0047_test_year_v1.sql` (BN-DEC-187) cria o esquema `ano_teste`: a tabela `estado` (que cópia existe e até onde foi) e as funções que fazem a cópia da escola (`criar_v1`, `continuar_v1`, alguns segundos por chamada, e `concluir_v1`), a excluem (`apagar_v1`) e dizem se um professor está liberado nela (`aberto_v1`). Só `gradebook_app` as chama. A cópia são cinco esquemas com o prefixo `teste_`, lidos do catálogo: **tabela, índice, regra, função ou permissão nova entra nela sozinha**, sem mudar esta migration. O que ela não conhece: um esquema novo da escola (a lista está aqui, em `trocar_v1`, e em `server/platform/test-year-v1.ts`), uma sequência que não seja de coluna `IDENTITY`, e outro jeito de dizer o dia de hoje que não `now()`/`clock_timestamp() AT TIME ZONE 'America/Bahia'`. Uma migration aplicada com a cópia feita não chega a ela: **criar o teste de novo** em Configurações.

Aditiva: nada muda nos cinco esquemas da escola. **Aplicar antes** do deploy, depois da `0046`: o Centro pergunta pela cópia ao abrir. **Aplicada em produção em 31/12/2026** (`20261231210021`), antes do deploy.

## 0048 — A Nuvem do professor (01/01/2027)

`0048_teachers_cloud_v1.sql` (BN-DEC-195) cria `nuvem_professor` (a pasta de cada conta e a lixeira dela), `nuvem_lixeira` (de onde veio o que foi excluído), `nuvem_envio` (o que um professor enviou a outro e o que a escola mostra a todos) e `nuvem_mudanca` (quem fez o quê; só se acrescenta). Em `painel_professores`, `nuvem` (nasce desligada), `nuvem_pasta`, `nuvem_envios` e `assistente_nuvem`. O que está nos arquivos continua no OneDrive. Quando há uma cópia do ano de teste, as mesmas tabelas nascem nela, vazias, sem refazer a cópia, e as próximas cópias também nascem com elas vazias; com uma cópia pela metade, a migration para sem mudar nada. Aditiva. **Aplicar antes** do deploy: o portal e o Painel leem as colunas. Não depende da `0049`, que foi aplicada antes dela. **Aplicada em produção em 01/01/2027** (`20270101041029`), antes do deploy do #1866.

## 0049 — Os padrinhos da turma (01/01/2027)

`0049_class_godparents_v1.sql` (BN-DEC-196) cria `padrinho`: até três professores por turma, pela conta, e só eles mudam o Mapa de Sala. São três vagas por turma (`vaga` de 1 a 3), cada uma de um professor diferente, e por isso o quarto não cabe nem no banco. Quando há uma cópia do ano de teste, a mesma tabela nasce nela, vazia, sem refazer a cópia; com uma cópia pela metade, a migration para sem mudar nada. Aditiva. **Aplicar antes** do deploy, depois da `0047`: o Painel e o portal leem a tabela. **Aplicada em produção em 01/01/2027** (`20270101024543`), antes do deploy.

## 0050 — A voz do robô (01/01/2027)

`0050_robot_aloud_v1.sql` (BN-DEC-198) cria o esquema `robo_voz`: `frase`, cada frase que o robô diz, como o Google a fez, para não pagar de novo (até 1.500, de até 256 KB), e `mes`, as letras pedidas em cada mês da conta do Google, somadas **antes** de pedir. Sem nome e sem nota. Fica num esquema próprio porque a conta do Google é uma só: o ano de teste não o copia, e usa o mesmo. Fora da cópia de segurança, porque se refaz. Aditiva. **Aplicar antes** do deploy: sem ela o robô fala com a voz do navegador. **Aplicada em produção em 01/01/2027** (`20270101032309`), antes do deploy.

## 0051 — Compartilhados com você, do OneDrive (01/01/2027)

`0051_cloud_shared_v1.sql` (BN-DEC-195) cria `nuvem_indice` (as pastas do OneDrive e o que tem compartilhamento próprio, só por id, com as contas da escola a quem está compartilhado) e `nuvem_leitura` (até onde a leitura foi). Nada disso autoriza acesso nem vai para a cópia de segurança: se sumir, o Centro lê de novo. O ano de teste não usa; a `0052` tira as duas das próximas cópias. Aditiva. **Aplicar antes** do deploy, depois da `0048`. **Aplicada em produção em 01/01/2027** (`20270101050706`), antes do deploy do #1875.

## 0052 — A pasta de todos os professores (01/01/2027)

`0052_cloud_of_everybody_v1.sql` (BN-DEC-195) cria `nuvem_de_todos`: quem pôs cada coisa, pelo portal, numa pasta mostrada a todos; só essa pessoa a renomeia, move ou exclui ali. Em `nuvem_lixeira`, `inicio` diz onde começa o caminho de volta: a pasta do professor (`minha`, o padrão) ou a de todos. Em `nuvem_indice`, `vista` e `perguntar`, e em `nuvem_leitura`, `relendo`: uma leitura nova do OneDrive corre ao lado do que já se sabe, que vale até ela terminar. A cópia do ano de teste não ganha nada, porque a Nuvem dela é a da escola; as próximas cópias nascem com a tabela vazia e sem `nuvem_indice` e `nuvem_leitura`. Com uma cópia pela metade, a migration para sem mudar nada. Aditiva. **Aplicar antes** do deploy, depois da `0051`: o portal lê a tabela e a coluna.

## 0053 — A troca de padrinho no histórico (01/01/2027)

`0053_godparents_history_v1.sql` (BN-DEC-196) deixa `turma_mudanca` aceitar mais um tipo, `padrinho`: quem eram e quem são os padrinhos da turma, com quem mudou e quando. Só troca a regra da coluna, sem mexer em nenhuma linha. Quando há uma cópia do ano de teste, a regra dela muda junto. **Aplicar antes** do deploy, depois da `0049`: sem ela, escolher padrinho falha.

## 0055 — As configurações da voz (01/01/2027)

`0055_robot_voice_v1.sql` (BN-DEC-207) cria `robo_voz.ajuste`, uma linha só com a voz, o ritmo (em centésimos do natural) e se a fala é curta, e põe o ritmo na chave de `robo_voz.frase`: a mesma frase em outro ritmo é outro som. O que já estava guardado é do ritmo 100. Fica em `robo_voz`, e por isso o ano de teste fala com a mesma voz. Fora da cópia de segurança: numa restauração, volta à voz de antes e a escola escolhe de novo. Aditiva. **Aplicar antes** do deploy, depois da `0050`: o Painel e o portal leem a tabela, e o código anterior segue funcionando.

## 0056 — O retrato de cada pedido ao robô (01/01/2027)

`0056_assistant_moment_v1.sql` (BN-DEC-210) acrescenta a `assistente_pedido` o `retrato` (jsonb, até 4 KB: a tela, por que a página não entendeu, a fala, o aparelho e o que o professor fez depois) e `resolvido_em`, quando a escola deu o caso por resolvido. As duas são da mesma linha do pedido e somem com ela, aos 90 dias. `gradebook_app` passa a poder atualizar só essas duas colunas. Quando há uma cópia do ano de teste, ela ganha as duas também; com uma cópia pela metade, a migration para sem mudar nada. Aditiva. **Aplicar antes** do deploy, depois da `0055`: o portal grava uma e o Painel lê as duas, e o código anterior segue funcionando.

## 0057 — Quem entende o robô (02/01/2027)

`0057_assistant_way_v1.sql` (BN-DEC-226) acrescenta a `painel_professores` o `assistente_caminho`: `so-ia`, o padrão, ou `gratis-ia`. Quando há uma cópia do ano de teste, ela ganha a mesma coluna, com escolha própria e sem mais nada dela mudar; com uma cópia pela metade, a migration para sem mudar nada. `gradebook_app` tem a tabela inteira nas duas, e por isso a coluna não pede permissão. Aditiva. **Aplicar antes** do deploy, depois da `0056`: o portal e o Painel leem a coluna, e o código anterior segue funcionando. **Desde a BN-DEC-232 ninguém lê nem escreve a coluna;** ela pode sair numa migration futura, aplicada depois do deploy.

## 0058 — As buscas de figura (02/01/2027)

`0058_lesson_figures_v1.sql` (BN-DEC-234) acrescenta a `assistente_uso` a coluna `figuras`: quantas vezes cada pessoa procurou figura na internet em cada dia. O que foi procurado não é guardado. O teto do mês é o que o serviço dá de graça, e a conta é uma só: o ano de teste conta na tabela da escola, como já faz com o que o Claude custa. Quando há uma cópia do ano de teste, ela ganha a mesma coluna, sem mais nada mudar; com uma cópia pela metade, a migration para sem mudar nada. Aditiva. **Aplicar antes** do deploy, depois da `0057`: só a busca lê a coluna, e o código anterior segue funcionando.
