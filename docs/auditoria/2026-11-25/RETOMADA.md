# Retomada das correções da auditoria

Estado em **30/11/2026, 15h UTC**. Use este arquivo para continuar o trabalho em outra conversa ou por outra pessoa, sem depender do histórico do chat. As decisões do responsável estão em `DECISOES.md` (D01–D26) e prevalecem sobre o relatório. Cada achado está nos arquivos `0X-*.md` desta pasta: procure `### <ID> ·` para ver a evidência e a correção passo a passo.

## Entregas (D22: uma PR por área, em fila, no branch `claude/ecosystem-audit-cza7hs`)

| PR | Área | Estado |
|---|---|---|
| #1561 | Relatório da auditoria | Publicada |
| #1562 | 1/6 Segurança | Publicada |
| #1563 | 2/6 Banco de dados | Publicada |
| #1564 | 3/6 Portal do Aluno | Publicada |
| #1565 | 4/6 Banco de Notas | Publicada (merge `2f394ca4`) |
| — | 5/6 ADM e plataforma | Em andamento: implementação pronta e em revisão, a integrar |
| — | 6/6 Testes, CSS e documentação | Em andamento |

Implementação publicada não é validação real: o teste de uso com o responsável segue pendente em todas as áreas.

## Migrations aplicadas em produção (uma por vez, depois do deploy, texto do ledger conferido por MD5)

- `collector` 0019–0022
- `student-portal` 0036–0040 e 0044
- `attendance` 0031–0032
- `admin-access` 0006
- `student-photos` 0007
- `gradebook-simplified` 0024, 0025 e 0026
- `observability` 0003

Cada aplicação está registrada no README da pasta da migration.

## Área 5/6 — ADM e plataforma (pendente de integração)

Os achados estão divididos em sete grupos, todos com a implementação pronta. **Já estão neste branch:** adm-telas, scripts e frequencia-coletor (com o ajuste da revisão). **Ainda só locais**, nas worktrees `.claude/worktrees/wf_b8f84f3a-ee7-*` da sessão de origem: adm-centro, ci, conciliacao e plataforma-servidor. Os quatro conflitam com o Banco de Notas já publicado. Se essas worktrees se perderem, refazer os quatro pelos IDs abaixo, a partir deste branch.

| Grupo | Achados |
|---|---|
| adm-centro (prioridade D20) | VOL-007, DES-042, DES-043, BUG-103, BUG-104, BUG-105, BUG-106, MAN-079, MAN-080, MAN-081, MAN-082, ENX-208, ENX-212, ENX-213, ENX-214, ENX-215, ENX-216, ENX-218, ENX-219, ENX-220, ENX-221, VOL-023 |
| adm-telas | BUG-075, BUG-076, BUG-077, BUG-107, BUG-108, BUG-109, BUG-110, ENX-119, ENX-120, ENX-121, ENX-222, ENX-223, ENX-224, ENX-225, MAN-044, MAN-045, VOL-018 (fica, D09) |
| ci | MAN-001, MAN-002, MAN-010–MAN-014, MAN-020–MAN-022, MAN-095, BUG-047, BUG-048, ENX-008–ENX-011, ENX-020, ENX-021, VOL-001 (D21), VOL-011, DES-009 |
| scripts | MAN-023–MAN-025, BUG-050–BUG-053, ENX-022–ENX-025, ENX-027, ENX-028, VOL-014 |
| frequencia-coletor | BUG-003, BUG-054, BUG-055, DES-002, DES-012–DES-014, ENX-030–ENX-034, ENX-037–ENX-039, MAN-026, MAN-027 |
| conciliacao | BUG-015–BUG-017, BUG-063, BUG-064, DES-022, ENX-065–ENX-068, ENX-111, ENX-112 |
| plataforma-servidor | ENX-012, ENX-035, ENX-036, ENX-040, ENX-059–ENX-064, ENX-102, ENX-109, ENX-110, ENX-118, MAN-017, MAN-028, MAN-035, MAN-036, MAN-042, DES-015, DES-021, BUG-013, BUG-014, BUG-062, BUG-117, VOL-015 |

**D20, a prioridade:** o erro "Não foi possível carregar o Centro" vinha do pedido extra `GET /api/platform/bootstrap`, que tinha cota própria e não tentava de novo. A correção abre o Centro só com `/api/me`; as áreas saem das capacidades e a autorização de cada API continua no servidor.

Ao integrar, resolver os conflitos mantendo as duas intenções e rodar o CI.

Migrations novas desta área, para aplicar **depois do deploy**, nesta ordem:

1. `attendance/0033`: o "hoje" de `read_portal_frequency_v4` passa a usar o fuso da escola.
2. `attendance/0034`: remove `last_lease_at`.

## Área 6/6 — Testes, CSS e documentação (em andamento)

Nove grupos, com 138 achados no total:

| Grupo | Achados |
|---|---|
| css-adm-bn | BUG-113, VOL-025, ENX-229, BUG-092, ENX-147, ENX-146, ENX-144, ENX-217, MAN-083 |
| css-portal | ENX-160, ENX-167, ENX-170, BUG-039, ENX-182, DES-040, ENX-189, DES-038, ENX-191, ENX-190, ENX-194, BUG-044, BUG-101, BUG-102, MAN-076, ENX-197–ENX-201 |
| docs-memoria | MAN-003, MAN-016, VOL-002, VOL-003, VOL-008, VOL-012, VOL-013, VOL-029, MAN-088, MAN-089, ENX-238, TST-003, TST-028, TST-029, TST-031 |
| testes-bn-import | TST-002, TST-004, TST-019–TST-027, TST-041–TST-043, MAN-008, ENX-007, ENX-232 |
| testes-bn-leitura | TST-010, TST-030, TST-032–TST-040, DES-045 |
| testes-portal-banco | TST-006, TST-007, TST-011, TST-056–TST-060, TST-062, TST-064–TST-066, TST-069, VOL-009, VOL-010, ENX-240 |
| testes-portal-ui | TST-012, TST-051–TST-055, TST-061, TST-067, TST-070–TST-075, ENX-236, ENX-241 |
| testes-plataforma | TST-001, TST-005, TST-009, TST-013–TST-016, TST-044–TST-050, TST-076, TST-077, ENX-230, ENX-233–ENX-235, ENX-246, DES-046, VOL-026 |
| testes-carga | TST-008, TST-063, TST-068, VOL-027, VOL-028, MAN-085–MAN-087, ENX-237, ENX-239 |

Decisões desta área:

- **D13:** o deploy é barrado só pelo login de um aluno por vez; o de vários alunos juntos fica só medido.
- **D17:** o visual das animações do Portal no celular não muda.
- **D21:** sai a documentação histórica, inclusive `Aprendizados/`, e o `AGENTS.md` passa a apontar o histórico do Git.

Testes só saem quando outro teste de comportamento cobre o mesmo risco.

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

Os agentes foram pausados em 30/11/2026, por volta das 16h UTC. O branch `claude/ecosystem-audit-cza7hs-backup` (commit `689213b6`) guarda o estado final de cada worktree.

**Não mescle esse branch inteiro.** Cada grupo é um pai do commit de backup:
- grupo pronto: faça merge do commit dele;
- grupo parcial ("WIP backup"): copie dele os arquivos e termine o trabalho.

O `frequencia-coletor`, já com o ajuste da revisão, e os grupos `adm-telas` e `scripts` já estão neste branch.

| Grupo | Commit | O que falta |
|---|---|---|
| 5/6 adm-centro | `2bcd4b4c` | Revisado e ajustado. Integrar: conflita com o Banco de Notas em `pages.tsx`, `App.tsx`, `locale-format-v1.ts` e no preview |
| 5/6 ci | `b5f11178` | Revisado. Integrar: conflita nas rotas `server/gradebook/http/*` e em `entra-maintenance.yml` |
| 5/6 conciliacao | `de20f657` | Revisado e ajustado. Integrar: conflita em `tests/student-identity/student-report-reader-v1.test.ts` |
| 5/6 plataforma-servidor | `6acc3b0b` + WIP `76a4c66f` | A revisão apontou 3 problemas, e o ajuste ficou pela metade no WIP: (1) manter `PT_BR_UP_TO_3_DECIMALS_V1`, que o Desempenho usa desde a #1565; (2) criar o teste `.postgres` de BUG-013 com duas gravações concorrentes de regras de grupo; (3) trocar `GRADEBOOK_D1` por `GRADEBOOK_DATABASE` em `docs/gradebook/ARCHITECTURE.md` |
| 6/6 css-adm-bn | `fd854349` | Pronto; falta a revisão |
| 6/6 css-portal | `a3f7062c` | Pronto; falta a revisão |
| 6/6 docs-memoria | `f1a4a323` | Pronto; falta a revisão |
| 6/6 testes-bn-import | WIP `a1721e11` | Parcial: leitor e lote feitos; faltam fila e escritor, schema, contratos e configurações, ENX-007/ENX-232 e a validação |
| 6/6 testes-bn-leitura | WIP `9d11ee57` | Quase pronto: falta o OneDrive (TST-032, TST-033) e a validação |
| 6/6 testes-portal-banco, testes-portal-ui, testes-plataforma, testes-carga | — | Não começados: fazer pelos IDs da tabela da área 6/6 |

Os WIPs `f75ff8ed` e `83433105` são versões antigas de css-adm-bn e css-portal. Os commits prontos de cada um já as substituem.

### Ordem sugerida para terminar

1. Integrar os quatro grupos restantes da área 5/6 neste branch, resolvendo os conflitos e corrigindo os três pontos do plataforma-servidor.
2. Rodar `npm run verify` e abrir a PR 5/6.
3. Fazer o merge e o deploy, e aplicar `attendance/0033` e depois `attendance/0034`.
4. Terminar e integrar a área 6/6 e abrir a PR 6/6.
