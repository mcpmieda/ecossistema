# Contratos — vigência, compatibilidade e lacunas

## Conciliação anual — #1269 / #1276

[Conciliação V1](../student-identity/RECONCILIATION_V1.md) especifica o DTO discriminado, validação integral C3, continuidade de origem distinta de identidade, decisões duráveis, CAS/idempotência, ativação do lote numa transação, retenção e exclusão do ano. Contrato compartilhado registrado na #1276. UIDs, notas, contas, fotos e autorização conservam seus contratos.

De 2027 em diante (BN-DEC-131) o relatório é a lista do ano: `academicYear` de 2026 a 9999 em todas as operações, recusadas com `conflict` enquanto a escola não cria o ano em Configurações; `new-student`, para a linha que é de um aluno novo; o erro `status`, da situação de matrícula desconhecida; situação `smecel-only` da pessoa; e, só nesses anos, `counts.newStudents`, `smecelOnly` nas origens do detalhe e nascimento, Filiação 1 e INEP nos candidatos.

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

## Valores das notas por ano letivo

Nenhum valor de nota é escrito no código (pedido do responsável de 29/12/2026). O que o ano vale, o mínimo que
aprova, quanto vale cada trimestre, o qualitativo e a 1ª avaliação são de `gradebook.ano_letivo`, em milésimos, e
mudam em Banco de notas → Configurações; a 2ª avaliação vale o resto do trimestre, e o ano novo nasce com os do
anterior. Um só tipo, `YearPointsV1` (`shared/gradebook-contracts/settings/year-points-v1.ts`), vai do banco
(`YEAR_POINTS_SQL_V1`) ao motor, ao `context` do Desempenho, à Ficha, ao Conselho e ao Portal.

- **Motor:** `resolveSimplifiedTermV1` e `resolveSimplifiedComponentRecoveryV1` recebem `points`. "Abaixo do
  mínimo" é sempre `valor × total do ano < máximo × mínimo do ano`, em inteiros. O mínimo de cada trimestre é um
  valor exato em milésimos (`yearPointsProblemsV1` recusa o que não for), e a soma dos três é o mínimo do ano.
- **Salvar** (`settings/assessment-names-v1`, operação `save-points`): recusa o que não soma ou sai dos limites
  (`invalid-request`), o ano cujas notas vêm de planilha (`notas_no_site = false`) e a mudança que deixe nota,
  atividade ou recuperação lançada acima do novo valor (`conflict`, com `term`). As avaliações de todas as
  disciplinas do ano acompanham, e a revisão é uma `academic-policy`. As atividades prontas
  (`gradebook.atividade_padrao`) não entram no cálculo e não a registram. Nas disciplinas que já existem, só
  segue a lista nova a atividade em que o professor não mexeu, sem data e sem nota. Ela é reconhecida pelo nome,
  e não pelo lugar na lista: mudar a ordem ou tirar uma do meio não troca a nota de atividade, e outro nome é
  outra atividade.
- **Quem define as duas avaliações** (`avaliacoes_da_escola`, `assessmentsBySchool`; pedido do responsável de
  29/12/2026): a escola, para todas as turmas, como todo ano começa; ou cada professor, em cada turma e trimestre,
  sempre somando o quantitativo (operação `assessments` do portal do professor). O valor em vigor é sempre o de
  `instrumento.maximo`. Desligar a chave não muda nada; ligar de novo põe os da escola em todas as turmas, e um
  quantitativo novo recomeça da divisão da escola só no trimestre dele. A paralela vale o quantitativo.
- **Em curso** (decisão do responsável de 29/12/2026), só no ano lançado no portal do professor: o 1º e o 2º
  trimestre têm resultado quando fecham (o dia seguinte ao último de `prazo_lancamento`, que fecha também os
  anteriores), e o ano, em cada turma, desde a primeira nota dela no 3º. Antes disso o total é o das notas até ali:
  `level: 'not-classified'` com valor, fora dos indicadores, sem recuperação, e a situação é EM CURSO. A nota de cada
  avaliação continua azul ou vermelha. O regimento só conta com o 3º trimestre fechado. No Portal do Aluno, cada
  trimestre vale quando fecha, e o resultado do ano, quando o 3º fecha (`academic_year_policy_v1.closed_terms`).
- **Portal:** a edição leva os pontos (`points`) só no ano com notas lançadas no site, o único em que eles mudam: a
  nota publicada continua com os pontos com que saiu. O ano de planilhas não ganha edição nova, e o leitor usa os do
  ano (`academic_year_policy_v1.points`), que a leitura põe ao lado de cada edição.
- **Self:** as notas de trimestre, REC e do ano levam `minimum`; `points` (opcional) diz quanto valem o ano e os
  trimestres sem nota, e só vem no ano em que a edição os leva.

## Portal P2 — classificação de apresentação #745

`academic-presentation-v1.ts` contrata a entrada interna BN e reutiliza o valor
`meetsMinimum: boolean | null` do reader V1, sem campo/versão HTTP adicional.

A autoridade proporcional já está em `application/results/relational-performance-facts-v2.ts`,
`performanceCellV2`. O mínimo e o total do ano vêm de `gradebook.ano_letivo`, expostos
por `student_portal.academic_year_policy_v1.points` no mesmo snapshot dos fatos
e da revisão. É um mínimo **anual em milésimos**, não percentual nem limiar absoluto
de cada instrumento.
Classificar exatamente `valor * máximoAnual >= máximoDaNota * mínimoAnual`, com
produtos inteiros sem perda de precisão; nunca arredondar o limiar, usar tolerância,
limitar a 100% ou fixar um percentual. Esta classificação de apresentação não determina REC,
Conselho ou resultado anual, nem substitui AM/U oficiais pelos cálculos descritivos.

| Caso | Contrato |
| --- | --- |
| Valor abaixo / igual / acima do limiar | `false` / `true` / `true`; igualdade exata. |
| Zero normalizado pelo BN | Continua `score:0`; participa da comparação. |
| Ausente / N/C / R/R / REC pendente | Preservar `kind`; não acrescentar valor, máximo ou booleano. R/R é só texto (BN-DEC-081): a reprovação pelo regimento é calculada pelo núcleo. |
| Máximo ausente, zero ou negativo | `null` na classificação; máximo inválido nunca vira denominador. Wire continua aceitando somente máximo positivo ou `null`. |
| Mínimo ou total do ano ausente, fracionário ou não seguro | Erro de contrato, sem coerção: a coluna não aceita nulo. |
| Acima do máximo | Preservar valor e classificar sem clamp; não corrigir fato oficial. |
| Parciais / T1…T3 / REC numérica aplicável | Mesmo helper; máximo do instrumento ou total do trimestre no ano, respectivamente. Aplicabilidade/ocultação continua antes da apresentação. |
| U interna | Preservar fato e máximo atualmente desconhecido (`null`), portanto classificação `null`; não criar célula anual no self V1. |

Exemplos exclusivamente sintéticos: com mínimo anual 60.000, máximo 30.000,
17.999 fica abaixo e 18.000 atinge; com mínimo anual 75.000, o mesmo máximo exige
22.500. Uma parcial de máximo 2.000 atinge o segundo perfil em 1.500, não em
75.000.

Ownership: somente `src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1.ts`
implementa `ResolveStudentMarkPresentationV1`; o adapter
`server/student-portal/academic/academic-reader-v1.ts` fornece os fatos e o mínimo.
Frontend #750 apenas mapeia `true`/`false`/`null` para apresentação azul/vermelha/neutra,
preservando texto e os marcadores; nenhum cálculo ou política acadêmica no browser.
Não mover nem modificar a classificação descritiva de Desempenho nesta entrega.

A nota `score` do self V1 leva o mínimo dela em `minimum` (os pontos do limiar do trimestre, da REC e do
ano), e é dele que a tela tira "Mín. 18 · Máx. 30" e o entalhe do medidor. As abas abertas já aceitavam o
campo, que nenhum servidor enviava, desde 30/11/2026 (auditoria, MAN-077). O aluno especial não tem mínimo
(BN-DEC-095).

### Revisão de parâmetros e limite do produtor

O importador V11 finaliza mudanças efetivas do V9 após o flush físico; até 2026, a
Relação que cria o ano copia as regras do ano mais próximo, com o seu evento, e é recusada num Banco sem ano nenhum.
Nome/turma/vínculo e instrumentos/notas já participam do fluxo de revisão.
Os valores das notas, os nomes das avaliações, os
limites e a regra do Conselho anterior, mudados em Banco de notas → Configurações
(`settings/assessment-names-v1.ts`), registram `academic-policy` por
`server/student-portal/integration/year-reset/writer-v1.ts`; a função instalada
`student_portal.record_gradebook_change_v1` não é trigger automático sobre a tabela.
Qualquer produtor de política deve comparar mudança real,
adquirir a coordenação existente, atualizar parâmetros e registrar uma vez
`academic-policy`, `affects_academic=true`, lista anual vazia, na mesma transação.
No-op não chama o registrador; rollback desfaz tudo; replay conserva o evento.
Publicação/reader devem recusar a revisão antiga e exigir atualização explícita,
sem mudar por conta própria a publicação vigente ou o resultado acadêmico.

Provas em `tests/student-portal/bn-contract/presentation-*.ts`: compatibilidade e
entrada estrita, vetores de conformidade e comparação com o classificador BN
existente para mínimos 60.000/75.000. O evento de política, o replay e o rollback
estão em `tests/gradebook/student-experience/observations-names-v1.test.ts`.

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
| Ano letivo V1 | `shared/gradebook-contracts/settings/school-year-contract-v1.ts` | `list`, `open`, `preview-removal` e `remove` (BN-DEC-132); a prévia vale cinco minutos e a exclusão é uma transação só |

Comparação relacional `match | mismatch | unavailable` e reconciliação histórica `match | expected-difference | mismatch | not-comparable` não são intercambiáveis. Nunca tratar indisponibilidade como correspondência.

Diagnósticos V1 admitem observação vazia. A #636 envia esse vazio e substitui o conjunto em transação, sem limpeza paralela pelas notas. Última observação confirmada pelo servidor; sem ordem cronológica entre abas nem histórico de resolvidos. Histórico acadêmico continua separado. Pela auditoria BD-019 (decisão D19 de 29/11/2026), o registro da Auditoria perdeu `firstObservedAt`, `lastObservedAt` e `observations`: cada observação substitui a anterior, então eram sempre constantes, e nenhuma tela os lia. A `0024` remove `primeiro_em` e `ocorrencias`; `ultimo_em` continua ordenando a lista. Uma aba aberta com a versão anterior mostra a Auditoria indisponível até recarregar.

## Workspace operacional V2 — contratos #639/#676

O endpoint operacional distingue `contractVersion: 2` e só oferece consultas: `bootstrap` retorna os anos materializados, mais recente primeiro, com o que falta ao que ainda vai começar (`missing`: `calendar` ou `students`), e `currentYear`, o ano em curso, em que a tela abre (BN-DEC-132; `null` enquanto nenhum começou); `search` lista turmas do ano global para o Painel do Aluno. Identidade inteira e ano explícito; nenhuma versão, data ou resultado acadêmico é fabricado. Contrato com validação de entrada/saída, limites de página, busca literal e snapshot somente leitura/repeatable-read por requisição. O browser cancela/descarta respostas obsoletas, confere o contexto retornado e limpa informações quando perde autorização. A escolha do ano fica na própria aba (BN-DEC-063); trocar contexto não cria ano e nenhum consumidor compara anos. O transporte V1 recebe HTTP 410 (#1079).

## Retiradas da auditoria de 25/11/2026 — decisão D19

O responsável decidiu em 29/11/2026 (D19) retirar dos contratos as peças sem consumidor, registrando cada retirada. Nenhuma regra acadêmica muda. Uma aba aberta antes da publicação valida com o contrato antigo e pode mostrar a leitura como indisponível até recarregar, como já aceito na BN-DEC-042.

- `operational-workspace-transport-v2`: ficam `bootstrap` e `search` com `kind: 'class-group'`; saem as operações `context` e `center` e os demais `kind` da busca (ENX-002).
- Tratamento humano da Auditoria: rota, serviço e contrato saem (ENX-001).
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

Os códigos da decisão são 1 `APROVADO PELO CONSELHO`, 2 `REPROVADO PELO CONSELHO` e 3 `REPROVADO POR FALTA`; o 4 registra como não feita (N/C) a recuperação que a planilha deixou em branco. O contrato traz só o código; a tela escreve o rótulo. A contagem de votos é só de favoráveis e contrários: a maioria decide, e o empate não decide. O desempate do diretor é da votação ao vivo (`council-live-v1`), não deste contrato; ADMINISTRADOR não implica diretor. `open` leva `{ year, classId }`, sem justificativa, versão esperada ou chave de idempotência, e abrir de novo responde a reunião já aberta; não existem `close` nem `reopen` (BN-DEC-066). `session` é `{ state }` com `not-opened | open | closed`; a turma que ficou fechada reabre com `open`. `vote` e `reason` só gravam com a reunião aberta; `reset` zera o Conselho da turma, e `reset-school`, o da escola. São deliberados os elegíveis e os alunos com recuperação ainda não lançada; os já reprovados (N/C, regimento, acima do limite de disciplinas ou com uma perdida depois do Conselho anterior) aparecem só para conhecimento, sem voto e fora das contagens. Só o estado atual é guardado: não há linha do tempo, histórico nem fotografia de fechamento, e a resposta não traz mais `timeline`, `closures`, `session.closedAt`, `session.snapshotCount`, `decision.version`, `session.version`, `reviewReference`, `sessionVersion` nem `currentVersion`. Falhas: `invalid-request` (400), `not-authorized` (401 ou 403), `not-found` (404), `superseded` (409, BN-DEC-118), `scope-too-large` (422) e `unavailable` (503). `classes` leva `{ year }` e, opcionais, `whole` e `recorded`, e devolve todas as turmas do ano, sem paginação, cada uma com `tally: { approved, rejected, pending, forInformation }`, ausente só na turma que não pôde ser lida; ano com mais turmas que o limite responde `scope-too-large`, sem truncar. O contrato segue `contractVersion: 3`; detalhes em [RELATIONAL_COUNCIL_V3.md](RELATIONAL_COUNCIL_V3.md). A marca "aprovado no Conselho anterior" vem de `gradebook.previous_council_v1` (BN-DEC-070 e BN-DEC-133). O restante do documento antigo não governa importação, armazenamento, retenção ou Desempenho.

## Recuperação e schema

A baseline `migrations/gradebook-simplified/` foi reconstruída do catálogo e replay/drift tem teste próprio com tabelas completas, constraints, índices, funções e triggers. O teste sintético de projeção não é teste de reconstrução; são verificações separadas, integradas na #636 sem DDL produtivo. Restore dos dados/recursos externos continua pendente. Snapshots/votos/configurações ausentes só recebem extensão mínima após contrato/autorização.

## Anos materializados e R/R — contrato #676

`academic-year-v2` admite anos de 2000 a 9999, mas somente uma Relação importada pode materializar o contexto (de 2027 em diante, somente a escola, em Configurações). Todos os transportes ativos carregam ano explícito e nunca comparam anos. `R/R` atravessa importação V9 como `['r']`, persistência como máscara própria (`rec_rr_mask`, devolvida pela `0033`) e projeções como `RR`, mas desde a BN-DEC-081 (14/12/2026) é só o texto da recuperação: conta como recuperação ainda não feita e não reprova ninguém. A reprovação pelo regimento (`failed-repeat`) é calculada pelo núcleo (BN-DEC-068), só para o aluno cujo ano as notas decidem (BN-DEC-080).

## Ano letivo em Configurações — BN-DEC-132

`school-year-contract-v1` lista os anos (com o primeiro e o último dia letivo do calendário completo e se já começou) e o próximo a criar (`next`: de que dia em diante e quantos alunos ainda esperam conferência); `open` cria o ano seguinte; `preview-removal` conta o que sai e dá um código de cinco minutos, da pessoa e do estado do ano; `remove` pede o código, `understandsIrreversible: true` e a frase `EXCLUIR <ano>`. Falhas próprias: `not-yet`, `has-grades`, `open-loans` e `preview-changed` (HTTP 409).

A exclusão leva o que o Banco, a Conciliação, a frequência e o Portal têm do ano e, de quem só existe nele, conta, cartão e foto; confere que não sobrou nada antes de gravar. `photoFilesLeft` diz quantos arquivos de foto o armazenamento não apagou. Diagnóstico sem ano não é atribuído a ano nenhum, e o que tem ano só é guardado se o ano existir. HTTP só para o administrador, com origem oficial e `no-store`. Protocolo e ordem das travas em [SCHOOL_YEARS.md](SCHOOL_YEARS.md).

## Portal do Aluno P1 — contrato BN #703

Baseline inspecionada: `9ac131b6be55f265b224c5096e45b63fbf37374a`, com #702 integrada. Esta seção congela contrato; não declara reader, revisionamento ou guard implantados. G-C exige #702 e #703 integradas e CI verde. DDL, implementação e concorrência real continuam nos owners D/G/S/H/I (#704/#706/#707/#714/#715).

| Contrato em `shared/gradebook-contracts/student-portal/` | Garantia e consumidor |
| --- | --- |
| `academic-revision-v1.ts` — AcademicRevisionV1 | Ano a partir de 2026, geração aleatória durável de 128 bits + contador decimal positivo (até 20 dígitos), serializados `generation:counter`; nunca `readAt`. D/S persistem; publicação compara por igualdade, sem ordenar strings. |
| `eligibility-v1.ts` — EligibilityV1 | Chave `(ano, aluno.id)`; vínculo corrente único, excluindo situação 6. Usado na edição publicada e na lista do Painel do Aluno; a entrada no Portal, e em que ano, é decidida por `portalYearsV1` (`server/student-portal/auth/student-years-v1.ts`), sobre `student_year_v1`. |
| `academic-student-reader-v1.ts` — academicStudentSchemaV1 | Forma interna individual, estrita e mínima, projetada só a partir da edição aprovada (`projectPreparedSourceV2`). Não aceita escolha de aluno pelo navegador; Self entrega somente publicação autorizada. A interface de leitura ao vivo `AcademicStudentReaderV1` foi retirada na auditoria de 25/11/2026 (D19): não tinha consumidor; a consulta ao vivo ficou só como oráculo de teste. |

Os ports genéricos recebem o handle transacional real, não iniciam outra conexão. `null` no reader significa indisponível, versão divergente, vínculo ambíguo/inexistente ou saída; nunca libera projeção antiga como fallback. Ano ausente ou anterior a 2026 não produz identidade Portal. Os contratos BN não recebem conta, senha, QR, nascimento, token nem políticas Portal.

### Identidade e elegibilidade

A lista de alunos do ano (a Relação ou, de 2027 em diante, o relatório do Smecel) materializa `aluno.id`; nome não é chave de vínculo Portal. NOVATO é normalizado pelo importador atual para `NULL` (regular), e não se introduz situação 0 no DTO. Situações 1 ESPECIAL ("Não reprova" nas telas) e 2 ASSISTIDO são elegíveis e, de 2027 em diante, vêm da marca da escola (BN-DEC-139); 3 DESISTENTE, 4 TRANSFERIDO e 5 FALECIDO impedem autenticação/leitura imediatamente. Situação 6 FOI PARA é exclusivamente histórica; 7 ESTAVA NO é corrente regular. Zero ou múltiplos vínculos não-6 resultam `unresolved`, inclusive se houver históricos. Mudança de turma conserva conta/chave; retorno 3/4/5 → NULL/1/2/7 no mesmo ID pode restaurar elegibilidade, mas não desfaz bloqueio administrativo. A conta é da pessoa (`student_uid`, BN-DEC-132): o `aluno.id` do ano seguinte continua com ela; quem reconhece a pessoa é a Conciliação, nunca o nome.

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

Toda transação com mudança efetiva no estado acadêmico relevante incrementa uma vez o contador anual e grava evento/outbox atomicamente. Sem mudança, rollback ou replay idempotente: nenhum incremento/evento. Excluir o ano apaga a geração, e o ano criado de novo recebe outra; restore também muda a geração, para impedir ABA. Não usar relógio, contagens ou hash do nome. Contador esgotado deve falhar fechado, nunca reciclar. Eventos anuais expandem os alunos via consulta paginada estável no consumidor S; o port PA com `studentIds` recebe lotes internos, não uma lista potencialmente truncada no evento BN.

Versão, elegibilidade e fatos vêm do mesmo snapshot; worker só troca publicação por CAS contra versões atuais acadêmica, política e segurança. Revisão mudou durante processamento: descarta resultado e reprograma, preservando falha fechada. A garantia inicia após bootstrap/versionamento de todos os produtores no [mapa](CONSUMER_MAP.md), não no merge deste schema. Hooks parciais não liberam S em produção.

### Matriz de aceite contratual

`tests/student-portal/bn-contract/contracts-v1.test.ts` verifica identidade/movimento/saída/retorno/ambiguidade, ano inválido, forma da revisão, zero/ausente/máximo, marcadores REC, allowlist PA, ordem institucional e precedência do núcleo anual. Teste de envelope sem filtro de status não prova consulta de contas bloqueadas/inativas: a fixture SQL dessas contas, prévia e exclusão do ano atômicas, no-op/rollback de revisionamento e disputa entre conexões permanecem G/S/H. AM/U/decisão humana exigem ainda teste de adapter SQL contra o núcleo em S; o schema não pode provar procedência de um número. Limites de 100 disciplinas/6 períodos/12 parciais seguem #702; exceder é erro explícito, nunca truncamento silencioso. Falta de aplicabilidade oficial não autoriza inventar REC.
