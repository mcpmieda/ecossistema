# Fotos: Supabase Storage privado — #1119

## Uso

A ficha do aluno, no Painel do Aluno, tem um botão só, "Editar foto", com Trocar foto, Ajustar e Remover (BN-DEC-140); sem foto, "Adicionar foto" abre direto a escolha do arquivo. Conta (antes do primeiro cartão, o código da pessoa, que será o da conta) e matrícula/ano são resolvidas para o `studentUid`; nomes não são chave de associação. O editor gera WebP 3×4 com fundo e avatar 1×1, com prévia e confirmação explícita. Ajustar recorta e codifica só o avatar e preserva a principal. No iPhone, no iPad e no Safari do Mac o navegador não gera WebP pelo canvas; o editor avisa antes do recorte e não troca de codificador (decisão D18 da auditoria de 25/11/2026). Salvar e remover mantêm revisão, recibo idempotente e recuperação de operação pendente.

O aluno recebe sua foto pela rota da própria origem. A leitura confere sessão, vínculo, `accessEnabled`, aprovação e revisão no PostgreSQL antes de buscar o objeto privado. Falha da foto não encerra a sessão nem bloqueia notas. Sem foto, o Portal não mostra retrato; a interface administrativa usa o círculo de cor estável.

## Armazenamento e segurança

O bucket `student-photos` é privado, limitado a WebP de 128 KiB. Principal e avatar têm caminhos imutáveis por UID, pedido e hash. O upload não sobrescreve objeto; reexecução confirma os bytes existentes. A leitura refaz SHA-256, tamanho e dimensões. A limpeza só alcança a chave exata do recibo aposentado, após publicar a nova referência; excluir um ano letivo apaga também os arquivos de quem só existia nele, depois que o banco confirma. Remoção no Storage é permanente; originais de importação no SharePoint não são tocados.

O PostgreSQL conserva metadados de entrega e autorização, sem `bytea` permanente após a migração. Toda reserva grava o payload transitório de recuperação, excluído ao concluir o recibo; não existe gravação sem esse payload. A gravação publica a nova referência uma única vez, antes da limpeza e da conclusão. Falhas que deixam a operação pendente são registradas no log só com a etapa e o código interno (`student-photo-write-pending`). A chave de serviço do Supabase é segredo dos backends Pages e Worker, nunca enviada ao browser, armazenada no banco ou registrada em logs. As rotas não expõem URL pública, signed URL, localizador de objeto ou cache público.

## Migração e publicação

1. Confirmar a base `0001`–`0004`, as 361 referências e a ausência de entregas/ativos antigos.
2. Conferir os 361 objetos privados por contagem, bytes, tamanho, formato, dimensões e SHA-256; comparar as referências legadas antes/depois. O acervo original permanece intacto.
3. Aplicar `0005_supabase_storage_v1.sql`, configurar `PHOTO_STORAGE_SERVICE_KEY` nos dois backends e publicar pelo workflow oficial. A migration impede a troca se houver entregas ou ativos antigos não migrados.
4. Adotar as cópias verificadas por `studentUid` com `adopt_storage_photo_v1`, conferir 361 famílias e entregas privadas, zero blobs permanentes, RLS/ACL e ausência de pendências. Registrar SHA, CI, deploy e diagnóstico na #1119.
5. O responsável testa no ambiente real visualização, edição, avatar, remoção e Portal com os participantes que escolher. Registrar implantação e aceite separadamente.

O protocolo visual e acadêmico existente permanece: principal até 900×1200, alternativa 600×800, avatar até 320×320, sem remoção de fundo/IA e sem nova coleta de consentimento. Não alterar contas, credenciais de alunos, notas ou turmas para testar fotos.
