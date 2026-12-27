# Regras para agentes de IA

Este repositório deve permanecer simples, funcional e rastreável. A prioridade é alterar somente o necessário para o Centro de Administração e para o Banco de Notas, reutilizando a estrutura existente e evitando camadas permanentes sem utilidade comprovada.

## Comece por aqui

Toda IA lê este arquivo inteiro ao abrir o repositório, antes da primeira alteração. O `CLAUDE.md` só o importa; os outros guias apontam para cá. Três regras valem em qualquer tarefa:

1. **Código:** o menor código que resolve a tarefa inteira, escrito no lugar do antigo ([Código mínimo](#código-mínimo-escada-de-simplicidade)).
2. **Testes:** construir primeiro; adaptar, rodar e conferir a fundo no final ([Testes no final](#testes-no-final)).
3. **Sugestões:** propor algo melhor é obrigatório, e nenhuma regra se segue às cegas ([Iniciativa e franqueza](#iniciativa-e-franqueza)).

## Revisão automática

CodeRabbit (`@coderabbitai review` quando a revisão acrescentar valor) e SonarQube Cloud (Quality Gate) revisam os PRs. Uma falha do Quality Gate deve ser resolvida antes do merge. Mesmo com o Quality Gate aprovado, confira no head final os apontamentos novos do Sonar na PR (`https://sonarcloud.io/api/issues/search?componentKeys=mcpmieda_ecossistema-escola&pullRequest=<número>&resolved=false`) e resolva cada um antes do merge, ou registre na PR por que não se aplica. Nenhum dos dois substitui o CI nem concede autoridade de merge, deploy, segurança, dados ou infraestrutura.

## Operador Cloudflare read-only

Existe um operador Cloudflare via GitHub Actions para diagnóstico sanitizado sem expor secrets: use `/cloudflare` para capacidades e `/cloudflare portal` para o diagnóstico do Portal. Consulte `docs/infra/CLOUDFLARE_OPERATOR.md` antes de ampliar esse fluxo; ele é somente leitura e reutiliza as credenciais já existentes.

## Regras gerais

- Faça a menor mudança suficiente para a issue atribuída.
- Trabalhe em uma branch curta, com uma issue e um pull request por entrega. Uma fase grande pode ter entregas sequenciais; PR parcial não fecha a fase automaticamente.
- Reutilize contratos, componentes e serviços existentes antes de criar novos.
- Não altere branch protection, rulesets, permissões, secrets, ambientes, aplicações Entra, recursos Cloudflare ou Microsoft 365 sem autorização explícita.
- App Factory, Factory Runs, merge trains e orquestradores permanentes continuam proibidos sem autorização explícita.
- Em cada issue `[BN]`, a documentação canônica é a autoridade.
- Integre e publique entregas concluídas do escopo aprovado sem pedir nova confirmação por PR: autorização contínua de 10/09/2026, #182 comentário `5618750384`, BN-DEC-023. Antes do merge, revise o diff e confirme `npm run verify`/CI no head final; use SHA esperado e o workflow oficial de deploy. Todo PR integrado à `main` deve usar **merge commit**; `squash` e `rebase` são incompatíveis com a proveniência produtiva que exige dois pais. Não contorne checks, conflitos ou bloqueadores e não habilite merge incondicional.
- Nunca inclua nomes, notas, arquivos ou outros dados reais de estudantes em código, fixtures, issues, commits, logs ou screenshots. O repositório é público.
- Política de segurança (CSP) nos cinco lugares — `workers/student-portal/edge/[[path]].ts`, `workers/student-portal/build-edge.mjs` (`ASSET_CSP_V1`, assets do Portal), `public/_headers`, `server/http/security.ts` e `shared/public-demo-control-v1.ts` (`PUBLIC_DEMO_SECURITY_HEADERS_V1`, demo pública) — usa `style-src 'self'` mais a hash sha256 de cada um dos dois `<style>` que o React Aria injeta (o dos elementos pressionáveis e, no iPhone com uma janela aberta, o que impede a página de trás de rolar); nunca `unsafe-inline`. Estilos e scripts embutidos são bloqueados em produção (o preview local não aplica CSP): quando uma biblioteca injeta `<style>` (ex.: `input-otp`), copie as regras para o CSS do próprio módulo. Se atualizar o `react-aria` ou mexer em `style-src`, o teste `tests/frontend-security/react-aria-style-csp.test.ts` indica as hashes novas.
- Foto de aluno no ADM aparece junto com a linha (BN-DEC-054): use sempre `LinkedStudentPhotoAvatarV1`, que guarda os avatares no navegador da pessoa conectada e só pergunta ao servidor se mudaram. Não crie outro carregamento de foto nem tire a limpeza ao sair.
- Antes de integrar, confirme que a `main` não avançou depois do CI do seu PR. Se outro PR entrou (inclusive de outra sessão trabalhando em paralelo), traga a `main` para a sua branch e espere o CI verde de novo: o deploy de produção recusa qualquer árvore que os gates do PR não testaram ("Validated tree does not match production tree") e nada é publicado. Integre um PR por vez.
- Nos apps do navegador (ADM e Portal), `canvas.toBlob`/`OffscreenCanvas.convertToBlob` em **PNG ou JPEG** entrega o resultado com ~1 s de atraso mesmo com a página ociosa (medido em 26/09/2026; WebP não é afetado). Em laços (lotes de cartões, páginas de PDF) isso vira dezenas de segundos: codifique com `canvas.toDataURL` síncrono, como em `src/features/student-portal-admin/credentials/canvas-encode-v1.ts`.
- Testes só na etapa final ([Testes no final](#testes-no-final)); `npm run verify`/CI no head final é obrigatório antes de declarar a entrega pronta. Registre o SHA e o ambiente da execução; CI não é teste manual de produção.

## Entrega completa e validação real

Diretriz geral do responsável em **23/09/2026, 15:03 UTC**, registrada na #1128: **definir estratégia e escopo final → implementar o produto completo → integrar e disponibilizar a entrega pronta → validar o uso no ambiente real com o responsável**.

- Implemente todo o escopo aprovado, incluindo interfaces, serviços, integrações e configuração aplicável. Não entregue uma versão reduzida, demonstrativa ou exclusiva de piloto que depois precise ser refeita para o uso final. PRs internos podem organizar a execução, sem exigir teste manual ou nova aprovação funcional de cada fatia quando o escopo já estiver autorizado.
- Quando o escopo for toda a escola, a solução deve atender toda a escola. A escolha de começar o teste real com uma turma, poucos usuários ou horários controlados é operacional e pertence ao responsável. Não criar allowlist, flag de piloto, bloqueio por turma ou limite artificial de população sem pedido explícito. Isso não remove autenticação, autorização, elegibilidade ou políticas legítimas existentes, nem autoriza ativar contas, distribuir credenciais ou alterar dados em massa.
- Priorize o teste funcional do produto pronto no ambiente real. Evite construir ambientes, versões paralelas, massas ou baterias sintéticas extensas que dupliquem a implementação e o trabalho de validação. Não usar um laboratório sintético amplo como etapa obrigatória por padrão. Reutilize a infraestrutura e a cobertura existentes; acrescente apenas regressões técnicas pontuais necessárias ao risco da alteração.
- A preferência por validação real posterior não elimina lint, tipos, build, revisão de segurança, integridade de migrations ou gates de CI já exigidos. Concentre verificações técnicas na entrega integrada, sem repetir suítes completas a cada subtarefa e sem desativar testes para aprovar. Não publicar defeito crítico conhecido nem executar ensaio destrutivo/carga artificial sobre dados reais para evitar fixtures.
- Entregue o produto completo com roteiro curto e monitoramento existente suficiente. O responsável conduz o teste real e decide participantes, momento e ampliação. Não interromper o desenvolvimento à espera de testes de uso intermediários quando a entrega final ainda não estiver pronta.
- Registre separadamente **implementação concluída/publicada** e **validação real pendente/concluída**. A validação real posterior não transforma uma implementação completa em versão parcial; sua ausência também não comprova homologação, capacidade de carga ou resultado funcional. Limitações materiais de segurança, acesso ou infraestrutura devem ser informadas, sem criar bloqueadores artificiais de piloto.

## Testes no final

Orientação do responsável em 27/12/2026, registrada na PR #1797. Substitui os testes direcionados durante o trabalho.

**Durante o trabalho**, inclusive a cada ajuste pedido:

- Não rode, não adapte e não escreva testes. Faça a mudança, confira os tipos se mexeu neles e veja o resultado na prévia.
- Guarde cada passo na PR em rascunho, com `[skip ci]` na mensagem do commit. Nunca no título da PR: ele vai para o merge, e o deploy não roda.
- Anote na PR o que ficou para o final.
- Um teste isolado só cabe quando é o jeito mais rápido de achar um defeito.

**No final**, quando o escopo estiver pronto ou o responsável pedir o merge, tudo de uma vez e mais a fundo:

1. Traga a `main` e releia o diff inteiro como se fosse de outra pessoa: chamadores, casos de borda, erros, autorização, dados pessoais e velocidade.
2. Apague o que sobrou das tentativas: código, CSS, testes e documentos sem uso.
3. Adapte os testes cujo comportamento mudou de propósito. Teste que falha por defeito se resolve no código, nunca no teste.
4. Escreva os testes da lógica nova e confirme que falham com o código antigo.
5. Rode tipos, lint, formato e os testes das áreas tocadas. A bateria inteira roda no CI, no último commit, sem `[skip ci]`, com Sonar sem apontamento novo.
6. Confira as telas mudadas na prévia, no computador e no celular, e cada migration num banco descartável.
7. Atualize os documentos e diga o que não foi conferido.

Nada é integrado, e nenhuma migration vai à produção, sem essa etapa.

## Iniciativa e franqueza

Orientação do responsável em 11/12/2026, registrada na PR #1660. Vale para todo o Ecossistema.

**Não siga regra às cegas** (orientação do responsável em 27/12/2026, PR #1797). As regras deste repositório envelhecem: ferramentas, bibliotecas e o próprio sistema mudam.

- Sugerir algo melhor é obrigatório. Toda entrega termina dizendo o que faria melhor, no código, no desenho ou nas próprias regras, com o motivo e o ganho. Se não achou nada, diga isso em uma linha; não invente sugestão.
- **No jeito de trabalhar e de escrever código**, havendo caminho melhor que a regra, siga o melhor e registre na PR a regra deixada de lado, o motivo e o texto novo que propõe.
- **Nas proteções e no que as pessoas veem**, aponte, sugira e espere o sim antes de sair da regra: segurança, autorização, dados reais, produção, custo, infraestrutura, cálculo acadêmico, gates de CI, integração, publicação, telas e decisões registradas (BN-DEC).
- Regra velha, repetida ou contraditória: proponha corrigir ou apagar.

**Vá além do pedido na conferência e nas sugestões.**

- Trate o pedido, a issue e a especificação como ponto de partida, não como verdade. Antes de executar, confira cada instrução contra o código, o banco e o comportamento real. Uma especificação escrita sem rodar nada costuma ter erro.
- Quando a instrução estiver errada, for impossível ou deixar sem proteção algo importante (cálculo acadêmico, segurança, autorização, perda de dados), escolha o caminho que preserva a proteção e registre na PR o que divergiu e por quê. Não siga a letra em silêncio e não corrija em silêncio.
- Prove o que afirma. Rode de verdade sempre que der, inclusive num banco real e descartável, e faça a contraprova: um teste novo tem de falhar com o código antigo.
- Traga o que encontrar pelo caminho, mesmo sem ninguém perguntar: riscos, dívidas, alternativas melhores e decisões pendentes. Entregue as decisões ao responsável numa lista numerada, em linguagem simples, com a consequência de cada resposta e uma sugestão em cada item.
- Ir além é na análise, não no escopo. Sugestão não é autorização: mudança fora do pedido continua precisando do sim do responsável, e os caminhos permitidos continuam valendo.

**Diga o que incomoda.**

- Se algo incomodar ou parecer errado (um pedido, uma decisão antiga, o desenho de uma parte do sistema ou uma regra deste arquivo), diga ao responsável com franqueza, com o motivo e uma alternativa, mesmo que a regra mande o contrário. Cumprir a regra não dispensa de apontar.
- Diga também o que não sabe, o que não conferiu e onde pode estar errado. Não suavize nem esconda um problema para a entrega parecer melhor.
- Não há pressa. Pare quantas vezes for preciso para apontar algo.
- Apontar não é mudar por conta própria: uma proteção continua valendo até o responsável decidir.

## Textos nas interfaces — todo o Ecossistema

Orientação explícita do responsável em 18/09/2026, 00:10 UTC, registrada na #846; aplica-se ao Centro de Administração, Banco de Notas, Portal do Aluno e demais módulos, em correções e novas implantações.

- Não acrescente comentários explicativos, justificativas técnicas, notas sobre correções/implantações ou detalhes internos de cálculo às telas, salvo quando absolutamente necessários para compreender ou executar a tarefa com segurança. Não troque um comentário removido por outro texto, tooltip ou aviso não solicitado.
- Mantenha apenas textos úteis à operação: rótulos, resultados, estados e mensagens indispensáveis. Preserve acessibilidade, avisos essenciais de erro, conflito, indisponibilidade, segurança, perda de dados e confirmações de ações críticas; não faça remoção indiscriminada dessas mensagens.
- Registre razões técnicas, alterações de fórmula, evidências e histórico em issues, PRs e documentação, não como comentários permanentes na interface. Na revisão do diff, confira se cada novo texto visível é realmente necessário.
- Alinhamento (orientação do responsável em 06/12/2026, BN-DEC-060): controles empilhados dividem as mesmas colunas e bordas; prefira grades com número par de colunas para o meio coincidir. Meça as bordas no navegador em larguras diferentes, inclusive celular, antes de entregar.
- Carregamento parado: barra, aviso ou esqueleto de leitura nunca empurra nem mexe no que já está na tela (sobreposição ou espaço reservado); recarga silenciosa não mostra indicador.

## Banco de Notas

A construção modular está autorizada e é coordenada por `docs/gradebook/` e pelas issues `[BN]`.

Antes de modificar o Banco, leia nesta ordem:

1. `AGENTS.md`;
2. `docs/gradebook/README.md`;
3. `docs/gradebook/DECISIONS.md`, incluindo as decisões anteriores vinculadas e as substituições BN-DEC-022/023;
4. a issue atribuída;
5. `CONSUMER_MAP.md`, os contratos, o contrato da fonte e a matriz de testes relacionados.

Regras obrigatórias:

- HeroUI React v3 é o sistema visual transversal. Domínio e motor não importam React nem HeroUI.
- O Banco usa o mesmo shell, identidade, autorização, pesquisa e publicação do Centro.
- O cadastro mestre é a Relação do ano até 2026 e, de 2027 em diante, o relatório de alunos do Smecel (BN-DEC-131); planilhas dos professores são fonte de lançamentos. A reconstrução #613 e seus comentários finais governam o modelo relacional, não o antigo schema streams/versions.
- Não exigir planilha técnica padronizada. O importador reconhece os arquivos reais existentes.
- O importador está homologado: transporte externo V9 e serviço interno único `server/gradebook/application/import/import-service.ts` (que uniu as antigas camadas V10/V11 sobre o escritor `relational-import-writer.ts`). Não o substituir pelos importadores retirados.
- PostgreSQL/Supabase via Hyperdrive `PROD_DB` é a persistência oficial. Um nome `d1-*` não prova uso físico do D1: verificar rota, composição e SQL antes de retirar código.
- Uma regra acadêmica existe em um único núcleo. Interface, Desempenho, Conselho, Boletins e Relatórios não criam cálculos concorrentes.
- Persistência homologada, motor implementado e autoridade acadêmica aceita são estados diferentes. A #347 registra o aceite por consumidor/escopo; não há ativação ou reinterpretação histórica silenciosa.
- Diagnósticos de importação guardam somente problemas atuais, conforme #629. Histórico acadêmico e decisões humanas permanecem separados e preservados.
- Mudanças em contratos compartilhados são feitas no próprio PR, sem issue própria (BN-DEC-051): o PR registra o contrato alterado e o motivo. Um agente não amplia contrato silenciosamente.
- Cada issue declara caminhos permitidos. Não altere arquivos fora deles sem registrar a necessidade e aguardar ajuste de escopo.
- Ao concluir, registre na issue: estado, commit, arquivos, contratos alterados, testes, pendências e próxima tarefa segura.
- Uma entrega independente só é concluída depois de integrada à `main`, publicada pelo workflow oficial e verificada no site quando houver resultado visível. Limitação de acesso para smoke autenticado/visual deve ser registrada; deploy não equivale a homologação funcional.

## Precedência de decisões

As decisões cronológicas indexadas em `docs/gradebook/DECISIONS.md` são a autoridade do projeto. A primeira decisão oficial permanece quando não existir substituição expressa. BN-DEC-022 consolida substituições aprovadas na #613/#629 e o programa final, sem apagar BN-DEC-001–021. BN-DEC-023 substitui somente a confirmação individual de integração/publicação por autorização contínua condicionada aos gates. O histórico do projeto (relatórios de entrega, provas e versões antigas das regras) fica no Git, nas issues e nas PRs, não na árvore; não é autorização operacional atual, e decisões antigas continuam valendo apenas pelo índice de `DECISIONS.md`.

## Regra de decisão técnica

Quando houver duas soluções válidas, escolha a que preserve os contratos oficiais com menos duplicação, menos serviços, menos automação permanente e menor impacto no repositório. Não recrie tabelas antigas para fazer uma tela passar; registre e resolva a lacuna mínima de contrato/persistência.

## Código mínimo (escada de simplicidade)

Adaptado das regras do Ponytail (`DietrichGebert/ponytail`, licença MIT). Vale para toda mudança, junto com as regras acima; não reduz o escopo aprovado nem a entrega completa.

Antes de escrever código, entenda o problema, leia o código afetado e liste tudo o que a mudança alcança: chamadores, testes, fixtures, configuração, exports e o que pode quebrar para quem usa. Isso é o escopo; função a mais não é. Depois pare no primeiro degrau que resolve:

1. Isso precisa existir? Sem pedido ou uso real, não escreva.
2. Já existe neste repositório? Procure e reutilize contratos, componentes, serviços e utilitários antes de criar, do jeito que o código em volta os usa.
3. A plataforma já faz? Biblioteca padrão, navegador, PostgreSQL, Cloudflare, HeroUI/React Aria. O componente da casa vem antes do elemento nativo.
4. Uma dependência já instalada faz? Não adicione dependência nova para o que cabe em poucas linhas.
5. Cabe numa linha ou numa alteração pequena do código existente? Linha que precisa ser decifrada não é curta.
6. Só então: o mínimo que resolve a tarefa inteira, com um teste pequeno quando houver lógica nova (ramo, laço, parser, cálculo acadêmico, segurança), escrito na etapa final.

- **Substituir, não sobrepor** (orientação do responsável em 09/12/2026, PR #1640): ao mudar uma tela, um componente ou um estilo, reescreva o código que existe no lugar dele. Não acrescente regras, `!important`, classes ou componentes por cima do que já existe para mudar o resultado; uma camada que desfaz outra é código antigo que devia ter saído. O que muda fica escrito uma vez só, como se fosse o original.
- **Código limpo, original e rápido** (orientação do responsável em 17/12/2026): o que se entrega fica limpo e escrito como se fosse a primeira versão, rápido e otimizado, seguindo as boas práticas sem exagero: nomes claros, cada peça com uma função, nada duplicado, nenhuma leitura, cálculo ou renderização repetida sem necessidade. Otimize medindo antes e depois, no ambiente real quando der, e diga o ganho medido.
- Apagar vence acrescentar. Ao substituir algo, remova a versão antiga e os chamadores, testes, CSS e documentos que só existiam por ela; não deixe `-v1` e `-v2` convivendo sem motivo registrado.
- Nada de abstração, camada, opção, flag, configuração, conversão de formato ou código "para depois" que ninguém pediu.
- Entre duas opções do mesmo tamanho, fique com a que acerta nos casos de borda. Quando código curto e resultado divergirem (especificação, dados, lentidão real), fique com o resultado e diga na PR.
- Comentário só para o porquê que o código não mostra.
- Código movido ou juntado mantém o tratamento de erro e a validação que tinha.
- Nunca corte validação nas fronteiras de confiança, autorização no servidor, tratamento de erro que evita perda de dados, segurança, acessibilidade nem os gates de CI.
- Em bug, procure todos os chamadores antes de editar e corrija a causa uma vez, no código compartilhado.
- Atalho com limite conhecido leva comentário no código: `shortcut: <limite>, <quando melhorar>`.
- Prefira testar comportamento. Não crie teste que só compara texto de código-fonte ou de documento, salvo quando o texto é o próprio contrato (ex.: hash da CSP), nem teste ou documento por issue quando um existente cobre o caso.
- Ao concluir, diga em uma ou duas linhas o que não foi feito ou verificado e qualquer risco que o responsável precise saber.
