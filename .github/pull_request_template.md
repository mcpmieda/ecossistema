## Origem

Pedido do responsável, com a data, ou issue (só quando o assunto durar mais de uma PR):

## Entrega

Descreva o resultado funcional e o que muda para o usuário.

## Escopo

- Caminhos autorizados:
- Arquivos alterados:
- Ampliação de escopo aprovada: não / link

## Contratos

- Consumidos:
- Alterados/criados:
- Compatibilidade/adaptador:

## Decisões oficiais

- BN-DEC relacionadas:
- Existe divergência: não / link para `[BN][DECISÃO]`

## Etapa final (`AGENTS.md`, "Testes no final")

- [ ] Diff inteiro relido; sobras das tentativas apagadas
- [ ] Testes adaptados e novos; os novos falham com o código antigo
- [ ] `npm run verify`/CI no último commit, sem `[skip ci]`, e Sonar sem apontamento novo
- [ ] Telas conferidas no computador e no celular; migrations num banco descartável
- [ ] IDs aplicáveis de `docs/gradebook/TEST_MATRIX.md`
- Evidências:
- Não conferido:

## Sugestões

O que faria melhor, no código, no desenho ou nas regras, e por quê:

## Segurança e privacidade

- [ ] Não contém nomes, notas, arquivos, screenshots ou outros dados reais de estudantes.
- [ ] Logs/erros adicionados estão sanitizados.
- [ ] Autorização continua verificada no servidor quando aplicável.

## HeroUI e arquitetura

- [ ] A interface usa o shell e os padrões HeroUI existentes.
- [ ] O domínio/motor não importa React ou HeroUI.
- [ ] Nenhuma regra acadêmica foi duplicada na UI, relatório ou read model.

## Publicação

- Resultado visível no site:
- Rota/fluxo de teste:
- Verificação no site após o deploy oficial (SHA/resultado):

## Handoff

- Estado:
- Pendências:
- Próxima tarefa segura:
