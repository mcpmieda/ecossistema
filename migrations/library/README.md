# Biblioteca — migrações

Especificação: `docs/biblioteca/ESPECIFICACAO.md` (aprovada em 02/12/2026).

`0001_library_v1.sql` cria o schema `library`: acervo (títulos, exemplares com código que nunca se repete, gêneros, locais, matérias com sigla), empréstimos e entregas (abertos enquanto `returned_on` é nulo) e fotos (arquivos WebP no bucket privado `library-photos`, criado pela própria migração no Supabase). Só o backend do Centro (`gradebook_app`) lê e grava; RLS habilitada e nada para `anon`, `authenticated`, `service_role` ou o backend do aluno. O aluno é referenciado só pela identidade estável (`gradebook.student_identity`); nome e turma vêm sempre da Relação. Aditiva: aplicar antes da publicação que abre a área.

`admin-access/0007_area_biblioteca_v1.sql` acrescenta `biblioteca` às áreas que o administrador pode abrir a uma pessoa. Aplicar antes da publicação.

Aplicadas em produção em 02/12/2026, antes da publicação, com autorização do responsável: `20261202200652 library_0001_library_v1` e `20261202200653 admin_access_0007_area_biblioteca_v1` (MD5 do ledger igual ao dos arquivos). Conferido depois: 9 tabelas com RLS, acesso só de `gradebook_app` (e do dono `postgres`), bucket `library-photos` privado (só `image/webp`, até 1 MB) e a regra de áreas com as cinco áreas.
