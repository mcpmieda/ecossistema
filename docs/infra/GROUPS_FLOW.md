# Flow "AUTO | Grupos por Cargo"

Flow do Power Automate (ambiente Default, recorrência de 5 min) que coloca cada pessoa no grupo de papel do Ecossistema pelo cargo (`jobTitle`) do Entra. As regras ficam na lista `AUTOMAÇÃO - REGRAS DE GRUPOS` do site ARQUIVODIGITAL e são editadas em Configurações › Grupos do Centro (#1513). O flow só adiciona; remover continua manual, pela tela de grupos.

**O Centro e o flow não disputam.** Uma conta criada pelo Centro, ou com o cargo mudado por ele, entra no grupo na hora (BN-DEC-166); na rodada seguinte o flow a encontra lá e não faz nada. Ele continua sendo o único a ver um cargo mudado fora do Centro, e a rede de segurança de quando a Microsoft falha.

**Regra nova para um cargo que já existe:** quem já tinha o cargo só entra no grupo na reverificação do dia, em até 24 horas (`04_Assinaturas_Estado` só repete antes disso quem está em `ERRO` ou `PENDENTE_GRUPO`). Para valer na hora, adicione a pessoa pela tela de grupos. Conta criada ou editada pelo Centro não espera.

Listas usadas: REGRAS (regras), `AUTOMAÇÃO - ESTADO DOS USUÁRIOS` (última situação de cada pessoa) e `AUTOMAÇÃO - LOG DE GRUPOS` (registro). O Centro lê as três; só escreve em REGRAS.

## Versão `V1-PRODUCAO-R3` (17/11/2026, entrega 6 da #1513)

**Registro.** O LOG guarda só mudanças reais e erros:

- adição real ao grupo (`ADICIONAR`) ou troca de cargo de quem já era membro (`ALTERACAO_CARGO`); a simples confirmação de quem já era membro não gera linha;
- primeira vez que a pessoa aparece ou mudança de situação, cargo ou conta habilitada (`SEM_REGRA`, `ANALISAR`, `IGNORAR`);
- erro quando começa, quando o cargo muda e, se persistir, uma vez por dia (288 execuções).

A reverificação diária de cada pessoa continua acontecendo e atualizando a ESTADO, mas sem linha no LOG quando nada mudou.

**Paginação.** Usuários, ESTADO, REGRAS e membros do grupo são lidos além dos 100 primeiros (até 5.000). Quem tiver mais de uma linha na ESTADO tem a primeira atualizada, sem criar outra.

**Limpeza diária.** Na execução das 06:00 UTC (03:00 de Brasília), o flow apaga do LOG as linhas com mais de 30 dias que não são erro e qualquer linha `JA_MEMBRO` antiga. Erros ficam guardados.

## Versão `V1-PRODUCAO-R4` (18/11/2026, achado T4 da #1530)

Duas linhas a mais no LOG, sem mudar o resto da R3:

- quem sai de ERRO já sendo membro do grupo ganha uma linha `ADICIONAR` ("Erro resolvido; usuario ja era membro do grupo.");
- um erro que muda de tipo com o mesmo cargo (por exemplo, de regra duplicada para falha no grupo) é registrado na hora, comparando `DetalheUltimoErro` da ESTADO com o erro previsto pela decisão.

A R3 continua guardada para voltar, se preciso. Depois da troca, as execuções seguiram com sucesso e o LOG continuou sem linhas de rotina.

## O que o Centro garante (#1530)

- A chave de uma regra (`CargoNormalizado`) é o cargo como o flow compara: `toLower(trim(...))`, sem juntar espaços internos. Uma linha digitada à mão sem `CargoNormalizado`, ou com `Ativo` vazio, não vale para o flow e o Centro a mostra assim.
- Dois salvamentos ao mesmo tempo para o mesmo cargo não deixam duas regras ativas: os salvamentos de regra passam um de cada vez por um bloqueio no banco (`pg_advisory_xact_lock`); o segundo vê a regra do primeiro e responde `rule-duplicate`. A exclusão de um grupo confere as regras e exclui sob o mesmo bloqueio. Sem banco, o salvamento segue sozinho; com o bloqueio ocupado por mais de 15 s, responde "indisponível". Se a conexão do bloqueio cair durante um salvamento, outro pode passar ao mesmo tempo (caso raro, aceito). A edição manda a versão lida (`If-Match`); se outra pessoa salvou antes, a resposta é `rule-changed`.
- Um grupo criado pelo Centro não é excluído enquanto uma regra ativa adiciona pessoas a ele (`group-has-rules`, conferido de novo na volta da Microsoft).
- A lista de membros marca "Por cargo" quem tem conta ativa e um cargo com regra ativa para o grupo; remover essa pessoa dura só até a próxima verificação do flow.
- O "Registro da automação" pede ao SharePoint só as 50 linhas mais novas (`DataHora` é indexada).
- Por decisão do responsável (18/11/2026), uma regra pode ter o grupo da Secretaria (ADMINISTRADOR) como destino: diretor, secretaria e coordenação entram nele pelo cargo. Quem consegue mudar `jobTitle` no Entra concede esse acesso em até 5 minutos. Pelo Centro, o cargo, a regra ou a pessoa que leva a esse grupo espera a aprovação de outra pessoa da Secretaria ([`CONTAS.md`](CONTAS.md)).

Limites conhecidos da tela: membros até 50 páginas de 999; busca de pessoas com 15 resultados; um e-mail que pertence a duas contas responde "Nenhuma conta com esse e-mail."; membros que não são usuários (grupos aninhados, dispositivos) não aparecem e são removidos só pelo Entra.

## Alterar o flow

A definição é lida e gravada pela API do Power Automate (`api.flow.microsoft.com`, `flows/{id}?$expand=properties.definition`) com a conta administradora do tenant, dona das conexões. Antes de gravar, guarde a definição atual para poder voltar, mantenha `VersaoFluxo` com a nova versão e confira as próximas execuções. Mudança de regra de negócio do flow é registrada na #1513.
