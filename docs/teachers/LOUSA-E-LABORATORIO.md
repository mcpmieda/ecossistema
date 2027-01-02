# Lousa e Laboratório

O projeto dos dois, pedido pelo responsável em 02/01/2027 (BN-DEC-237). Diz o que é, como funciona por dentro e como se prova. Antes de mexer, leia também o [guia dos professores](README.md), o [`INTERFACES.md`](../INTERFACES.md) e os [aprendizados](../APRENDIZADOS.md).

Onde está escrito **[dele]**, a decisão é do responsável. **[minha]** é escolha de quem lidera a construção, fácil de trocar. Achou caminho melhor, ou um número que se mostrou errado? Corrija aqui, na mesma PR.

## 1. O que é, em uma página

**Lousa.** O professor abre, diz o assunto, escolhe o jeito da aula e a IA desenha uma aula em telas, cada uma diferente da outra. Ele ajusta, aprova e apresenta no projetor, com laser e caneta. Nada se perde.

**Laboratório.** O professor pesquisa o conteúdo, mexe no texto como num Word com IA, escolhe figuras, recebe dicas e transforma em atividade no padrão da escola, que vai para a pasta que ele escolher na Nuvem.

**Nuvem.** Passa a ser só os arquivos.

**Páginas dinâmicas do robô.** Continuam, para aluno, turma e escola. Conteúdo de aula sai delas: o robô pergunta se leva para o Laboratório (ou para a Lousa). **[dele]**

### Palavras (uma coisa, um nome)

| Palavra | O que é | No código |
|---|---|---|
| **Quadro** | a aula guardada inteira, o que aparece na lista | `board` |
| **Tela** | cada "slide" do quadro | `screen` |
| **Roteiro** | a lista das telas antes do desenho | `outline` |
| **Experimento** | a pesquisa guardada no Laboratório | `study` |
| **Acervo** | o depósito onde quadros e experimentos ficam | `keep` |
| **Caixa fechada** | a moldura isolada onde a tela desenhada pela IA roda | `box` |
| **Motor** | o programa nosso, dentro da caixa, que mexe e escuta | `motor` |

## 2. Decisões

### 2.1 Do responsável **[dele]**
1. Busca de figura na internet pelo Brave, com a conta da escola.
2. A IA desenha livre, dentro da caixa fechada. Modelo: **Claude Sonnet**.
3. O DeepSeek (Cloudflare) confere: quando o professor pede ou sozinho, conforme ele muda. Vale para o Laboratório e para a Lousa.
4. Ao criar: parado, em movimento, interativo ou misto (a IA escolhe); aula de 50, 30 ou 20 minutos; fácil, médio ou desafiador; direto, meio-termo ou explicativo; quantidade de texto; tela de computador ou de celular.
5. Lousa no menu de baixo, com desenho de lousa de giz; criar quadro e ver os guardados; etiqueta "Não finalizado"; "Aprovado" é só um controle dele e não trava mudança.
6. Salvar sempre, a cada mudança. Cair a internet ou fechar a página não perde nada.
7. Projetor com a tela inteira; controles no computador do professor e no celular; laser, escrever na tela; Esc fecha.
8. Laboratório em tela própria, com "Iniciar nova pesquisa" no centro e a lista de experimentos.
9. Criar atividade exige título (com sugestão no padrão da escola) e pasta (navegando ou falando).
10. Modelo de Word bonito e editável fora do portal. **Parar e pedir a aprovação dele** antes de usar.
11. Barra de baixo do celular: **Hoje, Sala, Notas, Lousa e "Mais"**, que abre Mapa, Semana, Nuvem e Laboratório.
12. Figuras que o professor escolhe ficam **na Nuvem dele, na pasta `ARQUIVOS`, na raiz**. No depósito da Cloudflare ficam só os quadros e os experimentos.
13. O celular é o controle da apresentação, por uma sala ao vivo que **só liga enquanto se apresenta**: "não deixar ela ligada sempre. Desligar assim que perceber que o professor não precisa mais".
14. Sem limite de gasto só da Lousa: vale o do portal inteiro, de US$ 120 por mês, e o robô para junto. O gasto da Lousa fica anotado à parte, para mostrar o valor real.
15. **O Laboratório ganha desenho novo:** "não quero que o desenho da página do laboratório seja igual o de hoje. O de hoje tá sem vida. Queria um novo e bonito".
16. Entram, depois da base de cada tela: quadro que vira atividade, e o contrário, levando assunto e figuras; versão adaptada para aluno com deficiência ou dificuldade (letra maior, frases mais curtas, menos alternativas); prova A e prova B, feita por código, com um gabarito para cada; quadro em PDF; sorteio de aluno na apresentação, o mesmo que o robô já tem na Sala, com o nome fora da caixa. **Não entra** a pesquisa com fonte da internet.
17. Compartilhar entre professores: depois da base.

### 2.2 De quem lidera **[minha]**
1. **Tela é SVG puro** (1600×900 ou 900×1600), e não HTML solto. O desenho amplia sem perder, vira miniatura, vira figura do Word e imprime, tudo com o mesmo código. Os testes de hoje já saíram assim.
2. **Um conceito só para parado, movimento e interativo:** a tela é um desenho com alavancas (ângulo, tempo, quantidade). Parado: a alavanca fica no lugar. Em movimento: o motor a leva devagar. Interativo: o professor a puxa. **Trocar de um para o outro não chama a IA e não custa nada.**
3. **Sem banco novo.** O R2 guarda o quadro inteiro e a ficha dele (título, situação, data) nos metadados, e a própria listagem do R2 é a lista da tela. Nenhuma migration, nada no Supabase.
4. **Nada de HTML da IA fora da caixa.** Fora dela, só peças nossas.
5. **Roteiro antes do desenho.** Custa menos de 1 centavo, e o professor corrige o rumo antes de gastar com as telas.
6. Pergunta curta no robô ("o que é crase?") continua tendo resposta em texto. Só a *página* de conteúdo deixa de existir.
7. **Um quadro conta como um pedido do dia,** e não um por tela: o roteiro conta, e desenhar as telas dele é continuar o mesmo pedido (`goOnAskingV1`). Com 100 pedidos por dia e 12 telas por quadro, contar cada uma calaria o robô em oito quadros. "Outra cara" e mudar uma tela contam um.

## 3. A Lousa, passo a passo

### 3.1 Abrir
- `#lousa`. Lousa de giz desenhada (moldura de madeira, pó de giz, canaleta com giz e apagador), feita em SVG/CSS nosso, leve. No centro, **Criar novo quadro**. Embaixo, os quadros guardados, como lousinhas com a miniatura da primeira tela, título, turma ou ano, data e etiqueta: **Não finalizado**, **Aprovado** ou **Sem internet: salvo neste aparelho**.
- Tocar num quadro abre; em cada um: apresentar, duplicar, renomear, apagar (vai para a lixeira por 30 dias).
- Busca e filtro só aparecem com mais de 12 quadros.
- Vazio (primeiro uso): só o botão e uma frase em giz. Sem tutorial.

### 3.2 Criar
Uma tela só, tudo à vista, sem passo a passo:
- o assunto, escrito ou falado, grande, em letra de giz;
- as escolhas como fichas de toque: **Tempo** (50, 30, 20 min), **Dificuldade**, **Explicação**, **Texto na tela**, **Movimento**, **Tela**, e a **turma ou ano** (opcional: dá a linguagem certa);
- começa com 50 min, médio, meio-termo, pouco texto, misto, projetor. Depois, com o que ele usou da última vez;
- botão **Montar roteiro**.

O robô aceita tudo numa frase: "faz uma aula de trinta minutos de fração pro sexto ano, difícil, com coisa mexendo".

| Tempo | Telas (a IA ajusta ao assunto) |
|---|---|
| 50 min | 9 a 12 |
| 30 min | 6 a 8 |
| 20 min | 4 a 5 |

| Texto na tela | Palavras por tela, projetor | Celular |
|---|---|---|
| pouco | até 25 | até 20 |
| médio | até 50 | até 35 |
| bastante | até 80 | até 55 |

### 3.3 Roteiro
Lista das telas: título, uma linha do que mostra, sinal de parado, movimento ou interativo, e os minutos. Arrastar, tirar, pôr, mudar a linha, ou falar ("tira a terceira e põe uma de exercício no fim"). Botão **Desenhar**. A última tela sugerida é sempre uma conferência rápida com a turma.

### 3.4 Desenhar
- Três telas ao mesmo tempo. Cada uma aparece quando fica pronta e é guardada na hora.
- Fechou no meio? As prontas estão guardadas; as que faltam aparecem como "Falta desenhar", com **Continuar**.
- Tela com defeito (não abriu, texto cortado, texto em cima de texto) é vista pelo **fiscal** (5.4) e refeita **uma** vez sozinha. Se falhar de novo, aparece "Não consegui desenhar esta", com **Tentar de novo**. Nunca um quadro em branco sem explicação.

### 3.5 Editar
- A tela grande no meio e a tira de telas (embaixo no celular, ao lado no computador).
- Tocar num texto edita ali mesmo. Tocar numa figura troca, aumenta ou tira.
- Falar com o robô: "mais fácil", "troca o exemplo por futebol", "deixa o triângulo vermelho", **"outra cara"** (mesmo conteúdo, desenho novo), "põe uma tela de exercício depois desta".
- Desfazer e refazer, 30 passos. Trocar o movimento da tela, sem custo.
- **O que falar:** notas do professor em cada tela, que só ele vê na apresentação. A IA escreve as primeiras.
- **Conferir** (seção 6): um sinal discreto por tela.
- **Aprovar.** Depois disso, se mudar algo, continua aprovado, com "mudou depois de aprovado" em letra pequena.

### 3.6 Apresentar
Antes de abrir, tudo é carregado e aparece **"Pronto, mesmo sem internet"**. Dois jeitos, porque na escola existem os dois:

- **Projetor como segunda tela:** o navegador pede a permissão de gerir janelas uma vez (`getScreenDetails`), abre a janela do projetor em tela cheia lá e deixa a do professor no notebook. Sem a permissão: abre a janela e pede que ele a arraste e toque em tela cheia.
- **Projetor repetindo a tela:** tela cheia no próprio computador, com uma barra discreta que some em 2 s, e os controles no celular.

**Tela do professor:** a tela de agora, a próxima, "O que falar", o relógio da aula (previsto × passado) e as ferramentas.

| Ferramenta | Como é | Tecla |
|---|---|---|
| Passar e voltar | setas, espaço, PageUp e PageDown (o passador de slide funciona) | ← → |
| Laser | ponto vivo com rastro que some | L |
| Caneta e marca-texto | 5 cores; apaga o último traço ou tudo | C, M |
| Holofote | escurece o resto | H |
| Lupa | amplia o pedaço tocado | Z |
| Cortina | descobre a tela aos poucos | T |
| Tela preta | atenção no professor | B |
| Cronômetro | 1, 3, 5, 10 min, grande no projetor | R |
| Puxar a alavanca | o que o professor mexe, o projetor mostra | – |
| Fechar | | Esc |

Os rabiscos são da apresentação; ao fechar, **Guardar os rabiscos?** só se houver algum.

**Celular como controle:** aberto na mesma conta, o celular mostra "Apresentando: Frações" e vira controle: passar, laser com o dedo, caneta, ferramentas e "O que falar". Caiu a internet do celular? O computador segue sozinho.

## 4. O Laboratório, passo a passo

### 4.1 Abrir
**Desenho novo, e não o de hoje** **[dele]**. Da folha de hoje ficam as **funções** (`document.ts`, `paper.ts`, `titles.ts`, `worth.ts`, `figure-*`). O aspecto (`lesson-page.tsx` e `lesson.css`) é refeito no lugar do antigo, e não por cima, na proposta que ele escolher entre três.

- **Vivo, e não enfeitado:** o movimento conta alguma coisa (nasceu, encheu, entrou na folha) e para quando nada acontece. A folha continua sendo o que mais se lê. Nada infantil, nada de caixinhas brancas, nada de corte seco.
- Leve: vale a seção 10. Sem foto pesada; SVG e CSS nossos.

`#laboratorio`, com **Iniciar nova pesquisa** no centro e **Experimentos** embaixo, com a etiqueta **Em pesquisa** ou **Atividade criada**.

### 4.2 Pesquisar
- O professor escreve ou fala o assunto. O experimento já nasce guardado.
- **Papel:** o texto, em partes, editável como num documento.
- **Conversa:** "mais fácil", "tira a parte das datas", "põe um exemplo daqui da Bahia".
- **Figuras para escolher:** seis por vez, da internet, do aparelho, da Nuvem ou desenhadas. A escolhida vai para a pasta de figuras da Nuvem dele, e dali serve para qualquer atividade ou quadro.
- **Dicas:** onde pôr a figura; a ordem das questões, da mais fácil para a mais difícil; quanto cada uma pode valer, em porcentagem; o erro mais comum dos alunos no assunto; que tipo de questão combina; quanto tempo a turma leva. Cada dica tem **Usar**.
- No celular, as quatro partes viram abas; no computador, papel à esquerda e o resto à direita.

### 4.3 Criar atividade
Janela com o que é obrigatório:
1. **Título,** com a sugestão no padrão (`I ATIVIDADE DE PORTUGUÊS DO I TRIMESTRE - 6º ANO`), feita da matéria pesquisada, da turma e do número que falta na pasta (`titles.ts` já faz).
2. **Onde salvar:** navega pelas pastas da Nuvem ou fala "na pasta de atividades do sexto ano". Sem isso não cria.

E o que tem padrão: atividade, avaliação ou lista; quantas questões; de marcar, de escrever ou misto; valor; gabarito.

### 4.4 Montar
A IA monta e mostra **Como fica**, com o que mexer, sem chamar a IA sempre que der:
- **Menos páginas:** mede a folha de verdade e, nesta ordem, põe figura ao lado da questão, alternativas em duas colunas, folha em duas colunas, aperta espaços e só então margens. Diz "De 4 para 2 páginas".
- Linhas por questão, colunas, ordem, valor, modelo da folha.
- **Conferir** (seção 6).
- **Salvar:** vai o `.docx` e o gabarito, se pedido, para a pasta escolhida. O experimento guarda o caminho. Reabrir e mudar atualiza o **mesmo** arquivo; se ele foi mexido fora do portal, pergunta antes: trocar ou salvar como novo.

### 4.5 O que muda no que existe
- A "folha" de hoje (`src/teachers/home/lesson/`) vira a etapa de montar do Laboratório. Nada é jogado fora: `document.ts`, `paper.ts`, `titles.ts`, `worth.ts`, `story.ts`, `figure-*.ts` continuam.
- `#folha` passa a levar ao experimento aberto. A folha guardada hoje no aparelho de cada professor vira o primeiro experimento dele, **sem perder nada**: isto tem teste próprio.
- Pedir ao robô "cria uma atividade de fração" abre o Laboratório já pesquisando. A pergunta "coluna de atividade ou atividade de sala" (BN-DEC-233) continua igual.
- A Nuvem perde o que for de criar atividade e continua com abrir, ler, editar e organizar.

## 5. Como funciona por dentro

### 5.1 Peças

```
navegador do professor
  #lousa ─ src/teachers/home/board/      #laboratorio ─ src/teachers/home/lab/
      │ usa                                   │ usa
      ├─ keep/    guardar sempre (aparelho → servidor), lista, sem internet
      ├─ box/     a moldura, a conversa com a caixa, miniatura, figura para o Word
      ├─ check/   o sinal de conferido e a explicação
      └─ figuras  (lesson/figure-*)

/tela  (página à parte, isolada)  ─ o motor + a tela desenhada

servidor (rotas do Portal do Professor)
  /api/gradebook/teachers-keep     lista, lê, guarda, apaga           → R2
  /api/gradebook/teachers-cloud…   as figuras, pelo caminho que já há → OneDrive do professor
  /api/gradebook/teachers-portal   roteiro, desenho, mudança, pesquisa → Claude Sonnet
  /api/gradebook/teachers-check    conferência                        → DeepSeek, na Cloudflare
```

**Rota nova entra em três listas,** ou responde 404 no endereço dos professores ou passa sem limite: `OWN_PATHS` (`server/http/teachers-address-v1.ts`), `ADMIN_OPERATION_ROUTES_V1` (`server/http/admin-rate-limit-v1.ts`, com o tamanho do corpo) e a rota em `functions/[[path]].ts`. O ano de teste já vale para tudo o que começa com `/api/gradebook/`, menos a Nuvem.

### 5.2 O acervo (R2)

Por que R2, e não Supabase, D1 ou OneDrive:

| | R2 | Supabase | D1 | OneDrive |
|---|---|---|---|---|
| Espaço grátis | 10 GB | 500 MB, com 313 usados | 5 GB | 1 TB por professor |
| Depois | US$ 0,0185 por GB/mês | plano de US$ 25 | US$ 0,75 por GB/mês | – |
| Guardar a cada mudança | rápido | pesa no banco das notas | rápido | lento, mais de 1 s, e com limite |
| Já ligado | sim (cópia de segurança) | sim | não | sim |

Conta: quadro de 10 telas ocupa perto de 60 KB, e a miniatura, 15 KB. Com 40 professores e 200 quadros por ano cada um: uns **600 MB por ano**. Os 10 GB grátis duram mais de dez anos.

**Endereços no depósito** (`ecossistema-acervo`, privado, sem endereço público):

```
<base>/quadros/<professor>/<id>          o quadro inteiro, JSON
<base>/experimentos/<professor>/<id>     o experimento inteiro, JSON
<base>/miniaturas/<professor>/<id>       WebP, até 30 KB
```

`<base>` é `escola` ou `teste`: o ano de teste nunca encosta no de verdade. `<professor>` sai **sempre da sessão** (`personOf`, e depois `mustBeOpenV1`, como na Nuvem), nunca do pedido. O quadro é do professor, e não do ano letivo: ele o usa em 2028.

**As figuras ficam na Nuvem do professor** **[dele]**, na pasta `ARQUIVOS`, na raiz (nome dado por ele), criada no primeiro uso. Já existe uma com esse nome? Use a mesma, sem mexer no que há dentro:
- O quadro e o experimento guardam o **número** do arquivo no OneDrive (e não o caminho), a descrição e a fonte. Renomear ou mudar de pasta não quebra nada.
- A Nuvem é mais lenta. Por isso a figura também fica no aparelho, e apresentar só começa com todas carregadas.
- **Apagou a figura da Nuvem?** O quadro diz "A figura não está mais na sua Nuvem" e deixa escolher outra. Nunca um buraco calado. Ele foi avisado desta consequência.
- Nome do arquivo pelo assunto, legível (`frações - pizza.webp`), porque é ele quem vai ver a pasta. A mesma figura não é guardada duas vezes.
- A figura da folha (BN-DEC-234), que hoje fica só no aparelho e no Word, passa a usar o mesmo caminho: uma coisa, um lugar.

**A ficha vai nos metadados** do arquivo (`KeptHeadV1`, até 2 KB), e a lista é a própria listagem do R2, com `include: ['customMetadata']`, seguindo `truncated`, e não a conta de itens. Foi para a lixeira? A ficha leva o dia (`binned`), e quem lista apaga de vez o que passou de 30 dias: nada roda sozinho.

**Guardar sem atropelar:** cada gravação leva a marca da que ele leu (`onlyIf: { etagMatches }`; no novo, `etagDoesNotMatch: '*'`). Se outro aparelho gravou antes, o R2 devolve `null`, e a página guarda a versão deste aparelho como **cópia**, sem apagar nenhuma das duas.

**Contratos:** [`keep-v1.ts`](../../shared/teachers/keep-v1.ts) (guardar), [`board-v1.ts`](../../shared/teachers/board-v1.ts) (o quadro) e [`check-v1.ts`](../../shared/teachers/check-v1.ts) (conferir).

Tetos no código: 1 MB por quadro, 300 KB por figura, 100 MB por professor no depósito, 8 GB no total (avisa na Saúde aos 6 GB).

### 5.3 Nunca perder

1. Mudou: grava **no aparelho** na hora (Cache Storage, como as figuras da folha; `localStorage` é pequeno para isto).
2. Parou de mexer por 1,5 s, ou passou 10 s mexendo: manda ao servidor.
3. Sem internet ou erro: fica no aparelho, com a etiqueta, e vai sozinho quando a internet volta ou a página abre.
4. Fechou no meio: ao abrir, o que estiver no aparelho e for mais novo sobe primeiro.
5. Sair da conta: **só depois** de subir o que falta. Não subiu? Avisa antes. Depois, o aparelho fica limpo, porque o computador da escola é de todos.

Estados à vista: **Salvando**, **Salvo**, **Salvo neste aparelho**.

### 5.4 A caixa fechada

`/tela` é uma página só dela, com cabeçalho próprio em `public/_headers` (`! Content-Security-Policy` e `! X-Frame-Options`, e depois os dela, **abaixo** da regra geral):

```
Content-Security-Policy: sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline';
  style-src 'unsafe-inline'; img-src blob: data:; connect-src 'none'; form-action 'none';
  base-uri 'none'; frame-ancestors 'self'
```

- Não use `srcdoc` nem `blob:`: eles herdam a CSP do portal e mudam de um navegador para outro.
- A moldura também leva `sandbox="allow-scripts"`, **nunca** com `allow-same-origin`. A caixa não tem conta, cookie, armazenamento nem internet.
- **Ir para outro endereço por dentro dela** (`location = …`) não é coberto pelo `connect-src`: quem barra é o `default-src 'self'` do portal, que vale para toda moldura dele. Tem teste próprio, e quem abrir o `frame-src` do portal abre a caixa.
- **O motor vai escrito dentro da página.** Um arquivo `type="module"` à parte não carrega: a caixa não tem origem, e o módulo exige uma.
- O portal manda por mensagem o SVG, as letras (`FontFace` a partir dos bytes) e as figuras (`Blob`). O que **volta** da caixa é dado de estranho: passa por `zod`, com tamanho máximo.
- Nenhum dado de aluno entra na caixa. Nunca.
- **O que o servidor recusa antes de guardar:** todo laço (`for`, `while`, `do`), `setInterval`, `setTimeout`, `requestAnimationFrame`, `fetch`, `import`, `eval`, `Function`, `WebSocket`, `RTC`, `location`, `open(`, `<foreignObject`, `<script` fora do lugar, endereço `http` e mais de 60 KB. Um `for (;;)` trava a página tanto quanto um `while`: para repetir, o motor dá `tela.repete(n, faz)`, com até 500 voltas, e as listas têm `forEach` e `map`. Isto evita travar; quem fecha a caixa é a CSP.
- **Travou?** A caixa diz "pronta" em até 3 s. Se não disser, a tela é marcada com defeito. Antes de abrir uma tela pela primeira vez, a página anota qual é; se a página morrer, na volta aquela tela não abre sozinha.
- **Fiscal** (dentro da caixa, nosso): mede cada texto com `getBBox` e acusa texto fora da tela, em cima de outro texto, menor que 26 px (projetor) ou com pouco contraste. Primeiro encolhe ou quebra a linha; se não resolver, pede à IA que refaça, uma vez, dizendo o que está errado.

### 5.5 O motor

Até 12 KB. A IA escreve o desenho e uma função que o redesenha para cada posição das alavancas:

```html
<svg viewBox="0 0 1600 900">…<g id="rampa">…</g><text id="valor" data-largura="500">…</text></svg>
<script type="tela">
tela.alavanca('angulo', { de: 0, ate: 60, inicio: 25, nome: 'Ângulo da rampa', unidade: '°', vaiEVolta: 14 });
tela.desenha(({ angulo }, acha) => {
  acha('#rampa').setAttribute('transform', `rotate(${-angulo} 200 700)`);
  acha('#valor').textContent = `Força: ${Math.round(600 * Math.sin(angulo * Math.PI / 180))} N`;
});
</script>
```

| Peça do motor | Para quê |
|---|---|
| `alavanca` | um número que se puxa ou que anda sozinho |
| `gira`, `arrasta` | pegar o objeto com o dedo; por baixo, é uma alavanca |
| `passos` | a conta que se resolve linha a linha |
| `mostra` | tocar e descobrir a resposta |
| `escolhe` | pergunta com alternativas |
| `repete` | faz algo até 500 vezes, no lugar do laço |
| `desenha` | redesenha; é sempre uma conta, sem guardar nada |

Como o estado inteiro são as alavancas, **sincronizar o projetor é mandar números**, e a tela parada é a mesma com a alavanca no `inicio`. O motor é o único dono do relógio: para quando a tela não está à vista, respeita "menos movimento" e, se a máquina não der conta (3 quadros seguidos acima de 50 ms), passa para 15 por segundo e, se preciso, para.

### 5.6 Nenhum igual ao outro

- **Caderno de direções:** umas 40, nossas, curtas (material, paleta, composição, letra, atmosfera): recorte de papel, xilogravura de cordel, azulejo, planta de arquiteto, cartaz de cinema, giz, bordado, mapa antigo, néon, caderno de campo…
- A cada quadro, **o código** sorteia três, fora as dos últimos 20 quadros do professor (`estilo`, na ficha). A IA escolhe a que combina com o assunto. Dentro do quadro, a direção se mantém e a **composição** muda de tela para tela.
- **Prova:** 30 quadros de assuntos variados lado a lado. Um revisor que não desenhou diz quais se parecem. Meta: no máximo 2 pares.

### 5.7 As chamadas de IA

| Chamada | Modelo | Esforço | Saída | Custo estimado |
|---|---|---|---|---|
| Roteiro | Sonnet 5.6 | baixo | até 1,5 mil | menos de US$ 0,01 |
| Uma tela | Sonnet 5.6 | baixo; médio na interativa | 2 a 4 mil | US$ 0,02 a 0,04 |
| Mudar uma tela | Sonnet 5.6 | baixo | só o trecho que muda | US$ 0,005 a 0,02 |
| Pesquisa do Laboratório | Sonnet 5.6 | baixo | 2 a 3 mil | US$ 0,02 a 0,03 |
| Conferir | DeepSeek V4.1 Flash, na Cloudflare | sem pensar | curta | perto de zero |

- O manual de desenho é igual em todas: fica no começo, com `cache_control`, e a parte que muda vai no fim. Confirme com `cache_read_input_tokens`.
- Mudar é por trecho (de → para), e não a tela inteira de novo.
- Antes de escrever a chamada, leia a documentação da API (modelos 5.6: o pensamento não se desliga, o esforço padrão é médio, trate `refusal`).
- **Medir de verdade na primeira semana** e corrigir esta tabela. Quadro de 50 min: perto de US$ 0,30. Vinte professores com três por semana: perto de **US$ 77 por mês**. Ele escolheu não ter limite separado.

## 6. Conferência (DeepSeek)

- **O quê:** a resposta certa de cada questão, a conta, a data, o nome, a regra, o português; nas telas, o texto e os números.
- **Quando:** ao tocar **Conferir**, ou sozinho, 4 s depois de o professor parar de mexer, só no que mudou (marca por SHA-256 do texto: o mesmo texto nunca é conferido duas vezes).
- **Como aparece:** sinal verde pequeno; ou amarelo, com uma linha do porquê, e **Arrumar** (o robô muda, com Desfazer) ou **Está certo** (não pergunta mais daquela).
- **Nunca** muda nada sozinho e nunca impede salvar ou apresentar. Se falhar: "Não consegui conferir agora".
- Nome de aluno sai antes (`withoutNamesV1`).
- **Medido hoje:** 138 questões de marcar, 20 erros plantados, achou os 20, nenhum aviso à toa, US$ 0,003. **Falta medir** em questão de escrever, em texto e em tela. Só vai ao automático o que passar de **95% dos erros achados e no máximo 5% de aviso à toa**; o que não passar fica só no botão.

## 7. O Word bonito

### 7.1 O modelo (conversa própria, com o Word deste computador)
Três modelos para ele escolher, com o timbre da escola (está no banco; **nunca** no repositório), cada um numa atividade de verdade de matérias diferentes. Regras:
- **Bonito em preto e branco.** A escola copia em preto: nada pode depender de cor, e cinza cheio gasta tinta. Mostrar colorido e em preto.
- **Tudo nativo do Word:** tabelas, estilos, seções, caixas. Nada de texto em imagem. Ele abre no Word, no celular e no LibreOffice, e edita.
- Até 300 KB sem figuras. Abre sem "reparar". Letra de 11 a 12.
- **Peças:** faixa de título; linha de nome, turma, data e nota; questão com número em destaque; alternativas em 1, 2 ou 4 colunas; linhas de resposta; figura ao lado; quadros "Leia", "Para lembrar", "Desafio", "Você sabia?"; verdadeiro ou falso em grade; ligar colunas; completar; linha do tempo; papel quadriculado; mapa para pintar; **caça-palavras e cruzadinha feitos por código**, de graça; equação de verdade do Word (OMML); critérios de correção; rodapé com a página.

**Com os três prontos, para-se só essa parte** até ele escolher, com as imagens à vista. O resto segue.

### 7.2 Depois da aprovação
`document.ts` passa a montar o modelo escolhido. A IA escolhe a **peça** de cada questão numa lista fechada, e o código desenha: o aspecto melhora porque a IA ganha mais peças, e não porque escreve formatação.

### 7.3 O que a Cloudflare oferece para formatar (pesquisado em 02/01)
- **Browser Run** (10 h por mês incluídas): transforma página em imagem ou PDF. O navegador do professor faz o mesmo de graça. Não usar agora.
- **Containers com LibreOffice** (375 min de processador por mês incluídos): converte e confere `.docx`. A conversão da Microsoft, que já usamos em "Como fica", faz isso. Só se ela falhar.
- **Workers AI:** escolher a peça certa para cada questão, barato. Medir contra o Sonnet antes.
- Conclusão: o ganho está nas peças nativas, nas equações e na medida real da página. Falta confirmar com prova.

## 8. A barra com "Mais"

- A barra de baixo mostra o que cabe pela **largura dela** (64 px por página), e não pelo tipo do aparelho. Não coube tudo: quatro páginas e **Mais**, que abre as outras em ícones grandes.
- As quatro **[dele]**: Hoje, Sala, Notas e Lousa. Enquanto a Lousa não existe, a quarta é a Semana (`STAY`, em `foot-bar.tsx`).
- Estando numa página de dentro do Mais, o botão mostra o ícone e o nome dela.
- No computador, todas aparecem em cima.
- Tecla voltar do celular fecha o Mais. Alvo de toque com 44 px ou mais. Conferir em 320, 360, 390, 430 e 768.

## 9. Segurança e privacidade

1. Todo caminho do acervo nasce da sessão no servidor. Teste: a professora A pede o quadro da B pelo número e recebe "não existe".
2. Nenhum nome de aluno vai à IA, à caixa, ao Brave ou à conferência.
3. Texto pesquisado, resultado de busca e SVG da IA são dados, e nunca ordens para o robô.
4. Figura de fora entra só pelo caminho da BN-DEC-234, redesenhada no aparelho.
5. O Centro vendo como professor segue a regra que já existe para gravar.
6. O depósito não tem endereço público. Nada de link solto.
7. Testes de fuga da caixa, todos obrigatórios: `fetch`, imagem para fora, navegar a si mesma, navegar o portal, ler o portal, `localStorage`, cookie, abrir janela, WebRTC, laço sem fim, mensagem gigante, mensagem com forma errada.

## 10. Leve e rápido

| O quê | Limite |
|---|---|
| Lousa e Laboratório no primeiro carregamento do portal | 0 KB a mais: só carregam quando abertos |
| Código da Lousa; do Laboratório | até 60 KB cada, comprimido |
| Motor e página `/tela` | até 15 KB |
| Abrir a lista, 50 quadros | até 1 s no celular |
| Abrir um quadro guardado | até 1,5 s |
| Passar de tela na apresentação | até 100 ms |
| Laser no projetor ao lado; pelo celular | até 50 ms; até 200 ms |
| Movimento | 30 por segundo num celular fraco (processador 6× mais lento no teste) |
| Caixas vivas ao mesmo tempo | 2: a de agora e a próxima. As outras são miniaturas |
| Memória depois de passar 12 telas, três vezes | não cresce |

Medir antes e depois, no site, e pôr o número na PR.

## 11. Provar integralmente

O responsável: "a cada tarefa realizada para esse novo projeto PROVE INTEGRALMENTE que tudo funciona". **Pronto** quer dizer provado, com a prova guardada. Cada PR traz uma tabela: o que foi prometido, como foi provado, o resultado, e o que **não** foi provado.

### 11.1 Cada entrega
1. Teste do comportamento, que **falha** no código sem a mudança.
2. Caminho ruim: sem internet, lento, fechou no meio, dois aparelhos, resposta estranha da IA, limite atingido.
3. Nome comprido, lista cheia, lista vazia, celular de 320 px, computador, zoom normal.
4. No site, no ano de teste, e com o número medido.
5. Um revisor que não escreveu o código tenta quebrá-lo. Entregue a ele o código, e não a sua opinião.

### 11.2 A prova grande
- **Professores de todas as matérias do ano de teste** **[dele]**, cada um com um quadro e uma atividade.
- **Lousa:** 30 quadros; todas as combinações de movimento × tempo × dificuldade ao menos uma vez. Nenhuma tela quebrada; nenhum texto cortado; contas certas; o mais parecido com outro, mostrado.
- **Laboratório:** 30 atividades salvas, abertas no Word de verdade e editadas.
- **Nunca perder:** 20 quedas de internet e 20 fechamentos no pior instante. Perda aceita: zero.
- **Conferência:** banco com erros plantados, de todos os tipos.
- **Uso falado:** os pedidos de um professor comum, sem a frase certa.
- **Apresentação:** 50 minutos seguidos, sem internet a partir do minuto 1.

### 11.3 Só ele prova
Projetor da sala, celular na mão andando, passador de slide, impressora da escola. Entregue a ele uma lista curta, uma coisa por linha.

## 12. Não errar de novo (medido neste repositório)

**Sonar, 141 apontamentos nas últimas 40 PRs.** Escreva já assim:

| Vezes | Regra | Faça |
|---|---|---|
| 25 | S3776 função complexa demais (máx. 15) | uma função, uma decisão; devolva cedo; separe por tipo |
| 14 | S3358 ternário dentro de ternário | função com `if` e `return`, ou um mapa |
| 11 + 5 | S5843 e S8786 expressão regular complexa ou lenta | duas simples; sem `.*` repetido; texto fixo com `includes` |
| 9 | S4624 crase dentro de crase | monte a parte antes, numa constante |
| 8 | S7780 barra dobrada | `String.raw` |
| 7 | S6479 `key` pelo índice | use o `id` |
| 6 | S7776 lista para saber se contém | `Set` e `.has` |
| 4 | S6819 `role="group"` | `<fieldset>` ou o componente da casa |
| 4 | S7721 função que não usa nada de dentro | fora do componente |
| 3 cada | S1121, S7781, S6582, S7750, S4043, S6557 | não atribua dentro de expressão; `replaceAll`; `?.`; `findLast`; `toReversed`; `startsWith` |
| 3 | css S4666 seletor repetido | um lugar só |
| 2 cada | S7727, S6481 | `.map((x) => f(x))`; `useMemo` no valor do contexto |

**CI, 14 quedas em 200 rodadas: 5 das 6 últimas foram teste de unidade, e 1, formatação.** Por isso, antes do último commit:
1. `npx prettier --check` nos arquivos mudados.
2. `npm run typecheck` (e não `tsc --noEmit`, que sai limpo com erro).
3. Os testes que **citam** o que mudou (`git grep` pelo nome da função, do texto e da classe CSS), e não só os da pasta.
4. Todo CSS novo com o seu `.css.d.ts`.
5. `git diff origin/main --stat`: só o que é seu.
6. Sem `[skip ci]` no último commit nem no título.

**O que não vale a pena parar por causa:** aviso automático do Copilot sem cota; `student-photo-codec-provenance-mismatch` (outra PR entrou: traga a `main`); teste conhecido como instável, depois de rodar sozinho e passar. **O que nunca se pula:** segurança, tipos, teste que falha por defeito, Sonar no SHA final.

Armadilhas já conhecidas: [`APRENDIZADOS.md`](../APRENDIZADOS.md). Leia inteiro antes de começar.

## 13. Código

`AGENTS.md` manda. Para este projeto, em especial:
1. Reaproveite: figuras, títulos, valor, pastas da Nuvem, voz, histórico de desfazer e a tela de "Salvando" já existem. Procure antes de criar.
2. Nenhuma biblioteca nova sem decisão registrada. Nada de editor de slide, de motor 3D ou de gerador de Word prontos: pesam e não cabem aqui.
3. Uma coisa, um lugar. Lousa e Laboratório usam o **mesmo** `keep/`, `box/` e `check/`.
4. Sem opção, camada ou "para depois" que ninguém pediu.
5. Comentário só do porquê.
6. Antes de entregar, apague as tentativas.

## 14. Riscos e saída

| Risco | Sinal | Saída |
|---|---|---|
| A caixa não fecha como esperado no Safari | teste de fuga | sem interativo no iPhone: a tela fica em movimento |
| Gasto acima do previsto | custo real por quadro | menos telas por vez; roteiro mais curto; esforço menor; limite de pedidos por dia, no Painel dos Professores |
| Computador da escola fraco | motor cai para 15 por segundo | movimento desligado sozinho, com aviso discreto |
| Navegador sem gerir janelas | permissão negada | arrastar a janela, ou o celular como controle |
