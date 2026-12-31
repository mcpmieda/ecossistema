# Matriz de testes — Banco de Notas

## Conciliação — #1269 / #1276

- Domínio/normalização: o conjunto dos dados reconhece a pessoa e nunca um dado sozinho, nome e turma da Relação, vetos, continuidade/hash alterado, N→1, perfis inteiros, homônimos, rejeição, normalização, datas civis/1900/1904/INEP; somente fixtures sintéticas.
- Serviço PostgreSQL: validação C3 antes de persistência, lote atômico e rollback, receipts, CAS obsoleto, pendências sem UID, pessoas sem conta, separação/liberação, também de quem tem conta do Portal, histórico de origem, cursor, allowlist e revisão de turma (`reconciliation-core.postgres.ts`).
- De 2027 em diante (BN-DEC-131): recusa sem gravar nada enquanto o ano não existe, mesma pessoa com o mesmo UID, aluno novo, conferência, volta de quem era "Somente no Smecel", "Não estuda aqui" e a volta no ano seguinte, chamada antes e depois do primeiro dia de aula e reorganizada, guard de reutilização do UID e calendário do ano (`reconciliation-roster.postgres.ts`, `roll-call-v1.test.ts`, `reconciliation-report-year-ui-v1.test.tsx`).
- Antes da Relação: aviso no 27º dia e limpeza no 30º, ativação, os mesmos fatos em qualquer ordem, saída com a exclusão do ano e geração trocada; "Somente no Smecel" e quem ficou sem turma e sem conta saem das pendências (`reconciliation-pending.postgres.ts`). Relação testa explicitamente outra pessoa na mesma posição, correção de grafia e proibição de mover notas entre UIDs.
- Excluir aluno lançado por engano: só quem saiu da Relação e não tem nada no sistema, num passo só, com o cartão que ninguém usou; conta já usada recusa tudo, e quem está em outro ano conserva a conta e o outro ano (`reconciliation-remove.postgres.ts`, `reconciliation-remove-ui-v1.test.tsx`).
- UI/parser: cabeçalhos e células sintéticos, modalidades, erros por linha, prepare→apply, paginação, decisões e ficha somente leitura. O comando manual de nascimento permanece rejeitado.
- Lint/tipos/build, suítes existentes, PostgreSQL nativo e gates do head final continuam obrigatórios. [Contrato e limites](../student-identity/RECONCILIATION_V1.md).

## Painel dos Professores e Portal do Professor - BN-DEC-150 a 155

- Banco descartável, com as migrations de verdade (`tests/gradebook/teachers/`): quem entra e o que alcança, nota nova, trocada e apagada com histórico, conflito entre duas pessoas, prazo e liberação, atividades e saldo, chave das avaliações, troca de turma, recuperação final, simulado de todas as turmas, faltas, reservas, matérias vindas da grade, histórico da turma com Desfazer, pedido repetido sem duplicar e fotos só dos próprios alunos; os anos: a virada no dia marcado, os anteriores só para ver, o de planilhas pela grade do Smecel e a nota no ano da turma dela.
- Nota que nunca se perde: `tests/teachers/never-lost.test.ts` (o guardador, contra um banco de mentira que falha) e `never-lost-on-screen.test.tsx` (as telas de verdade, tecla por tecla como o navegador as entrega). Rodadas a mais com `NOTAS_RODADAS`.
- Carga: só a edição do aluno da nota é refeita, e a da turma quando o regimento muda (`publication-capture-scope-v1.test.ts`, `teachers-portal-v1.test.ts`).
- Painel (`teachers-page-ui.test.tsx`): o que apaga algo pede confirmação, ligar e desligar do Smecel, ano de planilhas, o dia em que o portal abre em cada ano e histórico por filtro.
- Em curso, regimento e valores do ano: `tests/gradebook/performance/under-way-v1.test.ts`, `tests/gradebook/settings/year-points-v1.test.ts` e `tests/student-portal/academic/portal-year-v1.test.ts`; 2026 continua coberto pelas suítes de antes, sem mudança de resultado.
- Portal (`tests/teachers/`), sobre uma escola inventada: nota digitada, salva sozinha, sem conexão, sessão encerrada, recusada sem levar as outras; vírgula, máximo e filtros; recuperação; reservas; microfone e pedidos ao robô, que não levam nome de aluno; documentos e fotos com notas (`papers.test.ts`), do arquivo à nota que espera o "Gravar", e a luz e o zoom com que se confere a foto.
- Na versão de produção, com os cabeçalhos de `public/_headers`: as cinco telas, o robô e a escola em 3D com as cores.

## Retirada de Relatórios - #1271 / BN-DEC-043

- Menu/busca/abas não anunciam Relatórios; URL antiga, hashchange, voltar/avançar e recarga normalizam para Importação, preservando lote em andamento.
- `POST /api/gradebook/reports` não tem rota e responde 404 sem abrir o banco, como `/bulletins` e `/audit-workspace`.
- Desempenho/PDF docente, Conselho e Importação/Auditoria continuam exercitados por seus consumidores/testes atuais.
- No ensaio de recuperação PostgreSQL descartável, o GET vigente de `import-diagnostics` deve responder 200/`ready` e corresponder aos IDs recuperados, aceitando um backup sem diagnósticos. A observação sintética do teste de contenção também deve ser legível pelo GET; o adapter exclusivo retirado não é restaurado.
- Mapeamento e paginação continuam cobertos em PGlite por `import-diagnostics-snapshot-v1.test.ts`. O gate PostgreSQL executa `relational-recovery-contention-v2.integration.test.ts` sem skip; CI completo e gates não são reduzidos.

## Retirada da interface Centrais — 09/10/2026

- Menu lateral, abas e índice de busca não anunciam a superfície removida; fontes exclusivas de UI não existem.
- `area=operational` na entrada, navegação repetida e `hashchange` simulado abre Importação e corrige o endereço sem adicionar entrada de histórico nem desmontar importação em andamento.
- Teclado percorre as áreas restantes; o detalhe de Desempenho fecha, reabre e mantém foco sem o antigo atalho cadastral.
- Ano global preserva bootstrap, isolamento por ano, recarga e falhas de autorização; catálogo de turmas do Painel do Aluno continua usando o mesmo cliente V2.
- Transporte HTTP, validação de contexto/resposta, paginação, no-store, origem, autenticação e read-only permanecem cobertos pelas suítes existentes.
- Os testes de montagem das ondas anteriores são atualizados; asserções de API/contratos e demais módulos são preservadas. Os registros históricos de jornadas de Centrais abaixo não exigem recriar a UI retirada.

## Retirada #1079 / BN-DEC-041

- Transportes legados: HTTP 410 depois de auth/capability/origem/validacao,
  sem tocar bindings, runtime ou banco; manter 401/403/400 e no-store.
- Versoes atuais e importacao V9/V10/V11: suites existentes preservadas.
- PostgreSQL nativo: SQL literal, JSON explicito, contagem/CAS, rollback,
  mesma transacao fisica, diagnostico e configuracao lazy sem fallback D1.
- Fronteira do runtime retirado: a pasta `server/gradebook/persistence/d1/` não existe mais;
  um import dela não passa nos tipos nem no build.
- Testes exclusivamente D1 sairam com o runtime; o historico fica no Git.

Todo teste versionado usa dados sintéticos ou anonimizados. Arquivos reais são usados somente em validação controlada fora do repositório e produzem relatórios agregados sem nomes/notas identificáveis.

## SRC — Contrato da fonte V1 histórico

- `SRC-001`: guia D1 reconhecida sem sufixo.
- `SRC-002`: guias D2 e D3 reconhecidas e vinculadas à disciplina correta.
- `SRC-003`: `J1`, `K2`, `K3` e `K4` lidos corretamente.
- `SRC-004`: sob V1 histórico, atividade com nome `*` ou máximo zero não é aplicável; artefatos V1 continuam interpretados por essa versão, sem transportar essa heurística para V2.
- `SRC-005`: guia protegida pode ser lida sem remover proteção.
- `SRC-006`: guia oculta/auxiliar é classificada sem virar guia de nota.
- `SRC-007`: nome inesperado gera diagnóstico, não descarte silencioso.
- `SRC-008`: arquivo original não é modificado.

## SRC2 — Definições trimestrais SourceContractV2

- `SRC2-001`: `R3`/`S3` são máximo/configuração das avaliações quantitativas 1/2 e `R/S` de estudante começam na linha 5.
- `SRC2-002`: `AA3:AJ3`, `AA4:AJ4` e `AA5:AJ...` permanecem naturezas distintas: máximo/configuração, nome livre e valor do estudante.
- `SRC2-003`: máximo/configuração preserva número, vazio e `*` sem coerção destrutiva.
- `SRC2-004`: vazio, `*` e máximo não positivo permanecem `insufficient-data`; nenhum produz `not-applicable` ou `maximum: 0` por heurística.
- `SRC2-005`: nome qualitativo preserva texto livre, Unicode, acentuação e nome longo.
- `SRC2-006`: `R/S` resolvem como `quantitative-assessment` com rótulos estruturais; `S` nunca vira `simulation` por posição.
- `SRC2-007`: `SourceContractV1` permanece interpretável e não é reescrito retroativamente por V2.
- `SRC2-008`: `T`, `Z`, `AK`, `AM` e `AN` permanecem agregados importados; a definição granular não os recalcula.

## CELL — Semântica de célula

- `CELL-001`: vazio é ausência, não zero.
- `CELL-002`: `0,1` manual é nota decimal comum (#837); evidência: `tests/gradebook/source/synthetic-source.test.ts`.
- `CELL-003`: zero manual legado permanece zero real.
- `CELL-004`: número positivo manual é lançamento.
- `CELL-005`: número negativo é preservado e auditado.
- `CELL-006`: fórmula não zero conserva fórmula/cache e é válida.
- `CELL-007`: fórmula com cache zero é ausência em AM/REC/U e zero real nos instrumentos granulares (BN-DEC-031).
- `CELL-008`: fórmula sem cache/erro gera ocorrência.
- `CELL-009`: texto inválido não é convertido em nota.
- `CELL-010`: não aplicável, não lançada e campo inexistente são distintos.

## IMP — Importação

- `IMP-001`: 1, 20 e 50 arquivos processados sequencialmente.
- `IMP-002`: lote com mais de 50 é recusado antes da leitura.
- `IMP-003`: falha de um arquivo não cancela os demais.
- `IMP-004`: formatos XLSB, XLSX e XLS são aceitos.
- `IMP-005`: arquivo sem guia de nota gera falha individual explicável.
- `IMP-006`: manifesto registra nome, tamanho, modificação e SHA-256.
- `IMP-007`: reimportação do mesmo hash não duplica lançamentos.
- `IMP-008`: versão alterada substitui o estado atual do mesmo slot; nota/instrumento anterior não gera histórico granular.
- `IMP-009`: progresso e resultado por arquivo permanecem coerentes.
- `IMP-010`: nenhum arquivo é enviado/persistido sem ação prevista no fluxo aprovado.
- `IMP-011`: snapshot V1 omite instrumento qualitativo realmente apagado já no navegador e o PostgreSQL remove a definição atual e suas notas.
- `IMP-012`: definição indisponível preserva somente os campos não lidos e gera diagnóstico com guia/célula/causa; não é confundida com exclusão.
- `IMP-013`: vazio de aluno em instrumento ativo continua “Não fez”; vazio de coluna removida não produz `nota(NULL)`.
- `IMP-014`: importações novas não escrevem `nota_historico` nem `instrumento_historico`.
- `IMP-015`: o preflight visível mostra apenas `blocking-error` e `above-maximum`; warnings técnicos continuam disponíveis internamente para preservação fail-safe sem inflar contadores/avisos da UI.

## ID — Identidade, matrícula e transferências

- `ID-001`: posições históricas são preservadas mesmo fora de `J1`.
- `ID-002`: `FOI PARA 6B` + `ESTAVA NO 6A` cria trajetória e uma posição vigente.
- `ID-003`: notas replicadas no destino não duplicam resultado atual.
- `ID-004`: novato com notas anteriores válidas mantém as notas.
- `ID-005`: transferido/desistente/falecido mantém histórico preenchido.
- `ID-006`: ponto inicial e marcas significativas distinguem homônimos.
- `ID-007`: nomes semelhantes não são associados automaticamente entre anos.

## ENG — Motor nativo

- `ENG-001`: máximos trimestrais do ano, com os de 2026 (30, 30 e 40) e com outros (60, 60 e 80).
- `ENG-002`: composição quantitativo / qualitativo conforme os valores do ano.
- `ENG-003`: arredondamento em 0,29; 0,30; 0,74; 0,75 e valores negativos.
- `ENG-004`: paralela logo abaixo, no mínimo e logo acima dele, no quantitativo e no trimestre.
- `ENG-005`: quantitativo considerado preserva original e aplica a maior paralela conforme regra.
- `ENG-006`: recuperação final substitui o trimestre aplicável mesmo quando menor.
- `ENG-007`: total anual antes e depois da recuperação.
- `ENG-008`: aprovação em 59,9; 60 e 60,1 pontos.
- `ENG-009`: 0, 1, 2 e 3+ componentes não aprovados para elegibilidade ao Conselho.
- `ENG-010`: situação especial/decisão formal respeita a precedência oficial.
- `ENG-011`: resultados parciais e cobertura insuficiente não viram resultado final inventado.
- `ENG-012`: mesma entrada + mesma versão de regra produz saída determinística.

## REC — Recuperação

- `REC-001`: originais `X`, `Y`, `AA` e total `AB` conferem com os trimestres.
- `REC-002`: aplicabilidade `AC`, `AD`, `AE` controla somente o trimestre correspondente.
- `REC-003`: notas `R`, `S`, `T` permanecem separadas dos originais.
- `REC-004`: total pós-REC `U` é conciliável com a regra nativa.
- `REC-005`: ausência de nota REC não é zero.
- `REC-006`: AC/AD/AE com fórmula preserva expressão/cache; somente o resultado numérico `1` é aplicável e qualquer outro número finito é `not-applicable`.
- `REC-007`: fórmula de aplicabilidade sem cache nem valor/erro visível resolve ausência não aplicável; valor/erro visível sem cache exige revisão.
- `REC-008`: célula esperada dentro do range da guia e omitida do XLSB é vazia; endereço fora da estrutura permanece `missing-field`.

## AUD — Reconciliação e Auditoria

- `AUD-001`: valor importado igual ao nativo gera `match`.
- `AUD-002`: divergência esperada é identificada e explicada.
- `AUD-003`: divergência real não substitui nenhum valor silenciosamente.
- `AUD-004`: erro crítico impede aparência de sucesso completo.
- `AUD-005`: ocorrência informa arquivo, guia, célula, entidade, regra e ação.
- `AUD-006`: resolução preserva usuário, data, justificativa e estado anterior.
- `AUD-007`: rejeitar um arquivo não perde os demais arquivos válidos do lote.

## UI — HeroUI e experiência funcional

- `UI-001`: Banco usa o mesmo shell/topbar/sidebar/pesquisa/perfil do Centro.
- `UI-002`: usuário leigo entende a tarefa principal sem configurar o sistema primeiro.
- `UI-003`: estados loading, erro, vazio, parcial e concluído são distintos.
- `UI-004`: teclado, foco visível e leitor de tela cobrem ações principais.
- `UI-005`: redução de movimento é respeitada.
- `UI-006`: celular não exige layout de desktop comprimido.
- `UI-007`: cor nunca é o único sinal de significado.
- `UI-008`: nenhuma tela calcula regra acadêmica no componente React.

## PERF — Desempenho

- `PERF-001`: read model inicial contém apenas ano/turma/período/lente.
- `PERF-002`: sem N+1 por aluno ou componente.
- `PERF-003`: matriz prioriza leitura sem overflow quando houver largura.
- `PERF-004`: detalhes são carregados sob demanda e respostas antigas são descartadas.
- `PERF-005`: comparação usa percentual quando máximos diferem.
- `PERF-006`: sinal analítico nunca altera estado acadêmico.
- `PERF-007`: payload e latência são medidos em cenário documentado; evidência autenticada da #668 passa as metas sem convertê-las em SLA universal.
- `PERF-008`: clicar fora fecha o Select aberto; trocar diretamente entre Selects fecha o anterior e abre o próximo em um único clique.
- `PERF-009`: Resultado classifica toda soma numérica pelo limite proporcional do ano, preservando ausência como ausência; as lentes de composição continuam exigindo completude.
- `PERF-010`: clicar em qualquer barra azul/vermelha substitui o gráfico, no mesmo espaço, pela lista rolável dos alunos abaixo do mínimo daquele componente, sem filtrar a matriz; rótulos não são cortados na altura máxima.
- `PERF-011`: a classificação dos dez maiores somatórios inicia recolhida e só ocupa espaço quando o usuário a expande.
- `PERF-012`: a matriz mantém linhas compactas e reserva uma linha para a Situação; o status histórico usa exatamente `ESTAVA NO <turma>` recebido da Relação.

## SEC — Segurança e privacidade

- `SEC-001`: capabilities verificadas no servidor.
- `SEC-002`: busca não revela entidade sem permissão.
- `SEC-003`: respostas acadêmicas usam `Cache-Control: no-store`.
- `SEC-004`: localStorage/sessionStorage/IndexedDB/Cache API não armazenam notas sem decisão explícita vigente.
- `SEC-005`: logs e telemetria não contêm nomes, notas ou payload acadêmico.
- `SEC-006`: nenhuma fixture ou artefato público contém dado real.

## F3-648 — Conselho relacional V3

Descrevem o comportamento coberto em cada camada: contrato, serviço, HTTP, hook e página.

- `F3-648-001`: contrato — request/response são estritos: ano de 2000 a 9999, limites explícitos (100 turmas, 150 alunos, 40 ofertas) e registro só pelos códigos 1 a 4, sem rótulo; `classes` leva `{ year }` e, opcionais, `whole` e `recorded`, e recusa `offset`, `limit` e `tally`; a resposta não traz os campos retirados (lista em `RELATIONAL_COUNCIL_V3.md`).
- `F3-648-002`: `open` e `reset` levam só `{ year, classId }` e recusam justificativa, versão esperada e chave de idempotência; `close`, `reopen` e `decision` não existem no contrato (BN-DEC-049 e BN-DEC-066); votos e motivos seguem a BN-DEC-052.
- `F3-648-003`: abrir grava a sessão uma vez e abrir de novo responde a reunião já aberta; `session.state` admite `not-opened | open | closed` e as falhas são somente `invalid-request`, `not-authorized`, `not-found`, `unavailable`, `scope-too-large` e `superseded` (BN-DEC-118).
- `F3-648-004`: a turma que ficou fechada recusa votos e motivos com `invalid-request` e reabre com o mesmo `open`; nenhum comando fecha a reunião (BN-DEC-066).
- `F3-648-005`: retirado pela BN-DEC-049 (#1558): não há fotografia, linha do tempo nem histórico, e a decisão nova substitui a atual.
- `F3-648-006`: a votação por quantidade e os motivos seguem a BN-DEC-052; o desempate do diretor é da votação ao vivo e não existe neste transporte nem no schema.
- `F3-648-007`: elegibilidade vem do read model relacional central e não é convertida automaticamente em decisão humana.
- `F3-648-008`: contrato e serviço — cada aluno recebe o código do seu caso (`eligibility.code`), sem rótulo. `relationalCouncilVotableV3` delibera o elegível e o de recuperação ainda não lançada (`recovery-pending`); `relationalCouncilInformedV3` deixa para conhecimento o já reprovado por N/C (`failed-no-show`), pelo regimento (`failed-repeat`), acima do limite de disciplinas (`above-limit`) ou com uma perdida depois do Conselho anterior (`previous-council`), sem voto e fora das contagens; situação de matrícula, em curso, aprovado e definições incompletas não são enviados e contam só em `summary.total`; com o regimento e N/C no mesmo aluno vale `failed-repeat`; a decisão enviada é a que o cálculo do Desempenho honra.
- `F3-648-009`: HTTP — exige autenticação, a área `desempenho` do Centro, origem oficial e `no-store`; provider/gate indisponível falha fechado; 200, 400, 401/403, 404, 409 (`superseded`), 422 (`scope-too-large`) e 503; abrir não dispara aviso pós-commit ao Portal.
- `F3-648-010`: migration é aditiva/transacional, não altera linhas/colunas legadas e restringe tabelas/sequências à role backend.
- `F3-648-011`: hook e página — botões independentes (sem abas) só para as turmas que têm alguém para o Conselho, cada um com quantos faltam decidir e a contagem de aprovados/reprovados/pendentes lida em voz alta, ou o aviso "Contagem indisponível" da turma que não pôde ser lida; a turma só com alunos para conhecimento tem botão sem contagem; ano sem turma listada mostra "Nenhuma turma com alunos para o Conselho"; tocar de novo na turma aberta a fecha, sem nova leitura, e a página volta a pedir uma turma. `classes` é lido ao entrar na aba e fica guardado enquanto o Centro está aberto; ao voltar, confere o carimbo dos dados e só fica com o que tem se nada mudou (BN-DEC-076); em segundo plano só a turma aberta é relida, e ela sai da lista se vier sem ninguém; lista e turma aberta têm cada uma a sua marca de dado antigo; a falha some quando a leitura seguinte dá certo, nada fica em "Carregando…" depois de uma leitura interrompida e a resposta de abrir a reunião é ignorada se a turma já é outra (`relational-council-hook-v3.test.tsx`); "Tentar novamente" em qualquer falha de leitura. Resumo de quatro números da escola. Não há botão de abrir, fechar ou reabrir reunião: a turma em tela abre sozinha enquanto a votação ao vivo segue, só com ela se vota e o resultado só é gravado quando mostrado. Fila de fotos em até três grupos (Para conhecimento/A deliberar/Decididos). Cartão do aluno em pilha, com os pontos da fila, foto, turma, situação de fim de ano ("Reprovado" até o Conselho decidir, "Reprovado por não comparecimento", o motivo do regimento, do limite ou do conselho anterior, "Recuperação pendente") e tabela no formato do boletim: componentes em colunas, nota e REC de cada trimestre, nota final ao pé, notas sempre com decimal, fundo por nota, coluna do componente não aprovado destacada e marca da recuperação ainda não lançada; a nota final usa a recuperação só quando ela está completa. Sem formulário de decisão, lista de não elegíveis, linha do tempo ou histórico.
- `F3-648-012`: `npm run verify`, CI do head, revisão, postflight, deploy e smoke seguem BN-DEC-023; aceite visual conjunto continua explícito e separado.
- `F3-648-013`: contrato e serviço — `classes` devolve todas as turmas do ano de uma vez, sem paginação, cada uma com `tally: { approved, rejected, pending, forInformation }` igual ao resumo da própria turma (reprovados = Conselho + falta); a turma que não pôde ser lida vem sem `tally`; ano com mais turmas que o limite responde `scope-too-large`, sem truncar; `open` lê a turma antes de gravar, e turma acima do limite ou ilegível não ganha sessão. O resumo da turma conta só quem é deliberado, mais `forInformation`, e o contrato recusa resumo que não bate com a lista de alunos.
- `F3-648-014`: serviço — `vote` e `reason` conferem o pedido lendo só as notas do aluno e leem as da turma uma vez, para a resposta, numa transação; para cada aluno das turmas do teste, limpar, votar, faltar e não comparecer dão o mesmo resultado (`ready`, `invalid-request` ou `not-found`) que a leitura da turma indica (BN-DEC-091).

## F1-658 — Auditoria relacional atual V2

- `F1-658-001`: a superfície ativa monta somente `RelationalCurrentAuditPageV2`; Audit Workspace e painel V1 não são montados nem usados como fallback.
- `F1-658-002`: a leitura usa apenas `GET /api/gradebook/import-diagnostics`, no ano escolhido no topo do Centro, e não consulta entidades/records do modelo anterior.
- `F1-658-003`: achados correntes vêm de `gradebook.importacao_diagnostico`; uma nova observação transacional da fonte substitui o snapshot anterior, inclusive por vazio.
- `F1-658-004`: a tela só mostra os problemas atuais, com o que corrigir na planilha; não oferece reconhecer, resolver, descartar ou corrigir.
- `F1-658-005`: a trilha humana durável futura permanece pendente de contrato explícito; nenhum histórico, linha ou schema é fabricado nesta entrega.
- `F1-658-006`: HeroUI cobre o cabeçalho com as contagens, uma aba por tipo de problema, "Mostrar mais" e os estados de carregamento, vazio, falha e acesso não autorizado.
- `F1-658-007`: não há select HTML, storage acadêmico no browser, criação/comparação de anos, DML acadêmico, mudança de regra ou autoridade.
- `F1-658-008`: testes direcionados, `npm run verify`, CI do head, revisão, merge/deploy e smoke somente leitura seguem BN-DEC-023; validação visual conjunta continua separada.
- `F1-658-009`: a Auditoria persistida retém somente `blocking-error` e `above-maximum`; warnings técnicos/esperados permanecem fora do snapshot corrente sem enfraquecer a validação/preflight da importação.

## F14-662 — Contenção PostgreSQL em alvo descartável

O ensaio de restauração do backup lógico V2 (`F14-662-001` e `F14-662-003` a `005`) saiu em 11/12/2026 (decisão 7.5 da PR #1660).

- `F14-662-002`: o alvo precisa ser loopback e nomeado `gradebook_recovery_*` (`disposable-recovery-target-v2`).
- `F14-662-006`: banco recuperado serve turmas, comparação T2×T1, Auditoria e Conselho.
- `F14-662-007`: duas conexões provam espera no advisory lock e último snapshot de diagnósticos completo, sem mistura.
- `F14-662-008`: falha intencional após DELETE reverte a transação e preserva o conjunto diagnóstico anterior.
- `F14-662-009`: dois `open` na mesma turma ao mesmo tempo terminam os dois em `ready`, e a reunião fica aberta uma única vez. Três pessoas que esperam a vez do ano por mais de 5 s (o `lock_timeout` da conexão de produção), atrás de uma escrita que grava uma revisão, também terminam em `ready` (BN-DEC-089): com a transação `SERIALIZABLE` anterior, duas eram recusadas; sem a espera de 15 s, as três.
- `F14-662-010`: massa sintética é removida; backup/restore gerenciado, RPO/RTO, configurações externas, piloto e visual permanecem explicitamente fora do aceite.

## CAT — Cadastro acadêmico pela importação

- `CAT-001`: professor e ano são reconhecidos em `CONFIGURAÇÃO!A2/C2`.
- `CAT-002`: listas 1º/2º/3º divergentes falham sem escrita.
- `CAT-003`: o mesmo estudante/matrícula é reutilizado entre trimestres e componentes da turma.
- `CAT-004`: `REC` referencia somente nome oficial único; não cria estudante.
- `CAT-005`: `VG` não participa do cadastro nem da contagem oficial.
- `CAT-006`: IDs técnicos são emitidos no servidor e não atravessam o request V5.
- `CAT-007`: cadastros e registros acadêmicos confirmam ou revertem juntos.
- `CAT-008`: vale o ano que a planilha declara; notas de um ano que não existe são recusadas sem criar o ano, assim como a Relação de 2027 em diante, cujo ano nasce em Configurações (`relational-multiyear-rr-v1.test.ts`, BN-DEC-132).

## REL — Release

- `REL-001`: `npm run verify` aprovado no SHA do PR.
- `REL-002`: merge somente depois dos critérios de aceite.
- `REL-003`: workflow de produção aprovado no SHA da `main`.
- `REL-004`: rota/fluxo novo verificado no site oficial.
- `REL-005`: issue e fase atualizadas pelo integrador.
- `REL-006`: recurso incompleto não aparece como disponível.

## F16-833 — Perspectiva Alunos e seletores de entidade

- `F16-833-001`: Aluno, Componente e Professor mantêm o `Select` HeroUI v3 real e não modal; abrem, reabrem e fecham por clique/toque externo, Escape e seleção.
- `F16-833-002`: Escape devolve foco ao gatilho; a seleção chama somente o callback da entidade e fecha o listbox.
- `F16-833-003`: Alunos apresenta desempenho atual, evolução trimestral, atenção recorrente, participação avaliada, trajetória, quantitativo × qualitativo, destaques, recorrências e a tabela completa de componentes usando o mesmo snapshot V6/`learning`.
- `F16-833-004`: período, destaques, recorrências e componentes reutilizam os callbacks de navegação/detalhe existentes, sem consulta adicional na navegação interna.
- `F16-833-005`: revalidação do mesmo recorte preserva DOM, foco e estado local; mudança de período ou aluno remonta o painel e recolhe os detalhes técnicos.
- `F16-833-006`: recortes vazios, parciais ou sem base comparável mostram `—`/mensagem de insuficiência; ausência não vira zero, participação não vira presença e nota baixa isolada não vira recorrência.
- `F16-833-007`: REC e cobertura ficam recolhidas; resultado anual e Conselho só aparecem no recorte anual quando disponíveis.
- `F16-833-008`: Turmas, Componentes e Professores preservam o vocabulário estatístico anterior; esta entrega não declara uniformização dessas perspectivas nem altera contrato, SQL, pesos, máximos, arredondamento, schema, persistência ou ACL.
- `F16-833-009`: validação interna automatizada e validação manual do usuário são evidências distintas; nenhuma conferência visual é inferida de testes React ou deploy.

## RDY — Readiness F9 sem ativação

- `RDY-001`: preparação completa mantém todos os hard stops produtivos explícitos.
- `RDY-002`: autoridade alterada, binding presente, migration remota ou piloto real são violações de
  escopo, nunca evidência de readiness.
- `RDY-003`: lote máximo de 50 workbooks sintéticos permanece bounded e sequencial.
- `RDY-004`: baseline `0001` e extensões `0003`–`0005` recuperam o catálogo atual de 29 tabelas; `0002` já está incorporada e migrations não idempotentes falham diante de reexecução/drift.
- `RDY-005`: 30 séries sintéticas de Boletim preservam duas versões e sobrevivem a restart.
- `RDY-006`: fila sintética de 30 estudantes resolve versões em lote e CAS concorrente tem um vencedor.
- `RDY-007`: falha entre raiz/versão faz rollback sem versão órfã e mantém histórico recuperável.
- `RDY-008`: produção recusa antes de consultar binding mesmo quando ele é apresentado.
- `RDY-009`: plano de smoke futuro é inerte, usa nenhum dado ou dados sintéticos e não aplica migration.
- `RDY-010`: protocolo privado não publica nomes, notas, hashes, caminhos, payloads ou IDs remotos.

## W21 — Integração da fidelidade de avaliações

- `W21-001`: recognizer separa R3/S3 e AA3:AJ4 dos estudantes iniciados na linha 5.
- `W21-002`: materialização produz R/S genéricos e associa R/S/AA:AJ somente ao slot correto.
- `W21-003`: definição incompleta preserva evidência sem máximo zero, componente ou GradeEntry órfão.
- `W21-004`: planejador/executor/CAS/transação oficiais permanecem o único fluxo de promoção.
- `W21-005`: T/Z/AK/AM/AN, perfil 2026, 30/30/40, 45/55 e arredondamento não mudam.
- `W21-006`: Desempenho mantém seis queries, comparação fail-closed e projeção fiel dos componentes.
- `W21-007`: Boletins/Relatórios preservam componentes V1/V2 e reprint histórico sem leitura atual.
- `W21-008`: readiness V1 histórico segue `prepared-for-manual-authorization`; o catálogo corrente reconhece migrations 0001–0005 sem reinterpretar os cinco hard stops históricos.

## F2-646 — Fonte, ano global e composição desktop

- `F2-646-001`: ordinal qualitativo vazio/impresso sem máximo e sem nota não cria atividade, coluna, aviso ou denominador.
- `F2-646-002`: máximo, zero, valor indisponível persistido, descrição real e nota de outro aluno preservam o instrumento e o histórico.
- `F2-646-003`: sigla vem somente de `CONFIGURAÇÃO`/`CONFIGURAÇÕES!H3:I16`; componente desconhecido não recebe abreviação inventada.
- `F2-646-004`: o ano escolhido no topo do Centro fica só na própria aba, também depois de recarregar; sem escolha, a aba abre o ano em curso e acompanha a virada (`year-visit-memory-1287.test.tsx`, BN-DEC-132).
- `F2-646-006`: contratos V1 recebem apenas correspondência única/exata do ano numérico; ausência, duplicidade ou vizinhança fecham o mapeamento.
- `F2-646-007`: detalhe preserva zero/parcial/N-C/REC e recebe elegibilidade de paralela e REC final como sinais independentes do núcleo.
- `F2-646-008`: Tabs HeroUI, quatro lentes, matriz compartilhada, gráfico investigável e controles desktop mantêm um request por seleção, não por aluno.
- `F2-646-010`: `npm run verify`, CI do head final, revisão, merge e deploy seguem BN-DEC-023; validação visual adiada não é registrada como aprovada.

## F12-649 / F5-660 — Ordem dos componentes e leituras do Desempenho

A comparação entre trimestres (casos `F12-649-004` a `-009`, `F2-646-009`) foi retirada do produto em 06/12/2026, a pedido do responsável; os testes saíram com ela.

- `F5-660-001`: Centrais, Desempenho, Boletins e projeção anual apresentam P, M, H, G, C e os demais componentes na ordem observada na configuração da fonte; desconhecidos ficam depois sem posição inventada.
- `F5-660-002`: Central docente usa somente V2 relacional/2026, HeroUI Select e fatos importados, sem select HTML escrito pela aplicação ou arraste de colunas.
- `F5-660-003`: todo payload `maintenanceVersion: 1` é recusado depois de auth e antes de instanciar/tocar o runtime legado; V2 continua read-only/repeatable-read e sem DML.
- `F12-649-010`: cliente valida alinhamento/grupos, usa no-store, mantém seleção em memória e cancela/descarta resposta obsoleta.
- `F12-649-011`: testes usam somente massa sintética/de teste; seu conteúdo não é evidência acadêmica oficial.
- `F12-649-012`: validação visual de FINAL-1/FINAL-2 continua pendente e será anunciada antes da sessão única com o responsável.

## F13-676 — Anos materializados e R/R

- `F13-676-001`: Relação 2025 materializa o ano; notas 2025 sem Relação são bloqueadas e reimportação idêntica não duplica contexto.
- `F13-676-002`: bootstrap retorna todos os anos materializados, mais recente primeiro, e o ano em curso, em que a tela abre; troca global invalida as leituras.
- `F13-676-003`: aluno nominalmente igual em 2025/2026 possui IDs, vínculos, notas e resultados distintos; consultas cruzadas falham fechadas.
- `F13-676-004`: `R/R` é reconhecido somente em REC, persiste em máscara própria disjunta de `N/C` e produz histórico com estado 3.
- `F13-676-005`: `R/R` digitado numa REC é só o texto daquela recuperação (BN-DEC-081): conta como ainda não feita, não reprova ninguém, e o aluno vai a voto no Conselho com a recuperação pendente (`relational-multiyear-rr-v1.test.ts`). A reprovação pelo regimento é calculada (BN-DEC-068) e aparece no Conselho só para conhecimento.
- `F13-676-006`: Desempenho, Ficha, Boletim e Conselho mostram `R/R` na recuperação em que ele foi digitado, com o resultado do ano que as notas dão (`relational-performance-v2.test.ts`).
- `F13-676-007`: comparação permanece somente entre trimestres do mesmo ano; nenhum contrato oferece comparação interanual.
- `F13-676-008`: migration 0007 é aditiva, sem backfill/DML destrutivo, e passa replay, constraints, drift/ACL e Advisor.
- `F13-676-009`: piloto privado percorre importação, movimentações, recuperação, Conselho, votos, fechamento, boletins e relatórios com massas de teste, sem publicar PII.

## F15-688 — Ano letivo em Configurações (BN-DEC-132)

Serviço em `school-years-v1.test.ts`, HTTP em `school-year-http-v1.test.ts`, tela em `platform-school-years-setting-ui-v1.test.tsx` e conexões simultâneas em `migrations.postgres.ts`. Regras em [SCHOOL_YEARS.md](SCHOOL_YEARS.md).

- `F15-688-001`: só o ano seguinte pode ser criado, e uma vez só, com o calendário do ano mais novo completo e a partir do dia seguinte ao primeiro dia de semana depois do último dia letivo.
- `F15-688-002`: o ano nasce de uma vez, com as regras e o horário das aulas do anterior e o Portal aberto, com Frequência, Horário e Ocorrências e sem nota nenhuma; sem calendário, o ano em curso não muda.
- `F15-688-003`: a prévia conta o que sai e dá o código e a frase `EXCLUIR <ano>`; outra pessoa, outra frase ou uma mudança no ano depois dela recusam sem apagar nada.
- `F15-688-004`: ano de 2026 em diante com nota não se exclui, nem ano nenhum com livro emprestado a quem só existe nele, mesmo com a prévia já feita.
- `F15-688-005`: a exclusão leva tudo do ano e, de quem só existe nele, conta e foto; os outros anos, as contas de quem continua e a marca que recusa uma lista preparada antes permanecem, e o ano pode ser criado de novo.
- `F15-688-006`: a rota é só do administrador e não lê o banco para mais ninguém; leitura, recusa e falha não avisam as telas; o ano sai mesmo com o armazenamento de fotos fora do ar, e a resposta diz quantos arquivos ficaram.
- `F15-688-007`: a tela diz a partir de quando o próximo ano pode ser criado, o que falta e quantos alunos esperam conferência; só exclui com a frase digitada e a confirmação, e conta de novo o que mudou.
- `F15-688-008`: a exclusão espera quem está gravando e vê o que foi gravado: nota lançada segura o ano, outra mudança pede nova prévia; no limite de espera, desiste sem gastar a prévia; o aluno que chega durante ela espera e é atendido.
- `F15-688-009`: testes focados, `npm run verify`, CI do head, revisão, merge/deploy e smoke seguem BN-DEC-023; o smoke não cria nem exclui ano em produção.
