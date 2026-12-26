# Ficha individual do aluno

Área **Ficha do aluno** do Banco de Notas, entre **Desempenho** e **Conselho** (BN-DEC-055, PR #1608; folha no desenho da planilha, BN-DEC-056, PR #1610; faltas por trimestre, BN-DEC-057; faltas por matéria pelo horário atual, BN-DEC-058; tela como o Conselho, gráficos e lote, BN-DEC-060, PR #1614). A secretaria escolhe a turma, filtra por situação, confere a folha e imprime uma ficha ou um lote.

## Tela

Como o Conselho (BN-DEC-060): a folha à esquerda e um cartão à direita, encostado na borda da tela, que acompanha a rolagem e termina onde a folha termina.

- **Cartão:** as turmas (número par de colunas, "Todas" antes delas), as situações e os botões de impressão nas mesmas duas colunas, e a lista de alunos com busca. Tudo dividido pelas mesmas bordas.
- **Situação:** só as situações que algum aluno em tela tem, com a contagem. Reprovado, Reprovado após recuperação e Reprovado pelo Conselho contam juntos em "Reprovado". Desde 16/12/2026 (pedido do responsável), "Reprovado por N/C" é quem não compareceu à recuperação e "Reprovado por falta", só quem o Conselho reprovou por não ser frequente às aulas.
- **Lote:** ninguém vem marcado. Sem marcados, **Imprimir lote** imprime todos os alunos listados; com marcados, só eles. **Imprimir ficha** imprime a que está em tela.
- **Busca:** numa turma escolhida, procura também nas outras (lidas em segundo plano, três por vez): primeiro os alunos da turma, depois "Outras turmas", com a turma de cada um.
- **Folha:** em pilha, como os cartões do Conselho: até duas folhas brancas atrás de cada lado (os alunos anteriores e os seguintes da lista); trocar de aluno passa a folha para a pilha de um lado e traz a outra da pilha do outro lado (View Transitions do navegador; sem animação para quem pede menos movimento). Enquanto a turma é lida, uma folha em branco guarda o lugar.
- Nada se mexe enquanto algo carrega: a barra de leitura de todas as turmas é uma linha fina sobre a borda do cartão, e a recarga de uma turma não mostra barra.

## Folha

Com o conteúdo da aba FICHA ALUNO da planilha da escola e visual próprio (BN-DEC-056): cabeçalho dos documentos da escola, título, etapa e ano letivo; quadro do aluno com nome, turma, número, nascimento, naturalidade, filiação e residência, e a foto 3x4 à direita; um quadro com uma coluna por componente para o aproveitamento anual (os três trimestres e o total, cada linha com as suas faltas na última coluna), a recuperação de cada trimestre e a nota final; outro para a frequência (faltas de cada mês por matéria e o total do mês); entre os dois, o gráfico da nota final; ao lado deles, situação (com a turma de onde o aluno veio, "Estava no 6B", ou "Especial" em letra menor abaixo), regime de avaliação (mínimo e máximo de cada trimestre) e os totais (dias letivos, aulas recebidas com a barra das aulas dadas, faltas com as colunas de cada mês, presença com o anel); local e data centralizados e as assinaturas, com o espaço abaixo delas para o carimbo.

Pensada também para impressão em preto e branco (BN-DEC-060): nota abaixo do mínimo em vermelho e negrito (só ela é negrito, inclusive no Total e na Nota final); no gráfico, uma marca por componente, alinhada à sua coluna da tabela, cheia a partir do mínimo e vazada sobre haste tracejada abaixo dele; tracinho no quadro de frequência onde não há falta ou contagem. Os gráficos só desenham números que já estão na folha.

O cabeçalho é uma imagem única da escola, trocada em **Configurações › Cabeçalho dos documentos** pelo administrador: só entra imagem do tamanho do timbre (2769 × 353) ou parecido, guardada como JPEG de até 2000 px de largura na tabela `admin_preferences.school_letterhead_v1` e lida em `/api/platform/school-letterhead` por quem está no Centro. A imagem tem foto e contatos da escola e não é arquivo do repositório. Sem imagem, a folha mostra o brasão e o nome da escola. A folha da prévia é a mesma que vai para o papel (`student-record-sheet-v1.tsx`); todas as medidas seguem a largura da página.

A matéria de uma falta é a do horário atual da turma, o último lido pelo Coletor, em todos os meses do ano, inclusive os anteriores à primeira leitura (BN-DEC-058): a Ficha não acompanha os horários que a turma teve antes. O mês só sai por matéria quando toda falta dele tem matéria conhecida (as matérias sempre somam o total do mês): falta em aula que a grade não nomeia (sábado letivo, posição livre) ou em dia de aula em outra turma deixam o mês só com o total. O total de faltas de cada matéria no ano sai quando todos os meses saem por matéria. A Ficha não mostra aulas nem presença de Educação Física (BN-DEC-059).

## Dados

| Parte | De onde vem |
| --- | --- |
| Notas, REC, nota final, situação | `readRelationalPerformanceV2` e `councilComponentsV3`, o cálculo do Conselho e do Desempenho |
| Nascimento e filiação 1 | linha do Relatório de alunos escolhida pela Conciliação (`gradebook.student_source_observation_v1`) |
| Naturalidade, filiação 2, endereço | ficha de matrícula do Smecel (`attendance.student_report_profile_v2`) |
| Frequência anual | `readStudentYearsV2`, a conta do Portal do Aluno (`portalFrequencyYearV2`), do ano da ficha |
| Faltas por matéria | as mesmas marcas e dias da conta acima, com a grade atual da turma (a última versão de `attendance.schedule_version_v2`, para o ano todo: BN-DEC-058; a regra da `attendance/0020` continua valendo só no Portal) e o nome oficial da matéria (`officialSubjectV1`) |
| Faltas por trimestre | as mesmas marcas e dias da conta do Portal, entre o primeiro e o último dia de cada trimestre nas "Datas principais" do calendário do Portal (`student_portal.setting`, valor `calendar` da escola; `readTermRangesV2`). O 2º ou o 3º trimestre sem início marcado começa no fim do anterior, como no Portal. Em branco quando o trimestre não tem fim marcado, ainda não começou ou tem mês não conhecido por inteiro. A linha Total traz as faltas do ano: falta em dia fora dos três trimestres entra só nela |
| Dias letivos | calendário escolar marcado no ADM (`student_portal.school_calendar_v1`), em branco enquanto é rascunho |
| Regime de avaliação | máximo de cada trimestre do núcleo simplificado e o mínimo do ano (`gradebook.ano_letivo.minimo_aprovacao`) na mesma proporção |
| Foto | a foto aprovada, pelo `LinkedStudentPhotoAvatarV1` (BN-DEC-054) |

Leitura: `POST /api/gradebook/student-records` `{ contractVersion: 1, year, classId }`, uma turma por vez, para quem lê o Desempenho. A mesma rota tem três leituras leves: `operation: 'roster'` (a relação da turma: quem são os alunos e a situação de cada um, sem notas, cadastro nem frequência), `operation: 'rosters'` (sem `classId`: a relação de todas as turmas do ano de uma vez, quando a tela precisa de mais de uma, BN-DEC-143) e `operation: 'stamp'` (os carimbos dos dados: `stamp`, de tudo o que a ficha lê, e `grades`, só das tabelas do Banco, o da relação e do Desempenho). A tela lista, filtra e conta pela relação; a ficha completa só é lida para a turma do aluno que está em cima, para os boletins na tela e para o que vai ao papel, no máximo duas turmas ao mesmo tempo por página. A frequência, a parte mais pesada da ficha, é lida em uma de duas vezes do próprio banco, contando todas as pessoas e páginas juntas; a turma que espera é lida mesmo assim depois de 15 s, nunca sem a frequência. Medido em 13/12/2026: a escola leva 14 s com duas turmas por vez e 52 s com três; às 21:43 desse dia, quatro ao mesmo tempo, de duas páginas, travaram por três minutos todas as leituras do banco, inclusive as do Portal. O que foi lido fica na memória da página (nunca no armazenamento do navegador) e é conferido pelo carimbo: só se relê o que mudou (BN-DEC-074). A relação e o Desempenho conferem o carimbo `grades`: os diários que os coletores enviam durante o dia de aula não os fazem reler nada; os boletins e as fichas conferem o carimbo completo. O que este navegador muda no Banco não espera o carimbo: a memória lida antes da mudança é relida na próxima conferência (BN-DEC-075). Na conferência, quando só a frequência mudou (ou o carimbo não pôde ser lido), só as fichas da turma da frente são relidas; as outras ficam como estão e são relidas ao vir para a frente ou ao imprimir, e a releitura silenciosa não segura os botões de imprimir (BN-DEC-078). Os dados cadastrais, a frequência e as datas dos trimestres são lidos à parte: se faltarem (ano sem Conciliação, banco sem a permissão das migrations `attendance/0035` ou `attendance/0036`), a ficha sai com essas linhas, a frequência ou as faltas dos trimestres em branco. Dado pessoal: nunca em log, fixture ou captura.

## Fora do escopo

- Copiar fórmulas, macros ou estrutura da planilha antiga.
- Novo cálculo de nota, média, situação ou frequência.
- Frequência de anos anteriores a 2026 (a frequência do sistema começa em 2026).
