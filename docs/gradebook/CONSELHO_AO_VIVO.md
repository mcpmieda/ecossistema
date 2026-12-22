# Conselho ao vivo — votação pelo celular

Pedido do responsável em 07/12/2026 (BN-DEC-062), com as dez decisões respondidas por ele no mesmo
dia (PR #1616) e revistas depois das simulações dele, no mesmo dia (perfis, votação contínua,
resultado só com todos, desempate do diretor).

## Para quem usa

Desde 08/12/2026 (BN-DEC-066) a reunião é uma só: **Abrir votação** abre a sala e vale para todas
as turmas. Não há mais Abrir, Fechar nem Reabrir reunião.

1. **Coordenadora, no PC:** no Conselho, toca em **Abrir votação**: na placa azul pendurada no alto
   da sala desenhada (ao lado de **Ver alunos**, que mostra as turmas) ou, com as turmas à mostra,
   abaixo das contagens. A tela entra em tela cheia na hora com a sala desenhada dos celulares, o QR
   grande no meio da altura, com a linha azul correndo em volta, o endereço `…/conselho` e o código
   (o lugar do QR fica reservado até a sala responder), e quem entrou escrito na parede. As placas
   **Iniciar com os presentes**, **Sair da tela cheia** e **Cancelar** ficam penduradas no alto.
   **Cancelar** volta à primeira tela, com as turmas escondidas, e pergunta antes se alguém já
   entrou. Sem votação aberta, sair do Conselho com as turmas à mostra (outra guia do Banco, ou a
   página fechada) também volta à primeira tela. Sair da tela cheia
   não encerra nada: o botão de QR no painel volta a ela e, com a votação em andamento, abre o QR
   grande numa janela por cima dela, que fecha no X ou com um clique fora. Recarregar a página, voltar pelo menu ou abrir em outro computador, com qualquer
   conta, reencontra a mesma sala: a escola tem uma sala por vez (BN-DEC-073).
2. **Professor, no celular:** lê o QR (ou abre `/conselho` e digita o código), escreve o nome (até 13
   letras), escolhe o perfil ("Sou professor", que vota; "Sou diretor", que só desempata; "Sou visita", que
   só assiste; vice-diretor e coordenador que votam entram como professor) e
   toca **Entrar**. Cada pessoa ganha um bonequinho, o mesmo na sala de espera, no topo do próprio
   celular e na lista de quem votou no PC. Se alguém com o mesmo nome já está na sala, o celular
   pergunta "É você?": **Sim, sou eu** devolve o mesmo lugar, com os votos (o aparelho anterior sai);
   **Não** pede o sobrenome. Entra na sala andando até a cadeira e, enquanto espera, pode
   tocar numa cadeira livre para trocar de lugar; todos veem (BN-DEC-105). **Sair** pergunta antes, e é
   a única saída: o botão voltar fecha a janela aberta (frequência, notas, ocorrências, foto) e, sem
   janela aberta, não faz nada.
   Só um diretor por vez:
   outra pessoa vê o nome de quem já entrou e espera ele sair.
3. **Coordenadora:** confere quem entrou (no painel, o botão "N na sala" abre a lista com a chave
   **Vota** e o **×**) e toca **Iniciar com os presentes**.
4. Antes de escolher a turma, o PC mostra a sala com quem entrou, cada um com o nome. O aluno do
   cartão no PC aparece em todos os celulares no mesmo cartão. Cada turma mostrada abre
   sozinha no Conselho. Tocar numa nota de trimestre do cartão no PC abre aquele trimestre, com a
   recuperação; no nome da disciplina ou na nota final, o ano. Tocar na foto (PC ou celular) amplia. Os
   alunos da turma ficam em fotos à direita, e **Aluno anterior** e **Próximo aluno** ao lado da
   votação percorrem a turma.
5. **Votação:** quem vota toca **Aprovar** ou **Reprovar** e pode mudar até o resultado aparecer.
   Ninguém vê a contagem antes: o PC mostra quantos faltam e quem já votou. Para quem está sem celular,
   **Votação manual** mostra os + e − (só os votos dados no PC aparecem neles); sem ninguém votando por
   celular, eles já ficam à mostra. O **×** que aparece ao passar o mouse no bonequinho de quem vota
   tira a pessoa da reunião, digitando SIM. Quem é só "para conhecimento" não vai a voto: o PC e os celulares
   dizem o motivo.
6. **Mostrar resultado** (no painel abaixo do cartão) pisca quando todos votaram e pode
   ser tocado antes, com uma pergunta. Ao tocar, o cartão (amarelo-claro até ali) fica verde ou vermelho ao mesmo tempo
   no PC e nos celulares, o celular toca o som do resultado (piano elétrico, um para cada lado) e o
   aprovado solta confete; só então o resultado é gravado no Conselho. Depois disso a votação do aluno fica fechada: os
   celulares mostram só o resultado. Só **Limpar votação** (o aluno) ou **Zerar turma** reabrem.
7. **Empate:** com diretor na sala, o celular dele pede o desempate depois do resultado; sem
   diretor, o empate não decide.
8. **Pilha:** atrás do cartão ficam até quatro alunos, os anteriores à esquerda e os próximos à
   direita (um lado completa o outro no começo e no fim da turma), em leque, cada um amarelo-claro,
   verde ou vermelho, iguais no PC e nos celulares. Trocar de turma derruba os cartões para a
   esquerda, um após o outro, e traz os da nova turma pela direita do mesmo jeito, no mesmo
   movimento (no PC e nos celulares).
   Uma turma deixada com alunos por decidir pisca.
9. **Encerrar votação** (vermelho, no painel) fecha a sala: o PC mostra "Conselho encerrado" com os
   alunos decididos na reunião (Aprovados e Reprovados por esse Conselho, em fotos com V ou X) e o
   resultado do ano de toda a escola; todos os celulares mostram a mesma lista, que vem da sala. O
   botão pulsa quando não falta decidir ninguém em nenhuma turma. **Zerar turma** e **Zerar escola** ficam
   apagados quando não há o que zerar e não encerram a votação. Zerar escola pede a frase ZERAR ESCOLA,
   apaga o Conselho de todas as turmas do ano e não tem volta.

## Como é feito

- **Sala:** um Durable Object `CouncilRoomV1` por reunião, no Worker do Portal
  (`workers/student-portal/index.ts`); o ADM o usa pelo binding `COUNCIL_ROOM` com `script_name`.
  O estado é puro (`server/gradebook/council-live/room-state-v1.ts`); o host
  (`room-host-v1.ts`) recebe o contexto injetado, e por isso o preview e os testes rodam a mesma
  lógica em memória (`memory-rooms-v1.ts`).
- **Tempo real:** WebSocket com hibernação; sem WebSocket (rede que bloqueia, ou o preview local) a
  tela consulta a cada 3 s depois de 10 s sem ligação (`src/council-live/live-line-v1.ts`).
- **Rotas** (`server/gradebook/http/council-live-routes-v1.ts`): a coordenadora usa
  `/api/gradebook/council-live` (login, Desempenho, origem oficial); qualquer coordenadora com
  esse acesso comanda a sala da escola. O celular vota pelo próprio WebSocket (resposta pelo mesmo canal) e, sem ele, por
  `/api/council-live/vote`; usa `/api/council-live/{join,seat,vote,chair,leave,socket}` com o cookie
  `__Host-council_seat` (HttpOnly, Secure, SameSite=Strict, 16 h), um socket por lugar. Entradas
  limitadas a 300 por minuto por endereço (`COUNCIL_JOIN` no Worker do Portal): sobra para a sala
  dos professores atrás do mesmo IP da escola lendo o QR ao mesmo tempo e impede adivinhar o código.
- **Voto:** fica só na sala, que é a dona da contagem do aluno em tela: celulares, contados à mão
  (os + e − chegam como mudança, em fila) e desempate. Ao deixar um aluno, a sala guarda como ele
  ficou e, ao voltar, restaura tudo: a sala é a dona da contagem, e o que o Conselho deixou de
  receber (PC sem rede, sessão expirada) é gravado de novo. Limpar e Zerar passam sempre pela
  sala antes (`clear` por aluno ou turma, `clear-all` para a escola). Só depois de **Mostrar resultado** a tela grava o total com a operação `vote` do
  Conselho (`relational-council-v3`) na turma do próprio cartão; uma gravação que falha pela rede é
  refeita sozinha enquanto a sala vive, e uma recusada não é repetida.
  Cada mudança tem uma revisão, e as telas descartam uma resposta mais velha que chega atrasada.
  Antes do resultado, só contam os votos de quem vota e está na sala: quem sai leva o voto do aluno
  em tela, e os dos alunos guardados só voltam a contar se a pessoa voltar com o mesmo nome e perfil
  (com outro nome, vota de novo e nada conta duas vezes). Depois, o resultado fica como foi
  mostrado. Limite: 600 alunos guardados por sala. Sem migration, sem tabela nova, sem histórico
  (BN-DEC-049/052).
- **Sala da escola (BN-DEC-073):** o servidor guarda o código da sala num objeto da escola
  (`school`), e `open`/`mine` devolvem essa sala a qualquer conta enquanto ela vive. O objeto
  entrega o código numa fila (`claim`): telas abrindo ao mesmo tempo recebem o mesmo, e a sala que
  a outra acabou de criar é a desta. Conferir e criar a sala é um pedido só (`create` devolve também
  a sala viva). O código da próxima reunião é escolhido e o objeto dele acessado de antemão (`next` e
  `warm`, depois do `mine` sem sala e depois de abrir uma): o primeiro acesso a um nome novo de
  Durable Object espera a Cloudflare conferir o nome no mundo todo (cerca de 0,5 s medido em
  18/12/2026), e abrir a votação não espera mais por isso. Uma sala encerrada é trocada por outra só se ninguém a trocou
  antes, e o código dela não volta: a sala apagada guarda só que o código foi usado, e a próxima
  reunião recebe outro (um celular com o QR antigo não cai na reunião nova). Nada fica no navegador
  do Centro.
- **Cartão do aluno:** montado na tela da coordenadora com o que ela já tem, mais o número, a
  frequência e o ano dia a dia da Ficha (`student-records-v1`, uma letra por dia, `yearDaysV1`), a
  foto do cartão reduzida a JPEG de 160 px e os trimestres com as avaliações do Desempenho
  (`student-detail` com `detail: true`), lidos de antemão para os alunos da turma em tela, três por
  vez; cada avaliação vem marcada abaixo ou acima do mínimo do ano. A Ficha de todas as turmas é lida
  desde a abertura da sala, uma turma por vez, na mesma fila das fichas do Centro: o primeiro aluno de
  qualquer turma já chega com a frequência. Uma nota mudada durante a
  reunião chega pela atualização da turma e o cartão é reenviado. Nada de outro aluno vai à sala. Foto, trimestres e o ano vão a cada
  celular uma vez por aluno; um cartão grande demais vai sem as avaliações. O celular nunca consulta
  o banco.
- **Fim da reunião (BN-DEC-129):** cada aluno decidido é guardado na sala num valor próprio (nome,
  turma e foto), fora do estado, que é gravado inteiro a cada voto. Encerrada, a sala responde a
  lista ao Centro (`summary`) e a quem ainda tem lugar (`seat`, com 410 e a lista), até ser apagada.
- **Página do celular:** `conselho.html` (`src/council-live/phone/`), separada do Centro. No
  navegador fica só o perfil da última entrada. Na sala, o endereço mantém o código, para a página
  achada no histórico ou aberta em outro navegador voltar à reunião, e uma entrada própria no
  histórico segura o botão voltar (`phone-back-v1.ts`; criada dentro de um toque, senão o navegador a
  pula). Dentro do navegador de outro aplicativo (leitor de QR), a entrada oferece **Abrir no
  navegador**. Um lugar de outra sala (cookie antigo) é
  deixado quando o QR aponta para uma sala nova. Tela acesa (Wake Lock), pedida
  de novo a cada toque enquanto o celular recusar (o iPhone recusa sem toque, ao recarregar); sem marca d'água (pedido do responsável em 08/12/2026). HeroUI com o
  visual dele (escolha do responsável em 08/12/2026), só os componentes usados, sem zod; os arquivos
  de `/assets` ficam no celular por uma semana. O HTML já traz o brasão e o título, e a consulta do
  lugar sai antes do React. Abre em iPhone a partir do iOS 15.4 (o pacote do Centro sai sem
  `static {}`; sem `color-mix`, antes do iOS 16.2, os tons suaves têm cores fixas). Se algo quebrar
  ao desenhar, a página se recarrega sozinha em 3 s e o lugar traz o celular de volta à sala.
- **Limites:** 60 pessoas, nomes de 13 caracteres, 16 h de vida, contadas de novo ao
  iniciar a reunião e a cada aluno mostrado (16 h sem uso, a sala se encerra sozinha); a sala some
  1 h depois de encerrada.

## Situações

| Situação | O que acontece |
|---|---|
| Professor sem celular | A coordenadora abre **Votação manual** e soma o voto dele com o +; o gravado é celular + mão |
| Outra pessoa entra como diretor | Vê quem já entrou como diretor e só entra quando essa pessoa sai ou é tirada. Com o mesmo nome, o celular pergunta "É você?", como aos professores |
| Duas pessoas tocam na mesma cadeira | A primeira senta; a outra continua onde está |
| Internet do celular cai | "Reconectando…"; o voto pendente é reenviado sozinho (cada pedido desiste em 6 s e tenta de novo). O celular pergunta à sala a cada 10 s se ela ainda o ouve: um Wi-Fi sem internet, que deixa a ligação aberta e muda, aparece como queda em até 20 s; uma resposta lenta (até 10 s) não é queda |
| Voto sem rede que chega depois do resultado ou de outro aluno | Não conta (nunca vai para outro aluno nem conta duas vezes) e o celular não avisa nada: quem não votou aparece no PC, na lista de quem votou |
| Mesmo celular com duas abas | A aba que ficou para trás para de disputar a ligação; ao voltar a ela, retoma |
| Celular que estava em outra reunião | O QR novo pede o nome e o toque em **Entrar**, que deixa o lugar antigo |
| Alguém não vota | **Mostrar resultado** antes de todos votarem, confirmando |
| Duas telas do Centro em alunos diferentes | **Mostrar resultado** vale só para o aluno que os celulares estão vendo; na outra tela é recusado |
| Duas telas do Centro abertas | As duas gravam, mas o Conselho confere com a sala antes de gravar: resultado apagado, mudado ou de aluno com motivo é deixado de lado sem aviso |
| Alguém entra com um nome que já está na sala | O celular pergunta "É você?". Sim: o mesmo lugar, e o aparelho anterior sai. Não: pede o sobrenome |
| Janelinha do leitor de QR fechada, ou página perdida | Ler o QR de novo (ou abrir o endereço no histórico): no mesmo navegador volta direto à sala; em outro, "É você?" devolve o lugar e os votos |
| Resposta de entrada perdida | Tocar em **Entrar** de novo devolve o mesmo lugar |
| Perfil errado (vota e não devia, ou o contrário) | A coordenadora muda a chave **Vota** da pessoa; quem é desmarcado perde o voto do aluno em tela, se o resultado ainda não apareceu |
| Voto errado depois do resultado | **Limpar votação** do aluno e votar de novo |
| PC fechado sem Encerrar | A sala continua; ao abrir o Conselho de novo, volta a ela. Sem Encerrar, ela se encerra sozinha 16 h depois do último aluno mostrado |
| Zerar turma ou a escola durante a votação | A votação continua; a turma na tela abre de novo e os celulares voltam a votar |
| Bateria acaba | Entra de novo em outro aparelho, com o mesmo nome, e toca em **Sim, sou eu**, professor ou diretor |
| Chegou atrasado | Entra direto e cai no aluno da tela |
| Alguém de fora | Precisa do código e aparece na lista; a coordenadora tira; encerrar invalida tudo |
| Empate | Diretor na sala: desempate pelo celular dele. Sem diretor: não decide |
| PC da coordenadora recarregou ou saiu pelo menu | O servidor guarda a sala da escola: volta à mesma sala, no mesmo aluno; os celulares nem percebem |
| Uma coordenadora zera com outra tela aberta | A outra tela larga os votos zerados na hora e relê do banco 4 s depois; eles não voltam |
| Duas coordenadoras (contas diferentes) abrem o Conselho | Entram na mesma sala, mesmo abrindo ao mesmo tempo. Uma tela aberta durante a reunião só acompanha a turma e o aluno dos celulares até alguém escolher uma turma ou um aluno nela; daí em diante as duas comandam e o último escolhido vale. Tocar de novo no aluno da tela leva os celulares de volta a ele |
| Celular recarregou com a rede fraca | Tenta de novo até a sala responder; não cria outro lugar |
| Pessoa saiu e voltou (outro celular) | Mesmo nome e perfil: recebe os próprios votos de volta. Outro nome: vota de novo, e o voto antigo deixa de contar nos alunos ainda sem resultado |
| Tela cheia | As janelas (Zerar, Encerrar) abrem dentro dela |
| Várias turmas na reunião | A sala é da reunião: trocar a turma no PC troca nos celulares |

## No dia da reunião

1. **Antes:** no Centro, Configurações › Duração da sessão: **30 dias** e **Aplicar** (uma sessão
   que vence no meio da reunião para a gravação até entrar de novo). Use um PC ligado na tomada e
   com a internet da escola; não publique nada no sistema durante a reunião (uma publicação
   reconecta todos os celulares).
2. **Uma aba só** do Conselho no PC. Peça aos professores **nome completo**: dois "Ana" iguais se
   confundem quando um sai e volta.
3. Se aparecer **"A sala não respondeu"** ou um aviso de indisponível no PC: espere alguns
   segundos, a gravação é refeita sozinha; se a rede do PC caiu, ao voltar, passe de novo pelos
   alunos votados nesse intervalo (a sala grava o que faltou).
4. Se um professor ficar de fora: ele abre `…/conselho`, digita o código e entra de novo com o
   **mesmo nome**, tocando em **Sim, sou eu**; os votos dele voltam.
5. Alguém não vota: **Mostrar resultado** mesmo assim, e confirmar. Ninguém de diretor na sala: o empate não
   decide; **Limpar votação** e votar de novo, ou um motivo.

## Publicação

1. Publicar o Worker do Portal (cria a classe `CouncilRoomV1`, migration `council-room-v1`, e o
   limite `COUNCIL_JOIN`).
2. Publicar o ADM (binding `COUNCIL_ROOM` → `student-portal-production`).

Sem mudança no banco. Primeira reunião real em 21/12/2026: 35 alunos decididos com 17 votos cada,
sem voto perdido nem duplicado. As correções que saíram dela (BN-DEC-129) aguardam validação real.
