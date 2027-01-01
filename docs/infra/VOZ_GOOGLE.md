# A voz do robô, pelo Google

Passo a passo para o responsável ligar a voz do Google no robô do Portal do Professor (BN-DEC-198). Leva uns 15 minutos. Enquanto não for feito, o robô fala com a voz do próprio navegador: nada quebra.

**Quanto custa.** A voz escolhida (Chirp 3 HD) tem 1 milhão de letras grátis por mês; passando disso, são US$ 30 por milhão. O portal para sozinho em 900 mil e volta à voz do navegador até o mês virar. Frase sem nome é feita uma vez só e fica guardada no banco. A que tem nome é feita de novo a cada vez, com umas 45 letras: com 17 professores, 22 dias de aula e 12 dessas por dia cada um, são umas 200 mil letras por mês. O limite só chega com mais de 50 por professor, todos os dias. Valores lidos em 01/01/2027 na [página de preços](https://cloud.google.com/text-to-speech/pricing).

<<<<<<< HEAD
**O que vai ao Google.** Só frases de modelos fechados, com números, turmas e horas ("No sétimo dê, oito estão abaixo da média.") e, quando são poucos alunos, o primeiro nome e a nota ("Quer que eu troque o sete do Davi por oito?", BN-DEC-218). A frase que a IA escreve também vai, depois de um filtro no servidor, com no máximo o primeiro nome, a nota, a turma e as faltas. Nunca sobrenome, escola, parente, motivo de falta, saúde, ocorrência ou dado de cadastro. A página não manda texto: manda o número do aluno no banco, e o servidor põe o primeiro nome, só de aluno daquele professor; ou o selo que o servidor pôs na frase da IA, que vale 30 minutos e só para quem pediu. Nenhuma dessas frases fica guardada aqui. A documentação do Google diz que ele [não guarda o texto nem o áudio](https://docs.cloud.google.com/text-to-speech/docs/data-logging).
=======
**O que vai ao Google.** Só frases de modelos fechados, com números, turmas e horas ("No sétimo dê, oito estão abaixo da média.") e, quando são poucos alunos, o primeiro nome e a nota ("Quer que eu troque o sete do Davi por oito?", BN-DEC-218). Nunca sobrenome, escola ou texto livre: a página manda só o número do aluno no banco, e o servidor põe o primeiro nome, de aluno daquele professor, e recusa o resto. Frase com nome não fica guardada aqui. A documentação do Google diz que ele [não guarda o texto nem o áudio](https://docs.cloud.google.com/text-to-speech/docs/data-logging).
>>>>>>> claude/voz-natural

## O que só você pode fazer

A chave é como uma senha: gere, cole na Cloudflare e feche a página. Ela nunca passa por conversa, issue ou commit.

1. **Conta.** Em `console.cloud.google.com`, entre com uma conta Google da escola e crie um projeto, por exemplo `portal-do-professor`.
2. **Pagamento.** Em **Faturamento**, ligue uma conta de faturamento ao projeto. O Google pede um cartão mesmo para o uso grátis.
3. **Aviso de gasto.** Em **Faturamento › Orçamentos e alertas**, crie um orçamento de US$ 1 por mês, com aviso por e-mail. Ele só avisa, não corta: quem corta é o portal.
4. **Serviço.** Em **APIs e serviços › Biblioteca**, procure **Cloud Text-to-Speech API** e toque em **Ativar**.
5. **Chave.** Em **APIs e serviços › Credenciais › Criar credenciais › Chave de API**. Em **Restrições de API**, escolha **Restringir chave** e marque só **Cloud Text-to-Speech API**. Em restrições de aplicativo, deixe **Nenhuma**: a Cloudflare não tem endereço fixo.
6. **Cloudflare.** Em `dash.cloudflare.com` › Workers & Pages › `ecossistema-escola` › **Settings › Variables and secrets**, em Production: crie o segredo `GOOGLE_TTS_API_KEY` e cole a chave.
7. **Publicação.** Peça uma publicação nova: segredo novo só vale na seguinte.

Para conferir: em Painel dos Professores › Assistente › Voz do robô, toque numa voz. O mesmo bloco diz de quem é a voz agora e quantas letras do mês já foram.

**Trocar a voz, a velocidade e o tanto que ele fala** é nesse bloco (BN-DEC-207). Cada exemplo ouvido tem umas 60 letras e fica guardado; ao escolher uma voz, as 96 frases mais ditas são feitas na hora: umas 2.100 letras, 0,2% do mês.

**Para desligar,** apague a chave no Google ou o segredo na Cloudflare. O robô volta à voz do navegador.

**Ainda não conferido:** os nomes dos menus mudam de tempos em tempos, e o primeiro pedido com uma chave de verdade só pode ser testado depois do passo 7.
