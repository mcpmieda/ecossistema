# Especificação: limite de disciplinas após a recuperação e aprovado no Conselho anterior

> **PR em rascunho só com esta especificação. Nada implementado. NÃO FAZER MERGE.**
> Pedido da responsável em 11/12/2026. Versão 2.2 (terceira revisão, às cegas: 5 correções). Versão 2.1 (revisão da lógica, 6 correções). Versão 2, depois de uma revisão às cegas (outro agente leu só este texto e o código) e da leitura das PRs #1559, #1640, #1641, #1648 e #1649.
> Quem implementar: siga as tarefas **na ordem** (seção 6), uma de cada vez. Cada tarefa diz o arquivo, o que trocar e o teste. Onde estiver escrito **[DECIDIR]**, pare e pergunte à responsável. Não invente nada que não esteja aqui. Regras do repositório que pesam: `AGENTS.md` ("uma regra num núcleo só", "substituir, não sobrepor", "apagar vence acrescentar", sem texto explicativo na tela, repositório público sem dados reais de aluno).

## 1. Antes de implementar e antes do merge

- [ ] **[DECIDIR] Portal do aluno:** a responsável vai escrever o texto das 2 situações novas no Portal (regra 1: reprovado por mais disciplinas abaixo do mínimo depois da recuperação do que o limite; regra 2: reprovado porque já foi aprovado pelo Conselho no ano anterior). Sem esse texto, o Portal mostra só o rótulo da tarefa T12. Quando o texto vier, seguir a seção 6.13.
- [ ] **[DECIDIR] Nome do resultado da regra 2.** Proposta: `REPROVADO PELO CONSELHO ANTERIOR` (no Portal: "Reprovado pelo Conselho anterior"). Esta especificação usa esse nome.
- [ ] Conferência só de leitura em produção logo antes de aplicar (seção 8): nenhum ano com limite 0; nenhuma marcação de conselho anterior; histórico do conselho anterior vazio. Conferido em 11/12/2026: os anos têm limite 2; nenhuma marcação; histórico vazio.
- [ ] Migrations autorizadas pela responsável e aplicadas na ordem da seção 8.
- [ ] `npm run verify` verde e CI verde no head final; issues novas do Sonar resolvidas (URL no `AGENTS.md`).
- [ ] BN-DEC-070, `PROJECT_STATE.yaml`, `CONSUMER_MAP.md` e os dois READMEs de migrations atualizados na mesma PR (seção 7).
- [ ] Este arquivo (`docs/gradebook/SPEC_LIMITE_CONSELHO_E_CONSELHO_ANTERIOR.md`) apagado na PR de implementação.

## 2. Requisitos e critérios de aceite

**Regra 1: limite de disciplinas abaixo do mínimo depois da recuperação**
- **FR-01** Banco de notas → Configurações tem o número "Disciplinas abaixo do mínimo após a recuperação que ainda vão ao Conselho" (0 a 999). **0 desliga a regra.**
- **FR-02** Com o limite L > 0 e o aluno com mais de L disciplinas abaixo do mínimo depois da recuperação, o resultado é `REPROVADO APÓS RECUPERAÇÃO` **na hora**, mesmo que outra recuperação ainda esteja sem nota (corrige a "coisa estranha a", seção 3). Exceção que continua como hoje: se o aluno também tem um N/C ("Não compareceu"), vale a regra do N/C (linha 3 da tabela da seção 4).
- **FR-03** Esse aluno aparece no Conselho em **"Para conhecimento"**, sem votação, com a linha "N disciplinas abaixo do mínimo (limite L)". Não entra na contagem de aprovados, reprovados e pendentes da turma, nem na votação ao vivo.
- **FR-04** Com até L disciplinas, nada muda: aprovado na recuperação, ou vai à votação do Conselho.
- **FR-05** Com L = 0: todo aluno que perde a recuperação, em qualquer número de disciplinas, vai à votação do Conselho.
- **FR-06** O resultado aparece igual às outras situações: Desempenho, Boletim e ficha (filtro "Reprovado"), Conselho e Portal ("Reprovado após recuperação", que já existe).

**Regra 2: aprovado no Conselho anterior**
- **FR-07** Banco de notas → Configurações tem uma chave liga/desliga "Aprovado no conselho anterior não pode ser aprovado pelo Conselho". Desligada por padrão.
- **FR-08** Nova guia **"Cadastros"** no Banco de notas, logo antes de "Configurações". À esquerda, as turmas (como no Conselho). Ao clicar numa turma, à direita os alunos com foto e dois chips: "Aprovado no conselho anterior" e "Não aprovado no conselho anterior". O clique grava na hora. Clicar no chip já marcado desmarca (volta a "sem cadastro").
- **FR-09** Botão da turma: **verde** = todos os alunos ativos da turma cadastrados; **vermelho** = nenhum; **amarelo** = parte. Entrou aluno novo numa turma verde → fica amarela. Turma sem alunos ativos: sem cor.
- **FR-10** Com a chave ligada, aluno marcado "Aprovado no conselho anterior" que iria à votação do Conselho (1 a L disciplinas perdidas, ou qualquer número com L = 0) tem o resultado `REPROVADO PELO CONSELHO ANTERIOR` e aparece em "Para conhecimento" com a linha "Aprovado no conselho anterior". Uma decisão do Conselho gravada para ele não vale.
- **FR-11** Esse aluno **ainda pode ser aprovado na recuperação**. Enquanto tem recuperação sem nota, fica "EM RECUPERAÇÃO", aparece em "Para conhecimento" e o Conselho pode marcar "Não compareceu" (N/C), mas **não pode votar** nele.
- **FR-12** Com a chave desligada, as marcações ficam guardadas e não mudam nenhum resultado.

**Critérios de aceite (Dado / Quando / Então)**
1. Dado limite 2 e um aluno com 3 disciplinas abaixo do mínimo após a recuperação e 1 recuperação sem nota, quando abro o Desempenho, então vejo `REPROVADO APÓS RECUPERAÇÃO`; no Conselho ele está em "Para conhecimento" com "3 disciplinas abaixo do mínimo (limite 2)".
2. Dado limite 0 e um aluno com 5 disciplinas perdidas, quando abro o Conselho, então ele está em "A deliberar".
3. Dado a chave ligada e um aluno marcado com 1 disciplina perdida e nenhuma recuperação pendente, quando abro o Conselho, então ele está em "Para conhecimento" com "Aprovado no conselho anterior", e a Ficha mostra `REPROVADO PELO CONSELHO ANTERIOR`.
4. Dado o mesmo aluno com uma recuperação ainda sem nota, então ele aparece "EM RECUPERAÇÃO", em "Para conhecimento", com o botão "Não compareceu" e sem botões de voto; uma tentativa de voto pela API devolve `invalid-request`.
5. Dado uma turma com 30 alunos ativos e 30 cadastrados (verde), quando um aluno novo entra pela Relação, então a turma fica amarela.
6. Dado a chave desligada, quando marco alunos em Cadastros, então nenhum resultado muda.
7. Quem não é administrador do Banco de notas não vê a guia Cadastros nem as duas configurações, e a API devolve `not-authorized`.

## 3. Como está hoje (achados no código)

1. O núcleo já reprova acima do limite: `src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts:190-199`.
2. **Não há campo na tela.** O limite fica em `gradebook.ano_letivo.max_componentes_conselho`, gravado como `2` só na criação do ano pela importação (`server/gradebook/application/import/relational-import-writer.ts:616`). Nenhuma tela faz UPDATE.
3. **Hoje 0 faz o contrário do pedido:** com 0, qualquer disciplina perdida reprova direto (`failed > 0`, linhas 155-157 e 190).
4. **Acima do limite o aluno some do Conselho:** `server/gradebook/application/council/relational-council-v3.ts:149` marca `above-limit`, mas `beforeCouncilV3` (178-183) só deixa passar quem vota ou `failed-no-show`/`failed-repeat`; o contrato (`shared/gradebook-contracts/council/relational-council-v3.ts:118`) nem tem `above-limit`.
5. **Coisa estranha (a):** com 3 ou mais disciplinas já perdidas e outra recuperação sem nota, o aluno fica **"EM RECUPERAÇÃO"**, embora nada que falte mude o resultado. Causa: o bloco `recovery-pending` (153-166) vem antes do teste do limite (190). Isso veio da revisão independente da PR #1559, que tirou esse aluno da votação mas **manteve o texto "EM RECUPERAÇÃO" de propósito**. Esta especificação **substitui** essa parte (registrar na BN-DEC-070).
6. **Coisa estranha (b):** em 11/12/2026, nenhuma decisão do Conselho gravada em produção. Motivo dado pela responsável: os alunos ainda farão a prova final. Não é erro; os testes com dados reais só serão possíveis depois.
7. **O "conselho anterior" já existe no banco, parado:** `gradebook.aluno.conselho_anterior` (boolean), `conselho_anterior_por` (uuid) e `conselho_anterior_em` (`migrations/gradebook-simplified/0001_current_schema.sql:12-14`), o CHECK `aluno_conselho_anterior_auditoria_ck` (205: os três nulos ou os três preenchidos), a função `gradebook.preparar_conselho_anterior()` (325-357: preenche `_em` sozinha e exige `_por` quando o valor muda para não nulo) e o gatilho `aluno_preparar_conselho_anterior_trg` (384). A tabela `gradebook.conselho_anterior_historico` (30-36) nunca foi preenchida. `gradebook.aluno` é por ano (`ano`), então a marcação fica na matrícula do ano atual. `docs/gradebook/RELATIONAL_COUNCIL_V3.md:54` diz que a coluna não participa de nada: essa linha será substituída.
8. `server/student-identity/reconciliation/remove-v1.ts:71` recusa excluir aluno com `conselho_anterior` não nulo. Depois dos Cadastros, a Conciliação não conseguiria excluir um aluno lançado por engano que já foi cadastrado (seção 6, T10).

## 4. Tabela de decisão do núcleo (vira teste, linha por linha)

Ordem de precedência: situação do vínculo > regimento (R/R) > sem disciplinas (EM CURSO) > **acima do limite** (sem N/C) > recuperação pendente > N/C > todas aprovadas > **conselho anterior** > elegível ao Conselho.

Legenda: `nap` = `not-approved` (abaixo do mínimo após a recuperação), `pend` = `recovery-pending`, `nc` = `failed-no-show`, `rr` = `failed-repeat`, `dir` = `approved-direct`, `rec` = `approved-after-recovery`; `prev` = `previousCouncilApproval`; L = `maxCouncilComponents`. Dados inventados.

| # | L | Disciplinas | prev | state | visibleResult | councilEligibility | councilBlock | Código no Conselho |
|---|---|---|---|---|---|---|---|---|
| 1 | 2 | nap, nap, nap, pend | não | final | REPROVADO APÓS RECUPERAÇÃO | not-eligible | above-limit | above-limit (conhecimento) |
| 2 | 2 | nap, nap, nap | não | final | REPROVADO APÓS RECUPERAÇÃO | not-eligible | above-limit | above-limit (conhecimento) |
| 3 | 2 | nap, nap, nap, pend, nc | não | recovery | EM RECUPERAÇÃO | not-eligible | (ausente) | failed-no-show (como hoje) |
| 4 | 0 | nap ×5 | não | council-eligible | null | eligible | (ausente) | eligible (vota) |
| 5 | 0 | nap, pend | não | recovery | EM RECUPERAÇÃO | not-applicable | (ausente) | recovery-pending (vota) |
| 6 | 2 | nap, nap | não | council-eligible | null | eligible | (ausente) | eligible (vota) |
| 7 | 2 | nap, nap | sim | final | REPROVADO PELO CONSELHO ANTERIOR | not-eligible | previous-council | previous-council (conhecimento) |
| 8 | 2 | nap, pend | sim | recovery | EM RECUPERAÇÃO | not-eligible | previous-council | previous-council (conhecimento, N/C permitido) |
| 9 | 2 | nap, pend, nc | sim | recovery | EM RECUPERAÇÃO | not-eligible | (ausente) | failed-no-show |
| 10 | 2 | rec, dir | sim | final | APROVADO PELA RECUPERAÇÃO | not-applicable | (ausente) | não vai ao Conselho |
| 11 | 2 | nap, nap, nap | sim | final | REPROVADO APÓS RECUPERAÇÃO | not-eligible | above-limit | above-limit (o limite vem antes) |
| 12 | qualquer | rr, nap | sim | final | REPROVADO PELO REGIMENTO | not-eligible | (ausente) | failed-repeat |
| 13 | qualquer | status 3 (desistente) | sim | final | DESISTENTE | not-applicable | (ausente) | status |
| 14 | 0 | nap, nap | sim | final | REPROVADO PELO CONSELHO ANTERIOR | not-eligible | previous-council | previous-council |
| 15 | 2 | dir, pend | sim | recovery | EM RECUPERAÇÃO | not-eligible | previous-council | previous-council (conhecimento, cartão "Recuperação pendente", N/C permitido) |

E para `effectiveCouncilDecisionV1` (sem mudar a função): linha 7, 8 ou 15 com decisão 1 gravada → decisão efetiva `null`; linha 6 com decisão 1 → 1.

## 5. Banco: migrations (texto completo)

### 5.1 `migrations/gradebook-simplified/0031_council_rules_v1.sql` (aplicar **antes do deploy**)

```sql
-- Regras do Conselho por ano (BN-DEC-070): o limite de disciplinas abaixo do mínimo após a
-- recuperação passa a ter tela (0 desliga) e o "aprovado no conselho anterior" ganha a chave do ano.
-- Aplicar antes do deploy: a tela grava bloquear_conselho_anterior. As leituras usam padrão false,
-- então o código antigo continua funcionando com a coluna nova.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
ALTER TABLE gradebook.ano_letivo
  ADD COLUMN bloquear_conselho_anterior boolean NOT NULL DEFAULT false;
ALTER TABLE gradebook.ano_letivo DROP CONSTRAINT ano_letivo_max_componentes_conselho_ck;
ALTER TABLE gradebook.ano_letivo ADD CONSTRAINT ano_letivo_max_componentes_conselho_ck
  CHECK (max_componentes_conselho BETWEEN 0 AND 999);
COMMIT;
```
Sem GRANT (coluna nova em tabela que já tem as permissões). Catálogo: colunas +1; constraints iguais (troca uma por outra).

### 5.2 `migrations/student-portal/0048_previous_council_publication_v1.sql` (aplicar **depois do deploy** e depois da 0031)

1. Cabeçalho igual ao da `0046` (que também termina com a captura completa): comentário, `BEGIN`, `lock_timeout='5s'`, `statement_timeout='60s'`, `pg_advisory_xact_lock_shared(613,0)`, `pg_advisory_xact_lock(613,2026)`.
2. View nova (o nome começa com `academic_`, então entra na impressão digital da captura da `0046`):
```sql
CREATE VIEW student_portal.academic_previous_council_v1 WITH (security_barrier=true) AS
SELECT a.id AS student_id,
       (y.bloquear_conselho_anterior AND a.conselho_anterior IS TRUE) AS previous_council
FROM gradebook.aluno a JOIN gradebook.ano_letivo y ON y.ano=a.ano
WHERE a.ano=2026;
REVOKE ALL ON student_portal.academic_previous_council_v1 FROM PUBLIC;
GRANT SELECT ON student_portal.academic_previous_council_v1 TO student_portal_app;
```
3. `CREATE OR REPLACE FUNCTION student_portal.publication_source_rows_v3(...)`: copiar a definição **inteira** da `0045` (linhas 27-88, do `CREATE OR REPLACE` até o `REVOKE` depois de `$$;`) e mudar só duas coisas:
   - no CTE `context`, depois da subconsulta `decision`, acrescentar:
     `COALESCE((SELECT p.previous_council FROM student_portal.academic_previous_council_v1 p WHERE p.student_id=s.student_id),false) AS previous_council`
   - no `jsonb_build_object` do CTE `raw`, depois de `'decision',target.decision`, acrescentar `'previous_council',target.previous_council`.
   - Manter `REVOKE ALL ON FUNCTION student_portal.publication_source_rows_v3(integer[]) FROM PUBLIC;` como está.
4. Última linha antes do `COMMIT`: `SELECT student_portal.capture_publication_source_v2();` (regra da `0046`: mudou o formato, captura completa na hora).
5. `COMMIT;`
Não mexer em `academic_year_policy_v1` nem em `academic_student_v1` (essa pertence à ponte da conciliação).

### 5.3 `migrations/gradebook-simplified/0032_drop_previous_council_history_v1.sql` (aplicar **depois do deploy**)

```sql
-- O histórico do conselho anterior nunca foi usado (BN-DEC-070): a auditoria fica nas colunas
-- conselho_anterior_por/_em e na revisão do Portal. Aborta se houver qualquer linha.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM gradebook.conselho_anterior_historico) THEN
    RAISE EXCEPTION 'conselho_anterior_historico tem linhas';
  END IF;
END $$;
DROP TABLE gradebook.conselho_anterior_historico;
COMMIT;
```
Antes dela, o código publicado já não pode citar a tabela (T10). O catálogo atual não muda com ela; só o conjunto de tabelas candidatas (T11).

## 6. Tarefas, na ordem

Cada tarefa: escrever primeiro o teste que falha, depois o código, depois rodar o teste. `[P]` = pode ser feita em paralelo com a anterior.

### T01. Núcleo: `src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts`
- Linhas 5-17 (`SIMPLIFIED_VISIBLE_ANNUAL_RESULTS_V1`): acrescentar `'REPROVADO PELO CONSELHO ANTERIOR'` logo depois de `'REPROVADO APÓS RECUPERAÇÃO'`. Esse array alimenta o contrato do Desempenho (T03).
- Linhas 23-27 (`SimplifiedAnnualOutcomeInputV1`): acrescentar `readonly previousCouncilApproval: boolean;` com o comentário "Regra do ano ligada e aluno marcado como aprovado no Conselho anterior; quem chama calcula".
- Linhas 29-37 (`SimplifiedAnnualOutcomeV1`): acrescentar `readonly councilBlock?: 'above-limit' | 'previous-council';` com o comentário "Por que o Conselho não delibera, quando é por uma destas duas regras".
- Depois da linha 125, criar:
  ```ts
  const hasNoShow = input.components.some((component) => component.classification === 'failed-no-show');
  // 0 desliga o limite (BN-DEC-070).
  const aboveLimit =
    input.maxCouncilComponents > 0 && failedComponentCount > input.maxCouncilComponents;
  ```
- Logo depois do bloco "sem disciplinas" (linhas 143-151) e **antes** do bloco `recovery-pending` (153), inserir:
  ```ts
  if (aboveLimit && !hasNoShow) {
    return {
      ...base,
      state: 'final',
      visibleResult: 'REPROVADO APÓS RECUPERAÇÃO',
      councilEligibility: 'not-eligible',
      councilBlock: 'above-limit',
      reasons: [`failed-components:${failedComponentCount}:above-council-limit:${input.maxCouncilComponents}`],
    };
  }
  ```
- No bloco `recovery-pending` (153-166): trocar `settled` (155-157) por `const settled = hasNoShow || input.previousCouncilApproval;` e, no objeto devolvido, acrescentar `...(!hasNoShow && input.previousCouncilApproval ? { councilBlock: 'previous-council' as const } : {})`. Atualizar o comentário da linha 154: "Um N/C já decide o ano; quem foi aprovado no Conselho anterior não vai a voto, mas ainda pode passar na recuperação."
- No bloco N/C (168-176) trocar `input.components.some(... 'failed-no-show')` por `hasNoShow`.
- **Apagar** o bloco antigo das linhas 190-199 inteiro.
- No lugar dele (antes do `return` final de `council-eligible`), inserir:
  ```ts
  if (input.previousCouncilApproval) {
    return {
      ...base,
      state: 'final',
      visibleResult: 'REPROVADO PELO CONSELHO ANTERIOR',
      councilEligibility: 'not-eligible',
      councilBlock: 'previous-council',
      reasons: ['previous-council'],
    };
  }
  ```
- No `return` final, o motivo passa a `input.maxCouncilComponents === 0 ? `failed-components:${failedComponentCount}:council-limit-off` : `failed-components:${failedComponentCount}:within-council-limit:${input.maxCouncilComponents}``.
- Comentário de `effectiveCouncilDecisionV1` (80-85): trocar "unless an N/C or more failed components than the limit already settle the year" por "unless an N/C, the limit or an approval by the previous year's Council already settles the year". A função não muda.
- **Teste:** `tests/gradebook/engine/simplified/resolve-simplified-annual-outcome-v1.test.ts`: uma linha `it` por linha da tabela da seção 4. O caso existente (≈176-185, `[recovery-pending, 3× not-approved]` com limite 2 esperando `state: 'recovery'`) **muda** para a linha 1 da tabela. Todo uso existente da função nos testes ganha `previousCouncilApproval: false`.

### T02. Os dois únicos leitores que chamam o núcleo
(`grep -rn resolveSimplifiedAnnualOutcomeV1 server src` deve mostrar só estes dois; `relational-workspace-v2.ts` **não** chama o núcleo e **não muda**.)

**`server/gradebook/application/read-models/performance/relational-performance-v2.ts`**
- SELECT do ano (414-420): acrescentar `COALESCE((to_jsonb(y)->>'bloquear_conselho_anterior')::boolean,false) AS previous_council_rule` (mesmo padrão tolerante da leitura do regimento; precisa de alias `y` na tabela).
- **Não** acrescentar nada em `common.context` (≈429): esse objeto vai em toda resposta e o schema `context` do contrato é `.strict()` (`shared/gradebook-contracts/performance/relational-performance-v2.ts:102-108`); um campo a mais faz o `parse` final (≈590) recusar toda leitura do Desempenho. Em vez disso, logo depois de montar `common`, criar `const previousCouncilRule = yearRow.previous_council_rule === true;` (usar o nome real da variável da linha do ano).
- SELECT dos alunos (a consulta que alimenta `Row`/`student(source)`): acrescentar `a.conselho_anterior` e o campo no tipo `Row`.
- `makeRow` (134-170): novo parâmetro `previousCouncilRule: boolean`; passar ao núcleo `previousCouncilApproval: previousCouncilRule && source.conselho_anterior === true`; em `calculatedAnnual` acrescentar `councilBlock: annual.councilBlock ?? null`.
- Chamadas de `makeRow` (521 e 536-543): passar a constante local `previousCouncilRule`. Teste: uma leitura de cada operação do Desempenho (`classes`, matriz e detalhe do aluno) continua passando no schema da resposta.

**`server/student-portal/academic/academic-reader-v1.ts`**
- Perto da linha 283 (ao lado do `regiment`): `const previousCouncilApproval = row.previous_council === true;` com o comentário "Edições preparadas antes da 0048 não trazem o campo: a regra fica desligada para elas."
- Chamada do núcleo (435-439): acrescentar `previousCouncilApproval`.
- `VISIBLE_ANNUAL_SITUATION_V1` (144-154): acrescentar `'REPROVADO PELO CONSELHO ANTERIOR': 'failed-previous-council'`.
- `finalAuthority.global` (480-488): ao lado de `regimentOutcome.fails ||`, acrescentar `annual.councilBlock === 'above-limit' ||`. Sem isso, o aluno acima do limite com recuperação em branco nunca tem o resultado liberado no Portal (`sourceAgrees` compara com o total pós-recuperação, que fica nulo), e a família vê "Em recuperação" contra o FR-02. É o mesmo desvio que o regimento já tem. Teste em `tests/student-portal/academic/`: aluno acima do limite com uma recuperação em branco → `finalAuthority.global === true` e situação `failed-after-recovery` depois da liberação do resultado. **Não verificado:** se a planilha traz o U preenchido quando a recuperação está em branco; se não trouxer, `sourceComplete` também barra, e então o implementador para e registra isso na PR (o comportamento fica igual ao do regimento).

### T03. Contrato do Desempenho: `shared/gradebook-contracts/performance/relational-performance-v2.ts`
- Objeto `annual` (150-156): acrescentar `councilBlock: z.enum(['above-limit', 'previous-council']).nullable()`.
- O enum de `label` já vem de `SIMPLIFIED_VISIBLE_ANNUAL_RESULTS_V1` (T01).
- **Testes:** fixtures que montam `calculatedAnnual` à mão ganham `councilBlock: null`: procurar com `grep -rln "councilEligibility" tests/gradebook/performance tests/gradebook/council-v3 tests/gradebook/records`.

### T04. Contrato do Conselho: `shared/gradebook-contracts/council/relational-council-v3.ts`
- Linha 118: `code: z.enum(['eligible', 'recovery-pending', 'failed-no-show', 'failed-repeat', 'above-limit', 'previous-council'])`.
- Depois da linha 121: `aboveLimit: z.object({ count, limit: count }).strict().optional(),` com o comentário "Com `above-limit`: as disciplinas abaixo do mínimo e o limite do ano". Hoje nenhum `superRefine` confere o `regiment`. Criar um `.superRefine` no objeto `eligibility` (114-123) que exige `regiment` presente **se e só se** `code === 'failed-repeat'` e `aboveLimit` presente **se e só se** `code === 'above-limit'` (mensagens no mesmo estilo dos outros `superRefine` do arquivo). Antes, conferir com um teste que o servidor já manda `regiment` só com `failed-repeat`.
- Linhas 134-135 (`relationalCouncilInformedV3`): acrescentar `|| student.eligibility.code === 'above-limit' || student.eligibility.code === 'previous-council'`. Atualizar o comentário 131-133.
- Novo helper, logo depois:
  ```ts
  /** Students whose blank recovery the Conselho may still mark as missed (N/C). */
  export const relationalCouncilBlankRecoveryV3 = (student: {
    readonly eligibility: { readonly code: string };
    readonly decision: { readonly code: number } | null;
    readonly components: readonly { readonly result: string }[];
  }): boolean =>
    student.eligibility.code === 'recovery-pending' ||
    student.decision?.code === 4 ||
    (student.eligibility.code === 'previous-council' &&
      student.components.some((component) => component.result === 'recovery-pending'));
  ```
- O `superRefine` do workspace (≈175-186) continua igual (já usa os dois helpers).

### T05. Serviço do Conselho: `server/gradebook/application/council/relational-council-v3.ts`
- `eligibility()` (126-162): o tipo do parâmetro `annual` passa a `{ readonly state: string; readonly councilEligibility: string; readonly councilBlock: 'above-limit' | 'previous-council' | null } | null`. Trocar a linha 149 (`else if (failedComponentCount > limits.council) code = 'above-limit';`) por:
  ```ts
  else if (annual.councilBlock === 'above-limit') code = 'above-limit';
  else if (annual.councilBlock === 'previous-council') code = 'previous-council';
  ```
  A comparação com o limite **sai daqui** (fica só no núcleo). Para `above-limit`, devolver também `aboveLimit: { count: failedComponentCount, limit: limits.council }` (mesmo formato do `regiment`, linhas 154-161).
- Tipo `CouncilCaseV3` (≈118-124): acrescentar `'previous-council'` e o campo `aboveLimit` opcional.
- `acceptsV3` (393-398): a última linha passa a `return relationalCouncilBlankRecoveryV3(student);`.
- **Testes:** `tests/gradebook/council-v3/relational-council-service-v3.test.ts` (aluno acima do limite e aluno do conselho anterior em "Para conhecimento", fora das contagens; voto recusado com `invalid-request`; N/C aceito para o caso da linha 8 da tabela), `relational-council-contract-schema-v3.test.ts` (códigos novos; `aboveLimit` obrigatório só com `above-limit`).

### T06 [P]. Tela do Conselho
**`src/features/gradebook/council/council-deck-v3.tsx`**
- `NOTICE_V3` (48-66): acrescentar
  ```ts
  'above-limit': { situation: 'Reprovado', tone: 'danger', reason: 'Acima do limite', queue: 'Reprovado após recuperação' },
  'previous-council': { situation: 'Reprovado', tone: 'danger', reason: 'Conselho anterior', queue: 'Aprovado no conselho anterior' },
  ```
- `situationV3` (235-251): para `above-limit`, trocar o campo `reason` (como o regimento faz nas linhas 248-249) por `${aboveLimit.count} disciplinas abaixo do mínimo (limite ${aboveLimit.limit})`; `situation`, `tone` e `queue` vêm do `NOTICE_V3`. Para `previous-council`, usar o `NOTICE_V3` como está (`reason` "Conselho anterior", `queue` "Aprovado no conselho anterior"). **Exceção:** se o aluno `previous-council` tem alguma disciplina com `result === 'recovery-pending'` (linhas 8 e 15 da tabela), a situação é `'Recuperação pendente'` com tom `warning` (como a entrada `recovery-pending`), mantendo o motivo "Conselho anterior", porque ele ainda pode passar na recuperação (FR-11). Sem template literal aninhado (Sonar S4624).
**`src/features/gradebook/council/relational-council-page-v3.tsx`**
- Linha 319: `const blankRecovery = relationalCouncilBlankRecoveryV3(student);` (apagar a conta local).
- `ClassTallyV3` (59-96) e a coluna "Para conhecimento" (≈566): não mudam (usam os helpers).
**`src/features/gradebook/council/live/council-live-bridge-v1.ts`**: não muda; conferir no teste que os dois códigos não entram na votação do celular.
- **Testes:** `tests/gradebook/council-v3/relational-council-ui-v3.test.ts` (cartão de cada código novo, sem botões de voto, com "Não compareceu" só no caso pendente); `tests/council-live/*` (nenhum dos dois entra na sala).

### T07. Configurações: contrato, serviço, rota e telas
**`shared/gradebook-contracts/settings/assessment-names-v1.ts`**
- Depois de `regimentLimit` (linha 30): `const councilLimit = z.number().int().min(0).max(999);` com o comentário "Disciplinas abaixo do mínimo após a recuperação que ainda vão ao Conselho; 0, sem limite".
- Na união do pedido, duas operações novas, no mesmo formato de `save-regiment`: `{ contractVersion: 1, operation: 'save-council-limit', year, councilLimit }` e `{ contractVersion: 1, operation: 'save-previous-council-rule', year, previousCouncilRule: z.boolean() }`, ambas `.strict()`.
- Resposta `ready`: acrescentar `councilLimit` e `previousCouncilRule: z.boolean()`.
**`server/gradebook/application/settings/assessment-names-v1.ts`**
- SELECT (40-47): acrescentar `y.max_componentes_conselho AS council_limit` e `COALESCE((to_jsonb(y)->>'bloquear_conselho_anterior')::boolean,false) AS previous_council_rule`; incluir os dois em `ready`.
- Duas operações novas, copiando o bloco de `save-regiment` (64-79): **se o valor for igual ao atual, devolve `ready` sem gravar**; senão `UPDATE gradebook.ano_letivo SET max_componentes_conselho=$1 WHERE ano=$2` (ou `SET bloquear_conselho_anterior=$1`) e `recordResetWriteV1(db, request.year, 'academic-policy', { changed: true })` (republica todos os alunos no Portal).
**`server/gradebook/http/assessment-names-routes-v1.ts`** (≈80): acrescentar as duas operações à condição que chama `afterCommit?.(session)`.
**`server/http/admin-rate-limit-v1.ts`**: a rota já está (66); conferir que `READ_OPERATIONS_V1` (165) continua só com `'read'`.
**Telas** (`src/features/gradebook/settings/`)
- Extrair de `regiment-limit-v1.tsx` o estado de carregar/salvar (tipo `StateV1`, `load`, `save`, o chip Salvando…/Não salvo/Salvo e o alerta "Tentar novamente") para um hook novo `year-setting-v1.ts`: `useYearSettingV1<T>({ year, isActive, onAuthorizationLost, pick: (ready) => T, request: (value: T) => AssessmentNamesRequestV1 })`. `regiment-limit-v1.tsx` passa a usá-lo, **sem mudar o que aparece na tela**.
- Novo `council-limit-v1.tsx`: Card "Conselho de classe", NumberField "Disciplinas abaixo do mínimo após a recuperação que ainda vão ao Conselho" (0 a 999) e a mesma linha curta "0 desliga a regra." do regimento. Única frase nova visível.
- Novo `previous-council-rule-v1.tsx`: Card "Conselho anterior", `Switch` do HeroUI com o rótulo "Aprovado no conselho anterior não pode ser aprovado pelo Conselho". Sem outro texto.
- `gradebook-settings-page-v1.tsx:147-148`: depois de `<RegimentLimitV1 isActive={isActive} />`, `<CouncilLimitV1 isActive={isActive} />` e `<PreviousCouncilRuleV1 isActive={isActive} />`.
- Ao salvar: `notifyLiveChangeV1('gradebook')` e `notifyLiveChangeV1('portal')`, como hoje.
- **Testes:** atualizar as fixtures de resposta `ready` (agora com `councilLimit` e `previousCouncilRule`): `grep -rln "regimentLimit" tests/gradebook`. Novos testes: valor igual não grava; não administrador recebe `not-authorized`; a tela do regimento continua igual.

### T08. Importação: `server/gradebook/application/import/relational-import-writer.ts:616`
- **Não muda.** O ano novo continua nascendo com 2 (e com a chave desligada, pelo `DEFAULT false`). A escola muda em Configurações. Não copiar valores do ano anterior.
- Conferido: a importação só faz `INSERT INTO gradebook.aluno (ano, nome)` (≈453) e `UPDATE gradebook.aluno SET nome` (≈462); não toca em `conselho_anterior`. Acrescentar um teste que reimporta a Relação de um aluno marcado e confere que a marcação continua.

### T09. Guia "Cadastros"
**Contrato novo `shared/gradebook-contracts/registrations/previous-council-v1.ts`**
```ts
export const previousCouncilRequestSchemaV1 = z.discriminatedUnion('operation', [
  z.object({ contractVersion: z.literal(1), operation: z.literal('classes'), year }).strict(),
  z.object({ contractVersion: z.literal(1), operation: z.literal('students'), year, classId: id }).strict(),
  z.object({ contractVersion: z.literal(1), operation: z.literal('save'), year, studentId: id, value: z.boolean().nullable() }).strict(),
]);
// Respostas: { contractVersion: 1, state: 'ready', classes: { id, label, total, registered }[] }
//            { contractVersion: 1, state: 'ready', students: { id, name, value: boolean | null }[] }
//            { contractVersion: 1, state: 'ready', studentId, value }   (depois de save)
//            { contractVersion: 1, state: 'invalid-request' | 'not-authorized' | 'not-found' | 'unavailable' }
```
`id` = inteiro positivo; listas com `.max()` igual aos limites que o Conselho usa (`RELATIONAL_COUNCIL_LIMITS_V3`). **Sem foto no contrato** (a foto vem do componente, BN-DEC-054).

**Serviço novo `server/gradebook/application/registrations/previous-council-v1.ts`**
- "Aluno ativo" é a mesma regra do indicador do Desempenho (`relational-performance-v2.ts:101`, `status === null || status === 7`). Em SQL: `(v.situacao IS NULL OR v.situacao = 7)`. Escrever um comentário apontando essa linha.
  ```sql
  SELECT a.id, COALESCE(p.name, a.nome) AS nome, a.conselho_anterior
  FROM gradebook.vinculo v
  JOIN gradebook.aluno a ON a.id=v.aluno_id AND a.ano=v.ano
  LEFT JOIN gradebook.student_presentation_v1 p ON p.student_id=a.id AND p.academic_year=a.ano
  WHERE v.ano=$1 AND v.turma_id=$2 AND (v.situacao IS NULL OR v.situacao = 7)
  ORDER BY v.numero, a.id
  ```
  (mesmas junções do Desempenho, `relational-performance-v2.ts:240-247`, para o nome sair igual.)
- Turmas: a mesma junção agrupada por turma, com `count(*) AS total` e `count(*) FILTER (WHERE a.conselho_anterior IS NOT NULL) AS registered`, ordem igual à da lista de turmas do Conselho.
- Gravar (copiar o padrão de `relational-council-v3.ts:453-475`): transação; `SET TRANSACTION ISOLATION LEVEL SERIALIZABLE`; `lockResetWriterV1(db, year)`;
  ```sql
  UPDATE gradebook.aluno
  SET conselho_anterior=$1::boolean,
      conselho_anterior_por=CASE WHEN $1::boolean IS NULL THEN NULL ELSE $2::uuid END
  WHERE id=$3 AND ano=$4 AND conselho_anterior IS DISTINCT FROM $1::boolean
    AND EXISTS (SELECT 1 FROM gradebook.vinculo v WHERE v.aluno_id=gradebook.aluno.id AND v.ano=$4 AND (v.situacao IS NULL OR v.situacao = 7))
  RETURNING id
  ```
  Nunca gravar `conselho_anterior_em` (o gatilho preenche). `$2` = `session.oid` (mesmo ator de `server/gradebook/http/student-records-routes-v1.ts:94`).
  Sem linha devolvida: se o aluno existe e está ativo, é o mesmo valor → `ready` sem revisão; se não, `not-found`.
  Com linha devolvida: `recordResetWriteV1(db, year, 'council', { changed: true, studentIds: [studentId] })` (republica **só esse aluno** no Portal; nunca `academic-policy` aqui).

**Rota nova `server/gradebook/http/registrations-routes-v1.ts`**, cópia de `assessment-names-routes-v1.ts`: `POST /api/gradebook/registrations`, `enforceOfficialOrigin`, `enforceWriteOrigin`, `requireAuth`, `authorizeGradebookRuntimeV1(session)` (só administrador do Banco de notas), `Cache-Control: no-store`, `afterCommit?.(session)` só depois de `save` com mudança. Registrar em:
- `functions/[[path]].ts` (junto da linha 198, mesmo padrão do `handleAssessmentNamesRequestV1`);
- `server/http/admin-rate-limit-v1.ts`: `'/api/gradebook/registrations': { methods: ['POST'], operation: 'write', bodyBytes: 1024 }` e, em `READ_OPERATIONS_V1`, `'/api/gradebook/registrations': ['classes', 'students']`;
- `build/adm-preview-gradebook-v1.ts` (lista de rotas, ≈87);
- `tests/admin-access-attack-1513.test.ts` (lista de rotas só de administrador, ≈68-76).

**Navegação**
- `src/platform/notes-module.ts`: em `notesSections`, acrescentar `{ id: 'registrations', label: 'Cadastros', description: 'Cadastrar quem foi aprovado no Conselho do ano anterior.', href: notesAreaHref('registrations') }` logo **antes** do item `settings` (linha 80), copiando o formato dos itens vizinhos. A lista visível do Banco de notas (`tests/platform-navigation-v2.test.ts:24-29`) passa de `['performance','records','council','settings']` para `['performance','records','council','registrations','settings']`.
- `notesSectionCapabilityV1` (89-94): `registrations` exige `'gradebook.persistence.admin'`, igual a `settings`.
- `src/platform/navigation.tsx` `NOTES_SECTION_ICONS_V2` (68-77): `registrations: ClipboardCheck` (ícone do `lucide-react`).
- `src/platform/gradebook-workspace-shell.tsx`: em `GRADEBOOK_WORKSPACE_SURFACES` (22-31), `{ id: 'registrations', label: 'Cadastros' }` antes de `settings`; `const RegistrationsPage = preloadedSectionV1<{ isActive?: boolean }>(() => import('../features/gradebook/registrations/registrations-page-v1').then((module) => module.RegistrationsPageV1));` junto dos outros (71-99); `registrations: RegistrationsPage` em `SURFACE_SECTIONS_V1` (106-112); e um ramo `return <RegistrationsPage key={scopeKey} isActive={active} />;` junto dos outros (326-332).
- **Testes:** `tests/platform-navigation-v2.test.ts:24-29`, `tests/platform-settings-and-navigation-1287.test.tsx`, `tests/gradebook/year-visit-memory-1287.test.tsx`.

**Tela nova `src/features/gradebook/registrations/`**: `registrations-page-v1.tsx`, `registrations-client-v1.ts`, `registrations-v1.css` e o `.css.d.ts` que os outros CSS da pasta têm.
- Ano: `useGradebookYear()`; recarregar com `useLiveRefreshV1(load, { domains: ['gradebook'] })`; depois de gravar, `notifyLiveChangeV1('gradebook')` e `notifyLiveChangeV1('portal')`.
- Esquerda: **extrair** `CouncilClassesV3` (`relational-council-page-v3.tsx:104-137`) para um componente compartilhado `src/features/gradebook/shared/class-buttons-v1.tsx` (com uma prop para o estado de cada turma) e usar nos dois lugares. Não copiar. Cada botão tem `data-coverage="complete" | "partial" | "none"`; o CSS pinta verde, amarelo e vermelho com as cores de sucesso/aviso/perigo do HeroUI; `aria-label` "6º ANO A: 12 de 30 cadastrados" (a cor não é o único sinal).
- Direita: uma linha por aluno com `LinkedStudentPhotoAvatarV1` (mesmo uso de `student-records-page-v1.tsx:87-146`, sujeito `{ source: 'gradebook', academicYear, studentIds: [id] }`), o nome e um `ToggleButtonGroup` do HeroUI com `selectionMode="single"`, chaves `'yes'`/`'no'`, `selectedKeys={value === null ? [] : [value ? 'yes' : 'no']}` e, em `onSelectionChange`, conjunto vazio → `null`. Rótulos: "Aprovado no conselho anterior" e "Não aprovado no conselho anterior". (O exemplo da etiqueta do livro em `src/features/library/titles.tsx` ≈703-726 ignora seleção vazia: aqui ela **grava `null`**.)
- Clique: atualiza na hora (otimista), recalcula a cor da turma, chama `save`; se falhar, volta ao valor anterior e mostra "Não foi possível salvar." com "Tentar novamente".
- Sem texto explicativo.
- **Testes:** `tests/gradebook/registrations/previous-council-service-v1.test.ts` (contagem por turma; aluno inativo fora; gravar true/false/null; mesmo valor sem revisão; aluno de outro ano → `not-found`; revisão do Portal só com aquele aluno) e `tests/gradebook/registrations/registrations-ui-v1.test.tsx` (verde/amarelo/vermelho; aluno novo deixa amarelo; clique no chip marcado grava `null`; falha volta o valor).

### T10. Exclusão de aluno e reset do ano
- `server/student-identity/reconciliation/remove-v1.ts:71`: trocar `if (student?.conselho_anterior !== null) return null;` por `if (!student || student.conselho_anterior === true) return null;` e o comentário por "Sem aluno, ou aluno aprovado pelo Conselho do ano anterior (aluno real)". Um aluno marcado "Não aprovado" pode ser excluído por engano de lançamento. Tirar `conselho_anterior_historico` de `BY_STUDENT_ID_V1` (28). Atualizar o teste da exclusão.
- `server/gradebook/application/settings/year-reset-v1.ts`: tirar `conselho_anterior_historico` das listas e contagens (≈41-62, 109, 213). O reset já apaga as linhas de `ano_letivo` inteiras, então a coluna nova não pede nada. Atualizar `tests/gradebook/settings/year-reset-service-v1.test.ts`.
- `grep -rn conselho_anterior_historico server src shared scripts tests build` deve mostrar só três lugares, que **não mudam**: `server/gradebook/recovery/current-gradebook-schema-v1.ts` (`GRADEBOOK_CURRENT_TABLES_V1`, ver T11), `server/gradebook/recovery/logical-backup-recovery-v2.ts` (formato antigo de backup, congelado) e `tests/gradebook/council-v3/relational-council-contract-schema-v3.test.ts` (≈387, aplica só a 0001).

### T11. Catálogo, plano de migrations e prévia
- `server/gradebook/recovery/current-gradebook-schema-v1.ts`:
  - `GRADEBOOK_CURRENT_SCHEMA_PLAN_V1` (60-86): `'0031_council_rules_v1.sql'` logo depois de `'0029_regiment_recoveries_v1.sql'` (84), antes de `'current_cross_schema_indexes_v1.sql'`.
  - `GRADEBOOK_RECONCILIATION_SCHEMA_PLAN_V1` (93-102): depois de `'gradebook-simplified/0030_drop_recovery_rr_mask_v1.sql'`, `'student-portal/0048_previous_council_publication_v1.sql'` e depois `'gradebook-simplified/0032_drop_previous_council_history_v1.sql'`. Atualizar o comentário 88-92: "0048 lê a coluna da 0031; 0032 por último".
  - **Manter** `conselho_anterior_historico` em `GRADEBOOK_CURRENT_TABLES_V1`: `assertCurrentGradebookSchemaV1` (≈262-276; no gate, `scripts/ci/gradebook-postgres-gate-v1.ts` ≈657-658) confere o banco logo depois do plano atual, que só ganha a 0031, então a tabela ainda existe ali. Tirá-la só de `GRADEBOOK_CANDIDATE_TABLES_V1` (117-122), no mesmo `.filter` que já tira `nota_historico` e `instrumento_historico`, com o comentário "0032 apaga o histórico do conselho anterior (BN-DEC-070)".
- `GRADEBOOK_CURRENT_CATALOG_V1` (15-22): medir num banco descartável depois do plano atual **só com a 0031** (esperado: colunas 130 → 131, o resto igual). `tests/student-identity/schema-state-helper.ts`: medir depois do plano que ele aplica (esperado: colunas 133 → 134, se ele não roda a 0032; se roda, medir de novo). Não calcular de cabeça.
- `tests/gradebook/recovery/current-gradebook-schema-v1.test.ts`: atualizar as listas (≈20-34, 78-87) e a conta da tabela candidata (≈90, hoje `20 - 2 + 1 + 9`) para descontar também o histórico do conselho anterior.
- `scripts/ci/gradebook-postgres-gate-v1.ts`: conferir as contagens de tabelas e funções.
- Listas de migrations dos testes com Postgres: `tests/gradebook/council-v3/relational-council-service-v3.test.ts:40-45`, `tests/student-portal/admin/import-auto-update.postgres.ts:173-178`, `tests/student-portal/persistence/migrations-v1.test.ts` (views do Portal, ≈91), `tests/student-portal/admin/rls-859.postgres.ts`.
- `build/adm-preview-gradebook-v1.ts`: o `INSERT INTO gradebook.ano_letivo` da prévia (29) ganha `bloquear_conselho_anterior` = `true`; acrescentar na massa inventada um aluno com 3 disciplinas abaixo do mínimo e um aluno marcado como aprovado no conselho anterior com 1 disciplina abaixo do mínimo, para a prévia mostrar os dois em "Para conhecimento" (como a #1559 fez com N/C e R/R).

### T12. Portal: situação nova
- `shared/student-portal-contracts/self-v1.ts` (≈109-123) e `shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts` (129-140): acrescentar `'failed-previous-council'` aos dois enums `annualSituation`.
- `EARLY_ANNUAL_V1` (`self-v1.ts:173-178`): **não** acrescentar (antes do resultado final, a família vê "Em recuperação"). Teste em `tests/student-portal/policies/calendar-v1.test.ts`: antes de mostrar o resultado anual → `in-recovery`; depois → `failed-previous-council`.
- `src/features/student-portal/workspace/student-workspace-v1.tsx` `ANNUAL_SITUATION_LABELS_V1` (140-156): `'failed-previous-council': { label: 'Reprovado pelo Conselho anterior', tone: 'failed' }` (rótulo provisório até a decisão da seção 1).
- `src/student-portal/portal-demo-app-v1.tsx` (≈759-829): um exemplo inventado da situação nova.
- `server/student-portal/policies/calendar-v1.ts` e `server/student-portal/publication/scoped-self-v2.ts`: **não mudam** nesta tarefa.
- **Testes:** `tests/student-portal/academic/annual-situation-v1.test.ts` (rótulo do núcleo → situação; edição sem `previous_council` → regra desligada), `tests/student-portal/ui/workspace/student-workspace-v1.test.tsx`.

### 6.13 Portal: texto da responsável (só quando ela mandar)
- Se o texto for fixo: uma frase em `student-workspace-v1.tsx` junto da nota do regimento (≈465-470), mostrada só com a situação correspondente.
- Se o texto precisar do número do limite (ex.: "mais de 2 disciplinas"): campo opcional `councilLimit` no perfil, copiando **todo** o caminho do `regimentLimit`: `self-v1.ts:125` e `regimentLimitOfV1` (194-197); `academic-student-reader-v1.ts`; `academicToSelfV1` (`academic-reader-v1.ts:200-226`, cópia explícita do campo); `calendar-v1.ts:398-416` (o perfil é desmontado e remontado: o campo novo precisa voltar); `scoped-self-v2.ts:195-205`. Teste de cada passo.

### T13. Registros de BN (ficha, boletim, Desempenho)
- `src/features/gradebook/records/student-records-page-v1.tsx:62`: `['Reprovado', ['REPROVADO APÓS RECUPERAÇÃO', 'REPROVADO PELO CONSELHO', 'REPROVADO PELO CONSELHO ANTERIOR']]`.
- `server/gradebook/application/records/student-records-v1.ts` (≈348): não muda (lê o rótulo do núcleo).
- **Teste:** `tests/gradebook/records/student-records-ui-v1.test.tsx` (contagem do filtro "Reprovado").

## 7. Documentos (mesma PR da implementação)

- `docs/gradebook/DECISIONS.md`: **BN-DEC-070** no formato da BN-DEC-068 (Data/Origem, **Substitui**, Decisão, **Contratos alterados**, Consequências com as migrations e as versões aplicadas). Substitui: (a) da revisão da PR #1559, o texto "EM RECUPERAÇÃO" para quem já passou do limite com recuperação pendente; (b) `RELATIONAL_COUNCIL_V3.md:54` ("`conselho_anterior` não participa..."); (c) o 0 do limite significar "qualquer disciplina reprova". Contratos alterados: `performance/relational-performance-v2` (`councilBlock`, rótulo novo), `council/relational-council-v3` (dois códigos, `aboveLimit`, helper), `settings/assessment-names-v1` (duas operações, dois campos), `student-portal-contracts/self-v1` e `student-portal/academic-student-reader-v1` (situação nova), novo `registrations/previous-council-v1`.
- `docs/gradebook/RELATIONAL_COUNCIL_V3.md`: trocar as linhas 54-55 e as que falam do aluno acima do limite fora do Conselho (≈313-314, 322) pela regra nova; atualizar o catálogo citado.
- `docs/gradebook/PROJECT_STATE.yaml`, `docs/gradebook/CONSUMER_MAP.md` (novo contrato e consumidor), `docs/gradebook/ACADEMIC_CONTEXT.md` (regras do ano), `docs/student-portal/DECISIONS.md` (situação nova).
- `migrations/gradebook-simplified/README.md`: entradas `0031` e `0032` (o que fazem, quando aplicar, "ainda não aplicada"). `migrations/student-portal/README.md`: entrada `0048` (termina com a captura completa). O teste do ledger confere.

## 8. Ordem de publicação e volta atrás

0. Conferência só de leitura em produção:
   `SELECT ano FROM gradebook.ano_letivo WHERE max_componentes_conselho=0;` (deve vir vazio)
   `SELECT count(*) FROM gradebook.aluno WHERE conselho_anterior IS NOT NULL;`
   `SELECT count(*) FROM gradebook.conselho_anterior_historico;` (deve ser 0)
1. `gradebook-simplified/0031` (**antes** do deploy: a gravação da chave em Configurações precisa da coluna).
2. Deploy do código.
3. `student-portal/0048` (depois do deploy: o código novo lê o campo novo; o antigo o ignora). **Ligar a chave "Aprovado no conselho anterior..." em Configurações só depois da 0048**: antes dela, o Banco mostraria "Reprovado pelo Conselho anterior" e o Portal não. Os Cadastros podem ser preenchidos antes.
4. `gradebook-simplified/0032` (depois do deploy: o código antigo ainda cita a tabela).
5. Conferir no Portal: formato preenchido, captura completa, nenhuma fonte diferente do Banco (como na #1649).

**Volta atrás:** para desligar sem deploy, limite 0 e chave desligada. O código lê as colunas novas com padrão, então reverter o código não exige reverter a 0031. Para desfazer a 0048, reaplicar a definição da função da 0045 e chamar a captura. A 0032 só volta recriando a tabela vazia (definição da 0001). As marcações dos Cadastros continuam no banco e não fazem nada com a chave desligada.

## 9. Fora do escopo

- Texto explicativo novo no Portal sem a decisão da seção 1.
- Preencher os Cadastros automaticamente pelas decisões do Conselho do ano anterior (pode ser uma regra futura).
- Colunas novas em `gradebook.aluno`, tabela nova ou histórico novo.
- Mudar a precedência do N/C (linha 3 da tabela continua como hoje).
- Mudar o card "Reprovação pelo regimento" (só passa a usar o hook compartilhado).

## 10. Lista do que apagar (conferir no diff final)

- `resolve-simplified-annual-outcome-v1.ts:190-199` (bloco antigo do limite).
- `relational-council-v3.ts:149` (comparação local com o limite) e a conta local de `acceptsV3` (397).
- `relational-council-page-v3.tsx:319` (conta local do N/C) e a função local `CouncilClassesV3` (vira compartilhada).
- O estado duplicado de `regiment-limit-v1.tsx` (vai para o hook).
- `conselho_anterior_historico` em código, testes e catálogo.
- `RELATIONAL_COUNCIL_V3.md:54-55`.
- Este arquivo de especificação.

## 11. Verificação antes de pedir revisão

```bash
npx prettier --check <arquivos mudados>
npx eslint <arquivos mudados> --max-warnings=0
npm run typecheck
npx vitest run tests/gradebook/engine/simplified tests/gradebook/council-v3 tests/gradebook/settings tests/gradebook/registrations tests/gradebook/records tests/student-portal/academic tests/student-portal/policies tests/platform-navigation-v2.test.ts
npm run verify
```
Depois do push: CI verde no head final, Quality Gate do Sonar e as issues novas da URL do `AGENTS.md`. Na descrição da PR de implementação: o que foi feito por tarefa (T01 a T13), os comandos rodados com o resultado, o que **não** foi verificado e os riscos. Um segundo agente revisa contra esta especificação: cada requisito (FR-01 a FR-12) implementado, cada linha da tabela da seção 4 com teste, nada da seção 10 sobrando.
