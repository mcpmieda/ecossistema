# Contas da escola pelo Centro

Configurações › Contas: a Secretaria cria, edita, desativa, exclui e restaura as contas do Microsoft 365, troca a senha, encerra sessões e refaz o MFA. Pedido e decisões na #1744. Código: `server/platform/accounts/`, `shared/platform-accounts-v1.ts` e `src/platform/account*.tsx`.

**Estado:** o código está pronto e **desligado**. Enquanto o app "Contas" não existir no Entra, a tela mostra a lista só para consulta e diz que as contas ainda não foram ligadas. Nada foi criado no Entra, na Cloudflare ou no GitHub.

## Como protege

- **A chave é separada.** Ler as contas usa o app Graph Backend, que já as lia. Mudar, e ver o MFA, usa o app Contas, com certificado próprio, guardado só no Centro: o Worker das planilhas não o tem.
- **Só a Secretaria**, conferido no Entra a cada mudança: a pessoa está no grupo, com a conta ativa e sem sessão encerrada desde que entrou.
- **Senha da Microsoft de novo** para criar conta, trocar senha, encerrar sessões, refazer o MFA e excluir. Vale por 10 minutos. O login comum do Centro não conta: com a Microsoft aberta no navegador, ele passa sem pedir a senha.
- **Conta com qualquer papel de administrador** só aparece, sem botão nenhum. Ninguém mexe na própria conta. A Secretaria nunca fica sem alguém ativo.
- **Cargo que leva à Secretaria** avisa e pede confirmação. Ao mudar o cargo, a tela já vem marcada para tirar a pessoa dos grupos do cargo antigo, porque a automação só adiciona.
- **A senha provisória** aparece uma vez, a pessoa troca ao entrar, e ela não fica em lugar nenhum.
- **Histórico** de quem fez o quê, em qual conta e como terminou, por cinco meses.

## Ligar, passo a passo

Faça tudo no mesmo dia, com uma conta de Administrador Global. Antes, a migration `admin-access/0008` já deve estar aplicada.

**1. Criar o app.** Em `entra.microsoft.com` › Registros de aplicativo › Novo registro:

- Nome, exatamente: `Ecossistema Escolar - Contas`.
- Contas somente deste diretório. Sem endereço de redirecionamento.
- Guarde o **ID do aplicativo (cliente)** e o **ID do objeto**, da página do registro.

**2. Dar as permissões.** Permissões de API › remova a `User.Read` que vem de fábrica › Adicionar › Microsoft Graph › **Permissões de aplicativo** › marque só estas oito › **Conceder consentimento do administrador**:

| Permissão | O que ela deixa fazer |
|---|---|
| `User.ReadWrite.All` | Criar, editar, desativar, reativar e excluir contas sem papel privilegiado, e dar ou tirar licença |
| `User.DeleteRestore.All` | Restaurar (e excluir) contas |
| `User-PasswordProfile.ReadWrite.All` | Trocar a senha, junto com o papel do passo 3 |
| `User.RevokeSessions.All` | Encerrar as sessões de qualquer conta |
| `UserAuthenticationMethod.Read.All` | Ver o MFA de qualquer conta, com o telefone inteiro (o Centro mostra só o final) |
| `UserAuthMethod-Phone.ReadWrite.All` | Pôr e tirar telefone do MFA (o Centro só tira) |
| `UserAuthMethod-MicrosoftAuthApp.ReadWrite.All` | O mesmo, para o Microsoft Authenticator |
| `UserAuthMethod-SoftwareOATH.ReadWrite.All` | O mesmo, para o aplicativo de códigos |

Nunca dê a `UserAuthenticationMethod.ReadWrite.All` nem a `UserAuthMethod-TAP`: elas criam o Passe de Acesso Temporário, que entra sem senha e sem MFA.

**3. Dar o papel.** Funções e administradores › **Administrador de Usuários** › Adicionar atribuições › escolha `Ecossistema Escolar - Contas`. A Microsoft exige esse papel para um app trocar senhas. Ele também mexe em grupos e licenças: não o dê a nenhum outro app.

**4. Criar os dois certificados.** No Git Bash, numa pasta vazia fora do projeto:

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

**5. Guardar na Cloudflare.** Na mesma pasta, com o `wrangler` conectado à conta da escola:

```bash
npx wrangler pages secret put CONTAS_CLIENT_ID --project-name ecossistema-escola      # cole o ID do aplicativo
npx wrangler pages secret put CONTAS_CREDENTIAL_A --project-name ecossistema-escola < credencial-A.json
npx wrangler pages secret put CONTAS_CREDENTIAL_B --project-name ecossistema-escola < credencial-B.json
rm -f A.key B.key credencial-A.json credencial-B.json
```

Depois rode o deploy oficial: segredo novo só vale na publicação seguinte.

**6. Avisar a auditoria.** No GitHub › Settings › Secrets and variables › Actions › Variables, crie `CONTAS_APPLICATION_OBJECT_ID` com o **ID do objeto**. Sem ela, a auditoria diária acusa que o app existe e não está sendo conferido. Com ela, exige exatamente as oito permissões, um papel só, nenhum segredo e certificado em dia.

**7. Deixar a manutenção girar os certificados** (valem 180 dias). Torne a identidade Maintenance dona do app: `az ad app owner add --id <ID do aplicativo> --owner-object-id <ID do objeto do aplicativo empresarial Maintenance>`. Daí em diante, a rotação é a mesma dos outros dois, com o alvo `contas`.

**8. Reforçar o novo login** (recomendado). No app **Web** › Configuração de token › Adicionar declaração opcional › ID › `auth_time`. Com ela, o Centro confere a hora em que a senha foi digitada; sem ela, confia que o navegador não mudou o endereço do login.

## Testar com uma conta de teste

1. Nova conta: "Teste do Centro", cargo sem regra de grupo. Anote a senha e entre com ela numa janela anônima: tem de pedir uma senha nova.
2. Edite nome, cargo e setor. Ponha o cargo "professor", espere 5 minutos e confira o grupo. Troque o cargo e tire do grupo.
3. Troque a senha; encerre as sessões; desative e reative.
4. Cadastre um telefone no MFA da conta e use **Refazer o MFA**. Confirme que o próximo login pede o cadastro de novo, e que ele termina, **antes** de usar com alguém de verdade: com os Padrões de segurança ligados, a Microsoft avisa que desligar métodos (o Authenticator, por exemplo) pode deixar gente sem entrar. Os métodos ligados estão no Entra › Métodos de autenticação › Políticas.
5. Exclua, veja em Excluídas e restaure. Exclua de novo.
6. Confira que as contas de administrador aparecem sem botões, que a sua não muda, e que o histórico tem tudo.

Se aparecer "A Microsoft recusou. Confira a chave, as permissões e o papel do app Contas.", confira os passos 2, 3 e 4.

## Se a chave vazar

1. **Corte na hora.** Entra › Aplicativos empresariais › Ecossistema Escolar - Contas › Propriedades › "Habilitado para os usuários entrarem?" › **Não**. O app deixa de conseguir acesso novo. Um acesso já dado ainda vale por até uma hora e meia.
2. Tire o papel Administrador de Usuários e apague os dois certificados do app.
3. Veja no Entra › Logs de auditoria o que o app fez, e compare com o histórico do Centro. O que estiver só no Entra não foi a Secretaria.
4. Troque as senhas e refaça o MFA das contas mexidas. O app não consegue trocar a senha de um Administrador Global, mas confira os métodos de MFA de todos os administradores.
5. Para voltar, refaça os passos 3, 4 e 5.

Para só desligar o módulo, apague os três segredos `CONTAS_*` na Cloudflare e publique de novo: a tela volta a ser de consulta.

## O que a Microsoft não deixa

Conferido na documentação pública em 29/12/2026.

| Limite | O que o Centro faz |
|---|---|
| Um app só troca senha com a permissão **e** o papel Administrador de Usuários ([user-update](https://learn.microsoft.com/graph/api/user-update?view=graph-rest-1.0)) | Passo 3 |
| O telefone padrão do MFA não sai enquanto for o padrão ([phoneAuthenticationMethod](https://learn.microsoft.com/graph/api/phoneauthenticationmethod-delete?view=graph-rest-1.0)) | Tira os outros primeiro e tenta de novo. Se ainda ficar, a tela diz qual, e um administrador tira no portal |
| Refazer o MFA tira telefone, Authenticator e aplicativo de códigos, como o [botão da própria Microsoft](https://learn.microsoft.com/entra/identity/authentication/howto-mfa-userdevicesettings). Chave de acesso, Windows Hello e e-mail ficam | Aparecem na lista, sem botão |
| O login não prova sozinho quando a senha foi digitada ([declarações opcionais](https://learn.microsoft.com/entra/identity-platform/optional-claims-reference)) | Passo 8 |
| Um app não exclui nem restaura conta com papel privilegiado ([user-delete](https://learn.microsoft.com/graph/api/user-delete?view=graph-rest-1.0)) | O Centro nem tenta: qualquer papel bloqueia |
| A auditoria vê que o app tem um papel, mas não qual | Confira o passo 3 à mão |

O catálogo da Microsoft tem versões das três últimas permissões que só apagam (`UserAuthMethod-Phone.Delete.All` e semelhantes), mas as páginas da API ainda não as citam. Quando citarem, troque aqui e em `EXPECTED_APPLICATION_ROLES` (`scripts/entra/operations-audit.ts`).

## Limites conhecidos

- **Quem já está com o Centro aberto** continua até completar 8 horas do login, mesmo desativado, excluído ou com as sessões encerradas; depois disso cai em até 10 minutos. É a regra da sessão do Centro (`session-directory-v1.ts`). Mudar contas não espera: é conferido na hora.
- A conta nova entra no grupo do cargo quando a automação passa, em até 5 minutos.
- Sem A1 livre, a conta é criada sem licença, a tela avisa, e a licença é dada depois em Editar.
- Ficam de fora, por decisão do responsável: ligar e desligar o MFA por pessoa, Passe de Acesso Temporário e contas de alunos em massa.
