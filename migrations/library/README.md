# Biblioteca — migrações

Especificação: `docs/biblioteca/ESPECIFICACAO.md` (aprovada em 02/12/2026).

`0001_library_v1.sql` cria o schema `library`: acervo (títulos, exemplares com código que nunca se repete, gêneros, locais, matérias com sigla), empréstimos e entregas (abertos enquanto `returned_on` é nulo) e fotos (arquivos WebP no bucket privado `library-photos`, criado pela própria migração no Supabase). Só o backend do Centro (`gradebook_app`) lê e grava; RLS habilitada e nada para `anon`, `authenticated`, `service_role` ou o backend do aluno. O aluno é referenciado só pela identidade estável (`gradebook.student_identity`); nome e turma vêm sempre da Relação. Aditiva: aplicar antes da publicação que abre a área.

`admin-access/0007_area_biblioteca_v1.sql` acrescenta `biblioteca` às áreas que o administrador pode abrir a uma pessoa. Aplicar antes da publicação.

`0002_code_all_digits_v1.sql` (revisão do PR #1573): o código guarda todos os dígitos depois do nº 9999 (o `lpad` cortava: o didático nº 10000 viraria `MAT7-1000`). A largura passa a ser só um mínimo; os códigos até 9999/99999 não mudam. Aplicada em produção em 02/12/2026 como `20261202204719 library_0002_code_all_digits_v1` (MD5 do ledger igual ao do arquivo), com a tabela ainda vazia.

As duas primeiras foram aplicadas em produção em 02/12/2026, antes da publicação, com autorização do responsável: `20261202200652 library_0001_library_v1` e `20261202200653 admin_access_0007_area_biblioteca_v1` (MD5 do ledger igual ao dos arquivos). Conferido depois: 9 tabelas com RLS, acesso só de `gradebook_app` (e do dono `postgres`), bucket `library-photos` privado (só `image/webp`, até 1 MB) e a regra de áreas com as cinco áreas.

`0003_photo_copy_v1.sql` (PR #1581): a foto do estado fica no exemplar (decisão do responsável de 03/12/2026). `library.photo` ganha `copy_id` e `taken_on`; as fotos de devolução recebem o exemplar e o dia do empréstimo. Aditiva: o código anterior continua gravando (as colunas têm padrão). Aplicada em produção em 03/12/2026, antes do merge, como `20261203123731 library_0003_photo_copy_v1` (MD5 do ledger igual ao do arquivo), com 1 foto e nenhuma de devolução na tabela.

`0004_grade_v1.sql` (PR #1582): as séries do didático passam a ser cadastradas (pedido do responsável de 03/12/2026: 6º a 9º ano, com cadastro). Tabela `library.grade` (número de 1 a 12) com 6, 7, 8 e 9 e as séries já usadas; `library.title.grade` aponta para ela (`RESTRICT`: a série com livro não sai). RLS e acesso só do `gradebook_app`. Aplicada em produção em 03/12/2026, antes do merge, como `20261203124610 library_0004_grade_v1` (MD5 do ledger igual ao do arquivo), sem nenhum didático cadastrado; conferido: séries 6–9, RLS ligada, leitura só de `gradebook_app` e do dono `postgres`.

`0006_author_natural_order_v1.sql` (PR #1589): os autores gravados como no registro das editoras ("LOBATO, MONTEIRO") passam à ordem normal ("MONTEIRO LOBATO"), pedido do responsável de 03/12/2026; os novos já são gravados assim. Aplicada em produção em 03/12/2026, antes do merge, como `20261203154859 library_0006_author_natural_order_v1` (MD5 do ledger igual ao do arquivo), corrigindo 1 título.

`0005_drop_genre_v1.sql` (PR #1589): o cadastro de gêneros sai por completo (decisão do responsável de 03/12/2026); apaga `library.title_genre` e `library.genre`. Destrutiva: aplicada em produção em 03/12/2026, depois da publicação do código que já não os usava, como `20261203155203 library_0005_drop_genre_v1` (MD5 do ledger igual ao do arquivo), com as duas tabelas vazias; conferido depois: as rotas da Biblioteca respondem 200.

`0007_label_printed_v1.sql` (PR #1595): cada exemplar guarda o dia em que a etiqueta foi impressa (`library.copy.label_printed_on`; nulo é sem etiqueta), decisão do responsável de 03/12/2026. Os exemplares já cadastrados começam sem etiqueta. Aditiva: o código anterior não lê a coluna. Aplicada em produção em 03/12/2026, antes do merge, como `20261203145928 library_0007_label_printed_v1` (MD5 do ledger igual ao do arquivo), com 20 exemplares, todos sem etiqueta; conferido: coluna `date` anulável, `gradebook_app` com UPDATE nela.

`0008_loan_indexes_v1.sql`: **ainda não aplicada em produção; espera a autorização do responsável.** Dois índices que faltavam: `library.loan (copy_id)` e `library.photo (loan_id)`. Sem eles, excluir livros e abrir o histórico de um exemplar leem todos os empréstimos já feitos, e a demora cresce a cada ano. Aditiva: o código funciona antes e depois dela.
