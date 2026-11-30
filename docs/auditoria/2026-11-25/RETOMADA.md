# Retomada das correções da auditoria

Estado em **30/11/2026, 18h UTC**. Use este arquivo para continuar o trabalho em outra conversa ou por outra pessoa, sem depender do histórico do chat. As decisões do responsável estão em `DECISOES.md` (D01–D26) e prevalecem sobre o relatório. Cada achado está nos arquivos `0X-*.md` desta pasta: procure `### <ID> ·` para ver a evidência e a correção passo a passo.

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
| — | 6/6 parte 2: testes restantes | A fazer |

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

## O que falta: área 6/6, parte 2 (só testes)

São cerca de 70 achados, todos em testes e de severidade baixa. Testes só saem quando outro teste de comportamento cobre o mesmo risco.

| Grupo | Achados |
|---|---|
| testes-bn-import (restante) | TST-004, TST-019, TST-041, TST-042, TST-043, MAN-008, ENX-007, ENX-232 |
| testes-portal-banco | TST-006, TST-007, TST-011, TST-056–TST-060, TST-062, TST-064–TST-066, TST-069, VOL-009, VOL-010, ENX-240 |
| testes-portal-ui | TST-012, TST-051–TST-055, TST-061, TST-067, TST-070–TST-075, ENX-236, ENX-241 |
| testes-plataforma | TST-001, TST-005, TST-009, TST-013–TST-016, TST-044–TST-050, TST-076, TST-077, ENX-230, ENX-233–ENX-235, ENX-246, DES-046, VOL-026 |
| testes-carga (restante) | TST-063, TST-068, VOL-027, VOL-028, MAN-085, ENX-237, ENX-239 |

Já foram feitos: TST-008 (D13) e MAN-086/MAN-087. VOL-027 e TST-063 (a camada de diagnóstico do harness) devem **ficar**, porque o relatório de volume recomenda mantê-la, salvo revisão caso a caso.

## Fora desta rodada

- **Esperam a #1559 (D26, Conselho de Classe):** BD-004, ENX-045, MAN-084, BUG-078, ENX-209, TST-017, ENX-231, TST-018, ENX-074. Já resolvidos pela própria #1559: BUG-004, BUG-056, DES-016, BD-012, ENX-041, BUG-024, MAN-046, ENX-123, MAN-047.
- **Sem mudança por decisão:** SEG-001 (D01), SEG-003 (D02), BD-001 e BD-010 (D05), VOL-006, DES-041, VOL-022, VOL-031, VOL-032.
- **Parciais com motivo:** descritos no corpo de cada PR. Exemplos: MAN-049, VOL-019 e BUG-073 dependem de uma issue `[BN][CONTRATO]`; BD-003 passo 2; DES-001; DES-010.

## Ação do responsável

- **Antes de 14/12/2026:** fazer um pedido real de pareamento no computador do Coletor com o log ao vivo aberto. O procedimento está em `docs/infra/COLLECTOR_AUTH_PREPARATION.md`. Se aparecer `collector_pairing_other_network`, adiar a data antes de 14/12.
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

O branch `claude/ecosystem-audit-cza7hs-backup` guardou o trabalho dos agentes antes das integrações. Tudo o que ele tinha de pronto já entrou na `main`; os parciais restantes da área 6/6 estão descritos na tabela acima e podem ser refeitos pelos IDs.
