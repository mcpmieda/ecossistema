# Fotos do aluno — #1119

Antes de alterar algo aqui, leia o [`AGENTS.md`](../../AGENTS.md): regras de código, testes no final e sugestões. Para mostrar a foto numa tela, veja também [`INTERFACES.md`](../INTERFACES.md#foto-de-aluno-no-centro).

O [plano de integração](FINAL_INTEGRATION_V1.md) descreve a implementação atual. O bucket privado `student-photos` do Supabase Storage guarda os WebP; PostgreSQL guarda identidade, revisão, autorização de uso, metadados e recibos, sem manter cópia permanente dos pixels.

O editor administrativo existente prepara principal 3×4 com fundo e avatar 1×1. O backend valida e grava objetos imutáveis, vinculados ao `studentUid`, em operações recuperáveis. O Portal serve a principal pela própria origem somente após a sessão e as políticas de acesso existentes serem validadas. No Portal do Professor, cada professor recebe só as fotos dos alunos das próprias turmas, pela rota de avatares do Centro ([guia](../teachers/README.md)): o avatar em toda lista e, com `variant: 'portrait'`, a principal 3×4 de quem está em destaque (BN-DEC-223). A conferência de quem pode ver é a mesma para as duas. A credencial do Storage permanece exclusiva dos backends.

As 361 fotos previamente vinculadas ao SharePoint foram importadas em uma operação interna, com tamanho, formato, dimensões e SHA-256 verificados após o upload. Os originais e as referências antigas foram preservados. Nenhuma sincronização SharePoint faz parte do fluxo futuro. Novas fotos e edições usam o próprio painel.

As migrations e o estado de cada uma ficam em [migrations/student-photos](../../migrations/student-photos/README.md); a `0008`, com que a foto deixa de esperar o cartão (BN-DEC-132), entra antes do deploy. O estado exato de implantação e validação deve ser registrado na #1119, sem confundir código pronto, publicação e aceite do responsável.
