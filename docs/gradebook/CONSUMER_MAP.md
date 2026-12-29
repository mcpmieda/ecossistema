# Mapa dos consumidores

Vigência por versão: [CONTRACT_VERSION_MAP.md](CONTRACT_VERSION_MAP.md). Este mapa é um diagnóstico estático dos caminhos, não homologação visual conjunta nem teste HTTP autenticado.

Prefixos: HTTP em `server/gradebook/http/`; aplicação em `server/gradebook/application/`; provider em `server/gradebook/persistence/postgres/`.

| Consumidor / rota | Cadeia e fonte | Estado |
| --- | --- | --- |
| Importação — POST `/api/gradebook/import-persistence` | Function → provider → `import-service.ts` → `relational-import-writer.ts` → catálogos/vínculos/instrumentos/notas/fechamentos | homologado #613; V10/V11 unidos sem mudança de comportamento (#1491) |
| Auditoria atual — GET/POST `/api/gradebook/import-diagnostics` | Function → provider → substituição transacional/consulta relacional de diagnósticos | retenção #629; leitura do ano global, somente leitura, sem correção automática |
| Workspace operacional — POST `/api/gradebook/operational-workspace`, V2 | `GradebookYearProvider` (`bootstrap`) e catálogo de turmas do Painel do Aluno (`search` de turmas) → handler → `createRelationalWorkspaceV2` → tabelas atuais | `context`/`center` e a busca de alunos, professores e componentes saíram em 30/11/2026 (ENX-002, D19) |
| Desempenho — POST `/api/gradebook/performance`, V2, V5 e V6 | shell → página/clientes → dispatch → leitura relacional única → projeções do motor simplificado | matriz, lentes, detalhe e perspectivas V6; V5 e V6 ficam na memória da página, conferidas pelo carimbo da Ficha (BN-DEC-075); o detalhe do aluno pede também a recuperação de cada componente (BN-DEC-094) |
| Conselho — POST `/api/gradebook/council-workspace`, V3                       | shell → página/hook/client V3 → handler → `createRelationalCouncilV3` → performance relacional + fatos do Conselho       | #648/#676: ano explícito, reunião, votos, decisão humana 1/2/3 e recuperação não feita, só no estado atual (BN-DEC-049); a lista de turmas só é relida quando o carimbo da Ficha muda (BN-DEC-076) e traz cada turma inteira, para abrir na hora (BN-DEC-077), lida com a escola de uma vez (BN-DEC-113)                      |
| Ficha — POST `/api/gradebook/student-records`, V1 | shell → página/hook → handler → `createStudentRecordsV1` → performance relacional + `councilComponentsV3`; cadastro do Relatório de alunos e frequência do ano (`readStudentYearsV2`, com as faltas por matéria pela grade da turma e os dias letivos do calendário) lidos à parte; `roster` (relação e situações, também do resumo do ano) e `stamp` na mesma rota | BN-DEC-055/056: só leitura, uma turma por vez, área Desempenho; sem cálculo próprio. BN-DEC-074: relação primeiro, memória da página conferida pelo carimbo; BN-DEC-092: a frequência sozinha relê a turma de cima só depois de 5 min; BN-DEC-093: as outras relações a partir do clique na busca, e com "Todos" só as fichas dos boletins perto da tela |
| Ano letivo — POST `/api/gradebook/school-years`, V1 | Configurações do Centro → `src/platform/school-years-setting-v1.tsx` → handler administrativo → `settings/school-years-v1.ts` (lista e cria) e `settings/school-year-removal-v1.ts` (exclui, com a prova e as travas de [SCHOOL_YEARS.md](SCHOOL_YEARS.md)) | BN-DEC-132; os arquivos das fotos saem do armazenamento depois do banco |
| Projeção anual | `read-models/performance/relational-performance-v2.ts` → `src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts` (também consumido por `server/student-portal/academic/academic-reader-v1.ts`) | resultado anual calculado no mesmo núcleo para Desempenho, Conselho e Portal |
| Transportes retirados: Workspace V1, Performance V1 e Conselho V1/V2 (#1079); Performance V4 (06/12/2026) e V3 (13/12/2026, ENX-007) | handler → guards de auth/capability/origem/método/tamanho/validação → HTTP 410 `{ state: 'retired' }` | sem banco (`server/gradebook/http/retired-request-v1.ts`) |
| Relatórios, Boletins e Audit Workspace | — | sem rota; `/api/gradebook/reports`, `/bulletins` e `/audit-workspace` respondem 404 |

## Caminho acadêmico atual

V2 consulta `ano_letivo`, `turma`, `vinculo`, `aluno`, `oferta`, `disciplina`, `professor`, `instrumento`, `nota`, `fechamento` e `conselho_decisao`. Toda resposta usa transação read-only/repeatable-read. Matriz/detalhes fazem até seis instruções incluindo SET, sem N+1; catálogo três. Limite de 1.000 pares é explícito, não truncamento.

`GradebookYearProvider` (em `src/App.tsx`) compartilha em memória o ano escolhido no topo do Centro entre o Banco de Notas, a Importação e o Painel do Aluno. A escolha fica na própria aba (BN-DEC-063) e, sem ela, abre o ano em curso (`currentYear`, BN-DEC-132); uma troca invalida as leituras. A Relação cria o ano até 2026; de 2027 em diante ele é criado em Configurações. O relatório de alunos do Smecel e as notas nunca criam ano. `readAt` identifica a hora da leitura, não uma versão permanente da fonte. AM/U, cobertura, cálculo, comparação descritiva, referência e decisão humana são separados.

O provider exige PostgreSQL e `PROD_DB` em todos os ambientes; os serviços usam portas PostgreSQL nativas em `GRADEBOOK_DATABASE`; `GRADEBOOK_D1` saiu do ambiente em 30/11/2026 (ENX-040). Remoção de código segue composição/SQL/testes, não busca por nome.

## Conciliação — #1269 / #1276

Importação do Relatório e aba Conciliação consomem `shared/student-identity/reconciliation-v1.ts` e o núcleo `server/student-identity/reconciliation/`. O Portal lê a projeção canônica e o ano de nascimento do cadastro conferido (`student_portal.student_birth_v1`). Relação V9 conserva o normalizador compartilhado e veta fusão de UIDs. Excluir o ano leva os dados dele na conciliação. [Contrato e validação](../student-identity/RECONCILIATION_V1.md).

## Portal do Aluno — revisão acadêmica e concorrência

Toda transação com mudança acadêmica efetiva incrementa uma vez a revisão anual e grava evento/outbox atomicamente; no-op, rollback ou replay não geram evento. Produtores: importação (`import-service.ts`, finalizando depois do último flush de `relational-import-write-buffer-v11.ts`), Conselho V3 (`council/relational-council-v3.ts`), Configurações (`settings/assessment-names-v1.ts`), Cadastros (`registrations/registrations-v1.ts`) e Conciliação (`server/student-identity/reconciliation/storage-v1.ts`). Diagnósticos (`import/import-diagnostics-snapshot-v1.ts`), Frequência e **Reorganizar chamada** mudam só a revisão que invalida a prévia da exclusão do ano. Um escritor novo de parâmetro acadêmico ou SQL administrativo fora dos serviços precisa do mesmo registro antes de ser habilitado.

O que o aluno lê com a sessão roda numa fotografia só de leitura, sem trava (`readPortalSnapshotV2`). O que ele grava (primeiro acesso, login, sair e "Estou ciente") usa `accountTransactionV1`: o global compartilhado e a trava da própria conta, que não é de ano nenhum, com CAS até o commit. Quem escreve num ano (importação, Conselho, Conciliação, políticas e comandos administrativos) usa a trava exclusiva dele; no Portal, por `yearTransactionV1` ou `lockAcademicYear`. Protocolo e limites em [SCHOOL_YEARS.md](SCHOOL_YEARS.md) e PA-DEC-008.

Consumidores: Eligibility → edição publicada e lista do Painel do Aluno; AcademicRevision → publicação. A entrada do aluno e o ano que o Portal abre vêm de `portalYearsV1` (`server/student-portal/auth/student-years-v1.ts`). `lockAcademicYear` inclui aquisição prévia do global compartilhado; `projectPreparedSourceV2` projeta só a edição aprovada, com allowlist, conta autenticada e versão preservada (não há leitura ao vivo das notas).

Excluir um ano leva também o que o Portal tem dele e, de quem só existe nele, a conta (BN-DEC-132). Depois da exclusão acadêmica saem `student_portal.revision_event`, `student_portal.year_reset_preview_proof` e `student_portal.academic_revision` do ano (#870); criar o ano de novo recria a coordenação.

### Apresentação acadêmica — #745

Contrato `shared/gradebook-contracts/student-portal/academic-presentation-v1.ts`: valor/máximo da nota e mínimo anual no mesmo snapshot, e `special` para quem é "Não reprova" (nota sempre no mínimo ou acima, BN-DEC-095); saída V1 `boolean | null`. Regra proporcional em `application/results/relational-performance-facts-v2.ts`; fatos oficiais AM/U continuam independentes dos cálculos descritivos. Detalhes em [CONTRACTS.md](CONTRACTS.md).

| Caminho                                                                                             | Papel / estado desta entrega                                                                                                                                             |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `application/import/relational-import-writer.ts` → `import-service.ts`/finalizer                    | Produtor atual: versiona mudanças acadêmicas efetivas e, até 2026, cria o ano com a Relação e as regras do ano mais próximo; depois, `student_portal.open_school_year_v1` cria o ano com as regras do anterior. O mínimo e os pontos do ano mudam em Configurações (`application/settings/year-points-v1.ts`). |
| `student_portal.academic_year_policy_v1` → `server/student-portal/academic/academic-reader-v1.ts`   | Fonte restrita dos pontos do ano e fatos/revisão numa query; #747 integrou classificação proporcional oficial; máximo ausente continua `null`.                             |
| `migrations/student-portal/0006_gradebook_revision_year_range_v1.sql`, `record_gradebook_change_v1` | Mecanismo aceita `academic-policy`, que Configurações registra na mesma transação da mudança; não é trigger. |
| `src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts`              | Único helper BN para o Portal, implementado na #747; sem fórmula no schema ou UI.                                                                                        |
| `server/student-portal/academic/academic-reader-v1.ts` → publicação/Self                            | #747 ligou o helper às parciais e finais oficiais; mantém filtragem/CAS/revisões, U interna e marcadores.                                                                |
| `src/features/student-portal/grades/`                                                               | #750/#757 apresentam classificação recebida, sem mínimo fixo, aritmética, reconstrução de nota ou resultado.                                                             |

### Observações granulares e nomes — #817

`canonical-import-v9` identifica as observações; o pipeline transacional da importação é o mesmo. `nota.valor NULL` observado e `notDone` opcional atravessam Desempenho V2/V3, Portal acadêmico/publicação/Self. `assessmentLabelV1` é o único resolvedor de AV1/AV2 por ano/trimestre, reaproveitado pelos mesmos consumidores. O editor de nomes usa a coordenação/revisão anual e a invalidação compartilhada.

### Valores das notas por ano — 29/12/2026

`YearPointsV1` chega ao Desempenho e ao Conselho pelo `context` da leitura (`relational-performance-v2.ts`), à Ficha pelo `regime` (`student-records-v1.ts`), ao Portal pela edição ou por `academic_year_policy_v1` (`academic-reader-v1.ts`) e às telas pelas respostas deles: nenhuma tem número próprio. Regra em `CONTRACTS.md`, "Valores das notas por ano letivo".

### Regras do Conselho por ano — BN-DEC-070

`settings/assessment-names-v1` passa a ler e gravar o limite de disciplinas (`councilLimit`) e a chave do conselho anterior (`previousCouncilRule`); o produtor é `server/gradebook/application/settings/assessment-names-v1.ts`, que republica o Portal inteiro. O contrato `registrations/registrations-v1` (rota `/api/gradebook/registrations`, só administrador; a turma e o aluno com a marca estão em `registrations/previous-council-v1`) lê as turmas e grava a marcação de um aluno (`save`) ou da turma inteira (`save-class`), só em quem ainda não a tem, e republica só quem mudou. Quem lê a marca lê a view `gradebook.previous_council_v1` (`0035`): a feita à mão ou, de 2027 em diante e sem ela, a que vem do Conselho do ano anterior (`inherited`), que se corrige com a outra marca e não se desmarca; por isso `save` responde com a marca como ela ficou. O mesmo contrato traz a chamada da turma: `roll` (número e nome de quem está na sala, para imprimir), `reorganize-preview` e `reorganize` ([Conciliação](../student-identity/RECONCILIATION_V1.md)). Consumidores do resultado: o núcleo `resolveSimplifiedAnnualOutcomeV1` dá `councilBlock` a `relational-performance-v2` (Desempenho, Ficha, Boletim), ao serviço do Conselho (`relational-council-v3`, códigos `above-limit` e `previous-council`) e ao leitor do Portal, que recebe a mesma marca pela view `student_portal.academic_previous_council_v1` (`0055`).

