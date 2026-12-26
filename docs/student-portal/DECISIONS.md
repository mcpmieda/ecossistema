# Decisões e pendências

## PA-DEC-009 — Aceite final, publicação técnica e abertura fechada por política

Em 14/09/2026, após a correção das falhas de sessão e conexão, o responsável repetiu o fluxo produtivo de redefinição, QR, PIN, senha, entrada, saída e reentrada e informou que funcionou. Em seguida autorizou encerrar todas as issues da Parte 2 e tratar eventual defeito posterior em issue nova. A evidência sanitizada está na #759.

G-B fica **ACEITO COM LIMITAÇÕES EXPLÍCITAS**. Câmera física, impressão física, leitura pelo Narrador e matriz ampla de dispositivos foram dispensadas ou adiadas; nenhum desses itens recebe PASS. O login produtivo cobre o caminho positivo do widget, mas o ensaio adversarial produtivo específico de token expirado/reutilizado continua adiado; as negativas automatizadas permanecem válidas dentro de seus ambientes declarados.

G-P fica **APROVADO PARA RELEASE TÉCNICA FECHADA POR POLÍTICA**. O bundle publicado não autoriza abertura geral. População global, acesso por conta e publicação por período continuam guardas independentes. O encerramento deixou zero acesso explicitamente habilitado, zero sessão válida e zero período publicado ou pendente. A massa de teste e três projeções históricas são preservadas para rastreabilidade, inacessíveis com as guardas fechadas.

Abertura escolar futura exige autorização institucional específica para população, contas/turmas, calendário, períodos e distribuição privada de QR. O roteiro começa com escopo mínimo, uma conta de verificação, monitoramento e capacidade de fechar acesso/revogar sessões. Alteração de Hyperdrive, plano, segredo, Entra ou backup gerenciado continua fora desta decisão. `ERR_BLOCKED_BY_CLIENT` ao abrir uma nova guia pela extensão é registrado como limitação da automação do navegador; não foi atribuído ao Portal, ao firewall ou ao Cloudflare sem prova.

A guarda de população foi substituída em 22/12/2026 (BN-DEC-132): a conta de cada aluno nasce com o primeiro cartão, e acesso e períodos são de cada ano letivo.

## PA-DEC-008 — Concorrência de contas sem exclusividade acadêmica desnecessária

Em 14/09/2026, a auditoria solicitada pelo responsável encontrou timeout de lock na autenticação produtiva. A #782 reproduziu a assinatura em PostgreSQL local com a função real: uma transação segurando o advisory anual exclusivo impediu o login; liberado o lock, a operação concluiu. Isso identifica a contenção, não o titular específico da trava no incidente produtivo.

A #782 substitui a exigência da #703 de ano exclusivo para **todo** consumidor Portal somente em autenticação individual, sessão própria/Self e tarefas de reconciliação/publicação. Esses consumidores usam global compartilhado → ano compartilhado → revisão `FOR SHARE` → conta exclusiva → credencial/sessão/job. Compartilham o ano, mas continuam serializando alterações da mesma conta. Não modificam fatos, vínculos ou revisão acadêmica. O adapter recusa promoção shared→exclusive e mutações de vínculo/revisão/política no modo compartilhado.

Escritores BN, reset, sincronização/encerramento de vínculos, políticas e comandos administrativos conservam o protocolo exclusivo existente. O modo padrão continua exclusivo. Self aninhado reutiliza a conexão e o modo compartilhado, sem upgrade. Publicação conserva CAS, lease/attempt, fonte oficial e filtragem; não autoriza publicação por efeito do login. Não há DDL, novo grant, relaxamento de KDF/timeout ou retry automático de autenticação.

Testes de conexões PostgreSQL reais verificam progresso de outra conta durante login/publicação/reconciliação, segurança de reset/revogação, contadores e barreira de escritor. Espera por manutenção exclusiva legítima e falhas externas continuam possíveis; essa correção não promete disponibilidade absoluta. SHA, gates e publicação efetivos ficam na #782.

A ordem desses consumidores foi substituída em 22/12/2026 (BN-DEC-132): a conta não é de um ano, então entrada e saída usam o global compartilhado e a trava da conta, sem a do ano, e a leitura do aluno não pega trava.

## PA-DEC-007 — Parte 2 autorizada, execução sequencial e identidades preservadas

Em 13/09/2026 o responsável aprovou a fila #742/#743–#760 e solicitou execução autônoma, uma issue por vez, inclusive as identificadas como CHAT ONLINE. Preservar os marcadores **CODEX e CHAT ONLINE** dos títulos; eles mantêm a identidade do planejamento. O executor desta sessão realiza diretamente todas as entregas, sem agentes auxiliares. [PARALELO] continua registrando independência técnica, não concorrência operacional nesta execução.

Esta decisão substitui a parada após o planejamento e as ondas simultâneas da #742. Não altera escopo, contratos, dependências, testes, gates ou limites de dados. Atualizar AGORA/DEPOIS/CONCLUÍDA conforme a execução; uma única filha em AGORA por vez. Prosseguir autonomamente após cada entrega; interromper somente quando uma intervenção humana for imprescindível. Integração e deploy continuam condicionados ao AGENTS/BN-DEC-023, sem confirmação repetida por PR.

A #743 é a integradora documental da preparação; #744 reserva build/clientes e transfere ownership à #757. #758 valida qualidade, #759 encerra a checklist real PA-DEC-006 e #760 consolida operação. G-B permanece PARCIAL até as provas reais; a montagem das telas não exige antecipar o próprio aceite que elas viabilizam. Não há abertura geral, confirmação de nascimento fictício, reset acadêmico, autorização de novo plano ou distribuição de credenciais por consequência desta decisão.

Registro de autorização: [issue-mãe #742](https://github.com/mcpmieda/ecossistema-escola/issues/742), seção vigente, e mesma atualização nas 18 filhas.

### Composição técnica na #757

A autorização sequencial inclui montar as telas já entregues nos hosts existentes e registrar o módulo ADM sob capacidades herdadas. Exposição dos assets e da entrada visual não habilita acesso escolar. A #757 concentra a integração e reconciliação dos documentos; os ajustes nominais de escopo constam na issue antes de seus respectivos arquivos. Mantêm-se ausência de DDL e de novos grants, população desabilitada e aceite real reservado à #759. O contador nativo da mãe #742 acompanha filhas concluídas sem alterar suas identidades.

## PA-DEC-006 — Encerramento técnico da fila P1 e aceite com as telas

Em13/09/2026, o responsável aceitou executar as provas finais de navegador no encerramento da Parte2 ([aceite registrado](https://github.com/mcpmieda/ecossistema-escola/issues/715#issuecomment-5652363419)). Em seguida solicitou terminar todas as issues atuais antes de avançar. Restavam abertas somente #715 e #701.

Fica encerrado o escopo técnico/coordenação da fila P1 após esta entrega documental integrada, publicada e verificada. Esta decisão substitui a exigência histórica de manter #715/#701 abertas até G-B PASS. O encerramento das issues não aprova os testes adiados: G-B permanece parcial até o aceite integrado no fim da Parte2. Nenhuma issue P2 é criada nesta entrega.

A próxima fila deverá incorporar, antes da liberação aos alunos, a checklist obrigatória de TEST_MATRIX. Permanecem necessários API Portal com sessão Entra real, widget produtivo positivo/replay e fluxo real pelas telas, com credenciais legítimas, revogação/bloqueios e regressões dos consumidores acadêmicos. Nascimento2000/unconfirmed-test e calendários provisórios nunca são confirmação institucional. Não há abertura escolar por consequência desta decisão.

Acesso manual a healthz200/ok foi confirmado pelo responsável no Edge e navegador interno; controle automático do Edge apresentou ERR_BLOCKED_BY_CLIENT. Causa específica não identificada. A página inicial ainda retorna404 por ausência da interface P2. Não atribuir isso a falha de DNS ou a uma extensão específica sem prova.

## PA-DEC-005 — Execução contínua e integração I (13/09/2026)

O responsável autorizou executar autonomamente cada fase, uma por vez, até pedir parada; substitui as restrições de início manual/sem fila automática da PA-DEC-001 e H-06 abaixo. Autorização inclui tarefas CODEX/CHAT; executor atua diretamente, sem subagentes. Integração/deploy condicionados aos gates do AGENTS. #715 recebe ownership central de R/C por comentário5650811878; expectativa de teste de fundação ajustada por5650876121.

Marcadores [AGORA]/[DEPOIS] complementam PA-DEC-004. #702–#714 concluídas; #715 atual. Defaults escolares inicializados explicitamente e fechados, sem inferir calendário ou população. Dados reais/piloto dependem de coordenação privada, não de decisões técnicas inventadas.

Decisões técnicas provadas: scryptN32768/r8/p3, salt16/pepper32; birth-batch até1KDF/2itens novos por invocação, retomável. Parâmetros em [KDF_V1.md](KDF_V1.md) e operação em [OPERATIONS_V1.md](OPERATIONS_V1.md). Handoff H em issue714 comentário5650858559. Integração candidata liga serviços reais, mantém limite1000msCPU e não contrata plano. G-B ainda parcial.

A derivação do PIN foi substituída em 22/12/2026 (BN-DEC-132): ele é o ano de nascimento do cadastro do Smecel, lido na hora. O birth-batch já tinha saído na auditoria de 25/11/2026 (ENX-115).

## Decisões históricas da #702, observadas as substituições acima

## PA-DEC-001 — Precedência e escopo (12/09/2026)

Especificação v3.0 + Adendo01, com substituições explícitas registradas em MASTER_SPEC. #702 autorizada pelo responsável após planejamento #701; não iniciar #703+ automaticamente. Autoria aqui limita-se aos oito docs e contratos/tests PA. Nenhuma mudança de BN, app, schema, DNS, secret ou deploy manual. Merge sujeito ao AGENTS/verify no head esperado; workflow oficial existente pode publicar automaticamente o commit integrado, sem nova funcionalidade visível.

## PA-DEC-002 — Topologia com DNS externo

Pages Portal mínimo entrega HTTPS mesma origem e encaminha self ao Worker; ADM mantém service binding privado separado. GoDaddy mantém NS. É escolha técnica para preservar requisito dentro do DNS real, sem inventar domínio Worker compatível. Validação de binding/custo é T-01/T-02 em #705; enquanto ausente, implantação bloqueada, autoria independente segue. Usuário autorizou cadastrar endereço real no Edge quando disponível e encerrar browser depois. Não provisionado em #702.

## PA-DEC-003 — Defaults e limites técnicos

Defaults de produto são30d/12h,3 falhas,5 falhas/15 min. Janela15 min, desafio5 min, recibo24h, preview encerramento5 min, lote100/query100/body8KiB auth/64KiB ADM, nascimento1900…2026 são escolhas técnicas revisáveis por contrato versionado, com testes de limite. KDF algoritmo/parâmetros não inventados: seleção e benchmark #711/#714 são bloqueio técnico de ativação, nunca motivo para enfraquecer senha. Date fields RFC3339/fuso SãoPaulo/início inclusivo/fim exclusivo. Calendário/risk são overrides atômicos por campo de topo.

A prévia de encerramento e a faixa de nascimento foram substituídas em 22/12/2026 (BN-DEC-132): não há encerramento de vínculo nem nascimento digitado. O fuso é America/Bahia desde 14/11/2026 (#1426).

## PA-DEC-004 — Paralelismo visível no título

Pedido do responsável: título explicita SEQUENCIAL/PARALELO e CODEX/CHAT ONLINE. PARALELO é elegibilidade após gate, não licença para ignorar dependência. Primeira onda após #703/G-C: #704 autoria e #705 preparação. Nenhum agente auxiliar iniciado; executor atua diretamente. Estratégia/testes #714 podem ser preparados cedo, mas integração/carga é janela sequencial.

## H/T reconciliados

| Item | Estado | Próxima prova/owner |
|---|---|---|
| H-01 identidade | Resolvido Adendo: BN/2026, sem hash externo | #703 contrato, #707 transações |
| H-02 resultado final | Produto resolvido: toggle/data/oficial e EM CURSO | #703 autoridade, #708/#710/#712 |
| H-03 risco | Defaults e fluxo aceitos; parâmetros técnicos delimitados | #711/#714 KDF/abuso reais |
| H-04 orçamento | B limitada sem novo custo | #705 prova billing/cotas inacessíveis |
| H-05 backup | Pós-entrega, não bloqueiaP1 | #714 integridade/chaves/recovery técnico |
| H-06 autorização | #702 atual; B para futura execução limitada | cada issue explicitamente iniciada; sem fila automática |
| H-07 calendário | Fonte ADM editável resolvida | responsável preenche valores reais, #708API |
| H-08 situações | Mapa Adendo resolvido | #703/#707 validam fonte e locks |
| H-09 anos | Somente2026 resolvido | expansão foraP1 |
| H-10 piloto | 6A teste privado; abertura geral posterior | #715 coordenação privada; G-P posterior |
| T-01 | Parcial: conta/recursos confirmados; billing/DNS Portal pendentes | #705 |
| T-02 | Contratado, sem smoke RPC/TLS real | #705/#713/#715 |
| T-03 | Interfaces prontas, KDF/driver/carga não provados | #705/#711/#714 |
| T-04 | Capabilities inspecionadas; SSO real pendente | #713/#715 |
| T-05 | DTO PA proposto, autoridade BN aguarda #703 | #703/#710 |
| T-06 | Recovery técnico obrigatório, gerenciado adiado | #714 |
| T-07 | HeroUI existente; Pro/leitor/câmera são P2 quando aplicável | fora execução #702 |
| T-08 | Ports definidos; revisionamento/flushV11 não implementados | #703/#707/#712 |
| T-09 | Legado D1 fora Portal | não remover em P1 |

H-01 e H-09 foram substituídos em 22/12/2026 (BN-DEC-132): a conta é da pessoa e o Portal atende cada ano letivo, de 2026 em diante.

Nenhum item técnico é pergunta institucional automaticamente reaberta. G-C não pode ser PASS sem #703; G-B não é alegado por schemas/fixtures. Todas decisões D-001…097 estão rastreadas no MASTER_SPEC, inclusive visuais mantidas para futuro.

## Situação anual oficial no Portal (22/09/2026)

O DTO estudantil passa a repassar, sem regra nova, a situação anual que o BN já calcula (`resolveSimplifiedAnnualOutcomeV1`) ou a decisão formal do Conselho, com a redação institucional: EM RECUPERAÇÃO, APROVADO DIRETO, APROVADO PELA RECUPERAÇÃO, APROVADO (especial), APROVADO/REPROVADO PELO CONSELHO, REPROVADO APÓS RECUPERAÇÃO, REPROVADO POR NÃO COMPARECIMENTO, REPROVADO (R/R), REPROVADO POR FALTA e aguardando Conselho. Por componente, repassa a classificação oficial (inclusive recuperação pendente). Os campos `profile.annualSituation` e `subjects[].annualSituation` são opcionais; `result`/`officialOutcome` continuam como resumo para consumidores existentes. ASSISTIDO nunca recebe situação.

Divulgação: substituída em 08/12/2026 (seção "Resultado anual em duas etapas").

A redação "Reprovado por frequência" foi alinhada ao termo oficial do Conselho: "Reprovado por falta".
## Login estável no Portal (22/09/2026, pedido do responsável)

Sintoma em produção: o aluno entrava e, cerca de um minuto depois ou ao voltar ao aplicativo, via "Não foi possível carregar seus dados", registrado como "Navegador: falha de leitura". Causa: a licença de segurança de 60 segundos vencia sem renovação quando o canal WebSocket não conectava ou quando o sistema suspendia a aba, e o cliente apagava a tela.

Regra vigente: no vencimento da licença, o cliente verifica apenas `/session` (nunca `/me`). Incerteza de rede mantém o conteúdo e repete a verificação a cada 15 segundos. Somente revogação confirmada pelo servidor (401/403) ou vencimento da sessão retira o conteúdo, e o aluno volta direto ao login, sem mensagem de erro. Ao retornar do histórico, o conteúdo continua descartado no `pagehide` e é recarregado após nova verificação, sem botão manual. Notas novas durante o uso continuam exigindo atualização manual.

Também nesta entrega: o edge do Portal passa a servir `.webp` (logo e arte da capa retornavam 404) e a barra de disciplinas rola até a disciplina escolhida.

## Resultado anual em duas etapas (08/12/2026, decisão do responsável)

Substitui a regra de divulgação de 22/09/2026, que mostrava só EM RECUPERAÇÃO junto com o T3, sem controle no ADM. Pedido do responsável: "ser possível ver o resultado final junto com a liberação do terceiro trimestre, mas com opção simples, fácil e prática de desligar"; "todo o resultado"; "uma chave para liberar resultados após recuperação, para ligar quando houver a votação do conselho. antes disso ele só vê seu resultado. se o aluno for reprovado mas tiver direito a recuperação, ele não aparece reprovado e sim em recuperação".

- **Antes da recuperação** (`calendar.finalWithT3`, chave "Junto com o 3º trimestre" no Resultado anual da aba Notas, por escola, turno, turma ou aluno; **desligada por padrão**, ligada só onde o Centro ligar, decisão do responsável no mesmo dia: desligada para toda a escola e ligada só para um aluno): com o T3 visível, o aluno vê o resultado como está antes das recuperações: APROVADO DIRETO, EM RECUPERAÇÃO (no cartão: "Em recuperação final") ou APROVADO (especial).
- Ao lado das disciplinas, o único chip é "Em recuperação" (pedidos do responsável no mesmo dia). Aprovada direto, a disciplina não tem chip; depois da liberação, o chip sai, tenha o aluno passado ou não na recuperação. Assim, para o aluno aprovado direto, o que aparece com o T3 já é o resultado inteiro, inclusive o cartão do resultado (`approvedEarlyV1`; o selo "Aprovado" do cabeçalho saiu em 18/12/2026). Depois da liberação, a disciplina perdida (abaixo do mínimo após a recuperação, não comparecimento ou R/R) leva o chip "Não aprovado" (decisão do responsável no mesmo dia; com o aluno aprovado pelo Conselho, "Aprovado pelo Conselho" desde 18/12/2026); a aprovada, direto ou pela recuperação, não leva chip.
- **Depois da recuperação** (a agenda "Mostrar o resultado anual" que já existia, com a mesma autoridade de `officialOutcome`): o resultado das recuperações e do Conselho.
- Até essa liberação, toda situação vinda das recuperações ou do Conselho (aprovado ou reprovado após a recuperação, não comparecimento, R/R, decisões do Conselho) aparece como EM RECUPERAÇÃO, e a disciplina como em recuperação: o aluno nunca lê "reprovado" enquanto o ano ainda pode mudar.
- Uma regra, um lugar: `earlyAnnualSituationV1`/`earlySubjectSituationV1` em `server/student-portal/policies/calendar-v1.ts`, usadas pela publicação (`scoped-self-v2.ts`) e pelo filtro de visibilidade. Sem migration: a chave fica no calendário da política, ao lado de `finalAgenda`.
- **Aba "Nota final" no Boletim** (mesmo dia; chamada "Ano" na primeira versão): o total do ano de cada disciplina, para o pai ver em um lugar só (`annualTotal`, regra em `annualTotalV1`). Aparece junto com o resultado antes da recuperação (os três trimestres somados, como o Banco soma) e, depois da liberação, mostra o U oficial da planilha. Vermelho abaixo do mínimo pela classificação do próprio Banco, sem conta nova na tela. O responsável perguntou se valia abrir exceção para a tela somar; a recomendação foi não, porque o total depois da recuperação depende de quais trimestres ela substitui e de N/C e R/R, e o número oficial é o U.
- **R/R antes da liberação** (mesmo dia): quem tem R/R lançado continua vendo "Em recuperação final" até a liberação depois da recuperação; na prática não faz as provas, e a escola avisa a família diretamente. O "Reprovado" aparece no resultado final.
- **Aprovado pelo Conselho** (mesmo dia, conferido a pedido do responsável): antes da liberação depois da recuperação, só o aprovado direto (ou especial) vê "Aprovado"; quem o Conselho aprovou continua vendo "Em recuperação final", sem o selo "Aprovado", até a liberação (teste em `tests/student-portal/policies/calendar-v1.test.ts`).


## Boletim do Portal até a Nota final (10/12/2026, decisão do responsável)

- A exibição das recuperações saiu do Portal para ser refeita do zero: sem a aba "Recuperação", sem os cartões REC dentro da disciplina e sem os textos de N/C, R/R e nota pendente (marcas que só as recuperações trazem). O payload continua com os períodos REC, e a liberação no Centro e os avisos do Portal não mudam; a nova exibição vai usá-los.
- Nas abas de trimestre, o chip "Em recuperação final" aparece só na disciplina cujo trimestre ficou abaixo do mínimo; na Nota final e no cabeçalho da disciplina continua como antes.
- Uma frase sob o resultado, uma por forma de aprovação: "Conquista merecida. Parabéns!" (aprovado direto e APROVADO especial), "Conseguiu! Que no próximo ano você supere seus desafios e seja aprovado sem recuperações." (pela recuperação) e "Ganhou um voto de confiança. Faça valer daqui pra frente!" (pelo Conselho). Reprovações e EM RECUPERAÇÃO não têm frase.

## Nota final da disciplina: a estrada do ano (10/12/2026, decisão do responsável)

- Na aba "Nota final" do Boletim, tocar numa disciplina abre uma tela única com o ano dela, sem as abas dos trimestres; a visão dos trimestres continua igual. A aba "Nota final" do Boletim fica em azul.
- Aluno em recuperação (`in-recovery`) não vê essa tela: na aba Nota final as disciplinas não abrem nada e ficam sem seta.
- A tela é a própria página, não um cartão sobre ela (10/12, pedido do responsável): o céu da capa sobe até o topo da folha, atrás do menu das disciplinas (com nuvens e, à noite, estrelas), e o desenho vai de borda a borda da folha; o meio da página tem a cor clara do terreno, e o campo da chegada desce até o pé da página, sob o menu. A folha do Portal passou a recortar o que passa das suas bordas (antes o palco das páginas recortava pelos lados), sem mudar o deslizar entre as páginas. Em telas largas a capa e a chegada param de crescer em altura (22rem e 12rem) e mostram mais paisagem para os lados; no celular o desenho é o mesmo.
- A tela é uma ilustração em estilo de cartaz de parque nacional, desenhada por código a partir das notas (nada de arquivos ou dependências de fora; o Rough.js e os pacotes CC0 do OpenGameArt foram pesquisados e descartados):
  - capa: cordilheiras em camadas; a da frente é o ano, com um pico por trimestre na altura da sua porcentagem e a bandeira no último pico quando aprovado (a linha do mínimo saiu da capa em 10/12, a pedido do responsável; o mínimo fica no medidor de cada trimestre e na barra do ano); amanhecer (sol, nuvens, pássaros) para disciplina aprovada, noite (lua, estrelas) nas demais, azul sem situação e vinho quando não aprovada;
  - a estrada sai da capa, sobe em curvas e atravessa a passagem entre as duas primeiras montanhas; na página ela desce pela esquerda e se pinta em proporção à rolagem, num movimento só, do momento em que entra na tela até o fim da página (medido pela altura de layout, que a barra de endereço do celular não muda), com uma placa por parada;
  - a nota do ano aparece pronta, sem contagem (a contagem fazia a faixa tremer ao abrir);
  - paradas: um cartão por trimestre (nota, faixa, medidor com o mínimo, variação desde o anterior, colunas das atividades — tocar lê nome, nota e faixa —, selos e a frase do fechamento), a recuperação final quando houve, "Somando o ano" (barra por trimestre com o mínimo) e a chegada: cume com bandeira para aprovado, acampamento nas demais.
- Toda situação vem do Banco (`annualSituation`, `meetsMinimum`); a tela não calcula resultado. "Recuperou X pontos" é só a diferença entre o total oficial e a soma dos trimestres; as notas REC aparecem como definido em "Notas de recuperação no Boletim e na Nota final" (18/12/2026).

## Cartão de aprovado: amanhecer no cume (10/12/2026, decisão do responsável)

- No Boletim, o cartão do resultado final aprovado é uma ilustração no estilo da Nota final da disciplina (escolhida entre quatro esboços: amanhecer, medalha, fogos e diploma): céu de amanhecer com raios, sol nascendo atrás do cume, serras em camadas com picos nevados e pinheiros, e a trilha até a bandeira. O texto do cartão não muda.
- Ao abrir, o sol sobe, as serras assentam, a trilha se desenha e a bandeira sobe, uma vez. Depois só a bandeira tremula, os pássaros cruzam o céu e os raios giram devagar (uma volta a cada dois minutos). Com "reduzir movimento" fica tudo parado.
- O cume mostra como o ano foi vencido: direto e especial com uma bandeira; pela recuperação, trilha mais íngreme e o alpinista ao lado da bandeira; pelo Conselho, três bandeiras. Os cartões de recuperação e de reprovado continuam como estavam.

## Aprovado no Conselho anterior e acima do limite (11/12/2026, BN-DEC-070; 16/12/2026, BN-DEC-099/100)

- O aprovado no Conselho anterior que perde uma disciplina é "Reprovado após recuperação", sem situação própria (`failed-previous-council` saiu em 16/12/2026). Como os outros resultados que vêm da recuperação, aparece "Em recuperação final" até a divulgação do resultado final. Com recuperação por lançar e nenhuma disciplina perdida ele vai a voto, e a decisão do Conselho conta como a dos demais até a nota chegar.
- A marcação chega pela publicação (`previous_council`, `0048`); edição publicada antes dela fica com a regra desligada.
- Toda reprovação calculada (regimento, N/C, acima do limite, Conselho anterior) tem o resultado liberado depois da divulgação, quando a planilha já traz os totais, sem exigir que eles coincidam com o cálculo.
- Aluno assistido não tem etiqueta de situação no cabeçalho (PR #1656, pedido do responsável de 11/12/2026). Desde 18/12/2026 nenhum aluno tem: o resultado fica só no cartão do Boletim.


## Nota final da disciplina: troca fluida entre disciplinas (12/12/2026, pedido do responsável)

Pedido: a troca de disciplina na Nota final estava pesada e com travas, a barra de disciplinas não deslizava como na vista dos trimestres e o desenho mostrava bordas brancas ao sair ou em movimento. Nada muda no que a página mostra; muda como ela se move.

- **Recorte na folha, não no palco.** O ano é desenhado até as bordas da folha, e a folha já corta o que passa delas. O palco das disciplinas (`.pa-year-stage`) agora vai até essas bordas e a troca Boletim ⇄ Disciplina não corta mais no palco: nenhuma faixa branca aparece enquanto a página se move. A capa perdeu os cantos próprios (os da folha valem para as duas páginas que se cruzam, sem o entalhe entre elas). A medição do alcance é uma só, no palco (`useYearReachV1`), e não uma por página.
- **Vizinhas sempre ao lado, sem refazer nada.** Cada ano tem um invólucro fixo (`.pa-year-page`, com `data-place`); entrar na tela muda só o lugar dele. Antes, a página "ao lado" e a página "na tela" tinham `display` diferentes, e o navegador desmontava e remontava as duas a cada troca. O que só o invólucro decide pode depender do lugar; o que fica dentro dele não (uma regra para "tudo dentro" recalcula a página inteira).
- **Toque na barra troca na hora e então desliza** (18/12/2026, pedido do responsável: "a transição aqui está atrasada [...] no dos trimestres está fluido"). Na Nota final, tocar numa disciplina não copia a página: a disciplina escolhida entra na tela no toque (título, aba e página juntos, como no toque entre trimestres) e desliza do lado dela, enquanto a deixada fica desenhada ao lado até sair (`glide`, `useSwipeWindowV1` com o item mantido). Antes a página deslizava primeiro e a troca só acontecia na chegada: o título e a aba mudavam ~300 ms depois do toque e a página travava ao chegar. Enquanto a deixada desliza, nenhuma vizinha nova é desenhada; elas entram depois, em segundo plano. A pílula da barra passa por baixo dos nomes das outras disciplinas. O arrasto com o dedo continua trocando ao chegar.
- **Abrir desenha uma página, não três.** As vizinhas entram depois que a disciplina chegou, em segundo plano.
- **Nada trabalha sem ser visto.** As animações sem fim do ano (estrelas, pássaros, bandeira, brilho do selo) não correm nas páginas ao lado; o brilho do selo deixou de pintar um halo a cada quadro; as páginas do menu fora da tela (Horário, Frequência) ficam de fato paradas (`animation-play-state` com prioridade sobre qualquer regra que as iniciava).
- **Acessibilidade das vizinhas** sem `inert` (que recalcula a página inteira a cada troca): elas saem da leitura de tela (`aria-hidden`) e as colunas de atividades saem da ordem do teclado (`YearPageLiveV1`). Uma peça nova que receba foco dentro do ano precisa seguir a mesma regra.
- **Medido** na versão de produção, com o processador 4 vezes mais lento (celular médio): página parada, de 78% para 12% do processador; arrasto, de travas de até 217 ms para nenhuma; pouso do arrasto, de 400 ms para 150 ms; toque na disciplina vizinha, de 467 ms para 150 ms; abrir a Nota final, de 1.016 ms para 580 ms; voltar ao Boletim, de 827 ms para 407 ms.
- **Medido em 18/12/2026** (troca no toque), Edge sem janela, versão de produção, processador 4 vezes mais lento: antes, o deslize começava ~145 ms depois do toque e, ao chegar, a página travava ~260 ms com a troca; agora a troca leva ~310 ms no toque (no toque entre trimestres, ~244 ms) e o deslize corre sem trava até o fim. A disciplina distante, que precisa ser desenhada na hora, continua mais cara no toque, como já era antes do deslize.

## `PROJECT_STATE.yaml` do Portal aposentado (13/12/2026, pedido do responsável)

O arquivo `docs/student-portal/PROJECT_STATE.yaml` sai da árvore, junto com o do Banco (BN-DEC-071). Nenhum código ou teste o lia e ele estava parado desde 01/10/2026. O estado do Portal passa a ser a `main`, o workflow oficial de deploy, [PRODUCTION_READINESS](PRODUCTION_READINESS.md) e a issue/PR de cada entrega.

## Notas de recuperação no Boletim e na Nota final (18/12/2026, decisão do responsável)

A nova exibição das recuperações (pendente desde 10/12/2026). Elas chegam ao aluno só com "Depois da recuperação" (BN-DEC-088); antes disso nada muda.

- **Na aba Nota final do Boletim**, logo depois do nome da disciplina, um chip pequeno por prova de recuperação feita: o trimestre e a nota ("1º 21,0"), azul quando atinge o mínimo e vermelho abaixo dele; N/C e R/R no lugar da nota, em vermelho; "—" enquanto a nota não foi lançada. Pedido do responsável: "chips menores em frente o nome da disciplina".
- **Na Nota final da disciplina**, a parada "Recuperação final" mostra uma linha por trimestre recuperado, "Prova de recuperação do 1º trimestre": a nota da prova no mesmo medidor dos trimestres, ao lado da nota que o trimestre tinha ("nota do trimestre: 12,0"), e "Não compareceu", "R/R" ou "Aguardando nota" quando não há nota. "Somando o ano" mostra em cada trimestre a nota que valeu, a da prova de recuperação onde houve ("1º tri (recuperação)" na legenda), em vez das notas antigas mais um bloco "Recuperação" com a diferença, que confundia (pedido do responsável: "isso aqui ficou confuso"). Com recuperação, a nota "Melhor: Xº trimestre" sai de baixo da soma, porque falava das notas antigas (pedido do responsável no mesmo dia). Embaixo continua o resultado ("Recuperou X pontos", "Não alcançou o mínimo", "Não compareceu à prova"). A parada aparece sempre que o servidor manda uma recuperação, inclusive para o reprovado pelo regimento e para a nota ainda por lançar.
- As abas dos trimestres não mudam: a nota do trimestre continua a que fechou. A tela não calcula nada: a nota, o mínimo e o total do ano vêm do Banco.

## Resultado só no cartão e disciplina aprovada pelo Conselho (18/12/2026, pedido do responsável)

Pedido: "queria uma forma de os pais não ficarem confusos porque aqui tá não aprovado mas lá mostra aprovado pelo conselho"; e, sobre o selo "Aprovado" do cabeçalho, "não é necessário na liberação do resultado. Pode remover para todos".

- O cabeçalho do Portal (nome, turma e selos Brilhante) não mostra mais o resultado do ano (Aprovado, Reprovado, Reprovado por falta), para nenhum aluno: o resultado fica no cartão do Boletim.
- Com o aluno aprovado pelo Conselho, a disciplina que ele perdeu (`not-approved`) aparece como "Aprovado pelo Conselho" (chip verde) no lugar de "Não aprovado", na lista do Boletim, no cabeçalho da disciplina e no título da Nota final da disciplina, que mantém "Faltaram X pontos para o mínimo de 60". As notas continuam como o Banco manda: a nota abaixo do mínimo segue vermelha.

## Resultado final para quem não tem U na planilha (18/12/2026, varredura pedida pelo responsável)

Encontrado ao conferir o Portal contra o banco ("procure por todo portal [...] algo que ainda faltaria para aparecer a algum aluno"): o servidor só liberava o resultado depois da recuperação quando todas as disciplinas do aluno tinham o U da planilha, mas o U é o total pós-REC da guia REC (SOURCE_CONTRACT) e só existe onde houve recuperação com nota. Em 18/12/2026 eram 8.034 linhas com os três trimestres e sem U, 246 com U, 32 com N/C e 14 com R/R, todas sem U; dos 776 alunos com fechamento, 114 tinham algum U. Com a chave "Depois da recuperação" ligada, praticamente nenhum aluno (só os especiais) veria o resultado final.

- O total do ano que a planilha traz (`academic-reader-v1`): o U, depois de uma recuperação com nota; os três trimestres somados, para a disciplina sem recuperação (a guia REC não a lista); nenhum, depois de um N/C ou R/R.
- A liberação do aluno pede os três trimestres em todas as disciplinas; a aprovação pede ainda que o total de cada disciplina bata com o motor, como antes. A reprovação calculada e a decisão do Conselho não dependem de total.
- O resultado de cada disciplina segue a mesma regra: total que bate com o motor, ou, numa reprovação que não tem total (N/C, regimento), os três trimestres na planilha.
- Na tela, a disciplina sem total mas com recuperação (N/C, R/R ou nota por lançar) abre a Nota final da disciplina e mantém a aba Nota final; a recuperação ainda sem nota tem o título "Em recuperação final"; com o aluno aprovado pelo Conselho, ela também aparece como "Aprovado pelo Conselho".
- Nenhuma regra acadêmica mudou: o motor do Banco segue decidindo cada situação; mudou só o que o Portal espera da planilha para liberar.

## Auditoria só com eventos (24/12/2026, decisão do responsável)

A aba "Notas publicadas" saiu da Auditoria do Painel do Aluno: a página é só de eventos. A situação de cada trimestre, quantos alunos têm as notas, o que eles veem agora e as diferenças da turma ficam em Políticas › Notas, também para quem só consulta.

**No mesmo dia**, a Auditoria passou a dizer mais (sugestões aprovadas pelo responsável):

- Cada publicação guarda o trimestre, e cada mudança em Políticas guarda quais opções mudaram e, nas de ligar e desligar, como ficaram; "Voltou ao padrão" quando a opção deixou de ter valor próprio. Fica em `audit_event.detail_json`, sem migration. Os eventos de antes não dizem.
- A turma mostra também o que foi decidido para a escola toda e para o turno dela. O que é de um aluno só continua na turma dele.
- "Datas" pede só o dia: "Desde" e "Até" valem o dia inteiro.
- O detalhe novo só vai à página que o pede (`includeChanges`): uma aberta antes da publicação recusaria o campo.

## Portal fechado sem frase (26/12/2026, decisão do responsável)

O cartão "Portal fechado no momento" perde a frase embaixo do título. Com uma abertura do Portal ou uma liberação de notas agendada, mostra o relógio de contagem que já existia; sem agendamento, só o título. O estilo do cartão passou para a folha de entrada: ficava com o da entrada por senha, que só é lido quando alguém pode entrar, e quem abria o Portal já fechado via o título miúdo e uma moldura a mais.

## Políticas começa sempre em "Toda a escola" (26/12/2026, decisão do responsável)

Pedido: "não criar persistência quando sair e voltar a página, isso porque um colaborador pode esquecer e outro vir e fazer para uma turma o que poderia ser pra escola inteira"; "avisos de confirmação não funcionam porque eles não leem".

- A turma ou o turno escolhido em Políticas é só de Políticas e não fica guardado: sair da área, recarregar ou voltar pelo botão do navegador começa em "Toda a escola". A turma escolhida em Alunos ou na Auditoria não vai mais para Políticas; nessas áreas ela continua guardada, como antes.
- Cinco minutos sem ninguém mexer na página também voltam para "Toda a escola", a não ser que haja uma edição por salvar.
- Com turma ou turno, as opções ficam numa moldura laranja, com "Só a turma 6A" sempre à vista. Para voltar à escola, só o painel ao lado: um segundo botão na faixa confundia. Nenhuma confirmação nova.
