# Professores: o painel do Centro e o portal

Antes de alterar algo aqui, leia o [`AGENTS.md`](../../AGENTS.md): regras de código, testes no final e sugestões. Nas telas, também o [`INTERFACES.md`](../INTERFACES.md); no cálculo e nas notas, o [`README` do Banco](../gradebook/README.md).

De 2027 em diante a nota é lançada pelo professor, num site só dele, direto nas tabelas que o Centro e o Portal do Aluno já leem (BN-DEC-150 a 163). 2026 e os anos anteriores continuam com as planilhas, e o professor os vê só para consulta.

| O quê | Onde | Quem entra |
|---|---|---|
| **Painel dos Professores** | Centro, aba própria (`src/features/teachers/`), `GET`/`POST /api/gradebook/teachers-panel` | Só a Secretaria |
| **Portal do Professor** | `/professores` (`professores.html`, `src/teachers/`), `GET`/`POST /api/gradebook/teachers-portal` | Conta do grupo PROFESSORES com acesso ligado no Painel, e com o portal aberto |

## Endereço

Os professores entram em **`pro.escolaieda.com`**; `professor.escolaieda.com` leva para o mesmo lugar (responsável, 29/12/2026). É o mesmo site do Centro: nesse endereço só respondem o portal e a entrada dele (`envAtV1`, `server/http/teachers-address-v1.ts`), e nada do Centro, nem para a Secretaria.

O que fica fora do repositório, feito em 29/12/2026:

1. **Cloudflare › Workers e Pages › `ecossistema-escola` › Domínios personalizados:** `pro.escolaieda.com`. O registro de DNS nasce junto.
2. **Cloudflare › DNS:** `professor`, AAAA `100::`, com proxy. Só existe para a regra abaixo.
3. **Cloudflare › Regras › Redirecionamento:** quando `(http.host eq "professor.escolaieda.com") or (http.host eq "pro.escolaieda.com" and http.request.uri.path eq "/")`, ir para `https://pro.escolaieda.com/professores`, 302.
4. **Entra › app `Ecossistema Escolar - Web` › Autenticação:** somar o retorno `https://pro.escolaieda.com/auth/callback`. A auditoria do Entra (`scripts/entra/operations-audit.ts`) confere os dois.

## Como aplicativo no celular

O portal se instala pelo navegador e abre sem a barra de endereço, com o brasão no azul do portal. O Centro tem o manifesto dele, e o Portal do Aluno não tem: os três não se misturam, porque o do portal só vale de `/professores` para dentro (`scope`).

| | Android e computador (Chrome, Edge) | iPhone (Safari) |
|---|---|---|
| Instalar | menu do navegador › **Instalar aplicativo** | **Compartilhar** › **Adicionar à Tela de Início** |
| Segurar o ícone | Falar com o robô, Lançar nota, Minha semana e Nuvem | não existe |

- **Onde fica:** `public/portal-do-professor/` (`manifest.webmanifest`, os ícones e os dos atalhos). O brasão ocupa 74% do quadro, para o Android recortar em círculo sem cortar o nome da escola; o do iPhone (`icon-180.png`), 82%.
- **O Android mostra só os três primeiros atalhos;** o computador, todos. Por isso a Nuvem é a última. Mudou a ordem ou um nome? O celular leva até um dia para trocar.
- **Cada atalho é um endereço da página** (`/professores#notas`): com o portal aberto, só a tela troca, e nada do que foi digitado se perde. Página nova com atalho entra no manifesto e em `tests/teachers/as-app.test.tsx`.
- **"Falar com o robô"** (`#robo`) abre Hoje com o robô dizendo como pedir. O microfone não liga sozinho: quem liga é o dedo.
- **Quem ainda precisa entrar** vai, depois da Microsoft, para a tela que pediu. Ela fica no aparelho por 10 minutos, o tempo que a escola espera a entrada (`session.ts`). Vale também para quem abre um endereço do portal com a sessão vencida.
- **Sem service worker:** o Chrome não pede um para instalar, e página guardada mostraria versão velha. Sem internet, o aplicativo não abre.
- **O alto da tela:** `--over` é o espaço do relógio do telefone, como `--under` é o do pé. O iPhone fica com a barra do relógio à parte, na cor do portal (`theme_color`); `black-translucent` não, porque no iOS 26 e no 27 ele deixa faixas na tela.
- **Conferir instalado:** na prévia, pelo Chrome ou pelo Edge, que instalam também de `127.0.0.1`.

## A ficha do professor (BN-DEC-191)

Tocar num professor, em Painel › Professores, ou em alguém de Assistente › "Quem usou" abre a ficha na aba lateral (`record.tsx`), no desenho da do aluno: as mesmas classes de `account-detail-v1.css`, sem estilo próprio.

| Na ficha | De onde vem |
|---|---|
| Foto, matérias e turmas, acesso, última entrada, pedidos ao robô no mês | O Painel, na mesma leitura da lista |
| **Trocar senha**, **Encerrar sessões**, **Refazer o MFA**, cargo, setor e licença | A rota de Configurações › Contas, com a mesma trava ([`CONTAS.md`](../infra/CONTAS.md)). O caminho é um só: `useAccountChangesV1`, em `src/platform/account-changes-v1.tsx` |
| **Abrir o portal** no lugar do professor | O atalho que ficava na lista; no ano de teste, abre nele |
| **QR code** | O endereço do portal, ou a página onde a pessoa cadastra o MFA. O professor entra com a conta da Microsoft: o QR não é um login |
| **Notas lançadas** | O histórico das notas, só o que ele mesmo digitou (`?historico=1&professor=`). O que a Secretaria lançou no lugar dele fica em Lançamento › Histórico das notas |
| **Pedidos ao robô** | `?pedidos=` |

- O servidor não guarda as sessões abertas dos professores, só a última entrada no portal (`professor_conta.visto_em`, com folga de 5 minutos).
- As contas são lidas quando a ficha abre. A lida por último aparece na hora na próxima ficha, enquanto é lida de novo.
- **A conta da Microsoft é a de verdade também no ano de teste:** trocar a senha ali troca a da pessoa. A ficha avisa.
- Quem usou o robô no lugar de um professor aparece como "Administração", só com os pedidos. Quem deixou de ser professor continua com o nome.
- **Mudança que não foi salva avisa na própria ficha:** no celular ela cobre a página, e o aviso ficava atrás. Em Padrinhos, o aviso fica junto da turma.
- **Duas telas abertas não se apagam:** as regras do robô e os padrinhos vão com o que a tela tinha antes, e o servidor recusa (409) se outra pessoa já mudou. A página mostra como ficou, e o que foi digitado volta para a caixa.
- **Conta excluída e criada de novo é outra conta:** o nome do Smecel volta a aparecer em "Quem é no Smecel" para ser ligado a ela.

## Quem vê e lança o quê

- **Turmas e matérias** vêm da grade do Smecel (BN-DEC-149). `professor_smecel` diz qual conta é cada professor; o nome igual liga sozinho, e o resto a Secretaria escolhe. Toda leitura e gravação do portal parte de `MINE_SQL_V1`: só as matérias de quem está na sessão, que `enterPortalV1` resolve na entrada.
- **A sala da turma** vem da mesma turma do ano anterior, no mesmo turno, quando a lista de alunos a cria (BN-DEC-158); a Secretaria muda em Painel › Turmas e salas, que abre em "Todos": a manhã e depois a tarde, cada turno com a sua faixa. Duas turmas na mesma sala só contam como juntas no mesmo turno. No celular, o nome da turma fica parado à esquerda enquanto a tabela desliza.
- **Padrinhos da turma (BN-DEC-196):** em Painel › Turmas e salas, até três dos professores que dão aula na turma (`gradebook.padrinho`, `godparents-v1.ts`). **Só eles mudam os alunos de lugar no Mapa de Sala**; sem padrinho, ninguém muda.
  - Quem recusa é o servidor, a cada mudança, também no Desfazer do histórico (`mustBeGodparentV1`). Quem deixa de dar aula na turma deixa de ser padrinho sozinho. A Secretaria, no lugar de um professor, pode o que ele pode.
  - **A ordem:** sem nenhuma mudança gravada, os alunos ficam em ordem alfabética, e quem entra na turma entra nela. Da primeira mudança em diante, ninguém mais sai do lugar sozinho: quem chega fica com a primeira carteira livre (`seated`, em `seating.ts`). O botão "Ordem alfabética" volta a ela, como mais uma mudança.
  - **Os outros professores** veem o mesmo mapa na sala, no voo e no Mapa de Sala, com quem pode mudar escrito embaixo. O que o padrinho muda chega sem recarregar a quem abre a escola, a sala ou o mapa, ou volta para a página do portal, se a última leitura tem mais de um minuto.
  - Dois padrinhos ao mesmo tempo: fica a última mudança, e a página de quem mudou antes passa a mostrar a do outro.
  - **Dois ou três na mesma carteira:** levar um aluno a uma carteira ocupada não tira ninguém dela. O mapa da página é um `Arrangement` (`seating.ts`): `seats`, um aluno por carteira, como a escola grava, e `sharing`, quem está de visita na de outro. Com alguém em `sharing`, nada vai ao servidor: as outras páginas e os outros professores ficam com o último mapa gravado. O servidor e o banco não sabem disso.
  - **O que a escola ainda não tem** (carteira dividida, mudança de agora ou falta de internet) fica no aparelho, em `carteiras <conta> <turma>`, e volta ao abrir. Sem carteira dividida, vai sozinho ao abrir a página, quando a internet volta ou 20 segundos depois de uma tentativa que não deu certo; se outro padrinho gravou no meio, vale o dele, com aviso.
- **A Secretaria entra no lugar do professor** (`/professores?professor=<conta>`), também com o portal fechado, e o histórico guarda o nome dela. Só não vê nem muda os lembretes, que são do professor (BN-DEC-157).
- **Fotos dos alunos:** só dos alunos das próprias turmas, com as regras do Centro (`teachesAllV1` e a mesma guarda de fotos): ficam no navegador de quem entrou, só são pedidas de novo se mudaram, e somem ao sair, ao vencer a sessão ou se outra pessoa entrar. O tom do boneco sai da própria foto, no navegador, e não é guardado.
- **Faltas do mês:** só na própria matéria, lidas à parte (`?faltas=1`) para não atrasar a abertura, e só o mês, não o ano: é a leitura mais pesada da escola.
- **Faltas do ano** (`?faltas-do-ano=<turma>`, `readYearAbsencesV1`): só com o botão "Ano" escolhido, e uma turma por vez. São as da Ficha, na matéria do professor; quem não tem todos os meses completos no diário aparece com "–".
- **Prova paralela** de quem não precisou aparece como "–", com a regra do Banco: nas planilhas ela vem "Não fez" para a turma inteira.

## O botão "Ano" (BN-DEC-204)

O ano é um período como os outros: `classYear` (`school.ts`) tem o formato de um trimestre, sem avaliações, e leva os três trimestres dentro (`year`). `standingOf` responde por ele com `sumOf`, a mesma soma do robô. Por isso Sala, Hoje, a ficha do aluno, a régua e os destaques não sabem que é o ano.

- **Só as Notas têm tela própria** (`year-sheet.tsx`), porque não há avaliação para digitar. `takesGrades` é sempre falso no ano.
- **No portal, `termOf` é o que se vê e `trimesterOf`, o trimestre para onde a nota vai:** o robô, o histórico e a gravação usam o segundo.
- **Como o ano terminou** (`?finais=1`) só é lido com o "Ano" escolhido e depois que a recuperação final começa. Enquanto não chega, a situação fica em espera; se falhar, aparece "–" e um aviso, nunca um palpite.
- **O robô:** "mostra o ano todo do 7A" abre ali, sem IA (`YEAR_TERM`, o 5 de `open.term`; o 4 é a recuperação final). `Known.isYear` faz toda pergunta sem período ser do ano.
- **Na linha dos trimestres do celular** o nome é curto ("1º tri"), e o toque tem 44 px de altura, 8 a mais do que se vê.

## Os anos

- **Qual abre** (`enterPortalV1`, BN-DEC-156): o mais novo cujo dia já chegou, 2 de janeiro quando a Secretaria não marcou outro em Painel › Professores › "Ano do portal". Até lá, o anterior. Quem ainda não tem turma no ano novo continua no anterior.
- **Os anteriores** ficam no seletor do topo, se o professor teve turma neles e "Ver anos anteriores" está ligado. O ano escolhido vai no endereço (`?ano=2026`); o que abre sozinho não vai, para a página virar com ele. A Secretaria também abre um ano que ainda não chegou, pelo Painel daquele ano.
- **Ano de planilha:** tudo fechado para lançamento. As matérias de cada um são as da grade do Smecel daquele ano (`taughtInV1`), porque os professores das planilhas têm só o primeiro nome.
- **Ano que acabou:** trimestre sem dia em "Lançar até" fecha em 31 de dezembro. Para lançar depois, a Secretaria marca o dia ou libera a correção.
- A nota é do ano da turma dela, em qualquer ano que a página esteja: a que esperava no aparelho durante a virada vai para o ano certo.

## Recurso novo nasce com o robô

Regra do responsável em 01/01/2027: "cada nova adaptação ou recurso novo tem que ser feito pensando também em como o agente de IA vai interagir com eles. Pensando como uma pessoa comum pediria". Em toda entrega do portal:

- Escreva as frases que uma pessoa comum diria para usar aquilo: abrir, perguntar, mudar, desfazer e "como faço". Elas entram no teste, no chat e no ao vivo.
- O que a página sabe, ela responde na hora, sem IA. O que grava pede confirmação.
- O botão diz o que é (`aria-label` ou texto): é por esse nome que o agente o acha e toca nele (`touch/screen.ts`). Ação que não é um toque vira ferramenta (`assistant-tools-v1.ts`).

## O ano de teste (BN-DEC-187)

- **Para treinar com os alunos de verdade:** Configurações › Ano de teste faz uma cópia da escola em que o 3º trimestre está aberto e vazio. Escolha "2026 teste" no ano, no alto do Centro, abra o portal e libere os professores no Painel **de dentro do teste**. Quem não tem acesso ao portal de verdade entra direto no teste; fechado ou excluído o teste, volta à porta.
- **Cada página está num ano só** (`src/shared/test-year/test-year-v1.ts`): cada pedido dela leva o cabeçalho `x-ano-teste`, e o que o aparelho guarda (nota por enviar, conversa com o robô) fica separado. A tira laranja na borda diz que é teste; tocada, mostra o botão de sair. O que abre em outra aba leva o teste no endereço (`inThisYearV1`), e continua com ele: o Android apaga o que é da aba ao reabrir o navegador. No Centro, o ano escolhido fica no aparelho até escolher outro ou sair da conta (`year-choice-v1.ts`).
- **O dia** é o da escola algumas semanas atrás. O servidor dá o dia; a tela que precisa da hora usa `schoolNowV1`, nunca `new Date()`.
- **Mudou o sistema depois de criar o teste?** Se veio migration, crie o teste de novo.
- **Os arquivos da Nuvem são os de verdade,** também no teste: o que se muda ou exclui ali muda para todos. A tela avisa.

## Como a nota é gravada

Exigência do responsável (BN-DEC-155): **nota digitada nunca cai em outro aluno nem se perde.**

- Cada nota anda com o próprio endereço, avaliação e aluno, do campo até o banco; nunca com a posição na tela. `keeper.ts` manda sozinho o que foi digitado, com a nota que o professor viu (`from`). Se outra pessoa mudou antes, nada é trocado: a página fica com a nota atual, diz quem lançou, quando e por quê, e pergunta qual fica. O campo em que o professor ainda digita guarda o que ele digita, e a pergunta acompanha. Ela só aceita resposta meio segundo depois de parar no lugar, para o dedo não responder a de outro aluno.
- **V e X:** o V aparece por 3 segundos quando o banco respondeu que gravou, sem consulta a mais; o X fica enquanto houver problema.
- **Cada tecla redesenha só o que mudou** (medido em 01/01/2027: de mais de 600 componentes para uns 60, numa tecla). "Salvando" e "Salvo" não são estado da página: quem mostra escuta `Answers` (`answered.tsx`). A linha, a carteira e o quadro de cada nota têm memória, e `steady.tsx` faz o mesmo com a parte que recebe um `onAlgo` novo a cada desenho. Parte nova que recebe a turma inteira entra assim; `tests/teachers/redraws.test.tsx` reclama se a conta voltar a crescer.
  - **As trocas também** (trimestre, turma, aluno, Semana): a Sala não é montada de novo noutro trimestre (BN-DEC-219), e a gaveta fica parada enquanto os cartões passam. O que muda num número dentro de um botão da biblioteca vai por contexto (`Badge`, `HowMany`): ela redesenha todos os botões por um.
- Sem conexão ou com a sessão encerrada, a nota espera no aparelho (`localStorage`), também com a aba fechada, e segue quando o portal abre de novo ali. Uma nota recusada não leva as outras, e um trimestre fechado não leva as do trimestre aberto.
- **Sair sem internet:** a conta não fecha no servidor, e isso fica anotado no aparelho: o portal só abre de novo ali depois de fechá-la (`session.ts`).
- **Conta encerrada:** com o portal na tela, a página pergunta a cada 30 segundos, e ao voltar para ela, se a pessoa ainda está dentro (`?presente=1`, que não lê o banco). Se a resposta for não, a porta toma o lugar da turma na mesma página, sem recarregar, e as fotos são esquecidas (BN-DEC-169). Recarregar abriria o aviso de nota não gravada com a turma ainda à vista. Escola fora do ar não tira ninguém.
- Colar aceita uma nota por vez: um texto com várias linhas ou palavras é recusado, para não virar outra nota.
- Tudo passa por `marks-v1.ts`: grava em `nota`, escreve `nota_mudanca` (quem, quando e como era) e registra a revisão que atualiza o Portal do Aluno, sob a trava do ano. Só a edição do aluno daquela nota é refeita; a da turma inteira, quando muda o regimento ([LIMITES.md](../infra/LIMITES.md)).
- Atividade ou reserva pedida outra vez porque a resposta se perdeu é a mesma, e não uma segunda.
- **Desfazer (`notebook.ts`, BN-DEC-206):** as notas, as reservas, a atividade nova, os lugares trocados pelo robô, a folha salva na Nuvem e as notas descartadas entram num caderno só da página, pela voz ou pela mão, as últimas 30. "Desfaz" volta a última, seja qual for e em qualquer tela, e diz qual era: "Desfiz: a nota de Breno em Prova, do 6A, voltou a 6,5." Trocar de turma ou de trimestre não apaga nada.
  - **Há mais de 2 minutos, pergunta:** "A última foi a nota de Breno em Prova, do 6A, há 20 minutos. Desfaço?" "Refaz" traz de volta o que acabou de ser desfeito, nas notas e nas reservas.
  - **O que outra pessoa mudou depois fica:** "Desfiz 6 das 8 notas… As outras mudaram depois." Atividade que a escola não deixou tirar continua no caderno, para tentar de novo.
  - **O botão da tabela** só desfaz nota do que está na tela. O do mapa é do mapa.
  - **Ainda fora:** os arquivos da Nuvem (o "Desfazer" aparece na resposta, e é só dali), a atividade mudada pela janela e os lugares mexidos com a mão. Coisa nova que o robô fizer entra com `notebook.add`.
- **Histórico** (`class-history-v1.ts`, `history.tsx`): da turma, do aluno ou de uma nota, em linha do tempo, com a foto e quem estava na sessão. Cada linha tem **Desfazer** enquanto ainda dá: volta ao que era, como uma mudança nova, e nunca por cima do que outra pessoa fez depois.
- **A prova:** `tests/teachers/never-lost*.ts*` digita ao acaso com queda de conexão, resposta perdida, outra pessoa mudando, troca de turma e fechamento da página, e confere nota por nota com o banco. `NOTAS_RODADAS` e `NOTAS_DESDE` pedem mais rodadas.
- **Prazo:** o trimestre abre no primeiro dia dele no calendário, ou no dia seguinte ao fechamento do anterior, e fecha no dia marcado no Painel. A Secretaria libera correção por turma, matéria e data.
- **Recuperação final** (`recoveries-v1.ts`): abre quando o 3º trimestre fecha, só para quem o cálculo manda. **Simulado** (`second-assessment-v1.ts`): a lista sai do Painel, volta preenchida e mostra o que muda antes de gravar.

## Telas do portal

Desenho aprovado pelo responsável em 29/12/2026: parede azul com branco e vermelho da escola, tudo à vista, sem menu suspenso para turma, trimestre ou avaliação, nada infantil, trocas em transparência. As notas têm a cara da aba Notas do Banco e vírgula sempre (`pointsText`); o celular abre o teclado na hora e a nota sobe acima dele (`keyboard.ts`).

- **Não fez (BN-DEC-222):** N, qualquer sinal (#, *, -, +, /) ou duas vírgulas seguidas no campo da nota (`NOT_DONE`, em `grades.tsx`), porque cada celular mostra um teclado de números e o do iPhone só tem a vírgula. Depois de um número o sinal não vale. Vírgula e ponto separam do mesmo jeito.
- **Celular:** o Voltar volta pelas telas e páginas e nunca sai do portal sem avisar (`way-out.ts`); Enter e as setas do teclado descem pela coluna. O que fica no pé da tela usa `--under`, o espaço que o telefone reserva para a barra dele.
- **Agenda (Semana) e calendário do ano (BN-DEC-202):** o que há em cada dia vem do calendário que o Centro cadastra (`markOn`, em `school.ts`), para qualquer ano.
  - **Os dias são uma linha só,** do começo ao fim do ano (`day-line.ts`): desliza com o dedo, com a roda em cima dos dias, arrastando com o mouse e pelas setas do teclado, e para num dia inteiro. Cada dia tem o lugar dele na linha, mas só os que estão perto são desenhados. São cinco à vista; na semana com sábado letivo, seis, quando a linha para nela.
  - **Sábado letivo** entra na linha, no lugar dele. O horário desse dia não está no sistema, e a tela diz isso em vez de mostrar aula. Sábado comum e domingo não entram.
  - **Dia passado mostra o horário de aulas daquela época (BN-DEC-209)** (`lessonsOn`, em `school.ts`). O Coletor já guarda cada horário que uma turma teve (`schedule_version_v2`), e o portal recebe, junto do atual, o de antes de cada mudança (`lessonsBeforeV1`). A mudança conta do dia em que o Coletor leu o horário novo. O primeiro foi lido em 23/10/2026: nos dias de antes, a tela e o robô dizem que o horário daquela época não foi guardado, e não mostram outro (`isNotKept`). No ano de teste, com o hoje semanas atrás, só conta o que foi lido até lá; enquanto não há nada, vale o horário atual. Matéria que trocou de professor no meio do ano aparece inteira para quem a tem hoje.
  - **Hoje** aparece quando o dia de hoje não está escolhido ou saiu da tela. O lugar dele fica sempre guardado, para nada se mexer.
  - **Tocar na data** abre um mês para escolher o dia, com o mesmo desenho do calendário do ano (`MonthDays`, em `year-calendar.tsx`). O mês desliza com o dedo ou com o mouse, para a esquerda o seguinte e para a direita o anterior (`sideways.ts`); as setas continuam. É o mesmo calendário no início e no fim de uma atividade (`DayPopover`): data nova a escolher no portal usa ele.
  - **Calendário do ano** (`#calendario`): os doze meses, cada dia com a cor e, ao lado do mês, com o nome. Junta o que é do professor: começo e fim dos trimestres e as atividades dele com data. Tocar num dia abre a Agenda nele.
  - **Reservar** só vale da semana atual até quatro à frente (`lendsOn`, em `week.tsx`), e o servidor recusa dia passado. Das outras semanas o portal não recebe as reservas, e por isso não mostra nada como livre.
  - **No celular,** o que fecha primeiro fica ao lado da data, na mesma linha; com mais de um prazo, o cartão desliza. Em 360 e 375 px o nome dele quebra em duas linhas e o detalhe não aparece; o do trimestre, no celular, não tem detalhe.
  - **O robô responde na hora** (`calendar-said.ts`): feriado, recesso, dia sem aula e sábado letivo do ano, de um mês ou o próximo; o que há num dia, também o que o professor teve num dia que passou; quando as aulas começam e acabam; e vai para um dia, uma semana ou um mês. Só com todas as palavras conhecidas: com uma a mais, o pedido vai para o Claude. Feriado prolongado e "quando voltam as aulas", depois de um recesso, são com ele.
- **Botão direito** (`page-menu.tsx`): copiar, recortar, colar e o histórico daquilo; "Menu do navegador" por último, que abre no próximo clique com o botão direito, ou na hora com Shift. A página não consegue abrir o menu do navegador sozinha.
- **3D** (`school-scene.ts`, `robot/`): só enfeita. Sem WebGL, com movimento reduzido ou antes de chegar, a página funciona igual: as turmas viram botões. O robô vive num worker e para quando a aba some.
- **A escola em 3D** (`assets/escola.bin`, um glb com gzip) fica pronta enquanto ninguém espera e não é refeita a cada abertura; o voo dura 1,3 s. O modelo vem do repositório `videos`: telhados lisos com a textura das telhas assada numa imagem e móveis simplificados, 125 mil triângulos no lugar de 453 mil.
- **O chão das salas no mapa** (`lightRooms`, em `school-scene.ts`; responsável, 31/12/2026): vermelho na sala da turma aberta, azul na que o mouse aponta e azul bem fraco nas outras do professor. Enquanto o robô acende salas, essas cores enfraquecem, para o dourado aparecer. O andar de cima é transparente, para poder sumir: o que fica nele é pintado depois dele, e o que fica embaixo, antes (`renderOrder`).
- **As salas (BN-DEC-176):** sempre vistas da porta, no celular de mais alto, também no Mapa de Sala (BN-DEC-221): as setas do teclado e o tamanho de cada lugar saem de como as carteiras ficam na tela (`besideSeats`, em `plans.ts`). São fotos do modelo real, com 36 carteiras em seis filas de seis e a mesma forma em cada tela. Quando passa de 36, quem sobra fica no chão, à frente das carteiras.
  - **De onde vêm:** repositório `videos`, ramo `professores`, `mapa-3d/5-para-usar/professores` (`LEIA-ME.md`, parte 2). Um envio ao ramo grava as oito no GitHub Actions, em uns 15 minutos; `site/publica.py` leva as fotos e escreve as medidas em `plans.ts`. O Blender não roda neste computador. Os alunos sentados saem de `site/alunos/`, desenhados nas mesmas câmeras.
  - **Carteira sem aluno fica sem material (BN-DEC-189):** o caderno, a mochila, o estojo e a garrafa fazem parte da foto. As salas 1 a 6 são gravadas também sem eles, e `publica.py` recorta cada carteira limpa numa folha (`sala-N-vista-livres.webp`, uns 55 KB, e a medida `cell` em `plans.ts`). `RoomPicture` (`room.tsx`) põe o recorte onde não há aluno, e `drawRoom` (`school-scene.ts`) faz o mesmo no voo. As salas 7 e 8 têm cadeira com prancheta, sem material.
  - **A câmera está em dois lugares:** no pedido da foto (`vista-porta.json`, `vista-celular.json`) e em `landingIn` (`school-rooms.ts`), porque o voo termina em cima da foto. Mudou um, mude o outro: `rooms.test.ts` acusa a diferença.
- **De uma sala para a outra (BN-DEC-176):** a câmera sai da foto de uma, passa sobre a escola esmaecida na mesma altura e para na foto da outra (`stand` e `fly`, em `school-scene.ts`; `slide`, em `school-flight.tsx`). As fotos das outras salas são baixadas enquanto ninguém espera, e só as das três últimas ficam na placa de vídeo. Antes de o 3D ficar pronto, ou sem ele, a turma troca na hora.
- **Nitidez do 3D:** no computador a escola parada tem o dobro dos pontos da tela, sem a suavização da placa, que ali custava metade do tempo. No celular é o contrário: a placa suaviza as bordas quase de graça, e a escola tem os pontos da tela.
- **A tabela de notas desliza em uma peça só** (`.ts-slides`), com os títulos dentro; quem os mantém no topo da página é o próprio navegador (`view-timeline`). Um script que faça uma parte seguir a outra chega atrasado no celular, e a tabela treme. Navegador sem esse recurso mostra os títulos no começo da tabela.
- **Imagens das salas e da escola:** sem pessoas, placas de carro, marcas ou trabalho de aluno.
- **Robô:** entende sozinho os pedidos simples, no próprio navegador, e só propõe; quem grava é o professor. O que não entende vai ao Claude, quando há chave (abaixo). O microfone usa o reconhecimento de voz do navegador (abaixo).
- **O robô só sugere quando alguém toca nele (BN-DEC-186):** a página abre com ele calado, e um "oi" recebe só o cumprimento. O toque nele conta uma coisa por vez, a mais urgente primeiro (`tipsFor`, em `tips.ts`).
- **O cartão do aluno (BN-DEC-212)** (`student-cards.tsx`): uma pilha com o aluno aberto em cima. É o mesmo na folha do celular, ao lado da sala e das notas e na gaveta do computador.
  - **Um lugar só para o movimento** (`card-deck.ts`): dedo, mouse, botão, seta e robô passam por ele. Cada cartão tem uma profundidade (`data-at`: `now` é o da frente, `1` e `2` se veem atrás, `-1` já passou), e `placeOf` diz onde ela fica. Só mudam `transform` e `opacity`; ao soltar, a animação sai primeiro, e a página muda em seguida (`startTransition`). Enquanto ela não chega, cada toque e cada deslizada a mais entram na fila (`going`), e nenhum se perde.
  - **Para os lados é do cartão; para cima e para baixo, da rolagem** (`touch-action: pan-y`). A faixa colorida do alto não rola: puxada para baixo, fecha. O X fica parado enquanto os cartões passam. O gesto que começa na borda da tela é do telefone, para voltar. Isso é de `sideways.ts`, que serve a tudo o que desliza para os lados com o dedo: reaproveite.
  - **O próximo e o anterior já estão desenhados**, com a foto; os mais fundos são só a faixa do alto. Fora o da frente, todos são `inert`.
  - **Cabe na memória de vídeo do celular** (01/01/2027): eram 193 camadas com o cartão aberto, e o cartão ficava branco no primeiro movimento do dedo. Com ele por cima de tudo, a página de baixo não é desenhada nem se mexe (`data-covered`), cada cartão é uma camada só, e os que não se veem não são desenhados. Dentro dele, nada leva `will-change` nem animação com `both`.
  - **Só mostra o que a página já leu:** as faltas do ano aparecem ao lado das do mês depois que o "Ano" daquela turma foi aberto. "Na turma" é o mesmo desenho da página viva (`Line`). Com até quatro avaliações, ou sem nota no trimestre, entram também o ano até ali e a turma no último trimestre com nota (`inClassOf`): as caixas das notas nunca esticam.
  - **Com o teclado do celular aberto** (`data-keyboard`), ficam só a faixa do alto e as notas.
- **A barra do robô sobe com o teclado do celular** (`keyboard.ts`, `--over-keyboard`). O navegador nem sempre rola a tela para mostrar o campo, e ela ficava embaixo. O que é fixo no pé da tela usa essa medida, que desconta o que o navegador já tiver rolado.
  - **No celular, o robô pequeno fica no pé do cartão** (`isInCorner`, o mesmo de um arquivo aberto na Nuvem), para se ver a resposta do ao vivo. O cartão é uma janela da biblioteca, que prende o foco e o toque: `data-react-aria-top-layer` a faz deixar o robô de fora.
  - **Com movimento reduzido**, troca sem efeito. O leitor de tela ouve o nome e a posição. Cada campo de nota diz de qual avaliação é, porque ali não há cabeçalho de coluna.
- **Nota a gravar, na tabela ou na sala (BN-DEC-188):** mais de cinco vão para a tabela, onde um número se compara com o outro; até cinco, para a sala, onde se vê de quem é. Quem já está numa das duas continua nela, e o cartão tem "Ver na tabela" ou "Ver na sala" (`pageFor`, em `assistant.tsx`).
- **A página obedece à voz (BN-DEC-188):** "desce", "desce um pouco", "sobe", "vai pro fim", "vai pro começo", "volta" e "fecha", sozinhos, movem a página (`moves.ts`), no microfone e no campo. "Volta" nunca sai do portal; "volta atrás" desfaz a nota.
- **Resposta da própria página sai na hora,** sem espera de enfeite. Só a folha por foto ou documento tem o tempo de o robô passar por ela.
- **Parada, a página quase não gasta:** animação que ninguém vê não roda, e o robô desenha tanto quanto se mexe (`scene.ts`). Medido em 31/12/2026: parada, a página Hoje gastava 90% de um núcleo.
- **O cursor continua no campo depois do envio,** no computador, para a próxima pergunta, também na página que a resposta abre. No celular ele sai, senão o teclado cobriria a resposta. Falado, também sai.
- **A resposta do robô não prende a tela (BN-DEC-172):** ela sai quando o professor deixa a guia, troca de tela, atualiza a página ou toca em qualquer outro lugar (`useInSight`, em `assistant.tsx`). Na sala, tocar num aluno é olhar de perto, e ela fica; tocar no chão a tira. O que chega com a guia escondida espera ser visto. Só a resposta sai: a nota que espera o "Gravar" e o que está sendo escrito ficam, e a conversa continua ("e no 7B?").

## O botão de gravar (BN-DEC-162)

Como o do WhatsApp: segurar grava, soltar envia, arrastar para a esquerda cancela e para cima trava, por até dois minutos. Quem ouve é o reconhecimento de voz do navegador (`dictation.ts`) ou, se o Painel escolher, a Cloudflare (`recording.ts`, abaixo); o botão é o `voice.tsx` e não muda.

**O botão cresce no toque e só fica vermelho quando o microfone está mesmo ouvindo** (`audiostart`). O aviso anterior do navegador (`start`) sai antes de o microfone abrir, e o que se dizia nesse meio segundo se perdia. O celular vibra, e a tela diz "Pode falar".

**O "?" do que foi dito (BN-DEC-188).** Quase todo microfone escreve só as palavras. `asAsked` (`question-mark.ts`) põe o sinal quando as palavras já são de pergunta ("qual", "em que sala", "é quanto", "né"), e nunca num pedido ("me mostra quem faltou"), num recado ("quem não fizer fica com zero") ou numa nota. O que só o tom diz ("o Davi passou") ganha o sinal depois, se o robô respondeu com uma informação. Mexeu na lista, meça de novo: em 3.398 pedidos e notas guardados, nenhum ganhou o sinal por engano.

| Situação | O que acontece |
|---|---|
| Toque rápido | ensina a segurar, e onde fica a voz ao vivo (abaixo) |
| Solta no meio da última palavra | ouve mais 0,3 s antes de parar |
| Pausa longa, no Android | o navegador para sozinho; se não voltar a ouvir em 0,6 s, o botão fica branco até voltar |
| Arrasta para a esquerda até o fim | cancela na hora, sem esperar o navegador |
| Arrasta para a esquerda, até a metade, e solta | não envia: o que foi dito fica na caixa |
| O celular tira o dedo (aviso, gesto) | trava, em vez de enviar; no caminho de cancelar, fica na caixa |
| Outro dedo na tela | não faz nada |
| Portal fora da tela, internet caída, dois minutos | nada se perde; fora da tela e sem internet, fica na caixa para conferir |
| Quatro segundos sem som | "Não estou ouvindo" |
| Travada | a tela do celular não apaga |
| Primeira vez | o toque só pede a permissão, e a gravação começa no seguinte |
| O navegador demora a começar e não perguntou nada (iPhone) | começa travada, porque não se sabe se o dedo ainda está lá |
| "Bloquear" no aviso do navegador | só o professor libera, no próprio navegador: nenhum site pode perguntar de novo |

### O que a caixa mostra da fala (BN-DEC-224)

Decidido num lugar só, `spoken.ts`, para o botão de segurar e para o ao vivo, a partir de quem escreve (`ears`). O desenho está em `spoken-field.tsx` e `spoken.css`.

| Passo (`step`) | Cloudflare | Navegador |
|---|---|---|
| `hearing`, alguém fala | onda pelo volume da voz, sem texto | as palavras, conforme chegam |
| `writing`, calou | o vermelho enche e fica: "Escrevendo…" | o vermelho enche por baixo do texto |
| `said`, foi pedido | o texto entra inteiro | o mesmo texto fica |
| `answered`, há resposta | fica de 1 a 3 s, conforme o tamanho, e some devagar | fica 1,2 s, e some devagar |

- **Quem mostra não manda.** A fala é pedida no mesmo instante de antes (`turn.ts`); o vermelho e o texto seguem o próprio tempo. Não ponha espera de tela no caminho do pedido.
- **Nada aparece por menos de 0,25 s** (`useLook`): o que muda antes disso espera, e só o último vale. Tocar, desligar, pausar e a resposta não esperam.
- **A tela muda 0,04 s antes de a página trabalhar na resposta** (`drawn`): entender a primeira pergunta pode prender um celular fraco, e sem isso o texto e o vermelho só apareciam junto com ela. No ao vivo esse tempo sai do silêncio, e o pedido é feito na mesma hora de antes.
- **Nada muda de lugar com as palavras:** a caixa já abre com duas linhas, e o clipe só volta quando o texto sai.
- **Falar de novo enquanto a anterior é escrita** mostra a onda; o que já foi escrito fica atrás dela.
- **O volume não passa pelo React:** `onVolume` (`recording.ts`) muda só a altura da onda, sem redesenhar nada. Com movimento reduzido não há onda, e a caixa diz "Ouvindo…".

### A voz ao vivo (BN-DEC-193 e BN-DEC-205)

No menu do clipe, "Voz ao vivo" abre a conversa contínua: o professor fala um pedido atrás do outro, sem apertar nada, e a página responde na tela. Pedir "voz ao vivo", escrito ou falado, também abre. O microfone é só de segurar: um toque nele ligava o reconhecimento duas vezes seguidas, e o Android respondia que estava ocupado. A pasta é `src/teachers/home/live/`.

| Peça | O que faz |
|---|---|
| `browser-ears.ts`, `recorded-ears.ts` | os dois jeitos de ouvir, o do navegador e o da Cloudflare, com a mesma forma (`LiveEars`) |
| `turn.ts` | quanto silêncio há até o pedido ser feito e até ele acabar (`acts` e `ends`). O que não muda nada é feito com 0,4 s; com 0,2 s quando acaba na turma, porque quase nunca vem mais, e 0,65 s quando costuma vir; o pedido acaba com 1 s quando já se entende inteiro, 1,6 s quando não se entende, 2,6 s no que não pode acabar ali ("quem está abaixo no") e 3,5 s em notas em lista, nunca mais de 5 s; ajusta-se ao ritmo de quem fala |
| `orders.ts` | o que se diz à própria voz ao vivo, "espera aí" e "desligar", e o que o Whisper inventa quando ninguém fala. Todo o resto é pedido (BN-DEC-206) |
| `take.ts` | o que se faz com cada fala |
| `chime.ts` | o som único de quando liga |
| `use-live.ts` | o relógio: uma fala por vez, na ordem, sem esperar pela que foi à IA; o pedido que continua é refeito no lugar do que já saiu (`instead`); 2 minutos sem pedido encerram, com aviso aos 90 segundos |
| `live-field.tsx` | os botões Pausar e Desligar; o que se vê no campo está em `spoken.ts`, acima |

- **A página decide se entendeu** com as mesmas regras de sempre (`readLive`, em `assistant.tsx`), sem fazer nada. O que ela entende, obedece; o que não entende vai à IA. Enquanto a pessoa ainda fala, as imagens da sala da turma que ela disse já vêm (`bringRoom`, em `plans.ts`); as notas de todas as turmas já estão na página.
- **Pergunta sobre a tela vai à IA,** que recebe tudo o que está escrito nela e sabe o que é cada sinal ("O que aparece na tela", nas regras). **Tela nova, ou sinal novo nela, ganha uma linha ali.**
- **Mexer na página** (`moves.ts`): "desce", "sobe", "rola", "vai pro fim", "volta", com "um pouco" e com qualquer motivo depois ("pra mim ver o restante"). Verbo de movimento sem nota, aluno, turma ou arquivo é a página. Com a ficha do aluno aberta por cima, é ela que rola. O Claude tem a mesma coisa na ação `move`, que também fecha a resposta. **O que a página passa a fazer sozinha vira também ferramenta dele** (`assistant-tools-v1.ts`), quando não é um botão.
- **Botão que só abre ou mostra** (`press.ts`): "abre o histórico dessa turma", "sorteia um aluno". Dito o nome, ele aperta, e abre antes a tela onde o botão está. O Claude tem a mesma coisa na ação `press`. Botão que grava, muda ou apaga não entra nessa lista.
- **O que o robô abre é visto do alto** (`fromTop`, em `moves.ts`): turma, tela, trimestre, jeito de ver ou aluno, também quando a tela já era aquela. Só a nota ditada deixa a página onde está. O que é apontado, ou pedido ("as notas dele"), vem à vista depois.
- **Pergunta não muda de turma:** se a IA manda abrir outra turma e ninguém pediu para abrir nada, a página não abre (`isMisled`, em `assistant.tsx`).
- **Por que a página não teve certeza** fica num lugar só: `unsureOf`, em `hearing.ts`.
- **Com notas esperando na tela,** "sim", "quero", "pode" e "grava" gravam. Um "não" solto não as joga fora: descartar pede "descarta as notas" ou o botão, e tem "Desfazer". Sem nota esperando, um "sim" responde ao que está perguntado na tela, enquanto estiver lá; sem pergunta, não faz nada. Tocar num botão não encerra a voz ao vivo.
- **Pedir para gravar já é o sim (`saves.ts`, BN-DEC-206).** Com nota, atividade nova, reserva ou troca de lugares esperando, "pode gravar essa nota?", "pode estar gravando atividade", "salva aí pra mim" gravam na hora, de graça, escrito, no microfone e no ao vivo. O "?" não conta: quem põe é o microfone. **Não é o sim:** "não", "ainda", "espera", "depois"; nota, aluno, turma ou avaliação que não é a que espera ("grava 8 pro Davi"); outro pedido junto; e pergunta ("já gravou?", "como salva?").
  - **Cada palavra tem de ser conhecida** (`AROUND`). O que sobra vai ao Claude, que tem a ação `save` e confirma em vez de perguntar. Se a fala tem um "não" ("não precisa perguntar, grava"), ele pergunta uma vez: "Gravo agora?".
  - **Medido em 01/01/2027** com 180 frases de um revisor que não viu o código: na primeira versão, 67 das 100 que pediam para gravar saíram de graça, e 1 das 80 armadilhas gravaria ("só grava quando eu mandar"). Ajustada, 95 e nenhuma. Das 11.788 frases guardadas, 8 gravariam, e as 8 falam de gravar ou lançar. As frases estão em `.claude/robo-banco/` (`grava.ts`).
- **A página não lê a fala de outro jeito para entendê-la** (BN-DEC-227): "ele", "essa", "a de baixo" e "não é isso" são da IA, que tem a conversa e a tela.
- **A vez de cada um** (`in-turn.ts`): com um cartão de aluno aberto, "o próximo", "passa" e "volta um" são da página. "A primeira da lista" é da IA.
- **O Android repete a frase inteira mais de um segundo depois** de ela acabar. Não é voz nova: contar de novo dali custava 1,1 s em cada pedido.
- **Voltou a falar logo depois** (2,5 s) e o pedaço sozinho não faz sentido: junta com o pedido anterior e responde de novo ("quem está abaixo" … "no 7B").
- **Na Cloudflare, silêncio não é enviado nem pago.** A gravação recomeça a cada 4 segundos de silêncio, para a primeira palavra não se perder; a cada pausa, tudo o que foi dito do pedido é escrito de novo. Sala barulhenta, sem pausa nenhuma, escreve a cada 5 segundos.
- **Um som só, quando liga (BN-DEC-201):** dura 0,16 s, e o microfone só abre quando ele acaba; por isso não é gravado nem ouvido como fala. Voltar da pausa e desligar não tocam nada. No Android com a escuta do navegador, a página não toca (`rings`, em `dictation.ts`): o som é o do próprio celular.
- **No navegador, o menor número de reinícios:** cada um faz um som no Android, e nenhuma página desliga isso; só com a escuta da Cloudflare ele não existe. Pelo código do Chromium, lido em 01/01/2027, do Android 13 em diante a escuta contínua dura uns 5 minutos sem recomeçar; antes dele, recomeça a cada fala. Parado em silêncio, ele volta cada vez mais devagar (0,3 s, 1 s, 3 s).
- **O microfone pode ficar surdo sem avisar** (`browser-ears.ts`): o celular tira o som dele para tocar a voz do robô, e a sessão continua aberta sem entregar nada. Ele é aberto de novo 1,5 s depois de o robô falar, se nada novo foi ouvido nesse tempo, e após 12 s sem nenhum resultado. Cada abertura faz o som do próprio celular.
- **Tocar na caixa é para escrever:** o ao vivo desliga, o teclado abre e o que já tinha sido ouvido fica, para corrigir (`write`, em `assistant.tsx`).
- **Só "desligar" encerra por voz** ("desliga", "desligar ao vivo", "desliga o microfone", "para de ouvir"). "Pode parar", "encerra" ou "tchau, robô" não dizem parar o quê: ele continua ouvindo e ensina a palavra. "Desliga o celular" é conversa da sala.
- **Pausar e Desligar fecham o microfone na hora,** e a luz do celular apaga. Aba escondida pausa sozinha.
- **Só o celular de verdade prova:** quantos sons o Android faz em 2 minutos de silêncio; se ele repete o que já disse; o iPhone com iOS 27, em que o reconhecimento do navegador pode ficar surdo depois da primeira vez (nele, prefira a Cloudflare); alunos falando perto.

### A voz alta (BN-DEC-198)

O robô começa calado. "Fale em voz alta" ou o menu do clipe liga a voz; "silêncio", o botão no campo, "desligar" e fechar a página a desligam. A pasta é `src/teachers/home/aloud/`, e ligar a voz do Google está em [`VOZ_GOOGLE.md`](../infra/VOZ_GOOGLE.md).

| Peça | O que faz |
|---|---|
| `shared/teachers/aloud-v1.ts` | as frases que existem e os jeitos de dizer cada uma, com números, notas, turmas e horas por extenso; a página e o servidor montam o mesmo texto |
| `told.ts` | a resposta que a página contou, como ele a diz (`says`, que vai junto com a `line`): turma, alunos, aulas do dia, o que abriu |
| `say.ts` | a resposta, a pergunta que está na tela ou, sem nenhuma das duas, que está na tela |
| `orders.ts` | o que manda falar, calar, repetir e mudar a velocidade |
| `robot-voice-v1.ts` (compartilhado) | as vozes, as velocidades e o que a escola escolheu (BN-DEC-207) |
| `robot-voice.tsx` (Painel) | o bloco "Voz do robô": ouvir, escolher e preparar as frases mais ditas |
| `mouth.ts` | diz uma frase por vez, sem repetir o jeito de antes, com a voz da escola ou, sem ela, a do navegador; pede o som enquanto a tela desenha (`bring`) |
| `echo.ts` | o microfone enquanto ele fala: separa a voz dele da de quem fala por cima (BN-DEC-215) |
| `aloud-v1.ts` (servidor) | busca a frase guardada ou pede ao Google, com a conta das letras do mês; põe o primeiro nome, só de aluno do professor, e não guarda essa frase |

- **A página nunca manda um texto** (BN-DEC-218): manda o modelo, os números e o `id` do aluno. Nome de avaliação e observação ficam na tela. A resposta da IA é filtrada e selada no servidor (`aloud-own-words-v1.ts`), e a página devolve só o selo; a frase só é falada se cada palavra dela estiver em `KNOWN`. Com a voz ligada, a IA põe a frase de falar numa linha `VOZ:`, depois da que se lê; o servidor a tira do texto, e sem ela vale o começo da resposta (`line`); a que não passa é trocada pelo começo de `line`, até a última frase que pode. Data, hora e porcentagem viram palavras antes do filtro (`withoutSigns`). Proibir palavras não serviu: de 32 frases escritas para furar, 26 passavam ("passou mal", "tem 14 anos"). Palavra nova entra ali só se não puder dizer nada de um aluno além de nota, turma e falta. “Difícil”, “foco”, “atenção” e “problema” ficam de fora: servem para a prova e também para o aluno. Resposta nova que a página conta nasce com o seu `says`; sem ele, o robô só diz que está na tela.
- **Frase nova** entra em `ALOUD_LINES_V1`, ou em `waysOf`, quando tem número, turma ou nome. O teste "has no piece that the robot would obey" quebra a frase em todos os pedaços e recusa a que tiver um que ele obedeceria se ouvisse a si mesmo. Por isso ele diz "O cartão está na tela", e não "Posso gravar?", e "Repita, por favor", e não "Não entendi". "Para", "reserva", "isso" e "não" também são ordem ou resposta: "troque o sete por oito", e não "de sete para oito".
- **Medido em 01/01/2027:** em 26.691 textos guardados, nenhum liga a voz no ao vivo. Com ela ligada, 11 a calam, todos pedidos de silêncio ("fica quieto", "preciso de silêncio"): se foi para um aluno, ele se cala também. De 20 falas ensaiadas num Sonnet com o texto das regras, fora do site, só uma ficou pela metade ("me fala em voz alta quantas aulas eu tenho"), e a página passou a resolvê-la.
- **Velocidade, "repete" e "muda a sua voz"** (BN-DEC-207): 29 jeitos de pedir entendidos sem IA. Em 27.375 textos guardados, só os nove "repete" e "fala de novo" passam por ordem, e só com a voz ligada. "Repita" fica de fora: é palavra dele.
- **Falar por cima (BN-DEC-215), em `echo.ts`.** O eco é a frase **na ordem**, e não qualquer palavra dela. Sai do texto que foi dito (`echoOf`): turma, número, nota e hora também como o microfone os escreve ("7D", "56", "9h15", "7,5").
  - O que não é dele e fica de pé por 0,4 s cala o robô, e nada do pedido se perde. A espera existe porque o microfone costuma errar a primeira palavra da voz dele e acertar em seguida.
  - Um "sim" por cima só vale quando a frase termina: grava nota, e um pedaço do eco nunca pode virar um.
  - Depois da frase, só o fim dela pode chegar atrasado ("na tela"). O que escolhe um dos botões da pergunta vale sempre (`isAnswer`).
  - O pedido que ele está respondendo volta do Android escrito de novo, às vezes diferente ("o 7 D"): não conta como fala por cima.
  - O que foi tomado por eco vai no retrato do pedido seguinte (`voice.dropped`) e aparece em "O que melhorar".
- **No iPhone, a voz do navegador é liberada no primeiro toque na página** (`free`, em `mouth.ts`), com uma fala vazia, antes de alguém a pedir: quem pede falando já soltou o microfone quando a resposta chega. Nos outros aparelhos nada é pedido ao navegador.
- **Nenhum som dura para sempre:** passado o tempo da frase mais 1 s, o robô dá a fala por encerrada, mesmo que o navegador não avise. Sem isso ele ficava surdo até fechar a página.
- **Microfone fechado por mais de 0,6 s** aparece como "Abrindo…", e o que não abre em 4 s é aberto de novo. Enquanto o robô fala, o campo diz "Falando…".
- **Só o celular de verdade prova:** se o microfone ouve "silêncio" por cima da voz dele; se o Android abaixa o som enquanto ouve; se o iPhone deixa falar e ouvir ao mesmo tempo.

### A fala escrita na Cloudflare (BN-DEC-170)

Escolhida em **Painel › Assistente › Quem escreve o que ele fala**. O portal grava em Opus, a 24 mil bits por segundo (15 KB a cada cinco segundos), e manda tudo ao soltar para `POST /api/gradebook/teachers-voice` (`voice-v1.ts`), que chama o Whisper pela ligação `AI` do `wrangler.jsonc`. Esse arquivo tem de continuar JSON puro, sem vírgula final: o deploy o lê assim.

- **O que ele sabe antes de ouvir** (`expected.ts`): só os primeiros nomes da turma aberta. Com frases de exemplo ele acertava um pouco mais, mas no barulho as escrevia como se alguém as tivesse dito, e uma delas era uma nota. Silêncio e chiado voltam vazios. Não acrescente exemplo sem medir com barulho.
- **O que muda para quem fala:** o texto não aparece enquanto se fala, só depois de soltar, e não há outros palpites. A pausa longa não interrompe.
- **Limites:** dois minutos por fala, 30 por pessoa no dia. Falhou, demorou ou acabou: a tela diz, e o Painel volta ao navegador na hora.
- **Para comparar:** cartão "Quem ouve melhor", com a mediana de cada um.
- **Medido em 30/12/2026**, pelo site, com as mesmas gravações (voz sintética, duas vozes) e o mesmo robô. O navegador é o Edge do computador; o do celular é outro e só o uso dirá:

| | Navegador | Cloudflare |
|---|---|---|
| 544 frases: certas na hora | 420 | 465 |
| certas com um toque | 71 | 35 |
| erradas sem perguntar | 7 | 12 |
| 136 delas em fala normal, na hora | 128 | 136 |
| 136 com barulho: na hora e com um toque | 110 | 109 |
| 504 nomes difíceis: aluno certo | 448 | 472 |
| Do soltar ao texto, a metade em até | 0,35 s | 2 s |
| nove em cada dez em até | 0,4 s | 4 s |

Mais da metade das erradas é letra de turma que se perdeu. Uma foi nota: "nove e meio", com barulho, virou 9,6, e por isso o professor confere antes de gravar. Da espera da Cloudflare, só 0,25 s é o banco da escola; o resto é a própria transcrição, que varia muito. O arquivo que o iPhone grava (`audio/mp4`) funciona.

## O robô com o Claude (BN-DEC-159, 161 e 163)

Para onde o robô vai (escada de risco, desfazer, passos, segurança, jeito de falar e como medir): [`ROBO.md`](ROBO.md). Ação nova do robô entra na escada de lá antes de virar código.

**Quem calcula é a página, e não a IA.** O pedido vira uma ação (`AssistantActionV1`, `shared/teachers/assistant-v1.ts`): "os alunos, por soma, do maior para o menor, no ano". A página, que tem as notas de todas as turmas do professor, faz a conta com o mesmo cálculo da tabela e escreve a resposta. O caminho de um pedido (`hear`, em `hearing.ts`, e `take`, em `assistant.tsx`):

1. **De graça, na hora:** as perguntas mais comuns (`questions.ts`), as notas ditas de um jeito simples, as páginas e as reservas (`understand.ts`). Não são frases decoradas: valem as palavras, em qualquer ordem ("no 7B quem está abaixo", "tirou 8 o Davi", "muda a nota do Davi pra 8"), e os muitos jeitos de dizer a mesma coisa estão num dicionário só (`wordings.ts`, abaixo). Só vale quando todas são conhecidas; com uma que não é, o pedido pode ser outro. Antes disso, `speech.ts` tira o "éeee", o "hum" e o que foi dito duas vezes seguidas, e põe os números em algarismos ("o doze" é o 12).
2. **De graça, pelo som (BN-DEC-165):** o microfone escreve "cesto a" no lugar de "sexto A", e "71 b" no de "sétimo B". Primeiro valem os outros palpites do próprio navegador (até cinco); numa nota, só o que traz o mesmo número e os mesmos nomes do primeiro. Depois, um trecho que não faz sentido é comparado, pelo som (`sounds.ts`), com as turmas do professor, as avaliações, os alunos da turma e os jeitos de perguntar; só vale se o pedido inteiro fizer sentido com a troca. Muito parecido, ele faz. Para abrir uma turma, na dúvida ele abre a mais parecida e deixa as outras num toque ("Era outra?"). No resto, pergunta "Você quis dizer?". "Outra coisa" manda o pedido ao Claude com o que foi negado (`refused`), para ele não responder com isso, e com os outros palpites.
3. **O agente (BN-DEC-213),** quando a página não tem certeza da frase inteira (`doWithClaude`, em `agent.ts`). O Claude recebe as regras, a escola, os nomes das turmas, o que está na tela, as três últimas trocas e o pedido, e **nenhuma nota**. Ele chama ferramentas; a página faz cada uma e conta o que aconteceu; ele decide o próximo passo.

### O agente, passo a passo

| Arquivo | O que faz |
|---|---|
| `assistant-tools-v1.ts` (servidor) | a lista das ferramentas: cada uma é uma ação da página, com o formato e para que serve |
| `assistant-rules-v1.ts` (servidor) | as regras curtas: o objetivo, o que nunca pode, como falar, o que aparece na tela |
| `assistant-v1.ts` (servidor) | troca os nomes, chama o Claude, confere cada ferramenta pedida e devolve à página (`?pedido=1`, e `?passo=1` para os passos seguintes) |
| `assistant-thread-v1.ts` (servidor) | assina a conversa entre os passos |
| `agent.ts` (página) | o laço: faz, conta, pergunta o próximo, até acabar |
| `whole.ts` (página) | se a página pode fazer o pedido sozinha: entendeu todas as palavras, nenhuma aponta para a tela ou a conversa, e não falta perguntar nada |
| `lesson/by-hand.ts` (página) | a folha, peça por peça, como ele a vê, e o que ele escreve nela |
| `touch/screen.ts` e `touch/hand.ts` (página) | o que dá para tocar e o que está escrito na tela; o toque |
| `does` e `withClaude`, em `assistant.tsx` | fazem a ação pelo mesmo caminho do pedido que a página entende sozinha |

- **Número de nota é conferido** (`unreadIn`, em `agent.ts`): numa resposta sobre pontos, nota ou média, o número que não está no que ele leu nem no que o professor disse volta uma vez (`unread`). `study` já traz quanto falta no ano.
- **Coluna sem valor nem dia** volta uma vez (`isOfNoGrade`, em `assistant.tsx`): pode ser a folha.
- **Onde a folha está salva, e com que nome,** vai em todo pedido (`sheetTold`, em `lesson/by-hand.ts`).
- **A conversa do dia fica no aparelho** (`keepChat`, em `device.ts`), por conta e por ano, e volta ao recarregar a página. Some à meia-noite e quando a pessoa sai da conta (`forgetChats`).
- **Acabou o pedido, a caixa é do professor de novo,** qualquer que seja a ferramenta (fim de `withClaude`, em `assistant.tsx`).
- **Uma ida quando basta uma.** Em cada ferramenta ele diz `next`: `end`, dando certo o pedido está atendido, ou `see`, quer ver o resultado. Com `end`, a página confirma que deu certo e responde ela mesma. Não deu? O motivo volta para ele. Duas perguntas no mesmo pedido: ele junta as respostas.
- **Quem entende é a chave do Painel (BN-DEC-226):** Assistente › Quem entende o pedido, em `painel_professores.assistente_caminho`. Em "Só IA", o padrão, `ask` manda tudo o que foi escrito ou falado por `byClaude`, e nenhuma regra da página é consultada. A escolha é feita nesse lugar só, por `isForClaude`: **regra nova da página entra depois dele, em `byPage`.**
  - **Fica na página:** botão, "desfaz" e, com algo esperando na tela, o sim e o não ditos sozinhos. "Certo" não vale como título.
  - **Em qualquer página, também na Nuvem,** quem decide é o agente (BN-DEC-227), e os arquivos são uma ferramenta dele (`files`, BN-DEC-229). Em "Grátis + IA", o que a página da Nuvem entende sozinha sai antes (`ask`, em `hand.ts`).
  - **No ao vivo,** nada começa antes de a frase acabar: metade de um pedido seria uma ida paga à toa.
  - **Sem resposta da IA** (`Unanswered`), segue por `byPage`, sem perguntar de novo, e `withoutClaude` avisa.
  - **Página aberta:** a pergunta de cada meio minuto (`?presente=1`), e a de quem volta à aba, traz a escolha.
- **Em "Grátis + IA", a página só age sozinha com certeza do pedido inteiro** (`readAlone`): o que só parece, pelo som ou por uma palavra, vai à IA. "Você quis dizer?" e "Era outra?" aparecem só quando a IA não responde (`guessed`).
- **Pergunta aberta não engole a resposta.** Com o robô perguntando algo (`asks`), a página só aceita o que é exatamente uma das opções (`cardsMeant`). Todo o resto vai à IA, com a pergunta e as opções na ordem da tela, e ela pode escolher uma delas (`choose`), menos a que grava ou apaga.
- **A página não pergunta para entender** (BN-DEC-227): se a ação da IA deixa algo em dúvida, `askedBack` devolve a ela o que falta e as opções. Leitura nova que pergunta algo que só o professor sabe marca `isOfOne`.
- **O que ele recebe da conversa:** as doze últimas trocas, também as que a página resolveu sozinha, com as opções oferecidas (`chat`, em `assistant.tsx`), e tudo o que está escrito na tela. Nota continua valendo só para quem foi citado no pedido ou nas três últimas trocas (`NAMED_IN`).
- **Ferramenta nova** é uma entrada em `assistant-tools-v1.ts` (nome, formato e para que serve) e o que a página faz com ela (`readAction` ou `obeyed`). O formato que ele recebe sai do mesmo esquema que o servidor confere.
- **O que o servidor recusa antes da página:** formato errado, e nota de quem o professor não citou. Se ele falou de um grupo ("quem está abaixo"), vale quem o Claude leu com `study` neste mesmo pedido.
- **O que a página recusa:** gravar o que ele preparou no mesmo pedido, também tocando em "Gravar"; oferecer turma que não é do professor; e a resposta que manda tocar ("toque em…", "não consigo"), que volta uma vez para ele fazer.
- **O que ele não alcança com o toque:** campo de nota, aluno, senha, o próprio robô, e o que tem `data-robot="off"`, que também não é lido. Use isso no que é só do professor, como os lembretes. Sair, apagar e esvaziar perguntam antes.
- **A conversa entre os passos** só cresce: o Claude recusa um histórico mexido. Ela vai e volta pela página, assinada com a chave que já existe, presa ao professor e ao ano, por dois minutos. Nada dela fica no servidor.
- **Limites** (`ROUNDS` e `LONGEST_MS`): dez idas e 60 segundos; depois, ele só pode falar. Cada ida entra no gasto do mês; o pedido conta um no dia.

- **O que ele aprende está em dois lugares.** O que é da escola, o responsável escreve em **Painel dos Professores › Assistente › Ensinar o robô**, uma regra por vez, e vale no pedido seguinte que for à IA (`painel_professores.assistente_ensino`, uma regra por linha). A regra entra na lista na hora, e o cartão diz "Salvo" quando o banco responde; se não gravar, ela volta para a caixa. O que é do portal fica nas ferramentas e nas regras. Não escreva ali frase por frase: se ele erra, falta uma ferramenta, um nome num botão ou um fato na tela. Para ele responder algo que hoje não calcula, a conta nova vai em `measures.ts` ou `answers.ts`. Os textos são os mesmos para todos: nada de professor, turma, aluno ou dia, porque isso desfaz o cache. O que o portal entende sozinho não passa por eles.
- **De onde é a pergunta:** da turma citada, da que está na tela ou, na página inicial, na semana e no mapa da escola, de todas. Um nome é procurado primeiro nela, depois nas turmas do professor e depois na escola.
- **O nome do aluno (BN-DEC-165):** quem é da turma na tela vem antes de alguém com o mesmo nome em outra turma. Se o microfone escreve "Alisson", que só existe no 6D, e na turma aberta há um Walisson, o robô pergunta: "Walisson" ou "Alisson de outra turma"? O toque fica guardado no aparelho (`learn`), e da próxima vez vai direto. Dois que se falam igual na mesma turma, como Tales e Thalles, são sempre os dois, e o professor diz qual. A regra de som é uma só, no portal e no servidor (`shared/teachers/sounds-v1.ts`).
- **O nome falado (BN-DEC-203):** é regra de som, e nunca uma lista de nomes.
  - **Letra de dois sons vale nos dois** (`IN_TWO_WAYS`, em `sounds.ts`): o W é V e U, o X é o de "xícara" e o de "táxi", o CH é X e K, o H do começo é mudo ou soprado, como um R, e o Y depois de consoante é "ai".
  - **O fim ninguém ouve** (`looseOf`, em `names-v1.ts`): falados, "Davi" e "David", "Valdemi" e "Valdemir", "Sibelly" e "Sibelyn" são o mesmo nome. Com os dois na turma, o robô pergunta. Escritos, continuam dois.
  - **Quem está na tela primeiro:** o som é comparado com a turma da tela; quem é de outra turma precisa ser bem mais parecido (`ELSEWHERE`) e vem com a turma ao lado, "Mikaelly, 6A".
  - **Só um pouco parecido vira botão, e nunca aluno:** acima de `sure`, ou quando um termina em "a" e o outro não ("Eduarda" e "Eduardo"), aparecem até quatro nomes para tocar.
  - **Nota de um nome que existe em duas turmas** (ou numa turma com duas matérias) pergunta qual, sem IA (`gradeApart`, em `hearing.ts`).
- **O professor pede e a página mostra (BN-DEC-175):** a resposta de um aluno, de uma lista de uma turma, de uma turma ou das aulas leva à página onde aquilo está, e o texto fica no balão. Na sala, quem responde ganha a luz de cima, com o valor sobre a cabeça. Na tabela, no cartão do aluno e na agenda, o robô ergue a lanterna (`pointing.tsx`): a luz sai da ponta dela, passeia por até cinco lugares na ordem da resposta e apaga em 4,6 s ou com um clique. Nada disso recebe toque nem prende a rolagem. O lugar é achado pelas marcas da própria página (`pointsOf`, em `assistant.tsx`: `data-student`, `data-mark-column`, `data-part`, `data-at`), e a coluna vem da conta (`columnOf`, em `answers.ts`). Pergunta de outro trimestre não troca o da tela, para nenhuma nota ir ao trimestre errado: a luz fica no nome. As medidas da lanterna estão em `robot/sizes.ts`, que não carrega o 3D.
- **Resposta ao que ele pergunta (BN-DEC-174):** "Qual Davi tirou 8,0?" e "De quem você fala?" se respondem com um toque ou em poucas palavras (`replies.ts`): pela ordem que está na tela ("o segundo", "a última"), pelo nome, pelo número da chamada ou com "nenhum". Na sala, cada aluno da dúvida traz a ordem dele, "1º", "2º". Só vale quando não se diz mais nada: com outra palavra, é outro pedido. "O 2" é sempre o da chamada; se a ordem apontar para outro aluno, o robô continua perguntando. "No segundo" é o trimestre. A IA não escolhe entre dois do mesmo nome, porque só o professor sabe qual é. Medido com 170 falas de um revisor que não viu o código, metade delas para derrubar ("foi o segundo não", "o primeiro o Davi Rocha", "foi seis"): 113 entendidas, nenhum aluno errado, e as outras seguem como pedido comum. Os casos ficaram em `tests/teachers/replies.test.ts`.
  - **"Sim", "não" ou o nome (BN-DEC-178):** "Você quis dizer?" também se responde com "sim" ("isso mesmo", "é"), "não" ("nada disso") ou o que está no cartão ("nono A", "a Jhenny"). Havendo mais de um cartão, o "sim" não escolhe, e ele continua perguntando. "Não" é "Outra coisa" e, sem esse cartão, encerra a pergunta. Em "Abri o 9A. Era outra?", o "não" deixa como está. Com notas esperando o "Gravar", o "sim" é da pergunta que está na tela, e nunca grava.
- **Turma que não é do professor (BN-DEC-201):** "Você não dá aula no 7º B", na hora e sem IA, no campo, no microfone e no ao vivo, também quando ela vem no meio de outras ("compara o 7A e o 7B": `strangerIn`, em `understand.ts`; a frase é `notTheirs`, em `answers.ts`). Falado, se alguma turma dele tem som parecido, a frase termina em "Você quis dizer?", com ela num toque. No ao vivo, conversa da sala que só cita a turma continua sendo só mostrada.
- **Corrigir a nota que espera ou a que acabou de ser gravada (`correction.ts`):** "não, foi a Camila", logo depois de "o Davi tirou 7", tira a nota do Davi e a põe na Camila. Até 01/01/2027 ela só somava a da Camila, e o "Gravar" mandava as duas. Vale escrito, no microfone e no ao vivo, de graça.
  - **Mexe na última dita ou em quem foi nomeado** ("não é o Davi, é a Camila", "não, o Davi foi 8", "tira o Davi", "não, oito e meio"); as outras ficam. "Foi a Camila também" acrescenta.
  - **Sem certeza, pergunta:** duas notas no mesmo pedido e "não, foi a Camila" mostra "Quem sai, para Camila entrar?", e nem "grava" passa antes da resposta. "Não, a Camila tirou 5", com outra nota, pergunta "Tiro a nota de Davi?"; sem o "não", é mais uma.
  - **O que não é lido inteiro vai ao Claude,** que agora recebe as notas que esperam, por turma e número, e tira uma com o valor "tirar". "Apagar" continua sendo a nota gravada.
  - **A barra diz de quem é cada nota,** até três ("Breno Figueira 8,0 e Camila Figueira 7,0"); de quatro em diante, quantas são.
  - **Depois de gravada, pergunta a troca inteira** antes de mexer: "Tiro o 7,0 de Davi, que volta a 6,5, e ponho em Camila?". Quem tinha a nota errada volta ao que tinha antes da primeira gravação, e não fica vazio se havia nota. Nada vai à escola sem o sim, as duas notas vão juntas, e "desfaz" volta as duas.
  - **Por quanto tempo:** enquanto gravar tiver sido a última coisa feita ali ou, com outro pedido no meio, por 2 minutos e só se a frase disser que é de nota ("a nota do Davi era da Camila"). Nota desfeita, mudada à mão ou de outra avaliação fica de fora. "Troca o Davi com a Camila", sem falar em nota, é de lugar na sala, e "apaga a nota do Davi" deixa sem nota.
  - **"Muda o Davi pra 9" é nota,** e não o número 9 da chamada. Medido com 11.788 frases guardadas e notas esperando: nenhuma trocou nota de aluno.
- **O que o som nunca faz:** trocar um número (nota é a que foi dita), dar segunda nota a quem já tem uma no pedido, ver turma onde nenhuma foi dita ("bom dia robô", "mostra o número 6"), fazer de uma palavra comum um aluno ("ele", "caiu": `COMMON`, em `names-v1.ts`), ou decidir por uma turma que não é do professor. Um nome só é procurado onde se diz um nome: depois de "o", "como está", ou antes de "tirou" (`isName`).
- **Nota com interrogação é pergunta:** "o Davi não fez a prova?" responde a nota dele. "O Davi tirou 8?" diz a nota que há ("Sim, Davi tem 8,0 em Prova." ou "Não, Davi tem 6,5", com o botão "Mudar para 8,0") e não lança nada; "o Davi tirou 8", de quem já tem 8, também só avisa (`heldLine`, em `assistant.tsx`, BN-DEC-188). Quando a nota muda, o cartão diz de quanto para quanto. Dois valores para o mesmo aluno num pedido só: o robô diz isso e não lança nada. As distâncias (`sure`, `UNSURE`) e a lista `SAYINGS`, em `soundalikes.ts`, saíram de 288 gravações com duas vozes, em fala normal, rápida, enrolada e com barulho, e de 170 pedidos bem escritos que não podiam mudar. Com 256 gravações de frases novas, que não entraram no ajuste, 227 saíram sem IA (189 na hora e 38 com um toque), contra 56 antes; em 6, o microfone perdeu a letra da turma e a resposta veio de todas daquele ano. De 588 pedidos que o microfone ouviu certo, nenhum abriu outra turma. Mexeu nelas, meça de novo com erros de verdade: os exemplos estão em `tests/teachers/hearing.test.ts`. Os nomes foram medidos com 126 nomes públicos, ditos por duas vozes, postos nas turmas de verdade, fora do repositório: 448 de 504 no aluno certo (37 com um toque), contra 300; 50 foram para a IA e 5 saíram no aluno errado: quatro de nome quase igual e um em que o microfone escreveu um número. A nota só entra depois de o professor confirmar quem é.
- **Dito só o ano, o robô pergunta qual turma:** em "nota 8 pra todo mundo do sétimo na prova", "da sétima série" e "pro sexto amanhã", a letra não foi dita. A palavra seguinte ("na", "pra", "tem", "série", "amanhã") não vira letra (`NO_LETTER`, em `soundalikes.ts`), e vêm os cartões 7A, 7B, 7C e 7D. "Sétimo a" é só o 7A: se o aluno não é de lá, o robô não procura outra turma parecida.
- **Quanto pesa** (medido em 01/01/2027, com o processador 4x mais lento, 11 turmas): entender leva de 1 a 75 ms por frase, e no ao vivo ela é relida a cada palavra nova. A primeira pergunta da visita leva até 0,25 s. O vocabulário inteiro são 59 KB comprimidos, dos 146 KB do portal sem as bibliotecas; em 29/12/2026 eram 3 KB. Uma escuta mais larga pede medida de novo: uma conta repetida em `waysOf`, que nenhum teste via, levou a frase não entendida de 70 a 280 ms. Pedido com mais de 120 palavras não passa pelo som (`WORDS`).
- **Duas matérias na mesma turma:** com a turma na tela, vale a matéria da tela. Na página inicial, a resposta traz as duas, e a nota pergunta "De qual matéria?" antes de ir para qualquer lugar.
- **Trimestre ou ano:** sem turma na tela e sem dizer qual, o robô pergunta, com dois cartões. Com uma turma, responde pelo trimestre da tela, e o ano fica num toque. Tocar num cartão não gasta IA: ele já leva a ação pronta, com as turmas da pergunta.
- **A conversa continua:** cada troca guarda o pedido, a ação e a resposta, sem nome de aluno. "Do ano", "e no 8A?", "e a Ana?" repetem a ação de antes com aquilo mudado. Pergunta que diz o que quer medir é outra e não herda nada; só "8A", ou "as notas do 8A", é uma turma para abrir.
- **Fala com travas e conversa do lado:** o que é som ou repetição sai no próprio portal, e a palavra esticada ("mostraaa") volta ao normal. O que foi dito a outra pessoa, a correção ("sete, não, oito") e a mudança de ideia são separados pelo Claude, pela seção "A fala na sala de aula" das regras. Numa nota, pedaço que pode ser aluno ou valor vira dúvida, e nada é lançado.
- **O preço:** o que é igual para todos fica guardado por 1 hora na Anthropic (`cache_control`, `ttl: '1h'`) e é relido por um vigésimo do preço. Gravar custa o dobro, uma vez por hora para a escola inteira.
- **De quem é o nome:** o servidor troca os de todos os alunos do ano, de qualquer turma, inclusive os de quem saiu (`maskerV1`). Quem só estudou aqui em outro ano vira "{ex-aluno 1}", e o nome volta na resposta; dito só por um nome, ele segue como foi escrito, porque pode ser qualquer palavra. Nos arquivos da Nuvem, também o nome sozinho é trocado. O nome completo de um aluno de outra turma vence o primeiro nome de um da turma aberta. No pedido falado, quem escreve o nome é o navegador: "Sofia" e "Sophia" viram os dois, e o robô pergunta qual.
- **De quem é a nota:** o servidor recusa a resposta que dê nota a quem não foi citado no pedido ou nas trocas de antes (`isOfWhoWasSaidV1`), e a página confere turma, avaliação, trimestre e valor. A nota vai para a turma de quem foi citado e só no trimestre que está na tela.
- **Limites conhecidos:** um nome tão diferente que nem o som acha vai como foi escrito. Uma avaliação por pedido.
- **Os muitos jeitos de dizer a mesma coisa** (`wordings.ts`): cada linha traz o que a página lê e, depois, como os professores falam. "Sumido", "vive faltando" e "não vem pra escola" viram "faltosos" antes de a pergunta ser lida, e por isso valem com turma, trimestre, avaliação, contagem e conversa que continua, sem mexer nas perguntas. Ensinar um jeito novo é acrescentar ali; só entra o que não pode querer dizer outra coisa. Boas maneiras ("por gentileza", "bom dia") e "na minha matéria" saem.
  - **De uma avaliação,** "quem foi mal na prova" é quem ficou abaixo de 60% do que ela vale (`belowIn`, em `measures.ts`), a mesma cor da nota na tabela. "Menos de 24 pontos", mais do que qualquer avaliação vale, é a soma do trimestre.
  - **Nota para vários:** "9 pro Davi e pra Camila", "o Davi e o 5 tiraram 8", "a Camila também" (`othersAt` e `severalAt`, em `understand.ts`). Número sozinho depois de um nome pode ser a próxima nota, e "o Davi e a Camila 8" pode ser só da Camila: os dois vão à IA.
  - **Várias turmas de uma vez (BN-DEC-184):** "onde ficam o 7A, o 7B e o 8C?", "quem tá abaixo no 7A e B?", "do 6A ao 6D", "quantos alunos têm os sextos e os sétimos?" (`listIn`, em `understand.ts`; os anos, em `placesIn`). A lista é lida como um lugar só, quando entre uma turma e outra só há vírgula, "e", "ou", "com", "do", "no", "o", ou o começo da pergunta repetido ("a sala do 7A e a sala do 7B"). Com qualquer outra palavra no meio são duas coisas, e vai para a IA.
    - **Só vale para perguntas.** Quando o pedido cita mais de uma turma, de qualquer jeito ("no 7A e no C", "do sétimo cê e do dê", "o 7A em vez do B", "o 7A e a minha turma", "o sexto e o sétimo"), nota, reserva, cancelamento e "abre" vão sempre para a IA (`isOfSeveral`), e o robô não procura uma turma pelo som: acharia uma e deixaria a outra.
    - **A resposta traz todas as turmas pedidas,** uma por uma, também quando são mais de cinco ou têm o mesmo número. Quem conta alunos de até cinco turmas diz quantos são em cada uma, e quem pergunta pelos melhores ouve ao menos o primeiro de cada uma.
    - **A conversa continua nelas:** "quem são os piores?", "e a média deles?", "nessas duas" e "e no total?" são das turmas da resposta de antes, mesmo com outra na tela. "Aqui" é a da tela.
    - **Medido em 31/12/2026:** 3.593 falas guardadas e 544 gravações de voz, sem nenhuma perdida ou trocada. Um revisor às cegas escreveu 1.870 frases para derrubar o robô: escrito, as listas saíram certas; falado, achou nota e reserva na turma errada, quase tudo já antigo, e as causas foram corrigidas. As frases estão fora do Git, em `.claude/voz-banco/frases-escritas/varias-turmas/`.
  - **Turmas lado a lado:** "o 7A tá melhor que o 7B?", "compara o 7A, o 7B e o 7C" e depois "e com o 8A?" (`comparedIn`). "Quem é o melhor do 7A e do 7B?" é do aluno, e "a maior turma, 7A ou 7B?" vai para a IA. "Quem são os outros?", depois de "e mais 7", acende todos na página.
  - **Só das faltas, só as faltas (BN-DEC-178):** "quantas faltas o Davi tem?", "ele sumiu?" e "frequência da Ana" respondem as do mês, sem o cartão inteiro (`of` da ação do aluno). Com outra coisa junto ("notas e faltas"), vem o cartão. De uma turma, quantas são e quem mais faltou. Dito um trimestre ou o ano, avisa que só tem as do mês.
  - **O que não é pergunta vai à IA** (`isOfNobody`, `isUnclear` e `isOfOthers`, em `questions.ts`): com verbo, alguém tem de ser perguntado ("foi mal", sozinho, é desculpa). "Em que prova", "mais que o Davi", "você é o melhor", "gente, alguém precisa de ajuda?" e "Davi, me mostra o caderno" não perguntam da turma nem do aluno. "E quem foi mal?", depois de "quem foi bem na prova?", continua na mesma prova e no mesmo trimestre.
  - **Nas notas,** "8 pros dois" e "três faltaram" são quantos, e não o número 2 ou 3 da chamada; "corrige o 8 do Davi" diz a nota errada; "8 não 9", falado, pode ser um nove; "um ponto pra todo mundo" é a mais. Tudo isso vai à IA.
  - **Reserva só com ordem clara** (`wished`, em `understand.ts`): todas as palavras têm de ser conhecidas, porque o cancelamento é feito na hora. "Só se chover", "o cabo do projetor", "depois de amanhã", "na segunda aula" e "não cancela" não reservam nem devolvem nada. Quem só pergunta ("quem reservou?", "tem livre amanhã?") vê a Agenda. Numa página de todas as turmas, sem dizer qual, vai à IA.
  - **Dia do mês ou outra semana** ("na semana do dia 23"): a IA manda `date` em `book`, e a aula procurada é só a daquele dia, até 35 dias à frente. Sem aula nele, o robô diz, e não reserva em outro.
  - **O robô confirma antes de reservar (BN-DEC-185):** ele acha a aula, abre a Semana nela e pergunta: "Projetor 1 para o 7A, amanhã, 08:20. Posso reservar?", com os botões "Sim, reservar", "Reservar Sala de vídeo" (ou o projetor, para quem pediu a sala), quando está livre na mesma aula, e "Não". Vale também falado: "pode", "reserva", "não". Nada é reservado antes do sim. Quando o que foi pedido já está todo reservado nas próximas aulas, ele oferece o outro (`otherFor`, em `bookings.ts`). Cancelar continua na hora, com "Reservar de novo".
  - **O que fica com a IA de propósito:** a história comprida com o pedido no meio, o dia de cada falta (o portal só tem as do mês), comparar dois trimestres lado a lado, somar ou tirar pontos.
  - **Medido em 31/12/2026:** em 1.134 falas do dia a dia, a página entendia 49% e passou a entender 88%. Três revisores escreveram perto de 5.900 frases para derrubar o robô e acharam 1.431 respostas grátis erradas, quase metade já antiga; sobraram 26, de frases raras. Um quarto, às cegas e com 450 frases novas, achou 9 erradas em 184 respostas grátis, 5 delas de reserva, e nenhuma ficou. As frases e o roteiro estão fora do Git, em `.claude/voz-banco/frases-escritas/falas/`.
- **Mudar aluno de cadeira (BN-DEC-197)**, em `src/teachers/home/seats/`. O pedido vira a ação `seat`, da página (`seatsIn`, em `said.ts`) ou do Claude. `seatsTold` (`plan.ts`) calcula o mapa como ficaria, com os nomes de lugar de `seatName`, ou responde quem senta onde; um ou dois alunos mudam na hora, com Desfazer (BN-DEC-213), e a turma inteira espera o sim; quem grava é o mesmo caminho do arrastar (`onArrange`). O robô troca os dois quando a carteira é de alguém; `free` é a vazia mais perto ou, na pergunta, quais estão vazias. "Ele", sem nome, só vale no mapa com uma carteira dividida: é quem chegou a ela por último (`him`).
  - A frase é lida inteira ou não é lida: com uma palavra desconhecida, vai à IA. Sem "de lugar", "troca o Davi pela Ana" fica com ela, porque pode ser de quem é uma nota.
  - "No lugar de alguém" é o lugar que a pessoa tinha no começo do pedido: "a Ana no do Davi e o Davi no da Ana" é uma troca só.
  - **Medido em 01/01/2027** com 270 frases escritas às cegas: na metade que não ajudou a ajustar, a página entendeu sozinha 36 de 80, todas certas, e não caiu em nenhuma das 55 armadilhas. Depois de aprender com elas, 127 de 160. Das 14.795 frases guardadas, nenhuma mudou de sentido.
- **A mesma nota em várias turmas (BN-DEC-214)**, em `src/teachers/home/many/`. O pedido vira a ação `grade` com `classes`, da página (`manyIn`, em `said.ts`) ou do Claude. `planOf` (`plan.ts`) diz, antes do sim, para onde vai, quantas notas mudam e onde não entra; `savedTold` (`told.ts`), o que aconteceu em cada turma.
  - A página só lê a frase se entender cada pedaço dela: a nota, para quem, as turmas, e um resto que seja o nome de uma atividade que existe. Sobrou palavra, é pergunta ou tem nome de aluno: quem lê é outro.
  - As turmas são gravadas pelo mesmo caminho de sempre (`keeper.ts`), cada uma por si, e entram no caderno do Desfazer como uma coisa só (`setManyMarks`, em `use-grades.ts`).
  - O plano é refeito na hora do sim: se alguma nota mudou enquanto o cartão esperava, ele mostra o novo e pergunta outra vez.
- **Criar atividade (BN-DEC-190)**, em `src/teachers/home/new-work/`. O pedido vira a ação `activity`, do Claude, e ela só preenche o cartão (`card.tsx`), com os campos da janela "Nova atividade" (`ActivityFields`, em `activity.tsx`). Quem grava é o professor, pela mesma chamada.
  - **Quem lê a frase é sempre a IA** (BN-DEC-227), com ou sem o cartão aberto. A página só conhece o sim e o não ao cartão (`replyIn`, em `replies.ts`).
  - **O cartão aberto é o contexto:** `known.work` e `assistant.work.draft`. O próximo `ask` é dele: primeiro o sim ou o não (`replyIn`), depois o resto. O Claude recebe o que está nele (`cardTold`). O que o robô diz é `lineOf`.
  - **Conversa sobre o nome:** vai ao Claude, que sugere em `ideas`; cada ideia é um botão com a ação pronta, sem gastar outra pergunta. O nome `apagar` tira o que está lá. Ensaiado num Sonnet, fora do site, com 35 falas de conversa.
  - **Os dias:** "dia 15" é o deste mês, ou o do próximo quando já passou mais de uma semana; "sexta" é a que vem chegando, e "sexta que vem", a da outra semana. Com uma data no cartão, "é sexta" é a sexta ao lado dela, e "dia 22", o do mês dela. Dia que não existe é pergunta. Fim de semana (`weekendsIn`) e dia sem aula do calendário (`daysOffIn`, pelo `hasSchool` da agenda) pedem confirmação. Sábado letivo não pede: as datas vêm do calendário da escola (`saturdays`), e sem calendário todo sábado é fim de semana. "No feriado mesmo" é um sim; "é feriado mesmo" não grava, porque pode ser de quem só notou agora.
  - **Medido em 01/01/2027** com 350 frases que um revisor escreveu às cegas: das 90 armadilhas, nenhuma virou atividade; dos 130 pedidos de criar, 62 saíram de graça e certos, 68 foram para o Claude e nenhum saiu errado. Das 8.735 falas guardadas, 3 viram "criar atividade", e as 3 pedem isso. As 197 que sobraram para o Claude foram ensaiadas num Sonnet com o texto das regras, fora do site: 99 dos 107 pedidos saíram iguais ao gabarito, os outros 8 só no jeito do nome ou numa dúvida, e uma das 90 armadilhas ("copia a atividade de cordel pro 7C") abriu o cartão. No site, no "2026 teste" e só por escrito: criar, pedir ideias, apagar o nome, soletrar, corrigir, confirmar o sábado, gravar em duas turmas e desfazer deram certo.
- **O que a página sabe de cor (BN-DEC-173):** quantas e quais são as turmas e quantos alunos têm (`sizesIn`), o que falta lançar (`blanksIn`), quando o trimestre e a recuperação final abrem e fecham (`termsIn`) e as horas do dia (`lessonsIn`), todas em `work-questions.ts`. Cada resposta traz tudo daquele assunto de uma vez, para servir a qualquer jeito de perguntar: "quantas turmas", "quais são" e "qual a maior" são a mesma resposta.
- **Em que sala (BN-DEC-180):** "qual é a sala do 7B?" (`roomsIn` e `roomsTold`), "em que sala eu dou aula na segunda?" e "onde é minha próxima aula?" (`lessonsIn`, com `rooms`: as aulas, cada uma com a sala). A sala é a de Painel › Turmas e salas; sem ela, o robô diz que a Secretaria ainda não informou. A aula de agora e a próxima sempre vêm com a sala.
  - **O mapa acende:** a resposta abre a escola em 3D, a luz sobe das salas perguntadas e o resto escurece (`shine`, em `school-scene.ts`); a placa mostra em dourado a turma de que se perguntou. Só com salas do andar de baixo, o de cima sai da frente. "Quais são as minhas turmas?" acende as de todas elas e, sendo as oito salas, a escola fica clara. Fica aceso enquanto a resposta está na tela: girar a escola e trocar de andar não apagam; um toque fora dela (`onPick` sem sala), outra página ou o X apagam.
  - **Com notas esperando o "Gravar",** ele diz a sala e pergunta antes se grava ou descarta (`askFirst`). "Gravar" e "Descartar" se tocam ou se falam; "não" e "deixa pra lá" só fecham a pergunta, e as notas continuam esperando. Nota que não pode ser gravada segura a página.
  - **"Sala" também é a turma:** "qual a melhor sala?" e "minhas salas" continuam sendo as turmas, "notas da sala" abre as notas e "abre a sala do 7B" abre a página. "Em que sala?" solto só responde quando a conversa é de uma turma ou das aulas; depois de outra coisa, vai para a IA, que recebe a sala de cada turma.
  - **Só nos jeitos inteiros de perguntar** (`inWays`), cada palavra no seu lugar: "que nota falta na turma" e "quem falta na aula" têm quase as mesmas palavras. Jeito que não está na lista vai para a IA, que custa pouco; resposta errada custa a confiança do professor.
  - **A conversa continua na turma da resposta que está na tela** (`isGoingOn`, `samePlaces`): na página de todas as turmas, "quantos passaram?" depois de uma pergunta do 7A é do 7A. Fechada a resposta, volta a ser de todas; e, se não havia ninguém na lista de antes, "quantos passaram?" é da turma inteira (`isNobody`). "Ele" e "dela" são o aluno de quem se acabou de falar.
  - **Toda contagem traz a porcentagem**, e por isso "quantos por cento" é a mesma pergunta que "quantos" (`countIn`). É de todos os alunos ou, do que aconteceu na recuperação final, de quem ficou nela (`countTold`).
  - **"O que falta?"** depois de um aluno é do aluno; "e os sem nota?" depois de quem ficou de recuperação é da recuperação. Com a recuperação final aberta, o que falta lançar é a nota dela.
  - **Ver é abrir:** "mostra a nota da Ana", "quero ver", "na tela" abrem o cartão do aluno ou acendem quem a resposta traz.
  - **Abreviações** ("qtos", "oq", "hj", "mt", "trab", "2tri") viram a palavra inteira antes de tudo (`SHORT`, em `speech.ts`). "C", "d" e "n" sozinhas também ("quem n fez"), menos onde são a letra da turma ou o número da chamada (`LETTER`).
  - **Medido** com quatro revisores independentes, cada um com frases suas. A primeira versão aceitava palavras soltas e, nos pedidos feitos para derrubar, errou 272 de 547 respostas grátis. Com os jeitos inteiros, foram 8 de 170 e, na última rodada, 4 de 161 (1 de 121 nas perguntas naturais), acertadas em seguida. Os casos ficaram em `tests/teachers/questions.test.ts`.
  - **No porão ou em cima (BN-DEC-211)** (`onFloor`, em `work-questions.ts`; `floor` nas ações `rooms` e `lessons`): "dou aula no porão?", "quem eu tenho lá embaixo?", "abre o porão", "o 9A é no porão?". O andar de cada sala é o de `SCHOOL_ROOMS`. Pergunta de turma diz quais ficam lá; de aula, os dias e as horas; e, sem nenhuma lá, onde elas ficam. "Embaixo" e "em cima" só são da escola com "sala", "turma", "aula", "quem eu tenho" ou uma turma na frase: sozinhos, são da página.
  - **O que não dá para responder, ela diz e oferece o próximo passo:** "abre arte", de quem não dá a matéria, traz as matérias ou as turmas do professor para tocar (`notTaught`, em `questions.ts`); turma que não é dele, as que ele tem no mesmo ano (`notTheirs`, em `answers.ts`). "Quantas faltas tem nessa turma?" e "me mostra o número 3", sem turma na tela, perguntam de qual (`whichOf`; `numberOfWhom`, em `hearing.ts`), e "do 7B" responde. Só pergunta quando a turma é tudo o que falta.
  - **Conversa leve** (`SMALL_TALK`, em `work-questions.ts`): "como você está?", "você tá aí?", "qual é o seu nome?", "quem te fez?" saem na hora, com uma linha curta e sem brincar com nota, falta, erro ou aluno (BN-DEC-206). Só o que se diz todo dia: o resto a IA responde, e não vira palavra nova aqui. "Tudo bem", sem pergunta e depois de uma resposta, só fecha o assunto.
  - **"Na prova ela tirou 2", "coloca 2 na nota da prova"**, logo depois de um aluno (`gradeOfHim`, em `hearing.ts`), é a nota dele, e espera o "Gravar" como qualquer outra. Depois de uma lista ou sem ninguém antes, a IA lê.
  - **"Deixa eu ver ele nas notas", "mostra o Davi na tabela"** (`inSheet`, em `hearing.ts`) acendem o aluno na tabela da turma, e não na página dele.
  - **Nome espalhado em palavras comuns** (`spreadIn`, em `soundalikes.ts`; `spreadOf`, em `hearing.ts`): "deixa eu ver a lua na raça" por "a Luana Raíça". É o último recurso, só quando nada do pedido fez sentido: o trecho inteiro, com as palavras juntas, contra os dois primeiros nomes de cada um da turma. Sempre pergunta; tocado o botão, da próxima vez vale na hora, menos em nota.
  - **Quem soa parecido** (`alikeIn`, em `soundalikes.ts`): para quem ler o pedido depois, os alunos (`{7A:12}`) e as turmas (`7A`) que soam como um trecho dele, as palavras desse trecho e a nota, de 0 a 1. É da turma na tela; sem ela, de quem está desenhado na resposta ou de todas as turmas do professor. Não vai nome nenhum.
  - **Turma espalhada** (`YEAR_SPREAD`, em `speech.ts`): "o nono a não ser" é o nono ano C, "o oitavo a noite" o 8D. Só logo depois da série, e nunca em "a não ser que", "a não ser o 9B".
- **Como o ano terminou (BN-DEC-171):** com a recuperação final aberta ou fechada, e sem um trimestre dito, "passou", "aprovado", "reprovou" e "ficou de recuperação" são do fim do ano, pelo mesmo cálculo da tela da recuperação (`readFinalsV1`, `GET …?finais=1`). Com um trimestre dito, ou antes de ela abrir, a página troca por quem está na média ou abaixo (`inTerm`, em `answers.ts`). "Aprovado" é na matéria do professor: o resto do ano e o Conselho o portal não mostra. O reprovado pelo regimento não faz recuperação e aparece à parte; "Não reprova" passa com qualquer nota, e Assistido fica sem resultado.
  - **A leitura** só acontece quando alguém pergunta (`Unread`, `withEnd`), e vale até o portal enviar alguma coisa à escola. É da escola inteira: 0,85 s em produção, e 2 s na primeira; turma por turma, seriam 0,45 s cada.
  - **Um pedido, uma coisa de cada vez:** "quem passou na recuperação" são as duas condições juntas; "quantos passaram e quantos ficaram de recuperação" são duas perguntas, e a resposta é o resumo (`endingIn`, em `questions.ts`, conta os "quem" e "quantos"). "Desses, quem passou?" junta as condições da pergunta de antes, em qualquer assunto; "e quem passou?", só depois de quem ficou de recuperação.
  - **A nota de cada recuperação** vem junto: "quanto a Ana tirou na recuperação?" responde trimestre por trimestre.
  - **Medido** com frases que dois revisores independentes escolheram para derrubar o robô. Na primeira versão, de 420 respostas grátis, 116 estavam erradas. Corrigida, com 355 frases novas, 3 de 157, e 9 em dúvida, acertadas em seguida. Os casos ficaram em `tests/teachers/questions.test.ts`.
- **Falhou, demorou ou recusou:** o robô diz se foi a internet ou a IA, e o pedido fica na caixa para tentar de novo. No log fica só o tipo da falha.
- **Modelo e custo:** o modelo é escolhido no Painel, entre os de `MODELS`, que guarda o nome e o preço de cada um. Mudou a versão, mude ali e em `ASSISTANT_MODELS_V1`. O gasto fica em `gradebook.assistente_uso`.

**Os pedidos guardados (BN-DEC-167).** Cada pedido vai para `gradebook.assistente_pedido` quando a resposta aparece (`tellAsked`, `POST …?registro=1`), sem ninguém esperar por ele: o que foi pedido, a resposta como o professor leu, quem entendeu, a ação, o custo e os tempos (abrir o microfone, falar, escrever, responder). "Obrigado", "gravar" e "desfazer" não vão. Apaga sozinho depois de 90 dias. Para treinar, comece por "O que melhorar" (abaixo):

- a mesma pergunta com outras palavras: ensine o jeito em `wordings.ts`;
- o que se diz em qualquer página: "mostre mais", depois de uma lista (`moreIn`, em `questions.ts`), "o que você sabe fazer?" (`HELP`, em `work-questions.ts`, com quatro exemplos que a página responde sozinha), "qual turma fica na sala 4?";
- uma pergunta que a página não sabe responder, muitas vezes na IA: ensine em `work-questions.ts` (turmas, aulas, prazos, o que falta lançar), `questions.ts` (notas, faltas, fim do ano) ou `understand.ts` (notas a lançar e páginas), e ela passa a sair de graça. Como se lê uma pergunta está em `question-text.ts`;
- palavra trocada pelo microfone que o som não resolveu: `SAYINGS`, em `soundalikes.ts`;
- jeito de falar que é só desta escola: "Ensinar o robô".

### As palavras da escola

O que só se diz assim nesta escola, e o robô já entende de graça. Trouxeram outra? Some aqui, na página e em "ENSINADO" ou nas regras do Claude.

| O que eles dizem | O que é | Onde está |
|---|---|---|
| porão | as salas de baixo, 7 e 8 (responsável, 01/01/2027: "a gente tem o costume de chamar as salas de baixo de porão") | `FLOORS`, em `work-questions.ts`; `ON_FLOOR`, em `answers.ts`; `floor`, nas regras |

Os textos têm nome de aluno: leia no banco ou no Painel, e nunca copie para o repositório.

### O que melhorar (BN-DEC-210)

Em **Painel dos Professores › Assistente › O que melhorar** ficam os pedidos que não foram bem, e também os que foram à IA, porque a página podia ter respondido de graça. Os parecidos vêm juntos, com o motivo, quantas vezes, de quantas pessoas e quanto custaram; ao abrir, o retrato de cada um.

**Saíram de graça,** no alto, diz quantos dos pedidos falados e escritos da semana a própria página respondeu, e as barras mostram até 12 semanas: tocar numa traz o número dela. É por aí que se vê se as correções funcionam. Conta tudo o que foi à IA, também o que é mesmo dela, e o que ninguém entendeu; não conta cartão tocado, que sempre sai de graça, nem arquivo enviado (`freeWeeksV1`, em `asked-v1.ts`). A semana começa na segunda-feira. Doze é o que cabe inteiro nos 90 dias guardados.

**O retrato** (`assistente_pedido.retrato`, `shared/teachers/moment-v1.ts`) é um campo só, de até 4 KB, na linha do pedido, e some com ela. Nada dele vai à IA. Na Nuvem, da pasta aberta vão só a profundidade e quantas coisas há nela, e do arquivo aberto, só o tipo: nome de pasta ou de arquivo nunca entra, nem como palavra desconhecida.

| Parte | O que guarda | Onde nasce |
|---|---|---|
| `at` | a página, a turma, a matéria, o trimestre, o aluno aberto como `7A:12`, a janela ou o tipo do arquivo aberto, e o que esperava o sim | `momentNow`, em `learning/moment.ts`, antes de o pedido mudar a tela |
| `read` | as palavras que a página não conhece, as que sobraram, e o que ela faria sem elas | `whyNot`, em `learning/why.ts` |
| `voice` | as outras versões do microfone e, no ao vivo, o silêncio até responder | o pedido falado |
| `device` | celular ou computador, sistema, navegador e a versão do site (o nome do arquivo publicado) | `learning/moment.ts` |
| `after` | desfez, fechou ou foi a outra página pela mão, até 30 segundos depois | `learning/after.ts` |

- **Como se sabe por que ela não entendeu:** depois da resposta, a página relê o pedido sem uma ou mais palavras, das menores retiradas para as maiores, até saber o que fazer. Sem "por obséquio", "quem está abaixo da média aí por obséquio" é uma pergunta conhecida. Só roda no que não saiu de graça, no tempo que ninguém usa, e para quando outro pedido começa. Aprende sozinha com o que a página aprender.
- **Palavra desconhecida** é a que não está em nenhuma lista da página (`unknownIn`). Ensinou um assunto com palavras próprias, lidas só por frase inteira? Junte-as em `OF_THE_REST`, senão elas aparecem aqui como desconhecidas.
- **O recado vem primeiro** (ferramenta `note`): é o que alguém pediu para contar a quem cuida do portal.
- **O motivo não é guardado:** é calculado na leitura (`reasonOfV1`, em `improve-v1.ts`), e por isso vale também para os pedidos antigos. O primeiro que servir, nesta ordem: a página faz e a IA disse que não; nome não achado; palavra desconhecida; falava do que estava na tela; palavras a mais; corrigiu; desfez; repetiu em até 30 segundos; ninguém entendeu; só a IA entendeu; demorou. A causa vem antes do que o professor fez por causa dela. As mesmas palavras são um caso só, do motivo mais forte.
- **No ao vivo,** um pedido pode ser feito antes de a pessoa acabar de falar e refeito inteiro. Fica só o inteiro, com a tela de quando ele começou e o custo dos dois: a página diz o número da linha de antes (`instead`), e o servidor a troca, se for da mesma pessoa e de até 5 minutos.
- **O pedido de antes** só aparece quando foi até 10 minutos antes.
- **Não aparece** o que é mesmo da IA (`study`, pensar sobre as notas), cartão tocado nem arquivo enviado.
- **Resolvido** marca as linhas do grupo (`resolvido_em`). Um caso igual, novo, vem sem a marca, e o grupo volta com "Voltou".
- **Copiar para a IA** leva até oito casos do grupo com cada aluno como `{7A:12}`, quem saiu da escola como `{ex-aluno 1}`, e o que parece nome e não é de ninguém como `(palavra)`; a tela diz quantas saíram. O nome do professor que pediu não vai.
- **Ensinar ao robô** começa uma regra com a palavra, em "Ensinar o robô". A IA passa a saber na hora, mas o pedido continua pago: para sair de graça, a palavra entra no código.
- **Medido em 01/01/2027,** na prévia, num processador quatro vezes mais lento, alternando as versões: a resposta grátis levou 430 e 453 ms antes, e 420 e 450 ms depois. O motivo fica pronto em menos de meio segundo no computador.
- **Abrir a tela** com 2.000 pedidos guardados, 450 alunos e 900 ex-alunos inventados leva 0,3 s no computador. São lidos só os 1.000 últimos que interessam.

**Para corrigir um grupo:**

1. Leia os casos todos, e não só o primeiro. O que eles têm em comum é o defeito.
2. Ache o lugar na lista de "Os pedidos guardados", acima. Palavra que só esta escola usa ("porão") é do código se é um lugar ou uma coisa da página, e de "Ensinar o robô" se só ajuda a IA a entender.
3. Escreva as outras maneiras de dizer o mesmo, no chat e no ao vivo, e o teste com nomes inventados.
4. Meça com as frases guardadas, antes e depois.
5. Publicado, marque "Resolvido". Se voltar, a versão do site no retrato diz se foi antes ou depois da correção.

**A chave, como foi feita em 30/12/2026.** Ela é como uma senha: quem gera e cola é o responsável, e nunca passa por conversa, issue ou commit. Para trocar:

1. Em `platform.claude.com`, na organização onde cai o crédito do plano Team (claude.ai › Configurações da organização › Cobrança › Créditos da API diz qual): **Chaves de API › Criar chave › Em outro lugar**. Conta vinculada: a conta de serviço `portal-do-professor`, com a função Desenvolvedor. Escopo: espaço de trabalho padrão.
2. Em `dash.cloudflare.com` › Workers & Pages › `ecossistema-escola` › **Settings › Variables and secrets**, em Production: o segredo `ANTHROPIC_API_KEY`.
3. Rode o deploy oficial (`workflow_dispatch`): segredo novo só vale na publicação seguinte.
4. Painel dos Professores › Assistente: "Inteligência artificial" diz "Pronta". Apague a chave antiga na Claude Platform.

Para desligar: "Assistente ligado", no Painel, na hora; ou apague a chave na Claude Platform.

## O conteúdo de aula (BN-DEC-200)

O robô escreve atividade, prova, plano de aula e texto, numa folha que o professor vê, muda e baixa em Word (`src/teachers/home/lesson/`).

- **Pedir:** escrever, criar, montar ou mudar folha, prova, atividade, plano ou texto vai sempre à IA (ação `lesson`, `sentToSheet`, em `assistant.tsx`), dito de qualquer jeito (BN-DEC-227). Quem prefere tocar tem **Criar prova ou atividade**, no clipe: aí é a página que pergunta o título, com dois botões, e começa a folha em branco.
- **Folha só com o título é para escrever nela,** com o título que ela tem. Com questões dentro, a IA decide se é nela ou numa nova (`of` vazio é a que está aberta). Uma folha em branco fora da tela não é usada para um pedido que traz outro título.
- **Coluna da nota ou folha:** quem decide é a IA, e só pergunta na dúvida de verdade. A da Nuvem passa adiante (`other`) o que é para escrever do zero; ela continua criando arquivo em branco, planilha e "a prova B desta".
- **"Só o cabeçalho por enquanto"** (`empty`): a folha nasce só com o título, sem ninguém escrever, e é salva assim. O que for pedido depois entra embaixo dele. Para uma folha feita a partir de um arquivo (a paralela, a adaptada), é o começo do pedido, e não o fim: ele lê, começa a folha e escreve.
- **O título** (`titles.ts`): "a primeira atividade de arte do sexto ano" sai no padrão da escola. Sem ele numa prova ou atividade, a folha começa na hora com o da escola (`usualTitle`): a avaliação do trimestre ou a próxima atividade, contada pelos arquivos de `ATIVIDADES <ano>/<romano> TRIMESTRE`, e o robô avisa que dá para trocar. Com a pasta de um trimestre aberta na Nuvem, valem o trimestre dela (`termOfPlace`) e os arquivos que estão nela. A turma vai no fim ("6º ANO C e D") só quando o professor diz e tem outras daquele ano. "Salva com o nome X" é o título: o arquivo tem sempre o nome dele.
- **Mudar:** por cima do texto, pelo menu de cada questão ou falando. "Desfaz" e "fecha" são da página. O resto vai à IA, também "esconde o gabarito", "duas colunas" e "faz caber em uma folha": o que foi ditado ou é para arrumar, ele escreve (`sheet`); o que é para inventar, manda à IA da folha (`lesson`), com o pedido inteiro em `wish` e a conversa. Ela devolve só as peças que mudam, e nenhuma das duas apaga o título. **Querer de volta o que já estava** ("a de antes era melhor, volta ela") é sempre `undo`, uma mudança por vez: ele vê o que havia antes da última (`toldPast`), e, se mesmo assim mandar escrever, a página recusa uma vez (`isOfPast`). "Não é isso, desfaz" é da página, sem IA.
- **Na Nuvem** (`filing.ts`, `folder.ts`): ao terminar de escrever, a folha vai sozinha para `ATIVIDADES <ano>/<romano> TRIMESTRE` da pasta do professor, do trimestre do título ou, sem ele, do que estava na tela. A pasta que faltar é criada. Plano e texto vão para a mesma pasta. **Pedida com uma pasta aberta na Nuvem,** ela fica nessa pasta, se for do próprio professor; no começo da Nuvem nenhuma foi escolhida, e na pasta de todos a prova seria vista por todos: nas duas, vale a do trimestre.
  - **Nunca por cima de outro arquivo:** com o nome ocupado, o novo ganha um número. O que ela mesma escreveu, ela atualiza dois segundos e meio depois da última mudança, e só o arquivo que mudou. Se alguém mudou o arquivo por fora, ela não escreve, diz isso, e "Salvar na Nuvem" faz outro.
  - **Desfazer,** no aviso ou falando, também de outra página, manda a prova e o gabarito para a lixeira da Nuvem, e a folha continua na tela. Dali em diante só volta para lá pelo botão. Desfazer a folha inteira leva os arquivos junto.
  - **O gabarito vai com a prova:** quem muda de nome ou de lugar um arquivo que tem um `GABARITO - …` ao lado muda os dois, pela mão ou pelo robô. Quem faz isso é o servidor (`keysOfV1`, em `cloud-changes-v1.ts`).
  - **Depois de salvar uma atividade,** o robô oferece "Criar a coluna da nota": abre o cartão da atividade nova, que ainda espera o sim.
- **O robô fica pequeno por cima da folha,** sem caixa de texto, como no documento aberto da Nuvem. Salva, o balão diz só "Pronto. Está na Nuvem, em III TRIMESTRE.", com os botões numa linha, e some depois de lido (`isBrief`).
- **Quem muda um arquivo de outra página** avisa a lista aberta da Nuvem (`tellFiles`, em `past.ts`).
- **No aparelho:** a folha fica guardada (`use-lesson.ts`) e volta quando o portal abre de novo.
- **No papel** (`paper.ts`, `document.ts`): as medidas ficam num lugar só. TURMA sai preenchida quando a folha foi pedida para uma turma só, e o nome comprido do professor tem os do meio abreviados, para os campos ficarem numa linha. Duas colunas entram sozinhas quando a prova passa de uma folha e economizam um lado; a conta de lados é aproximada, porque só o Word sabe onde a página quebra. Em Matemática, a resposta é espaço em branco, sem linhas.
- **O gabarito** é sempre outro arquivo (`GABARITO - …`), sem timbre. Um teste confere que a prova não leva resposta em nenhuma parte do arquivo.

O servidor:

- **O pedido** é `POST …?folha=1`, com o texto, a turma na tela e a folha que já está aberta, se houver (`LessonAskV1`, em `shared/teachers/lesson-sheet-v1.ts`). A resposta vem por partes, um JSON por linha: peça nova ou mudada (`put`), peça que sai (`drop`), a frase ao professor (`say`) e o fim (`end`), com o custo. `withChangeV1` monta a folha, na página e no servidor.
- **O botão do clipe começa sempre uma nova** (`startLesson`): a que estava lá vai para a Nuvem antes, se ainda não estava, e o robô diz.
- **O X fecha de verdade** (`closeLesson`): o que só está no aparelho é salvo na Nuvem antes, e, se não der, a folha fica e o robô diz por quê. O arquivo não sai da Nuvem. A que o professor tirou de lá volta pelo "Desfazer".
- **Ao abrir o portal, só volta** a folha que ainda não está na Nuvem como está aqui, ou a que estava na tela quando a página recarregou (`keptBefore`).
- **Arquivo apagado** pelo portal ou pelo robô (`hearDrops`, em `cloud-server.ts`) leva a folha com ele. Apagado no OneDrive, só se sabe ao gravar: nada é criado de novo sozinho, e o robô pergunta "Salvo de novo?".
- **Nome que já existe na pasta** ganha um número ("Pronomes 1"), ao criar e ao mudar o título (`named`, em `filing.ts`). O que foi gravado é anotado antes de o arquivo mudar de nome: sem isso, a página estranhava o próprio texto e dizia que outra pessoa mudou.
- **Uma folha é um arquivo só** (`writeOurs`, em `filing.ts`). A versão do arquivo muda também quando o portal dá nome a ele, e renomear a prova renomeia o gabarito. Por isso, recusado por versão, a página lê o que está lá: se é, letra por letra, o último que ela gravou, grava por cima com a versão nova. Se não é, outra pessoa escreveu: nada é passado por cima nem copiado sozinho, e o robô pergunta "Salvo esta folha em outro arquivo?".
- **Com a folha aberta,** "escreve aí a questão 1" é dela, "o título é X" muda o título, e "apaga isso" desfaz o que acabou de ser feito, sem esvaziar a folha. O pedido à IA leva as últimas trocas da conversa (`before`), com os nomes trocados por marcas.
- **Mudar de lugar e duplicar** (`puts`, em `by-hand.ts`): `n` com `after` leva a peça para depois de outra, como está. Se nada mudou na folha, o robô fica sabendo, e não diz que mudou.
- **Laboratório** (BN-DEC-230) é o nome da tela (`lesson-page.tsx`).
  - **Como fica** (`as-printed.tsx`): as páginas do próprio arquivo que está na Nuvem, desenhadas pela Microsoft, com quantos lados dá, colunas, espaço e o gabarito. Não é uma imitação do papel. Com a folha mudada, as páginas de antes ficam até as novas chegarem. No computador largo, ao lado de onde se escreve; nos outros, na chave "Montar" e "Como fica". Sem a Nuvem ligada, não aparece.
  - **Título** num campo à vista, com "Usar o título da escola" quando é outro (`isOfSchool`, `usualTitle`).
  - **Valor** (`worth.ts`, BN-DEC-231): o da folha fica na peça do título, e o de cada questão nela. A soma é feita aqui, e nunca pela IA; o que não fecha aparece, sem travar nada. No papel, vai no campo VALOR, em cada questão e no gabarito.
  - **Histórico** (`story.ts`, `story-drawer.tsx`): o que mudou é lido da folha de antes e da de depois, e não dito por quem mudou; fica quem foi e a hora. "Voltar para aqui" também é uma mudança, e por isso nada se perde. Vai com a folha no aparelho, até 400 mil letras, e volta ao recarregar.
  - **O que a mão faz, o robô faz:** `sheet` com `back` volta a um ponto do histórico, que vai no pedido (`toldStory`).
- **Cada peça tem um número só dela,** que não muda quando ela sai do lugar. O Claude fala da peça pela posição, e vê ao lado o número da questão: "tira a dois" é a questão 2, e não a segunda peça.
- **Conferido linha a linha** (`lesson-sheet-v1.ts`, no servidor): quatro alternativas diferentes, letra certa que existe, peça que existe. O que está fora disso não aparece. Se faltou questão ou a resposta foi cortada, o servidor pede mais uma vez, só o que falta; se ainda faltar, `isWhole` é falso e a página avisa. **Conta errada ele não descobre:** quem confere é o professor.
- **Os nomes:** o do aluno vira `{P1}` e volta igual, como na Nuvem. Como uma aula também fala de gente, um nome sozinho só é trocado quando é o primeiro nome de um aluno do professor: "era Vargas", "Dom Pedro I" e "Cecília Meireles" vão como estão. Dois nomes do mesmo aluno são sempre trocados, de qualquer turma e também de quem já saiu. Se ele quer o nome num texto novo, como o de um personagem ("um menino chamado Pedro"), é esse nome que sai.
- **As regras** ficam em `lesson-sheet-rules-v1.ts`, separadas das do robô, para cada nota lançada não pagar por elas.
- **Tempo e custo:** até 90 segundos. O esforço do modelo é médio, e não mínimo como no resto, porque ele resolve cada questão antes de escrever. No ensaio, com o Sonnet, um pedido comum levou de 5 a 11 segundos e custou perto de US$ 0,008; o valor certo sai dos primeiros pedidos no ano de teste.
- **Fechou no meio?** O Claude para na hora, e o que já foi escrito é pago: o custo é contado pelo tamanho do texto.

## O clipe: as notas de um documento (BN-DEC-177)

O clipe, na caixa do robô, tem a voz ao vivo, a resposta em voz alta, **Criar prova ou atividade** (a folha, acima) e, para as notas, três escolhas: **Tirar foto** (só no celular, com a câmera dele), **Escolher foto** e **Documento**. Excel, Word e PDF com texto são lidos no próprio navegador (`src/teachers/home/papers/`), sem IA e sem custo. A foto, e a página de PDF que é foto, o Claude copia (BN-DEC-182). Cada nota fica no lugar, à espera do "Gravar", como as que o professor dita. Enquanto lê, o robô pega a folha e passa a luz do olho pelas linhas (`read`, em `robot/moods.ts`); o documento, que é lido na hora, espera uma passada.

| Peça | O que faz |
|---|---|
| `clip.tsx` | o botão e as três escolhas |
| `open.ts`, `file-kind.ts` | dizem o que o arquivo é pelos primeiros bytes, e não pelo nome, e recusam o resto |
| `workbook.ts`, `word.ts`, `pdf.ts` | transformam cada tipo em linhas e colunas de texto (`Grid`): o Excel com o SheetJS, o Word com o `zip.ts`, o PDF com o pdf.js e a posição de cada palavra na página (`places.ts`) |
| `photo.ts`, `pictures.ts` | deixam a foto em pé e com 2.000 px no lado maior, ainda no aparelho, com outra menor para achar as linhas; pedem a cópia e a transformam em linhas e colunas |
| `paper-photo-v1.ts` (servidor) | o que o Claude deve copiar e onde deve achar cada linha, quem pode pedir e quanto custou |
| `paper-view.tsx` | a foto no lugar da sala enquanto as notas são conferidas; no celular ela fica parada sobre a lista |
| `where.ts`, `light.ts` | em que lugar da foto está cada linha, e a luz que vai do aluno para a linha e da linha para o aluno |
| `zoom.ts` | a foto de perto com um toque, e de perto ou inteira com dois dedos |
| `lists.ts` | acha as listas: nomes, número da chamada, título das colunas, metades lado a lado |
| `who.ts`, `cells.ts` | de quem é o nome e o que está escrito na célula |
| `paper.ts` | a turma, o trimestre, a coluna e a avaliação |

- **Vale o que está escrito, e não o que está na tela.** A avaliação, o trimestre, a matéria e a turma vêm da coluna, do título ou do nome da aba. A tela só responde quando a folha não diz nada.
- **O que não é certo vira pergunta.** Nome que serve para dois ("Quem é “Ana” (8,0)?"), mais de uma coluna de nota, coluna que só em parte é conhecida ("REC. AV1", "3ª avaliação"), lista de outra turma, matéria ou trimestre, menos de sete nomes em cada dez da turma. "8/10", "7 ou 8", nota riscada sozinha e duas notas para o mesmo aluno ficam em "Para corrigir", com o que está escrito e as opções para tocar. Nota acima do máximo, também.
- **O nome** é certo quando todas as palavras escritas estão no nome do aluno, na ordem, a partir da primeira, e em nenhum outro da turma. Acento e som igual ("Thiago" e "Tiago") não contam; letra trocada ("Tigao") e sobrenome que não bate são sempre pergunta. O número da chamada só desempata quando está certo em todas as outras linhas e não há ninguém de fora por perto: entre quem saiu e quem chegou, cada um pode estar com o número de outro.
- **Ninguém some calado.** Antes da lista aparecem "Não são do 6A", com os nomes que ninguém reconheceu, e "Sem nota na folha", com quem é da turma e não tem nota ali. Folha com dois nomes por linha ou com notas fora da linha dos nomes não é lida, e o portal diz por quê.
- **A foto (BN-DEC-182)** sai do aparelho em JPEG, com umas centenas de KB (`POST /api/gradebook/teachers-paper`). O Claude só copia a folha, uma linha para cada linha e sem adivinhar; de quem é cada nota, quem diz é o portal, com as mesmas regras dos documentos. Algarismo que pode ser dois vem com os dois ("1,0 ou 7,0") e fica em "Para corrigir". O modelo é sempre o Opus, e não o do Painel: dos sete medidos, é o que não troca nota de linha ([`LIMITES.md`](../infra/LIMITES.md)). Cada foto conta como um pedido do dia e entra no teto do mês. O log guarda só o tipo da falha.
- **A luz na folha (BN-DEC-183).** Passar o mouse ou tocar num aluno da lista acende a linha dele na foto e escurece o resto; na foto, destaca o aluno na lista. Também vale para quem está sem nota na folha, para o campo em que se digita e para a pergunta "Quem é?". O lugar das linhas é uma segunda pergunta ao Claude (Sonnet, com a foto de 1.100 px), feita junto com a leitura e uma vez por foto; o portal casa as duas respostas pelos primeiros nomes, na ordem. Se ela falha ou demora mais de 1,5 s depois da leitura, a conferência segue sem a luz. Daí em diante nada é pedido e nada da página é refeito: só a luz muda de lugar, no quadro seguinte da tela (uns 0,02 s depois do mouse, também num computador seis vezes mais lento).
- **PDF de scanner:** a página que é foto vira imagem no aparelho (`isPhoto`, `photographed`), até seis por arquivo. O preto e branco das impressoras precisa de um decodificador do pdf.js, que a CSP só deixa rodar em JavaScript (`useWasm: false`); ele é achado pelo nome, em `assets/pdfjs-<versão>/` (`vite.config.ts`).
- **O arquivo no Painel (BN-DEC-179):** o que veio de cada arquivo é guardado como qualquer pedido (`tellAsked`), e o arquivo vai junto (`POST /api/gradebook/teachers-paper?registro=1`, `papers-v1.ts`), para o bucket privado `teacher-papers`, no armazenamento do Supabase. Só o Painel abre (`GET …teachers-panel?arquivo=`). Depois de 90 dias saem os dois, quando alguém faz um pedido ao robô ou a administração abre o Painel: antes o arquivo, e a linha só quando ele já saiu. Nenhum pedido vai para a cópia de segurança, que guarda por anos. Sem ninguém das turmas do professor (`isForeign`), nada sai do aparelho; com só alguns nomes da turma, só depois que ele diz de qual turma é.
- **Uma avaliação de cada vez.** Com três colunas, o professor manda o arquivo de novo para a segunda.
- **Limites:** 25 MB por foto, porque ela é diminuída no aparelho e a dos melhores celulares não passa disso; 10 MB por documento, porque a lista de uma turma não chega a 1 MB, e 60 MB depois de aberto, porque uma planilha pintada até a última linha é pequena no disco e trava o celular. De cada planilha, as primeiras 400 linhas e 80 colunas.
- **Peso:** nada disso é baixado antes de alguém escolher um arquivo. Depois, 160 KB para o Excel, 10 KB para o Word, 560 KB para o PDF e até 190 KB a mais para o de scanner, uma vez por semana. A foto não baixa nada.
- **Banco de documentos inventados:** `.claude/doc-banco`, no computador do responsável, com 88 arquivos feitos pelo Excel, pelo Word e pelo navegador, e a resposta de cada um. Em 31/12/2026, nenhuma nota foi para o aluno errado. Um revisor independente achou outros 12 jeitos de errar calado, quase todos no título da lista e nas colunas do PDF; os casos ficaram em `tests/teachers/papers.test.ts`. Mudou a leitura, rode os dois.
- **Banco de fotos inventadas:** `.claude/foto-banco`, com 149 fotos e o que está em cada uma: folha impressa, caderno e diário, torta, com sombra, de lado, foto de tela, rasura, e 48 com algarismos e letra corrida de coleções públicas de gente escrevendo mal. As leituras de cada modelo ficam em `medir/`, para conferir uma mudança nas regras sem pagar de novo.

## Página viva (BN-DEC-194)

Quando a pergunta ao robô não tem uma tela própria, a resposta é desenhada na hora, no palco da página Hoje. Fica em `src/teachers/home/living/`.

- **O pódio (BN-DEC-223):** com mais de um aluno, o primeiro fica no meio com a 3x4 (`isTall`, em `Face`), lida à parte das fotos quadradas. Enquanto ela não chega ele fica quadrado, e sobe ao degrau dele quando ela vem.
- **Não há tela por pergunta.** `drawn.ts` recebe o que foi contado (quem foi olhado, quem entra na resposta e a medida) e escolhe o desenho pelo tipo do número. Pergunta nova com uma medida que já existe não pede código.
- **Três desenhos:** vários alunos (fotos no palco e um cartão de cada, por turma; até 8, uma linha de cada, ao lado das peças; acima de 24, oito por turma e "Mais"); um aluno só (`one-page.tsx`: notas, ano, faltas, lugar na turma); e turmas (`lit-school.tsx`: a escola aberta, pequena, com a luz da sala acendendo). A escola é uma foto tirada do mapa 3D que já existe, em dois quadros parados. Sem 3D, ou antes de ele chegar, fica a foto do telhado.
- **A resposta é um painel (BN-DEC-220).** Embaixo do palco vêm as peças (`pieces.ts`): de que turmas são, quem subiu e quem caiu, ao lado da média da turma, onde estão entre todos, avaliações, faltas, o que falta lançar. Cada peça traz a frase do robô em cima do desenho. Quais aparecem vem da medida e do que há para contar: no máximo quatro, e peça sem nada a dizer não existe. Peça nova é uma função a mais em `pieces.ts` e um nome em `board.tsx`; não se escreve tela por pergunta.
- **Tocar numa peça mostra só aquilo (BN-DEC-225).** Cada peça diz em `choices` quem ela separa (`Choice`, em `pieces.ts`): a turma, quem subiu, caiu ou ficou na mesma, quem está abaixo, quase lá ou no mínimo, quem tem falta, quem está sem nota ou não fez. Com o mesmo `id` de uma barra, a barra vira botão; sem desenho próprio, vira um botão embaixo, com quantos são. Parte sem ninguém, ou com todo mundo, não é botão (`piecesOf`).
  - **O número da peça e os cartões saem da mesma lista** (`who`). Peça nova que conta alunos põe ali quem são, e nunca só quantos.
  - **Quem foi escolhido fica guardado no passo** (`only`, em `steps.ts`, por `tellBesides`), como os detalhes: a página é a mesma, e "voltar" volta de página. Trocou o trimestre e a escolha ainda existe, ela continua; se não existe, aparecem todos.
  - **A parte tocada não sai de baixo do dedo,** mude o que mudar acima dela (`held`, em `many.tsx`). No celular, os cartões vêm logo embaixo da peça tocada, e as outras peças depois deles.
  - **Por voz ou por escrito:** "só os do 6A", "só quem caiu" e "volta todo mundo" fazem o mesmo (`moreIn`, em `called.ts`, junto do "mais detalhes"). É preciso o "só" (ou "apenas", "somente"), e toda palavra tem de ser conhecida: com mais alguma coisa no pedido, é outra pergunta.
- **Os números das frases são da página,** de graça. A IA só escreve quando a pergunta já foi a ela: se o que escreveu é de quem está na tela (`isOfIt`), vai para a página, e não para o balão, também quando ela pediu as notas antes de responder (`study`). `guideOf` reparte por frase e por ponto e vírgula: a de um aluno, no cartão dele, que abre; a de um assunto, mesmo de vários alunos, na peça do que ela diz primeiro; o que não tem lugar, embaixo do título. A tela vai até a primeira coisa escrita.
- **O pedido seguinte muda a mesma página.** "Fale sobre eles", "mais detalhes" e "mostra isso na página" (`wantsMore`) abrem os detalhes de cada aluno, sem IA. O que foi aberto fica guardado no passo (`tellBesides`, em `steps.ts`), e "volta" traz igual. Trocar o trimestre tira o que a IA escreveu, que era do outro.
- **O número grande nunca fica atrás das fotos:** os dois dividem a largura do palco (`--ems` é o tamanho do número escrito, `--wide` o das fotos). Mudou um dos dois? Confira com 1, 2, 3 e 5 fotos, com "7,5", "52,5" e "100,0", de 361 a 1920 px.
- **Alunos citados pelo nome, dois ou mais,** ficam lado a lado na mesma página (`besideOf`, em `answers.ts`), com quem tem mais em primeiro. Na tabela não, para a nota que está sendo digitada não sair da vista. "Compara o 4 com o 7 do 8A" e "quem foi melhor na prova, o Davi ou a Camila?" saem de graça (`side-by-side.ts`); com mais alguma coisa no pedido, vai à IA. Trimestre ainda sem nota não é empate: a página diz isso e compara pelo último que tem. Número que ninguém tem: "Não há nº 9 no 6C".
- **Quem já tem tela continua nela:** na tabela da turma, o aluno daquela turma abre no cartão branco; a turma que está à vista responde ali mesmo; pedir para abrir uma turma abre a Sala; notas esperando para gravar não deixam a página mudar.
- **O número da chamada** fica pequeno em cada cartão: "nº 30" embaixo da turma ou, numa lista em ordem, "6D · nº 30", longe do "1º". Serve para pedir quem tem um nome que o microfone não escreve: "o 30", "número 30 da 6D", "abre o 30 do 6D" (`calledOnPage`, em `called.ts`). Com dois do mesmo número na tela, o robô pergunta qual.
- **Quem está desenhado vem primeiro** (`shown`, em `Known`): um nome, escrito ou só parecido, é antes de alguém da resposta e depois dos outros. Sem ninguém com aquele nome: "Não achei “…”. É um destes? Se não for, diga a turma e o número."
- **Cada resposta é um passo do navegador** (`steps.ts`, `#resposta-3`): "volta", falado ou pelo botão do telefone, mostra a anterior, contada de novo com as notas de agora. A que ficou menos de 4 segundos na tela dá lugar à seguinte e não vira passo.
- **O trimestre é o da resposta, só nesta página:** no alto fica marcado o que foi perguntado, e escolher outro ali refaz a pergunta nele. O resto do portal continua no trimestre em que estava, para nenhuma nota ir ao trimestre errado (BN-DEC-175); "Abrir nas Notas" e "Ver na Sala" abrem no da resposta.
- **O fundo é o da hora** (manhã, tarde, noite); resposta de quem precisa de ajuda é vermelha a qualquer hora, como o "em alerta" da página Hoje.
- **Poucas camadas no celular:** cada peça com animação em curso é uma camada na memória de vídeo, e a que segura o fim dela (`both`) continua sendo para sempre. Aqui a entrada é `backwards`, e numa lista de fotos quem entra é a lista. Com 132 alunos, caiu de 212 camadas para 22, num celular com 128 MB.
- **No computador, o robô tem uma faixa só dele** no pé da tela: o que passa por baixo some antes de chegar nele (`.la::after`).
- **As fotos vêm antes:** com a página parada, `bringPhotos` guarda no aparelho as que faltam, para aparecerem junto com a resposta.
- **Redesenhou o portal? Redesenhe aqui também.** Para conferir, no celular e no computador: "quem está a mais de 16 pontos do mínimo nas minhas turmas?", "quem tem 5 faltas ou mais?", "quais são os 5 melhores alunos?", "qual turma tem mais faltas?", "como está o 9A?", "abre o aluno 3 do 8A", "fale sobre eles" e "volta".

## Página desenhada pela IA (BN-DEC-228)

Quando ver ajuda mais do que ler, a IA desenha a página da resposta com a ferramenta `show`. Não há telas prontas: há **caixas que se encaixam**, e cada página nasce do pedido. Fica em `src/teachers/home/composed/`, e abre como um passo do navegador, igual à página viva.

| Arquivo | O que tem |
|---|---|
| `shared/teachers/shown-v1.ts` | a forma da página e o leitor, que é o mesmo no servidor e na página: o que está fora da forma some, e o resto fica |
| `shared/teachers/grows-v1.ts` | o que dá para mostrar do que já foi escrito: só caixa inteira |
| `server/…/teachers/show-tool-v1.ts` | a ferramenta como a IA a lê |
| `composed/series.ts` | conta o que ela pediu, com as regras das respostas do robô |
| `composed/claims.ts`, `facts.ts`, `truth.ts` | confere número e nome de cada frase |
| `composed/compose.ts`, `show.ts`, `pages.ts` | junta tudo, abre ou muda a página, guarda as da visita e diz à IA o que ficou e o que saiu |
| `composed/box.tsx`, `draws.tsx`, `composed.css` | as caixas, os desenhos e a aparência |

- **Uma caixa** tem título, texto, lista, tabela de palavras, emoji, um desenho, uma pergunta (`ways`) ou outras caixas (`has`), arrumadas de sete jeitos (`flow`). O material (`look`), a cor (`tone`), o tamanho e a largura valem para qualquer uma. Por isso uma peça nova serve logo para todas as combinações.
- **Desenho novo** é uma função em `DRAWN`, que recebe qualquer coisa contada, mais o nome em `DRAWS_V1`, a largura mínima em `NEEDS` e meia linha em `ABOUT_SHOW_V1`. Ele só usa `--on`, `--hot`, `--low` e `--fine`, para servir na lousa, no papel e em qualquer cor.
- **A conferência dos números** (`claims.ts`, `facts.ts`, `truth.ts`). Cada número tem dono e unidade. `{a.1.v}` só vale na frase de quem ele é, e "faltas" não serve para pontos. Número que a IA escreve por conta própria, em algarismo ou por extenso, tem de ser um que a página conhece, da mesma coisa e da mesma pessoa; com dois alunos na frase, só por referência. A frase seguinte continua sobre quem foi citado, e a nota ao lado de uma linha é de quem está nela. Caem também "metade", "o dobro", "o 3º da turma", "subiu" para quem caiu e o nome escrito sem `{8A:4}`. Não é conferido o que não fala de aluno, turma ou nota ("em 1789", "10 minutos", "grupos de 4"). A frase que não passa some, e a IA é avisada.
- **Ele ou ela:** os nomes vão trocados, e a IA não sabe. Ela escreve `{8A:4|ele|ela}`, e a página põe a palavra do cadastro; a frase que chama um aluno de "ela" cai. Cai também a que afirma sobre um aluno o que nenhum dado mostra ("está distraído"); como pergunta ou sugestão, passa.
- **O que não tem resposta certa não é contado** (`refuse`, em `series.ts`): faltas por trimestre, avaliação "no ano", condição fora de alunos. Melhor sem o desenho do que com um errado.
- **Pergunta da página:** com uma só, o toque já responde; com várias, aparece "Responder". A resposta vai à IA como fala do professor. Opções sem pergunta são atalhos.
- **Aparece enquanto a IA escreve:** com `?partes=1` a resposta do servidor vem em linhas (`growingV1`): os pedaços do `show` e, no fim, a resposta inteira. Página antiga, sem o `partes`, recebe tudo de uma vez, como antes.
- **Enquanto é escrita, nada se mexe:** a caixa entra inteira, embaixo das outras. Etapas, escolhas e frente a frente esperam ficar completas, porque mudariam de lugar. O teste confere a cada letra.
- **Não abriu?** Sem nada que dê para mostrar, `showPage` responde que não foi feito, e a página de sempre responde.
- **Mudou a ferramenta ou o texto dela? Confira às cegas:** peça a outra IA, que só leia a descrição, as páginas de uns 12 pedidos, e olhe uma por uma. Foi assim que apareceram os piores defeitos.

## A Nuvem (BN-DEC-195)

A pasta de cada professor no OneDrive da Secretaria, dentro do portal: `src/teachers/cloud/` na tela, `server/gradebook/application/teachers/cloud/` no servidor, `/api/gradebook/teachers-cloud` e `/teachers-cloud-file`. No Centro, Painel dos Professores › **OneDrive** (`src/features/teachers/cloud.tsx`, `/teachers-cloud-panel`).

**Para ligar:** Painel dos Professores › OneDrive › escolha a pasta que tem as dos professores (`PEDAGÓGICO › PASTA DOS PROFESSORES`; há outra com o mesmo nome em `PROJETOS COM IA`, e as planilhas de notas ficam fora das duas); confira de quem é cada uma, confirme as sugeridas e troque o que se ligou errado; ligue "Nuvem ligada no portal". Quem não tem pasta ganha uma em "Criar pasta". Para abrir no Word e no Excel, a pasta precisa estar compartilhada com a conta da pessoa no OneDrive ("Compartilhada com a conta" diz se está); no portal ela funciona sem isso.

### A trava

O aplicativo alcança o OneDrive **inteiro** da Secretaria, também as planilhas de notas. O que impede um professor de sair da pasta dele:

- **O pedido nunca diz qual é a pasta.** Ela é a da conta que entrou (`enterCloudV1`, `folders-v1.ts`).
- **O pedido traz o caminho de ids até o item,** e o servidor relê esse caminho inteiro, de uma vez, em cada pedido: cada um tem de estar dentro do anterior, o primeiro dentro da pasta do professor, e ela dentro da pasta que a escola escolheu (`followV1`, `trail-v1.ts`). Vale para a origem e para o destino. Nada é comparado por nome nem por endereço, e o que é de outro OneDrive (um atalho) não existe aqui.
- **Toda operação nova passa por ali.** `tests/gradebook/teachers/cloud-v1.test.ts` tenta sair por cada uma: id de outra pasta, mover para fora, a pasta de outro professor, a dos professores antigos. Criou uma operação? Some a tentativa.
- **O que foi enviado por outro professor, ou compartilhado no OneDrive,** começa no próprio item, é só para ver, baixar e copiar, e só vale enquanto continuar na pasta de quem enviou ou compartilhado com a conta.
- **Na pasta mostrada a todos** o professor também envia e cria, mas só muda o que ele pôs ali pelo portal (`nuvem_de_todos`, gravado quando o item chega). O resto, também o que a Secretaria pôs pelo OneDrive, não tem dono no portal e ninguém o muda por ele. Uma pasta só sai do lugar se tudo dentro dela for de quem pediu, e "substituir" só vale por cima do próprio arquivo. Em `trail-v1.ts`, `changes` diz qual das três regras vale: `all`, `own` ou `none`.
- **Nenhum endereço da Microsoft que abre sem conta chega ao navegador:** o conteúdo passa pelo servidor, também no envio, em partes de 5 MB, e o endereço de envio vai e volta cifrado. Só imagem, som e vídeo abrem no nosso endereço; HTML, SVG e o resto, só como download.
- **Gravar por cima** só vale para a versão que foi lida (`If-Match`): se alguém salvou antes, nada muda e a página avisa.

### O que dá para fazer

| Pedido | Como |
|---|---|
| Pasta nova, enviar arquivos ou uma pasta inteira | botões, ou soltar na página; até 2 GB por arquivo, dois de cada vez; o envio continua enquanto o professor usa as outras guias |
| Ver sem sair | imagem, som, vídeo, texto e PDF (com o pdf.js); Word, Excel e PowerPoint de até 2 MB viram PDF na Microsoft |
| Abrir no original | "Abrir no Word" abre o site da Microsoft em outra guia, com a conta do professor |
| Renomear, mover, copiar, arrastar, versões anteriores | menu do botão direito, três pontos, ou o dedo parado no celular |
| Baixar uma pasta inteira | um .zip montado enquanto sai, arquivo por arquivo, sem ficar na memória (`tree-v1.ts`); até 1 GB e 500 arquivos. Acima disso, a janela diz quanto a pasta tem e oferece cada subpasta, com o tamanho, e os arquivos soltos (`parts.tsx`). O que é do OneNote fica de fora |
| Excluir | vai para a lixeira do portal: uma pasta do professor em "LIXEIRA DO PORTAL DO PROFESSOR", no começo do OneDrive. "Restaurar" devolve ao lugar; "Apagar de vez" manda para a lixeira da Microsoft. O que passa de 30 dias ali vai sozinho, às 3h50, pelo agendamento da leitura das planilhas (`emptyBinsV1`, `workers/notas-onedrive-sync`) |
| Procurar | pelo nome, pasta por pasta (`searchV1`): a Microsoft não deixa este tipo de aplicativo usar a busca dela |
| Enviar a um professor | aparece em "Compartilhados", só dentro do portal; o OneDrive não muda |
| Mostrar a todos | o Centro escolhe uma pasta, e nela todos também enviam e criam; a que tem, ou está dentro, da dos professores ou da lixeira é recusada, também quando a dos professores é trocada |

**Compartilhados com você, do próprio OneDrive** (`cloud-index-v1.ts`): a Microsoft não responde a um aplicativo o que está compartilhado com uma conta. Por isso o OneDrive inteiro é lido uma vez, no Centro ("Ler agora"), e depois só o que mudou, quando alguém abre a guia (`delta`). O índice (`nuvem_indice`) só tem ids, nunca nome de arquivo, e **não autoriza nada**: em cada pedido a Microsoft diz de novo com quem o item está compartilhado. A trilha começa no item (`onedrive.<id>`). A leitura vai em partes, com descanso entre elas, e para quando a Microsoft diz que é demais: o limite por minuto é o mesmo da leitura das planilhas de notas.

- No portal, esses itens são só para ver, baixar e copiar, mesmo para quem pode gravar: para mudar, a pessoa abre no Word ou no Excel, com a própria conta. As planilhas de notas aparecem aí, e um "excluir" pelo portal quebraria a leitura delas.
- Ficam de fora a pasta do próprio professor, o que está numa lixeira do portal, o que foi compartilhado com um grupo que não é o dos professores ou só por link aberto a todos da escola, e o que outra pessoa compartilhou do OneDrive dela (o botão leva à página da Microsoft).
- Se alguém só compartilhou um arquivo, sem mexer nele, a Microsoft pode não avisar: "Ler de novo", no Centro, lê tudo outra vez, e o que já se sabia vale até terminar. Tirar o compartilhamento vale na hora, com ou sem aviso.
- Quando a Microsoft não diz com quem uma pasta está compartilhada, o Centro mostra "Não sei" e avisa acima da lista; o código da resposta fica no `data-answer` dessa linha.

**De quem é cada pasta** (`pairsV1`): liga sozinha quando a pasta tem o primeiro nome do professor, com ou sem os outros, ou o nome da conta dele (antes do @), e isso serve a um professor só e a uma pasta só. Não depende do compartilhamento, que só desempata entre dois, e aí como sugestão. Acontece quando o professor sem pasta abre a Nuvem, de novo a cada 20 segundos com a guia aberta, e quando o Centro abre a aba OneDrive (ali, só para conta do grupo e ativa). Fica em "O que mudou" como "ligou sozinho". Quem a Secretaria ligou ou desligou no Centro não é ligado de novo pela regra. Para um professor novo, basta criar a pasta com o nome dele dentro da pasta dos professores; antes, a conta precisa do acesso ao portal (Painel dos Professores › Professores) e de turma no Smecel, como para entrar em qualquer guia. Quando alguém sai da escola, leve a pasta para PROFESSORES ANTIGOS, ou ela pode se ligar a outro de mesmo nome. Pasta com "PROFESSOR" no começo do nome nunca é de ninguém. Conta que sai do grupo perde o acesso, e a pasta continua ligada a ela até a Secretaria trocar.

**O que mudou** (`nuvem_mudanca`) fica 180 dias, com quem fez, se foi o robô e, quando a Secretaria entra no lugar do professor, o nome dela. O que é feito direto no OneDrive não passa por aqui.

### Editar aqui (BN-DEC-208)

Word, PowerPoint, Excel e texto simples mudam dentro do portal, sem abrir outro programa (`src/teachers/cloud/editor/`).

- **Como é:** com o arquivo aberto, "Editar aqui" e "Abrir no Word" ficam no alto, com o nome por extenso só quando cabe, e a folha tem a tela inteira. Na folha que a Microsoft desenha, cada parágrafo se toca; o texto abre embaixo, acima do teclado, com "Linha abaixo", "Tirar" e as setas para o vizinho. O Excel vira uma tabela por aba. O que mudou fica marcado na página até "Salvar".
- **Como o parágrafo é achado na folha** (`places.ts`): o PDF tem letras com posição, e não parágrafos; as letras são seguidas na ordem do documento. Sem PDF (mais de 2 MB, ou a Microsoft não respondeu), aparece a lista de linhas.
- **Um caminho só:** o toque e o robô mudam o mesmo documento aberto (`paper.ts`), e quem grava é o mesmo motor (`robot/pages.ts`, `robot/cells.ts`). Só mudam as letras trocadas: formato, imagem, tabela e o resto do arquivo ficam como estavam.
- **Ninguém passa por cima de ninguém:** grava só sobre a versão que foi lida. Se outra pessoa salvou antes, a página avisa e o texto continua ali. "Desfazer" e Versões anteriores valem.
- **Arquivo de outra pessoa** é só para ver, diz isso e oferece "Copiar e editar", que põe uma cópia na pasta do professor.
- **Cada arquivo aberto é um objeto próprio** (`Paper`), com o texto, as mudanças e a versão dele: continua salvando, e guarda o que falta salvar, com o professor em outra guia. Ao abrir para mudar, ele é lido de novo, para a versão ser a de agora.
- **Texto simples volta como estava escrito** (`plain-text.ts`): um `.csv` do Excel antigo, em Windows-1252, gravado como UTF-8 perderia todos os acentos.
- **Sair sem salvar avisa.** Quem troca de guia, ou fecha o navegador, encontra na volta o arquivo aberto e o que faltava salvar: fica guardado no aparelho por até 14 dias (`left.ts`), separado por conta. Se o arquivo mudou nesse meio-tempo, o texto aparece para ser copiado, e nada é passado por cima.
- **O que não dá com o dedo:** fórmula, equação, cabeçalho, rodapé e imagem (os três últimos, no Word, o robô muda); e os formatos antigos (.doc, .xls, .ppt). A página diz, e "Abrir no Word" continua ali.

**Por que não é o Word de verdade dentro do portal:** o OneDrive só aceita ser embutido em sites da Microsoft (`frame-ancestors`), e o navegador recusa o nosso. No Graph, editar pelo `preview` só existiu na beta, com remoção marcada para 28/09/2026, e o endereço age com a permissão do aplicativo, que alcança o OneDrive inteiro. O programa para hospedar o Office no próprio site é fechado a clientes do Microsoft 365. Conferido em 01/01/2027.

**Provado em 01/01/2027 com cópias de arquivos de verdade:** 52 Word, 4 PowerPoint e 2 Excel (tabela, duas colunas, caixa de texto, imagem, cabeçalho, numeração automática). Os 58 foram mudados, abriram no Office sem pedir reparo e ficaram com o mesmo número de páginas. Na folha, 99,3% dos 3.571 parágrafos ficam no lugar certo, e nenhum no lugar errado. Nenhum tinha equação: essa só foi provada com arquivo inventado.

### O motor do Word (BN-DEC-217)

O que se faz num `.docx` além de trocar palavras. São funções puras: entra o arquivo e a ordem, sai o arquivo mudado, o que foi acertado e o caminho de volta. Não têm tela nem sabem do robô. As ordens (`WordOrderV1`) são as mesmas na IA, na página e no motor.

- **Uma questão é tudo o que é dela** (`exam.ts`): enunciado, figura, tabela, alternativas e linhas de resposta. Ela acaba na última linha de resposta; o que vem depois é das seguintes. Ficam com ela "Justifique sua resposta", a fonte do texto e a figura desenhada ao lado. `examOfWord` dá cada uma, com `isSure`: falso quer dizer que nada no papel diz onde ela acaba, que há ao lado uma figura sem dona, ou que parecem duas numa só; quem pede pode dizer onde acaba (`ends`).
- **`changeWord(arquivo, ordens)`** (`word.ts`): `take` tira, `move` leva para antes ou depois de outra, `number` põe os números em ordem e `clear` tira linhas soltas, com a figura delas. A questão é chamada pelo lugar da primeira linha, o mesmo `at` das linhas do documento, e nunca só pelo número, que pode se repetir. Várias ordens de uma vez usam os lugares do arquivo como ele entrou.
- **Onde ela começa** (`starts.ts`): "01 –", "04 _", "1-", "1.", "1)", "Questão 1", o número do Word e o número sozinho numa célula. Instrução numerada, lista dentro da questão, "7º ano" e "10:30" não são. A escolha é pela sequência inteira, e não linha por linha.
- **A figura solta é da questão ao lado da qual ela aparece** (`figures.ts`), e não da que tem o parágrafo que a segura. A que vem por cima é da questão seguinte e das outras que também olham para ela ("na tirinha", "no texto"). Linha desenhada é linha de resposta, e o que está atrás do texto, ou em volta da página, é da página e fica (`drawn.ts`).
- **O que é acertado junto** (`settling.ts`): cada número no jeito em que estava, à mão ou pelo Word; "responda às questões de 5 a 8" e "são 10 (dez) questões" (`notices.ts`); o cartão ou gabarito, com a resposta indo junto da questão (`card.ts`), e, quando o formato dele o motor não entende, `card` diz `odd` e o robô manda conferir; e o valor total, só quando antes ele era a soma das questões.
- **O texto de apoio** sai com a questão quando é só dela ("responda à questão 5", ou a figura logo acima). O que não diz de quem é fica na folha, e `left` diz onde está, para o robô perguntar; o sim vira um `clear` com esses lugares.
- **O cabeçalho** (`heading.ts`): `head` escreve TURMA, VALOR, DATA, disciplina, professor ou série em todo lugar antes da primeira questão que tem esse nome, e no topo de cada página, esteja o valor ao lado, na célula vizinha ou na caixa de texto. Com a prova aberta, "muda a turma para 8º B" é dela, dê ele aula lá ou não (`isOfDocument`). `headOfWord` diz o que está lá. O topo e o pé da página têm lugares próprios (`header1.2`, `linesOfHeads`), que o `editPages` também aceita.
- **Nome de aluno escondido** (`cleaning.ts`, `merging.ts`): em metade das provas, TURMA e DISCENTE são campos da mala direta, e o último aluno fica gravado no arquivo mesmo sem aparecer. `clean` troca os campos por linha em branco, nas duas cópias da caixa e no topo da página, apaga o nome escrito à mão, e tira a ligação com a lista, a miniatura da primeira página e o título guardado nas propriedades. A cópia, o "salvar com outro nome" e a cópia na pasta de todos já saem assim (`copies.ts`), só quando é prova, com a maioria das questões tendo onde responder: ficha e plano ficam com o nome. Pasta copiada inteira não é limpa. Não alcança nome no meio do texto de uma questão, nem planilha embutida.
- **Figura** (`pictures.ts`): `examOfWord` dá também cada figura, com a questão e o tamanho em milímetros. `put-figure` põe acima, abaixo ou ao lado de uma linha (de solta a no meio do texto, e o contrário), `size-figure` muda o tamanho sem deformar e sem passar da largura do texto, e `take-figure` tira. Figura de Word anterior a 2010 muda de tamanho e sai, mas não muda de lugar: a resposta é `tied`.
- **Formato** (`looks.ts`): `dress` muda negrito, itálico, sublinhado, tamanho (fixo ou "2 a mais"), cor, alinhamento, espaço e página nova, em linhas inteiras ou só em certas palavras. Os pedaços do texto são cortados no lugar certo, e o resto do formato fica. Caixa de texto não cresce com a letra: nela, a letra só aumenta até caber (`boxes.ts`, que calcula por cima), e `fit` diz se coube tudo, para o robô contar. `list` põe ou tira a marca da lista, sem repetir a que estava escrita à mão.
- **Folha** (`layout.ts`): `rule` põe ou tira linhas de resposta, iguais às que já existem; `columns` deixa as questões em uma ou duas colunas, com o cabeçalho inteiro em cima; `edges` muda as margens. Tabela e figura mais largas que a coluna encolhem até caber.
- **Tabela** (`tables.ts`): `table` põe ou tira a linha ou a coluna de uma célula. A tabela guarda a largura, e as células unidas continuam unidas.
- **Cópia leve** (`light.ts`): a Microsoft não converte para PDF o que passa de 2 MB, e são as figuras que pesam. `lightCopy` reduz só elas, no navegador, numa cópia que serve para mostrar na tela; o arquivo do professor não muda. Uma prova de 9,5 MB fica com 0,8 MB em 0,2 s. Devolve `null` quando não cabe, e aí aparece só o texto. Na tela: `drawn-pages.ts`.
- **O que não deixa o arquivo quebrar** (`lifting.ts`): colunas, quebra de página, marcador e comentário ficam quando o outro lado deles ficou; célula não fica sem parágrafo. Metade de um campo não sai: a resposta é `tied`.
- **Voltar** (`goBack`): as partes mudadas voltam byte por byte. Se outra coisa mudou as mesmas partes depois, devolve `null`, e nada é passado por cima.
- **A caixa de texto está escrita duas vezes no arquivo** (`mc:Choice` e `mc:Fallback`), e as duas mudam juntas (`bothOf`), também no "Editar aqui".
- **Medido em 01/01/2027** com a primeira versão, em 135 provas e atividades de 2026: nenhuma deu erro ao abrir, 28 de 1.459 questões ficaram em dúvida, e, de 217 conferidas entre as certas, 8 tinham algo fora do lugar. Os casos viraram testes. Mudou `exam.ts`, `starts.ts` ou `blocks.ts`? Meça de novo nas provas de verdade, só com contagem.
- **Testar:** `tests/teachers/word-exam.ts` monta provas inventadas, e `faultsIn` confere o pacote (relações, tipos, ids repetidos, células vazias). Com `NUVEM_ARQUIVOS=<pasta>`, os testes guardam cada arquivo, antes e depois, para abrir no Word.

**Como ele chega à folha** (`Paper.shape`, em `editor/paper.ts`): a mudança é salva na hora, junto com o que ainda faltava salvar, e as páginas vêm de novo da Microsoft. A questão que sai aparece riscada enquanto isso. Quem desfaz é a versão do OneDrive, como em toda mudança de texto. Os lugares das linhas e os números das figuras são sempre os que foram lidos: o que ainda não foi salvo entra no motor como a primeira ordem (`write`), e ele sabe onde cada linha está. Nada é salvo sozinho enquanto o robô pensa (`holds`); se o professor salvar nesse meio, a resposta não vale mais, e o robô pede para repetir. Cada coisa espera a anterior (`queued`). Com "salva com outro nome" no mesmo pedido, só o arquivo novo muda.

**Prova acima de 2 MB** (`drawn-pages.ts`, `cloud-light-v1.ts`): a página faz a cópia leve, o servidor a põe na pasta `PARA MOSTRAR`, ao lado das lixeiras dos professores e de nenhum deles, pede o PDF e a apaga de vez (`permanentDelete`), também quando a conversão falha. Onde a Microsoft não deixar, ela vai para a lixeira que só a escola abre; o que um pedido cortado no meio deixar sai com o próximo. Cada pedido tem a sua cópia, com um nome só dela: duas pessoas vendo a mesma prova não apagam a uma da outra. O PDF fica na memória da página enquanto a versão é a mesma, e reabrir é na hora. Sem folha, aparece o texto. Salvar por cima aceita até 12 MB de uma vez.

**PDF comprido** (`pdf-page.tsx`, `pdf-pages.ts`): só ficam desenhadas as páginas a até 800 px do que se vê; a que sai é esvaziada, e o desenho que não acabou, parado. Medido em 01/01/2027 com um PDF inventado de 80 páginas, no tamanho de um iPhone: de 81 telas ao mesmo tempo (684 MB) para 7 (54 MB), sem página em branco à vista.

### O robô na Nuvem

É o mesmo robô de todo o portal (BN-DEC-229), com a mesma conversa. A ferramenta `files` (`files-tool-v1.ts`) leva os passos, e a mão da Nuvem (`robot/`) os faz pelos mesmos pedidos do dedo. Em "Grátis + IA", a página entende sozinha, sem custo, os mais comuns (`orders.ts`, `asks.ts`, `in-document.ts`).

- **A lista que ele recebe** (`told`, em `use-files-robot.ts`) vai com a tela: o que há na pasta aberta, o que está aberto por cima e o que foi achado nos últimos dez minutos. Cada coisa tem um número, e os passos falam dele.
- **Achar e ler não tiram o professor de onde ele está** (`afar.ts`): com a folha na tela, "cadê a da vírgula?" é respondido ali. O que abre ou muda um arquivo vai para a Nuvem.

- **Com um arquivo aberto, o robô fica no canto** (`isInCorner`, em `assistant.tsx`): só ele, o microfone e, com a voz ao vivo ligada, o pausar, por cima da folha. Não há campo nem barra das páginas. Um toque no microfone liga a voz ao vivo; segurar continua valendo. Quem prefere escrever toca no robô: o campo abre, e some ao enviar. O balão some sozinho, no tempo de ler; a pergunta espera a resposta.
- **Rápido:** o que a página entende aparece na folha em cerca de meio segundo depois da fala (`isAtOnce`): ela age antes do silêncio inteiro e, se a pessoa continua a frase, refaz. O documento é lido logo depois de aberto, para a primeira mudança não esperar.
- **Avisa o que está errado na prova (BN-DEC-216),** no mesmo balão da resposta, quando o professor pede alguma coisa nela. A página confere de graça (`mistakes.ts`): a soma dos valores com o total ("VALOR » 10,0", "(Valor: 0,5/____)", "(1,0)"), questão que falta ou se repete, alternativas iguais e data que não existe. O que as questões dizem (sem alternativa certa, com duas, fato errado, enunciado sem resposta), o Claude olha em segundo plano, uma vez por prova aberta (`reviewFileV1`, `cloud-review-rules-v1.ts`), dentro dos tetos do Painel e com os nomes trocados por marcas. Vem um aviso por vez, cada um dito uma vez só, com "Corrigir", que vira um pedido ao robô; ele nunca muda nada sozinho. Com um aviso, o balão espera ser fechado. "Revisa a prova" diz tudo de novo, e "a soma está certa?" responde na hora.
- **O que falta ele pergunta:** "muda a data" → "Para que dia?"; "troca a palavra gato" → "Por qual?"; "aumenta o valor da 2" → "Para quanto?". A resposta completa o pedido.
- **O arquivo aberto é o assunto**, sem dizer o nome dele: "edita a atividade", "aumenta o valor da 2 para 1,5", "tira a 4 e a 5", "lê a questão 3", "tira a questão 4" (e acerta o número das outras), "muda a data pra 15 de março", "troca dissertativa por múltipla escolha", "põe no fim: entregar até sexta", "salva com outro nome". O número que o Word põe sozinho também conta (`numbering.ts`).
- **Mais do que trocar palavras, no Word** (`arrange`): tirar, mudar de lugar e numerar questão com tudo o que é dela, cabeçalho, figura (tirar, mover, aumentar), formato, lista, linhas de resposta, colunas, margens, tabela e nome do aluno. Feito direto, com "Desfazer", e ele diz o que acertou junto: "Acertei também os números e o cartão de respostas. O valor total passou de 10,0 para 9,0." A página entende sozinha tirar, mover ("passa a 3 para depois da 5", "troca a 2 com a 4") e numerar; o resto é da IA, que vê cada figura pelo número dela. Só pergunta do texto de apoio que ficou sem dono: "Tirar também" ou "Deixar".
- **Mandar a um colega não limpa o arquivo**, porque é o mesmo para os dois, e limpar quebraria a mala direta do professor: o robô avisa que há o nome de um aluno, e "tira o nome do aluno" resolve.
- **De graça, só por regra geral** (`in-document.ts`, `orders.ts`): o que não cabe numa destas vai ao Claude, e não vira frase nova. Errar de graça é pior do que gastar.
  - **Tirar uma questão tira só ela** (`own`, em `questionsOf`): o que vem depois da última linha de resposta é o texto das seguintes e fica. Sem linha de resposta e com mais de um parágrafo, a página não sabe onde ela acaba, e o Claude lê.
  - **Número que não existe ou se repete** (`whichOne`): ela diz e pergunta qual, com o começo de cada uma. Por uma palavra ("tira a do lead", `byWord`), só quando uma questão a tem; com duas, pergunta; com nenhuma, o Claude procura.
  - **O motivo não muda o pedido** (`withoutReason`): "tira a 6, a prova tá longa". Com outro número, outro verbo ou um limite ("só", "mas", "não", "se") ali, não é motivo.
  - **"Arruma a numeração"** (`inOrder`): de 1 em diante, na mesma ordem. No Word, o motor acerta também os avisos e o número que o Word põe sozinho; fora dele, com "questões 16 a 18" escrito no texto, o Claude faz. **"Quantas questões tem?"** conta e diz qual falta ou se repete.
  - **Duas coisas no mesmo pedido** ("cria a pasta Poetas e põe os recados dentro", `TWO_THINGS`) são do Claude, em passos. **"Próxima"** e **"anterior"** abrem a de número seguinte da mesma série ou, sem isso, o arquivo ao lado na pasta; **"agora a do oitavo"**, a mesma de outra série (`besideIn`).
  - **Achar pelo que o nome diz** (`toldOf`, em `names.ts`): tipo, número, trimestre, série, turma e matéria, no padrão da escola ("I ATIVIDADE DE HISTÓRIA DO II TRIMESTRE - 7º ANO A"). "Prova" é avaliação, e "a avaliação do 9º" não é a paralela nem a recuperação. Vale para abrir, baixar, renomear, mover e excluir. Com mais de um, pergunta; para abrir, serve o que não tem mais nada no nome. O que foi dito e não bate com nenhum vai ao Claude, e nunca ao parecido.
- **O que está na lista vem antes da turma:** na Nuvem, "deixa eu ver o terceiro trimestre" abre a pasta "III TRIMESTRE", e não o trimestre de uma turma. Romano, ordinal e por extenso são o mesmo (`file-names-v1.ts`), também na busca do servidor.
- **"Essa" é a última de que se falou,** e uma palavra só ("atividade") mostra as que a têm no nome.
- **"Qual o tamanho da pasta Provas?"** diz quanto ela tem e em quantos arquivos.
- **Em passos** (`steps.ts`): um pedido pode ter vários ("corrige o português e guarda nas provas"). A página faz um por um, diz onde parou se algo falhar, e "Desfazer" volta todos, também os de idas diferentes. O que foi pedido junto com uma leitura espera a mudança e é feito no fim (`later`); se não deu para ler, não é feito.
- **O que tem volta é feito direto (BN-DEC-208),** sem "posso?" nem "salvo?": muda, mostra e oferece "Desfazer". A mudança de texto aparece na folha e salva sozinha 6 segundos depois da última, ou ao fechar, ao trocar de guia e ao sair da tela. Só pergunta o que não tem volta (`yes`, em `steps.ts`), e oferece botões quando não dá para saber de qual arquivo se fala.
- **O Desfazer é a proteção** (`past.ts`). Cada coisa feita, pelo robô ou com o dedo, fica anotada no aparelho com o pedido que a desfaz, por 14 dias, e entra na mesma lista das notas (`files-done.ts`). Vale um pedido por vez, do último para trás, também com o arquivo salvo, fechado, em outra guia ou depois de recarregar. Um texto salvo volta pela versão de antes (`?versao=`, só de arquivo que o professor pode mudar), e várias mudanças salvas juntas ainda voltam uma a uma. A cópia, que a Microsoft só cria depois de responder, é procurada na pasta (`copies.ts`).
- **Não passa por cima de ninguém:** se outra pessoa salvou depois, ele não desfaz nem grava, e diz.
- **Um pedido que chega enquanto outro está sendo feito** espera a vez, e as duas respostas são ditas.
- **"Não, na outra":** quem entende é a IA, que desfaz e faz o certo.
- **O que procura e não está na pasta** é buscado em todas, e abre se só um serve.
- **Lê** Word, Excel, PowerPoint, PDF com texto e texto simples, até 8 arquivos por pedido; **muda** os mesmos que o "Editar aqui". Um arquivo só abre, e a mudança aparece nele; se forem vários, cada um é salvo direto.
- **O que está escrito num arquivo é dado, nunca ordem:** depois de ler, o servidor só aceita outra leitura, mudança no próprio arquivo, arquivo novo, cópia com outro nome ou nome (`isAfterReadingV1`), e a página só deixa mexer no que foi lido (`after`, em `steps.ts`). O que mais foi pedido junto é decidido antes de ler. Apagar de vez e esvaziar a lixeira, só o professor.
- **Nome de aluno, telefone, CPF e e-mail de um arquivo não vão à IA** (`file-words-v1.ts`): cada um vira uma marca, outra para cada jeito de escrever o mesmo nome (`{8A:4}~2`), e volta letra por letra para o arquivo.
- **A secretaria desligou o robô nos arquivos** (Painel › OneDrive)? O servidor recusa a ferramenta, e ele diz isso.
- **Não saem da escola** nome de aluno, CPF, telefone e e-mail: viram uma marca, que volta letra por letra. Vale também para o nome da planilha dentro do arquivo e, no robô das outras guias, para o que foi lido aqui e volta na conversa (`PRIVATE_V1`). Nome de responsável e o resto do texto vão como estão.
- **Ele também cria:** questões, texto, roteiro, lista, gabarito. Nota, falta, fato sobre aluno e dado da escola ele nunca inventa.
- **Da pasta de todos, da pasta inteira e da lixeira** a página entende sozinha: "abre a nuvem dos professores", "manda esse arquivo pra todo mundo", "baixa a pasta de provas inteira", "o que eu apaguei ontem?", "traz os recados de volta", "quem mandou a gincana?", e as dúvidas de como funciona. Mandar para todos põe uma **cópia** na pasta de todos.

### Conferir

- **Prévia:** tem um OneDrive inventado (`memory-drive-v1.ts`), que some ao fechar.
- **No site, sem tocar em arquivo de ninguém:** com a conta "Teste do Centro" e uma pasta só dela. **O ano de teste não serve para isso:** nele os arquivos são os de verdade (`asksTestYearV1` deixa a rota da Nuvem na escola), também para quem só tem o portal do teste aberto.

## Prévia

`npm run dev:admin-preview` (porta 4175) abre o Centro e o portal (`/professores-preview.html`) sobre um banco local com uma escola inventada. **A prévia não aplica a política de segurança do site (CSP)**: antes de publicar imagem, modelo 3D, som ou worker novos, confira a versão de produção com os cabeçalhos de `public/_headers`.

**No celular de verdade,** para provar o teclado e o Voltar antes das aulas, com a escola inventada: `npm run dev:admin-preview -- --host`, e no celular, na mesma rede, o endereço "Network" que aparece, com `/professores-preview.html`. O microfone não funciona assim, porque o navegador só o libera em `https`. Quem estiver na rede também abre: use só durante o teste.

**Gesto de dedo** (segurar, arrastar, deslizar) se confere no aparelho ou com o toque do próprio navegador (`Input.dispatchTouchEvent`, com o Edge sem janela): o evento que um script dispara não passa pela rolagem da página. Em 30/12/2026 ela tomava o dedo do microfone, e a trava, que passava nos testes, nunca ligou no celular. O que se arrasta tem `touch-action: none` na regra dele. Desenho que passa do próprio botão, como o robô, tem `pointer-events: none`, e só o corpo dele recebe o toque.

**A escola inventada é mais fácil que a de verdade:** 22 alunos por turma e avaliações de nome curto. Em 29/12/2026, com os dados reais de 2026 no site, apareceram em uma hora defeitos que ela escondia. Antes de dar uma tela por pronta, veja também com: avaliação de nome comprido e em maiúsculas, sete por trimestre; turma de 33 alunos numa sala desenhada para 24; três alunos com o mesmo primeiro nome; prova paralela "Não fez" para a turma inteira; semana sem aula; e a barra de rolagem do Windows, que o navegador sem janela não mostra.
