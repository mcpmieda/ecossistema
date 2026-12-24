# Biblioteca — Especificação v2

**Data:** 02/12/2026
**Substitui:** o plano `BIBLIOTECA.docx` (v1.0, 27/08/2026)
**Origem:** as rodadas de aprovação com o responsável em 02/12/2026

O que não estiver aqui não será construído.

---

## 1. Onde fica e como funciona por dentro

- É um módulo do Centro de Administração, dentro do repositório do ecossistema. Usa o mesmo menu, o mesmo login e o mesmo visual.
- Os dados ficam no **PostgreSQL**, como o resto do sistema.
- As fotos ficam no armazenamento privado que as fotos dos alunos já usam, **reduzidas em WebP**.
- O acesso é controlado por **uma área só, "Biblioteca"**. Quem tem a área faz tudo, inclusive os cadastros de apoio: matérias, siglas, séries, kits e locais. (Gêneros foram retirados em 03/12/2026, a pedido do responsável.)
- A **busca** fica dentro da Biblioteca, uma só, no painel de cada seção, com o leitor de códigos ao lado. Ela encontra título, autor, matéria, código ("mat42", "42"), aluno e professor.
- **Seções** (redesenho de 24/12/2026): Início, Literário (Livros e Emprestados), Didáticos (Turmas e Livros), Inventário, Relatórios e Cadastros. Não há seção de leitores: a busca abre a ficha de cada um, e quem está com livro aparece em Emprestados e nas turmas.

## 2. Pessoas

- **Alunos:** vêm da **Relação do ano** (de 2027 em diante, do relatório de alunos do Smecel), com nome, turma e situação. A Biblioteca não cadastra alunos.
  - Cada aluno tem uma identificação que não muda de um ano para o outro, então os livros e o histórico acompanham o aluno.
  - **A Biblioteca é contínua** (decisão do responsável de 22/12/2026): o livro fica com o aluno até voltar, e ela não olha o calendário. O ano dela é o mais novo que já tem turma, desde o dia em que a lista de alunos é aplicada.
  - A turma mostrada é a mais nova do aluno. A de um ano anterior ao da Biblioteca vem com o ano: "6º ANO A de 2026".
  - **Saiu da escola:** só quando a última matrícula do aluno é de desistente, transferido ou falecido.
  - **Sem turma em 2027** (o ano da Biblioteca): quem não saiu e não tem turma nesse ano, como quem terminou o 9º ano, quem ainda não foi matriculado e quem a escola marcou como "Não estuda aqui".
  - Quem saiu ou está sem turma ainda pode pegar livro: o sistema avisa, mas não impede.
- **Professores:** vêm do grupo **PROFESSORES** do Microsoft 365.
  - Podem pegar **só livros literários**. Didático é só para aluno.
- Ninguém mais pega livro.

## 3. Códigos, etiquetas e QR

### 3.1 Códigos

- **Cada exemplar tem um código só dele, que nunca é reaproveitado.**
  - Literário: `LIT-00042`. A numeração é uma só para todo o acervo literário.
  - Didático: `MAT7-0042`, com a sigla da matéria e a série. Cada combinação de sigla e série tem a própria numeração.
- "LIT" não pode ser sigla de matéria.
- A sigla e a série não mudam depois que uma etiqueta foi impressa ou um exemplar foi emprestado. Antes disso, corrigir a
  matéria ou a série dá códigos novos a todos os exemplares; os antigos não voltam a ser usados.

### 3.2 Etiqueta

- A etiqueta tem só o QR, com o código escrito embaixo.
- A etiqueta inteira (QR, espaço branco e código) é um quadrado de **4,5 × 4,5 cm**; o QR fica com 3,2 cm, com espaço branco ao redor para a leitura não falhar (pedido do responsável de 03/12/2026; antes o QR tinha 3,5 cm).
- É impressa em **folha A4 comum**:
  - as etiquetas ficam juntinhas, para economizar papel e facilitar o corte;
  - a folha tem **0,5 cm de margem** nas bordas;
  - as linhas de corte são finas e cinza-claro;
  - cabem 24 etiquetas por folha (4 colunas × 6 linhas).
- As etiquetas são impressas em lote, a partir dos exemplares selecionados. Também dá para reimprimir uma etiqueta sozinha.
- **Didático: cada etiqueta sai em dobro** (o mesmo código duas vezes), para colar em dois lugares do livro. Literário: uma só.
- **Controle das etiquetas impressas** (decisão do responsável de 03/12/2026):
  - Cada exemplar guarda se a etiqueta dele já foi impressa e colada.
  - Na tabela de exemplares do livro, um **chip** ao lado de cada exemplar mostra "SEM ETIQUETA" (vermelho) ou "ETIQUETA" (verde). O operador toca no chip quando cola a etiqueta no livro; tocar de novo desmarca. Imprimir não marca nada nem faz pergunta.
  - O botão do livro imprime **só as que faltam** ("Imprimir 3 etiquetas novas"). Reimprimir continua pelos exemplares marcados e pelo próprio exemplar.
  - Os exemplares cadastrados antes desta decisão começam como **sem etiqueta**: o responsável confirma aos poucos, pelo chip.

### 3.3 QR e página pública

- O QR leva ao link `admin.escolaieda.com/l/<código>`. Esse endereço **nunca pode mudar**, porque as etiquetas duram anos.
- Quem lê o QR com a câmera comum vê uma **página pública igual para todos os livros**. Ela diz que o livro pertence à Escola Iêda e pede, educadamente, que seja devolvido se for encontrado.
  - A página **não mostra nenhum dado de aluno**.
- A operadora lê o mesmo QR com o **leitor da Biblioteca**, que já existe no ecossistema e reconhece o código dentro do link. A leitura é contínua: os livros são lidos um depois do outro, sem fechar a câmera.

## 4. Situações e estado do exemplar

- **Situação:** DISPONÍVEL, EMPRESTADO (ou entregue, no didático), **SUMIU** ou PERDIDO.
- **Estado de conservação:** ÓTIMO, BOM, REGULAR ou RUIM.
  - O exemplar guarda **só o estado atual**, que permanece até mudar. Por exemplo, um livro devolvido como RUIM continua RUIM.
  - O sistema só pergunta o estado, de forma opcional, quando o exemplar ainda não tem nenhum.
- **SUMIU:** o livro não foi encontrado, por exemplo no inventário, e não está com ninguém.
- **PERDIDO:** o livro estava com um leitor e se perdeu. A pendência fica na ficha desse leitor.
- **"Encontrado / reposto":** devolve o exemplar a DISPONÍVEL e encerra a pendência. Vale tanto para o livro que apareceu quanto para um livro igual que a família trouxe e recebeu uma nova etiqueta com o mesmo código. Funciona escaneando ou marcando no sistema.
- **Excluir:** apaga de vez o exemplar ou o livro, junto com as fotos e todo o histórico, sem deixar registro.
  - Fica bloqueado enquanto algum exemplar estiver emprestado, entregue ou perdido com pendência.
  - O livro didático só é excluído depois de digitar **EXCLUIR** na confirmação (pedido de 03/12/2026).
  - Não existe "retirar" nem "descartar". Livro descartado ou doado é excluído.

## 5. Acervo literário

### 5.1 Cadastro

- O cadastro é feito por **título**, e o sistema cria os exemplares a partir da quantidade informada.
- Ao **reduzir a quantidade**, você escolhe quais exemplares excluir. Exemplares emprestados não podem ser excluídos.
- **Campos:**
  - título, o único obrigatório;
  - autor (pode ter mais de um);
  - editora;
  - ano;
  - volume;
  - ISBN;
  - local;
  - fotos.
- **Não há sinopse.**
- **MAIÚSCULAS** automáticas só nos campos curtos: título, autor, editora e local. O autor fica na ordem normal ("MONTEIRO LOBATO").
- **Conservação no cadastro:** todos os exemplares entram como BOM, e você ajusta só os que forem diferentes.

### 5.2 Local

- O local pode ter vários níveis, por exemplo "BIBLIOTECA > ESTANTE 3 > PRATELEIRA 2".
- O local do título vale para todos os exemplares. Um exemplar pode ter local próprio, como exceção, ajustado no detalhe dele.
- Um local em uso não pode ser apagado.

### 5.3 Fotos

- O livro tem uma capa e outras fotos, tiradas pela câmera do celular ou escolhidas da galeria.
- A foto tirada na devolução entra sempre na galeria, ligada àquela devolução.
- Para excluir uma foto basta confirmar. Não é preciso informar motivo.

### 5.4 Cadastro mais rápido

- **Código de barras (ISBN):** no Android, você aponta a câmera para o código de barras e o sistema busca título, autor, editora, ano e capa num serviço gratuito.
  - Para o serviço vai só o ISBN.
  - Onde não houver leitor, você digita o ISBN e a busca preenche do mesmo jeito.
- **Livro repetido** (mesmo título, autor ou ISBN): o sistema avisa e deixa continuar.

### 5.5 Lista do acervo

- A lista alterna entre a **estante de capas** e a **lista** em linhas. Na estante, o cartão do livro traz a foto (ou o desenho de um livro, quando não há foto), o título, o autor e quantos estão na estante (decisão do responsável de 24/12/2026). Nas linhas, na busca e na página do livro, quem não tem foto aparece com uma capa feita do título, ou da sigla da matéria e da série no didático.
- Os filtros dizem quantos livros há em cada situação, sem precisar escolher para saber.
- **Ações em massa:** mudar local, imprimir etiquetas e excluir. A exclusão segue o bloqueio da seção 4.

## 6. Empréstimos (literário)

- **Emprestar:** você escolhe o aluno ou o professor e inclui vários livros no mesmo empréstimo, **escaneando ou pesquisando**.
- **Prazo:** o operador informa a data de devolução em cada empréstimo. Não há prazo padrão.
- **Atraso:** o sistema avisa, mas não impede um novo empréstimo.
- **Renovar:** o botão só grava o novo prazo.
- **Devolver:**
  - você escaneia o livro, o sistema mostra quem o pegou, e você confirma;
  - também dá para devolver vários livros da mesma pessoa de uma vez;
  - vale só para o empréstimo que está na tela: se, nesse meio-tempo, o livro foi para outra pessoa, o empréstimo dela continua. PERDIDO e "Encontrado / reposto" seguem a mesma regra.
- **Livro que voltou pior:**
  - o sistema pede uma frase curta, e o registro cita quem pegou e o estado em que o livro voltou;
  - se o estado for RUIM, sugere tirar uma foto, sem obrigar.
- **Excluir empréstimo:**
  - serve só para lançamento errado, um por vez;
  - não deixa registro, e o livro volta a ficar como estava. Se ele tinha sido tirado de outro leitor no mesmo lançamento, o sistema pergunta se volta para esse leitor;
  - um empréstimo já devolvido não pode ser excluído.
- **Ficha do leitor:** mostra os livros em mãos, os atrasos e o histórico. Literários e didáticos aparecem separados.
- **Sem reserva de livro.**

## 7. Livros didáticos

### 7.1 Cadastro

- O cadastro de **matérias** tem a sigla de cada uma.
- O **título didático** tem matéria, série, ciclo (**ano de início e ano de fim**), quantidade e foto da capa.
- O sistema gera os exemplares, e você imprime as etiquetas e cola em cada livro.
- **Kit por série:** a lista dos livros que cada série recebe.

### 7.2 Entrega

- A entrega é **por turma**: os alunos aparecem na ordem da chamada, e você escaneia os livros de cada um.
  - Uma lista mostra o que já foi entregue e o que falta do kit.
  - Também dá para entregar a um aluno sozinho, a qualquer momento.
  - A entrega usa as turmas do ano da Biblioteca. Elas aparecem assim que a lista de alunos é aplicada, mesmo em janeiro, antes das aulas, para separar os livros de cada turma.
- **Livro que ainda está com outro aluno:** o sistema pergunta, com o nome do aluno anterior em destaque, se deve marcá-lo como devolvido e entregar ao novo.
- **Avisos grandes e curtos**, todos numa pergunta só, que deixam continuar:
  - livro de outra série;
  - livro de um ciclo que não é o do ano;
  - aluno que já tem um exemplar do mesmo título, ou que o perdeu.

### 7.3 Devolução

- Para devolver, basta **marcar como devolvido**, um livro, um aluno ou a turma inteira, sem escanear. Também dá para escanear: a câmera marca os livros, e a devolução é confirmada no fim.
- Vale para o fim do ano, para transferência e para desistência, sem precisar informar o motivo.
- O sistema guarda o dono anterior, com nome e turma.
- **Devolução por turma no fim do ano:** você escolhe a turma, vê quem ainda tem livro e marca os devolvidos.
  - Quando a lista do ano novo entra, as turmas do ano anterior continuam no fim da lista, com o ano no nome, enquanto um aluno delas ainda tiver didático da série da turma. A turma some da lista quando o último volta.
  - Elas só servem para devolver: já abrem com os livros para marcar, e a entrega é pela turma do ano novo.
  - Nelas aparecem só os didáticos daquela série. Os do ano novo ficam na turma nova, e também os de quem repete a série, enquanto o ciclo do livro não termina.
  - Didático PERDIDO não segura a turma na lista: a pendência fica na ficha do aluno.
- A **foto do estado** na devolução do fim do ano é opcional, só se o operador quiser.
- **Didático perdido:** fica PERDIDO, com pendência na ficha do aluno, até "Encontrado / reposto" ou a exclusão.

### 7.4 Ciclo

- **Prorrogar:** basta mudar o ano de fim. Não fica histórico.
- **Ciclo vencido:** aparece em "Para fazer", na tela inicial.
- **Excluir o título no fim do ciclo:** só é possível sem exemplares entregues ou perdidos com pendência. A exclusão apaga tudo.

## 8. Inventário

- Você escolhe um local ou o acervo todo e confere os livros de um destes jeitos:
  - **escaneando** cada livro;
  - **sem QR**, numa lista compacta com os botões de estado (ÓTIMO, BOM, REGULAR e RUIM) na frente de cada título e a opção de marcar a coluna inteira.
- No fim, o sistema lista os livros não encontrados, e você decide quais marcar como **SUMIU**.
- O inventário só atualiza os livros. Ele **não é guardado** como registro.

## 9. Tela inicial e relatórios

### 9.1 Tela inicial

- **Resumo:** literário e didático aparecem separados, cada um com o que está na estante (ou na escola), com os leitores, sumido e perdido.
- **Para fazer**, cada item abrindo a lista já filtrada:
  - empréstimos atrasados;
  - exemplares sem etiqueta;
  - livros sem foto;
  - livros sem local;
  - ciclos vencidos.
- **Saíram ou estão sem turma, com livro:** uma seção própria com os alunos que saíram da escola, os que estão sem turma no ano da Biblioteca e os professores que saíram do grupo PROFESSORES. Cada linha diz qual é o caso. Se o aluno voltar à escola, a pendência continua.

### 9.2 Relatórios

Os relatórios são **compactos, em linhas**:

- acervo por local, com o que está na estante, emprestado, sumido e perdido;
- empréstimos ativos, atrasados e por período;
- livros mais emprestados e leitores que mais leem;
- didáticos por turma (as do ano da Biblioteca) e por título, com entregues, perdidos e o que falta;
- livros perdidos.

A exportação é em **Excel e PDF**.

## 10. Interface

- Feita para quem é leigo: as informações já aparecem na tela, sem precisar entrar em muitas seções.
- **Celular e computador bem feitos**: a operadora usa o celular, e o computador não pode parecer uma adaptação da versão de celular.
- **Compacta**, sem ficar embolada: menos espaço vazio do que o padrão do HeroUI, mas ainda bonita, usando os próprios componentes do HeroUI v3. Segue o desenho do Desempenho: o conteúdo à esquerda e um painel só à direita, que no celular fica no topo (24/12/2026).
- Avisos grandes e curtos, sem textão.
- Nenhum texto explicativo desnecessário nas telas.

## 11. O que fica guardado e o que não fica

| Fica guardado | Não fica guardado |
|---|---|
| Livros, exemplares e o estado atual de cada um | Histórico de mudanças de estado |
| Empréstimos e entregas: data de saída, prazo, data de volta, estado na devolução e **quem fez** (apagados junto com o livro) | Prazo anterior na renovação; histórico de prorrogação do ciclo |
| A frase de quando o livro voltou pior | Anotação ou motivo na perda |
| Anotações, só o texto | Quem editou cada anotação e quando |
| Fotos | Registro de fotos excluídas |
| Matérias, séries, kits e locais | Inventários feitos |
| O dia em que a etiqueta do exemplar foi impressa | Quantas vezes a etiqueta foi reimpressa |
| | Data em que o livro virou SUMIU ou PERDIDO |
| | Turma copiada no empréstimo, porque a lista de alunos já tem |
| | Sinopse |
| | Empréstimo excluído por erro |

## 12. Fica para depois

- O aluno ver os próprios livros e prazos no Portal do Aluno. **Sem cobrança:** o responsável traz o assunto quando quiser.
- Reserva de livros, avisos por WhatsApp e multas não entram.

## 13. Verificações técnicas antes e durante a construção

Estes pontos ficam com o desenvolvimento. Não são decisões de escopo.

- **Endereço público do QR:** verificar se o caminho `admin.escolaieda.com/l/...` pode ser público sem mexer na Cloudflare. Se precisar mexer, pedir autorização antes.
- **Área "Biblioteca":** exige uma alteração no contrato de áreas e no banco, que hoje aceita só 4 áreas.
- **Serviço gratuito de ISBN:** escolher o serviço e fazer a chamada pelo servidor. Só o ISBN sai da escola.
- **Planilhas Excel:** a biblioteca de planilhas já está instalada, mas hoje só lê arquivos e vai precisar gravar.
- **Professores que saíram do grupo:** o empréstimo guarda a identificação e o nome do professor, para continuar aparecendo depois que ele sair do grupo.
