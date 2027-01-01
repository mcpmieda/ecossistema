# Limites da Cloudflare e do Supabase

Estudo pedido pelo responsável em 29/12/2026, "para nos precavermos de qualquer coisa", com a chegada do lançamento de notas pelo site. Medido na produção nesse dia, só com leituras.

**Resumo:** cabe com folga na Cloudflare. No Supabase gratuito, o espaço aguenta 2027 inteiro e chega ao teto no fim de 2028. O que pedia cuidado era outra coisa, a fila para gravar notas, e foi corrigido antes de publicar.

## O que cada nota custa

1. O professor digita e a página espera uma pausa curta; o que foi digitado junto vai junto, num pedido só.
2. O banco grava a nota, o histórico e a página do aluno numa transação, e só então responde.
3. O **V** verde é essa resposta. Não existe consulta a mais para confirmar: **confirmar custa zero**. O **X** aparece quando a resposta não vem ou é uma recusa, e a nota continua guardada na página até entrar.

São umas 95 mil notas por ano. Mesmo que cada uma fosse um pedido, seria 1% do que a Cloudflare inclui num único mês.

## A fila para gravar

Quem grava nota espera a vez: uma gravação por vez em cada ano letivo, para o cálculo nunca ver uma turma pela metade. O que importa é quanto cada uma demora.

| | Antes | Agora |
|---|---|---|
| Alunos refeitos a cada nota | a turma inteira | só o aluno da nota |
| Tempo de cada gravação (escola de teste com 448 alunos) | 525 ms | 48 ms |
| Gravações por segundo, sem fila | 2 | 20 |

Com 20 professores digitando ao mesmo tempo no fim do trimestre, são de 4 a 7 gravações por segundo. Antes, a fila só cresceria. A turma inteira ainda é refeita quando precisa: na primeira nota de uma matéria no 3º trimestre (o regimento passa a valer), na troca de turma e quando uma atividade muda.

O pior caso é criar uma atividade em muitas turmas de uma vez: com 14 turmas, são 448 páginas refeitas numa gravação só, perto de 6 segundos em que as outras esperam. Uma nota que espere mais de 5 segundos mostra o X, fica guardada e vai sozinha em seguida. Acontece poucas vezes por trimestre; se incomodar, o caminho é gravar uma turma por vez.

## Cloudflare (Workers pago, US$ 5 por mês)

| Limite | Incluído | Nosso uso | Folga |
|---|---|---|---|
| Pedidos | 10 milhões por mês | as notas somam uns 95 mil **por ano** | enorme |
| Processamento | 30 milhões de ms por mês | poucos ms por pedido | grande |
| Arquivos do site e imagens | sem limite | a escola em 3D tem 1,2 MB, baixada uma vez por aparelho | – |
| Consultas ao banco pelo Hyperdrive | sem limite | 33 das 60 conexões do banco reservadas | grande |
| Cópias de segurança no R2 | 10 GB | menos de 300 MB, com teto de 1 GB no código | grande |
| Fala escrita pelo Whisper (Workers AI), se escolhida no Painel | 10 mil neurônios por dia, uns 200 minutos | 17 professores com 5 pedidos de 5 segundos: 7 minutos | grande |

A voz do robô, do Google, tem 1 milhão de letras grátis por mês, e o portal para em 900 mil ([`VOZ_GOOGLE.md`](VOZ_GOOGLE.md)).

Passando do incluído, a Cloudflare cobra (US$ 0,30 por milhão de pedidos) e não derruba o site. A fala a mais custa US$ 0,0005 por minuto e entra no teto do mês do assistente.

### A Nuvem dos professores (BN-DEC-195)

O arquivo passa pelo nosso servidor, da Microsoft para o professor e de volta, sem ser guardado nem montado na memória: no download ele só atravessa, e no envio vem em partes de 5 MB, porque o Worker tem 128 MB. A Cloudflare não cobra pelo tráfego; cada parte é um pedido, e um arquivo de 100 MB são 20. Cada pedido do portal faz de uma a três idas à Microsoft (até 20 leituras juntas em cada uma), bem abaixo do limite de subpedidos.

Uma pasta inteira sai num .zip que nunca existe no servidor: cada arquivo é lido da Microsoft, somado e repassado, e só os de até 1 MB esperam na memória, no máximo cinco. Medido em 01/01/2027, fora da Cloudflare: 950 MB com 41 MB de memória no pico e 10 segundos de processamento, de 120 que um pedido pode gastar. O teto de 500 arquivos é pela Microsoft, que conta um pedido por arquivo no limite por minuto do aplicativo.

O índice do que está compartilhado (`nuvem_indice`) guarda uma linha de ids por pasta e por item compartilhado, umas centenas de bytes cada. A primeira leitura pede mil itens por vez, em partes de 10 segundos, e depois com quem cada item está compartilhado, 30 por vez, com 15 segundos de descanso: menos da metade do limite por minuto, que é do aplicativo inteiro e inclui a leitura das planilhas de notas. Se a Microsoft responde 429, a leitura para por um minuto. Depois disso, só o que mudou, no máximo a cada 5 minutos. Medido em 01/01/2027: 63.240 itens em menos de 2 minutos, 2.776 pastas e 48 itens com compartilhamento próprio, 784 KB no banco, nenhum 429.

## Claude, do robô do Portal do Professor (pago por uso)

Só o pedido que o robô não entende sozinho vai ao Claude: num banco de 130 perguntas de professor, quatro em cada dez são respondidas no próprio portal, e das 60 mais comuns, 47. O modelo é escolhido em Painel dos Professores › Assistente.

Medido em 30/12/2026, no site, com pedidos de professor numa escola inventada, 35 deles com hesitação, repetição ou conversa do lado:

| Modelo | Pedidos | Entendidos certo | Tempo | Custo por pedido | O primeiro de cada hora |
|---|---|---|---|---|---|
| Opus 5.6 | 65 | 64 | 1,7 s | US$ 0,0038 | US$ 0,045 |
| Sonnet 5.6 | 116 | 115 | 2,1 s | US$ 0,0026 | US$ 0,02  |
| Haiku 5.5 | 116 | 109 | 2,1 s | US$ 0,0002 | US$ 0,001 |

O primeiro de cada hora custa mais porque guarda as regras para os seguintes. No Sonnet foram 109 certos na primeira rodada; seis dos outros sete foram corrigidos no servidor e nas regras, e passaram na repetição. O erro comum aos três é recusado sem lançar nota ("o segundo", para escolher entre dois alunos de mesmo nome). O Haiku ainda se perde quando o professor muda de ideia no meio da frase. Antes da BN-DEC-161 a média era de US$ 0,012.

Com 17 professores e 5 pedidos à IA por dia de aula, uns US$ 16 por mês no Opus, US$ 10 no Sonnet e menos de US$ 1 no Haiku. Os tetos ficam na mesma tela, por professor no dia e para a escola no mês. No teto, o robô continua com o que entende sozinho.

### A foto da lista (BN-DEC-182)

Medido em 31/12/2026, no site, com 139 folhas inventadas e 5.170 notas: impressas, cadernos e diários, 48 delas com letra feia ou corrida e 4 fotografadas de lado. "Trocadas" são as notas que iriam erradas para conferir; "perguntou", as que viram pergunta.

| Leitor | Certas | Trocadas | Perguntou | Não leu | Tempo | Custo por foto |
|---|---|---|---|---|---|---|
| Opus 5.6 | 5.023 | 12 | 128 | 7 | 5 s | US$ 0,031 |
| Sonnet 5.6 | 5.005 | 25 | 119 | 21 | 5 s | US$ 0,017 |
| DeepSeek V4.1 Flash, na Cloudflare | 4.302 de 5.024 | 170 | 324 | 231 | 3,5 s | US$ 0,001 |

As 12 do Opus são algarismos que nem uma pessoa decide, e que ele escreveu sem avisar. Os outros foram medidos só nas 40 primeiras folhas (1.512 notas) e trocaram mais: Qwen 42, Haiku 5.5 173 e Gemma 180, quase sempre por pular uma linha. Dois leitores juntos não acertaram mais do que o Opus sozinho. As 10 fotos que não eram lista foram recusadas por todos, e em quatro PDFs de scanner, um deles em preto e branco, o Opus leu certas as 120 notas.

**A luz (BN-DEC-183)** é uma segunda pergunta por foto, ao Sonnet e com a foto menor: onde está cada linha. São mais US$ 0,008 e 4 s, ao mesmo tempo que a leitura. Em 71 folhas (1.939 linhas), ela caiu na linha certa em 1.927, na errada em 5 e em nenhuma em 7. Perguntar na própria leitura levava de 7 a 9 s; o Haiku errava as linhas dos cadernos.

Com 170 fotos por mês, uns US$ 7. Na Anthropic, a foto fica até 30 dias e não treina nada.

## Supabase (plano gratuito)

| Limite | Teto | Hoje | O que acontece ao passar |
|---|---|---|---|
| Espaço do banco | 500 MB | **185 MB** | aviso, prazo e depois o banco fica só para leitura |
| Arquivos (fotos e o que os professores mandam ao robô) | 1 GB | 26 MB de fotos; os dos professores ficam 90 dias: 17 professores com 30 arquivos de 100 KB somam 50 MB | aviso, prazo e depois nenhum arquivo entra nem abre, também as fotos |
| Dados que saem do banco | 5 GB por mês | cópias: 0,7 GB; o resto **falta conferir** (veja abaixo) | o projeto pode ser suspenso |
| Cópia de segurança | não tem | a nossa, todo dia, no R2 ([BACKUP.md](BACKUP.md)) | – |
| Projeto parado por 7 dias | é pausado | as rotinas de cada minuto o mantêm ativo, também nas férias | – |

### Para onde vai o espaço

| | Hoje | Por ano, a partir de 2027 |
|---|---|---|
| Frequência (os 207 dias de 2026) | 94 MB | +95 MB |
| Notas | 15 MB (2025 de teste e 2026) | +8 MB |
| Histórico de quem mudou cada nota | – | +22 MB |
| Páginas prontas do Portal do Aluno | 21 MB | uns 10 MB, sempre os mesmos |
| Avisos entre o Banco e o Portal | 2,5 MB | no máximo 17 MB (só os últimos 3 meses) |
| Auditoria, entradas e saúde do sistema | 8 MB | +10 MB |

Fim de 2027: perto de 345 MB. Fim de 2028: perto dos 500 MB. A Frequência é mais da metade do crescimento.

Cada nota lançada deixa para trás a página anterior do aluno, de uns 7 KB. Elas saem de hora em hora; de todas as páginas ficam só a mais nova e a que cada família ainda vê. Sem essa limpeza, um ano de notas passaria de 600 MB sozinho.

## O que sugiro

1. **Conferir a saída de dados** (só quem tem a conta vê): Supabase › a organização › *Usage* › *Egress*. Acima de 3,5 GB num mês comum, o plano pago deixa de ser luxo.
2. **Passar ao plano Pro (US$ 25 por mês) quando as aulas de 2027 começarem**, ou no mais tardar em 2028: 8 GB de espaço, 250 GB de saída, cópia diária da própria Supabase e projeto que nunca é pausado. É decisão do responsável, porque tem custo. O sistema funciona nos dois; o Pro tira o risco de o banco virar "só leitura" no meio de um trimestre.
3. **Guardar a Frequência antiga fora do banco** quando ela passar de dois anos, se ficar no gratuito. São 95 MB por ano que quase ninguém consulta.

## Quando olhar de novo

Uma vez por trimestre, ou se as notas demorarem a ganhar o V:

```sql
SELECT pg_size_pretty(pg_database_size(current_database()));
SELECT academic_year, mode, scanned_students, round(elapsed_ms) AS ms
FROM student_portal.publication_preparation_metrics_v3;
```

`scanned_students` deve ser 1 depois de uma nota comum, e `ms` ficar abaixo de 100.

Preços e tetos conferidos nas páginas oficiais em 29/12/2026: mudam, confira de novo antes de decidir.
