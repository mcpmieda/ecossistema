# Portal do Aluno — Parte 2

Antes de alterar algo aqui, leia o [`AGENTS.md`](../../AGENTS.md): regras de código, testes no final e sugestões. Nas telas, também o [`INTERFACES.md`](../INTERFACES.md).

A Parte 1 (#701/#715) e as 18 entregas da Parte 2 (#743–#760, mãe #742) estão tecnicamente concluídas. A execução permaneceu sequencial e preservou CODEX/CHAT ONLINE nos títulos, conforme [PA-DEC-007](DECISIONS.md).

**Estado:** o produto está publicado. Cada ano letivo, de 2026 em diante, tem o próprio calendário e as próprias políticas e liberações. A conta é da pessoa: nasce com o primeiro cartão e segue com ela de um ano para o outro ([BN-DEC-132](../gradebook/DECISIONS.md)). Quem abre, fecha e libera é a escola, em Painel do Aluno › Políticas.

O aceite é de 14/09/2026 ([PA-DEC-009](DECISIONS.md)). G-C passou. G-B foi aceito pelo responsável após o fluxo produtivo real de redefinição, QR, PIN, senha, entrada, saída e reentrada; testes físicos de câmera, impressão, Narrador e a matriz ampla de dispositivos ficaram explicitamente adiados, sem PASS presumido. G-P passou para a publicação técnica fechada por política. Abrir um ano letivo segue o roteiro de [operação](OPERATIONS_V1.md).

## Baseline e evidência

Runtime do aceite: main `436e9db8aebd67ea8e9765676aca47d385cd3119`, PR #787 e deploy oficial `34871838273` SUCCESS. O handoff da #759 registra o aceite real e o encerramento do piloto; a #760 registra o SHA/CI/deploy desta consolidação documental.

A entrega de runtime passou por `npm run verify` com 2072 testes aprovados, 3 skips históricos e 21 provas workerd; as composições PostgreSQL somaram 87 aprovações. O ADM passou por 20 recargas produtivas sem indisponibilidade ou retorno indevido ao login. `/healthz` respondeu 20/20 com HTTP 200, `state=ok` e `no-store`.

## Leitura e manutenção

AGENTS → [MASTER_SPEC](MASTER_SPEC.md) → [ARCHITECTURE](ARCHITECTURE.md) → [DECISIONS](DECISIONS.md) → [LIVE_DATA_V1](LIVE_DATA_V1.md) → [TEST_MATRIX](TEST_MATRIX.md) → [PRODUCTION_READINESS](PRODUCTION_READINESS.md). Ao consumir BN, ler seus contratos, decisões e CONSUMER_MAP.

Defeitos futuros são descritos, com o passo para reproduzir, na PR que os corrige, sem reabrir silenciosamente a fila concluída. Não registrar PII, QR, PIN, senha, cookie, token ou notas em issue, log, captura ou fixture pública.

## Runtime preservado

`aluno.escolaieda.com`: Pages HTTPS e Worker próprio, PORTAL_SELF para entrypoint self. ADM mantém Entra e PORTAL_SERVICE privado. PostgreSQL/Supabase via PORTAL_DB Hyperdrive sem cache e role restrita. As migrations e o estado de cada uma ficam em [migrations/student-portal](../../migrations/student-portal/README.md); no Portal por ano letivo, as `0053` a `0056` entram antes do deploy e a `0057`, destrutiva, logo depois dele, antes de emitir cartões ou excluir contas. Composição em `server/student-portal/composition`, entrada em `workers/student-portal`, rota ADM em `functions/[[path]].ts`.

`npm run verify` cobre lint, tipos, testes, builds e provas workerd. Para executar somente o runtime Workerd, rode primeiro `npm run build:student-portal` e depois `npm run test:student-portal-runtime`; a suíte agora falha com mensagem explícita quando os bundles locais estão ausentes. `npm run test:student-portal-postgres` exige PostgreSQL local descartável em loopback, banco `portal705_test` e `PORTAL_TEST_DATABASE_URL`; não use produção nem um banco já semeado. As suítes nativas cobrem runtime, smokes, fundação, consultas administrativas e composição. Fixture e selo sintético não provam Entra real, dispositivo ou piloto legítimo.
