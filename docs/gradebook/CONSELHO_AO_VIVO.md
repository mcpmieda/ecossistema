# Conselho ao vivo — votação pelo celular

Pedido do responsável em 07/12/2026 (BN-DEC-062), com as dez decisões respondidas por ele no mesmo
dia (PR #1616) e revistas depois das simulações dele, no mesmo dia (perfis, votação contínua,
resultado só com todos, desempate do diretor).

## Para quem usa

1. **Coordenadora, no PC:** no Conselho, com a turma aberta, toca em **Votação pelo celular**. A tela
   mostra um QR grande, o endereço `…/conselho` com um código de 6 letras e números, e a lista de
   quem entrou. **Tela cheia** serve para o projetor: a tela inteira vira a sala desenhada dos
   celulares, com o QR grande e a lista por cima. A sala é a mesma até ser encerrada: recarregar
   a página, voltar pelo menu, trocar de turma ou abrir em outro computador reencontra o mesmo
   código. Com a tela projetada, a contagem ao vivo e o ✓ de quem votou deixam deduzir votos.
2. **Professor, no celular:** lê o QR com a câmera (ou abre `/conselho` e digita o código), escreve o
   nome, toca **Sou professor**, **Sou diretor**, **Sou vice-diretor**, **Sou coordenador** ou **Vou
   acompanhar** e depois **Entrar**. Todos votam, menos quem acompanha, e a coordenadora pode mudar
   isso pessoa a pessoa; só o diretor desempata. Na
   próxima reunião, o perfil já vem marcado. Antes do primeiro aluno, a sala de espera desenha a
   coordenação à mesa e cada pessoa que entra chegando pela porta, com o primeiro nome.
3. **Coordenadora:** confere a lista (o perfil de cada um; a chave **Vota** marca ou desmarca quem
   vota, por cima do perfil; o **×** tira alguém) e toca **Iniciar com
   os presentes**. A reunião da turma abre junto. Quem chegar depois entra direto, como antes de
   iniciar.
4. O aluno do cartão no PC aparece no celular de todos, no mesmo cartão do Centro (com a pilha
   atrás): foto, nome, número, situação, faltas, frequência e nota final de cada componente, as
   abaixo do mínimo primeiro. Tocar num componente mostra os três trimestres (nota e recuperação) e,
   tocando num trimestre, cada avaliação; tocar na frequência mostra o ano dia a dia (sem falta,
   faltou algumas aulas, faltou o dia todo, justificado, sem aula — a mesma regra do Portal). Trocar
   de aluno ou de turma no PC troca nos celulares com o mesmo movimento da pilha do Centro, e a
   página volta ao topo. Ao escolher uma turma ainda não iniciada, a
   reunião dela abre sozinha.
5. **Votação:** abre sozinha em cada aluno que o Conselho pode decidir; o celular de quem vota
   vibra. A pessoa toca **Aprovar** ou **Reprovar** e pode mudar enquanto o aluno estiver na tela. O
   PC mostra a contagem ao vivo nos contadores do Conselho e a lista de quem vota, com ✓ em quem já
   votou. Os votos vão para o Conselho na hora, somados aos que a coordenadora conta à mão (+ e −)
   para quem está sem celular. Não há abrir nem encerrar votação.
6. **Resultado nos celulares:** enquanto faltam votos, o celular mostra só "3 de 5 votaram". Quando
   todos votam, aparece o resultado (Aprovado, Reprovado ou Empate, com a contagem, os votos à mão
   incluídos). Se alguém não vota, a coordenadora toca **Mostrar resultado nos celulares**.
7. **Empate:** com diretor na sala, o celular dele pede **Seu voto de desempate**, e os outros veem
   "Aguardando o desempate do diretor". Vale o primeiro diretor. O desempate é somado à contagem e
   deixa de valer se a contagem deixa de estar empatada; empatando de novo, o diretor é chamado
   outra vez. Sem diretor, o empate fica como sempre: não decide.
8. Trocar de aluno ou de turma não pergunta nada. A turma deixada com alunos por decidir pisca.
   **Limpar votação** e **Zerar** apagam os votos primeiro na sala e depois no Conselho. Um motivo
   (falta, não comparecimento, regimento) fecha a votação do aluno nos celulares.
9. **Encerrar** (no painel ao lado da fila) fecha a sala: os celulares mostram "Reunião encerrada"
   com os alunos que cada um viu decididos (só enquanto a página está aberta).

## Como é feito

- **Sala:** um Durable Object `CouncilRoomV1` por reunião, no Worker do Portal
  (`workers/student-portal/index.ts`); o ADM o usa pelo binding `COUNCIL_ROOM` com `script_name`.
  O estado é puro (`server/gradebook/council-live/room-state-v1.ts`); o host
  (`room-host-v1.ts`) recebe o contexto injetado, e por isso o preview e os testes rodam a mesma
  lógica em memória (`memory-rooms-v1.ts`).
- **Tempo real:** WebSocket com hibernação; sem WebSocket (rede que bloqueia, ou o preview local) a
  tela consulta a cada 3 s depois de 10 s sem ligação (`src/council-live/live-line-v1.ts`).
- **Rotas** (`server/gradebook/http/council-live-routes-v1.ts`): a coordenadora usa
  `/api/gradebook/council-live` (login, Desempenho, origem oficial); só quem abriu a sala a
  comanda. O celular usa `/api/council-live/{join,seat,vote,leave,socket}` com o cookie
  `__Host-council_seat` (HttpOnly, Secure, SameSite=Strict, 8 h), um socket por lugar. Entradas
  limitadas a 60 por minuto por endereço (`COUNCIL_JOIN` no Worker do Portal): sobra para a sala
  dos professores atrás do mesmo IP da escola e impede adivinhar o código.
- **Voto:** fica só na sala, que é a dona da contagem do aluno em tela: celulares, contados à mão
  (os + e − chegam como mudança, em fila) e desempate. Ao deixar um aluno, a sala guarda como ele
  ficou e, ao voltar, restaura tudo: a sala é a dona da contagem, e o que o Conselho deixou de
  receber (PC sem rede, sessão expirada) é gravado de novo. Limpar e Zerar passam sempre pela
  sala antes. A cada mudança, a tela grava o total com a operação `vote` do Conselho
  (`relational-council-v3`) na turma do próprio cartão, 0,8 s depois, para juntar votos seguidos;
  uma gravação que falha é refeita sozinha (3 s, depois até 30 s entre tentativas, por cerca de
  meia hora).
  Cada mudança tem uma revisão, e as telas descartam uma resposta mais velha que chega atrasada.
  Quem sai leva o voto do aluno em tela; quem volta com o mesmo nome e perfil recebe os seus de
  volta. Limite: 600 alunos guardados por sala. Sem migration, sem tabela nova, sem histórico
  (BN-DEC-049/052).
- **Sala da coordenadora:** o servidor guarda o código da última sala de cada conta num objeto da
  própria conta (`owner:<id>`), e `open`/`mine` devolvem essa sala enquanto ela vive. Nada fica
  no navegador do Centro.
- **Cartão do aluno:** montado na tela da coordenadora com o que ela já tem, mais o número, a
  frequência e o ano dia a dia da Ficha (`student-records-v1`, uma letra por dia, `yearDaysV1`), a
  foto do cartão reduzida a JPEG de 160 px e os trimestres com as avaliações do Desempenho
  (`student-detail` com `detail: true`, lido uma vez por aluno). Foto, trimestres e o ano vão a cada
  celular uma vez por aluno; um cartão grande demais vai sem as avaliações. O celular nunca consulta
  o banco.
- **Página do celular:** `conselho.html` (`src/council-live/phone/`), separada do Centro. No
  navegador fica só o perfil da última entrada. Um lugar de outra sala (cookie antigo) é
  deixado quando o QR aponta para uma sala nova. Tela acesa (Wake Lock), sem marca d'água (pedido do responsável em 08/12/2026). HeroUI com o
  visual dele (escolha do responsável em 08/12/2026), só os componentes usados, sem zod; os arquivos
  de `/assets` ficam no celular por uma semana. O HTML já traz o brasão e o título, e a consulta do
  lugar sai antes do React.
- **Limites:** 60 pessoas, nomes de 60 caracteres, 8 h de vida; a sala some 1 h depois de encerrada.

## Situações

| Situação | O que acontece |
|---|---|
| Professor sem celular | A coordenadora soma o voto dele com os + e − do Conselho; o gravado é celular + mão |
| Internet do celular cai | "Reconectando…"; o voto pendente é reenviado sozinho (cada pedido desiste em 6 s e tenta de novo) |
| Mesmo celular com duas abas | A aba que ficou para trás para de disputar a ligação; ao voltar a ela, retoma |
| Celular que estava em outra reunião | O QR novo pede o nome e o toque em **Entrar**, que deixa o lugar antigo |
| Alguém não vota | **Mostrar resultado nos celulares** |
| Perfil errado (vota e não devia, ou o contrário) | A coordenadora muda a chave **Vota** da pessoa; quem é desmarcado perde o voto do aluno em tela |
| Bateria acaba | Entra de novo em outro aparelho, com o mesmo nome; a coordenadora tira o lugar antigo e os votos passam ao novo |
| Chegou atrasado | Entra direto e cai no aluno da tela |
| Alguém de fora | Precisa do código e aparece na lista; a coordenadora tira; encerrar invalida tudo |
| Empate | Diretor na sala: desempate pelo celular dele. Sem diretor: não decide |
| PC da coordenadora recarregou ou saiu pelo menu | O servidor guarda a sala da conta: volta à mesma sala, no mesmo aluno; os celulares nem percebem |
| Celular recarregou com a rede fraca | Tenta de novo até a sala responder; não cria outro lugar |
| Pessoa saiu e voltou (outro celular) | Mesmo nome e perfil: recebe os próprios votos de volta |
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
   **mesmo nome e perfil**; os votos dele voltam. O lugar antigo pode ser tirado pelo **×**.
5. Alguém não vota: **Mostrar resultado nos celulares**. Ninguém de diretor na sala: o empate não
   decide; resolva com os + e − ou um motivo.

## Publicação

1. Publicar o Worker do Portal (cria a classe `CouncilRoomV1`, migration `council-room-v1`, e o
   limite `COUNCIL_JOIN`).
2. Publicar o ADM (binding `COUNCIL_ROOM` → `student-portal-production`).

Sem mudança no banco. Validação real pendente com o responsável.
