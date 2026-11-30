# Coletor: autorização candidata, 14/10/2026

## Atualização de 29/11/2026: autorização só na rede do Coletor

Decisão D03 do responsável (auditoria de 25/11/2026, SEG-004). O clique continua único, mas só vale
quando o pedido é aberto na mesma rede (mesmo IP público) do Coletor que pediu o pareamento: um link
enviado de outro lugar não liga outro computador à escola.

- **Como se compara.** O pareamento guarda o hash com chave do `CF-Connecting-IP` com que foi
  admitido (`collector_auth.pairings.client_scope`, migration
  `0019_pairing_network_scope_v1.sql`); a página de autorização calcula o mesmo hash. O IP nunca é
  guardado. A comparação usa o endereço inteiro: se o Coletor sai por IPv4 e o navegador por IPv6,
  ou por outro endereço IPv6 da mesma rede, as redes contam como diferentes.
- **Observação.** Até `COLLECTOR_OTHER_NETWORK_REFUSED_FROM_V1` (14/12/2026, 00:00 de Brasília, em
  `server/collector/routes-v1.ts`) a outra rede só é registrada no log
  `collector_pairing_other_network` (`scoped`: se o pedido tinha rede guardada; `refused`), sem
  endereço, pareamento ou pessoa, e o botão aparece. Depois dessa data a página recusa e pede para
  abrir o pedido de novo pelo Coletor. Esse log não fica guardado: o ADM é um projeto Pages, cujo
  log das Functions só existe ao vivo (`wrangler pages deployment tail` ou o painel), sem histórico,
  Logpush ou leitura pelo operador Cloudflare.
- **Banco.** Aplicar a 0019 antes de 14/12/2026: sem ela, nenhum pedido tem rede guardada e todos
  passam a ser recusados nessa data.

**Verificação antes de 14/12/2026: dispensada.** Em 30/11/2026 o responsável decidiu manter a data
sem fazer o teste (decisão D27 da auditoria). A recusa de outra rede começa em 14/12/2026 como
publicada; a 0019 já está aplicada em produção.

**Se depois disso a autorização for recusada** com o Coletor e o navegador na mesma escola, o
diagnóstico é o mesmo roteiro abaixo; o resultado `"scoped":true` pede adiar ou rever
`COLLECTOR_OTHER_NETWORK_REFUSED_FROM_V1`, publicar e registrar na issue:

1. Abrir o log ao vivo do projeto, sem filtros:
   `npx wrangler pages deployment tail --project-name ecossistema-escola --environment production --format json`,
   ou no painel da Cloudflare: Workers & Pages > `ecossistema-escola` > implantação de produção >
   View details > Functions.
2. No computador do Coletor, abrir um pedido pelo Coletor (**Entrar no Ecossistema**) e, no
   navegador que ele abrir, entrar com uma conta da Secretaria até aparecer **Autorizar este
   computador**. A comparação acontece quando essa página abre: não é preciso autorizar, e o pedido
   não autorizado vence em 10 minutos. Não retirar o computador já autorizado só para o teste.
3. Guardar a saída do log em local privado (ela tem endereços IP; não vai para o repositório nem
   para issues) e registrar na issue só a data, o commit publicado e o resultado.
4. Ler a saída:
   - sem `GET` de `/frequency-collector/connect` com status 200, o log não pegou o pedido: repetir;
   - sem `collector_pairing_other_network`, é a mesma rede: a data fica;
   - com `"scoped":false`, o pedido foi aberto sem a 0019: aplicá-la e repetir;
   - com `"scoped":true`, o Coletor e o navegador saem por endereços diferentes: adiar
     `COLLECTOR_OTHER_NETWORK_REFUSED_FROM_V1` antes de 14/12/2026, publicar e registrar na issue.

## Atualização de 17/11/2026: autorização em um clique, pela sessão do Ecossistema

Decisão do responsável. O que segue abaixo (de 14/10/2026) fica como histórico; estes pontos
mudaram:

- **Como se autoriza.** O Coletor abre `/frequency-collector/connect?pairing=…`. Quem não está
  logado é levado ao login do Ecossistema e volta para o mesmo pedido. A página mostra o nome de
  quem entrou e o código que o Coletor exibe, só para conferência, e tem um botão: **Autorizar
  este computador**. Não há código a digitar, caixa a marcar nem novo login da Microsoft.
- **Quem pode.** Sessão com o papel ADMINISTRADOR (o grupo da Secretaria, `GROUP_ADMIN_ID`). O
  clique confere o diretório na hora: a sessão só sabe do grupo como era no login.
- **Como o acesso continua valendo.** O próprio servidor lê o diretório a cada cinco minutos com
  o aplicativo Graph Backend (User.Read.All e GroupMember.ReadWrite.All): conta existente e
  habilitada, sessões não revogadas depois do login que autorizou, e participação no grupo. Só
  essas respostas encerram um vínculo; falha de consulta é indisponibilidade e não encerra nada.
- **O que deixou de existir.** O login OAuth exclusivo do Coletor (`collector.` no state,
  `offline_access`, `User.Read` delegado), o refresh token cifrado e a chave
  `COLLECTOR_REFRESH_KEY` (secret do Pages apagado em 17/11/2026). Nenhuma credencial Microsoft da
  pessoa é guardada. Motivo: a Microsoft devolve no token todas as permissões que a conta já
  consentiu no aplicativo, e o Coletor recusava qualquer uma além de `User.Read`; quando a
  exclusão de grupos (#1513) passou a pedir `Group.ReadWrite.All` no mesmo aplicativo, os dois
  vínculos existentes foram suspensos e nenhum login novo passava.
- **Banco.** `migrations/collector/0015_session_authorization_v1.sql` retira duas regras que
  exigiam o refresh cifrado e o hash do state. Aplicar ANTES do deploy.
- **Limpeza (17/11/2026).** As quatro colunas do login delegado saíram do banco, nesta ordem:
  `0016_scheduled_retention_session_v2.sql` (a tarefa de retenção do `pg_cron` deixa de citá-las; só
  Supabase), `0017_revoke_device_session_v2.sql` (`revoke_device_admin_v2` deixa de citar
  `encrypted_refresh`) e `0018_drop_delegated_sign_in_columns_v1.sql` (remove
  `oauth_grants.encrypted_refresh` e `pairings.oauth_state_hash`, `oauth_nonce_hash` e
  `oauth_consumed_at`; recusa se ainda houver refresh guardado ou pareamento no meio do login
  antigo). O servidor já não as lia nem escrevia: podem ser aplicadas antes ou depois do deploy.

Rotas Pages e provedor PC estão implementados. O provisionamento dedicado foi
autorizado e concluído; a publicação segue os gates e o workflow oficial.
Consentimento Microsoft e primeira chave permanente do PC exigem a confirmação
na ativação. Nenhum aluno foi lido ou transmitido. Envio continua desativado.

## Contrato e rotas

routes-v1.ts instala config, pareamento assinado, confirmação explícita no
navegador, callback exclusivo, poll/claim/cancel, challenge/access/revoke e
retirada pelo próprio usuário autenticado. A montagem ocorre após a verificação
do domínio oficial. Cookies são selados com finalidade/CSRF, state/nonce são
consumidos uma única vez e PKCE protege a transação exclusiva collector.
O código de seis dígitos vem do PC; a página de confirmação não o revela.

O login comum mantém seus scopes. Somente collector solicita openid/profile/email,
offline_access e User.Read delegado do próprio usuário. O ID token é validado
pelo verificador OIDC existente antes de ler auth_time; exige origem recente,
conta habilitada, marcador de revogação e grupo ADMIN. Falta/null/403 negam.
O refresh permanece no servidor, cifrado AEAD com chave dedicada, ligado a
conta/grant/geração/versão/origem imutável. Microsoft não o limita fisicamente ao
módulo; o PC recebe apenas recibo exclusivo curto. Não há bearer amplo no PC.

Assinaturas P-256/P1363 separam pareamento, acesso e revogação; nonce transacional
é de uso único. Revogação local é consultada a cada operação. Prova de diretório
vale no máximo cinco minutos a partir do início da consulta, sem janela cumulativa.
Revogar o próprio vínculo permanece possível sem Graph, token ou grupo vigente.
A retirada via navegador exige sessão validada e dono tenant/actor/device/key,
CSRF e confirmação; não autoriza acesso nem retira credencial de outra pessoa.

O PC salva device.json público antes do claim. Até o claim, acesso é negado.
Pareamentos vencidos sem claim são aposentados junto com device e refresh pela tarefa
`collector-frequency-retention-v2` (pg_cron, a cada 15 min); desde a auditoria DES-002 nenhuma
requisição repete essa limpeza. Uma falha de banco no meio de uma requisição (conexão, tempo de
comando ou de trava) responde 503 `ACCESS_UNAVAILABLE` e gera o log `collector_storage_failed`
(só o tipo do erro e o SQLSTATE), em vez de 400/403 (auditoria BUG-003).
Cancelar cobre a corrida de conclusão; a origem de autenticação nunca é reescrita.

## Configuração e limites

runtime-v1.ts exige COLLECTOR_ENABLED=true, COLLECTOR_DB dedicado e pronto,
COLLECTOR_REFRESH_KEY AEAD de 32 bytes distinta de SESSION_SECRET e credenciais
existentes Web para a transação exclusiva. Não usa PROD_DB como fallback nem cria
grants SQL. Verifica schema e privilégios antes de oferecer ativação. Retirada
própria usa somente o store e a sessão existente. COLLECTOR_DB aponta para o
Hyperdrive exclusivo 74fa00272a0b420582ccb5e55be6356f, collector_runtime, cache
desligado e TLS require. O limite Hyperdrive de 5 conexões é soft e cada deploy do Centro o
confere, com o cache, em `scripts/hyperdrive-production-v1.ts` (só verifica; não corrige este
Hyperdrive); a role possui CONNECTION LIMIT 8 (migration collector 0014, #1484), com 3 conexões de
folga. Nenhum recurso existente foi reaproveitado como acesso
amplo. O cliente postgres 3.4.9 mantém prepared statements para Hyperdrive.

O responsável forneceu evidência visual autenticada do Dashboard com Deploy to
production OFF. O setting não foi alterado. As migrations abaixo foram aplicadas
uma vez via apply_migration após ensaio nativo PostgreSQL 17.6 e revisão independente.
Ledger: 0001=20261014081614, 0002=20261014081715, 0003=20261014084159.
As 57 migrations anteriores permaneceram idênticas. A fórmula comparável é
md5(string_agg(version||':'||coalesce(name,'')||':'||coalesce(array_to_string(statements,E'\n'),''),E'\n' ORDER BY version)),
excluindo as três novas entradas; resultado a14fbf8ac6c3497ba32d5bc1b1a883f0.
Não comparar com fingerprints anteriores produzidos por outra fórmula.
0001 SHA256 db339aec4068487cbe8fafc84899fdd30d0918e7e631b93e5144855b042d3114.
0002 SHA256 e6dd06affb78ae3f42d68995cea74aec9433b3cb86e73aa3afde34f7b3862db1.
0003 SHA256 fdcf306b473c81249b103510a43e780993fed7d453f97d9d305627ac310185db.
0003 criou a role NOLOGIN, sem senha, memberships ou ownership e concedeu somente
USAGE no schema e SELECT/INSERT/UPDATE nas quatro tabelas. Após postflight,
LOGIN e verificador SCRAM foram provisionados separadamente do ledger; senha
aleatória permaneceu em RAM/transporte HTTPS para o Hyperdrive. A chave AEAD
COLLECTOR_REFRESH_KEY foi gerada em RAM e armazenada somente como secret Pages.
Nenhum valor foi incluído no Git, pacote, relatório ou stdout. O verificador
SCRAM do provisionamento não é senha plaintext, mas continua material sensível
e pode constar no argumento privado do subprocesso ou no log SQL do provedor.
PUBLIC, anon e authenticated não recebem acesso às quatro tabelas. Não foram
alterados grants de outros módulos; metadados públicos de PostgreSQL continuam
sujeitos à política existente. Toda publicação exige CI completo do SHA efetivo,
revalidação de main e merge commit; sucesso anterior não prova uma nova árvore.

## Evidência

Regressões sintéticas cobrem broker, refresh AEAD, diretório, HTTP, OAuth,
persistência e dez cenários das rotas completas (incluindo recuperação sem claim,
revogação independente do provedor, CSRF/origin/owner e expiração). O verificador
OIDC e fetch são substitutos sintéticos; não provam conta ou Microsoft real.
A revisão interna independente não encontrou achado concreto restante no escopo
revisado; TPM e persistência real no Windows permanecem sem prova.
peer-fixture-v1.ts compila os verificadores atuais para QA CNG por stdin, somente
chaves públicas/desafios/assinaturas. Não é serviço nem parte do pacote desktop.
O ensaio sintético `collector-auth-trial` saiu na auditoria 2026-11-25 (VOL-001): a trava
de bytes das migrations aplicadas 0001–0003 está em `tests/collector/access-service-v1.test.ts`
e a cadeia completa roda no PostgreSQL nativo do job `native-frequency`.

Fontes: [Microsoft: scopes OIDC](https://learn.microsoft.com/en-us/entra/identity-platform/scopes-oidc)
e [OpenID Connect: max_age/auth_time](https://openid.net/specs/openid-connect-core-1_0.html).
