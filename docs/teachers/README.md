# Professores: o painel do Centro e o portal

Antes de alterar algo aqui, leia o [`AGENTS.md`](../../AGENTS.md): regras de código, testes no final e sugestões. Nas telas, também o [`INTERFACES.md`](../INTERFACES.md); no cálculo e nas notas, o [`README` do Banco](../gradebook/README.md).

De 2027 em diante a nota é lançada pelo professor, num site só dele, direto nas tabelas que o Centro e o Portal do Aluno já leem (BN-DEC-150 a 154). 2026 e os anos anteriores continuam com as planilhas.

| O quê | Onde | Quem entra |
|---|---|---|
| **Painel dos Professores** | Centro, aba própria (`src/features/teachers/`), `GET`/`POST /api/gradebook/teachers-panel` | Só a Secretaria |
| **Portal do Professor** | `/professores` (`professores.html`, `src/teachers/`), `GET`/`POST /api/gradebook/teachers-portal` | Conta do grupo PROFESSORES com acesso ligado no Painel, e com o portal aberto |

## Quem vê e lança o quê

- **Turmas e matérias** vêm da grade do Smecel (BN-DEC-149). `professor_smecel` diz qual conta é cada professor; o nome igual liga sozinho, e o resto a Secretaria escolhe. Toda leitura e gravação do portal parte de `MINE_SQL_V1`: só as matérias de quem está na sessão.
- **A Secretaria entra no lugar do professor** (`/professores?professor=<conta>`), também com o portal fechado, e o histórico guarda o nome dela.
- **Fotos dos alunos:** só dos alunos das próprias turmas, pela mesma rota de avatares do Centro (`teachesAllV1`), guardadas só na memória da página. O tom do boneco sai da própria foto, no navegador, e não é guardado.
- **Faltas do mês:** só na própria matéria, lidas à parte (`?faltas=1`) para não atrasar a abertura.

## Como a nota é gravada

- `keeper.ts` manda sozinho o que foi digitado, com a nota que o professor viu (`from`). Se outra pessoa mudou antes, nada é trocado: a página fica com a nota atual e diz quem lançou, quando e por quê.
- Sem conexão ou com a sessão encerrada, a nota espera na aba (`sessionStorage`) e segue depois. Uma nota recusada não leva as outras.
- Tudo passa por `marks-v1.ts`: grava em `nota`, escreve `nota_mudanca` (quem, quando e como era) e registra a revisão que atualiza o Portal do Aluno, sob a trava do ano.
- **Prazo:** o trimestre abre no primeiro dia dele no calendário, ou no dia seguinte ao fechamento do anterior, e fecha no dia marcado no Painel. A Secretaria libera correção por turma, matéria e data.
- **Recuperação final** (`recoveries-v1.ts`): abre quando o 3º trimestre fecha, só para quem o cálculo manda. **Simulado** (`second-assessment-v1.ts`): a lista sai do Painel, volta preenchida e mostra o que muda antes de gravar.

## Telas do portal

Desenho aprovado pelo responsável em 29/12/2026: parede azul com branco e vermelho da escola, tudo à vista, sem menu suspenso para turma, trimestre ou avaliação, nada infantil, trocas em transparência. As notas têm a cara da aba Notas do Banco e vírgula sempre (`pointsText`); o celular abre o teclado na hora e a nota sobe acima dele (`keyboard.ts`).

- **3D** (`school-scene.ts`, `robot/`): só enfeita. Sem WebGL, com movimento reduzido ou antes de chegar, a página funciona igual. O robô vive num worker e para quando a aba some.
- **Imagens das salas e da escola:** sem pessoas, placas de carro, marcas ou trabalho de aluno.
- **Robô:** entende pedidos simples no próprio navegador e só propõe; quem grava é o professor. O microfone usa o reconhecimento de voz do navegador. Ainda não fala com nenhuma IA.

## Prévia

`npm run dev:admin-preview` (porta 4175) abre o Centro e o portal (`/professores-preview.html`) sobre um banco local com uma escola inventada. **A prévia não aplica a política de segurança do site (CSP)**: antes de publicar imagem, modelo 3D, som ou worker novos, confira a versão de produção com os cabeçalhos de `public/_headers`.
