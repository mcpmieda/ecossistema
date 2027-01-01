# Contas da escola pelo Centro

Configurações › Contas: a Secretaria cria, edita, desativa, exclui e restaura as contas do Microsoft 365, troca a senha, encerra sessões, refaz o MFA, vê quem só tem SMS e mostra o QR para o celular. Pedido e decisões na #1744 e na BN-DEC-164. Código: `server/platform/accounts/`, `shared/platform-accounts-v1.ts` e `src/platform/account*.tsx`. A trava, que vale também para Grupos e Acessos, está em `server/platform/lock/`.

**Estado:** ligado desde 30/12/2026, com a trava valendo em Contas, Grupos, Regras por cargo e Acessos. Sem as chaves do passo 6, a tela volta a ser só de consulta.

**Também no Painel dos Professores:** a ficha de um professor troca a senha, encerra as sessões, refaz o MFA e mostra o QR de cadastro. É a mesma rota, a mesma trava e o mesmo código (`account-changes-v1.tsx`); editar, desativar, excluir e o histórico ficam só aqui (BN-DEC-191).

## A trava

| Para fazer | O Centro pede |
|---|---|
| Ver listas, históricos e pedidos | Só o login |
| Criar, editar, desativar, reativar e restaurar conta, encerrar sessões, mexer em grupos, regras e acessos | A senha da Microsoft, que vale por 10 minutos |
| Excluir conta, trocar senha, refazer o MFA, aprovar um pedido | A senha a cada vez, só para aquela conta e aquela ação |
| Pôr alguém na Secretaria (pelo grupo, pelo cargo ou por uma regra); reativar ou restaurar quem volta a ela; trocar a senha ou refazer o MFA de quem é da Secretaria | A senha **e** o sim de outra pessoa da Secretaria |

"Da Secretaria" é quem está no grupo **ou tem um cargo que leva a ele**: tirada do grupo, a pessoa volta em minutos pela automação.

- **A senha é digitada na Microsoft**, numa janela pequena por cima do Centro, que fecha sozinha. Ela nunca passa pela nossa página. Se o navegador segurar a janela, um botão a abre.
- **A hora da senha é obrigatória.** O pedido de senha viaja pelo navegador, e um vírus poderia tirá-lo do endereço e passar com a Microsoft já aberta. Por isso o Centro só aceita quando a Microsoft diz a que horas a senha foi digitada (passo 1). Sem essa informação, ninguém muda nada. Cada senha digitada abre uma coisa só: voltar da Microsoft com a mesma hora não vale.
- **O pedido** fica em Configurações › Pedidos para aprovar por três dias, com um número no menu. Quem pediu pode desistir, mas não aprovar: o próprio banco recusa. Quem aprova faz a mudança acontecer e é quem vê a senha provisória. Se a conta é nova, ou teve a senha ou o MFA trocados pelo Centro nos últimos 7 dias, a tela manda confirmar com a pessoa antes: quem trocou pode ser quem entra nela. A aprovação vale para aquela conta, e não para outra criada depois com o mesmo e-mail.
- **E-mail** para `secretaria@escolaieda.com` a cada pedido, aprovação e recusa, e a cada conta desativada, excluída ou restaurada, senha trocada, MFA refeito ou pessoa tirada da Secretaria. Sai pelo Worker do Portal, que já manda os avisos do sistema.
- **O que ela não segura:** um vírus no computador de alguém da Secretaria ainda vê o que a pessoa vê, e pode agir nos 10 minutos depois da senha. Antivírus, nenhuma extensão desconhecida, senha fora do navegador e Sair ao terminar.

## Como protege

- **A chave é separada.** Ler as contas usa o app Graph Backend, que já as lia. Mudar, e ver o MFA, usa o app Contas, com certificado próprio, guardado só no Centro: o Worker das planilhas não o tem.
- **A chave só apaga jeitos de entrar.** Ela tira telefone, aplicativo e chave de acesso de uma conta, e não cadastra nenhum: quem a roubasse não poria o próprio celular na conta de ninguém.
- **Só a Secretaria**, conferido no Entra a cada mudança: a pessoa está no grupo, com a conta ativa e sem sessão encerrada desde que entrou.
- **Conta com qualquer papel de administrador** só aparece, sem botão de mudança. Ninguém mexe na própria conta. A Secretaria nunca fica sem alguém ativo.
- **Os grupos vêm com a conta.** Ao criar, a pessoa entra na hora no grupo do cargo e nos que forem marcados na tela. Ao mudar o cargo, entra no do novo, e a tela já vem marcada para tirá-la dos do antigo, porque a automação só adiciona. **Pelo menos um grupo é obrigatório:** com um cargo sem regra, é preciso marcar um, e mudar de cargo não deixa ninguém sem nenhum.
- **A senha** é fácil de ditar e de digitar no celular: uma palavra e seis números, como "Janela482715". Aparece uma vez e não fica em lugar nenhum. A pessoa segue com ela, porque "A pessoa não precisa criar outra senha" já vem marcada. Desmarcada, a senha só abre o primeiro acesso e tem quatro números. A Microsoft [bloqueia a conta](https://learn.microsoft.com/entra/identity/authentication/howto-password-smart-lockout) depois de dez erros, e o MFA continua obrigatório.
- **Quem é da Secretaria sempre cria a própria senha** no primeiro acesso, sem opção: quem aprova o pedido vê a que foi gerada, e seguir com ela juntaria duas pessoas numa só.
- **Histórico** de quem fez o quê, em qual conta e como terminou, por cinco meses. Num pedido, aparecem os dois nomes.

## Quem perde a conta perde o acesso

Excluir, desativar, encerrar as sessões ou trocar a senha pelo Centro, e tirar alguém de um grupo que dá papel, encerra tudo o que a pessoa tem aberto no **Centro** e no **Portal do Professor**, em qualquer aparelho, em até **30 segundos** (BN-DEC-169). Os dois usam o mesmo login. A tela que já estava aberta também fecha sozinha, em até um minuto. Se a conta for reativada, é só entrar de novo.

## O fim do SMS, e como entrar

A partir de **1º de fevereiro de 2027** a Microsoft desliga o código por SMS e por voz ([página oficial](https://learn.microsoft.com/pt-br/entra/identity/authentication/concept-sms-voice-retirement)). Quem só tem SMS precisa cadastrar a **chave de acesso** (entrar com a digital ou o rosto) para continuar entrando; Administradores Globais têm até 1º de julho. É de graça, e a Microsoft já a ligou para todos na escola e convida a cadastrar no login.

- **Só SMS** e **Sem MFA**, em Contas, mostram quem falta. Conta desativada não entra na soma.
- **QR para o celular**, em cada conta, tem dois: **Entrar** abre o login da Microsoft, e **Cadastrar o MFA** abre a página onde a pessoa cadastra a digital ou o aplicativo. Os dois já levam o e-mail e nenhum leva senha: podem ser copiados e mandados por mensagem. O de entrar aparece também junto da senha provisória.
- O QR que o aplicativo de códigos lê só a Microsoft gera. A API dela lista e apaga esse cadastro, e não cria ([softwareOathAuthenticationMethod](https://learn.microsoft.com/graph/api/resources/softwareoathauthenticationmethod?view=graph-rest-1.0)). O caminho dos códigos "físicos" está em teste, não aceita aplicativo e pede a permissão que muda os métodos do tenant inteiro.
- No computador, a Microsoft mostra um QR para a pessoa ler com o celular que tem a chave. Os dois precisam de Bluetooth e internet.
- Para quem não tem celular compatível ou computador com Bluetooth, e para quem prefere o aplicativo, ligue o **Microsoft Authenticator** em Entra › Métodos de autenticação › Políticas. Também é de graça.

## Ligar, passo a passo

O passo 1 vem antes de publicar a trava. Os outros, no mesmo dia, com uma conta de Administrador Global. As migrations `admin-access/0008` e `0009` já devem estar aplicadas.

**1. A hora da senha.** No app **Web** › Configuração de token › Adicionar declaração opcional › ID › `auth_time`. Sem ela, nenhuma mudança em Contas, Grupos e Acessos passa, e o registro do servidor diz `no-auth-time`.

**2. Criar o app.** Em `entra.microsoft.com` › Registros de aplicativo › Novo registro:

- Nome, exatamente: `Ecossistema Escolar - Contas`.
- Contas somente deste diretório. Sem endereço de redirecionamento.
- Guarde o **ID do aplicativo (cliente)** e o **ID do objeto**, da página do registro.

**3. Dar as permissões.** Permissões de API › remova a `User.Read` que vem de fábrica › Adicionar › Microsoft Graph › **Permissões de aplicativo** › marque só estas nove › **Conceder consentimento do administrador**:

| Permissão | O que ela deixa fazer |
|---|---|
| `User.ReadWrite.All` | Criar, editar, desativar, reativar e excluir contas sem papel privilegiado, e dar ou tirar licença |
| `User.DeleteRestore.All` | Restaurar (e excluir) contas |
| `User-PasswordProfile.ReadWrite.All` | Trocar a senha, junto com o papel do passo 4 |
| `User.RevokeSessions.All` | Encerrar as sessões de qualquer conta |
| `UserAuthenticationMethod.Read.All` | Ver o MFA de qualquer conta, com o telefone inteiro (o Centro mostra só o final) |
| `UserAuthMethod-Phone.Delete.All` | Tirar telefone do MFA, sem ver nem cadastrar |
| `UserAuthMethod-MicrosoftAuthApp.Delete.All` | O mesmo, para o Microsoft Authenticator |
| `UserAuthMethod-SoftwareOATH.Delete.All` | O mesmo, para o aplicativo de códigos |
| `UserAuthMethod-Passkey.Delete.All` | O mesmo, para a chave de acesso |

Nunca dê a `UserAuthMethod-Passkey.ReadWrite.All`, a `UserAuthenticationMethod.ReadWrite.All`, a `UserAuthMethod-TAP`, a `UserAuthMethod-QR` nem a `Policy.ReadWrite.AuthenticationMethod`: elas cadastram ou ligam um jeito de entrar em qualquer conta, até na de um administrador.

**4. Dar o papel.** Funções e administradores › **Administrador de Usuários** › Adicionar atribuições › escolha `Ecossistema Escolar - Contas`. A Microsoft exige esse papel para um app trocar senhas. Ele também mexe em grupos e licenças: não o dê a nenhum outro app.

**5. Criar os dois certificados.** No Git Bash, numa pasta vazia fora do projeto:

```bash
umask 077
for slot in A B; do
  openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out $slot.key
  MSYS_NO_PATHCONV=1 openssl req -new -x509 -key $slot.key -out contas-$slot.cer -days 180 -sha256 -subj "/CN=ecossistema-contas-$slot"
  node -e '
    const { readFileSync, writeFileSync } = require("node:fs");
    const { X509Certificate, randomUUID } = require("node:crypto");
    const slot = process.argv[1], cert = new X509Certificate(readFileSync(`contas-${slot}.cer`));
    const createdAt = new Date(cert.validFrom).toISOString();
    writeFileSync(`credencial-${slot}.json`, JSON.stringify({
      privateKeyPkcs8: readFileSync(`${slot}.key`, "utf8"),
      certificateThumbprint: Buffer.from(cert.fingerprint.replaceAll(":", ""), "hex").toString("base64url"),
      keyId: randomUUID(), createdAt }));
    console.log(`Descrição do certificado ${slot}: automatic-contas-slot-${slot}-${createdAt}`);' $slot
  sleep 2
done
```

No registro do app › Certificados e segredos › Certificados › Carregar: envie `contas-A.cer` e `contas-B.cer`, cada um com a **descrição que o comando mostrou**. Nunca crie "segredo do cliente".

**6. Guardar na Cloudflare.** Na mesma pasta. O login pede só o necessário, e o último comando o encerra: um acesso à Cloudflare guardado no computador valeria mais que a trava.

```bash
npx wrangler login --scopes account:read user:read pages:write
npx wrangler pages secret put CONTAS_CLIENT_ID --project-name ecossistema-escola      # cole o ID do aplicativo
npx wrangler pages secret put CONTAS_CREDENTIAL_A --project-name ecossistema-escola < credencial-A.json
npx wrangler pages secret put CONTAS_CREDENTIAL_B --project-name ecossistema-escola < credencial-B.json
rm -f A.key B.key credencial-A.json credencial-B.json
npx wrangler logout
```

Depois rode o deploy oficial: segredo novo só vale na publicação seguinte.

**7. Avisar a auditoria.** No GitHub › Settings › Secrets and variables › Actions › Variables, crie `CONTAS_APPLICATION_OBJECT_ID` com o **ID do objeto**. Sem ela, a auditoria diária acusa que o app existe e não está sendo conferido. Com ela, exige exatamente as nove permissões, o papel do passo 4 e nenhum outro, nenhum segredo e certificado em dia.

**8. Deixar a manutenção girar os certificados** (valem 180 dias). Torne a identidade Maintenance dona do app: `az ad app owner add --id <ID do aplicativo> --owner-object-id <ID do objeto do aplicativo empresarial Maintenance>`. Daí em diante, a rotação é a mesma dos outros dois, com o alvo `contas`.

## Testar com uma conta de teste

1. Nova conta: "Teste do Centro", cargo "professor", e marque mais um grupo. Confira que ela já está nos dois. Anote a senha e entre com ela numa janela anônima: tem de entrar sem pedir outra, e pedir o MFA. Troque a senha com a opção desmarcada: aí tem de pedir uma nova.
2. Edite nome, cargo e setor. Troque o cargo e tire do grupo.
3. Troque a senha; encerre as sessões; desative e reative. Trocar a senha pede a senha toda vez; o resto, uma vez a cada 10 minutos.
4. Abra **QR para o celular** › **Cadastrar o MFA**, leia com o celular e cadastre a chave de acesso. Use **Refazer o MFA** e confirme que ela saiu, que o próximo login pede o cadastro de novo e que ele termina, **antes** de usar com alguém de verdade.
5. Peça para pôr a conta de teste na Secretaria. Outra pessoa recusa. Peça de novo e desista.
6. Exclua, veja em Excluídas e restaure. Exclua de novo.
7. Confira que as contas de administrador aparecem sem botões de mudança, que a sua não muda, que o histórico tem tudo e que os e-mails chegaram.

Se aparecer "A Microsoft recusou. Confira a chave, as permissões e o papel do app Contas.", confira os passos 3, 4 e 5. As páginas da Microsoft ainda citam só as versões de leitura e escrita das três primeiras permissões que apagam: se uma for recusada no passo 4 do teste, troque só aquela pela `ReadWrite` do mesmo método, aqui e em `EXPECTED_APPLICATION_ROLES` (`scripts/entra/operations-audit.ts`). A da chave de acesso não se troca: a tela diz que ela ficou, e um administrador a tira no portal.

## Se a chave vazar

1. **Corte na hora.** Entra › Aplicativos empresariais › Ecossistema Escolar - Contas › Propriedades › "Habilitado para os usuários entrarem?" › **Não**. O app deixa de conseguir acesso novo. Um acesso já dado ainda vale por até uma hora e meia.
2. Tire o papel Administrador de Usuários e apague os dois certificados do app.
3. Veja no Entra › Logs de auditoria o que o app fez, e compare com o histórico do Centro. O que estiver só no Entra não foi a Secretaria.
4. Troque as senhas e refaça o MFA das contas mexidas. O app não consegue trocar a senha de um Administrador Global, mas confira os métodos de MFA de todos os administradores.
5. Para voltar, refaça os passos 4, 5 e 6.

Para só desligar o módulo, apague os três segredos `CONTAS_*` na Cloudflare e publique de novo: a tela volta a ser de consulta. A trava de Grupos e Acessos continua.

## O que a Microsoft não deixa

Conferido na documentação pública em 29 e 30/12/2026.

| Limite | O que o Centro faz |
|---|---|
| Um app só troca senha com a permissão **e** o papel Administrador de Usuários ([user-update](https://learn.microsoft.com/graph/api/user-update?view=graph-rest-1.0)) | Passo 4 |
| O telefone padrão do MFA não sai enquanto for o padrão ([phoneAuthenticationMethod](https://learn.microsoft.com/graph/api/phoneauthenticationmethod-delete?view=graph-rest-1.0)) | Tira os outros primeiro e tenta de novo. Se ainda ficar, a tela diz qual, e um administrador tira no portal |
| O [botão da própria Microsoft](https://learn.microsoft.com/entra/identity/authentication/howto-mfa-userdevicesettings) de refazer o MFA não tira a chave de acesso, que continuaria abrindo a conta de um celular perdido | O Centro tira também. Windows Hello e e-mail ficam, e aparecem na lista |
| O login não prova sozinho quando a senha foi digitada ([declarações opcionais](https://learn.microsoft.com/entra/identity-platform/optional-claims-reference)) | Passo 1 |
| A tela de login dela não aparece dentro de outra página (`X-Frame-Options: DENY`) | A senha é pedida numa janela à parte |
| O login por [QR com PIN](https://learn.microsoft.com/entra/identity/authentication/concept-authentication-qr-code) exige licença paga, só funciona em celular e tablet e vale como um fator só | O QR do Centro só abre o login com o e-mail |
| Ligar e desligar o MFA por pessoa só existe na versão de testes e exige a permissão que muda os métodos do tenant inteiro ([authentication-update](https://learn.microsoft.com/graph/api/authentication-update?view=graph-rest-beta)) | Fica de fora: com a chave roubada, abriria qualquer conta. E não teria efeito, porque os Padrões de segurança exigem MFA de todos |
| Um app não exclui nem restaura conta com papel privilegiado ([user-delete](https://learn.microsoft.com/graph/api/user-delete?view=graph-rest-1.0)) | O Centro nem tenta: qualquer papel bloqueia |

## Limites conhecidos

- **Mudança feita fora do Centro**, direto na Microsoft, demora mais para derrubar quem já está com o Centro ou o Portal do Professor aberto: até 8 horas do login e, depois disso, até 10 minutos (`session-directory-v1.ts`). Exclua e desative pelo Centro.
- **Outlook, Teams e OneDrive** são cortados pela própria Microsoft: em geral em até 15 minutos e, em alguns aplicativos, como o OneDrive do computador, em até uma hora e meia. Quem é reativado pode esperar até 40 minutos pelo e-mail.
- **Conselho ao vivo:** a tela da reunião que já estava aberta com alguém da Secretaria continua mostrando aquela reunião, mas não aceita mais nenhum comando dela.
- Um cargo mudado fora do Centro, no Entra ou no Microsoft 365, espera a automação, em até 5 minutos.
- Sem A1 livre, a conta é criada sem licença, a tela avisa, e a licença é dada depois em Editar.
- Com uma pessoa só na Secretaria, ninguém aprova. Numa urgência, um Administrador Global faz direto no Entra.
- De uma conta excluída a Microsoft só diz o cargo, e não os grupos a que ela volta. Quem estava na Secretaria sem ter o cargo é restaurado por uma pessoa só, e o e-mail avisa.
- Ficam de fora, por decisão do responsável: ligar e desligar o MFA por pessoa, Passe de Acesso Temporário e contas de alunos em massa.
