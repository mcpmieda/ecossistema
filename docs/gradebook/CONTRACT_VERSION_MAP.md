# Mapa canônico de versões de contratos — BN-03

## Conciliação — #1269 / #1276

`shared/student-identity/reconciliation-v1.ts` é o contrato da conciliação, consumido por Relatório, Conciliação e o orquestrador central. Normalização V1 é compartilhada com Relação V9. O transporte V9 ganha somente `warnings` aditivo para grafia em movimentação segura; a prévia da exclusão de um ano (`settings/school-year-contract-v1.ts`, BN-DEC-132) conta também a conciliação. Os comandos antigos `birth-write`/`birth-batch`, a resposta `batch` e o campo `savedBirth` saíram do contrato ADM (auditoria 2026-11-25, ENX-115, D19): o parse os recusa como `invalid-request` antes da cota de escrita. [Contrato](../student-identity/RECONCILIATION_V1.md).

Data da varredura: 20/09/2026. Baseline: `main@6800d18ee3c7fdd6042076d7e4dc51962ba45a5a` (já inclui #964/#965). Revisão de 30/11/2026 (auditoria, ENX-107): as linhas de arquivos que já não existem na árvore passaram a REMOVIDO; quando a data da retirada não está no histórico local, a linha registra só que o arquivo estava ausente em 30/11/2026.

Este documento classifica **vigência de código**, não idade de arquivo. O maior sufixo `vN` não é, por si só, a fonte de verdade.

## Estados

- **CURRENT** — participa diretamente de um caminho funcional vigente.
- **COMPATIBILITY** — continua necessário porque um contrato CURRENT o compõe/importa, uma rota vigente ainda o expõe, ou existe consumidor de compatibilidade deliberadamente preservado.
- **CURRENT-ADDITIVE** — versão nova que acrescenta uma capacidade paralela sem substituir a versão anterior inteira.
- **REMOVIDO** — o arquivo saiu da árvore; o histórico fica no Git.

## 1. Import persistence transport

| Artefato | Estado | Consumidores vivos observados | Evidência/testes | Condição de retirada |
| --- | --- | --- | --- | --- |
| `import-persistence-transport-v1.ts` | REMOVIDO 10/11/2026 | — | só v2 usava 4 tipos de contagem | contagens movidas para a v9 |
| `import-persistence-transport-v2.ts` | REMOVIDO 10/11/2026 | — | v9 usava só o tipo do resumo | resumo movido para a v9 |
| `import-persistence-transport-v3.ts` | REMOVIDO 16/11/2026 | — | só o leitor usava 1 tipo de observação | tipo movido para a v9 |
| `import-persistence-transport-v4.ts` | REMOVIDO 16/11/2026 | — | leitor, canônico e diagnósticos usavam 2 tipos de observação | tipos movidos para a v9 |
| `import-persistence-transport-v5.ts` | REMOVIDO (ausente em 30/11/2026) | — | — | — |
| `import-persistence-transport-v6.ts` | REMOVIDO (ausente em 30/11/2026) | — | — | — |
| `import-persistence-transport-v7.ts` | REMOVIDO (ausente em 30/11/2026) | — | candidato da BN-04 | — |
| `import-persistence-transport-v8.ts` | REMOVIDO 16/11/2026 | — | só o leitor usava o tipo da célula do retrato | tipo movido para a v9 |
| `import-persistence-transport-v9.ts` | **CURRENT** | client V9, API `import-persistence`, serviço de importação, canonical import, batch/import hooks | `relational-v9-contract`, multiyear, revisions, PostgreSQL | só por nova decisão de contrato explícita |

**Interpretação:** V9 é a única versão do transporte na árvore; os tipos ainda usados das versões anteriores foram movidos para ela.

Retirada na auditoria 2026-11-25 (ENX-126, decisão D19 de 29/11/2026): a variante `manual-official-zero-marker` saiu de `GradebookImportResultCellObservationV4` (`import-persistence-transport-v9.ts`). O leitor nunca a produzia (0 é `manual-legacy-zero` e 0,1 é `manual-positive-number`) e o tipo não trafega no pacote V9; com ela saíram o ramo do construtor canônico e a entrada na regra 12 da Auditoria. O vocabulário histórico de `source-contract-v1.ts`, que também a listava, saiu na mesma auditoria com a classificação de células sem consumidor (seção 2).

Marcador de espera pela Relação (auditoria 2026-11-25, MAN-049, 13/12/2026): a variante `blocked` da resposta de `import-persistence-transport-v9.ts` ganhou o campo opcional `waitsFor?: 'relation'`. O servidor o envia nas três recusas que a importação da Relação resolve (ano, turma ou aluno ausentes da Relação) e a tela de importação passa a decidir a fila "aguardando a Relação" por ele, não mais pela palavra no texto da recusa. Só acrescenta: toda resposta válida antes continua válida; o validador recusa o campo fora de `blocked` ou com outro valor. De 2027 em diante não há Relação para esperar (BN-DEC-131): as mesmas recusas vêm sem o campo, e a do ano ausente diz "Crie 2027 em Configurações.".

## 2. Source contracts

| Artefato | Estado | Consumidores vivos | Condição de retirada |
| --- | --- | --- | --- |
| `source-contract-v1.ts` | **CURRENT** (reduzido 30/11/2026) | extensões aceitas, valor bruto e proveniência da célula (manifesto, reconhecedor, transporte V9) | o mapa de células, as etapas, a classificação e `SourceCellEvidenceV1` saíram sem consumidor; o reconhecedor lê os endereços direto |
| `source-contract-v2.ts` | **CURRENT** (reduzido 30/11/2026) | slots R/S e AA–AJ, definições e classificadores, `SOURCE_CONTRACT_VERSION_V2` (reconhecedor, canonical import, diagnostics, Auditoria) | `SOURCE_CONTRACT_V2`, o mapa e as etapas saíram sem consumidor |
| `source-contract-v3.ts` | REMOVIDO (ausente em 30/11/2026) | — | — |
| `source-contract-v4.ts` | REMOVIDO (ausente em 30/11/2026) | — | a regra V4 (máximo qualitativo ausente não suspende notas) é aplicada por `canonical-import-v9.ts`; ver [contrato da fonte](SOURCE_CONTRACT.md) |
| `source-values-contract-v5.ts` | REMOVIDO 30/11/2026 | — | sem importador em código ou teste (auditoria 2026-11-25, VOL-019, D19; commit `1ba3bc48`) |

## 3. Result contracts

Retirados. Os contratos congelados de resultados (`results-contract-v1/v2/v3.ts`) e de auditoria (`audit/audit-contract-v1.ts`) eram do modelo anterior à reconstrução relacional (#613) e à auditoria atual (#629). Os únicos tipos ainda usados, `AuditSeverityV1`, o manifesto e o diagnóstico de arquivo do lote, ficam em `imports/import-contract-v1.ts`. Em 30/11/2026 (auditoria, decisão D19) saíram, sem consumidor: `AuditEntityReferenceV1`, os campos `entity`/`sourceEvidence` do diagnóstico, os campos sugeridos/confirmados do manifesto, o resultado/resumo/status do lote V1 (o navegador guarda só a ordem dos arquivos) e o módulo `entities` (interfaces de entidade V1 e IDs; a marca de ID ficou em `import-ids-v1.ts`). A regra acadêmica vigente está no núcleo relacional, não em contrato de tipos.

## 4. Serviço relacional de importação

| Serviço | Estado | Papel atual |
| --- | --- | --- |
| `import-service.ts` | **CURRENT** | serviço único chamado por `functions/api/gradebook/import-persistence.ts` e pela sincronização OneDrive: normaliza descrições de modelo, agrupa escritas no buffer `relational-import-write-buffer-v11.ts` e aplica a política acadêmica (Relação direta; notas numa transação com filtro FOI_PARA e rollback da recusa) |
| `relational-import-writer.ts` | **CURRENT** | escrita relacional delta/idempotente, chamada só por `import-service.ts` |
| `import-relational-service-v9.ts` | RENOMEADO 16/11/2026 | virou `relational-import-writer.ts`, mesmo corpo |
| `import-relational-service-v10.ts` | REMOVIDO 16/11/2026 | código passou para `import-service.ts` |
| `import-relational-service-v11.ts` | REMOVIDO 16/11/2026 | código passou para `import-service.ts` |

Até 16/11/2026 eram três camadas (V11 → V10 → V9), unidas sem mudança de comportamento (#1491 A1). A versão fica só no contrato de rede (`transportVersion: 9`).

## 5. Operational workspace

| Contrato | Estado | Consumidores |
| --- | --- | --- |
| `operational-workspace-transport-v1.ts` | REMOVIDO (ausente em 30/11/2026) | #1079: pedido V1 recebe HTTP 410 por `server/gradebook/http/retired-request-v1.ts`, sem o DTO |
| `operational-workspace-transport-v2.ts` | **CURRENT** (`bootstrap` com `currentYear` e, em cada ano, `missing`, BN-DEC-132) | year context/provider, Centro BN V2, contas Portal admin e rota V2 |

A #1079 autoriza explicitamente a retirada operacional V1 em todos os ambientes.

## 6. Performance

Estas versões representam **capacidades aditivas**, não uma fila em que V6 invalida V2–V5. A rota aceita os transportes V2, V5 e V6; V1, V3 e V4 respondem HTTP 410.

| Contrato | Estado | Papel |
| --- | --- | --- |
| `performance-transport-v1.ts` | REMOVIDO (ausente em 30/11/2026) | #1079: pedido V1 recebe HTTP 410 por `server/gradebook/http/retired-request-v1.ts`, sem o DTO |
| `relational-performance-v2.ts` | **CURRENT** | base relacional de performance |
| `performance-analysis-v3.ts` | **CURRENT-ADDITIVE** (forma interna) | análise descritiva embutida na `view` do V5 e usada pelo V6; deixou de ser transporte em 13/12/2026 (auditoria 2026-11-25, ENX-007): o pedido `transportVersion: 3` recebe HTTP 410 e o schema de resposta/falha próprio saiu |
| `performance-term-comparison-v4.ts` | REMOVIDO (06/12/2026) | comparação trimestral retirada a pedido do responsável |
| `performance-dashboard-v5.ts` | **CURRENT-ADDITIVE** | widgets/dashboard |
| `performance-analytics-v6.ts` | **CURRENT-ADDITIVE** | perspectivas analíticas/exports atuais; desde 13/12/2026 (ENX-232) o pedido exige `includeLearning: true` e `includeStudentDimensions: true` (sem elas, HTTP 400) e a resposta sempre traz `learning` com `dimensions` por aluno (`performance-learning-v1.ts`) |

Limite do rótulo de atividade (auditoria 2026-11-25, BUG-022): o rótulo de avaliação/atividade do detalhe em `relational-performance-v2.ts` e o de `performance-analytics-v6.ts` passaram de 500 para `INSTRUMENT_DESCRIPTION_MAX_CHARS_V9` (512), novo export de `import-persistence-transport-v9.ts` e o mesmo limite que a importação aceita; a leitura do V6 usa a mesma constante para escolher entre a descrição e o rótulo genérico. `academic-student-reader-v1.ts` ganhou `academicLabelV1`, que encurta para 120 caracteres apenas a exibição no Portal. Só amplia limites: toda resposta válida antes continua válida.

## 7. Conselho

| Contrato | Estado | Consumidores |
| --- | --- | --- |
| `council-workspace-contract-v1.ts` | REMOVIDO (ausente em 30/11/2026) | #1079: pedido V1 recebe HTTP 410 por `server/gradebook/http/retired-request-v1.ts`, sem o DTO |
| `council-institutional-contract-v2.ts` | REMOVIDO (ausente em 30/11/2026) | #1079: pedido V2 recebe HTTP 410 por `server/gradebook/http/retired-request-v1.ts`, sem o DTO |
| `relational-council-v3.ts` | **CURRENT** | UI, HTTP e serviço relacional do Conselho (BN-DEC-049, #1558) |

## 8. Boletins

| Contrato | Estado | Consumidores |
| --- | --- | --- |
| `bulletin-transport-v1.ts` / `bulletin-contract-v1.ts` | REMOVIDO | retirados em 07/11/2026 |
| `relational-bulletin-v2.ts` | REMOVIDO | aba Boletins do Banco de Notas removida em 20/11/2026 (pedido do responsável), com HTTP e `gradebook.boletim_snapshot` (migration `0022`); será refeita |

## 9. Relatórios

Contratos institucionais V1/V2, a aba e seus consumidores exclusivos retirados pela BN-DEC-043. `POST /api/gradebook/reports` não tem mais rota e responde 404.

## 10. Regra para versões futuras

1. Nova versão deve declarar se **substitui**, **envolve** ou **acrescenta** capacidade.
2. A versão anterior só sai quando não houver import/rota/teste/consumidor vigente que dependa dela.
3. Remoção de COMPATIBILITY exige issue própria, busca estática, testes e CI.
4. Uma versão retirada citada no histórico do Git não é reativada por isso.
