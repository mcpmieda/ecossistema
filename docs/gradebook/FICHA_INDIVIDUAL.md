# Ficha individual do aluno

Área **Ficha do aluno** do Banco de Notas, entre **Desempenho** e **Conselho** (BN-DEC-055, PR #1608; folha no desenho da planilha, BN-DEC-056, PR #1610; faltas por trimestre, BN-DEC-057; faltas por matéria pelo horário atual, BN-DEC-058). A secretaria escolhe a turma, filtra por situação, confere a folha e imprime uma ficha ou um lote.

## Tela

- **Turma:** um botão por turma e "Todas" antes delas. A área abre na primeira turma do ano.
- **Situação:** só as situações que algum aluno em tela tem, com a contagem. Reprovado, Reprovado após recuperação e Reprovado pelo Conselho contam juntos em "Reprovado"; Reprovado por falta e por não comparecimento, em "Reprovado por falta".
- **Imprimir ficha** (a que está em tela) e **Imprimir lote** (os marcados na lista), no topo.
- **Folha** à esquerda e **lista de alunos** à direita, com busca por nome e caixa para pôr ou tirar do lote.
- Os filtros valem na hora: a turma é lida uma vez e o resto acontece no navegador.

## Folha

Com o conteúdo da aba FICHA ALUNO da planilha da escola e visual próprio (BN-DEC-056): cabeçalho dos documentos da escola, título, etapa e ano letivo; quadro do aluno com nome, turma, número, nascimento, naturalidade, filiação e residência, e a foto 3x4 à direita; um quadro com uma coluna por componente para o aproveitamento anual (os três trimestres e o total, cada linha com as suas faltas na última coluna), a recuperação de cada trimestre e a nota final; outro para a frequência (faltas de cada mês por matéria e o total do mês); ao lado deles, situação, regime de avaliação (mínimo e máximo de cada trimestre) e os totais (dias letivos, aulas dadas, faltas, presença, aulas e presença de Educação Física); local, data e assinaturas.

O cabeçalho é uma imagem única da escola, trocada em **Configurações › Cabeçalho dos documentos** pelo administrador: só entra imagem do tamanho do timbre (2769 × 353) ou parecido, guardada como JPEG de até 2000 px de largura na tabela `admin_preferences.school_letterhead_v1` e lida em `/api/platform/school-letterhead` por quem está no Centro. A imagem tem foto e contatos da escola e não é arquivo do repositório. Sem imagem, a folha mostra o brasão e o nome da escola. A folha da prévia é a mesma que vai para o papel (`student-record-sheet-v1.tsx`); todas as medidas seguem a largura da página.

A matéria de uma falta é a do horário atual da turma, o último lido pelo Coletor, em todos os meses do ano, inclusive os anteriores à primeira leitura (BN-DEC-058): a Ficha não acompanha os horários que a turma teve antes. O mês só sai por matéria quando toda falta dele tem matéria conhecida (as matérias sempre somam o total do mês): falta em aula que a grade não nomeia (sábado letivo, posição livre) ou em dia de aula em outra turma deixam o mês só com o total. O total de faltas de cada matéria no ano sai quando todos os meses saem por matéria. As aulas e a presença de Educação Física só saem quando toda aula do ano tem matéria conhecida: as aulas de sábado letivo não têm matéria na grade, então em 2026 esses dois números ficam em branco.

## Dados

| Parte | De onde vem |
| --- | --- |
| Notas, REC, nota final, situação | `readRelationalPerformanceV2` e `councilComponentsV3`, o cálculo do Conselho e do Desempenho |
| Nascimento e filiação 1 | linha do Relatório de alunos escolhida pela Conciliação (`gradebook.student_source_observation_v1`) |
| Naturalidade, filiação 2, endereço | ficha de matrícula do Smecel (`attendance.student_report_profile_v2`) |
| Frequência anual | `readStudentYearsV2`, a conta do Portal do Aluno (`portalFrequencyYearV2`), só 2026 |
| Faltas por matéria | as mesmas marcas e dias da conta acima, com a grade atual da turma (a última versão de `attendance.schedule_version_v2`, para o ano todo: BN-DEC-058; a regra da `attendance/0020` continua valendo só no Portal) e o nome oficial da matéria (`officialSubjectV1`) |
| Faltas por trimestre | as mesmas marcas e dias da conta do Portal, entre o primeiro e o último dia de cada trimestre nas "Datas principais" do calendário do Portal (`student_portal.setting`, valor `calendar` da escola; `readTermRangesV2`). O 2º ou o 3º trimestre sem início marcado começa no fim do anterior, como no Portal. Em branco quando o trimestre não tem fim marcado, ainda não começou ou tem mês não conhecido por inteiro. A linha Total traz as faltas do ano: falta em dia fora dos três trimestres entra só nela |
| Dias letivos | calendário escolar marcado no ADM (`student_portal.school_calendar_v1`) |
| Regime de avaliação | máximo de cada trimestre do núcleo simplificado e o mínimo do ano (`gradebook.ano_letivo.minimo_aprovacao`) na mesma proporção |
| Foto | a foto aprovada, pelo `LinkedStudentPhotoAvatarV1` (BN-DEC-054) |

Leitura: `POST /api/gradebook/student-records` `{ contractVersion: 1, year, classId }`, uma turma por vez, para quem lê o Desempenho. Os dados cadastrais, a frequência e as datas dos trimestres são lidos à parte: se faltarem (ano sem Conciliação, banco sem a permissão das migrations `attendance/0035` ou `attendance/0036`), a ficha sai com essas linhas, a frequência ou as faltas dos trimestres em branco. Dado pessoal: nunca em log, fixture ou captura.

## Fora do escopo

- Copiar fórmulas, macros ou estrutura da planilha antiga.
- Novo cálculo de nota, média, situação ou frequência.
- Frequência de anos anteriores a 2026 (a frequência do sistema começa em 2026).
