# Protocolo de trabalho no Banco de Notas

## 1. Antes de começar

1. Leia [`AGENTS.md`](../../AGENTS.md) inteiro e os documentos obrigatórios. Onde este protocolo divergir dele, vale o `AGENTS.md`.
2. Se houver issue, confirme que ela está `Pronta para iniciar` ou que as dependências citadas foram concluídas. Só há issue quando o assunto dura mais de uma PR.
3. Verifique a `main` atual e crie uma branch curta no formato:

```text
feat/bn-<issue>-<slug>
fix/bn-<issue>-<slug>
docs/bn-<issue>-<slug>
```

Sem issue, só o `<slug>`.

4. Confirme os caminhos permitidos no pedido ou na issue.
5. Não assuma decisões a partir de uma conversa externa; use `DECISIONS.md`.

## 2. Contrato de uma issue executável

Toda issue de agente deve informar:

- objetivo funcional;
- resultado visível para o usuário;
- fase;
- caminhos permitidos;
- contratos consumidos;
- contratos produzidos/alterados;
- dependências;
- critérios de aceite;
- testes obrigatórios;
- itens fora do escopo;
- condição de publicação.

Se algum campo essencial estiver ausente e impedir uma implementação segura, registre a lacuna na issue em vez de inventar. Sem issue, os mesmos campos que fizerem falta vão na PR.

## 3. Durante o trabalho

- Faça commits coerentes e pequenos.
- Deixe os testes para a [etapa final](../../AGENTS.md#testes-no-final): adaptar, escrever, rodar e conferir a fundo, tudo de uma vez. Cálculo acadêmico, migration e consulta que grava são a exceção: teste a parte ao terminá-la.
- Não mova arquivos centrais junto com uma alteração funcional sem necessidade.
- Não duplique tipos ou regras para evitar uma dependência legítima.
- Use dados sintéticos/anonimizados em testes.
- Preserve compatibilidade do recurso já publicado.
- Se descobrir impacto transversal, registre-o no PR (contrato ou decisão afetados); contrato não exige issue própria (BN-DEC-051).
- Se uma instrução nova conflitar com decisão anterior, pare a parte conflitante e cite as decisões envolvidas.

## 4. Mudança de contrato

Uma mudança de contrato deve declarar:

```text
Contrato atual:
Descoberta:
Mudança compatível ou incompatível:
Consumidores afetados:
Adaptador/migração:
Testes:
Decisão acadêmica relacionada:
Condição para retirar compatibilidade antiga:
```

Mudanças compatíveis podem adicionar campos opcionais. Mudanças incompatíveis exigem nova versão/adaptador. Mudanças pedagógicas exigem decisão oficial antes do código.

## 5. Pull request

O PR deve:

- dizer de onde veio: o pedido do responsável, com a data, ou a issue, com `Closes #...` só quando concluir todo o escopo dela;
- listar apenas arquivos permitidos ou explicar a ampliação aprovada;
- indicar contratos alterados;
- registrar a etapa final: testes adaptados e novos, `npm run verify`/CI no head final e o que não foi conferido;
- dizer o que faria melhor, inclusive nas regras ([Iniciativa e franqueza](../../AGENTS.md#iniciativa-e-franqueza));
- explicar o que muda no site e como testar;
- declarar explicitamente que não contém dados reais;
- não pedir merge enquanto checks estiverem falhando.

Quem integra revisa o diff, traz a `main` atualizada, faz merge commit com CI verde e acompanha o workflow oficial de produção.

## 6. Registro de conclusão

Antes de encerrar, publique um comentário na PR e, quando houver, na issue, com:

```markdown
## Conclusão

- Estado: concluído | parcial | bloqueado
- Branch/PR:
- Commit validado:
- Arquivos modificados:
- Contratos consumidos:
- Contratos alterados:
- Testes executados:
- Resultado observado:
- Pendências:
- Decisões ou dúvidas:
- Próxima tarefa segura:
```

A issue não deve ser fechada como concluída quando o resultado ainda depende de merge, publicação ou validação prevista nela.

## 7. Responsabilidades de quem integra

- manter a `main` compilável e integrar um PR por vez;
- acompanhar deploy e confirmar o site;
- atualizar o mapa de issues e o progresso das fases;
- fechar issues/fases após critérios de release;
- impedir regras acadêmicas duplicadas ou inferidas pela UI.

## 8. Publicação progressiva

Uma entrega independente segue:

```text
pedido ou issue → branch → PR → checks → merge na main → deploy → verificação → Publicada
```

Quando uma fase possui partes independentes, cada parte utilizável pode ser publicada antes do fechamento da fase. Quando uma parte depende de outra para funcionar corretamente, ela permanece bloqueada ou invisível até a dependência ser publicada.
