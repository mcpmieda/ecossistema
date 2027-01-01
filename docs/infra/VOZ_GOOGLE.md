# A voz do robô, pelo Google

Passo a passo para o responsável ligar a voz do Google no robô do Portal do Professor (BN-DEC-198). Leva uns 15 minutos. Enquanto não for feito, o robô fala com a voz do próprio navegador: nada quebra.

**Quanto custa.** A voz escolhida (Chirp 3 HD) tem 1 milhão de letras grátis por mês; passando disso, são US$ 30 por milhão. O portal para sozinho em 900 mil e volta à voz do navegador até o mês virar. Cada frase é feita uma vez só e fica guardada no banco, e a lista de frases é curta: o esperado é gastar quase nada. Valores lidos em 01/01/2027 na [página de preços](https://cloud.google.com/text-to-speech/pricing).

**O que vai ao Google.** Só frases de uma lista fechada, com números, turmas e horas ("São oito alunos. Estão na tela."). Nenhum nome de aluno, nenhuma nota e nenhum texto livre: o servidor recusa o resto. A documentação do Google diz que ele [não guarda o texto nem o áudio](https://docs.cloud.google.com/text-to-speech/docs/data-logging).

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

**Trocar a voz, a velocidade e o tanto que ele fala** é nesse bloco (BN-DEC-207). Cada exemplo ouvido tem umas 60 letras e fica guardado; ao escolher uma voz, as 56 frases mais ditas são feitas na hora: umas 1.700 letras, 0,2% do mês.

**Para desligar,** apague a chave no Google ou o segredo na Cloudflare. O robô volta à voz do navegador.

**Ainda não conferido:** os nomes dos menus mudam de tempos em tempos, e o primeiro pedido com uma chave de verdade só pode ser testado depois do passo 7.
