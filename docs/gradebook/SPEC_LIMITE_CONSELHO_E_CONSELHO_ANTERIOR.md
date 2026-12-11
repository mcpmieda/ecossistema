# Especificação: limite de disciplinas após a recuperação e aprovado no Conselho anterior

> PR em rascunho só com esta especificação. **Nada foi implementado. Não fazer merge.**
> Pedido da responsável em 11/12/2026. Implementar numa PR própria, seguindo o AGENTS.md
> ("um núcleo por regra", "substituir, não sobrepor", "apagar vence acrescentar", sem texto explicativo na tela).

## Antes do merge (checklist)

- [ ] **Portal do aluno:** a responsável vai especificar o texto das 2 situações novas no Portal:
  1. reprovado por ter mais disciplinas abaixo do mínimo depois da recuperação do que o limite (regra 1);
  2. reprovado por já ter sido aprovado pelo Conselho no ano anterior (regra 2).
  Não fechar a PR de implementação sem esse texto.
- [ ] Confirmar o nome do resultado da regra 2 (proposta abaixo: `REPROVADO PELO CONSELHO ANTERIOR`).
- [ ] Migrations autorizadas pela responsável e aplicadas na ordem da seção "Ordem de publicação".
- [ ] DECISIONS.md (nova BN-DEC) e PROJECT_STATE.yaml atualizados na mesma PR, com os contratos alterados (BN-DEC-051).

---

## Regra 1 — Limite de disciplinas abaixo do mínimo depois da recuperação

### O que a escola quer

- Em **Banco de notas → Configurações**, um campo para o limite do ano: quantas disciplinas o aluno pode fechar
  **abaixo do mínimo depois da recuperação** e ainda ir ao Conselho.
- Até o limite (ex.: 2): o aluno pode ser aprovado na recuperação ou, se perder a recuperação, vai à votação do Conselho.
- Acima do limite (ex.: 3 ou mais): **não pode ser aprovado nem ir à votação**. Aparece no Conselho
  **"para conhecimento"** e no sistema entra como **Reprovado**: Portal, resultado final, boletins, fichas e
  tabelas, igual às outras situações.
- **0 = regra desligada** (sem limite: todo aluno que perde a recuperação vai à votação).

### Como está hoje (achados)

1. O núcleo já reprova acima do limite: `src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts:190-199`
   devolve `REPROVADO APÓS RECUPERAÇÃO` quando `failedComponentCount > maxCouncilComponents`.
2. **Não existe campo na tela.** O valor vem de `gradebook.ano_letivo.max_componentes_conselho`, gravado fixo
   como `2` na importação: `server/gradebook/application/import/relational-import-writer.ts:616`
   (`INSERT INTO gradebook.ano_letivo (ano, minimo_aprovacao, max_componentes_conselho) VALUES ($1, 60000, 2)`).
3. **Hoje 0 faz o contrário do pedido:** com 0, qualquer disciplina perdida reprova (`failed > 0`). Precisa virar "desligada".
4. **Acima do limite o aluno não aparece no Conselho.** `server/gradebook/application/council/relational-council-v3.ts:149`
   marca `above-limit`, mas `beforeCouncilV3` (linhas 178-183) só deixa passar votáveis e "para conhecimento"
   (`failed-no-show`, `failed-repeat`), e o contrato `shared/gradebook-contracts/council/relational-council-v3.ts:118`
   nem tem o código `above-limit`.
5. **Coisa estranha (a):** aluno com **3 ou mais disciplinas já perdidas na recuperação** e outra recuperação
   ainda sem nota fica **"EM RECUPERAÇÃO"**, embora o ano já esteja decidido (nenhuma nota que falta tira
   ele de cima do limite). Causa: o ramo `recovery-pending` do núcleo (linhas 153-166) vem **antes** do teste do
   limite (linha 190); ele só marca `councilEligibility: 'not-eligible'` e mantém `visibleResult: 'EM RECUPERAÇÃO'`.
   No Conselho esse aluno cai em `above-limit` (linha 149) e some da lista.
6. **Coisa estranha (b):** consulta só de leitura em produção em 11/12/2026: **nenhuma decisão do Conselho
   gravada** em nenhum ano. Explicação da responsável: ainda não há decisão porque os alunos farão a prova final.
   Não é erro; serve de aviso de que o teste com dados reais só vai acontecer depois da prova final.

### O que mudar (arquivo por arquivo)

**Núcleo — `src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts`**
- Linhas 23-27 (`SimplifiedAnnualOutcomeInputV1`): manter `maxCouncilComponents`; documentar no tipo que `0` desliga.
- Linhas 40-41 (`validate`): manter (≥ 0).
- Criar dentro da função (depois da linha 125) `const aboveLimit = input.maxCouncilComponents > 0 && failedComponentCount > input.maxCouncilComponents;`
  e usar **só ele** nos dois lugares que hoje comparam com o limite (linhas 155-157 e 190). Nenhuma outra comparação com o limite no arquivo.
- **Corrige (a):** mover o teste do limite (hoje linhas 190-199) para antes do bloco `recovery-pending` (linha 153). Ordem final:
  `status → failed-repeat → sem componentes (EM CURSO) → aboveLimit → recovery-pending → failed-no-show → aprovados → elegível`.
  Assim o aluno acima do limite sai como `REPROVADO APÓS RECUPERAÇÃO`, `state: 'final'`, mesmo com outra recuperação sem nota.
  Para não mudar a precedência de hoje do N/C, o teste antecipado vale só sem componente `failed-no-show`
  (`aboveLimit && !hasNoShow`); com N/C o caminho continua o atual.
- No bloco `recovery-pending`, a variável `settled` (linhas 155-157) passa a ser só
  `input.components.some((c) => c.classification === 'failed-no-show')` (o limite já saiu antes). Comentário da linha 154 ajustado.
- `reasons` acima do limite fica igual (`failed-components:N:above-council-limit:L`); com o limite 0 o motivo da linha 208 vira
  `failed-components:N:council-limit-off`.

**Conselho — servidor `server/gradebook/application/council/relational-council-v3.ts`**
- Linha 149: o código `above-limit` passa a vir do núcleo: `else if (annual.state === 'final' && annual.reasons.some(r => r.includes(':above-council-limit:'))) code = 'above-limit'`
  (ou expor `aboveLimit` no retorno do núcleo e ler aqui; **não** repetir a comparação `failedComponentCount > limits.council`).
- Linhas 154-161: além de `regiment` para `failed-repeat`, devolver `councilLimit: { count: failedComponentCount, limit: limits.council }` para `above-limit`.
- Tipo `CouncilCaseV3` (perto da linha 121): sem mudança de nomes.

**Conselho — contrato `shared/gradebook-contracts/council/relational-council-v3.ts`**
- Linha 118: enum passa a `['eligible','recovery-pending','failed-no-show','failed-repeat','above-limit','previous-council']`
  (o último é da regra 2).
- Depois da linha 121: `councilLimit: z.object({ count, limit: count }).strict().optional()` (só com `above-limit`).
- Linhas 134-135 (`relationalCouncilInformedV3`): incluir `above-limit` e `previous-council`.
- Comentários das linhas 131-133 atualizados. O `superRefine` do workspace (≈175-186) continua contando "para conhecimento" pelo mesmo helper.

**Conselho — tela `src/features/gradebook/council/council-deck-v3.tsx`**
- `NOTICE_V3` (linhas 48-66): novo item `'above-limit'` no mesmo formato do `failed-repeat`
  (título curto, ex.: "Acima do limite"; situação "Reprovado após recuperação").
- `situationV3` (linhas 235-251): para `above-limit`, linha `${count} disciplinas abaixo do mínimo (limite ${limit})`,
  igual ao padrão `${count} recuperações (limite ${limit})` do regimento.
- `queueKindV3` (linha 228): `above-limit` cai em "para conhecimento" pelo helper do contrato, sem regra própria aqui.
- `src/features/gradebook/council/relational-council-page-v3.tsx`: nada novo; a coluna "Para conhecimento" (≈566) e a contagem
  `ClassTallyV3` (59-96) já usam o helper.
- Conselho ao vivo (`tests/council-live/*`): conferir que o aluno `above-limit` não entra na votação do celular.

**Configuração — novo campo em Banco de notas → Configurações**
- Contrato `shared/gradebook-contracts/settings/assessment-names-v1.ts`: copiar o padrão de `regimentLimit`
  (`z.number().int().min(0).max(999)`): novo `councilLimit` na resposta `ready` e nova operação `save-council-limit` na união do pedido.
- Serviço `server/gradebook/application/settings/assessment-names-v1.ts`: no SELECT de leitura incluir `max_componentes_conselho AS council_limit`;
  operação `save-council-limit` = `UPDATE gradebook.ano_letivo SET max_componentes_conselho=$1 WHERE ano=$2` +
  `recordResetWriteV1(db, year, 'academic-policy', { changed: true })` (mesmo caminho do `save-regiment`).
- Tela: **um card só** para as duas regras novas (evita dois cards quase iguais). Criar
  `src/features/gradebook/settings/council-rules-v1.tsx` com:
  - NumberField "Disciplinas abaixo do mínimo após a recuperação que ainda vão ao Conselho" e a linha curta "0 desliga a regra." (mesmo texto do regimento);
  - o Switch da regra 2 (abaixo);
  - chips Salvando…/Não salvo/Salvo e `notifyLiveChangeV1('gradebook')`/`('portal')` como em `regiment-limit-v1.tsx`.
- `src/features/gradebook/settings/gradebook-settings-page-v1.tsx:147-148`: renderizar `<CouncilRulesV1 isActive={isActive} />` depois de `<RegimentLimitV1 />`.

**Importação — `server/gradebook/application/import/relational-import-writer.ts:616`**
- Tirar o `2` fixo. Ano novo herda o limite do ano anterior:
  `INSERT INTO gradebook.ano_letivo (ano, minimo_aprovacao, max_componentes_conselho) SELECT $1, 60000, COALESCE((SELECT max_componentes_conselho FROM gradebook.ano_letivo WHERE ano < $1 ORDER BY ano DESC LIMIT 1), 2)`.
  (2 só como valor de partida da escola quando não há ano anterior.) Atualizar `tests/gradebook/import/import-diagnostics-snapshot-v1.test.ts` se o SQL estiver no snapshot.

**Quem já lê o limite e não muda de código** (passam pelo núcleo): `server/gradebook/application/read-models/performance/relational-performance-v2.ts` (414-432, 521, 540),
`server/gradebook/application/operational-workspace/relational-workspace-v2.ts` (31, 60, 69), `server/student-portal/academic/academic-reader-v1.ts` (282, 438).
Conferir só que nenhum deles compara o limite por conta própria.

**Portal** — a situação já existe: `failed-after-recovery` → "Reprovado após recuperação"
(`server/student-portal/academic/academic-reader-v1.ts:151`, `src/features/student-portal/workspace/student-workspace-v1.tsx:150`).
Texto explicativo novo: **aguardando a responsável** (checklist acima). Quando vier, seguir o modelo da nota do regimento
(`student-workspace-v1.tsx` ≈465-470 e `regimentLimit` em `shared/student-portal-contracts/self-v1.ts:125`): campo opcional `councilLimit` no perfil só com essa situação.

**Boletim, ficha, Desempenho e tabelas** — já mostram `REPROVADO APÓS RECUPERAÇÃO` pelo núcleo; o filtro de situações agrupa em "Reprovado"
(`src/features/gradebook/records/student-records-page-v1.tsx:57-66`). Sem mudança além dos testes.

---

## Regra 2 — Aluno aprovado pelo Conselho no ano anterior

### O que a escola quer

- Aluno aprovado pelo Conselho no ano anterior **não pode ser aprovado pelo Conselho este ano**.
- Liga/desliga em **Banco de notas → Configurações** (mesmo card da regra 1).
- Nova guia **"Cadastros"** no Banco de notas, **antes de "Configurações"**:
  - à esquerda, a barra de turmas igual à da Ficha e do Conselho;
  - clicando na turma, à direita a lista de alunos com foto e dois chips clicáveis (como o chip da etiqueta do livro):
    **"Aprovado no conselho anterior"** / **"Não aprovado no conselho anterior"**; grava no clique;
  - botão da turma: **verde** = todos cadastrados; **vermelho** = nenhum; **amarelo** = parte
    (também quando entram alunos novos depois que a turma estava completa).
- Aluno que iria ao Conselho mas já foi aprovado no Conselho anterior entra **"para conhecimento"** com essa informação, e o resultado é **Reprovado**.
- Ele ainda pode ser **aprovado na recuperação** (a regra só tira a aprovação pelo Conselho).

### Como está hoje (achado)

- **Já existe no banco, parado:** `gradebook.aluno.conselho_anterior boolean`, `conselho_anterior_por uuid`, `conselho_anterior_em timestamptz`
  (`migrations/gradebook-simplified/0001_current_schema.sql:12-14`), a checagem `aluno_conselho_anterior_auditoria_ck` (linha 205),
  a tabela `gradebook.conselho_anterior_historico` (linhas 30-36, 180, 213, 270), a função `gradebook.preparar_conselho_anterior()` (325-357)
  e o gatilho `aluno_preparar_conselho_anterior_trg` (384). Em produção (11/12/2026, só leitura): nenhuma marcação e histórico vazio.
- `docs/gradebook/RELATIONAL_COUNCIL_V3.md:54` diz que `conselho_anterior` não participa da elegibilidade. Essa linha deve ser **substituída**.
- `gradebook.aluno` é por ano (`ano smallint`), então a marcação vale para a matrícula do ano atual. `NULL` = não cadastrado; `true`/`false` = cadastrado.
- **Reusar essas colunas** (não criar outras). `conselho_anterior_por` recebe `session.oid` (mesmo ator de `server/gradebook/http/student-records-routes-v1.ts:94`).

### Banco (migrations novas)

- `migrations/gradebook-simplified/0031_previous_council_rule_v1.sql`:
  - `ALTER TABLE gradebook.ano_letivo ADD COLUMN bloquear_conselho_anterior boolean NOT NULL DEFAULT false;`
  - gatilho/função para gravar `conselho_anterior_historico` a cada mudança de `conselho_anterior` (a tabela existe e nunca foi preenchida),
    **ou**, se a responsável preferir, apagar a tabela nesta migration (não deixar tabela sem uso);
  - grants só para `gradebook_app`, como nas migrations anteriores; atualizar `server/gradebook/recovery/current-gradebook-schema-v1.ts`
    e `scripts/ci/gradebook-postgres-gate-v1.ts` (catálogo).
- `migrations/student-portal/0048_previous_council_publication_v1.sql`: `CREATE OR REPLACE VIEW student_portal.academic_year_policy_v1`
  com `bloquear_conselho_anterior AS previous_council_rule` e `CREATE OR REPLACE FUNCTION student_portal.publication_source_rows_v3`
  levando `previous_council` do aluno e `previous_council_rule` do ano no payload (padrão de `0045_regiment_publication_v1.sql:11-14, 27-56`).

### Núcleo

`src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts`
- Linhas 6-17: novo resultado visível `'REPROVADO PELO CONSELHO ANTERIOR'` (nome a confirmar no checklist).
- Linhas 23-27: novo campo de entrada `previousCouncilApproval: boolean` (verdadeiro só quando a regra está ligada **e** o aluno está marcado `true`;
  quem chama calcula isso uma vez).
- No final (linhas 202-210), antes de devolver `council-eligible`: se `previousCouncilApproval`, devolver
  `state: 'final'`, `visibleResult: 'REPROVADO PELO CONSELHO ANTERIOR'`, `councilEligibility: 'not-eligible'`, `reasons: ['previous-council']`.
  Os ramos de recuperação pendente e de aprovação na recuperação não mudam.
- `effectiveCouncilDecisionV1` (linha 86): sem mudança — decisão gravada de aluno não elegível já não conta.

### Leitores que chamam o núcleo (só os dois de hoje)

- `server/gradebook/application/read-models/performance/relational-performance-v2.ts`: o SELECT do ano (414-420) lê `bloquear_conselho_anterior`;
  o SELECT de alunos lê `a.conselho_anterior`; `makeRow` (134-170) recebe `previousCouncilApproval`. Isso cobre Desempenho, Conselho, Ficha e Boletim.
  `DECISION_LABELS` (linha 82) sem mudança.
- `server/student-portal/academic/academic-reader-v1.ts`: ler `previous_council`/`previous_council_rule` do payload (≈281-287) e passar ao núcleo (≈435-440).
  `VISIBLE_ANNUAL_SITUATION_V1` (144-154): `'REPROVADO PELO CONSELHO ANTERIOR': 'failed-previous-council'`.
  Edições publicadas antes da `0048` não trazem os campos: a regra fica desligada para elas (mesmo cuidado do regimento, linha 283).
- `shared/gradebook-contracts/student-portal/academic-student-reader-v1.ts`: campos novos opcionais.
- `server/gradebook/application/operational-workspace/relational-workspace-v2.ts`: conferir se chama o núcleo; se sim, passar o campo.

### Conselho

- Servidor `relational-council-v3.ts` `eligibility()` (126-162): antes da linha 149, `else if (annual.reasons.includes('previous-council')) code = 'previous-council'`.
- Contrato: `previous-council` no enum e em `relationalCouncilInformedV3` (ver regra 1).
- Tela `council-deck-v3.tsx` `NOTICE_V3` (48-66): item `'previous-council'` (título "Conselho anterior"; situação "Reprovado"); `situationV3` (235-251): linha "Aprovado no conselho anterior".

### Ficha, boletim, tabelas

- `src/features/gradebook/records/student-records-page-v1.tsx:57-66`: incluir `'REPROVADO PELO CONSELHO ANTERIOR'` no grupo **"Reprovado"** do `SITUATIONS_V1`.
- `server/gradebook/application/records/student-records-v1.ts` ≈348: sem mudança (lê o rótulo do núcleo).

### Portal

- `shared/student-portal-contracts/self-v1.ts` (≈109-123): `'failed-previous-council'` no enum `annualSituation`.
- `src/features/student-portal/workspace/student-workspace-v1.tsx` (≈140-156): rótulo em `ANNUAL_SITUATION_LABELS_V1`, tom `failed`; texto explicativo **aguardando a responsável**.
- `src/student-portal/portal-demo-app-v1.tsx` (≈759-829): exemplo da situação nova, com dados inventados.

### Configurações (liga/desliga)

- Contrato `settings/assessment-names-v1.ts`: `previousCouncilRule: z.boolean()` na resposta e operação `save-previous-council-rule`.
- Serviço `settings/assessment-names-v1.ts`: ler `bloquear_conselho_anterior`; gravar com `UPDATE gradebook.ano_letivo SET bloquear_conselho_anterior=$1 WHERE ano=$2` + `recordResetWriteV1(..., 'academic-policy', ...)`.
- Tela: Switch "Aluno aprovado no conselho anterior não pode ser aprovado pelo Conselho" no card `council-rules-v1.tsx` (regra 1).

### Guia "Cadastros"

**Navegação** — `src/platform/gradebook-workspace-shell.tsx`
- Linhas 22-31: inserir `{ id: 'registrations', label: 'Cadastros' }` **entre** `reconciliation` e `settings`.
- `SURFACE_SECTIONS_V1` (≈106-112): `registrations: RegistrationsPage` com `preloadedSectionV1(() => import('../features/gradebook/registrations/registrations-page-v1'))`.
- Conferir `tests/platform-settings-and-navigation-1287.test.tsx` e `tests/gradebook/year-visit-memory-1287.test.tsx` (ordem das guias).

**Contrato novo** — `shared/gradebook-contracts/registrations/previous-council-v1.ts`
- Pedido: `{ op: 'read', year, classId? } | { op: 'save', year, studentId, value: boolean | null }`.
- Resposta `ready`: `classes: [{ id, label, total, registered }]` e, com `classId`, `students: [{ id, name, photo, value: boolean | null }]`.
- `state` igual aos outros (`invalid-request`, `not-authorized`, `not-found`, `conflict`, `unavailable`).

**Servidor novo**
- `server/gradebook/application/registrations/previous-council-v1.ts`: leitura agrupando `gradebook.aluno` do ano por turma
  (`registered = count(conselho_anterior IS NOT NULL)`), só alunos ativos (mesmo filtro da Ficha);
  gravação `UPDATE gradebook.aluno SET conselho_anterior=$1, conselho_anterior_por=$2 WHERE id=$3 AND ano=$4`
  numa transação com o mesmo lock anual e `recordResetWriteV1` dos outros escritores (o Portal precisa republicar).
- `server/gradebook/http/registrations-routes-v1.ts`: copiar `assessment-names-routes-v1.ts` (POST, origem oficial, `requireAuth`,
  `authorizeGradebookRuntimeV1`, `Cache-Control: no-store`) e registrar onde as outras rotas do BN são registradas.

**Tela nova** — `src/features/gradebook/registrations/registrations-page-v1.tsx` (+ `registrations-client-v1.ts`, `registrations-v1.css`)
- Esquerda: copiar o padrão de `CouncilClassesV3` (`relational-council-page-v3.tsx:104-137`, `fieldset` + botões com `aria-pressed`).
  Cor do botão: verde `registered === total`, vermelho `registered === 0`, amarelo no meio. Turma sem alunos: sem cor.
- Direita: linhas como `StudentRowV1` (`student-records-page-v1.tsx:87-146`) com `LinkedStudentPhotoAvatarV1` (BN-DEC-054)
  e, no lugar da ação, dois chips no padrão do `ToggleButtonGroup` da etiqueta do livro (`src/features/library/titles.tsx` ≈703-726):
  "Aprovado no conselho anterior" / "Não aprovado no conselho anterior". Clique grava; clique no chip já marcado volta para não cadastrado (`null`).
  Atualização otimista com volta se a gravação falhar; recontagem do botão da turma na hora.
- Sem textos explicativos na tela.

### Reset anual, exclusão e recuperação

- `server/gradebook/application/settings/year-reset-v1.ts` (52, 109, 213) e `server/student-identity/reconciliation/remove-v1.ts` (28, 64-71) já tratam as colunas;
  incluir `bloquear_conselho_anterior` onde o reset trata o `ano_letivo`.
- `server/gradebook/recovery/current-gradebook-schema-v1.ts` e `logical-backup-recovery-v2.ts`: incluir a coluna nova.

### Documentos

- `docs/gradebook/RELATIONAL_COUNCIL_V3.md:54`: trocar pela regra nova (não acrescentar ao lado).
- `docs/gradebook/DECISIONS.md`: nova BN-DEC com "Substitui" (a linha 54 acima e o valor fixo 2 da importação) e "Contratos alterados":
  `relational-council-v3`, `settings/assessment-names-v1`, `self-v1`, `academic-student-reader-v1`, novo `registrations/previous-council-v1`.
- `docs/gradebook/PROJECT_STATE.yaml`, `docs/gradebook/CONSUMER_MAP.md` (novo consumidor), `docs/gradebook/ACADEMIC_CONTEXT.md` (regras do ano).
- Apagar este arquivo de especificação na PR de implementação.

---

## Testes a criar ou ajustar

- `tests/gradebook/engine/simplified/resolve-simplified-annual-outcome-v1.test.ts`: limite 0 desligado; acima do limite com recuperação pendente → `REPROVADO APÓS RECUPERAÇÃO` (coisa estranha a);
  `previousCouncilApproval` em elegível → `REPROVADO PELO CONSELHO ANTERIOR`; em recuperação pendente → continua `EM RECUPERAÇÃO`; aprovado na recuperação continua aprovado.
- `tests/gradebook/council-v3/relational-council-contract-schema-v3.test.ts`, `relational-council-service-v3.test.ts`, `relational-council-ui-v3.test.ts`: códigos `above-limit` e `previous-council` "para conhecimento", fora da contagem.
- `tests/student-portal/academic/annual-situation-v1.test.ts` e `tests/student-portal/ui/workspace/student-workspace-v1.test.tsx`: situação nova e edição antiga sem os campos.
- `tests/gradebook/records/student-records-ui-v1.test.tsx`: filtro "Reprovado".
- Novo `tests/gradebook/registrations/*`: cor do botão (verde/vermelho/amarelo, aluno novo deixa amarelo), gravação, `null`, autorização.
- `tests/gradebook/relational-schema/current-schema-v1.test.ts` e `tests/student-portal/persistence/migrations-v1.test.ts`: migrations novas.
- Todos os dados de teste inventados (repositório público).

## Ordem de publicação

1. `gradebook-simplified/0031` (coluna nova com padrão `false`, nada muda).
2. Deploy do código.
3. `student-portal/0048` depois do deploy (o código novo aceita edições com e sem os campos).
4. Republicar as notas do Portal.
