# Decisões do responsável sobre a auditoria — 29/11/2026

Respostas dadas pelo responsável no questionário da auditoria (26 decisões) em 29/11/2026, entre 20:17 e 20:37 UTC. Elas definem o que entra nas correções; o restante dos achados segue a correção proposta no relatório. Voltar ao [índice](README.md).

Autorização registrada na mesma data: integrar e publicar cada PR das correções ao terminar, depois do CI verde, e aplicar migrations quando for o caso (BN-DEC-023 e pedido explícito do responsável).

| # | Decisão | Escolha | Observação do responsável | Efeito nas correções |
|---|---|---|---|---|
| D01 | Origem dos vínculos das planilhas | Manter como está | — | SEG-001 não será corrigido; risco aceito pelo responsável. |
| D02 | Sair do Centro em computador compartilhado | Manter como está | — | SEG-003 não será corrigido; risco aceito. |
| D03 | Ligar computador ao Coletor | Autorizar só no local do Coletor | — | SEG-004: autorização só vale na mesma rede do Coletor, com período de observação antes de recusar. |
| D04 | Nomes reais no código público | Confirmar antes se é aluno real | Confirmado depois: "Não é aluno real, troque só na versão atual." | Nomes trocados por rótulos fictícios na versão atual (inclusive na migration 0010 já aplicada); o histórico do Git não é reescrito. |
| D05 | Fichas de matrícula de quem saiu | Manter como está | — | BD-001 e BD-010 sem mudança de retenção. |
| D06 | Prazo de guarda dos registros de acesso | Apagar automaticamente após o prazo | "5 meses apenas." | Entradas no Portal e histórico de grupos com mais de 5 meses apagados automaticamente; passo a passo das fotos deixa de ser gravado (quem trocou e quando continua). |
| D07 | Erros seguidos de PIN no primeiro acesso | Travar após dois bloqueios seguidos | — | Conta não ativada ou recém-redefinida fica travada até a secretaria liberar. |
| D08 | Demonstração pública do Portal | Manter | — | Demo continua; corrigir os defeitos dela. |
| D09 | Cópias de teste do ADM e do login | Apagar só a cópia do login | — | Sai o preview do login; o preview do ADM fica. |
| D10 | Recálculo automático das planilhas | Adotar de vez | — | Recálculo fica permanente; registrar na decisão BN-DEC-048 e corrigir os defeitos do motor. |
| D11 | Visões da tela Desempenho | Manter todas | — | Nenhuma visão é retirada. |
| D12 | Quadro de diagnóstico de tempo na importação | Retirar depois de validar a importação | — | Fica até o fim da validação real; retirada posterior. |
| D13 | Lentidão no login barrando novas versões | Barrar só pelo login de um aluno por vez | — | O teste de vários alunos juntos passa a ser só medido e registrado. |
| D14 | Frase sobre as atividades no trimestre | Comparar com os pontos dados pelo professor | — | Mesma conta da tela Desempenho. |
| D15 | Aviso precoce de reprovação por falta | Corrigir a frase com "0 dias" | "Ajuste para que alunos com 1 dia inteiro de falta no começo do ano não precisem receber esse aviso." | Corrigir a frase e não avisar risco de reprovação por 1 dia de falta no começo do ano. |
| D16 | Frases de ressalva no Desempenho | Tirar todas | — | Ressalvas saem das telas e ficam na documentação. |
| D17 | Animações do Portal no celular | Manter como está | — | Visual aprovado não muda. |
| D18 | Troca de fotos pelo iPhone | Só avisar no iPhone | — | Aviso antes do recorte em iPhone, iPad e Safari do Mac. |
| D19 | Sobras e ajustes nas regras oficiais | Retirar e ajustar tudo, registrando cada mudança | — | Retirar peças sem uso, com registro nas decisões e contratos afetados. |
| D20 | Simplificações internas em partes delicadas | Simplificar aos poucos, com os testes de proteção | "Pode simplificar tudo o que for possível, pois realmente sempre recebo esse erro." | Prioridade para o pedido extra de abertura do Centro que causa "Não foi possível carregar o Centro". |
| D21 | Documentos e relatórios antigos | Tirar tudo | "Tirar tudo até a memória do projeto. Apagar a pasta Aprendizados e tudo sobre ela." | Saem relatórios, provas, cópia antiga do banco, `Aprendizados/` e as versões antigas das regras; o AGENTS.md passa a apontar o histórico do Git. |
| D22 | Como organizar as entregas | Uma PR por área | — | Seis PRs: Segurança; Banco de dados; Portal do Aluno; Banco de Notas; ADM e plataforma; Testes, CSS e documentação. |
| D23 | Integração e publicação | Integrar e publicar após as verificações | — | Merge commit e deploy pelo workflow oficial depois do CI verde. |
| D24 | Branches novas por área | Manter tudo na branch atual | — | As PRs por área saem em fila, na mesma branch, uma depois da outra. |
| D25 | Mudanças no banco de dados | Eu aplico, sempre na ordem segura | — | Migrations aplicadas depois do código publicado, uma por vez. |
| D26 | Correções que mexem no Conselho | Esperar a PR #1559 | — | Achados do Conselho ficam para depois da integração da #1559. |

Decisão posterior, dada pelo responsável no chat em 30/11/2026:

| # | Decisão | Escolha | Observação do responsável | Efeito nas correções |
|---|---|---|---|---|
| D27 | Teste do pareamento do Coletor antes de 14/12/2026 | Dispensar o teste | "não precisa fazer teste, pode implementar assim" | A recusa de outra rede (D03) entra em vigor em 14/12/2026 como publicada, sem a verificação prévia do log. |
