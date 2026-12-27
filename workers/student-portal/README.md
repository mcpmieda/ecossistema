# Runtime do Portal do Aluno

Antes de alterar algo aqui, leia o [`AGENTS.md`](../../AGENTS.md): regras de código, testes no final e sugestões.

Estado atual do código; o histórico da fundação (#705, #715) fica nas issues e no Git.

## Entrypoints (`index.ts`)

- `PortalSelfEntrypoint`: requisições do aluno, chamado somente pela entrada Pages (`wrangler.student-portal-edge.jsonc`). Depois de uma ativação ou saída, dispara a drenagem do canal ao vivo.
- `PortalAdminEntrypoint`: RPC privado do Centro (`wrangler.jsonc`) e do `notas-onedrive-sync`. O self/default nunca recebe capacidade administrativa.
- `PortalSchedulerEntrypoint`: o minuto agendado, pedido a cada minuto pelo `notas-onedrive-sync` a partir de São Paulo (perto do banco). Faz a retenção a cada 10 minutos e a poda diária à meia-noite da escola (`server/student-portal/composition/scheduled-v1.ts`), a drenagem da fila do canal ao vivo, a amostra do histórico de saúde e os sinais.
- `scheduled` (cron `2-59/5` em `env.production`): só reserva. Roda o minuto quando a última amostra de saúde gravada pelo `notas-onedrive-sync` tem mais de 12 minutos (`portalSchedulerWatchV1`); as amostras da própria reserva não contam. Também manda um e-mail à secretaria quando esse minuto fica 30 minutos sem rodar e outro quando ele volta (`server/student-portal/composition/scheduler-notice-v1.ts`), sem estado guardado: cada janela de 5 minutos tem exatamente uma execução da reserva.
- `fetch` padrão: sem rota, sem workers.dev e sem binding; só os testes o alcançam e ele serve o mesmo que o `PortalSelfEntrypoint`.

## Configuração (`wrangler.student-portal.jsonc`)

- CPU limitada a 10000 ms por invocação; Worker em `aws:sa-east-1`.
- Limites de requisição por conta, por operação administrativa e do login (3000/min global e 30/min por sujeito) definidos em `ratelimits`.
- `PORTAL_DB`: Hyperdrive sem cache, role `student_portal_app` (o runtime recusa outra role).
- `ALERT_EMAIL` (só produção): envio do Email Service da Cloudflare, restrito ao remetente `sistema@avisos.escolaieda.com` e ao destinatário verificado `secretaria@escolaieda.com`.
- Segredos (`QR_HMAC_KEYS`, `PASSWORD_PEPPER`, `TURNSTILE_SECRET_KEY`) existem só em produção e nunca são registrados no repositório. O preview não tem serviço, banco nem segredos.

## Entrada Pages (`edge/[[path]].ts`, `build-edge.mjs`)

- `/` e `/access` vêm de `ASSETS` com a CSP e os cabeçalhos do Portal; um endereço desconhecido aberto no navegador recebe a página com 404.
- `/healthz`, o diagnóstico do front e `/api/student/*` são encaminhados sem alteração ao `PortalSelfEntrypoint`.
- `/assets/*` vem direto do Pages, sem invocar a Function (`_routes.json`), com os cabeçalhos de `_headers`.
- O bundle é gerado com a data e as flags de compatibilidade de `wrangler.student-portal-edge.jsonc`, o mesmo arquivo publicado como `wrangler.jsonc` da entrada.

## Testes e publicação

- `npm run test:student-portal-runtime`: bundles reais em workerd (Miniflare), sem bindings remotos; a entrada roda com o mesmo roteamento de assets do Pages.
- `npm run test:student-portal-postgres`: exige `PORTAL_TEST_DATABASE_URL` apontando para `postgres://<administrador-local>@127.0.0.1:<porta>/portal705_test`, banco local e descartável; recusa destinos remotos.
- `deploy-student-portal.yml` roda os gates PostgreSQL do Portal, do Banco de Notas e da frequência/Coletor nas PRs. A publicação (Worker, entrada Pages e Centro, nessa ordem) é feita só pelo workflow oficial `deploy-cloudflare-pages.yml`.

## Prova Hyperdrive manual (#705)

`deploy-student-portal.yml` ainda oferece a execução manual `prove_production_hyperdrive` (só na `main` validada, ambiente production). Ela publica um Worker temporário `student-portal-proof-*` com apenas `PORTAL_DB`, confere pelo binding real a role do Portal, a ausência de CREATE no schema do Portal e de USAGE no schema acadêmico, e remove o Worker ao final (`prove-runtime.mjs`, `proof-cleanup.ts`, `runtime-proof.ts`). Não cria conta, nota nem referência de aluno.
