# Robô personalizado: como encaixar no Portal do Professor

Feito em 31/12/2026 e acertado sobre a `main` no commit `8f47c4e9`.

- **Onde está:** numa PR em rascunho, na pasta `docs/teachers/robo-personalizado/`. É material para encaixar: nada do portal usa esta pasta, e nenhum arquivo do portal foi alterado. O responsável pediu assim, separado, "só para depois a outra IA incrementar dentro da página".
- **Quando encaixar:** só quando o responsável pedir.
- **Exemplo funcionando:** https://claude.ai/artifact/QC2HcgSiHBjkVTGAwNqhsb (partes Personalizar, No chat e Movimentos). A página é privada: abre só na conta do responsável. Sem ela, veja "Rodar esta pasta".

## O que tem nesta pasta

| Pasta | O que é |
|---|---|
| `para-o-portal/src/teachers/home/robot/` | O código pronto, nos mesmos caminhos do repositório |
| `para-o-portal/mudancas-no-robo.patch` | O que muda nos 6 arquivos que já existem lá (`body`, `scene`, `awake`, `robot`, `robot.worker`, `moods`) |
| `pagina/`, `pagina-fonte/`, `build.mjs` | A página de exemplo. `build.mjs` faz `pagina/robo/` a partir do código do portal |
| `testes/` | Testes e desenhos de conferência |

`para-o-portal/src/shared/`, `device.ts`, `sizes.ts`, `robot.css` e `robot.css.d.ts` são cópias iguais às do repositório, só para a página de exemplo montar. Não copie.

Fora do Git: `pagina/real-estrela.webp` (4,2 MB), a animação da aba Realista da página. Ela não vai para o portal; sem ela a página mostra a imagem parada.

## Encaixe, em ordem

0. **Começar numa branch nova da `main`** e trazer daqui só o que for usado. A `main` recebe merge commit, então juntar esta PR levaria a pasta inteira (uns 5 MB) para o histórico. Depois do encaixe, fechar esta PR.
1. **Copiar os arquivos novos** para os caminhos definitivos: `alive.ts`, `poster.ts`, `wardrobe/` e `studio/` (com `studio/pecas/*.webp`). Na raiz do repositório:

```sh
git fetch origin claude/robo-personalizado
git archive FETCH_HEAD docs/teachers/robo-personalizado | tar -x -C /tmp
P=/tmp/docs/teachers/robo-personalizado/para-o-portal
cp -r $P/src/teachers/home/robot/{alive.ts,poster.ts,wardrobe,studio} src/teachers/home/robot/
git apply --3way $P/mudancas-no-robo.patch
```

2. **O patch** é a última linha acima. Se a `main` mudou, juntar à mão: o patch é pequeno em `body`, `robot`, `robot.worker` e `moods`; `awake` agora entrega o robô vigiado por `alive.ts`; em `scene` entram `wear`, `hello`, `show`, o olho e a tela do peito desenhados por `wardrobe/face.ts`, o ritmo dos quadros e os avisos de falha.
3. **Rodar** `npm run format`, `npm run lint`, `npm run typecheck` e `npm test`. As linhas aqui não passaram pelo formatador nem pelo lint do projeto. Em `tests/teachers/`, o `mountRobot` de mentira de `portal`, `door`, `school-flight` e `never-lost-on-screen` precisa dos métodos novos (`fit`, `wear`, `hello`, `show`, `drawn` e `end`, que tomou o lugar de `dispose`).
4. **Guardar no banco**, por professor. O modelo é o dos lembretes:
   - coluna nova em `gradebook.professor_conta`, por exemplo `robo jsonb` (nulo = robô da escola). Migração nova e aditiva, aplicada antes do deploy;
   - operação `robot` em `shared/teachers/portal-v1.ts`, `portal-request-v1.ts` e `portal-changes-v1.ts`, com a mesma trava dos lembretes (`entry.oid !== person.oid` recusa);
   - no pedido, limitar o tamanho (o visual mais cheio tem 1,2 KB; 4 KB sobra) e gravar `keepLook(readLook(pedido))`. `readLook` aceita qualquer coisa e devolve só peças, cores e textos válidos;
   - junto do visual, guardar `robo_em` (a hora da escolha, que chega no pedido como `at`) e só gravar se for mais nova: `where robo_em is null or robo_em < $at`. Assim um pedido atrasado nunca apaga o novo;
   - na leitura, devolver o visual junto do portal, como `reminders`.
5. **Vestir o robô** da visita, em um lugar só, quando o portal abre e quando muda:

```tsx
import { dressRobot } from './robot/awake';
import { dateOn } from './robot/wardrobe/dates';

useEffect(() => {
  dressRobot(look, dateOn(today, { isWoman, teachesMath }, chosenByTheSchool)?.id ?? null);
}, [look, today]);
```

   Vale para a entrada e para o chat, porque é o mesmo robô. `today` é o `today` do portal (dia da escola).
6. **Abrir a tela de personalizar** só quando pedirem, em tela cheia, já salvando sozinha:

```tsx
import { keeper } from './robot/studio/keep';
const RobotStudio = lazy(() => import('./robot/studio/RobotStudio'));

// Uma vez, quando o portal abre para este professor.
const [box] = useState(() =>
  keeper({
    who: person.oid,
    send: async (look, at) => {
      const answer = await fetch(url, { method: 'POST', keepalive: true, headers, body: JSON.stringify({ robot: look, at }) });
      if (!answer.ok) throw new Error(String(answer.status));
    },
  }),
);
const [look, setLook] = useState(box.left ?? fromServer);

<RobotStudio
  look={look}
  asides={asides}
  onKeep={(next) => { setLook(next); return box.keep(next); }}
  onKeepAsides={saveAsides}
  onClose={close}
/>;
```

   Ela ocupa o lugar onde for posta (`--rs-tall` muda a altura) e tem o próprio robô. Com 800 px ou mais de largura, palco e peças ficam lado a lado. Usar o caminho de pedidos que o portal já tem no lugar do `fetch`, desde que ele aceite `keepalive`. No fim da sessão do professor, `await box.end()`.
7. **Capa do portal**: usar o mesmo `Robot` que já está na entrada. Vestido por `dressRobot`, aparece igual.
8. **Fechar a entrega** pelas regras do `AGENTS.md`: registrar as decisões do robô em `docs/gradebook/DECISIONS.md` (ainda sem número), contar em `docs/teachers/README.md` como ele funciona e levar para `tests/teachers/`, em vitest, o que vale dos testes daqui.

## O que decidir com o responsável antes do encaixe

1. **HeroUI:** a regra do repositório é HeroUI em todas as telas. A de personalizar tem desenho próprio, em estilo de jogo, para ser leve. Precisa do sim dele, ou de trocar botões e abas.
2. **Onde fica o botão** que abre a tela, e onde o robô aparece na capa do portal.
3. **Quem é professora:** o portal não sabe, e o Dia da Mulher depende disso. O mesmo vale para quem dá Matemática, se não der para tirar das turmas.
4. **Centro ADM:** se a tela para ligar e desligar as datas entra já ou depois.
5. **No celular dele:** ainda falta ele dizer se as trocas aparecem na hora (veja "Se o robô parar").

O Voltar do celular tem que fechar a tela de personalizar sem sair do portal (`way-out.ts`). Isso não foi feito aqui.

## Regras do responsável sobre o robô

Pedidos de 31/12/2026, nas palavras dele:

- "Eu quero bastante coisa que o professor consiga personalizar", "para meninos, para meninas", "igual como se fosse um joguinho", "no tema da página", "um visual com qualidade boa que não pese na página".
- "Fora das datas comemorativas, o robô personalizado aparece no chat, da maneira que a pessoa personalizou." Na data, entra a roupa da data.
- "Pra tanto lá quanto aqui ser o mesmo robô."
- "Faz a capa igual" à do vídeo realista.
- "Deve ser salvo assim que for clicado pra selecionar."
- "Não deixar boca de humano lá. Deixe a boca dele mesmo."

## Salvar a cada toque

Pedido do responsável em 31/12/2026: "deve ser salvo assim que for clicado pra selecionar". Não existe mais botão Salvar.

- Cada escolha chama `keep` na hora: peça, cor, estampa, visual pronto, sorteio, desfazer e refazer. Nome e frase, enquanto a pessoa escreve.
- No lugar do botão fica um aviso: `Salvo`, `Salvando` (se passar de 0,4 s), `Ainda salvando` (se passar de 7 s) ou `Não salvou. Tentar`, o único que se aperta.
- `studio/keep.ts` cuida do servidor: grava no aparelho na hora e manda só a última escolha, 0,9 s depois do último toque. Se a pessoa não para, manda no máximo a cada 5 s. Nunca um pedido por toque.
- Fechou a página: a última escolha vai na hora, com `keepalive`. Sem internet: fica no aparelho, tenta de novo sozinho e vai quando a internet volta ou na próxima vez que o portal abrir (`box.left` é ela).
- Fica guardado por professor (`who`), para um aparelho de vários não misturar.
- Na página de exemplo não há servidor: o visual fica só no aparelho.

## Se o robô parar

No celular do responsável, em 31/12/2026, o robô congelou na tela: as escolhas eram marcadas e ele não mudava. Com as mesmas escolhas, aqui, nada falhava. Tirando do robô o desenho 3D, ou dando um erro no lugar onde ele vive, a versão anterior congelava igual. Android faz isso quando falta memória ou quando o aplicativo vai para trás. A causa exata no aparelho dele não foi vista.

`alive.ts` cuida disso, também na entrada e no chat do portal:

- pergunta ao robô, a cada segundo, se está vivo e se está desenhando, e confere se as primeiras trocas chegaram à tela. Se a imagem parece parada, ele vira o robô um pouquinho antes de dar alarme: parado de verdade não é defeito;
- quando não, põe outro no lugar, vestido igual, na mesma posição da tela. Depois de duas vezes, desenha junto com a página e com menos pontos;
- quando nem assim, a tela avisa, com botão de tentar de novo. As escolhas continuam sendo salvas;
- um dedo na tela sempre acorda o robô, mesmo que o aparelho diga que a página está escondida.

O aviso traz um código para achar a causa. A letra: `G` o aparelho tomou o desenho, `P` não responde, `Q` parou de desenhar, `T` o desenho não chega à tela, `E` erro no código, `N` nem abriu. O número é quantas vezes; `a` é fora da página (worker), `b` é junto dela. Em Movimentos, começa com `M`.

Com `tells: true` (só na página de exemplo) ele avisa também quando voltou sozinho. No portal, deixar sem.

Quem usar o robô nunca guarda `robot.canvas`: pega de novo cada vez, porque ele pode ser trocado. Tamanho se observa no lugar dele, não no canvas.

## Regra do robô no chat

- Dia comum: o robô como o professor montou.
- Data comemorativa: entram só as peças da data (`lookOn`), o resto continua do professor. Acabou a data, volta sozinho. O visual guardado nunca é alterado.
- As 18 datas e seus períodos estão em `wardrobe/dates.ts`. Se duas caem juntas, aparece a mais curta.
- O Centro ADM pode escolher: `dateOn(dia, pessoa, [{ date: 'natal', from: '2027-12-01', to: '2027-12-25' }])`. Com `date: null`, nenhuma data naqueles dias. A tela do ADM ainda não existe.
- Dia da Mulher aparece só com `isWoman`, e Dia da Matemática só com `teachesMath`. O portal hoje não diz se é professora: sem essa informação, a data não aparece para ninguém.
- Folclore alterna quatro personagens ao longo do dia.
- Os movimentos próprios de cada data (sanfona, bumbo, embaixadinha) estão em `pagina/datas.js` e `pagina/cena.js`. O portal tem só as roupas; levar os movimentos é outro trabalho.

## Comparação do robô do portal com o da página

São o mesmo robô desde 31/12/2026. A página passou a usar o `body.ts` do portal. O gesto de ler a folha (`read`), que entrou no portal depois da primeira versão deste pacote, já está no código daqui e na parte No chat: o robô lê com qualquer roupa. Na lista de Movimentos ele ainda não aparece. Diferenças que existiam na página: cubo das rodas laranja e escudo mais saltado (tirados), e faltava a lanterna (entrou, com o movimento 32 em Já no portal).

## Cuidados

- `id` de peça, cor ou data nunca muda depois que alguém guardou.
- Peça nova: uma linha em `wardrobe/catalog.ts` e a construção em `head.ts`, `clothes.ts` ou `extras.ts`. A miniatura sai de `node testes/thumbs.mjs <lugar>`.
- Nada aqui usa estilo ou script dentro do HTML, então a CSP de produção não muda.
- O retrato do robô vestido fica no aparelho (`poster.ts`), para ele não abrir com a roupa da escola. Ao sair da conta, chamar `forgetPoster()`.
- `awake.ts` só carrega as roupas quando há visual ou data: quem não personalizou não baixa nada a mais.

## Capa

A capa é a do vídeo realista do robô, a pedido do responsável: larga, por cima dos ombros, até os pés, vermelho escuro (`#8c0b0d`) com viés laranja (`#e6601f`). `Cor` muda o pano e `Detalhe` muda o viés.

- O caimento não é desenhado: um pano foi calculado caindo neste robô, com os braços para baixo, e `wardrobe/cape-fall.ts` guarda onde ele parou (6 KB). `wardrobe/cape.ts` lê, põe o viés e o vento. Não editar `cape-fall.ts` à mão.
- Por cima de saia, vestido ou jaleco ela abre o necessário para nada furar. Quem mede a roupa é `roomOf`, em `dress.ts`, só quando a roupa muda.
- Se o corpo ou os braços do robô mudarem de medida, recalcular: `testes/capa/sim.py` e depois `testes/capa/bake.py` (Python com numpy, scipy e numba; o comando está no fim do guia).
- Com a capa escolhida, o robô fica de frente em Personalizar, para ela aparecer.
- Quem guardou a capa antiga nas cores de fábrica recebe a nova nas cores novas (`readLook`).

## Boca

Pedido do responsável em 31/12/2026: "Não deixar boca de humano lá. Deixe a boca dele mesmo". A boca é sempre a fileira de luzes do robô. Não criar lábios, batom ou dentes.

- Em Olhar > Boca só se escolhe a cor da luz. O lugar tem uma peça só (`luzes`), como Painel e garras, então não tem miniatura.
- Quem tinha guardado `batom` ou `batom-forte` abre com a boca original (`readLook`). O arquivo `studio/pecas/boca.webp` não existe mais: se uma versão anterior do pacote já foi copiada, tirar.

## Miniaturas das peças

As miniaturas são 21 folhas em `studio/pecas/`, uma por lugar e uma dos prontos. Cada folha só é pedida quando o lugar é aberto (`studio/pieces.ts`).

- Até a folha chegar, cada quadro mostra o desenho da aba. Nunca fica vazio.
- Folha que falha é pedida de novo sozinha (0,4 s, 1,2 s, 3 s, 7 s e depois a cada 15 s), e na hora quando a internet volta.
- No portal, `import cabelo from './pecas/cabelo.webp'` já dá o endereço certo pelo Vite. Fora do Vite, o endereço tem que sair do script (`new URL(nome, import.meta.url)`), nunca ser relativo à página. Foi esse o erro da página de exemplo até a manhã de 31/12/2026: 256 dos 336 quadros ficaram sem figura no celular do responsável.
- Depois do encaixe, abrir todas as abas no portal publicado e conferir as figuras na tela.

## Leve no celular

Feito em 31/12/2026: a primeira versão travava no celular quando o professor mexia. O que não pode voltar:

- **Modo leve** (`wardrobe/quality.ts`): em tela de toque ou aparelho com até 4 núcleos, as peças saem com menos triângulos e as tintas mais simples. Quem decide é `awake.ts`; o robô recebe pronto. O visual guardado é o mesmo.
- **Uma peça por quadro**: com o robô na tela, `wear(visual, true)` só anota o que mudou. A primeira peça é montada na mesma hora, para aparecer ao tocar; as outras, uma a cada quadro (`work()`). Peça que dá erro é pulada e as outras seguem.
- **Prateleira**: peça tirada fica guardada (16 no modo leve, 40 no outro) e volta sem ser refeita.
- **Tintas prontas antes**: `samples()` tem um exemplo de cada tinta, e `compileAsync` prepara todas antes do primeiro visual. Tipo novo de tinta em `fabric.ts` precisa entrar em `samples()`.
- **Ritmo**: se os quadros atrasam, o robô é desenhado com menos pontos. Parado, fica em 30 quadros por segundo.
- **Tela**: em `studio.ts`, um toque só muda a marca do botão. As miniaturas só são refeitas quando muda o lugar, a parte ou o filtro.
- Nada de `backdrop-filter` em cima do robô: ele obriga a tela inteira a ser redesenhada a cada quadro.

| Um toque (120 trocas seguidas, na mesma máquina) | Antes | Agora, no modo leve |
|---|---|---|
| Tempo médio para trocar a peça | 50 ms | 13 a 17 ms |
| Pior caso | 282 ms | 63 ms |
| Trocas acima de 100 ms | 19 | 0 |
| Tintas preparadas no meio do uso | 42 | 0 |
| Triângulos do visual mais cheio | 256 mil | 137 mil |
| Botões da tela, pior caso | 235 ms | 15 ms |

Para medir de novo: `LIGHT=1 node testes/cost.mjs` (robô), `node testes/tap.mjs` (botões) e `node testes/warm.mjs tudo` (parte Movimentos).

## Peso medido

| O quê | Tamanho | Baixado (gzip) |
|---|---|---|
| Vestir o robô (`wardrobe`) | 143 KB | 56 KB |
| Tela de personalizar (código e estilo) | 41 KB | 16 KB |
| Miniaturas, só as do lugar aberto | 3 a 84 KB cada | iguais |
| Todas as miniaturas (21 arquivos) | 799 KB | iguais |
| Abrir a página de exemplo em Personalizar | 976 KB | 372 KB, sendo 176 KB do three.js, que o portal já tem |
| Visual guardado por professor | até 1,2 KB | |

O robô da escola tem 35 mil triângulos. Vestido, de 86 a 195 mil no computador e de 69 a 137 mil no modo leve, com no máximo 146 desenhos por quadro. Montar um visual inteiro levou até 0,24 s nesta máquina, fora da página (worker).
A animação realista da estrela (`pagina/real-estrela.webp`) tem 4,2 MB. Ela é só da aba Realista da página e não vai para o portal.

## O que foi testado

- Tipos: `tsc` estrito, sem erro e sem nada sobrando.
- Tela de personalizar: todas as 290 peças, cores e estampas apertadas uma a uma, desfazer, refazer, trava, sorteio (300 vezes), dados estragados, e cada toque salvo.
- Salvar (`testes/guardar.test.mjs`): 40 toques seguidos viram 1 pedido; quem não para; fechar logo depois do toque; fechar com outro pedido a caminho; sem internet; professor diferente no mesmo aparelho.
- Robô vivo (`testes/vivo.test.mjs`): a tela de um lado e o robô no worker do outro, em tempo real, com os arquivos baixados da página no ar. A sequência do responsável (capa e depois cabelo), 277 toques seguidos ao acaso, e 12 jeitos de ele parar. Voltou em 3 s nos casos comuns e em até 20 s quando ele some sem avisar, e no único em que não havia volta a tela avisou. Rodar com a máquina livre: com outra coisa pesada junto, os tempos estouram.
- Roupa montada aos poucos: 60 trocas ao acaso terminam iguais a vestir tudo de uma vez.
- Capa: de frente, de lado e de costas ao lado da imagem do vídeo; com moletom, vestido, saia rodada, jaleco e cabelo comprido; no chat em 14 combinações de gesto e data; pulando. Mover o pano custa 0,14 ms por quadro no modo leve, nesta máquina.
- Datas: um dia ou mais em cada uma das 18, dias fora delas e a escolha do Centro ADM.
- Robô desenhado em 3D sem tela: cada peça, 16 visuais prontos, 18 datas, chat em 14 combinações, os 70 movimentos em 3D da página.
- Página: as três partes, os 72 movimentos, os links e todos os arquivos.
- Miniaturas (`testes/figuras.test.mjs`): os 333 quadros de todas as abas, com cada imagem pedida a um servidor pelo endereço verdadeiro e olhada no seu pedaço da folha. Também com metade dos pedidos falhando, internet lenta, troca rápida de abas e internet que cai e volta. O mesmo teste passou nos arquivos baixados da página no ar.
- Telas conferidas por simulação em 390 e 1366 px.

## O que falta testar

- Celular e computador de verdade: a primeira versão travou no celular do responsável, a segunda ficou sem miniaturas e a quarta congelou. Esta passou nos testes acima, mas ninguém a viu num aparelho. A página é privada e não abre no navegador que faz os testes.
- Dentro do portal: `npm test`, lint e formatador do projeto. Na `main` do commit acima, o patch entra sem conflito e os tipos da pasta `robot/` passam.
- Nesta PR os checks não rodam (`[skip ci]`, como a regra pede para rascunho). Se rodarem, o lint reclama da página de exemplo, que é código pronto de navegador: é mais um motivo para a pasta não ir para a `main`.
- Banco, servidor e tela do ADM: não foram feitos, só descritos aqui.

## Rodar esta pasta

`npm install`, depois `npm run tipos`, `npm run pagina` e `npm run testes`. A montagem não apaga nada: `feitos.json` diz quais arquivos de `pagina/robo/` são os atuais, e os `parte-*.js` fora dele são sobras.

Para recalcular a capa: `cd testes/capa`, `UU=121 VV=103 PRE=80 GORDO=.014 python3 sim.py a.npy` (cerca de 1 min e meio) e `python3 bake.py a.npy`.
