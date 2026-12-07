# Conselho ao vivo — votação pelo celular

Pedido do responsável em 07/12/2026 (BN-DEC-062), com as dez decisões respondidas por ele no mesmo
dia (PR #1616).

## Para quem usa

1. **Coordenadora, no PC:** no Conselho, com a turma aberta, toca em **Votação pelo celular**. A tela
   mostra um QR grande, o endereço `…/conselho` com um código de 6 letras e números, e a lista de
   quem entrou. **Tela cheia** serve para o projetor.
2. **Professor, no celular:** lê o QR com a câmera (ou abre `/conselho` e digita o código), escreve o
   nome, escolhe **Vou votar** ou **Só vou acompanhar** e toca **Entrar**.
3. **Coordenadora:** confere a lista (a chave **Vota** de cada pessoa; o **×** tira alguém) e toca
   **Iniciar com os presentes**. A reunião da turma abre junto, se ainda não estiver aberta. Quem
   chegar depois entra direto, como antes de iniciar.
4. O aluno do cartão no PC aparece no celular de todos: foto, nome, número, situação, nota final de
   cada componente (as abaixo em vermelho) e frequência do ano. Trocar de aluno ou de turma no PC
   troca nos celulares.
5. **Abrir votação**: o celular de quem vota vibra; a pessoa toca **Aprovar** ou **Reprovar** e pode
   mudar até encerrar. A contagem aparece ao vivo no PC e nos celulares, com quantos votaram; o PC
   mostra um ✓ ao lado de quem já votou, sem o voto. Com as duas coisas juntas, quem olha a tela na
   hora pode deduzir o voto de alguém (o ✓ e o número sobem juntos): é o que o responsável escolheu.
6. **Encerrar votação**: o resultado aparece nos celulares e os votos vão para os contadores do
   Conselho, somados aos que a coordenadora contou à mão (quem está sem celular). A maioria decide e
   o empate não decide, como sempre. **Votar de novo** reabre. Passar para outro aluno com a votação
   aberta pergunta antes: **Continuar votando** ou **Encerrar e sair** (encerra e grava). Trocar de
   turma não pergunta: encerra, grava e troca; a turma deixada com alunos por decidir pisca.
7. **Encerrar** (no painel ao lado da fila) fecha a sala: os celulares mostram "Reunião encerrada".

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
- **Voto:** fica só na sala. Ao abrir, a tela manda as contagens atuais do Conselho; a sala separa
  o que foi contado à mão e soma os celulares ao fechar, e guarda por aluno só quanto os celulares
  deram (nunca quem), para que recarregar a página ou voltar ao aluno não conte em dobro. A tela
  grava o total com a operação `vote` do Conselho (`relational-council-v3`) na turma do próprio
  cartão. Sem migration, sem tabela nova, sem histórico (BN-DEC-049/052).
- **Cartão do aluno:** montado na tela da coordenadora com o que ela já tem, mais o número e a
  frequência da Ficha (`student-records-v1`) e a foto do cartão reduzida a JPEG de 160 px. O
  celular nunca consulta o banco.
- **Página do celular:** `conselho.html` (`src/council-live/phone/`), separada do Centro, sem
  armazenamento no navegador; tela acesa (Wake Lock) e marca d'água com o nome e a hora. Feita para
  abrir na hora: só React e CSS próprio (sem HeroUI, zod nem fonte para baixar, ~70 KB comprimidos);
  o HTML já traz o brasão e o título, e a consulta do lugar sai antes do React. A escolha de não usar
  HeroUI vale só para esta página, de uso único no ano, por quem nunca a viu.
- **Limites:** 60 pessoas, nomes de 60 caracteres, 8 h de vida; a sala some 1 h depois de encerrada.

## Situações

| Situação | O que acontece |
|---|---|
| Professor sem celular | A coordenadora soma o voto dele com os + e − do Conselho; o gravado é celular + mão |
| Internet do celular cai | "Reconectando…"; o voto pendente é reenviado sozinho |
| Bateria acaba | Entra de novo em outro aparelho; a coordenadora tira o lugar antigo |
| Chegou atrasado | Entra direto e cai no aluno da tela |
| Alguém de fora | Precisa do código e aparece na lista; a coordenadora tira; encerrar invalida tudo |
| Não leciona na turma | Chave **Vota** desligada; vale para a turma do cartão |
| Empate | Não decide; **Votar de novo** ou outro motivo |
| PC da coordenadora recarregou | O endereço guarda o código (`?sala=`): volta à mesma sala; os celulares nem percebem |
| Várias turmas na reunião | A sala é da reunião: trocar a turma no PC troca nos celulares |

## Publicação

1. Publicar o Worker do Portal (cria a classe `CouncilRoomV1`, migration `council-room-v1`, e o
   limite `COUNCIL_JOIN`).
2. Publicar o ADM (binding `COUNCIL_ROOM` → `student-portal-production`).

Sem mudança no banco. Validação real pendente com o responsável.
