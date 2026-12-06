# Ficha individual do aluno

Área **Ficha** do Banco de Notas, entre **Desempenho** e **Conselho** (BN-DEC-055, PR #1608). A secretaria escolhe a turma, filtra por situação, confere a folha e imprime uma ficha ou um lote.

## Tela

- **Turma:** um botão por turma e "Todas" antes delas. A área abre na primeira turma do ano.
- **Situação:** só as situações que algum aluno em tela tem, com a contagem. Reprovado, Reprovado após recuperação e Reprovado pelo Conselho contam juntos em "Reprovado"; Reprovado por falta e por não comparecimento, em "Reprovado por falta".
- **Imprimir ficha** (a que está em tela) e **Imprimir lote** (os marcados na lista), no topo.
- **Folha** à esquerda e **lista de alunos** à direita, com busca por nome e caixa para pôr ou tirar do lote.
- Os filtros valem na hora: a turma é lida uma vez e o resto acontece no navegador.

## Folha

Escola e ano letivo; foto, nome, turma, número e situação; nascimento, naturalidade, filiação e endereço; notas por trimestre com a REC e a nota final de cada componente; frequência anual (faltas por mês, aulas, faltas e percentual); local, data e assinaturas. A folha da prévia é a mesma que vai para o papel (`student-record-sheet-v1.tsx`); todas as medidas seguem a largura da página.

## Dados

| Parte | De onde vem |
| --- | --- |
| Notas, REC, nota final, situação | `readRelationalPerformanceV2` e `councilComponentsV3`, o cálculo do Conselho e do Desempenho |
| Nascimento e filiação 1 | linha do Relatório de alunos escolhida pela Conciliação (`gradebook.student_source_observation_v1`) |
| Naturalidade, filiação 2, endereço | ficha de matrícula do Smecel (`attendance.student_report_profile_v2`) |
| Frequência anual | `readStudentYearsV2`, a conta do Portal do Aluno (`portalFrequencyYearV2`), só 2026 |
| Foto | a foto aprovada, pelo `LinkedStudentPhotoAvatarV1` (BN-DEC-054) |

Leitura: `POST /api/gradebook/student-records` `{ contractVersion: 1, year, classId }`, uma turma por vez, para quem lê o Desempenho. Os dados cadastrais e a frequência são lidos à parte: se faltarem (ano sem Conciliação, banco sem a permissão da migration `attendance/0035`), a ficha sai com as linhas em branco e sem o bloco de frequência. Dado pessoal: nunca em log, fixture ou captura.

## Fora do escopo

- Copiar fórmulas, macros ou estrutura da planilha antiga.
- Novo cálculo de nota, média, situação ou frequência.
- Frequência de anos anteriores a 2026 (a frequência do sistema começa em 2026).
