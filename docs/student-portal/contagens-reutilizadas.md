# Contagens reutilizáveis — #1221

O ADM usa a mesma regra de selos do Portal (`brilliantSealCountV1`), o mesmo leitor
de edições e a mesma conversão para o Self, sem um segundo motor acadêmico. Desde a
decisão do responsável de 10/12/2026, a contagem da escola usa **todas as notas já
preparadas** do Banco de Notas, na hora em que o professor lança, e não o que a família
já vê: publicação, visibilidade e agenda de divulgação decidem quando o aluno vê as
notas, não quais são as notas. Nenhuma data segura um selo (`schoolSealCountV1`).

## Leitura e validade

- O cliente solicita explicitamente até 400 contas selecionadas na lista por chamada.
  As consultas antigas por conta e turma continuam disponíveis. A navegação da lista
  permanece em páginas de 400; classificações globais precisam ler todas as páginas.
- O servidor autentica o administrador e, numa consulta só, confere conta, vínculo e
  turma e lê o total guardado junto com a edição mais nova de cada aluno. O total
  guardado não concede acesso.
- A chave de cada aluno é só dele: a conta, o aluno do ano, a turma, a edição mais nova
  e a versão da regra (`school-seals:3`). Nota de outro aluno, política, data ou
  liberação não mudam o total guardado.
- Um acerto não carrega edições nem reconstrói o Self. Uma ausência ou chave divergente
  conta de novo a partir da edição mais nova. O total contado só é guardado quando essa
  edição é a que a consulta viu: se outra entrou no meio, ele aparece na tela e fica para
  a próxima leitura ou para o trabalho do minuto. `null` continua diferente de zero; quem
  ainda não tem cartão não tem conta e fica com `null`. A falha ao guardar não impede a
  resposta calculada.
- A tabela privada usa RLS e acesso restrito ao papel da aplicação. Mantém uma linha
  por conta e ano letivo, removida em cascata com a conta. Não armazena nomes, notas
  ou boletins.

## Trabalho de cada minuto

O agendador do Portal (`portalSealsScheduledV1`, chamado a cada minuto) procura, no ano em
curso, até 100 alunos com conta que ainda não têm total ou têm edição preparada depois
dele, conta os selos e guarda. Assim o filtro do ADM encontra os números prontos; só um
aluno cuja nota acabou de entrar pode ser contado na própria leitura. Depois de mudar a
regra, a migration que apaga os totais antigos (`0047`) faz esse trabalho contar a escola
toda em poucos minutos.

## Custo e limites

Continuam existindo consultas leves de validação e, após uma nota nova, o recálculo do
aluno dela. A latência também depende da rede e da disponibilidade do banco; não
prometer tempo absoluto.

O navegador conserva apenas memória da tela, com deduplicação e duas requisições
simultâneas no máximo. Atualizações de dados invalidam essa memória. Nada é salvo
em armazenamento persistente do navegador.

## Banco de Notas

O dashboard de Desempenho reutiliza a análise atual já produzida pela comparação
entre trimestres: duas análises completas em vez de três. Analytics agrupa os pares
por aluno, oferta e professor em uma passagem, evitando varreduras repetidas. São
reutilizações dentro da mesma resposta e snapshot, sem persistir resultados
acadêmicos nem alterar fórmulas, grupos vazios ou ordenação.

## Pesquisa e escolha

- [Microsoft — Cache-Aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside):
  carregar sob demanda e tratar a invalidação explicitamente. Aqui, as versões e
  decisões temporais validam cada leitura no banco.
- [Amazon Builders’ Library — Caching challenges and strategies](https://aws.amazon.com/builders-library/caching-challenges-and-strategies/):
  avaliar acertos, consistência e comportamento com cache frio; evitar depender
  exclusivamente de uma estimativa otimista de acertos.
- [PostgreSQL 17 — REFRESH MATERIALIZED VIEW](https://www.postgresql.org/docs/17/sql-refreshmaterializedview.html):
  refresh substitui o conteúdo da view. Não foi escolhido para reconstruir todos
  os alunos periodicamente, nem para duplicar a regra acadêmica em SQL.
- [PostgreSQL 17 — INSERT](https://www.postgresql.org/docs/17/sql-insert.html):
  `ON CONFLICT` permite atualizar a linha derivada com condição contra gravação
  atrasada, sem escrever novamente um resultado idêntico.
- [Supabase — Query optimization](https://supabase.com/docs/guides/database/query-optimization)
  e [PostgreSQL — EXPLAIN](https://www.postgresql.org/docs/17/using-explain.html):
  verificar planos e trabalho real antes de adicionar índices; tempo de uma consulta
  isolada não representa toda a latência percebida pelo usuário.

## Validação

As regressões do pacote cobrem limites do contrato, lotes do cliente, igualdade com o
Self quando tudo já está visível, contagem igual com notas ainda ocultas da família,
acertos/ausências, recontagem só do aluno com edição nova, o trabalho de cada minuto e
privacidade. O teste PostgreSQL nativo
usa o driver com `fetch_types: false`, como a aplicação. CI e publicação devem ser
registrados na issue com o SHA final; aprovação de testes não é homologação de uso.
