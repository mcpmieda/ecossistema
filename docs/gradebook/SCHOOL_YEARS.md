# Ano letivo em Configurações

Decisão: BN-DEC-132. Tela: `src/platform/school-years-setting-v1.tsx`. Rota: `POST /api/gradebook/school-years`. Contrato: `shared/gradebook-contracts/settings/school-year-contract-v1.ts`. Serviço: `server/gradebook/application/settings/school-years-v1.ts` e, para excluir, `school-year-removal-v1.ts`.

A rota exige origem oficial, administrador, corpo de até 2 KiB e `no-store`. São cinco operações: `list`, `open`, `save-list-until`, `preview-removal` e `remove`.

## Criar

- Só o ano seguinte ao mais novo, a partir do dia seguinte ao primeiro dia de semana depois do último dia letivo dele: é nesse dia de semana que a frequência é lida pela agenda pela última vez (BN-DEC-135). Sem o calendário completo do ano mais novo, não há data.
- A tela avisa quantos alunos do ano mais novo ainda esperam conferência na Conciliação, porque quem não está ligado a um cadastro do Smecel entra como novo no ano seguinte. A lista automática do ano novo espera por eles (BN-DEC-136).
- `student_portal.open_school_year_v1` faz tudo numa transação: as regras do Banco e o horário das aulas vêm do ano anterior; o Portal nasce aberto, com Frequência, Horário e Ocorrências ligados (BN-DEC-147) e sem trimestre nem resultado; o calendário nasce vazio.
- Ano nenhum nasce por outro caminho, a não ser o de 2026 para trás, que a própria Relação ainda abre.

## Começar

O ano começa no primeiro dia letivo do calendário completo (200 dias), pela data da escola (`student_portal.school_year_v1`). Até lá, e sem calendário, o Centro e o Portal continuam no anterior. Adiar esse dia depois de as aulas começarem devolve os dois ao ano anterior até o novo dia; o calendário avisa antes de salvar. É esse dia também que fixa a chamada (BN-DEC-133) e abre a leitura da frequência e das ocorrências (BN-DEC-135); o horário das turmas é lido desde que o ano é criado (BN-DEC-145). A Biblioteca não olha o calendário (BN-DEC-134).

## Lista de alunos

Cada ano tem o dia até quando o Coletor lê a lista de alunos dele: `gradebook.ano_letivo.lista_alunos_ate`, vazio para 31 de dezembro (BN-DEC-146).

## Excluir

Tira do ano os alunos, turmas, notas, Conselho, importações, a conciliação, a frequência, o calendário, as políticas e as publicações do Portal e, de quem só existe nele, a conta, o cartão e a foto. Os outros anos e as contas de quem está neles não mudam.

- **Recusas:** ano de 2026 em diante com nota lançada, mesmo só o total de um trimestre (`has-grades`); livro emprestado a quem só existe no ano (`open-loans`).
- **Prévia:** conta o que será apagado e devolve um código que vale cinco minutos, só para quem pediu e só enquanto nada mudar no ano. Só o SHA-256 do código fica no banco.
- **Execução:** pede a frase `EXCLUIR <ano>` e a confirmação de que não dá para desfazer. Roda numa transação só, em `READ COMMITTED`: espera a trava global, que ninguém mais consegue enquanto ela dura, consome o código, apaga na ordem das chaves, confere que não sobrou nada e só então grava. Com uma visão congelada antes da espera, o que outra pessoa gravasse nesse meio-tempo sobraria. Qualquer falha desfaz tudo.
- **Fotos:** os arquivos saem do armazenamento depois que o banco confirma. Se ele não responder, a tela diz quantos ficaram; nada do sistema aponta mais para eles.
- **O que sobra:** o código interno da pessoa (`student_identity`) e, na conciliação, uma marca que recusa uma lista preparada antes da exclusão. Os números internos não são reaproveitados. A Auditoria do Portal guarda, no ano em curso, cada conta que saiu com ele, com o nome do aluno e quem excluiu; o registro da operação leva só o ano e a contagem.

Não existe cópia de segurança gerenciada (README, "Operação e incidente"): excluir um ano não tem volta.

## Ordem das travas

Vale para toda transação que toca o ano, no Banco e no Portal, sempre na mesma conexão até o fim:

1. trava global `(613,0)`: compartilhada para quem escreve num ano, exclusiva para excluir. Nunca subir de compartilhada para exclusiva na mesma transação;
2. trava do ano `(613,ano)`, exclusiva; mais de um ano, em ordem crescente. O que o aluno faz não é de um ano: entrar, sair e trocar a senha usam a global compartilhada e a da própria conta, e a leitura não pega trava (PA-DEC-008);
3. ao excluir, as tabelas do Banco em `SHARE ROW EXCLUSIVE`, na ordem de `RESET_TABLES_V1`;
4. a linha do ano em `student_portal.academic_revision`; depois as contas por UUID ordenado; depois senha, sessões e tarefas. Nenhuma trava do Banco depois de uma conta.

Quem escreve no Banco registra a mudança pelo `writer-v1.ts` (`server/student-portal/integration/year-reset/`): é ela que invalida uma prévia aberta e, sendo acadêmica, publica de novo no Portal. Diagnóstico de planilha só é guardado se o ano existir.
