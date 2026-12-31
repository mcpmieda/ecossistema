# Cópia de segurança do Ecossistema

Decisões: BN-DEC-137 e BN-DEC-138. Código: `server/backup/`, chamado a cada minuto pelo relógio do Worker `notas-onedrive-sync`, e `server/student-portal/composition/backup-v1.ts`, a parte que só o Portal alcança.

Tudo o que é essencial fica também no R2 da Cloudflare, no bucket privado `ecossistema-copia`, fora do Supabase, que no plano gratuito não tem cópia nenhuma. Se uma parte falha, o sistema tenta de novo a cada hora, das 3h às 23h.

| Pasta | O que tem | Quando |
|---|---|---|
| `banco/AAAA-MM-DD.zip` | Notas, Conselho, cadastros, Biblioteca, contas dos alunos com os cartões e as senhas, Políticas, calendário, horário das aulas, acessos ao Centro e papel timbrado | Todo dia, às 3h10 |
| `frequencia/AAAA-MM-DD.zip` | Frequência, horário e ocorrências lidos no Smecel | Uma vez por semana, às 3h20 |
| `fotos/student-photos/…` e `fotos/library-photos/…` | Cada foto dos alunos e dos livros, uma vez, com o mesmo endereço do armazenamento | De hora em hora, só as novas |

## O que tem em cada arquivo

- **Para ler:** `Notas AAAA/6A.xlsx`, um Excel por turma, com cada avaliação como foi lançada e os totais que a planilha trouxe; `Notas AAAA/Conselho.xlsx`, com o conselho anterior, os votos e a decisão de cada aluno; `Biblioteca.xlsx`, com os livros e os empréstimos. Nada é calculado ali.
- **Para recuperar:** `tabelas/`, cada tabela em CSV (as grandes, em partes de 50 mil linhas), e o `voltar.sql`. As tabelas vêm do catálogo do banco: uma nova entra sozinha. As do Portal são uma lista (`PORTAL_TABLES_V1`), e um teste acusa a tabela nova que ficou de fora sem explicação.

**Não tem:**

- as chaves dos cartões e das senhas dos alunos (`QR_HMAC_KEYS` e `PASSWORD_PEPPER`), que só existem na Cloudflare. Os cartões e as senhas estão na cópia, mas sem elas não servem para entrar nem mostram a senha de ninguém;
- as sessões e os registros de quem mudou o quê (Auditoria do Painel, histórico de acessos), que têm prazo próprio para sair do sistema;
- os pedidos que os professores fazem ao robô e os arquivos que mandam a ele, que só ficam 90 dias no sistema;
- o que o sistema refaz sozinho: as publicações do Portal e o histórico de saúde;
- a autorização dos computadores do Coletor, que se faz de novo em cada um.

## O que fica guardado

De `banco` e de `frequencia`: as dos últimos 30 dias, a última de cada um dos últimos 12 meses e a última de cada um dos últimos 5 anos. Uma foto apagada no sistema sai da cópia entre 30 e 60 dias depois: cada foto é copiada de novo a cada 30 dias, e a que ninguém mais mostra se reconhece pela idade.

O R2 é gratuito até 10 GB por mês. Com o tamanho de hoje (2 MB por noite, 5 MB por semana e 26 MB de fotos), são menos de 300 MB. O bucket inteiro para em **1 GB** (`BACKUP_LIMIT_BYTES_V1`): passou disso, as cópias mais antigas saem antes do prazo.

O Supabase gratuito deixa sair 5 GB por mês. As cópias leem uns 0,7 GB: 15 MB por noite, 46 MB por semana e 26 MB de fotos por mês.

## Avisos, por e-mail da secretaria

- Às 8h40, o que falta. O sistema olha o que está mesmo guardado no R2, e não se a cópia acusou erro: a que foi cortada no meio também aparece.
- No dia 1º, quantas cópias e fotos há e quanto espaço usam.

## Abrir uma cópia

Painel da Cloudflare › R2 › `ecossistema-copia` › `banco` › o dia › Download. É dado de aluno: baixe só em computador da escola e apague depois.

## Recuperar tudo

1. **Estrutura.** Num PostgreSQL vazio (projeto novo no Supabase), aplique as migrations do repositório na ordem de `tests/support/school-database-v1.ts` e depois as de `admin-access/0006`, `admin-session`, `collector` e `observability`, que usam o `pg_cron` do Supabase e não estão no ensaio daqui.
2. **Banco.** Descompacte a cópia de `banco` e, dentro de `tabelas`: `psql "<endereço do banco>" -v ON_ERROR_STOP=1 -f voltar.sql`. Roda numa transação só e recusa um banco que já tem alunos.
3. **Frequência.** O mesmo, com a cópia mais nova de `frequencia`, depois da do banco.
4. **Fotos.** Crie o bucket privado `student-photos` (o `library-photos` nasce com as migrations) e copie as duas pastas de `fotos` para os buckets de mesmo nome. O R2 e o Supabase falam S3: `rclone copy r2:ecossistema-copia/fotos/student-photos supabase:student-photos`.
5. **Ligações.** Aponte os Hyperdrives `PROD_DB`, `PORTAL_DB` e o do Coletor para o banco novo, com as senhas novas dos três usuários, e troque `PHOTO_STORAGE_SERVICE_KEY` e o endereço do projeto no código.
6. **Escola.** Autorizar de novo os computadores do Coletor e publicar o Portal. Os cartões e as senhas dos alunos continuam valendo; o que mudou depois da última cópia volta a ser como era nela, inclusive um cartão trocado. Só se as chaves da Cloudflare também se perderem: `UPDATE student_portal.account SET auth_state='pending-activation';` e cartão novo para todos. O Coletor relê o que faltar da frequência.

**Provado em 24/12/2026** com uma escola inventada, com mais dados que a real: as cópias feitas no motor da Cloudflare voltaram com o `psql` a um PostgreSQL 17 vazio em 3 segundos, com as 75 tabelas idênticas; e o Centro mostrou as mesmas notas. **Falta** o ensaio com uma cópia real, no computador do responsável: dado real não vai ao CI nem ao repositório.
