# Cópia de segurança das notas

Decisão: BN-DEC-137. Código: `server/backup/`, chamado pelo relógio do Worker `notas-onedrive-sync`.

Toda madrugada, às 3h10, o sistema guarda um arquivo `banco/AAAA-MM-DD.zip` no R2 da Cloudflare, no bucket privado `ecossistema-copia`. Fica fora do Supabase, que no plano gratuito não tem cópia nenhuma.

## O que tem no arquivo

- **`Notas AAAA/6A.xlsx`**, para ler: um arquivo do Excel por turma, uma linha por aluno e matéria, com cada avaliação como foi lançada e os totais que a planilha trouxe. Nada é calculado ali.
- **`tabelas/`**, para recuperar: todas as tabelas de `gradebook` e `library` e o calendário escolar, em CSV, e o `voltar.sql`. Uma tabela criada depois entra sozinha.

**Não tem** fotos (pedido do responsável), frequência e ocorrências (o Coletor lê de novo no Smecel), contas, cartões e senhas dos alunos (a escola emite de novo) nem as Políticas do Portal.

## O que fica guardado

Os últimos 30 dias, a última cópia de cada um dos últimos 12 meses e a última de cada um dos últimos 5 anos. Com o tamanho de hoje (perto de 2 MB por noite), são menos de 100 MB.

O R2 é gratuito até 10 GB por mês. A cópia para em **1 GB** (`BACKUP_LIMIT_BYTES_V1`): passou disso, as mais antigas saem antes do prazo. Cada noite lê uns 10 MB do Supabase, cujo plano gratuito deixa sair 5 GB por mês.

## Avisos, por e-mail da secretaria

- Se até as 8h10 a cópia do dia não foi feita. O sistema tenta a cada hora.
- No dia 1º, quantas cópias há e quanto espaço usam.

## Abrir uma cópia

Painel da Cloudflare › R2 › `ecossistema-copia` › `banco` › o dia › Download. É dado de aluno: baixe só em computador da escola e apague depois.

## Recuperar o banco

1. Num PostgreSQL vazio (projeto novo no Supabase), aplique as migrations do repositório na ordem de `tests/support/school-database-v1.ts`.
2. Descompacte o arquivo e, dentro de `tabelas`: `psql "<endereço do banco>" -v ON_ERROR_STOP=1 -f voltar.sql`. Roda numa transação só e recusa um banco que já tem alunos.
3. Aponte os Hyperdrives `PROD_DB`, `PORTAL_DB` e o do Coletor para o banco novo, com as senhas novas dos três usuários.
4. No Centro: salvar as Políticas e o horário das aulas de cada ano e emitir os cartões de novo. Abrir a aba Frequência do ano; o Coletor relê o Smecel.

**Provado em 24/12/2026** com uma escola inventada do tamanho da real: a cópia feita no motor da Cloudflare voltou com o `psql` a um PostgreSQL 17 vazio em menos de 1 segundo, todas as tabelas idênticas, e o Centro mostrou as mesmas notas. **Falta** o ensaio com uma cópia real, no computador do responsável: dado real não vai ao CI nem ao repositório.
