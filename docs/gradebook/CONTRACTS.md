# Contratos — vigência, compatibilidade e lacunas

## Conciliação anual — #1269 / #1276

[Conciliação V1](../student-identity/RECONCILIATION_V1.md) especifica o DTO discriminado, validação integral C3, continuidade de origem distinta de identidade, decisões duráveis, CAS/idempotência, ativação do lote e PIN numa transação, transição de nascimento/QR, retenção e reset. Contrato compartilhado registrado na #1276. UIDs, notas, contas, fotos e autorização conservam seus contratos.

De 2027 em diante (BN-DEC-131) o mesmo contrato abre o ano: `academicYear` de 2026 a 9999 em todas as operações; `new-student`, para a linha que é de um aluno novo; o erro `status`, da situação de matrícula desconhecida; situação `smecel-only` da pessoa; e, só nesses anos, `counts.newStudents`, `smecelOnly` nas origens do detalhe e nascimento, Filiação 1 e INEP nos candidatos. Em 2026 as respostas têm exatamente os campos de antes, porque uma aba aberta antes da publicação recusa campo novo.

A aba Relatórios e o módulo institucional V1/V2 saíram pela BN-DEC-043; `POST /api/gradebook/reports` não tem rota e responde 404. A aba Boletins saiu em 20/11/2026.

A classificação canônica de versões `CURRENT / COMPATIBILITY / REMOVIDO` está em [CONTRACT_VERSION_MAP.md](CONTRACT_VERSION_MAP.md). **Não inferir vigência pelo maior sufixo `vN`.**

## Desempenho analítico #815

Transporte V6 aditivo, cinco perspectivas descritivas sobre a mesma projeção relacional e PDF docente disponível em Desempenho. V1–V5, autoridade, núcleo acadêmico e schema preservados. O pedido V6 sempre traz `includeLearning: true` e `includeStudentDimensions: true`, e a resposta sempre traz `learning` (#831) com as dimensões por aluno; o pedido sem as duas é inválido (auditoria 2026-11-25, ENX-232).

Leitura dos indicadores (decisão D16 de 29/11/2026: ressalvas e detalhes de cálculo saem das telas e ficam aqui):

- Nos resultados e na participação, instrumentos exigidos em branco contam como não feitos e somam zero (BN-DEC-042), sem alterar os dados originais. A participação usa instrumentos com pontuação máxima válida e é comparada entre trimestres mesmo com campos em branco; instrumentos sem escala válida ficam fora do percentual. Avaliações e atividades para revisar consideram apenas notas lançadas.
- O ganho médio da recuperação paralela descreve a nota, não prova a causa da melhora; aplicabilidade e substituição vêm do núcleo acadêmico.
- Como todo resultado é final desde a BN-DEC-042, quase nenhum aluno fica sem conclusão.
- As notas são calculadas para acompanhamento, não para diagnóstico cognitivo, disciplinar, de presença ou evasão; os destaques "Onde olhar primeiro" servem para abrir o detalhe.
- A diferença quantitativo × qualitativo mostra onde o desempenho é maior, não o motivo.
- Participação avaliada resume as notas de participação dadas pelos professores; não mede presença nem comportamento.

## Portal P2 — classificação de apresentação #745

`academic-presentation-v1.ts` contrata a entrada interna BN e reutiliza o valor
`meetsMinimum: boolean | null` do reader V1, sem campo/versão HTTP adicional.
Esta entrega define o contrato; o helper e a composição serão implementados na #747.

A autoridade proporcional já está em `application/results/relational-performance-facts-v2.ts`,
`performanceCellV2`. O mínimo vem de `gradebook.ano_letivo.minimo_aprovacao`, exposto
por `student_portal.academic_year_policy_v1.minimum_approval` no mesmo snapshot dos fatos
e da revisão. É um mínimo **anual em milésimos**, não percentual nem limiar absoluto
de cada instrumento. O denominador anual é a soma das constantes do núcleo
`SIMPLIFIED_TERM_MAXIMUM_MILLI_V1` (30.000 + 30.000 + 40.000 = 100.000).
Classificar exatamente `valor * máximoAnual >= máximoDaNota * mínimoAnual`, com
produtos inteiros sem perda de precisão; nunca arredondar o limiar, usar tolerância,
limitar a 100% ou fixar 60%. Esta classificação de apresentação não determina REC,
Conselho ou resultado anual, nem substitui AM/U oficiais pelos cálculos descritivos.

| Caso | Contrato |
| --- | --- |
| Valor abaixo / igual / acima do limiar | `false` / `true` / `true`; igualdade exata. |
| Zero normalizado pelo BN | Continua `score:0`; participa da comparação. |
| Ausente / N/C / R/R / REC pendente | Preservar `kind`; não acrescentar valor, máximo ou booleano. R/R é só texto (BN-DEC-081): a reprovação pelo regimento é calculada pelo núcleo. |
| Máximo ausente, zero ou negativo | `null` na classificação; máximo inválido nunca vira denominador. Wire continua aceitando somente máximo positivo ou `null`. |
| Mínimo ausente | `null`; número inválido, fracionário ou não seguro é erro de contrato, sem coerção. |
| Acima do máximo | Preservar valor e classificar sem clamp; não corrigir fato oficial. |
| Parciais / T1…T3 / REC numérica aplicável | Mesmo helper; máximo do instrumento ou constante do trimestre, respectivamente. Aplicabilidade/ocultação continua antes da apresentação. |
| U interna | Preservar fato e máximo atualmente desconhecido (`null`), portanto classificação `null`; não criar célula anual no self V1. |

Exemplos exclusivamente sintéticos: com mínimo anual 60.000, máximo 30.000,
17.999 fica abaixo e 18.000 atinge; com mínimo anual 75.000, o mesmo máximo exige
22.500. Uma parcial de máximo 2.000 atinge o segundo perfil em 1.500, não em
75.000. Esses dois perfis verificam parametrização; não alegam dois mínimos
produtivos nem autorizam editar o mínimo atual.

Ownership: somente `src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts`
implementará `ResolveStudentMarkPresentationV1` na #747; o adapter
`server/student-portal/academic/academic-reader-v1.ts` fornece os fatos e o mínimo.
Frontend #750 apenas mapeia `true`/`false`/`null` para apresentação azul/vermelha/neutra,
preservando texto e os marcadores; nenhum cálculo ou política acadêmica no browser.
Não mover nem modificar a classificação descritiva de Desempenho nesta entrega.

Auditoria 2026-11-25 (MAN-077): o Portal ainda fixa 60% no navegador para escrever "Mín. 18 · Máx. 30"
e o entalhe do medidor, e confere essa linha contra `meetsMinimum`. Para retirá-la sem quebrar abas
abertas, que validam o self com esquema estrito, a nota `score` do self V1 passou a **aceitar**
`minimum` opcional (pontos do limiar do trimestre, `null` quando a divisão não é exata). Na publicação
seguinte, o BN calcula o limiar no núcleo de apresentação (`máximoDaNota × mínimoAnual ÷ máximoAnual`,
só quando exato, sem arredondar), o leitor o envia nas notas finais de trimestre e REC, e a tela usa
esse valor e apaga a constante de 60% e as heurísticas. Até lá, nenhum servidor envia o campo.

### Revisão de parâmetros e limite do produtor

O importador V11 finaliza mudanças efetivas do V9 após o flush físico; criação do
ano inclui os parâmetros iniciais e evento de Relação. Nome/turma/vínculo e
instrumentos/notas já participam do fluxo de revisão. Não confundir sincronização
de perfil cadastral Portal com edição da política acadêmica anual.
Na baseline auditada `910bb6f`, **não existe operação ativa para editar
`minimo_aprovacao`**. A função instalada `student_portal.record_gradebook_change_v1`
aceita `academic-policy`, mas não é trigger automático sobre a tabela.
O wrapper atual `server/student-portal/integration/year-reset/writer-v1.ts`
também não aceita essa causa; sua extensão tipada pertence ao futuro editor,
não a esta entrega de apresentação.
Qualquer produtor futuro de política exige escopo próprio: comparar mudança real,
adquirir a coordenação existente, atualizar parâmetros e registrar uma vez
`academic-policy`, `affects_academic=true`, lista anual vazia, na mesma transação.
No-op não chama o registrador; rollback desfaz tudo; replay conserva o evento.
Publicação/reader devem recusar a revisão antiga e exigir atualização explícita,
sem mudar por conta própria a publicação vigente ou o resultado acadêmico.

Provas em `tests/student-portal/bn-contract/presentation-*.ts`: compatibilidade e
entrada estrita, vetores de conformidade para #747, comparação com o classificador
BN existente para mínimos 60.000/75.000 e simulação PGlite de evento de política,
replay e rollback. A simulação prova capacidade do mecanismo, não um endpoint de
edição de perfil nem concorrência PostgreSQL nativa. Implementação/adapter e
aceite visual permanecem #747/#750/#757–#759.

Base: BN-DEC-022, #613 e programa #182.

## Caminho relacional

| Fronteira                         | Referência                                                                                                                                                               | Situação                                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Importação                        | `shared/gradebook-contracts/imports/import-persistence-transport-v9.ts`                                                                                                  | externo V9; homologado #613                                                                                             |
| Diagnósticos                      | `shared/gradebook-contracts/imports/import-diagnostics-v1.ts`                                                                                                            | evidência atual #629; atomicidade reforçada na #636 integrada/publicada                                                 |
| Serviço incremental               | `server/gradebook/application/import/import-service.ts`                                                                                                                  | serviço interno único sobre `relational-import-writer.ts`, sem nova versão HTTP                                         |
| Cálculo simplificado              | `src/gradebook-domain/calculations/simplified/`                                                                                                                          | núcleo em milésimos                                                                                                     |
| Projeção anual                    | `src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1.ts`, via `server/gradebook/application/read-models/performance/relational-performance-v2.ts` e `server/student-portal/academic/academic-reader-v1.ts` | turma atual, decisão humana separada; não transporte UI                                                                 |
| Workspace operacional V2          | `shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2.ts`                                                                                 | `bootstrap` (anos materializados) e `search` de turmas; `context`/`center` saíram (ENX-002)                             |
| Desempenho relacional V2/V3/V5 | `shared/gradebook-contracts/performance/relational-performance-v2.ts`, `performance-analysis-v3.ts` e `performance-dashboard-v5.ts` | matriz/lentes/detalhe integrados; panorama e ranking descritivo no servidor na #672 |
| Conselho relacional V3            | `shared/gradebook-contracts/council/relational-council-v3.ts`                                                                                                            | contrato #648, BN-DEC-049 e BN-DEC-053; reunião que abre, fecha e reabre, só o estado atual, com decisão humana explícita                        |
| Auditoria atual V2                | `shared/gradebook-contracts/imports/import-diagnostics-v1.ts`                                                                                                            | #658/#676 reutiliza o contrato vigente para leitura corrente do ano global                                              |
| Tratamento humano da Auditoria V1 | (retirado)                                                                                                                                                               | retirado em 30/11/2026 (ENX-001, D19); `gradebook-simplified/0026` remove a tabela depois do deploy                      |
| Reset anual V1                    | `shared/gradebook-contracts/settings/year-reset-contract-v1.ts`                                                                                                          | contrato #688; prévia versionada e execução transacional de um ano, sem reset global                                    |

Comparação relacional `match | mismatch | unavailable` e reconciliação histórica `match | expected-difference | mismatch | not-comparable` não são intercambiáveis. Nunca tratar indisponibilidade como correspondência.

Diagnósticos V1 admitem observação vazia. A #636 envia esse vazio e substitui o conjunto em transação, sem limpeza paralela pelas notas. Última observação confirmada pelo servidor; sem ordem cronológica entre abas nem histórico de resolvidos. Histórico acadêmico continua separado. Pela auditoria BD-019 (decisão D19 de 29/11/2026), o registro da Auditoria perdeu `firstObservedAt`, `lastObservedAt` e `observations`: cada observação substitui a anterior, então eram sempre constantes, e nenhuma tela os lia. A `0024` remove `primeiro_em` e `ocorrencias`; `ultimo_em` continua ordenando a lista. Uma aba aberta com a versão anterior mostra a Auditoria indisponível até recarregar.

## Workspace operacional V2 — contratos #639/#676

O endpoint operacional distingue `contractVersion: 2` e só oferece consultas: `bootstrap` retorna os anos materializados, mais recente primeiro, e `currentYear`, o ano em curso, em que a tela abre (BN-DEC-131; `null` enquanto nenhum começou); `search` lista turmas do ano global para o Painel do Aluno. Identidade inteira e ano explícito; nenhuma versão, data ou resultado acadêmico é fabricado. Contrato com validação de entrada/saída, limites de página, busca literal e snapshot somente leitura/repeatable-read por requisição. O browser cancela/descarta respostas obsoletas, confere o contexto retornado e limpa informações quando perde autorização. A escolha do ano fica na própria aba (BN-DEC-063); trocar contexto não cria ano e nenhum consumidor compara anos. O transporte V1 recebe HTTP 410 (#1079).

## Retiradas da auditoria de 25/11/2026 — decisão D19

O responsável decidiu em 29/11/2026 (D19) retirar dos contratos as peças sem consumidor, registrando cada retirada. Nenhuma regra acadêmica muda. Uma aba aberta antes da publicação valida com o contrato antigo e pode mostrar a leitura como indisponível até recarregar, como já aceito na BN-DEC-042.

- `operational-workspace-transport-v2`: ficam `bootstrap` e `search` com `kind: 'class-group'`; saem as operações `context` e `center` e os demais `kind` da busca (ENX-002).
- Tratamento humano da Auditoria: rota, serviço e contrato saem; `year-reset-contract-v1` perde a contagem `auditTrail` (ENX-001).
- `relational-performance-v2`: as estatísticas da matriz ficam com `classRows`, `visibleRows`, `consideredCells` e `completeCells`, calculadas numa função só para a matriz e a projeção de outro trimestre (MAN-029); saem `eligibleRows`, `recoveryUnknownRows`, `noShowCells`, `incompleteCells` e `attentionRows`; a célula perde `warningCodes`, e o motor deixa de montar avisos que nenhuma tela lia (ENX-206).
- Motor simplificado (`resolve-simplified-academic-engine-v1`): saem `SIMPLIFIED_ENGINE_WARNING_CODES_V1`, `SimplifiedEngineWarningV1` e os campos `warnings` (ENX-206); saem `originalComplete`, a classificação `in-progress` de componente e os estados nulos de `recoveryRequired`/`applicable`, inalcançáveis desde a BN-DEC-042 (ENX-207).
- `import-persistence-transport-v9`: o resumo fica `committedWrites: { academicRecordVersions, total }`, sem `plannedWrites`, `assessmentDefinitions`, `assessmentComponents` e `academicRecords`; `academicRecordVersions` passa a contar só notas e fechamentos gravados, então uma Relação mostra "Dados atualizados" (BUG-057). A guarda `isGradebookImportPersistenceResponseV9` passa a exigir esses dois inteiros nas respostas `applied`/`no-changes`, que a tela lê: uma resposta sem eles vira "Resposta incompatível" em vez de erro na renderização (TST-027).
- `view-preferences-v1`: o limite de cada valor passa a ser 2.048 bytes UTF-8 em vez de 2.048 caracteres, medido em bytes como o CHECK de 4.096 bytes do banco (BUG-116).
- Detalhe de Desempenho: nenhum cliente pedia `includeRawSum` desde a ENX-148; em 11/12/2026 (decisão 7.4 da PR #1660) o campo saiu do pedido `cell-detail` e `rawMilli` saiu da célula de `relational-performance-v2`, com o código do servidor que os atendia. O núcleo continua calculando a soma. `scope-too-large` corresponde a `PERFORMANCE_LIMITS_V2` (150 alunos, 40 ofertas, 1.000 pares); a matriz nunca é truncada (ENX-149).

## Consumidores

Conselho usa V3 relacional; Auditoria usa somente diagnósticos atuais; Desempenho usa a projeção relacional V2, V3, V5 e V6; professor, componente e oferta vêm da importação (#660), sem cadastro manual. O ano global invalida e refaz as leituras no contexto selecionado. Ver [mapa](CONSUMER_MAP.md) e [Conselho V3](RELATIONAL_COUNCIL_V3.md).

## Auditoria atual V2 — #658

A superfície ativa reutiliza `import-diagnostics-v1` somente para listar a fotografia corrente de `gradebook.importacao_diagnostico` no ano global. Ela detecta, explica e sugere; não resolve, descarta ou corrige registros. O snapshot corrente é substituído pela nova observação da fonte, inclusive vazia. A trilha humana da #674 saiu em 30/11/2026 (ENX-001).

A política de retenção corrente é server-side: somente diagnósticos `blocking-error` e o warning `above-maximum` são materializados em `gradebook.importacao_diagnostico`. O contrato de transporte continua aceitando os demais códigos para compatibilidade e preflight; eles não ganham autoridade nem persistência apenas por serem enviados pelo cliente.

## Boletins

A aba Boletins do Banco de Notas foi removida em 20/11/2026 (pedido do responsável), com o contrato V2 #654, `POST /api/gradebook/bulletins` e `gradebook.boletim_snapshot` (migration `0022`); será refeita. O Boletim do Portal do Aluno não é afetado.

Preservar interpretação histórica, ano explícito, identidade server-side, concorrência, idempotência, histórico e decisão humana. Não fabricar campos/IDs apenas para formatos obsoletos. Toda mudança em `shared/` é registrada no PR que a faz, com o contrato alterado e o motivo, sem issue própria (BN-DEC-051).

## Desempenho — fonte funcional

`PAINEL DESEMPENHO`, 29/08/2026: §§2–6 contexto/matriz/Recuperação/situação; §§7–14 lentes/investigação; §§15–19 leitura/segurança/frescor/HeroUI; §20 aceite. Execução #634.

Metas de §16.1: payload inicial até 500 KB compactados; backend inicial p95 até 600 ms aquecido; detalhe p95 até 400 ms; matriz utilizável até 2 s no cenário documentado. A #668 registrou medição autenticada verde dessas quatro metas num recorte publicado; não é SLA universal.

A comparação entre trimestres (operação V4 da #649/#676, o seletor "Comparar com" e o campo `comparison` da matriz V2) foi retirada a pedido do responsável em 06/12/2026. As setas do painel contra o trimestre anterior continuam, pelo `previous` do V5.

## Conselho — única parte preservada do documento antigo

`APENAS CONSELHO`, 23/08/2026, sobretudo §12.9 pp.23–24: turma/aluno/discussão/decisão, evidências em camadas, não elegíveis, votação opcional, edição histórica e fechamento. Execução #635; a conciliação vigente é a decisão explícita #648, com as substituições da BN-DEC-049 (#1558).

Os códigos são exatamente 1 `APROVADO PELO CONSELHO`, 2 `REPROVADO PELO CONSELHO` e 3 `REPROVADO POR FALTA`. O contrato traz só o código da decisão; a tela escreve o rótulo. A contagem de votos (somente favoráveis/contrários, presentes derivado) saiu do contrato em 23/11/2026 e está em refação. Diretor, desempate e voto de minerva ficam fora do sistema; ADMINISTRADOR não implica diretor. Desde a BN-DEC-049, `open` leva `{ year, classId }`, sem justificativa, versão esperada ou chave de idempotência, e abrir de novo responde a reunião já aberta. Desde a BN-DEC-053 (04/12/2026), `close` leva o mesmo `{ year, classId }`, fecha a reunião aberta e `open` a reabre; não existe `reopen`; `session` é `{ state }` com `not-opened | open | closed`, nada é gravado com ela fechada, e a turma concluída (todos os alunos a deliberar com decisão) é estado derivado, não gravado. São deliberados os elegíveis e os alunos com recuperação ainda não lançada; os reprovados por N/C ou R/R na planilha aparecem só para conhecimento, sem voto e fora das contagens. Antes de a reunião estar aberta nada pode ser inserido, só visualizado; os comandos de decisão e votação estão em refação e hoje `open` é a única escrita. Só o estado atual é guardado: não há linha do tempo, histórico nem fotografia de fechamento, e a resposta não traz mais `timeline`, `closures`, `session.closedAt`, `session.snapshotCount`, `decision.version`, `session.version`, `reviewReference`, `sessionVersion` nem `currentVersion`. Falhas: `invalid-request`, `not-authorized`, `not-found`, `unavailable` e `scope-too-large` (HTTP 200, 400, 404, 422 e 503; não há mais 409). `classes` leva só `{ year }` e devolve todas as turmas do ano, sem paginação, cada uma com `tally: { approved, rejected, pending, forInformation }`, ausente só na turma que não pôde ser lida; ano com mais turmas que o limite responde `scope-too-large`, sem truncar. O contrato segue `contractVersion: 3`; detalhes em [RELATIONAL_COUNCIL_V3.md](RELATIONAL_COUNCIL_V3.md). Conselho anterior foi retirado do caminho ativo, sem apagar colunas históricas. O restante do documento antigo não governa importação, armazenamento, retenção ou Desempenho.

## Recuperação e schema

A baseline `migrations/gradebook-simplified/` foi reconstruída do catálogo e replay/drift tem teste próprio com tabelas completas, constraints, índices, funções e triggers. O teste sintético de projeção não é teste de reconstrução; são verificações separadas, integradas na #636 sem DDL produtivo. Restore dos dados/recursos externos continua pendente. Snapshots/votos/configurações ausentes só recebem extensão mínima após contrato/autorização.

## Anos materializados e R/R — contrato #676

`academic-year-v2` admite anos de 2000 a 9999, mas somente uma Relação importada pode materializar o contexto (de 2027 em diante, somente o relatório de alunos do Smecel: BN-DEC-131). Todos os transportes ativos carregam ano explícito e nunca comparam anos. `R/R` atravessa importação V9 como `['r']`, persistência como máscara própria (`rec_rr_mask`, devolvida pela `0033`) e projeções como `RR`, mas desde a BN-DEC-081 (14/12/2026) é só o texto da recuperação: conta como recuperação ainda não feita e não reprova ninguém. A reprovação pelo regimento (`failed-repeat`) é calculada pelo núcleo (BN-DEC-068), só para o aluno cujo ano as notas decidem (BN-DEC-080).

## Configurações e reset anual — contrato #688

`year-reset-contract-v1` expõe somente `preview` e `execute`. A prévia retorna contagens fechadas, revisão SHA-256 do ano/contagens e a frase exata de confirmação. A execução aceita somente a mesma revisão, `understandsIrreversible: true` e `RESETAR <ano>`; uma revisão divergente retorna `preview-changed`.

O serviço apaga os registros acadêmicos atribuíveis ao ano nas 30 relações do Gradebook e, ao concluir a mesma transação, elimina `revision_event`, provas de reset e `academic_revision` desse ano. Diagnósticos `ano IS NULL` não são inferidos. Diagnóstico com ano explícito só persiste quando `ano_letivo` está materializado; uma Relação recém-criada repete a Auditoria depois da persistência confirmada. O registro anual também sai; sequências/schema ficam. HTTP exige origem oficial, autenticação, `gradebook.persistence.admin`, provider PostgreSQL, gate produtivo e `no-store`. Ver [YEAR_RESET_SETTINGS.md](YEAR_RESET_SETTINGS.md).

## Portal do Aluno P1 — contrato BN #703

Baseline inspecionada: `9ac131b6be55f265b224c5096e45b63fbf37374a`, com #702 integrada. Esta seção congela contrato; não declara reader, revisionamento ou guard implantados. G-C exige #702 e #703 integradas e CI verde. DDL, implementação e concorrência real continuam nos owners D/G/S/H/I (#704/#706/#707/#714/#715).

| Contrato em `shared/gradebook-contracts/student-portal/` | Garantia e consumidor |
| --- | --- |
| `academic-revision-v1.ts` — AcademicRevisionV1 | Ano 2026, geração aleatória durável de 128 bits + contador decimal positivo (até 20 dígitos), serializados `generation:counter`; nunca `readAt`. D/S persistem; publicação compara por igualdade, sem ordenar strings. |
| `eligibility-v1.ts` — EligibilityV1 | Chave exclusivamente `(2026, aluno.id)`; vínculo corrente único, excluindo situação 6. S/Auth/Self usam a mesma versão e transação. |
| `academic-student-reader-v1.ts` — academicStudentSchemaV1 | Forma interna individual, estrita e mínima, projetada só a partir da edição aprovada (`projectPreparedSourceV2`). Não aceita escolha de aluno pelo navegador; Self entrega somente publicação autorizada. A interface de leitura ao vivo `AcademicStudentReaderV1` foi retirada na auditoria de 25/11/2026 (D19): não tinha consumidor; a consulta ao vivo ficou só como oráculo de teste. |

Os ports genéricos recebem o handle transacional real, não iniciam outra conexão. `null` no reader significa indisponível, versão divergente, vínculo ambíguo/inexistente ou saída; nunca libera projeção antiga como fallback. Ano ausente/fora de 2026 não produz identidade Portal. Os contratos BN não recebem conta, senha, QR, nascimento, token nem políticas Portal.

### Identidade e elegibilidade

Relação materializa `aluno.id`; nome não é chave de vínculo Portal. NOVATO é normalizado pelo importador atual para `NULL` (regular), e não se introduz situação 0 no DTO. Situações 1 ESPECIAL e 2 ASSISTIDO são elegíveis; 3 DESISTENTE, 4 TRANSFERIDO e 5 FALECIDO impedem autenticação/leitura imediatamente. Situação 6 FOI PARA é exclusivamente histórica; 7 ESTAVA NO é corrente regular. Zero ou múltiplos vínculos não-6 resultam `unresolved`, inclusive se houver históricos. Mudança de turma conserva conta/chave; retorno 3/4/5 → NULL/1/2/7 no mesmo ID pode restaurar elegibilidade, mas não desfaz bloqueio administrativo nem revive sessão, credencial ou vínculo explicitamente encerrado. Um ID novo exige vínculo explícito; nunca casamento por nome.

### Autoridade e minimização

| Campo/caso | Fonte e regra única |
| --- | --- |
| T1/T2/T3 finais | `fechamento.am` → `sourceAmMilli` da projeção relacional; nunca `calculatedAmMilli` como substituto. Ausente permanece `absent`. |
| Anual | `fechamento.u` → `sourceUMilli`, preservado internamente como `officialAnnual`; nenhuma soma Portal. O self PA V1 não tem célula anual: o adapter não inventa um novo período para U. |
| Resultado | Mesmo núcleo `resolveSimplifiedAnnualOutcomeV1` e precedência humana de `effectiveCouncilDecisionV1`: decisão formal somente regular/7, sem R/R; 1 aprovado, 2 sem resultado geral. Nunca exportar razões internas. |
| R/R e N/C | Marcadores `rr`/`nc` em REC aplicável, distintos de zero. No Portal, `rr` marca as recuperações do aluno reprovado pelo regimento calculado (o Portal não recebe a máscara da planilha); N/C segue núcleo como não comparecimento. `failed-attendance` é decisão humana 3 (falta), não tradução automática de N/C. |
| Zero/ausente | Usar milésimos já normalizados pelo importador. Zero acadêmico é `score:0`, ausente é `absent`; não reprocessar 0,1 ou texto bruto no Portal. |
| Máximo desconhecido | `maximumMilli:null`, nunca zero/fictício. `meetsMinimum:null` se a autoridade não permitir comparação; Portal não cria limiar acadêmico. |
| REC | Incluir apenas períodos cuja aplicabilidade oficial seja `true`; omitir os `false`/indeterminados, sem fabricar nota. Aplicável ainda pendente usa `recovery-pending`; não extrapolar regra do calendário. |
| Instrumentos/ordem | Instrumentos ativos segundo `active-instrument-predicate-v1.ts`, sem evidência bruta. `compareSourceSubjectPresentationV1` de `source/subject-abbreviations-v1.ts`, desempate por ID e `order` contíguo na saída. |

O adapter S converte milésimos para decimal apenas para apresentação e injeta `accountId` a partir da conta autenticada. Mapeia perfil/disciplinas para o Self (`shared/student-portal-contracts/self-v1.ts`); as portas `AcademicStudentReaderPortV1` e `AcademicEligibilityPortV1` de `ports-v1.ts`, sem consumidor, foram retiradas na auditoria de 25/11/2026 (D19); `classId` fica interno e `officialAnnual` não vaza por spread. Resultado anual EM CURSO/EM RECUPERAÇÃO/Conselho pendente → `in-progress`; aprovações → `approved`; reprovações, inclusive R/R e N/C → `failed`; decisão humana 3 → `failed-attendance`; ASSISTIDO → `not-applicable`. O schema não calcula a regra: testes com o núcleo oficial fixam a autoridade, e S deve provar a composição SQL completa.

São proibidos campos de professor, nome de arquivo, fórmula, comparação calculada, justificativa, voto, diagnóstico, fonte bruta e dados de terceiros. Schemas estritos rejeitam acréscimos em todas as camadas. O reader interno também contém PII e só pode circular no servidor autorizado, sem logs. Autorização e filtragem de publicação/calendário continuam responsabilidade PA; não são conferidas por `zod.parse`.

### Revisionamento e publicação

Toda transação com mudança efetiva no estado acadêmico relevante incrementa uma vez o contador anual e grava evento/outbox atomicamente. Sem mudança, rollback ou replay idempotente: nenhum incremento/evento. A geração persiste fora do conjunto apagado pelo reset; reset/restore muda a geração para impedir ABA. Não usar relógio, contagens ou hash do nome. Contador esgotado deve falhar fechado, nunca reciclar. Eventos anuais expandem os alunos via consulta paginada estável no consumidor S; o port PA com `studentIds` recebe lotes internos, não uma lista potencialmente truncada no evento BN.

Versão, elegibilidade e fatos vêm do mesmo snapshot; worker só troca publicação por CAS contra versões atuais acadêmica, política e segurança. Revisão mudou durante processamento: descarta resultado e reprograma, preservando falha fechada. A garantia inicia após bootstrap/versionamento de todos os produtores no [mapa](CONSUMER_MAP.md), não no merge deste schema. Hooks parciais não liberam S em produção.

### Matriz de aceite contratual

`tests/student-portal/bn-contract/contracts-v1.test.ts` verifica identidade/movimento/saída/retorno/ambiguidade, ano inválido, versões duráveis, invalidação sem mudança de contagem, geração nova, janela/ator/consumo, zero/ausente/máximo, marcadores REC, allowlist PA, ordem institucional, precedência do núcleo anual e compatibilidade real do cliente reset com HTTP 409. Teste de envelope sem filtro de status não prova consulta de contas bloqueadas/inativas: a fixture SQL dessas contas, preview/execute/encerramento atômicos, no-op/rollback de revisionamento e disputa entre conexões permanecem G/S/H. AM/U/decisão humana exigem ainda teste de adapter SQL contra o núcleo em S; o schema não pode provar procedência de um número. Limites de 100 disciplinas/6 períodos/12 parciais seguem #702; exceder é erro explícito, nunca truncamento silencioso. Falta de aplicabilidade oficial não autoriza inventar REC.
