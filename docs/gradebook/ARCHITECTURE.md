# Arquitetura — estado relacional e consumidores

O [mapa por consumidor](CONSUMER_MAP.md) é parte deste documento. Relatórios (BN-DEC-043), Boletins (20/11/2026), Centrais e o Audit Workspace V1 foram retirados e não têm rota.

## Caminho integrado de importação

```text
Relação + planilhas dos professores, lidas no navegador
  → reconhecimento e normalização para payload canônico V9
  → POST /api/gradebook/import-persistence
  → withOfficialGradebookDatabaseV1
  → Hyperdrive PROD_DB → PostgreSQL/Supabase
  → createGradebookImportService (sobre createRelationalImportWriter)
  → fatos relacionais de estado atual; nota/instrumento granular sem histórico de valor anterior
```

A Relação é mestre para nome/situação/vínculo até 2026; de 2027 em diante, o relatório de alunos do Smecel ([Conciliação](../student-identity/RECONCILIATION_V1.md), BN-DEC-131). Notas referenciam instrumento/aluno; oferta é ano/turma/disciplina/professor. Valores em milésimos e `N/C` não são confundidos com vazio. `AM/U` permanecem referência independente; totais derivados pertencem ao motor. Arquivo original não é alterado.

A unidade acadêmica de escrita e idempotência foi homologada na #613. Atualização de diagnóstico operacional pode ocorrer mesmo em `no-changes`; isso não é DML acadêmico.

## Auditoria de importação atual

`GET/POST /api/gradebook/import-diagnostics` usa `gradebook.importacao_diagnostico` e resolve identificação do aluno por turma/vínculo/cadastro. A última observação de arquivo/ano substitui as ocorrências anteriores, conforme #629/#862; diagnósticos resolvidos e seus tratamentos humanos não permanecem como registros órfãos. A Auditoria monta somente a leitura desse estado corrente.

A fotografia persistida e a apresentação operacional do preflight retêm apenas achados acionáveis para o usuário: `blocking-error` e o warning `above-maximum`. Avisos técnicos/esperados como recuperação sem resultado calculado salvo e máximo qualitativo `*` continuam existindo internamente para preservação/normalização fail-safe, mas não poluem a Auditoria nem a lista de avisos para revisar; nenhum deles altera fatos acadêmicos por si só. A exceção é a coluna com `*` sem nome nem nota: é uma coluna sem uso, e a importação retira a atividade antiga desse lugar (BN-DEC-069).

## Provedor não é modelo de dados

Mapa atual e critérios de classificação: [STORAGE_RUNTIME_MAP.md](STORAGE_RUNTIME_MAP.md).

`withOfficialGradebookDatabaseV1` exige `GRADEBOOK_STORAGE_PROVIDER=postgres` e o binding `PROD_DB` em todos os ambientes, sem fallback D1 (BN-DEC-041). Os handlers recebem só as portas nativas PostgreSQL (`query`, `executeNative` e transação) em `GRADEBOOK_DATABASE`. `GRADEBOOK_D1` saiu do ambiente em 30/11/2026 (auditoria ENX-040): não está no `RuntimeEnv` nem no schema de `validateEnv`. Um nome `d1-*` que reste no código não indica o provider físico.

## Projeções relacionais e motor

Desempenho e Portal chamam `resolve-simplified-academic-engine-v1.ts` e `resolve-simplified-annual-outcome-v1.ts`; nenhuma segunda fórmula é acrescentada na UI. A projeção oferta/aluno `relational-academic-projection-v1.ts` (`projectMany`, PR #636) era usada só pelo Boletim e foi removida com a aba em 20/11/2026.

A precedência de situações terminais continua no núcleo/serviço anual. O fato de não calcular resultado para ASSISTIDO não dispensa uma futura projeção de visualização das suas notas quando exigida pelo contrato de Desempenho.

## Consumidores e reancoragem

O catch-all mantém os transportes vigentes de importação, diagnósticos, Desempenho, Conselho, Configurações e workspace operacional. Os transportes V1/V2 retirados pela #1079 recebem HTTP 410 depois dos guards, sem banco; Relatórios, Boletins e Audit Workspace não têm rota (404). Nenhum núcleo acadêmico foi removido com eles.

A Auditoria atual apresenta a fotografia de diagnósticos do ano global, somente leitura; a substituição transacional da fotografia pertence ao fluxo de importação. A trilha humana da #674 saiu em 30/11/2026 (ENX-001) e a `0026` remove a tabela.

Alvo: PostgreSQL/fatos → núcleo acadêmico → read models compactos → experiências. Decisões humanas têm requisitos próprios de durabilidade; não inventar resultados ou snapshots para preencher lacunas.

## Segurança e publicação

Mesmo shell, Entra e autorização server-side. Respostas acadêmicas `no-store`, sem storage persistente no browser. Os handlers e gates têm composições diferentes; não declarar todas as rotas OFF/ON por uma única flag documental. #648/#654 não alteram binding, segredo ou identidade; suas relações novas têm ACL mínima para a role backend já provisionada.

Logs não podem divulgar payloads, SQL sensível, credenciais ou dados acadêmicos. Homologação de autenticação, consistência, frescor, concorrência e recuperação ocorre por consumidor antes do aceite #347/#406/#596.
