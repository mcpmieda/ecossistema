# Retomada das correções da auditoria

Estado em **30/11/2026, 19h40 UTC**, depois das PRs #1568 e #1570. Use este arquivo para continuar o trabalho em outra conversa ou por outra pessoa, sem depender do histórico do chat. As decisões do responsável estão em `DECISOES.md` (D01–D27) e prevalecem sobre o relatório. Cada achado está nos arquivos `0X-*.md` desta pasta: procure `### <ID> ·` para ver a evidência e a correção passo a passo.

## Entregas (D22: uma PR por área, em fila, no branch `claude/ecosystem-audit-cza7hs`)

| PR | Área | Estado |
|---|---|---|
| #1561 | Relatório da auditoria | Publicada |
| #1562 | 1/6 Segurança | Publicada |
| #1563 | 2/6 Banco de dados | Publicada |
| #1564 | 3/6 Portal do Aluno | Publicada |
| #1565 | 4/6 Banco de Notas | Publicada |
| #1566 | 5/6 ADM e plataforma | Publicada (abertura do Centro só com `/api/me`, D20) |
| #1567 | 6/6 Testes, CSS e documentação, parte 1 | Publicada |
| #1568 | 6/6 parte 2: testes restantes | Publicada |
| #1570 | Registro da decisão D27 (Coletor) | Publicada |

Implementação publicada não é validação real: o teste de uso com o responsável segue pendente em todas as áreas.

## Migrations aplicadas em produção (uma por vez, depois do deploy, texto do ledger conferido por MD5)

- `collector` 0019–0022
- `student-portal` 0036–0040 e 0044
- `attendance` 0031–0034
- `admin-access` 0006
- `student-photos` 0007
- `gradebook-simplified` 0024–0026
- `observability` 0003

Cada aplicação está registrada no README da pasta da migration. Não há migration pendente.

## Área 6/6, parte 2 (só testes)

O trabalho que restou está registrado, com o que fazer e como deve ficar, na issue #1569.

Feita no branch e descrita na PR, grupo a grupo (carga, plataforma, Portal na tela, Portal no banco e importação do Banco). Ficaram de fora, com motivo:

- **Dependem de issue `[BN][CONTRATO]`:** ENX-007 (transportes V3/V4 sem cliente), ENX-232 (flags opcionais do Analytics V6) e a retirada de `birth-write`/`birth-batch` do contrato (VOL-010, parte de contrato).
- **Esperam a #1559:** TST-019, passo 6 (teste do contrato do Conselho).
- **Parciais:** VOL-009 (só a guarda do banco descartável foi unificada; a montagem e as listas de migrations seguem por arquivo), MAN-008 (o plano canônico `applyCurrentGradebookSchemaV1` ainda não substitui as listas manuais nos testes que misturam fixtures do Portal), TST-042 (o teste do OIDC continua textual: `exchangeCode` exige credencial de certificado no ambiente de teste), TST-045 (`mobile-navigation` segue em tempo real: o histórico do jsdom não anda com relógio falso).

## Fora desta rodada

- **Esperam a #1559 (D26, Conselho de Classe):** BD-004, ENX-045, MAN-084, BUG-078, ENX-209, TST-017, ENX-231, TST-018, ENX-074. Já resolvidos pela própria #1559: BUG-004, BUG-056, DES-016, BD-012, ENX-041, BUG-024, MAN-046, ENX-123, MAN-047.
- **Sem mudança por decisão:** SEG-001 (D01), SEG-003 (D02), BD-001 e BD-010 (D05), VOL-006, DES-041, VOL-022, VOL-031, VOL-032.
- **Parciais com motivo:** descritos no corpo de cada PR. Exemplos: MAN-049, VOL-019 e BUG-073 dependem de uma issue `[BN][CONTRATO]`; BD-003 passo 2; DES-001; DES-010.

## Ação do responsável

- **Coletor, 14/12/2026:** a recusa de autorização vinda de outra rede entra em vigor nessa data, sem o teste prévio (D27). Se uma autorização legítima for recusada depois disso, o diagnóstico está em `docs/infra/COLLECTOR_AUTH_PREPARATION.md`.
- Conduzir a validação real das entregas publicadas.

## Como publicar cada PR

1. Trazer a `main` para o branch e rodar `npm run verify` no que mudou.
2. Abrir a PR seguindo o modelo do repositório e esperar o CI verde no head final.
3. Conferir os apontamentos novos do Sonar no head final e corrigir todos antes do merge:
   `https://sonarcloud.io/api/issues/search?componentKeys=mcpmieda_ecossistema-escola&pullRequest=<número>&resolved=false`
4. Confirmar que a `main` não avançou e fazer o merge **com merge commit**, passando o SHA esperado.
5. Esperar o workflow `Deploy Cloudflare Pages`.
6. Aplicar as migrations uma por vez:
   1. Conferir antes as pré-condições e, quando a migration recria uma função, se o corpo atual em produção é igual ao do repositório.
   2. Comparar o MD5 do texto gravado no ledger com o do arquivo, sem a quebra de linha final.
   3. Registrar a aplicação no README da pasta e rodar os avisos de segurança do Supabase.

## Backup no GitHub

O branch `claude/ecosystem-audit-cza7hs-backup` guardou o trabalho dos agentes antes das integrações. Tudo o que ele tinha já entrou na `main`, e o responsável autorizou apagá-lo em 30/11/2026. A sessão do agente não tem permissão para apagar branches; a exclusão é feita pelo GitHub (Branches → lixeira ao lado do nome).
