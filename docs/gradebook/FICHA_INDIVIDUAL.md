# Ficha individual do aluno

Área **Ficha** do Banco de Notas, entre **Desempenho** e **Conselho** (BN-DEC-055, PR #1608; folha no desenho da planilha, BN-DEC-056, PR #1610). A secretaria escolhe a turma, filtra por situação, confere a folha e imprime uma ficha ou um lote.

## Tela

- **Turma:** um botão por turma e "Todas" antes delas. A área abre na primeira turma do ano.
- **Situação:** só as situações que algum aluno em tela tem, com a contagem. Reprovado, Reprovado após recuperação e Reprovado pelo Conselho contam juntos em "Reprovado"; Reprovado por falta e por não comparecimento, em "Reprovado por falta".
- **Imprimir ficha** (a que está em tela) e **Imprimir lote** (os marcados na lista), no topo.
- **Folha** à esquerda e **lista de alunos** à direita, com busca por nome e caixa para pôr ou tirar do lote.
- Os filtros valem na hora: a turma é lida uma vez e o resto acontece no navegador.

## Folha

No desenho da aba FICHA ALUNO da planilha da escola (BN-DEC-056): faixa da escola com o endereço, título, etapa e ano letivo; barra do aluno com nome, turma e número, e abaixo foto, nascimento, naturalidade, filiação e residência; tabelas com uma coluna por componente — aproveitamento anual (os três trimestres e o total), recuperação de cada trimestre, nota final e frequência (faltas de cada mês por matéria e o total do mês); ao lado delas, situação, regime de avaliação (mínimo e máximo de cada trimestre) e os totais (dias letivos, aulas dadas, faltas, percentual de presença, aulas e presença de Educação Física); local, data e assinaturas. A folha da prévia é a mesma que vai para o papel (`student-record-sheet-v1.tsx`); todas as medidas seguem a largura da página.

A matéria de uma falta só é conhecida a partir do dia em que o horário da turma foi lido pelo Coletor (em 2026, 23/10): o mês anterior a essa leitura sai só com o total, e as aulas e a presença de Educação Física só saem quando o ano inteiro tem a matéria conhecida.

## Dados

| Parte | De onde vem |
| --- | --- |
| Notas, REC, nota final, situação | `readRelationalPerformanceV2` e `councilComponentsV3`, o cálculo do Conselho e do Desempenho |
| Nascimento e filiação 1 | linha do Relatório de alunos escolhida pela Conciliação (`gradebook.student_source_observation_v1`) |
| Naturalidade, filiação 2, endereço | ficha de matrícula do Smecel (`attendance.student_report_profile_v2`) |
| Frequência anual | `readStudentYearsV2`, a conta do Portal do Aluno (`portalFrequencyYearV2`), só 2026 |
| Faltas por matéria | as mesmas marcas e dias da conta acima, com a grade da turma em vigor no dia (`attendance.schedule_version_v2`, cada versão a partir do dia em que foi lida: regra da `attendance/0020`) e o nome oficial da matéria (`officialSubjectV1`) |
| Dias letivos | calendário escolar marcado no ADM (`student_portal.school_calendar_v1`) |
| Regime de avaliação | máximo de cada trimestre do núcleo simplificado e o mínimo do ano (`gradebook.ano_letivo.minimo_aprovacao`) na mesma proporção |
| Foto | a foto aprovada, pelo `LinkedStudentPhotoAvatarV1` (BN-DEC-054) |

Leitura: `POST /api/gradebook/student-records` `{ contractVersion: 1, year, classId }`, uma turma por vez, para quem lê o Desempenho. Os dados cadastrais e a frequência são lidos à parte: se faltarem (ano sem Conciliação, banco sem a permissão da migration `attendance/0035`), a ficha sai com essas linhas e a frequência em branco. Dado pessoal: nunca em log, fixture ou captura.

## Fora do escopo

- Copiar fórmulas, macros ou estrutura da planilha antiga.
- Novo cálculo de nota, média, situação ou frequência.
- Frequência de anos anteriores a 2026 (a frequência do sistema começa em 2026).
