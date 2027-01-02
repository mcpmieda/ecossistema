# Aprendizados

O que já se aprendeu trabalhando neste repositório, para ninguém descobrir de novo. Toda IA lê este arquivo junto com o [`AGENTS.md`](../AGENTS.md), antes de começar.

**Como acrescentar:** achou um caminho mais rápido, uma armadilha ou uma preferência do responsável? Escreva aqui, na mesma PR, em uma ou duas linhas: o que é, por que importa e o que fazer. Junte ao item que já existe, em vez de repetir; apague o que deixou de valer. Nada de nome, nota, arquivo ou endereço de pessoa: o repositório é público. Regra de uma área vai no guia dela, e decisão do responsável, em [`DECISIONS.md`](gradebook/DECISIONS.md).

## Com o responsável

- **Responda em português do Brasil, curto e simples.** Ele acompanha pelo celular, não lê inglês e não quer textos longos.
- **Decisão que é mesmo dele vai pela caixa de pergunta,** que aparece na notificação do celular; em texto, ele não vê. Uma pergunta curta, com a sua sugestão em primeiro. O resto, decida e conte.
- **Caixa de pergunta trava a conversa que a abre.** Só o líder a usa, com ele por perto, e mostra antes o print ou o vídeo de que a pergunta fala; as outras mandam tudo ao líder e seguem trabalhando.
- **Ele está dormindo ou saiu?** Não abra a caixa. O que se desfaz fácil: escolha e conte depois. O que não se desfaz ou é proteção: só essa parte espera.
- **Mostre o resultado em tela,** em imagem ou vídeo, quando a mudança é visual. Não mande imagem de cada passo.
- **Diga o que não foi conferido.** "Publicado" e "validado com uso de verdade" são coisas diferentes.
- **Nos testes dele, um print vale como relato completo:** leia tudo o que aparece nele, inclusive o que ele não comentou.

## Conversas em paralelo

- **Dois nunca no mesmo arquivo.** A líder entrega a cada uma a lista do que é dela e do que não pode tocar; arquivo disputado passa de mão por mensagem.
- **Integra uma PR por vez, ou um lote.** A `main` avançou? A próxima traz a `main` e roda a bateria de novo. Três PRs verdes que não se cruzam (`git merge-tree`) vão juntas num ramo só: uma bateria no lugar de três. A de maior espera não pode ficar sempre para trás: segure a `main` para ela.
- **Junte o topo da PR que está na sua frente** antes da bateria final: a árvore testada já é a da `main` de depois, e ninguém repete nada.
- **Nuvem:** a conversa aberta pela líder não consegue se mudar sozinha, e, com o responsável no celular, a líder não consegue abrir uma lá. Ele abre, com "Você é a conversa N. Leia a PR X e faça o que está nela". Comentário na PR chega à conversa da nuvem sozinho, em segundos; recado direto cai.
- **Conversa que já conhece o assunto vem antes de uma nova.**
- **O computador tem dois núcleos.** Coisa pesada, uma por vez entre todas; bateria inteira, só no GitHub. Feche a prévia que não usa.
- **Pasta de trabalho separada não precisa de `npm ci`:** ligue `node_modules` à da pasta principal e, no fim, desfaça só a ligação.
- **Revisor independente acha o que o autor não vê.** No motor do Word, com 35 testes verdes, ele reproduziu 12 defeitos em 12 minutos, montando documentos para quebrar o código. Entregue o código e o que procurar, sem a sua conclusão. Peça o passo a passo de cada achado e confirme no código antes de mexer.
- **Conferir no site gasta o limite das outras conversas:** a mesma conta tem 120 gravações por minuto, somando todas as abas. Muitos pedidos em seguida (ouvir todas as vozes, rodar um roteiro) fazem o site responder 429 a quem estiver gravando em outra conversa.

## Testes, CI e publicação

- **Tipos: `npm run typecheck`.** `npx tsc --noEmit -p .` e `-p tsconfig.app.json` saem limpos mesmo com erro. Antes da bateria final, refaça do zero (`npx tsc -b tsconfig.server.json --force`): o que ele guarda de uma vez para a outra já deixou passar um erro que só o CI viu.
- **Sonar com zero apontamento antes de a análise terminar não prova nada.** Espere "SonarCloud Code Analysis" aparecer como aprovado.
- **Teste que não fecha o banco de mentira** come vários GB: feche no `afterEach`.
- **Teste que depende do dia: prove com `scripts/ci/clock-ahead.sh <dias>`,** e não lendo o código. Um conserto revisado e com CI verde continuou falhando em 01/01/2028, porque ninguém o rodou naquela data.
- **`live-talk.test.tsx`, "is never deaf after it", falha às vezes no CI** sem defeito: o relógio dele anda junto com o de verdade. Confirme que passa aqui e rode de novo só o que falhou (`gh run rerun --failed`).
- **`HomePortal` está no limite de complexidade do Sonar:** estado novo entra numa função `use…`, no arquivo do assunto, e não direto em `portal.tsx`.
- **Agendamento do GitHub atrasa até 7 horas.** Não conte com a hora, só com o dia.
- **`student-photo-codec-provenance-mismatch` no CI** é outra PR que entrou na `main` no mesmo minuto, não defeito: traga a `main` e envie de novo.
- **Papel do PostgreSQL é do servidor inteiro, não do banco:** nas suítes do Portal, ele nasce em `tests/student-portal/admin/server-roles-v1.ts`, e não em cada teste.
- **Medir tempo na prévia: alterne as versões** (antes, depois, antes, depois), cada uma numa porta. A mesma versão deu 130 e 430 ms em minutos diferentes, só por causa da máquina.
- **A prévia engana:** nomes curtos, turmas pequenas, banco rápido. Antes de dar uma tela por pronta, use nome comprido, sete avaliações, 33 alunos, três com o mesmo nome e semana sem aula.
- **Medir o que se redesenha à toa:** antes de o React carregar, ponha na página um `__REACT_DEVTOOLS_GLOBAL_HOOK__` de mentira e, em cada `onCommitFiberRoot`, conte os componentes com `flags & 1`. O nome de quem redesenhou e o de quem o contém apontam a causa. Conte também na versão de produção (`vite build` com `professores-preview.html` de entrada): a contagem é a mesma, e o tempo é o que a pessoa sente. `tests/teachers/redraws.test.tsx` segura o resultado. Espere uns 6 segundos depois de abrir a página: a escola em 3D se prepara na primeira pausa, e o segundo que ela leva cai na conta do primeiro gesto. Nota digitada na medição fica no banco da prévia: reinicie antes de comparar telas.
- **Gravar um gesto liso na prévia:** `Animation.setPlaybackRate` a 1/6, o dedo seis vezes mais devagar, com o `timestamp` no tempo de verdade, e o vídeo acelerado depois. Duas páginas no mesmo navegador não recebem toque ao mesmo tempo: um navegador para cada.
- **Ver um `.docx` como página, na nuvem:** o LibreOffice já está lá (`soffice --headless --convert-to pdf`, e depois `pdftoppm -png`). Mostra figura órfã, coluna sobrando e quebra perdida, que o teste do texto não vê. Na prévia, trocar por ele o desenho inventado (`drawn`, em `adm-preview-cloud-v1.ts`, sem enviar) mostra o pedido inteiro, da fala à folha. Não substitui o Word.
- **Confira no site depois de publicar,** no ano de teste, no computador e com a largura de um celular.
- **Resposta que chega por partes continua depois que a função devolveu:** ali o banco já fechou, e quem fecha a página mata o trabalho. O que vem depois (registrar o gasto) vai em `waitUntil`, com um banco só dele (`later`, em `functions/[[path]].ts`).
- **O `outboundService` do Miniflare não repassa o corte de uma ligação.** Para provar que um pedido para de verdade, ponha um servidor HTTP no lugar do serviço de fora.

## Celular

- **O Chrome do Android apaga o que é da aba** (`sessionStorage`) sempre que o navegador reabre, e o sistema o fecha sozinho para liberar memória. O que precisa ficar vai no aparelho (`localStorage`), na conta ou no endereço.
- **O Android não liga dois reconhecimentos de voz seguidos:** enquanto fecha o primeiro, diz que o microfone está ocupado. Espere e tente de novo antes de desistir.
- **O Android manda a frase inteira de novo quando ela acaba,** mais de um segundo depois da última palavra: texto igual não é voz nova. Para achar isso, um vídeo da tela com som diz em que instante cada coisa aconteceu.
- **iPhone:** confira em que versão do Safari cada função nova existe. `AbortSignal.any` só há a partir do iOS 17.4, e `(?<=` em expressão regular, do 16.4: antes disso, a página inteira deixa de abrir. No Portal do Professor, quem conta isso é a porta: nada do que ela traz pode ter `(?<=` (`old-phone.test.ts`).
- **Campo com letra menor que 16 px** faz o iPhone dar zoom sozinho. A conta é 16 dividido pela letra: numa página que abre em 90%, a letra precisa de 17,8 px. E `max-width` não pega o celular deitado: use `pointer: coarse`.
- **Página instalada no iPhone é outro navegador:** tem a própria entrada, não mostra atalhos no ícone e, até onde o WebKit registra (defeito 225298), não tem o reconhecimento de voz do Safari. A gravação (`getUserMedia`) existe. O `apple-touch-icon` vence os ícones do manifesto.
- **O que atravessa a entrada da Microsoft vai em `localStorage`, com hora para vencer.** O endereço perde o `#`, e o Android pode apagar o `sessionStorage` enquanto a pessoa aprova no Authenticator.
- **Atalho de aplicativo no Android:** só os três primeiros aparecem, e o ícone tem de ser PNG.
- **O iPhone só solta a voz do navegador com uma fala começada dentro de um toque.** Uma fala vazia no primeiro toque basta, e não faz som.
- **Cada tela desenhada (`canvas`) fica na memória até alguém a esvaziar** (`width = 0`), mesmo fora da página, e o iPhone tem pouca: desenhe só o que está perto da vista. `rootMargin` só vale para o que rola dentro da página se ele for o `root`.
- **Ver a tela num WebKit, na nuvem,** sem iPhone: `gir1.2-webkit2-4.1` e `python3-gi`, do Ubuntu, numa janela do `xvfb`. Mostra o desenho do Safari e mede; toque, voz e zoom, só o aparelho.
- **Página que abre abaixo de 100% responde 0,3 s mais tarde no Chrome do Android,** que espera um segundo toque para dar zoom. `touch-action: manipulation` na raiz tira a espera. Atraso sempre igual, em qualquer lugar da tela, é isto, e não a lentidão do código.
- **Trocar de aluno na Sala redesenha a sala inteira atrás.** Solte a animação antes (`animate`) e mude o estado com `startTransition`: o dedo não espera a página.
- **Algo pisca ou fica branco quando o dedo começa a andar:** pode ser memória de vídeo, e não o código do gesto. Cada `will-change`, animação em curso e botão da biblioteca (que já vem com `will-change`) vira uma camada, e o que está por cima vira outra. Animação só com `from` termina com `backwards`: com `both`, a camada fica para sempre. Para ver aqui, abra o Chromium com `--force-gpu-mem-available-mb=128` e `--force-device-scale-factor=2.625`, e grave os quadros com a página parada há alguns segundos: gravar também força uma repintura, e engana.
- **Animação que não acaba só mexe em `transform` e `opacity`.** Sombra, cor e traço de SVG são pintados de novo a cada quadro, com a tela parada: um pontinho com sombra pulsando repintava a Sala inteira 60 vezes por segundo. Um círculo que cresce e some faz o mesmo desenho sem pintar nada.
- **Gaveta da biblioteca:** ela segue qualquer dedo que desça, e não larga quando o navegador toma o gesto. O que rola dentro dela leva `data-slot="drawer-body"`.
- **Algo que tem de ser tocado por cima de uma janela da biblioteca** (o robô sobre o cartão) leva `data-react-aria-top-layer`: sem isso, ela o deixa `inert`, e o toque nele fecha a janela.
- **Barra de rolagem na horizontal sem motivo:** procure filho com margem negativa dentro de quem tem `overflow-y: auto`, que liga as duas direções.
- **Menu da biblioteca custa caro em página grande:** ao abrir, ela marca o resto da página como `inert`, e o navegador refaz o estilo de tudo. É acessibilidade: não tire.

## Portal do Professor

- **Recurso novo nasce com o robô sabendo usar,** do jeito que uma pessoa comum pediria, no chat e no ao vivo ([guia](teachers/README.md)).
- **Descrição de ferramenta se prova às cegas:** outra IA lê só o texto da ferramenta e faz as chamadas. Em 12 páginas de resposta, ela achou o que 30 escritas por quem fez o código não acharam: um percentual calculado sobre a coisa errada, opções que sumiam, campos ambíguos.
- **Na prévia, arquivo mudado com a página aberta vira outro módulo** (`?t=…`): um `import()` de fora abre uma cópia, com outra memória. Pegue o endereço em `performance.getEntriesByType('resource')`.
- **Expressão regular grande custa na primeira vez que é usada,** e o robô tem centenas: as de um assunto só podem rodar quando a frase tem uma palavra dele (`OF_IT`, em `seats/said.ts`). Sem isso, o primeiro pedido do professor esperava mais de um segundo.
- **Antes de ensinar uma frase ao robô, veja "O que melhorar"** (Painel › Assistente): o motivo já está calculado, e quase sempre é uma palavra que serve para dez frases ([guia](teachers/README.md#o-que-melhorar-bn-dec-210)).
- **O que a página faz e o Claude não sabe vira "não consigo".** A página rolava com "desce", mas "desce um pouco pra mim ver o restante" foi à IA, que mandou arrastar o dedo. Regra nova na página é ação nova nas regras dele, com um exemplo de palavras diferentes.
- **Função pequena que todos usam mora num arquivo que não importa nada** (`setOf`, em `wordings.ts`). Num que importa os outros, fecha um círculo: a página abre, e um teste que entra por outro lado quebra.
- **Antes de propor guardar um histórico, procure se ele já existe:** cada horário de aulas que uma turma teve já ficava em `attendance.schedule_version_v2`, e a migration que parecia necessária não era.
- **Voz "do navegador" nem sempre é do aparelho:** as "Natural" do Edge mandam o texto à Microsoft, e as "Google" do Chrome, ao Google. Texto com dado de aluno só vai a voz com `localService`, ou ao serviço autorizado.
- **Filtro de dado pessoal em texto livre é lista do que pode, e nunca do que não pode:** com palavras proibidas, 26 de 32 frases feitas para furar passavam. Com só as permitidas, nenhuma. Mas texto livre quase nunca passa por uma lista dessas: peça à IA uma frase escrita para ela, em vez de afrouxar o filtro.
- **Função escondida é função que não existe:** se ele perguntou onde fica, o lugar está errado.
- **`SELECT id::text … ORDER BY id` ordena como texto:** no PostgreSQL o nome vale para a coluna que sai. Escreva `ORDER BY m.id`. O "O que mudou" do OneDrive ficou fora de ordem por isso.
- **Prove com arquivo de verdade, e não só com o inventado.** As provas da escola usam muito a numeração automática do Word, que não está no texto: sem ela, o robô não achava "a questão 3" em um terço delas.
- **No Word, a caixa de texto está escrita duas vezes** (`mc:Choice` e `mc:Fallback`): mudar só uma deixa o texto velho em quem lê a outra. Use `bothOf`, em `robot/pages.ts`. E ela não cresce com o texto: letra maior ou linha a mais some da folha, sem aviso (`robot/boxes.ts`).
- **O que fica guardado no aparelho precisa de um fim.** A folha voltava mesmo fechada no X, salva ou com o arquivo apagado, e o pedido novo ia para dentro dela. Guardou? Diga quando sai: ao fechar, ao estar salvo em outro lugar e ao ser apagado lá.
- **Resposta a uma pergunta do robô nunca vale ao pé da letra:** a pessoa fala em volta ("o título é X, não é nenhum desses") e escolhe pelo lugar ("a primeira"). Sem certeza, a resposta vai à IA com a pergunta e as opções que estavam na tela.
- **Depois de ver as notas, o que a IA entendeu e o que ela respondeu são ações diferentes:** `read.did` fica `study`, e a resposta está em `read.asked.action`. Quem olhava só `did` mandava para o balão justamente a resposta mais pensada. Teste com as duas idas, e não só com `say`.
- **Lugar de linha vale só para o arquivo lido.** O robô salva sozinho 6 segundos depois da última mudança, e a IA leva mais do que isso: se o arquivo for salvo no meio, com uma linha a mais, a resposta cai na linha errada. Segure o salvamento enquanto alguém pensa (`Paper.holds`), e não traduza lugar comparando listas de linhas: com uma caixa de texto a ordem muda, e a conta fecha errada. Dê nome às linhas dentro do documento (`writeIn`).
- **Verbo de pedido não leva qualquer final.** `bot[a-z]*` também é "botei" e "botou": "você passou a 3 para o fim?" mudava a prova. Escreva só as formas de pedir.
- **`node_modules/` no `.gitignore` não pega atalho.** Num worktree com `node_modules` ligado ao da pasta principal, o `git add -A` levava o atalho. Agora é `node_modules`.
- **Dois limites para a mesma coisa enganam:** o "Editar aqui" abria até 12 MB, e salvar por cima parava em 5, com "O OneDrive não respondeu". Hoje é um número só, `CLOUD_EDIT_BYTES_V1`.
- **Versão nova no OneDrive não quer dizer que alguém escreveu:** renomear também muda o `cTag`, e o portal renomeia o gabarito junto da prova. Medido em 01/01/2027 num arquivo de verdade: a Microsoft não trocou um byte do que enviamos. Para saber se alguém mexeu, compare o conteúdo com o último gravado.
- **Apagar de vez no OneDrive** existe no Graph v1.0 (`POST …/permanentDelete`, 204, sem passar pela lixeira). Use só no que o próprio portal criou.
- **Um `.docx` de mala direta guarda o nome do último aluno** em cinco lugares: o campo (duas vezes, na caixa de texto), o topo da página, o título nas propriedades e a miniatura. Antes de copiar ou mandar, `clean` (`robot/cleaning.ts`).
- **A figura solta de uma prova costuma estar presa ao parágrafo da questão de cima.** De quem ela é se sabe por onde aparece, e não por quem a segura (`robot/figures.ts`).
- **Ler um `.docx` sem entrar em `rPr` e `pPr`** corta metade do tempo: o Word põe cada palavra num pedaço, com o formato repetido.
- **Uma cópia que a Microsoft faz não devolve o id na resposta:** ele vem depois, no endereço de `Location`. Quem precisa saber de quem é a cópia tem de esperar por ele.
- **Uma tela redimensionada fica preta até acabar o desenho:** o pdf.js desenha num `canvas` opaco. Desenhe num que ninguém vê e copie pronto, e a folha não pisca ao ser atualizada.
- **Ver e mudar na mesma tela usam os mesmos elementos:** trocar de componente ao entrar na edição redesenhava a folha inteira e custava um segundo na primeira mudança.
- **O LibreOffice ignora a altura exata de linha do Word** (`w:lineRule="exact"`): a linha de resposta saía com 0,47 cm no lugar de 0,75. Espaço antes do parágrafo vale nos dois. Meça no papel, com `pdftotext -bbox`, e não no arquivo.
- **Um menu é desenhado por um instante embaixo do ponteiro,** antes de ter lugar, e o fim do mesmo clique escolhia o primeiro item. `.dropdown__popover:not([data-placement])` não recebe toque.
- **Botão que nasce embaixo do dedo recebe o fim do toque de antes:** no canto, o toque que ligava a voz ao vivo caía no "Desligar", que aparecia no mesmo lugar. Só aceite o clique de quem também recebeu o `pointerdown` (`LiveCorner`).
- **Botão que muda de nome embaixo do dedo perde o toque:** com a `key` no nome, o React troca o botão por outro entre apertar e soltar. Se o nome pode chegar depois, a `key` é outra coisa (`id`, em `Card`).
- **O que só é dito "se a frase de antes ainda está lá" some quando a rede demora:** a frase já foi lida e saiu. Teste também com a Nuvem lenta.
- **Depósito do navegador (`caches`) pode não existir** (janela anônima, página sem `https`): `caches.open()` direto estoura antes do `.catch`. Chame de dentro de uma função `async`, e siga sem ele.
- **Erro de montagem não é erro de rede:** `whyOf` chama de "O OneDrive não respondeu" tudo o que não conhece. Quem monta o arquivo antes de mandar separa os dois, ou um defeito nosso vira culpa da Microsoft.
- **Com a voz ao vivo, o que se desfaz pode ser feito antes do silêncio inteiro** (`isFree`): cai de 1 s para 0,4 s. Exige saber voltar atrás quando a pessoa continua a frase (`isInstead`).
- **O que a tela mostra de algo que corre vai separado do que é feito, e num lugar só.** A caixa da voz ligava e desligava o vermelho a cada palavra, porque os mesmos relógios serviam para pedir e para desenhar: 20 mudanças em duas falas. Filme ou anote cada quadro antes de mexer: o que pisca não aparece lendo o código.
- **Aviso de "acabou" do navegador pode nunca chegar** (som, microfone, voz): quando algo fica desligado à espera dele, ponha também um tempo máximo. O robô esperava o fim do próprio som para voltar a ouvir: se o celular tirasse o som no meio, ficava surdo até fechar a página. O microfone é igual: pode ficar aberto e surdo, e só a falta de resultado mostra isso.
- **Aviso automático se prova com documento de verdade antes de ir ao ar.** Em 168 provas de 2026, a conferência deu 24 com aviso: 22 eram erro mesmo, um era falso (a questão estava escrita "2" sem ponto, e ela disse que faltava; já não acontece) e um ficou em dúvida. As primeiras versões davam avisos falsos: "(3)" lido como valor, lista numerada dentro da questão, instrução "cada questão vale 1,5" somada junto, "0,25 )" sem abrir o parêntese e "O,25" com a letra O.
- **`animation: … both` numa entrada deixa o elemento como camada de vídeo para sempre:** o navegador considera a animação em curso enquanto ela segura o fim. Quando o último quadro é o estado normal, use `backwards`. A página que o robô desenha caiu de 212 camadas para 22 só com isso; conte pelo `LayerTree`, no protocolo de depuração do Chrome.
- **Teste que só estoura o tempo pode ser defeito de verdade.** Dois testes do agente pareciam lentos: num, o balão ficava preso em "Vendo o que falta" quando a IA tentava gravar o que acabara de preparar; no outro, as faltas chegavam depois de a tela abrir, e o robô tomava essa mudança por resultado do toque. Antes de aumentar a espera, escreva o que está na tela a cada meio segundo.
- **Lista de palavras não separa resposta de conversa:** "ah, vai naquela debaixo mesmo" virava o título da prova, e "monte uma atividade" fazia a página perguntar o título que estava na folha. Cada conserto de frase criava outra. A página faz só o que entende por inteiro e não pergunta para entender; o resto é da IA, que tem a conversa (BN-DEC-227).
- **Sem acento, "está" vira "esta"** (`plainV1`): uma regra de "esta" pegava todo "quem está abaixo". Olhe o verbo antes de tirar o acento.
- **Trocar o endereço para a página em que já se está** (`#nuvem`) volta para a primeira pasta. Confira antes se ela já está aberta.
- **Desfazer pode demorar** (a Nuvem responde depois): o que vem no mesmo pedido espera por ele, senão o "Desfiz" chega por cima da resposta seguinte.
- **O porteiro dos pedidos tem um limite próprio** (`bodyBytes`, em `admin-rate-limit-v1.ts`), antes do limite de quem lê. Um pedido que cresce passa nos testes do serviço e só falha no site.
- **Desfazer compara com o que está lá agora, e não com o que se lembra:** outra pessoa pode ter mudado no meio. Volte só o que é seu, e de vários itens guarde o que já voltou, para continuar de onde parou.
- **Cópia ou arquivo de passagem leva nome único por pedido.** Com o mesmo nome, quem falhou procurava a sua para apagar e achava a de outro pedido.
- **Quem atualiza a página depois do gesto (`startTransition`) guarda uma fila, e não só o último:** entre uma página e outra, o toque seguinte contava a partir do lugar errado.
